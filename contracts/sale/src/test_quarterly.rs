//! The live site's second test fund (contracts/quarterly), sold through Stub. The
//! clock opens it, each holder may hand in 40 shares a quarter, and nobody runs it.

use crate::test::{world, World};
use crate::{Error, Stage, Terms};
use quarterly::{FundError, Quarterly, QuarterlyClient, Rules};
use soroban_sdk::{testutils::Address as _, token::StellarAssetClient, Address};

const EVERY: u64 = 90;
const WINDOW: u64 = 60;
const LIMIT: i128 = 40;

fn rules(w: &World) -> Rules {
    Rules {
        shares: w.shares.clone(),
        cash: w.cash.clone(),
        start: w.e.ledger().timestamp(),
        every: EVERY,
        window: WINDOW,
        limit: LIMIT,
        price_bps: 10_000,
    }
}

fn fund_with(w: &World, r: Rules) -> QuarterlyClient<'static> {
    let id = w.e.register(Quarterly, (r,));
    StellarAssetClient::new(&w.e, &w.cash).mint(&id, &100_000);
    w.stub.approve(&id, &w.shares, &w.cash);
    QuarterlyClient::new(&w.e, &id)
}

fn quarterly(w: &World) -> QuarterlyClient<'static> {
    fund_with(w, rules(w))
}

/// 100 shares sold to `buyer` for 80, with no interest.
fn sold(w: &World, fund: &QuarterlyClient, buyer: &Address) -> u32 {
    let id = w.stub.list(&Terms {
        fund: fund.address.clone(),
        rate_bps: 0,
        ..w.terms()
    });
    w.stub.bid(&id, buyer, &80);
    w.stub.accept(&id);
    id
}

fn got(w: &World, who: &Address) -> i128 {
    w.stub.credit_of(&w.cash, who)
}

#[test]
fn the_seller_has_cash_at_once_and_the_fund_takes_three_quarters() {
    let w = world();
    let fund = quarterly(&w);
    let id = sold(&w, &fund, &w.a);
    assert_eq!(w.cash_of(&w.seller), 80);
    for (n, buyer, stub) in [(40, 40, 0), (40, 80, 0), (20, 90, 10)] {
        w.stub.settle(&id, &n, &n);
        assert_eq!((got(&w, &w.a), got(&w, &w.seller)), (buyer, stub));
        w.warp(EVERY);
    }
    assert!(w.stub.sale(&id).unwrap().stage == Stage::Done);
}

#[test]
fn the_limit_holds_within_a_quarter_and_starts_again_in_the_next() {
    let w = world();
    let fund = quarterly(&w);
    let id = sold(&w, &fund, &w.a);
    let holder = w.holder(id);
    assert_eq!(fund.room(&holder), 40);
    w.stub.settle(&id, &30, &30);
    assert_eq!(fund.room(&holder), 10);
    assert!(w.stub.try_settle(&id, &11, &1).is_err(), "one too many");
    assert_eq!(w.shares_of(&holder), 70, "and nothing moved");
    w.stub.settle(&id, &10, &10);
    assert!(w.stub.try_settle(&id, &1, &1).is_err());
    w.warp(EVERY);
    assert_eq!(fund.room(&holder), 40);
    w.stub.settle(&id, &40, &40);
}

#[test]
fn the_window_opens_and_shuts_to_the_second() {
    let w = world();
    let fund = quarterly(&w);
    let id = sold(&w, &fund, &w.a);
    w.warp(WINDOW - 1);
    assert!(fund.is_open(&id));
    w.warp(1);
    assert!(!fund.is_open(&id));
    assert_eq!(fund.room(&w.holder(id)), 0);
    assert_eq!(
        fund.try_redeem(&w.a, &1, &id),
        Err(Ok(FundError::Shut)),
        "refused because it is shut"
    );
    assert!(w.stub.try_settle(&id, &40, &1).is_err());
    w.warp(EVERY - WINDOW - 1);
    assert!(!fund.is_open(&id));
    w.warp(1);
    assert!(fund.is_open(&id));
}

#[test]
fn it_is_shut_before_the_first_quarter() {
    let w = world();
    let r = rules(&w);
    let start = r.start + 1;
    let fund = fund_with(&w, Rules { start, ..r });
    assert!(!fund.is_open(&1));
    w.warp(1);
    assert!(fund.is_open(&1));
}

#[test]
fn one_sale_never_uses_up_the_limit_of_another() {
    let w = world();
    let fund = quarterly(&w);
    let (one, two) = (sold(&w, &fund, &w.a), sold(&w, &fund, &w.b));
    w.stub.settle(&one, &40, &40);
    assert_eq!(fund.room(&w.holder(two)), 40);
    // Not even a holder who names the other sale's number.
    StellarAssetClient::new(&w.e, &w.shares).mint(&w.b, &40);
    fund.redeem(&w.b, &40, &two);
    w.stub.settle(&two, &40, &40);
    assert_eq!(got(&w, &w.b), 40);
}

#[test]
fn interest_stops_while_the_window_is_open_and_runs_again_after() {
    let w = world();
    let fund = quarterly(&w);
    let id = sold(&w, &fund, &w.a);
    w.stub.mark_payable(&id);
    assert_eq!(w.stub.try_mark_closed(&id), Err(Ok(Error::StillOpen)));
    w.warp(WINDOW);
    w.stub.mark_closed(&id);
    assert!(!w.stub.owed(&id).payable);
    assert_eq!(w.stub.try_mark_payable(&id), Err(Ok(Error::NotPayable)));
}

#[test]
fn only_the_holder_can_hand_in_its_shares() {
    let w = world();
    let fund = quarterly(&w);
    let thief = Address::generate(&w.e);
    w.e.set_auths(&[]);
    assert!(fund.try_redeem(&w.seller, &1, &1).is_err());
    assert_eq!(w.shares_of(&w.seller), 1000);
    assert_eq!(w.cash_of(&thief), 0);
}

#[test]
fn a_fund_that_pays_less_leaves_the_buyer_first_and_the_stub_empty() {
    let w = world();
    let fund = fund_with(
        &w,
        Rules {
            price_bps: 7_000,
            ..rules(&w)
        },
    );
    let id = sold(&w, &fund, &w.a);
    for n in [40, 40, 20] {
        w.stub.settle(&id, &n, &1);
        w.warp(EVERY);
    }
    assert_eq!((got(&w, &w.a), got(&w, &w.seller)), (70, 0));
}

#[test]
fn rules_that_make_no_sense_are_refused() {
    let w = world();
    let r = rules(&w);
    let refused = |r: Rules| {
        std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
            w.e.register(Quarterly, (r,));
        }))
        .is_err()
    };
    assert!(!refused(r.clone()));
    for bad in [
        Rules {
            window: 0,
            ..r.clone()
        },
        Rules {
            window: EVERY + 1,
            ..r.clone()
        },
        Rules {
            limit: 0,
            ..r.clone()
        },
        Rules {
            price_bps: 0,
            ..r.clone()
        },
    ] {
        assert!(refused(bad));
    }
}
