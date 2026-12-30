//! The pool against the real Stub, the real stated-value fund, and Blend's own compiled
//! code with its live numbers, copied from testnet by scripts/blend-copy.ts.

use super::*;
use soroban_sdk::{
    testutils::{Address as _, Ledger, MockAuth, MockAuthInvoke},
    token::{StellarAssetClient, TokenClient},
    Bytes, BytesN,
};
use std::format;

const ONE: i128 = 10_000_000;
const N: i128 = 100 * ONE;
const DAY: u64 = 24 * 3_600;
const BLEND: &str = "CCEBVDYM32YNYCVNRXQKDFFPISJJCV557CDZEIRBEE4NCV4KHPQ44HGF";
const USDC: &str = "CAQCFVLOBK5GIULPNZRGATJJMIZL5BSP7X5YJVMGCPTUEPFM4AVSRCJU";
const LIMITS: Limits = Limits {
    pay_bps: 7_000,
    rate_bps: 1_000,
    seller_bps: 5_000,
    sale_bps: 5_000,
    max_age: 100 * DAY,
    top_bps: 12_000,
};

mod stub_code {
    use soroban_sdk::{contractclient, Address, BytesN, Env};
    #[allow(dead_code)]
    #[contractclient(name = "Desk")]
    pub trait StubDesk {
        fn approve(e: Env, fund: Address, shares: Address, cash: Address);
        fn next_holder(e: Env, seller: Address) -> Address;
        fn credit_of(e: Env, token_id: Address, who: Address) -> i128;
        fn settle_by_seller(e: Env, id: u32, n: i128, min_received: i128) -> (i128, i128);
        fn holder_code(e: Env) -> BytesN<32>;
    }
}
use stub_code::Desk;

mod fund_code {
    use soroban_sdk::{contractclient, Env};
    #[allow(dead_code)]
    #[contractclient(name = "Issuer")]
    pub trait FundIssuer {
        fn state(e: Env, bps: i128);
        fn pays(e: Env, sale: u32) -> Option<i128>;
        fn set(e: Env, sale: u32, open: bool, bps: i128);
    }
}
use fund_code::Issuer;

struct W {
    e: Env,
    pool: DiscountClient<'static>,
    stub: StubClient<'static>,
    desk: Desk<'static>,
    blend: Address,
    fund: Address,
    issuer: Issuer<'static>,
    shares: Address,
    cash: Address,
}

fn code(name: &str) -> std::vec::Vec<u8> {
    let dir = concat!(
        env!("CARGO_MANIFEST_DIR"),
        "/../target/wasm32v1-none/release/"
    );
    std::fs::read(format!("{dir}{name}.wasm")).expect("build it first: npm run contracts:build")
}
fn put_code(e: &Env, name: &str) -> BytesN<32> {
    e.deployer()
        .upload_contract_wasm(Bytes::from_slice(e, &code(name)))
}

fn world() -> W {
    world_with(LIMITS)
}
fn world_with(limits: Limits) -> W {
    let e = Env::from_ledger_snapshot_file(concat!(
        env!("CARGO_MANIFEST_DIR"),
        "/../pool/testdata/blend.json"
    ));
    e.mock_all_auths_allowing_non_root_auth();
    e.cost_estimate().budget().reset_unlimited();
    let (blend, cash) = (Address::from_str(&e, BLEND), Address::from_str(&e, USDC));
    let admin = Address::generate(&e);
    let sac = e.register_stellar_asset_contract_v2(admin.clone());
    for flag in [
        soroban_sdk::testutils::IssuerFlags::RequiredFlag,
        soroban_sdk::testutils::IssuerFlags::RevocableFlag,
        soroban_sdk::testutils::IssuerFlags::ClawbackEnabledFlag,
    ] {
        sac.issuer().set_flag(flag);
    }
    let shares = sac.address();
    let holder = put_code(&e, "holder");
    let stub_id = e.register(code("sale").as_slice(), (admin.clone(), holder));
    let args = (admin, shares.clone(), cash.clone(), 10_000i128);
    let fund = e.register(code("stated").as_slice(), args);
    let desk = Desk::new(&e, &stub_id);
    desk.approve(&fund, &shares, &cash);
    StellarAssetClient::new(&e, &cash).mint(&fund, &(1_000_000 * ONE));
    StellarAssetClient::new(&e, &shares).set_authorized(&fund, &true);
    let pool = e.register(
        Discount,
        (stub_id.clone(), blend.clone(), fund.clone(), limits),
    );
    W {
        pool: DiscountClient::new(&e, &pool),
        issuer: Issuer::new(&e, &fund),
        stub: StubClient::new(&e, &stub_id),
        desk,
        e,
        blend,
        fund,
        shares,
        cash,
    }
}

impl W {
    fn cash_of(&self, who: &Address) -> i128 {
        TokenClient::new(&self.e, &self.cash).balance(who)
    }
    fn lender(&self, n: i128) -> Address {
        let who = Address::generate(&self.e);
        StellarAssetClient::new(&self.e, &self.cash).mint(&who, &n);
        who
    }
    /// Somebody with locked shares, whose next sale the issuer has approved.
    fn seller(&self, n: i128) -> Address {
        let who = Address::generate(&self.e);
        self.admit(&who, n);
        who
    }
    fn admit(&self, who: &Address, n: i128) {
        let sac = StellarAssetClient::new(&self.e, &self.shares);
        sac.set_authorized(who, &true);
        sac.set_authorized(&self.desk.next_holder(who), &true);
        sac.mint(who, &n);
    }
    fn wait(&self, secs: u64) {
        let l = &self.e.ledger();
        l.set_timestamp(l.timestamp() + secs);
        l.set_sequence_number(l.sequence() + (secs / 5) as u32);
    }
    fn holder(&self, id: u32) -> Address {
        field(&self.e, &self.stub.sale(&id).unwrap(), "holder")
    }
    /// An hour from now.
    fn close_at(&self) -> u64 {
        self.e.ledger().timestamp() + 3_600
    }
    fn worth(&self) -> i128 {
        let s = self.pool.state();
        s.in_blend + s.low
    }
    /// The fund pays this much for one sale's shares, in percent of a unit of cash.
    fn pay(&self, id: u32, percent: i128) {
        self.issuer.set(&id, &true, &(percent * 100));
    }
    /// A lender, a sale of 10 shares worth 10, and what the fund then pays for them.
    /// Returns what the seller and the lender ended with, less what they began with.
    fn outcome(&self, percent: i128) -> (i128, i128) {
        let a = self.lender(1_000 * ONE);
        let units = self.pool.deposit(&a, &(1_000 * ONE));
        let seller = self.seller(10 * ONE);
        let (id, _) = self
            .pool
            .sell_now(&seller, &(10 * ONE), &0, &self.close_at());
        self.pay(id, percent);
        self.pool.collect(&id);
        let got = self.pool.leave(&a, &units, &0);
        let stub = self.desk.credit_of(&self.cash, &seller);
        (self.cash_of(&seller) + stub, got - 1_000 * ONE)
    }
    /// The same, but for Blend's last digits and its interest for a minute or two.
    fn close(a: i128, b: i128) -> bool {
        (a - b).abs() <= 1_000
    }
}

/// The three outcomes on the page, and one more. 10 shares, stated at 10, bought for 7.
#[test]
fn the_seller_gives_up_the_stub_before_the_lenders_lose() {
    for (percent, seller, lender) in [
        (100, 850, 150),
        (80, 750, 50),
        (70, 700, 0),
        (60, 700, -100),
    ] {
        let (s, l) = world().outcome(percent);
        let cents = ONE / 100;
        assert!(W::close(s, seller * cents), "{percent}%: seller {s}");
        assert!(W::close(l, lender * cents), "{percent}%: lender {l}");
    }
}

#[test]
fn one_call_locks_the_shares_and_pays_part_of_the_stated_value() {
    let w = world();
    let a = w.lender(1_000 * ONE);
    w.pool.deposit(&a, &(1_000 * ONE));
    w.issuer.state(&9_000);
    let seller = w.seller(N);
    let (id, paid) = w.pool.sell_now(&seller, &N, &(63 * ONE), &w.close_at());
    assert_eq!((paid, w.cash_of(&seller)), (63 * ONE, 63 * ONE));
    assert_eq!(TokenClient::new(&w.e, &w.shares).balance(&w.holder(id)), N);
    let sale = w.stub.sale(&id).unwrap();
    let (claim, stub): (Address, Address) =
        (field(&w.e, &sale, "claim"), field(&w.e, &sale, "stub"));
    assert_eq!((claim, stub), (w.pool.address.clone(), seller));
    let s = w.pool.state();
    assert_eq!(
        (s.totals.cost, s.totals.shares, s.totals.sales),
        (paid, N, 1)
    );
    assert_eq!((s.value_bps, s.low), (9_000, paid));
    assert_eq!(s.high, paid + (90 * ONE - paid) / 2);
    assert_eq!(w.pool.nth(&1), Some(id));
    assert!(W::close(w.worth(), 1_000 * ONE));
}

#[test]
fn the_offer_follows_what_the_fund_says() {
    let w = world();
    assert_eq!(w.pool.quote(&N), 70 * ONE);
    w.issuer.state(&8_000);
    assert_eq!(w.pool.quote(&N), 56 * ONE);
    // The seller agreed to 70, and the fund spoke in between. Nothing happens.
    let a = w.lender(1_000 * ONE);
    w.pool.deposit(&a, &(1_000 * ONE));
    let (seller, close) = (w.seller(N), w.close_at());
    let r = w.pool.try_sell_now(&seller, &N, &(70 * ONE), &close);
    assert_eq!(r.err().unwrap(), Ok(Error::BelowMin));
    assert_eq!(TokenClient::new(&w.e, &w.shares).balance(&seller), N);
}

#[test]
fn it_goes_by_no_value_that_is_old_wild_or_nothing() {
    let w = world();
    let a = w.lender(2_000 * ONE);
    let units = w.pool.deposit(&a, &(1_000 * ONE));
    let seller = w.seller(N);
    let refused = |why: &str| {
        let r = w.pool.try_sell_now(&seller, &N, &0, &w.close_at());
        assert_eq!(r.err().unwrap(), Ok(Error::NoValue), "{why}");
        let r = w.pool.try_deposit(&a, &ONE);
        assert_eq!(r, Err(Ok(Error::NoValue)), "{why}");
        assert_eq!(w.pool.state().value_bps, 0, "{why}");
    };
    w.issuer.state(&12_001);
    refused("wild");
    w.issuer.state(&0);
    refused("nothing");
    w.issuer.state(&12_000);
    assert_eq!(w.pool.quote(&N), 84 * ONE);
    w.wait(100 * DAY);
    assert_eq!(w.pool.quote(&N), 84 * ONE);
    w.wait(1);
    refused("old");
    // A lender can leave all the same.
    assert!(w.pool.leave(&a, &units, &0) >= 1_000 * ONE);
}

#[test]
fn without_a_value_waiting_shares_count_for_nothing() {
    let w = world();
    let a = w.lender(1_000 * ONE);
    let units = w.pool.deposit(&a, &(1_000 * ONE));
    w.pool.sell_now(&w.seller(N), &N, &0, &w.close_at());
    w.issuer.state(&0);
    // 930 is in Blend. `min_cash` keeps the lender from leaving with less by surprise.
    let r = w.pool.try_leave(&a, &(units / 2), &(500 * ONE - 1_000));
    assert_eq!(r, Err(Ok(Error::BelowMin)));
    let got = w.pool.leave(&a, &(units / 2), &0);
    assert!(W::close(got, 465 * ONE), "{got}");
}

#[test]
fn a_fund_that_says_less_lowers_what_leaving_pays_at_once() {
    let w = world();
    let (a, b) = (w.lender(100 * ONE), w.lender(100 * ONE));
    let ua = w.pool.deposit(&a, &(100 * ONE));
    w.pool.deposit(&b, &(100 * ONE));
    w.pool.sell_now(&w.seller(N), &N, &0, &w.close_at()); // for 70
    w.issuer.state(&3_000);
    // 130 in Blend, and shares now said to be worth 30. The loss is shared.
    let got = w.pool.leave(&a, &ua, &0);
    assert!(W::close(got, 80 * ONE), "{got}");
}

#[test]
fn it_waits_until_the_fund_pays_and_then_anyone_may_collect() {
    let w = world();
    let a = w.lender(1_000 * ONE);
    w.pool.deposit(&a, &(1_000 * ONE));
    let seller = w.seller(N);
    let (id, _) = w.pool.sell_now(&seller, &N, &0, &w.close_at());
    assert_eq!(w.pool.try_collect(&id), Err(Ok(Error::Nothing)));
    w.pay(id, 100);
    w.e.set_auths(&[]);
    let got = w.pool.collect(&id);
    assert!(W::close(got, 85 * ONE), "{got}");
    assert_eq!(w.pool.try_collect(&id), Err(Ok(Error::Nothing)));
    let t = w.pool.state().totals;
    assert_eq!((t.cost, t.shares, t.ahead), (0, 0, 0));
    assert_eq!(w.cash_of(&w.pool.address), 0);
    assert_eq!(w.desk.credit_of(&w.cash, &w.pool.address), 0);
}

#[test]
fn a_fund_that_pays_nothing_gets_no_shares() {
    let w = world();
    let a = w.lender(1_000 * ONE);
    w.pool.deposit(&a, &(1_000 * ONE));
    let (id, _) = w.pool.sell_now(&w.seller(N), &N, &0, &w.close_at());
    w.pay(id, 0);
    assert!(w.pool.try_collect(&id).is_err());
    assert_eq!(TokenClient::new(&w.e, &w.shares).balance(&w.holder(id)), N);
}

#[test]
fn it_refuses_a_bad_size_and_too_much() {
    let w = world();
    let a = w.lender(130 * ONE);
    w.pool.deposit(&a, &(130 * ONE));
    let seller = w.seller(N);
    let no = |n: i128, min: i128| {
        w.pool
            .try_sell_now(&seller, &n, &min, &w.close_at())
            .err()
            .unwrap()
    };
    assert_eq!(no(N, 70 * ONE + 1), Ok(Error::BelowMin));
    assert_eq!(no(N, 0), Ok(Error::TooBig)); // 70 is more than half of 130
    assert_eq!(no(0, 0), Ok(Error::TooSmall));
    assert_eq!(no(-N, 0), Ok(Error::TooSmall));
    w.pool
        .sell_now(&seller, &(N / 2), &(35 * ONE), &w.close_at());
}

#[test]
fn it_never_offers_more_than_blend_can_pay_out() {
    let w = world();
    let a = w.lender(150 * ONE);
    w.pool.deposit(&a, &(150 * ONE));
    w.pool.sell_now(&w.seller(N), &N, &0, &w.close_at());
    w.pool.sell_now(&w.seller(N), &N, &0, &w.close_at());
    // 10 is left in Blend. Half of the pool would be 75.
    let s = w.pool.state();
    assert!(W::close(s.in_blend, 10 * ONE), "{}", s.in_blend);
    assert_eq!(s.most, s.in_blend);
    let r = w
        .pool
        .try_sell_now(&w.seller(N), &(20 * ONE), &0, &w.close_at());
    assert_eq!(r.err().unwrap(), Ok(Error::TooBig));
}

#[test]
fn joining_just_before_a_payout_earns_nothing() {
    let w = world();
    let a = w.lender(200 * ONE);
    w.pool.deposit(&a, &(200 * ONE));
    let (id, _) = w.pool.sell_now(&w.seller(N), &N, &0, &w.close_at());
    let late = w.lender(10_000 * ONE);
    let units = w.pool.deposit(&late, &(10_000 * ONE));
    w.pay(id, 100);
    w.pool.collect(&id);
    let got = w.pool.leave(&late, &units, &0);
    assert!(
        got <= 10_000 * ONE + 10_000,
        "gained {}",
        got - 10_000 * ONE
    );
}

#[test]
fn a_lender_can_take_only_what_is_theirs_and_there() {
    let w = world();
    let (a, b) = (w.lender(50 * ONE), w.lender(50 * ONE));
    let ua = w.pool.deposit(&a, &(50 * ONE));
    let ub = w.pool.deposit(&b, &(50 * ONE));
    for n in [ua + 1, 0, -1, i128::MAX, i128::MIN] {
        let r = w.pool.try_leave(&a, &n, &0);
        assert_eq!(r, Err(Ok(Error::NotYours)), "{n}");
    }
    let (id, _) = w
        .pool
        .sell_now(&w.seller(N), &(70 * ONE), &0, &w.close_at()); // for 49
    let got = w.pool.leave(&a, &ua, &0);
    assert!(W::close(got, 50 * ONE), "{got}");
    // 1 is left in Blend, and Blend would hand it over for all of their units.
    assert_eq!(w.pool.try_leave(&b, &ub, &0), Err(Ok(Error::Waiting)));
    assert_eq!(w.pool.units(&b), ub);
    w.pay(id, 100);
    w.pool.collect(&id);
    assert!(w.pool.leave(&b, &ub, &0) > 60 * ONE);
}

#[test]
fn only_the_owner_can_sell_lend_or_leave() {
    let w = world();
    let a = w.lender(1_100 * ONE);
    let units = w.pool.deposit(&a, &(1_000 * ONE));
    let seller = w.seller(N);
    let close = w.close_at();
    w.e.set_auths(&[]);
    assert!(w.pool.try_sell_now(&seller, &N, &0, &close).is_err());
    assert!(w.pool.try_leave(&a, &units, &0).is_err());
    // Agreeing to a payment is not agreeing to lend.
    w.e.mock_auths(&[MockAuth {
        address: &a,
        invoke: &MockAuthInvoke {
            contract: &w.cash,
            fn_name: "transfer",
            args: (a.clone(), w.pool.address.clone(), 100 * ONE).into_val(&w.e),
            sub_invokes: &[],
        },
    }]);
    assert!(w.pool.try_deposit(&a, &(100 * ONE)).is_err());
    let thief = Address::generate(&w.e);
    for (who, ok) in [(&thief, false), (&a, true)] {
        w.e.mock_auths(&[MockAuth {
            address: who,
            invoke: &MockAuthInvoke {
                contract: &w.pool.address,
                fn_name: "leave",
                args: (a.clone(), units, 0i128).into_val(&w.e),
                sub_invokes: &[],
            },
        }]);
        assert_eq!(w.pool.try_leave(&a, &units, &0).is_ok(), ok);
    }
}

#[test]
fn only_the_issuer_speaks_for_the_fund() {
    let w = world();
    w.e.set_auths(&[]);
    assert!(w.issuer.try_state(&9_000).is_err());
    assert!(w.issuer.try_set(&1, &true, &9_000).is_err());
    w.e.mock_all_auths();
    assert!(w.issuer.try_state(&-1).is_err());
    assert!(w.issuer.try_set(&1, &true, &-1).is_err());
    let f = FundClient::new(&w.e, &w.fund);
    w.issuer.set(&1, &true, &9_000);
    assert!(f.is_open(&1) && !f.is_open(&2));
    assert_eq!((w.issuer.pays(&1), w.issuer.pays(&2)), (Some(9_000), None));
    w.issuer.set(&1, &false, &9_000);
    assert!(!f.is_open(&1));
}

#[test]
fn cash_is_counted_once_when_sellers_make_the_fund_pay() {
    let w = world();
    let a = w.lender(1_000 * ONE);
    let units = w.pool.deposit(&a, &(1_000 * ONE));
    let (one, two) = (w.seller(20 * ONE), w.seller(30 * ONE));
    let (first, _) = w.pool.sell_now(&one, &(20 * ONE), &0, &w.close_at());
    let (second, _) = w.pool.sell_now(&two, &(30 * ONE), &0, &w.close_at());
    w.pay(first, 100);
    w.pay(second, 100);
    w.wait(3_600 + CUTOFF_SECS - 1);
    let r = w.desk.try_settle_by_seller(&first, &(20 * ONE), &1);
    assert!(r.is_err(), "before the day is over");
    w.wait(1);
    w.desk.settle_by_seller(&first, &(20 * ONE), &1);
    w.desk.settle_by_seller(&second, &(30 * ONE), &1);
    let ahead = w.desk.credit_of(&w.cash, &w.pool.address);
    let x = w.pool.collect(&first); // brings in both, and counts one
    let t = w.pool.state().totals;
    assert_eq!((t.ahead, t.shares), (ahead - x, 30 * ONE));
    assert_eq!(w.pool.try_collect(&first), Err(Ok(Error::Nothing)));
    assert_eq!(x + w.pool.collect(&second), ahead);
    let t = w.pool.state().totals;
    assert_eq!((t.ahead, t.cost, t.shares), (0, 0, 0));
    assert!(w.pool.leave(&a, &units, &0) > 1_007 * ONE);
    assert_eq!(w.cash_of(&w.pool.address), 0);
}

#[test]
fn shares_the_issuer_takes_back_are_written_off_and_counted_again() {
    let w = world();
    let a = w.lender(1_000 * ONE);
    w.pool.deposit(&a, &(1_000 * ONE));
    let (id, _) = w.pool.sell_now(&w.seller(N), &N, &0, &w.close_at());
    let sac = StellarAssetClient::new(&w.e, &w.shares);
    sac.clawback(&w.holder(id), &(80 * ONE));
    assert_eq!(w.pool.collect(&id), 0);
    let c = w.pool.claim(&id).unwrap();
    assert_eq!((c.cost, c.shares), (14 * ONE, 20 * ONE));
    assert!(W::close(w.worth(), 944 * ONE));
    sac.mint(&w.holder(id), &(80 * ONE));
    w.pool.collect(&id);
    let c = w.pool.claim(&id).unwrap();
    assert_eq!((c.cost, c.shares), (70 * ONE, N));
    assert_eq!(w.pool.try_collect(&99), Err(Ok(Error::NotOurs)));
}

#[test]
fn it_cannot_be_made_with_bad_rules() {
    let w = world();
    let make = |limits: Limits| {
        let args = (
            w.desk.address.clone(),
            w.blend.clone(),
            w.fund.clone(),
            limits,
        );
        std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
            w.e.register(Discount, args)
        }))
    };
    for l in [
        Limits {
            pay_bps: 10_001,
            ..LIMITS
        },
        Limits {
            pay_bps: 0,
            ..LIMITS
        },
        Limits {
            sale_bps: 10_001,
            ..LIMITS
        },
        Limits {
            sale_bps: 0,
            ..LIMITS
        },
        Limits {
            seller_bps: 10_001,
            ..LIMITS
        },
        Limits {
            rate_bps: 10_001,
            ..LIMITS
        },
        Limits {
            max_age: 0,
            ..LIMITS
        },
        Limits {
            top_bps: 0,
            ..LIMITS
        },
    ] {
        assert!(make(l.clone()).is_err(), "{l:?}");
    }
    assert!(make(LIMITS).is_ok());
}

/// Many random steps by several people, with a fund that changes its mind and pays
/// anything from 40% to 110%. Nobody is paid from nowhere, and no cash is lost or stuck.
#[test]
fn random_sequences_never_lose_or_invent_money() {
    for seed in 1..=12u64 {
        let w = world();
        let mut x = seed.wrapping_mul(0x9E37_79B9_7F4A_7C15);
        let mut roll = |n: u64| {
            x ^= x << 13;
            x ^= x >> 7;
            x ^= x << 17;
            x % n
        };
        let lenders: std::vec::Vec<Address> = (0..3).map(|_| w.lender(5_000 * ONE)).collect();
        let sellers: std::vec::Vec<Address> = (0..3).map(|_| w.seller(1_000 * ONE)).collect();
        let start = w.lender(500 * ONE);
        let base = w.pool.deposit(&start, &(500 * ONE));
        // What lenders put in and took out, and what sales cost and brought in.
        let (mut put, mut took, mut cost, mut back) = (500 * ONE, 0i128, 0i128, 0i128);
        let mut interest = 0i128; // the most that Blend can have added
        for _ in 0..40 {
            let who = roll(3) as usize;
            match roll(6) {
                0 => {
                    let n = ONE + roll(900) as i128 * ONE / 3;
                    if w.pool.try_deposit(&lenders[who], &n).is_ok() {
                        put += n;
                    }
                }
                1 => {
                    let n = w.pool.units(&lenders[who]) * roll(101) as i128 / 100;
                    if let Ok(Ok(got)) = w.pool.try_leave(&lenders[who], &n, &0) {
                        took += got;
                    }
                }
                2 | 3 => {
                    w.admit(&sellers[who], 0);
                    let n = ONE + roll(150 * ONE as u64) as i128;
                    let r = w.pool.try_sell_now(&sellers[who], &n, &0, &w.close_at());
                    if let Ok(Ok((_, paid))) = r {
                        cost += paid;
                    }
                }
                4 => w.issuer.state(&(5_000 + roll(7_500) as i128)),
                _ => {
                    for i in 1..=w.pool.state().totals.sales {
                        let id = w.pool.nth(&i).unwrap();
                        if roll(2) == 0 {
                            w.pay(id, 40 + roll(71) as i128);
                        }
                        if let Ok(Ok(got)) = w.pool.try_collect(&id) {
                            back += got;
                        }
                    }
                }
            }
            // Blend lends this out at about 17% a year. More than 20% would be a mistake.
            let secs = roll(100);
            interest += w.pool.state().in_blend * secs as i128 / 5 / (365 * DAY as i128) + 10;
            w.wait(secs);
            let s = w.pool.state();
            let mut sums = (0, 0);
            for i in 1..=s.totals.sales {
                let c = w.pool.claim(&w.pool.nth(&i).unwrap()).unwrap();
                sums = (sums.0 + c.cost, sums.1 + c.shares);
            }
            assert_eq!(sums, (s.totals.cost, s.totals.shares), "seed {seed}");
            assert_eq!(w.cash_of(&w.pool.address), s.totals.ahead, "seed {seed}");
            // All that is in Blend is what came in less what went out, and its interest.
            let left = put - took - cost + back;
            let more = s.in_blend - left;
            assert!((-200..=interest).contains(&more), "seed {seed}: {more}");
        }
        for i in 1..=w.pool.state().totals.sales {
            let id = w.pool.nth(&i).unwrap();
            w.pay(id, 90);
            if let Ok(Ok(got)) = w.pool.try_collect(&id) {
                back += got;
            }
        }
        for l in lenders.iter().chain([&start]) {
            let n = w.pool.units(l);
            if n > 0 {
                took += w.pool.leave(l, &n, &0);
            }
        }
        assert!(base > 0 && cost > 0, "seed {seed}: nothing happened");
        let s = w.pool.state();
        assert_eq!((s.totals.units, s.totals.shares), (0, 0));
        assert!(s.in_blend <= 200, "seed {seed}: {} left", s.in_blend);
        // Lenders together got what they put in, and what the sales earned or lost.
        let due = put + back - cost;
        let more = took - due;
        assert!((-300..=interest).contains(&more), "seed {seed}: {more}");
    }
}

/// A real signature covers exact arguments, and the ledger's clock has moved on by the
/// time it lands. Every other test here agrees to anything, and so could not see this.
#[test]
fn what_the_seller_signed_is_still_right_when_it_lands() {
    let w = world();
    let a = w.lender(1_000 * ONE);
    w.pool.deposit(&a, &(1_000 * ONE));
    let seller = w.seller(N);
    let holder = w.desk.next_holder(&seller);
    let close = w.close_at();
    let terms = Terms {
        seller: seller.clone(),
        fund: w.fund.clone(),
        shares: w.shares.clone(),
        cash: w.cash.clone(),
        count: N,
        lowest: 70 * ONE,
        rate_bps: LIMITS.rate_bps,
        seller_bps: LIMITS.seller_bps,
        bids_close: close,
        seller_cutoff: close + CUTOFF_SECS,
    };
    w.wait(47);
    w.e.mock_auths(&[MockAuth {
        address: &seller,
        invoke: &MockAuthInvoke {
            contract: &w.pool.address,
            fn_name: "sell_now",
            args: (seller.clone(), N, 70 * ONE, close).into_val(&w.e),
            sub_invokes: &[
                MockAuthInvoke {
                    contract: &w.stub.address,
                    fn_name: "list",
                    args: (terms,).into_val(&w.e),
                    sub_invokes: &[MockAuthInvoke {
                        contract: &w.shares,
                        fn_name: "transfer",
                        args: (seller.clone(), holder, N).into_val(&w.e),
                        sub_invokes: &[],
                    }],
                },
                MockAuthInvoke {
                    contract: &w.stub.address,
                    fn_name: "accept",
                    args: (1u32,).into_val(&w.e),
                    sub_invokes: &[],
                },
            ],
        },
    }]);
    let (id, paid) = w.pool.sell_now(&seller, &N, &(70 * ONE), &close);
    assert_eq!((id, paid, w.cash_of(&seller)), (1, 70 * ONE, 70 * ONE));
}

#[test]
fn less_than_one_unit_of_cash_is_refused() {
    let w = world();
    let a = w.lender(2 * ONE);
    for n in [ONE - 1, 0, -ONE] {
        let r = w.pool.try_deposit(&a, &n);
        assert_eq!(r, Err(Ok(Error::TooSmall)), "{n}");
    }
    assert_eq!(w.pool.deposit(&a, &ONE), ONE);
}

/// Agreeing that shares may move is not agreeing to hand them to the fund.
#[test]
fn the_fund_takes_shares_only_from_a_holder_who_asked() {
    let w = world();
    let who = w.seller(N);
    w.pay(1, 100);
    let args = (who.clone(), N, 1u32).into_val(&w.e);
    let transfer = MockAuthInvoke {
        contract: &w.shares,
        fn_name: "transfer",
        args: (who.clone(), w.fund.clone(), N).into_val(&w.e),
        sub_invokes: &[],
    };
    let redeem = |e: &Env| {
        let name = Symbol::new(e, "redeem");
        let args = (who.clone(), N, 1u32).into_val(e);
        e.try_invoke_contract::<i128, soroban_sdk::Error>(&w.fund, &name, args)
    };
    w.e.mock_auths(&[MockAuth {
        address: &who,
        invoke: &transfer,
    }]);
    assert!(redeem(&w.e).is_err());
    w.e.mock_auths(&[MockAuth {
        address: &who,
        invoke: &MockAuthInvoke {
            contract: &w.fund,
            fn_name: "redeem",
            args,
            sub_invokes: core::slice::from_ref(&transfer),
        },
    }]);
    assert_eq!(redeem(&w.e), Ok(Ok(N)));
    assert_eq!(w.cash_of(&who), N);
}
