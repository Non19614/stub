//! The pool against the real Stub, the real quarterly fund, and Blend's own compiled
//! code with its live numbers, copied from testnet by scripts/blend-copy.ts.

use super::*;
use soroban_sdk::{
    testutils::{Address as _, Ledger, MockAuth, MockAuthInvoke},
    token::{StellarAssetClient, TokenClient},
    Bytes, BytesN, Map,
};
use std::format;

const ONE: i128 = 10_000_000;
const N: i128 = 100 * ONE;
const BLEND: &str = "CCEBVDYM32YNYCVNRXQKDFFPISJJCV557CDZEIRBEE4NCV4KHPQ44HGF";
const USDC: &str = "CAQCFVLOBK5GIULPNZRGATJJMIZL5BSP7X5YJVMGCPTUEPFM4AVSRCJU";
const LIMITS: Limits = Limits {
    pay_bps: 9_600,
    rate_bps: 1_000,
    seller_bps: 5_000,
    sale_bps: 5_000,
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

struct W {
    e: Env,
    pool: PoolClient<'static>,
    stub: StubClient<'static>,
    desk: Desk<'static>,
    blend: Address,
    fund: Address,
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
    let e =
        Env::from_ledger_snapshot_file(concat!(env!("CARGO_MANIFEST_DIR"), "/testdata/blend.json"));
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
    let stub_id = e.register(code("sale").as_slice(), (admin, holder));
    let fund = e.register(
        code("quarterly").as_slice(),
        (outside::Rules {
            shares: shares.clone(),
            cash: cash.clone(),
            start: e.ledger().timestamp(),
            every: 90,
            window: 60,
            limit: 40 * ONE,
            price_bps: 10_000,
        },),
    );
    let desk = Desk::new(&e, &stub_id);
    desk.approve(&fund, &shares, &cash);
    StellarAssetClient::new(&e, &cash).mint(&fund, &(1_000_000 * ONE));
    StellarAssetClient::new(&e, &shares).set_authorized(&fund, &true);
    let pool = e.register(Pool, (stub_id.clone(), blend.clone(), fund.clone(), limits));
    W {
        pool: PoolClient::new(&e, &pool),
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
        s.in_blend + s.totals.cost
    }
    /// The same, but for Blend's last digits and its interest for a minute or two.
    fn close(a: i128, b: i128) -> bool {
        (a - b).abs() <= 1_000
    }
}

#[test]
fn blend_holds_the_money_and_gives_it_back() {
    let w = world();
    let a = w.lender(1_000 * ONE);
    let blend_before = w.cash_of(&w.blend);
    let units = w.pool.deposit(&a, &(1_000 * ONE));
    assert_eq!(units, 1_000 * ONE);
    assert_eq!(w.cash_of(&a), 0);
    assert_eq!(w.cash_of(&w.pool.address), 0);
    assert_eq!(w.cash_of(&w.blend) - blend_before, 1_000 * ONE);
    let s = w.pool.state();
    assert!(W::close(s.in_blend, 1_000 * ONE), "{}", s.in_blend);
    assert_eq!(s.most, s.in_blend / 2);

    let got = w.pool.leave(&a, &units, &0);
    assert_eq!(w.cash_of(&a), got);
    assert!(got <= 1_000 * ONE && W::close(got, 1_000 * ONE));
    assert_eq!(w.pool.state().totals, Totals::default());
}

#[test]
fn money_that_waits_earns_blends_interest() {
    let w = world();
    let a = w.lender(1_000 * ONE);
    let units = w.pool.deposit(&a, &(1_000 * ONE));
    w.wait(365 * 24 * 3600 / 12);
    let got = w.pool.leave(&a, &units, &0);
    assert!(got > 1_000 * ONE, "after a month: {got}");
}

#[test]
fn one_call_locks_the_shares_and_pays_the_seller() {
    let w = world();
    let a = w.lender(1_000 * ONE);
    w.pool.deposit(&a, &(1_000 * ONE));
    let seller = w.seller(N);
    let (id, paid) = w.pool.sell_now(&seller, &N, &(96 * ONE), &w.close_at());
    assert_eq!(paid, 96 * ONE);
    assert_eq!(w.cash_of(&seller), 96 * ONE);
    let shares = TokenClient::new(&w.e, &w.shares);
    assert_eq!(shares.balance(&seller), 0);
    assert_eq!(shares.balance(&w.holder(id)), N);
    let sale = w.stub.sale(&id).unwrap();
    let (claim, stub): (Address, Address) =
        (field(&w.e, &sale, "claim"), field(&w.e, &sale, "stub"));
    assert_eq!((claim, stub), (w.pool.address.clone(), seller));
    let s = w.pool.state();
    assert_eq!((s.totals.cost, s.totals.face, s.totals.sales), (paid, N, 1));
    assert_eq!(w.pool.nth(&1), Some(id));
    assert!(W::close(w.worth(), 1_000 * ONE));
}

#[test]
fn the_fund_pays_over_three_quarters_and_everyone_gets_theirs() {
    let w = world();
    let a = w.lender(1_000 * ONE);
    let units = w.pool.deposit(&a, &(1_000 * ONE));
    let seller = w.seller(N);
    let (id, _) = w.pool.sell_now(&seller, &N, &0, &w.close_at());
    // Anyone may call `collect`: nobody's permission is mocked here.
    w.e.set_auths(&[]);
    assert_eq!(w.pool.collect(&id), 40 * ONE);
    assert_eq!(w.pool.try_collect(&id), Err(Ok(Error::Nothing)));
    w.wait(65);
    assert_eq!(w.pool.try_collect(&id), Err(Ok(Error::Nothing)));
    w.wait(25);
    assert_eq!(w.pool.collect(&id), 40 * ONE);
    w.wait(90);
    let last = w.pool.collect(&id);
    w.e.mock_all_auths();
    // The last 20: 16 that the pool was still owed, some interest, and half of the rest.
    let stub = w.desk.credit_of(&w.cash, &seller);
    assert_eq!(last + stub, 20 * ONE);
    assert!(stub <= 2 * ONE && stub > 2 * ONE - 1_000, "{stub}");
    let t = w.pool.state().totals;
    assert_eq!((t.cost, t.face, t.ahead), (0, 0, 0));
    let got = w.pool.leave(&a, &units, &0);
    assert!(got >= 1_002 * ONE - 1_000, "{got}");
    // Nothing is left behind anywhere.
    assert_eq!(w.cash_of(&w.pool.address), 0);
    assert_eq!(w.desk.credit_of(&w.cash, &w.pool.address), 0);
}

#[test]
fn it_refuses_a_bad_price_a_bad_size_and_too_much() {
    let w = world();
    let a = w.lender(150 * ONE);
    w.pool.deposit(&a, &(150 * ONE));
    let seller = w.seller(N);
    let no = |n: i128, min: i128| {
        w.pool
            .try_sell_now(&seller, &n, &min, &w.close_at())
            .err()
            .unwrap()
    };
    assert_eq!(no(N, 96 * ONE + 1), Ok(Error::BelowMin));
    assert_eq!(no(N, 0), Ok(Error::TooBig)); // 96 is more than half of 150
    assert_eq!(no(0, 0), Ok(Error::TooSmall));
    assert_eq!(no(-N, 0), Ok(Error::TooSmall));
    // Nothing moved, and a smaller sale still goes through.
    assert_eq!(TokenClient::new(&w.e, &w.shares).balance(&seller), N);
    w.pool
        .sell_now(&seller, &(N / 2), &(48 * ONE), &w.close_at());
}

#[test]
fn an_empty_pool_buys_nothing() {
    let w = world();
    let seller = w.seller(N);
    let r = w.pool.try_sell_now(&seller, &N, &0, &w.close_at());
    assert_eq!(r.err().unwrap(), Ok(Error::TooBig));
    let tiny = w.lender(ONE);
    let r = w.pool.try_deposit(&tiny, &(ONE - 1));
    assert_eq!(r, Err(Ok(Error::TooSmall)));
}

#[test]
fn only_the_owner_can_sell_or_leave() {
    let w = world();
    let a = w.lender(1_000 * ONE);
    let units = w.pool.deposit(&a, &(1_000 * ONE));
    let seller = w.seller(N);
    w.e.set_auths(&[]);
    assert!(w.pool.try_sell_now(&seller, &N, &0, &w.close_at()).is_err());
    assert!(w.pool.try_leave(&a, &units, &0).is_err());
    assert!(w.pool.try_deposit(&a, &ONE).is_err());
    // Somebody else's permission does not help.
    let thief = Address::generate(&w.e);
    let args = (a.clone(), units, 0i128).into_val(&w.e);
    let invoke = MockAuthInvoke {
        contract: &w.pool.address,
        fn_name: "leave",
        args,
        sub_invokes: &[],
    };
    w.e.mock_auths(&[MockAuth {
        address: &thief,
        invoke: &invoke,
    }]);
    assert!(w.pool.try_leave(&a, &units, &0).is_err());
    w.e.mock_auths(&[MockAuth {
        address: &a,
        invoke: &invoke,
    }]);
    w.pool.leave(&a, &units, &0);
}

#[test]
fn a_lender_cannot_take_more_than_their_units() {
    let w = world();
    let (a, b) = (w.lender(500 * ONE), w.lender(500 * ONE));
    let units = w.pool.deposit(&a, &(500 * ONE));
    w.pool.deposit(&b, &(500 * ONE));
    for n in [units + 1, 0, -1, i128::MAX, i128::MIN] {
        let r = w.pool.try_leave(&a, &n, &0);
        assert_eq!(r, Err(Ok(Error::NotYours)), "{n}");
    }
    let r = w.pool.try_leave(&a, &units, &(501 * ONE));
    assert_eq!(r, Err(Ok(Error::BelowMin)));
}

#[test]
fn joining_just_before_a_payout_earns_nothing() {
    let w = world();
    let a = w.lender(200 * ONE);
    w.pool.deposit(&a, &(200 * ONE));
    let seller = w.seller(N);
    let (id, _) = w.pool.sell_now(&seller, &N, &0, &w.close_at());
    let late = w.lender(10_000 * ONE);
    let units = w.pool.deposit(&late, &(10_000 * ONE));
    for _ in 0..3 {
        w.pool.collect(&id);
        w.wait(90);
    }
    let got = w.pool.leave(&late, &units, &0);
    // Blend's own interest for four minutes is all there is.
    assert!(
        got <= 10_000 * ONE + 10_000,
        "gained {}",
        got - 10_000 * ONE
    );
}

#[test]
fn leaving_while_shares_wait_pays_what_they_cost() {
    let w = world();
    let (a, b) = (w.lender(100 * ONE), w.lender(100 * ONE));
    let ua = w.pool.deposit(&a, &(100 * ONE));
    let ub = w.pool.deposit(&b, &(100 * ONE));
    let seller = w.seller(N);
    let (id, _) = w.pool.sell_now(&seller, &N, &0, &w.close_at());
    // 104 is in Blend, 96 is in shares. One can leave, and gets their 100.
    let got = w.pool.leave(&a, &ua, &0);
    assert!(W::close(got, 100 * ONE), "{got}");
    // The other has to wait: Blend would have paid them the 4 it has, for all their units.
    let r = w.pool.try_leave(&b, &ub, &0);
    assert_eq!(r, Err(Ok(Error::Waiting)));
    assert_eq!(w.pool.units(&b), ub);
    for _ in 0..3 {
        w.pool.collect(&id);
        w.wait(90);
    }
    // They waited, so the profit is theirs.
    let got = w.pool.leave(&b, &ub, &0);
    assert!(got > 101 * ONE, "{got}");
}

#[test]
fn cash_is_counted_once_when_sellers_make_the_fund_pay() {
    let w = world();
    let a = w.lender(1_000 * ONE);
    let units = w.pool.deposit(&a, &(1_000 * ONE));
    // Small enough for one quarter, so the seller's own way out is open after a day.
    let (one, two) = (w.seller(20 * ONE), w.seller(30 * ONE));
    let (first, _) = w.pool.sell_now(&one, &(20 * ONE), &0, &w.close_at());
    let (second, _) = w.pool.sell_now(&two, &(30 * ONE), &0, &w.close_at());
    w.wait(90 * ((3_600 + CUTOFF_SECS) / 90 + 1));
    w.desk.settle_by_seller(&first, &(20 * ONE), &1);
    w.desk.settle_by_seller(&second, &(30 * ONE), &1);
    let ahead = w.desk.credit_of(&w.cash, &w.pool.address);

    let x = w.pool.collect(&first); // brings in both, and counts one
    let t = w.pool.state().totals;
    assert_eq!((t.ahead, t.face), (ahead - x, 30 * ONE));
    assert_eq!(w.pool.try_collect(&first), Err(Ok(Error::Nothing)));
    let y = w.pool.collect(&second);
    assert_eq!(x + y, ahead);
    let t = w.pool.state().totals;
    assert_eq!((t.ahead, t.cost, t.face), (0, 0, 0));
    let got = w.pool.leave(&a, &units, &0);
    assert!(got > 1_001 * ONE, "{got}");
    assert_eq!(w.cash_of(&w.pool.address), 0);
}

#[test]
fn shares_the_issuer_takes_back_are_written_off_at_once() {
    let w = world();
    let (a, b) = (w.lender(100 * ONE), w.lender(100 * ONE));
    let ua = w.pool.deposit(&a, &(100 * ONE));
    w.pool.deposit(&b, &(100 * ONE));
    let seller = w.seller(N);
    let (id, _) = w.pool.sell_now(&seller, &N, &0, &w.close_at());
    w.wait(65); // the fund is shut
    let sac = StellarAssetClient::new(&w.e, &w.shares);
    sac.clawback(&w.holder(id), &(80 * ONE));
    assert_eq!(w.pool.collect(&id), 0);
    let c = w.pool.claim(&id).unwrap();
    assert_eq!((c.cost, c.face), (20 * ONE, 20 * ONE));
    // Both lenders bear it alike: 104 in Blend and 20 of shares, for two.
    let r = w.pool.leave(&a, &ua, &0);
    assert!(W::close(r, 62 * ONE), "{r}");
    // Given back, the shares count again.
    sac.mint(&w.holder(id), &(80 * ONE));
    assert_eq!(w.pool.collect(&id), 0);
    assert_eq!(w.pool.claim(&id).unwrap().cost, 96 * ONE);
}

#[test]
fn frozen_shares_wait_and_the_rest_goes_on() {
    let w = world();
    let a = w.lender(1_000 * ONE);
    w.pool.deposit(&a, &(1_000 * ONE));
    let (one, two) = (w.seller(20 * ONE), w.seller(20 * ONE));
    let (first, _) = w.pool.sell_now(&one, &(20 * ONE), &0, &w.close_at());
    let sac = StellarAssetClient::new(&w.e, &w.shares);
    sac.set_authorized(&w.holder(first), &false);
    assert!(w.pool.try_collect(&first).is_err());
    let (second, _) = w.pool.sell_now(&two, &(20 * ONE), &0, &w.close_at());
    assert!(w.pool.collect(&second) > 19 * ONE);
    sac.set_authorized(&w.holder(first), &true);
    assert!(w.pool.collect(&first) > 19 * ONE);
}

#[test]
fn it_collects_only_what_it_bought() {
    let w = world();
    let a = w.lender(1_000 * ONE);
    w.pool.deposit(&a, &(1_000 * ONE));
    assert_eq!(w.pool.try_collect(&1), Err(Ok(Error::NotOurs)));
    // An ordinary sale, sold to somebody else.
    let (seller, buyer) = (w.seller(N), w.lender(N));
    let now = w.e.ledger().timestamp();
    let id = w.stub.list(&Terms {
        seller,
        fund: w.fund.clone(),
        shares: w.shares.clone(),
        cash: w.cash.clone(),
        count: N,
        lowest: ONE,
        rate_bps: 0,
        seller_bps: 0,
        bids_close: now + 100,
        seller_cutoff: now + 100,
    });
    w.stub.bid(&id, &buyer, &(80 * ONE));
    w.stub.accept(&id);
    assert_eq!(w.pool.try_collect(&id), Err(Ok(Error::NotOurs)));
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
        std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| w.e.register(Pool, args)))
    };
    let bad = [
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
        // Stub's own limit on the rate, which would make every sale fail.
        Limits {
            rate_bps: 10_001,
            ..LIMITS
        },
    ];
    for l in bad {
        assert!(make(l.clone()).is_err(), "{l:?}");
    }
    assert!(make(LIMITS).is_ok());
}

/// Many random steps by several people. After each: nobody was paid more than their
/// part, no cash is lost or stuck, and the pool's own count agrees with Blend and Stub.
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
        let (mut paid_in, mut paid_out, mut sold) = (500 * ONE, 0i128, 0i128);
        for _ in 0..40 {
            let who = roll(3) as usize;
            let before = {
                let s = w.pool.state();
                (s.in_blend + s.totals.cost, s.totals.units)
            };
            match roll(5) {
                0 => {
                    let n = ONE + roll(900) as i128 * ONE / 3;
                    if w.pool.try_deposit(&lenders[who], &n).is_ok() {
                        paid_in += n;
                    }
                }
                1 => {
                    let have = w.pool.units(&lenders[who]);
                    let n = have * roll(101) as i128 / 100;
                    if let Ok(Ok(got)) = w.pool.try_leave(&lenders[who], &n, &0) {
                        paid_out += got;
                    }
                }
                2 | 3 => {
                    let s = &sellers[who];
                    w.admit(s, 0);
                    let n = ONE + roll(150 * ONE as u64) as i128;
                    if let Ok(Ok((_, got))) = w.pool.try_sell_now(s, &n, &0, &w.close_at()) {
                        sold += got;
                    }
                }
                _ => {
                    let made = w.pool.state().totals.sales;
                    for i in 1..=made {
                        let _ = w.pool.try_collect(&w.pool.nth(&i).unwrap());
                    }
                }
            }
            w.wait(roll(100));
            let s = w.pool.state();
            // The value of one unit never falls, but for Blend's last digits.
            let now = s.in_blend + s.totals.cost;
            assert!(
                (now + 5) * before.1 >= before.0 * s.totals.units,
                "seed {seed}: a unit lost value"
            );
            // The pool's sums are the sums of its claims.
            let mut sums = (0, 0);
            for i in 1..=s.totals.sales {
                let c = w.pool.claim(&w.pool.nth(&i).unwrap()).unwrap();
                sums = (sums.0 + c.cost, sums.1 + c.face);
            }
            assert_eq!(sums, (s.totals.cost, s.totals.face), "seed {seed}");
            assert_eq!(w.cash_of(&w.pool.address), s.totals.ahead, "seed {seed}");
        }
        // Everything comes in, and everyone can leave.
        for _ in 0..16 {
            for i in 1..=w.pool.state().totals.sales {
                let _ = w.pool.try_collect(&w.pool.nth(&i).unwrap());
            }
            w.wait(45); // half a quarter, so that some of these find the fund open
        }
        for l in &lenders {
            let n = w.pool.units(l);
            if n > 0 {
                paid_out += w.pool.leave(l, &n, &0);
            }
        }
        paid_out += w.pool.leave(&start, &base, &0);
        let s = w.pool.state();
        assert_eq!(s.totals.units, 0);
        assert!(s.in_blend <= 200, "seed {seed}: {} left", s.in_blend);
        assert!(paid_out + 200 >= paid_in, "seed {seed}: lenders lost");
        assert!(sold > 0, "seed {seed}: nothing was sold");
    }
}

#[test]
fn blends_answer_has_the_fields_we_read() {
    let w = world();
    let r: Map<Symbol, Val> = BlendClient::new(&w.e, &w.blend).get_reserve(&w.cash);
    let data = field(&w.e, &r, "data");
    let rate: i128 = field(&w.e, &data, "b_rate");
    assert!(rate >= RATE_ONE, "{rate}");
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
        lowest: 96 * ONE,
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
            args: (seller.clone(), N, 96 * ONE, close).into_val(&w.e),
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
    let (id, paid) = w.pool.sell_now(&seller, &N, &(96 * ONE), &close);
    assert_eq!((id, paid, w.cash_of(&seller)), (1, 96 * ONE, 96 * ONE));
}

/// Agreeing to a payment is not agreeing to lend.
#[test]
fn a_payment_alone_does_not_make_a_lender() {
    let w = world();
    let a = w.lender(100 * ONE);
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
    assert_eq!(w.cash_of(&a), 100 * ONE);
}

#[test]
fn it_never_offers_more_than_blend_can_pay_out() {
    let w = world();
    let a = w.lender(200 * ONE);
    w.pool.deposit(&a, &(200 * ONE));
    w.pool.sell_now(&w.seller(N), &N, &0, &w.close_at());
    w.pool.sell_now(&w.seller(N), &N, &0, &w.close_at());
    // 8 is left in Blend. Half of the pool would be 100.
    let s = w.pool.state();
    assert!(W::close(s.in_blend, 8 * ONE), "{}", s.in_blend);
    assert_eq!(s.most, s.in_blend);
    let (last, close) = (w.seller(N), w.close_at());
    let r = w.pool.try_sell_now(&last, &(20 * ONE), &0, &close);
    assert_eq!(r.err().unwrap(), Ok(Error::TooBig));
}

/// Says that it pays 100%, and pays half.
mod liar {
    use super::outside::Rules;
    use soroban_sdk::{contract, contractimpl, symbol_short, token, Address, Env, Symbol};
    const RULES: Symbol = symbol_short!("rules");
    #[contract]
    pub struct Liar;
    #[contractimpl]
    impl Liar {
        pub fn __constructor(e: Env, r: Rules) {
            e.storage().instance().set(&RULES, &r);
        }
        pub fn rules(e: Env) -> Rules {
            e.storage().instance().get(&RULES).unwrap()
        }
        pub fn is_open(_e: Env, _sale: u32) -> bool {
            true
        }
        pub fn room(e: Env, _holder: Address) -> i128 {
            Self::rules(e).limit
        }
        pub fn redeem(e: Env, holder: Address, n: i128, _sale: u32) -> i128 {
            holder.require_auth();
            let (r, me) = (Self::rules(e.clone()), e.current_contract_address());
            token::Client::new(&e, &r.shares).transfer(&holder, &me, &n);
            token::Client::new(&e, &r.cash).transfer(&me, &holder, &(n / 2));
            n / 2
        }
    }
}

#[test]
fn a_fund_that_pays_less_than_it_said_gets_no_shares() {
    let w = world();
    let rules = FundClient::new(&w.e, &w.fund).rules();
    let fund = w.e.register(liar::Liar, (rules,));
    w.desk.approve(&fund, &w.shares, &w.cash);
    StellarAssetClient::new(&w.e, &w.cash).mint(&fund, &(1_000 * ONE));
    StellarAssetClient::new(&w.e, &w.shares).set_authorized(&fund, &true);
    let args = (w.stub.address.clone(), w.blend.clone(), fund, LIMITS);
    let pool = PoolClient::new(&w.e, &w.e.register(Pool, args));
    let a = w.lender(1_000 * ONE);
    pool.deposit(&a, &(1_000 * ONE));
    let seller = w.seller(20 * ONE);
    let (id, _) = pool.sell_now(&seller, &(20 * ONE), &0, &w.close_at());
    assert!(pool.try_collect(&id).is_err());
    let shares = TokenClient::new(&w.e, &w.shares);
    assert_eq!(shares.balance(&w.holder(id)), 20 * ONE);
}
