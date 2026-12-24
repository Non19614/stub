#![cfg(test)]
//! M1 tests + review-fix tests. The happy path works; gaps 1, 2 and 6 are
//! closed; the five review breaks are each closed by a test written first and
//! shown failing (see git history / the red run), then fixed here.

use crate::{interest, Stub, StubClient, Terms};
use fund::{Fund, FundClient};
use soroban_sdk::{
    contract, contractimpl,
    testutils::{Address as _, EnvTestConfig, Ledger as _},
    token::{Client as TokenClient, StellarAssetClient},
    xdr::AccountFlags,
    Address, Bytes, Env,
};

const YEAR: u64 = 365 * 24 * 3600;

pub struct World {
    pub e: Env,
    pub stub: StubClient<'static>,
    pub fund: FundClient<'static>,
    pub shares: Address,
    pub cash: Address,
    #[allow(dead_code)]
    pub admin: Address,
    pub seller: Address,
    pub a: Address,
    pub b: Address,
}

/// The real holding contract, as built for the ledger.
fn holder_wasm(e: &Env) -> Bytes {
    let path = concat!(
        env!("CARGO_MANIFEST_DIR"),
        "/../target/wasm32v1-none/release/holder.wasm"
    );
    let wasm = std::fs::read(path).expect("build it first: npm run contracts:build");
    Bytes::from_slice(e, &wasm)
}

pub fn world() -> World {
    // No snapshot files: they made the randomised tests ten times slower.
    let e = Env::new_with_config(EnvTestConfig {
        capture_snapshot_at_drop: false,
    });
    e.mock_all_auths();

    let admin = Address::generate(&e);
    let seller = Address::generate(&e);
    let a = Address::generate(&e);
    let b = Address::generate(&e);

    // Like the real regulated share: the issuer can freeze it and claw it back.
    let share_sac = e.register_stellar_asset_contract_v2(admin.clone());
    share_sac.issuer().set_flag(AccountFlags::RevocableFlag);
    share_sac
        .issuer()
        .set_flag(AccountFlags::ClawbackEnabledFlag);
    let shares = share_sac.address();
    let cash_sac = e.register_stellar_asset_contract_v2(admin.clone());
    // Revocable, so a frozen trustline genuinely cannot receive cash (gap 1).
    cash_sac.issuer().set_flag(AccountFlags::RevocableFlag);
    let cash = cash_sac.address();

    StellarAssetClient::new(&e, &shares).mint(&seller, &1000);
    StellarAssetClient::new(&e, &cash).mint(&a, &1000);
    StellarAssetClient::new(&e, &cash).mint(&b, &1000);

    let fund_id = e.register(Fund, (admin.clone(), shares.clone(), cash.clone()));
    StellarAssetClient::new(&e, &cash).mint(&fund_id, &100_000);
    let fund = FundClient::new(&e, &fund_id);

    let code = e.deployer().upload_contract_wasm(holder_wasm(&e));
    let stub_id = e.register(Stub, (admin.clone(), code));
    let stub = StubClient::new(&e, &stub_id);
    // Fix 1: approve this fund+shares+cash triple so sales may use it.
    stub.approve(&fund_id, &shares, &cash);

    World {
        e,
        stub,
        fund,
        shares,
        cash,
        admin,
        seller,
        a,
        b,
    }
}

impl World {
    /// 10%/yr interest, 50% seller share, lowest bid 70.
    pub fn terms(&self) -> Terms {
        let now = self.e.ledger().timestamp();
        Terms {
            seller: self.seller.clone(),
            fund: self.fund.address.clone(),
            shares: self.shares.clone(),
            cash: self.cash.clone(),
            count: 100,
            lowest: 70,
            rate_bps: 1_000,
            seller_bps: 5_000,
            bids_close: now + 3600,
            seller_cutoff: now + 7200,
        }
    }
    pub fn cash_of(&self, who: &Address) -> i128 {
        TokenClient::new(&self.e, &self.cash).balance(who)
    }
    pub fn shares_of(&self, who: &Address) -> i128 {
        TokenClient::new(&self.e, &self.shares).balance(who)
    }
    pub fn freeze_cash(&self, who: &Address) {
        StellarAssetClient::new(&self.e, &self.cash).set_authorized(who, &false);
    }
    /// Where the shares of sale `id` are.
    pub fn holder(&self, id: u32) -> Address {
        self.stub.sale(&id).unwrap().holder
    }
    /// After a cancel: bring the shares back to the seller.
    pub fn give_back(&self, id: u32) -> i128 {
        self.stub.return_shares(&id)
    }
    pub fn warp(&self, secs: u64) {
        let t = self.e.ledger().timestamp() + secs;
        self.e.ledger().set_timestamp(t);
    }
    pub fn open_desk(&self, id: u32, rate_bps: i128) {
        self.fund.set(&id, &true, &rate_bps);
    }
}

#[test]
fn happy_path_full_payout() {
    let w = world();
    let id = w.stub.list(&w.terms());

    assert_eq!(w.shares_of(&w.holder(id)), 100, "shares locked");
    assert_eq!(w.shares_of(&w.stub.address), 0, "never in the pool");

    w.stub.bid(&id, &w.a, &75);
    w.stub.bid(&id, &w.b, &80);
    assert_eq!(
        w.stub.credit_of(&w.cash, &w.a),
        75,
        "A's refund is a credit"
    );

    let paid = w.stub.accept(&id);
    assert_eq!(paid, 80);
    assert_eq!(w.cash_of(&w.seller), 80, "seller paid at once");

    w.open_desk(id, 10_000);
    let (to_buyer, to_seller) = w.stub.settle(&id, &100, &0);

    // owed = 80 (no wait). over = 100-80 = 20. seller half = 10.
    assert_eq!((to_buyer, to_seller), (90, 10));
    assert_eq!(w.stub.withdraw(&w.cash, &w.seller), 10, "the stub");
    assert_eq!(w.cash_of(&w.seller), 90, "80 + 10 stub");
    assert_eq!(w.stub.withdraw(&w.cash, &w.b), 90);
    assert_eq!(w.stub.withdraw(&w.cash, &w.a), 75);
    assert_eq!(w.cash_of(&w.a), 1000, "A made whole");
    assert_eq!(w.shares_of(&w.holder(id)), 0, "all shares redeemed");
}

#[test]
fn partial_payout_leaves_no_stub() {
    let w = world();
    let id = w.stub.list(&w.terms());
    w.stub.bid(&id, &w.b, &80);
    w.stub.accept(&id);
    w.open_desk(id, 7_000); // 70%
    let (to_buyer, to_seller) = w.stub.settle(&id, &100, &0);
    assert_eq!((to_buyer, to_seller), (70, 0));
}

#[test]
fn bad_terms_rejected() {
    let w = world();
    let mut t = w.terms();
    t.seller_bps = 10_001;
    assert!(w.stub.try_list(&t).is_err());
}

// --- GAP 1: pull payments survive a party who cannot receive ---------------

#[test]
fn gap1_frozen_outbid_bidder_does_not_block_others() {
    let w = world();
    let id = w.stub.list(&w.terms());
    w.stub.bid(&id, &w.a, &75);
    w.freeze_cash(&w.a);
    assert!(w.stub.try_bid(&id, &w.b, &80).is_ok());
    w.stub.accept(&id);
    w.open_desk(id, 10_000);
    w.stub.settle(&id, &100, &0);
    assert_eq!(w.stub.withdraw(&w.cash, &w.seller), 10);
    assert_eq!(w.cash_of(&w.seller), 90);
    assert_eq!(w.stub.withdraw(&w.cash, &w.b), 90);
    assert!(w.stub.try_withdraw(&w.cash, &w.a).is_err());
    assert_eq!(w.stub.credit_of(&w.cash, &w.a), 75);
}

#[test]
fn gap1_frozen_seller_does_not_block_settle_or_buyer() {
    let w = world();
    let id = w.stub.list(&w.terms());
    w.stub.bid(&id, &w.b, &80);
    w.stub.accept(&id);
    w.freeze_cash(&w.seller);
    w.open_desk(id, 10_000);
    assert!(w.stub.try_settle(&id, &100, &0).is_ok());
    assert_eq!(w.stub.withdraw(&w.cash, &w.b), 90);
    assert!(w.stub.try_withdraw(&w.cash, &w.seller).is_err());
    assert_eq!(w.stub.credit_of(&w.cash, &w.seller), 10);
    assert_eq!(w.cash_of(&w.seller), 80, "paid before the freeze");
}

#[test]
fn gap1_frozen_winning_buyer_does_not_block_settle_or_seller() {
    let w = world();
    let id = w.stub.list(&w.terms());
    w.stub.bid(&id, &w.b, &80);
    w.stub.accept(&id);
    w.freeze_cash(&w.b);
    w.open_desk(id, 10_000);
    assert!(w.stub.try_settle(&id, &100, &0).is_ok());
    assert_eq!(w.stub.withdraw(&w.cash, &w.seller), 10);
    assert_eq!(w.cash_of(&w.seller), 90);
    assert!(w.stub.try_withdraw(&w.cash, &w.b).is_err());
    assert_eq!(w.stub.credit_of(&w.cash, &w.b), 90);
}

// --- GAP 2: waiting has a price (single-lump settles) ----------------------

fn stub_after_wait(secs: u64) -> i128 {
    let w = world();
    let id = w.stub.list(&w.terms());
    w.stub.bid(&id, &w.b, &80);
    w.stub.accept(&id);
    w.warp(secs);
    w.open_desk(id, 10_000);
    w.stub.settle(&id, &100, &0).1
}

#[test]
fn gap2_waiting_must_have_a_price() {
    let now = stub_after_wait(0);
    let later = stub_after_wait(3 * YEAR);
    assert_ne!(now, later);
    assert!(later < now);
}

#[test]
fn gap2_floor_and_stub_at_0_90d_1y_3y() {
    let floor = |e: u64| 80 + interest(80, 1_000, e);
    assert_eq!((floor(0), stub_after_wait(0)), (80, 10));
    assert_eq!(
        (floor(90 * 24 * 3600), stub_after_wait(90 * 24 * 3600)),
        (81, 9)
    );
    assert_eq!((floor(YEAR), stub_after_wait(YEAR)), (88, 6));
    assert_eq!((floor(3 * YEAR), stub_after_wait(3 * YEAR)), (104, 0));
}

#[test]
fn gap2_three_instalments_equal_one_payment() {
    let w = world();
    let id = w.stub.list(&w.terms());
    w.stub.bid(&id, &w.b, &80);
    w.stub.accept(&id);
    w.open_desk(id, 10_000); // 100%, settled at t=0 in parts

    let mut seller = 0i128;
    let mut buyer = 0i128;
    for n in [40i128, 30, 30] {
        let (to_buyer, to_seller) = w.stub.settle(&id, &n, &0);
        buyer += to_buyer;
        seller += to_seller;
    }
    assert_eq!((buyer, seller), (90, 10));
}

#[test]
fn gap2_quote_matches_settle() {
    let w = world();
    let id = w.stub.list(&w.terms());
    w.stub.bid(&id, &w.b, &80);
    w.stub.accept(&id);
    w.warp(YEAR);
    w.open_desk(id, 10_000);
    let quoted = w.stub.quote(&80, &1_000, &5_000, &YEAR, &100);
    let settled = w.stub.settle(&id, &100, &0);
    assert_eq!(quoted, settled);
    assert_eq!(quoted, (94, 6));
}

// --- GAP 6: anyone closes an expired sale ----------------------------------

#[test]
fn gap6_anyone_closes_an_expired_sale() {
    let w = world();
    let id = w.stub.list(&w.terms());
    w.stub.bid(&id, &w.b, &80);
    w.warp(3600 + 24 * 3600 + 1); // the seller's own day is over
    w.e.mock_auths(&[]);
    assert!(w.stub.try_cancel(&id).is_ok());
    assert_eq!(w.stub.credit_of(&w.cash, &w.b), 80);
    assert_eq!(w.stub.withdraw(&w.cash, &w.b), 80);
    assert_eq!(w.cash_of(&w.b), 1000);
}

#[test]
fn gap6_stranger_cannot_close_before_bids_close() {
    let w = world();
    let id = w.stub.list(&w.terms());
    w.stub.bid(&id, &w.b, &80);
    w.e.mock_auths(&[]);
    assert!(w.stub.try_cancel(&id).is_err());
}

// ===========================================================================
// REVIEW FIXES — green tests for the five reported breaks.
// ===========================================================================

/// #1 a sale may only use an approved fund+shares+cash triple, and revoking a
/// triple never disturbs a sale already listed.
#[test]
fn fix1_unapproved_fund_is_refused() {
    let w = world();
    let mut t = w.terms();
    t.fund = Address::generate(&w.e);
    assert!(matches!(
        w.stub.try_list(&t),
        Err(Ok(crate::Error::NotApproved))
    ));
}

#[test]
fn fix1_revoke_does_not_affect_running_sales() {
    let w = world();
    let id = w.stub.list(&w.terms()); // approved at list time
    w.stub.revoke(&w.fund.address, &w.shares, &w.cash);
    // A new sale with the now-revoked triple is refused…
    assert!(w.stub.try_list(&w.terms()).is_err());
    // …but the sale already running settles normally.
    w.stub.bid(&id, &w.b, &80);
    w.stub.accept(&id);
    w.open_desk(id, 10_000);
    assert_eq!(w.stub.settle(&id, &100, &0), (90, 10));
}

/// #2 a close time in the past or beyond the cap is refused; a seller cutoff
/// before bidding closes is refused.
#[test]
fn fix2_bad_close_times_refused() {
    let w = world();
    let now = w.e.ledger().timestamp();
    let bad = |f: &dyn Fn(&mut Terms)| {
        let mut t = w.terms();
        f(&mut t);
        w.stub.try_list(&t).is_err()
    };
    assert!(bad(&|t| t.bids_close = now), "close now/past");
    assert!(bad(&|t| t.bids_close = now + 100 * YEAR), "endless");
    assert!(
        bad(&|t| t.seller_cutoff = t.bids_close - 1),
        "cutoff before close"
    );
    // A valid window lists fine.
    assert!(w.stub.try_list(&w.terms()).is_ok());
}

/// #3 interest stops on money the buyer has already been repaid.
#[test]
fn fix3_interest_only_on_unpaid_balance() {
    let w = world();
    let id = w.stub.list(&w.terms());
    w.stub.bid(&id, &w.b, &80);
    w.stub.accept(&id);
    w.open_desk(id, 10_000);
    let (_b1, s1) = w.stub.settle(&id, &80, &0); // repays the buyer in full
    w.warp(YEAR);
    let (_b2, s2) = w.stub.settle(&id, &20, &0); // all upside now
    assert_eq!((s1, s2), (0, 10), "seller keeps 50% of the later 20");
}

/// #4a once the fund can pay, anyone may freeze the buyer's interest.
#[test]
fn fix4_mark_payable_freezes_interest() {
    let w = world();
    let id = w.stub.list(&w.terms());
    w.stub.bid(&id, &w.b, &80);
    w.stub.accept(&id);
    w.open_desk(id, 10_000);
    w.e.mock_auths(&[]); // no signatures available
    w.stub.mark_payable(&id); // anyone may call, no auth needed
    w.e.mock_all_auths(); // the buyer still signs their own settle
    w.warp(3 * YEAR); // buyer sits on it for years
    let (to_buyer, to_seller) = w.stub.settle(&id, &100, &0);
    // Frozen at t0: owed stayed 80, so the stub is the full 10, not shrunk.
    assert_eq!((to_buyer, to_seller), (90, 10));
}

/// #4b after the cutoff the seller may cash out, but only if the buyer ends
/// paid in full; before the cutoff the seller cannot.
#[test]
fn fix4_seller_settle_after_cutoff_only_if_full() {
    let w = world();
    let id = w.stub.list(&w.terms());
    w.stub.bid(&id, &w.b, &80);
    w.stub.accept(&id);
    w.open_desk(id, 10_000);
    w.stub.mark_payable(&id); // freeze owed at 80

    // Before the cutoff the seller cannot force it.
    assert!(matches!(
        w.stub.try_settle_by_seller(&id, &100, &0),
        Err(Ok(crate::Error::TooEarly))
    ));

    w.warp(7201); // past seller_cutoff (now+7200)

    // A payout that would leave the buyer short is refused.
    w.fund.set(&id, &true, &5_000); // 50% -> 50 < owed 80
    assert!(matches!(
        w.stub.try_settle_by_seller(&id, &50, &0),
        Err(Ok(crate::Error::NotFull))
    ));

    // A payout that covers the buyer in full is allowed.
    w.fund.set(&id, &true, &10_000);
    let (to_buyer, to_seller) = w.stub.settle_by_seller(&id, &100, &0);
    assert_eq!((to_buyer, to_seller), (90, 10));
}

#[test]
fn fix4_mark_payable_refused_until_fund_open() {
    let w = world();
    let id = w.stub.list(&w.terms());
    w.stub.bid(&id, &w.b, &80);
    w.stub.accept(&id);
    // Desk not open yet.
    assert!(matches!(
        w.stub.try_mark_payable(&id),
        Err(Ok(crate::Error::NotPayable))
    ));
}

/// #5 the rate cap is 100%/yr.
#[test]
fn fix5_rate_cap_is_100_percent() {
    let w = world();
    let mut over = w.terms();
    over.rate_bps = 10_001;
    assert!(w.stub.try_list(&over).is_err());
    let mut at = w.terms();
    at.rate_bps = 10_000; // exactly 100% is allowed
    assert!(w.stub.try_list(&at).is_ok());
}

// ===========================================================================
// SECOND REVIEW. Written before the fixes and shown failing first.
// ===========================================================================

/// A sold sale of `count` shares with a winning bid of `bid`.
pub fn sold(w: &World, count: i128, bid: i128, rate_bps: u32, seller_bps: u32) -> u32 {
    StellarAssetClient::new(&w.e, &w.shares).mint(&w.seller, &count);
    StellarAssetClient::new(&w.e, &w.cash).mint(&w.b, &bid);
    StellarAssetClient::new(&w.e, &w.cash).mint(&w.fund.address, &count);
    let mut t = w.terms();
    t.count = count;
    t.lowest = 1;
    t.rate_bps = rate_bps;
    t.seller_bps = seller_bps;
    let id = w.stub.list(&t);
    w.stub.bid(&id, &w.b, &bid);
    w.stub.accept(&id);
    id
}

/// R1: fund opens, is marked, shuts for three years, reopens.
#[test]
fn r1_interest_resumes_when_the_fund_shuts_again() {
    let w = world();
    let id = sold(&w, 100, 80, 1_000, 5_000);
    w.open_desk(id, 10_000);
    w.stub.mark_payable(&id);
    w.fund.set(&id, &false, &10_000);
    w.e.mock_auths(&[]); // anyone may record it: no signature needed
    w.stub.mark_closed(&id);
    w.e.mock_all_auths();
    w.warp(3 * YEAR);
    w.open_desk(id, 10_000);
    // owed 80 + 24 = 104, more than the 100 paid: all of it is the buyer's.
    assert_eq!(w.stub.settle(&id, &100, &0), (100, 0));
}

/// R1 after a partial payout: the fund pays some, then shuts.
#[test]
fn r1_interest_resumes_after_a_partial_payout() {
    let w = world();
    let id = sold(&w, 100, 80, 1_000, 5_000);
    w.open_desk(id, 10_000);
    w.stub.mark_payable(&id);
    assert_eq!(w.stub.settle(&id, &20, &0), (20, 0)); // 60 still owed
    w.fund.set(&id, &false, &10_000);
    w.stub.mark_closed(&id);
    w.warp(3 * YEAR);
    w.open_desk(id, 10_000);
    // owed 60 + 18 = 78, received 80: 2 over, 1 each.
    assert_eq!(w.stub.settle(&id, &80, &0), (79, 1));
}

/// R1: a fund that shuts itself during a partial payout. `settle` must notice
/// while shares remain, without anyone calling `mark_closed`.
#[test]
fn r1_settle_notices_the_fund_shut_while_shares_remain() {
    let w = world();
    let id = {
        let desk =
            w.e.register(OneShotDesk, (w.shares.clone(), w.cash.clone()));
        StellarAssetClient::new(&w.e, &w.cash).mint(&desk, &1_000);
        w.stub.approve(&desk, &w.shares, &w.cash);
        let mut t = w.terms();
        t.fund = desk.clone();
        let id = w.stub.list(&t);
        w.stub.bid(&id, &w.b, &80);
        w.stub.accept(&id);
        w.stub.mark_payable(&id);
        assert_eq!(w.stub.settle(&id, &20, &0), (20, 0));
        w.warp(3 * YEAR);
        OneShotDeskClient::new(&w.e, &desk).reopen();
        id
    };
    assert_eq!(w.stub.settle(&id, &80, &0), (79, 1));
}

/// Pays 1:1 once, then shuts until reopened. Test-only.
#[contract]
pub struct OneShotDesk;
#[contractimpl]
impl OneShotDesk {
    pub fn __constructor(e: Env, shares: Address, cash: Address) {
        e.storage().instance().set(&0u32, &(shares, cash));
        e.storage().instance().set(&1u32, &true);
    }
    pub fn redeem(e: Env, holder: Address, n: i128, _key: u32) -> i128 {
        assert!(Self::is_open(e.clone(), 0));
        let (shares, cash): (Address, Address) = e.storage().instance().get(&0u32).unwrap();
        let me = e.current_contract_address();
        TokenClient::new(&e, &shares).transfer(&holder, &me, &n);
        TokenClient::new(&e, &cash).transfer(&me, &holder, &n);
        e.storage().instance().set(&1u32, &false);
        n
    }
    pub fn is_open(e: Env, _key: u32) -> bool {
        e.storage().instance().get(&1u32).unwrap()
    }
    pub fn reopen(e: Env) {
        e.storage().instance().set(&1u32, &true);
    }
}

/// R2: 360 daily one-unit payouts must split like one payment.
#[test]
fn r2_many_small_settles_equal_one() {
    const U: i128 = 10_000_000;
    const DAY: u64 = 24 * 3600;
    let (count, bid) = (300 * U, 80 * U);

    let one = {
        let w = world();
        let id = sold(&w, count, bid, 10_000, 10_000);
        w.open_desk(id, 10_000);
        w.warp(360 * DAY);
        w.stub.settle(&id, &count, &0).1
    };
    let many = {
        let w = world();
        w.e.cost_estimate().budget().reset_unlimited();
        let id = sold(&w, count, bid, 10_000, 10_000);
        w.open_desk(id, 10_000);
        let mut seller = 0;
        for _ in 0..360 {
            w.warp(DAY);
            seller += w.stub.settle(&id, &1, &0).1;
        }
        seller + w.stub.settle(&id, &(count - 360), &0).1
    };
    assert_eq!(one, 1_410_958_905);
    assert!((one - many).abs() <= 1, "one {one}, many {many}");
}

/// R3: a payout of nothing is refused on both paths.
#[test]
fn r3_zero_payout_refused() {
    let w = world();
    let id = sold(&w, 100, 80, 1_000, 5_000);
    w.open_desk(id, 0);
    assert!(matches!(
        w.stub.try_settle(&id, &100, &0),
        Err(Ok(crate::Error::ZeroPayout))
    ));
    w.open_desk(id, 10_000);
    w.stub.mark_payable(&id);
    w.stub.settle(&id, &80, &0); // buyer paid in full
    w.open_desk(id, 0);
    w.warp(7201);
    assert!(matches!(
        w.stub.try_settle_by_seller(&id, &20, &0),
        Err(Ok(crate::Error::ZeroPayout))
    ));
    assert_eq!(w.shares_of(&w.holder(id)), 20, "no shares were lost");
}

/// R3: both paths honour the caller's minimum, exactly at the boundary.
#[test]
fn r3_min_received_is_enforced() {
    let w = world();
    let id = sold(&w, 100, 80, 1_000, 5_000);
    w.open_desk(id, 9_000); // 100 shares would bring 90
    assert!(matches!(
        w.stub.try_settle(&id, &100, &91),
        Err(Ok(crate::Error::BelowMin))
    ));
    w.warp(7201);
    w.stub.mark_payable(&id);
    assert!(matches!(
        w.stub.try_settle_by_seller(&id, &100, &91),
        Err(Ok(crate::Error::BelowMin))
    ));
    assert_eq!(w.stub.settle_by_seller(&id, &100, &90), (85, 5));
}

/// The seller's cutoff cannot be set to forever.
#[test]
fn r4_seller_cutoff_has_a_maximum() {
    let w = world();
    let mut t = w.terms();
    t.seller_cutoff = u64::MAX;
    assert!(matches!(
        w.stub.try_list(&t),
        Err(Ok(crate::Error::BadClose))
    ));
}

/// Marking is refused when it would record something untrue, and `owed` tells
/// the page exactly when the buyer needs `mark_closed`.
#[test]
fn r1_marks_follow_the_fund_and_owed_reports_it() {
    let w = world();
    let id = sold(&w, 100, 80, 1_000, 5_000);
    assert!(matches!(
        w.stub.try_mark_closed(&id),
        Err(Ok(crate::Error::NotPayable))
    ));
    w.open_desk(id, 10_000);
    w.warp(YEAR);
    w.stub.mark_payable(&id);
    assert!(matches!(
        w.stub.try_mark_closed(&id),
        Err(Ok(crate::Error::StillOpen))
    ));
    w.warp(YEAR); // open and marked: nothing added
    let o = w.stub.owed(&id);
    assert_eq!((o.principal, o.interest, o.total), (80, 8, 88));
    assert_eq!((o.payable, o.fund_open), (true, true));

    w.fund.set(&id, &false, &10_000);
    let o = w.stub.owed(&id);
    assert_eq!((o.payable, o.fund_open), (true, false), "call mark_closed");
    w.stub.mark_closed(&id);
    w.warp(YEAR);
    assert_eq!(w.stub.owed(&id).total, 96, "8 more, on principal only");
}

/// R2: a payout covers interest first, then principal.
#[test]
fn r2_interest_is_paid_before_principal() {
    let w = world();
    let id = sold(&w, 100, 80, 1_000, 5_000);
    w.open_desk(id, 10_000);
    w.warp(YEAR); // 8 interest
    w.stub.settle(&id, &5, &0);
    let o = w.stub.owed(&id);
    assert_eq!((o.principal, o.interest), (80, 3));
    w.stub.settle(&id, &13, &0);
    let o = w.stub.owed(&id);
    assert_eq!((o.principal, o.interest), (70, 0));
}
