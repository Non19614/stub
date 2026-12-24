//! Gap 4: the issuer freezes or claws back the shares of one sale. Every test
//! runs a second sale beside it, and that one must never change.

use crate::test::{sold, world, World};
use crate::{Error, HolderClient, Sale};
use soroban_sdk::{
    testutils::{Address as _, IssuerFlags, Ledger as _, MockAuth, MockAuthInvoke},
    token::{Client as TokenClient, StellarAssetClient},
    Address, BytesN, IntoVal,
};

const YEAR: u64 = 365 * 24 * 3600;

impl World {
    fn issuer(&self) -> StellarAssetClient<'static> {
        StellarAssetClient::new(&self.e, &self.shares)
    }
    fn claw(&self, id: u32, n: i128) {
        self.issuer().clawback(&self.holder(id), &n);
    }
    fn freeze(&self, id: u32, frozen: bool) {
        self.issuer().set_authorized(&self.holder(id), &!frozen);
    }
    fn open_with_bid(&self, who: &Address, cash: i128) -> u32 {
        let id = self.stub.list(&self.terms());
        self.stub.bid(&id, who, &cash);
        id
    }
    /// Everything another sale has: its shares and all that is recorded.
    fn all_of(&self, id: u32) -> (i128, i128, i128, i128, i128) {
        let s: Sale = self.stub.sale(&id).unwrap();
        let held = self.shares_of(&self.holder(id));
        (held, s.left, s.principal, s.interest_raw, s.paid_in)
    }
}

/// The other sale still pays exactly what it always would.
fn other_pays_in_full(w: &World, other: u32) {
    w.open_desk(other, 10_000);
    assert_eq!(w.stub.settle(&other, &100, &1), (90, 10), "the other sale");
}

// --- before accept ----------------------------------------------------------

#[test]
fn clawback_before_accept() {
    for lost in [1, 40, 100] {
        let w = world();
        let hit = w.open_with_bid(&w.a, 75);
        let other = w.open_with_bid(&w.b, 80);
        let before = w.all_of(other);
        w.claw(hit, lost);
        assert!(w.stub.try_accept(&hit).is_err(), "{lost} gone: no sale");
        assert!(w.stub.try_bid(&hit, &w.b, &90).is_err(), "no new bids");
        assert_eq!(w.cash_of(&w.seller), 0);

        // The bidder does not wait for the close, or for the seller.
        w.e.mock_auths(&[]);
        assert!(w.stub.try_cancel(&hit).is_ok(), "{lost} gone: at once");
        assert_eq!(w.stub.withdraw(&w.cash, &w.a), 75);
        assert_eq!(w.cash_of(&w.a), 1000);
        assert_eq!(w.give_back(hit), 100 - lost, "what is left goes back");

        assert!(w.stub.try_cancel(&other).is_err(), "not this one");
        assert_eq!(w.all_of(other), before);
        w.e.mock_all_auths();
        assert_eq!(w.stub.accept(&other), 80);
        other_pays_in_full(&w, other);
    }
}

#[test]
fn freeze_before_accept() {
    let w = world();
    let hit = w.open_with_bid(&w.a, 75);
    let other = w.open_with_bid(&w.b, 80);
    w.freeze(hit, true);
    assert!(
        w.stub.try_accept(&hit).is_err(),
        "nobody pays for frozen shares"
    );
    assert!(w.stub.try_bid(&hit, &w.b, &90).is_err());
    assert_eq!(w.stub.accept(&other), 80, "the other sale goes on");
    other_pays_in_full(&w, other);

    // Nothing is lost, so the usual rule holds: only the seller may cancel yet.
    w.e.mock_auths(&[]);
    assert!(w.stub.try_cancel(&hit).is_err());
    w.e.mock_all_auths();
    w.freeze(hit, false);
    assert_eq!(w.stub.accept(&hit), 75);
}

/// A freeze that lasts cannot keep the bidder's money either.
#[test]
fn freeze_before_accept_that_never_ends() {
    let w = world();
    let hit = w.open_with_bid(&w.a, 75);
    w.freeze(hit, true);
    w.e.mock_auths(&[]);
    w.warp(3600 + 24 * 3600 + 1);
    w.stub.cancel(&hit);
    assert_eq!(w.stub.withdraw(&w.cash, &w.a), 75);
}

// --- after accept -----------------------------------------------------------

#[test]
fn clawback_of_everything_after_accept() {
    let w = world();
    let hit = sold(&w, 100, 80, 0, 5_000);
    let other = sold(&w, 100, 80, 0, 5_000);
    let before = w.all_of(other);
    w.claw(hit, 100);
    w.open_desk(hit, 10_000);
    assert!(w.stub.try_settle(&hit, &100, &1).is_err(), "nothing left");
    assert!(w.stub.try_settle(&hit, &1, &1).is_err());
    assert_eq!(w.cash_of(&w.seller), 160, "the seller keeps the cash");
    assert_eq!(w.all_of(other), before);
    other_pays_in_full(&w, other);
}

/// 40 of 100 are gone. The 60 left do not cover the buyer, so all is theirs.
#[test]
fn partial_clawback_pays_the_buyer_first() {
    let w = world();
    let hit = sold(&w, 100, 80, 0, 5_000);
    let other = sold(&w, 100, 80, 0, 5_000);
    let before = w.all_of(other);
    w.claw(hit, 40);
    w.open_desk(hit, 10_000);
    assert!(
        w.stub.try_settle(&hit, &61, &1).is_err(),
        "only 60 are left"
    );
    assert_eq!(w.stub.settle(&hit, &60, &1), (60, 0));
    assert_eq!(w.stub.owed(&hit).principal, 20, "still short");
    assert!(w.stub.try_settle(&hit, &1, &1).is_err());
    assert_eq!(w.all_of(other), before);
    other_pays_in_full(&w, other);
}

/// 10 are gone. The 90 left cover the buyer's 80; the last 10 are split.
#[test]
fn partial_clawback_leaves_a_smaller_stub() {
    let w = world();
    let hit = sold(&w, 100, 80, 0, 5_000);
    let other = sold(&w, 100, 80, 0, 5_000);
    w.claw(hit, 10);
    w.open_desk(hit, 10_000);
    assert!(w.stub.try_settle(&hit, &100, &1).is_err());
    assert_eq!(w.stub.settle(&hit, &90, &1), (85, 5));
    other_pays_in_full(&w, other);
}

/// If the issuer gives the shares back, the sale goes on where it was.
#[test]
fn shares_that_come_back_count_again() {
    let w = world();
    let hit = sold(&w, 100, 80, 0, 5_000);
    let _other = sold(&w, 100, 80, 0, 5_000);
    w.claw(hit, 40);
    w.open_desk(hit, 10_000);
    assert!(w.stub.try_settle(&hit, &100, &1).is_err());
    w.stub.settle(&hit, &60, &1);
    w.issuer().mint(&w.holder(hit), &40);
    assert_eq!(w.stub.settle(&hit, &40, &1), (30, 10));
}

#[test]
fn freeze_after_accept() {
    let w = world();
    let hit = sold(&w, 100, 80, 1_000, 5_000);
    let other = sold(&w, 100, 80, 0, 5_000);
    w.open_desk(hit, 10_000);
    w.freeze(hit, true);
    assert!(w.stub.try_settle(&hit, &100, &1).is_err());
    assert!(
        w.stub.try_mark_payable(&hit).is_err(),
        "the fund is open, but the buyer cannot reach it"
    );
    other_pays_in_full(&w, other);
    w.warp(YEAR);
    assert_eq!(w.stub.owed(&hit).total, 88, "a year's interest");
    w.freeze(hit, false);
    assert!(w.stub.try_mark_payable(&hit).is_ok());
    assert_eq!(w.stub.settle(&hit, &100, &1), (94, 6));
}

/// Interest was already stopped when the freeze came. Anyone may restart it,
/// although the fund itself is still open.
#[test]
fn freeze_after_interest_was_stopped() {
    let w = world();
    let hit = sold(&w, 100, 80, 1_000, 5_000);
    let other = sold(&w, 100, 80, 0, 5_000);
    w.open_desk(hit, 10_000);
    w.stub.mark_payable(&hit);
    w.freeze(hit, true);
    w.e.mock_auths(&[]);
    assert!(w.stub.try_mark_closed(&hit).is_ok());
    w.e.mock_all_auths();
    w.warp(YEAR);
    assert_eq!(w.stub.owed(&hit).total, 88);
    other_pays_in_full(&w, other);
}

// --- between two partial payouts --------------------------------------------

#[test]
fn clawback_between_two_payouts() {
    let w = world();
    let hit = sold(&w, 100, 80, 0, 5_000);
    let other = sold(&w, 100, 80, 0, 5_000);
    w.open_desk(hit, 10_000);
    w.open_desk(other, 10_000);
    assert_eq!(w.stub.settle(&hit, &50, &1), (50, 0));
    assert_eq!(w.stub.settle(&other, &30, &1), (30, 0));
    let before = w.all_of(other);
    w.claw(hit, 10);
    assert!(w.stub.try_settle(&hit, &50, &1).is_err(), "40 are left");
    assert_eq!(w.stub.settle(&hit, &40, &1), (35, 5), "30 owed, 10 over");
    assert_eq!(w.all_of(other), before);
    assert_eq!(w.stub.settle(&other, &70, &1), (60, 10));
}

#[test]
fn freeze_between_two_payouts() {
    let w = world();
    let hit = sold(&w, 100, 80, 1_000, 5_000);
    let other = sold(&w, 100, 80, 0, 5_000);
    w.open_desk(hit, 10_000);
    w.open_desk(other, 10_000);
    assert_eq!(w.stub.settle(&hit, &40, &1), (40, 0));
    w.freeze(hit, true);
    assert!(w.stub.try_settle(&hit, &60, &1).is_err());
    w.warp(YEAR);
    assert_eq!(w.stub.owed(&hit).total, 44, "10% on the 40 still unpaid");
    assert_eq!(w.stub.settle(&other, &100, &1), (90, 10));
    w.freeze(hit, false);
    assert_eq!(w.stub.settle(&hit, &60, &1), (52, 8));
}

/// The seller's own cash-out follows the same order.
#[test]
fn seller_cannot_take_a_stub_before_the_buyer_after_a_clawback() {
    let w = world();
    let hit = sold(&w, 100, 80, 0, 10_000);
    let _other = sold(&w, 100, 80, 0, 5_000);
    w.claw(hit, 30);
    w.open_desk(hit, 10_000);
    w.warp(7201);
    for n in [1, 70, 71, 100] {
        assert!(w.stub.try_settle_by_seller(&hit, &n, &1).is_err(), "{n}");
    }
}

// --- the holding contract itself --------------------------------------------

/// Whoever signs, nothing leaves except when Stub itself asks.
#[test]
fn nobody_but_stub_can_move_the_shares() {
    let w = world();
    let id = sold(&w, 100, 80, 0, 5_000);
    w.open_desk(id, 10_000);
    let at = w.holder(id);
    let holder = HolderClient::new(&w.e, &at);
    for who in [&w.admin, &w.seller, &w.b, &w.a, &at, &w.fund.address] {
        let send = (w.shares.clone(), who.clone(), 1i128).into_val(&w.e);
        let out = (&w.fund.address, &w.shares, &w.cash, 1i128, id).into_val(&w.e);
        let take = (&at, who, 1i128).into_val(&w.e);
        let sign = |contract, fn_name, args| MockAuth {
            address: who,
            invoke: std::boxed::Box::leak(std::boxed::Box::new(MockAuthInvoke {
                contract,
                fn_name,
                args,
                sub_invokes: &[],
            })),
        };
        w.e.mock_auths(&[
            sign(&at, "send", send),
            sign(&at, "cash_out", out),
            sign(&w.shares, "transfer", take),
        ]);
        assert!(holder.try_send(&w.shares, who, &1).is_err());
        let (fund, shares, cash) = (&w.fund.address, &w.shares, &w.cash);
        assert!(holder.try_cash_out(fund, shares, cash, &1, &id).is_err());
        if *who != at {
            assert!(TokenClient::new(&w.e, shares)
                .try_transfer(&at, who, &1)
                .is_err());
        }
    }
    assert_eq!(w.shares_of(&at), 100);
}

/// The address comes from the seller and their own count, so other people's
/// listings never change it.
#[test]
fn the_next_address_does_not_depend_on_others() {
    let w = world();
    w.issuer().mint(&w.a, &100);
    let (mine, theirs) = (w.stub.next_holder(&w.seller), w.stub.next_holder(&w.a));
    assert_ne!(mine, theirs);
    let mut t = w.terms();
    t.seller = w.a.clone();
    let first = w.stub.list(&t); // someone else gets in first
    assert_eq!(w.stub.next_holder(&w.seller), mine);
    let second = w.stub.list(&w.terms());
    assert_eq!((w.holder(first), w.holder(second)), (theirs, mine.clone()));
    assert_ne!(w.stub.next_holder(&w.seller), mine, "a new one every time");
}

/// A regulated share: the issuer approves the address before the sale exists.
#[test]
fn listing_waits_for_the_issuers_approval() {
    let w = world();
    let sac = w.e.register_stellar_asset_contract_v2(w.admin.clone());
    sac.issuer().set_flag(IssuerFlags::RequiredFlag);
    let shares = StellarAssetClient::new(&w.e, &sac.address());
    shares.set_authorized(&w.seller, &true);
    shares.mint(&w.seller, &1000);
    w.stub.approve(&w.fund.address, &sac.address(), &w.cash);
    let mut t = w.terms();
    t.shares = sac.address();
    let next = w.stub.next_holder(&w.seller);
    assert!(w.stub.try_list(&t).is_err());
    assert_eq!(w.stub.next_holder(&w.seller), next, "nothing was used up");
    assert_eq!(shares.balance(&w.seller), 1000);
    shares.set_authorized(&next, &true);
    let id = w.stub.list(&t);
    assert_eq!((w.holder(id), shares.balance(&next)), (next, 100));
}

/// A sale that could never pay out in cash must not start either.
#[test]
fn listing_is_refused_if_the_holder_cannot_receive_cash() {
    let w = world();
    let next = w.stub.next_holder(&w.seller);
    w.freeze_cash(&next);
    assert!(matches!(
        w.stub.try_list(&w.terms()),
        Err(Ok(Error::Frozen))
    ));
    assert_eq!(w.shares_of(&w.seller), 1000);
}

/// The issuer freezing the holder's cash counts as a freeze of that sale.
#[test]
fn freezing_a_holders_cash_stops_that_sale_only() {
    let w = world();
    let hit = sold(&w, 100, 80, 1_000, 5_000);
    let other = sold(&w, 100, 80, 0, 5_000);
    w.open_desk(hit, 10_000);
    w.freeze_cash(&w.holder(hit));
    assert!(w.stub.owed(&hit).frozen);
    assert!(w.stub.try_settle(&hit, &100, &1).is_err());
    assert!(w.stub.try_mark_payable(&hit).is_err());
    other_pays_in_full(&w, other);
}

/// Freezing Stub's own address for the shares stops nothing: it has none.
#[test]
fn freezing_stub_itself_for_the_shares_stops_no_sale() {
    let w = world();
    let id = sold(&w, 100, 80, 0, 5_000);
    let open = w.open_with_bid(&w.a, 75);
    w.issuer().set_authorized(&w.stub.address, &false);
    other_pays_in_full(&w, id);
    w.stub.cancel(&open);
    assert_eq!(w.give_back(open), 100);
}

/// The code is the one given when Stub was deployed, and there is no way to
/// name another.
#[test]
fn every_holder_runs_the_pinned_code() {
    let w = world();
    let id = sold(&w, 100, 80, 0, 5_000);
    let code: BytesN<32> = w.stub.holder_code();
    let run = w.holder(id).executable();
    let want = soroban_sdk::Executable::Wasm(code);
    assert_eq!(run, Some(want));
}

/// Shares only go home once, only to the seller, and only when it is over.
#[test]
fn shares_go_home_once_and_only_when_it_is_over() {
    let w = world();
    let id = w.open_with_bid(&w.b, 80);
    assert!(matches!(
        w.stub.try_return_shares(&id),
        Err(Ok(Error::NotDone))
    ));
    let running = sold(&w, 100, 80, 0, 5_000);
    assert!(w.stub.try_return_shares(&running).is_err());
    w.stub.cancel(&id);
    w.e.mock_auths(&[]); // anyone may press it
    let before = w.shares_of(&w.seller);
    assert_eq!(w.stub.return_shares(&id), 100);
    assert_eq!(w.stub.return_shares(&id), 0);
    assert_eq!(w.shares_of(&w.seller), before + 100);
}
