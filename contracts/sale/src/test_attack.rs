//! Attacks on the M2 changes, by role. A test named `open_` shows something that
//! still works for the attacker; each one is explained in LIMITS.md.

use crate::test::{sold, world, World};
use crate::Error;
use soroban_sdk::{
    testutils::{Address as _, Ledger as _, MockAuth, MockAuthInvoke},
    token::{Client as TokenClient, StellarAssetClient},
    Address, IntoVal,
};

const DAY: u64 = 24 * 3600;

/// A sale with one bid of 80 by B, still open.
fn bid_on(w: &World) -> u32 {
    let id = w.stub.list(&w.terms());
    w.stub.bid(&id, &w.b, &80);
    id
}
fn at(w: &World, time: u64) {
    w.e.ledger().set_timestamp(time);
}

// --- dishonest seller -------------------------------------------------------

#[test]
fn seller_accepts_twice() {
    let w = world();
    let (id, _other) = (bid_on(&w), bid_on(&w)); // the other bid is there to steal
    w.stub.accept(&id);
    assert!(matches!(w.stub.try_accept(&id), Err(Ok(Error::NotOpen))));
    assert!(matches!(w.stub.try_cancel(&id), Err(Ok(Error::NotOpen))));
    assert_eq!(w.stub.withdraw(&w.cash, &w.seller), 0);
    assert_eq!((w.cash_of(&w.seller), w.cash_of(&w.stub.address)), (80, 80));
}

/// Refusing to receive the price must not hold up the buyer.
#[test]
fn seller_blocks_their_own_wallet_to_stall_the_buyer() {
    let w = world();
    let id = bid_on(&w);
    w.freeze_cash(&w.seller);
    w.stub.accept(&id);
    w.open_desk(id, 10_000);
    assert_eq!(w.stub.settle(&id, &100, &0), (90, 10));
    assert_eq!(w.stub.withdraw(&w.cash, &w.b), 90);
}

/// A late bid moves the seller's date too; the old date is no use.
#[test]
fn seller_uses_the_old_cutoff_after_an_extension() {
    let w = world();
    let mut t = w.terms();
    t.seller_cutoff = t.bids_close;
    let id = w.stub.list(&t);
    at(&w, t.bids_close);
    w.stub.bid(&id, &w.b, &80);
    w.stub.accept(&id);
    w.open_desk(id, 10_000);
    at(&w, t.bids_close + 299);
    assert!(matches!(
        w.stub.try_settle_by_seller(&id, &100, &0),
        Err(Ok(Error::TooEarly))
    ));
}

#[test]
fn seller_lists_with_extreme_dates() {
    let w = world();
    for (close, cutoff) in [(u64::MAX, u64::MAX), (3600, u64::MAX), (0, 0)] {
        let mut t = w.terms();
        (t.bids_close, t.seller_cutoff) = (close, cutoff);
        assert!(matches!(w.stub.try_list(&t), Err(Ok(Error::BadClose))));
    }
}

// --- dishonest buyer --------------------------------------------------------

#[test]
fn buyer_bids_after_the_close() {
    let w = world();
    let id = w.stub.list(&w.terms());
    at(&w, 3601);
    assert!(matches!(
        w.stub.try_bid(&id, &w.b, &80),
        Err(Ok(Error::NotOpen))
    ));
}

/// Outbidding yourself gives back exactly what you put in.
#[test]
fn buyer_outbids_themselves_to_gain_a_credit() {
    let w = world();
    let id = bid_on(&w);
    w.stub.bid(&id, &w.b, &81);
    assert_eq!(w.stub.withdraw(&w.cash, &w.b), 80);
    assert_eq!(w.stub.withdraw(&w.cash, &w.b), 0);
    assert_eq!(w.cash_of(&w.b), 1000 - 81);
}

/// OPEN. At the hard limit there is no more time to add, so the last second
/// counts again.
#[test]
fn open_buyer_waits_for_the_hard_limit() {
    let w = world();
    let id = bid_on(&w);
    let last = w.stub.sale(&id).unwrap().last_close;
    let mut n = 80;
    while w.stub.sale(&id).unwrap().t.bids_close < last {
        at(&w, w.stub.sale(&id).unwrap().t.bids_close);
        n += 1;
        w.stub.bid(&id, &w.b, &n);
    }
    at(&w, last);
    w.stub.bid(&id, &w.a, &(n + 1));
    at(&w, last + 1);
    assert!(w.stub.try_bid(&id, &w.b, &(n + 2)).is_err(), "no answer");
}

/// The outside review's attack: bid 300 against an honest 80, then cancel one
/// second after the close and take it all back.
#[test]
fn buyer_wins_with_a_huge_bid_then_cancels() {
    let w = world();
    let id = bid_on(&w);
    w.stub.bid(&id, &w.a, &300);
    w.e.mock_auths(&[]); // the winner has no signature that helps
    for late in [1, 3600, DAY] {
        at(&w, 3600 + late);
        assert!(w.stub.try_cancel(&id).is_err(), "{late}s after the close");
    }
    assert_eq!(w.stub.credit_of(&w.cash, &w.a), 0, "nothing back");
    w.e.mock_all_auths();
    assert_eq!(w.stub.accept(&id), 300, "the seller holds them to it");
    assert_eq!(w.cash_of(&w.seller), 300);
}

/// The winner's own signature does not help either.
#[test]
fn buyer_signs_the_cancel_themselves() {
    let w = world();
    let id = bid_on(&w);
    at(&w, 3601);
    let call = MockAuthInvoke {
        contract: &w.stub.address,
        fn_name: "cancel",
        args: (id,).into_val(&w.e),
        sub_invokes: &[],
    };
    w.e.mock_auths(&[MockAuth {
        address: &w.b,
        invoke: &call,
    }]);
    assert!(w.stub.try_cancel(&id).is_err());
}

/// A late bid moves the seller's day as well.
#[test]
fn buyer_cancels_a_day_after_the_first_close_not_the_extended_one() {
    let w = world();
    let id = w.stub.list(&w.terms());
    at(&w, 3600);
    w.stub.bid(&id, &w.b, &80); // now closes 300 s later
    w.e.mock_auths(&[]);
    at(&w, 3600 + 300 + DAY);
    assert!(w.stub.try_cancel(&id).is_err());
    at(&w, 3600 + 300 + DAY + 1);
    assert!(w.stub.try_cancel(&id).is_ok());
}

/// A seller who disappears holds a bidder's money for one day, never more.
#[test]
fn seller_disappears_with_a_bid_waiting() {
    let w = world();
    let id = bid_on(&w);
    w.e.mock_auths(&[]);
    at(&w, 3600 + DAY + 1);
    w.stub.cancel(&id);
    assert_eq!(w.stub.withdraw(&w.cash, &w.b), 80);
    assert_eq!(w.cash_of(&w.b), 1000);
    assert_eq!(w.give_back(id), 100);
    assert_eq!(w.shares_of(&w.seller), 1000);
}

// --- dishonest issuer -------------------------------------------------------

/// The issuer freezes the contract's own cash. Accept still records the debt,
/// and the seller is paid once the freeze ends.
#[test]
fn issuer_freezes_the_contracts_cash_at_accept() {
    let w = world();
    let id = bid_on(&w);
    let cash = StellarAssetClient::new(&w.e, &w.cash);
    cash.set_authorized(&w.stub.address, &false);
    w.stub.accept(&id);
    assert_eq!(w.stub.credit_of(&w.cash, &w.seller), 80);
    assert!(w.stub.try_withdraw(&w.cash, &w.seller).is_err());
    assert_eq!(w.stub.credit_of(&w.cash, &w.seller), 80, "not lost");
    cash.set_authorized(&w.stub.address, &true);
    assert_eq!(w.stub.withdraw(&w.cash, &w.seller), 80);
}

/// The issuer freezes the locked shares: nobody can cash out, nothing is lost.
#[test]
fn issuer_freezes_the_locked_shares() {
    let w = world();
    let id = sold(&w, 100, 80, 0, 5_000);
    w.open_desk(id, 10_000);
    let shares = StellarAssetClient::new(&w.e, &w.shares);
    shares.set_authorized(&w.holder(id), &false);
    assert!(w.stub.try_settle(&id, &100, &0).is_err());
    shares.set_authorized(&w.holder(id), &true);
    assert_eq!(w.stub.settle(&id, &100, &0), (90, 10));
}

// --- stranger ---------------------------------------------------------------

#[test]
fn stranger_signs_nothing_and_tries_everything() {
    let w = world();
    let id = bid_on(&w);
    w.e.mock_auths(&[]);
    assert!(w.stub.try_accept(&id).is_err());
    assert!(w.stub.try_cancel(&id).is_err());
    assert!(w.stub.try_bid(&id, &w.a, &90).is_err());
    assert!(w.stub.try_settle(&id, &100, &0).is_err());
    assert!(w.stub.try_settle_by_seller(&id, &100, &0).is_err());
}

/// Anyone may press withdraw for someone, but the money goes to its owner.
#[test]
fn stranger_withdraws_for_someone_else() {
    let w = world();
    let id = bid_on(&w);
    w.stub.bid(&id, &w.a, &90);
    w.e.mock_auths(&[]);
    assert_eq!(w.stub.withdraw(&w.cash, &w.b), 80);
    assert_eq!(w.cash_of(&w.b), 1000);
}

/// OPEN, harms only the giver. Money sent straight to the contract belongs to
/// no sale: it changes nobody's payout, and nobody can take it out.
#[test]
fn open_stranger_sends_money_straight_to_the_contract() {
    let w = world();
    let giver = Address::generate(&w.e);
    StellarAssetClient::new(&w.e, &w.cash).mint(&giver, &7);
    let id = sold(&w, 100, 80, 0, 5_000);
    TokenClient::new(&w.e, &w.cash).transfer(&giver, &w.stub.address, &7);
    w.open_desk(id, 10_000);
    assert_eq!(w.stub.settle(&id, &100, &0), (90, 10));
    w.stub.withdraw(&w.cash, &w.b);
    w.stub.withdraw(&w.cash, &w.seller);
    assert_eq!(w.cash_of(&w.stub.address), 7);
}
