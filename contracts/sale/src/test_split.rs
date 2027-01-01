//! What the split promises, for payouts nobody chose by hand.
//!
//! proptest makes up the price, the rate, the seller's share, the wait and what the fund pays, in
//! one payout or in many, and runs each through the real contract, the real holding contract and a
//! fund. When something breaks it looks for the smallest case that still does.
//!
//! Every run is the same: the random numbers start from a fixed seed.

use crate::test::{world, World};
use crate::{Stage, Terms};
use proptest::{
    prelude::*,
    test_runner::{Config, RngAlgorithm, TestCaseResult, TestRng, TestRunner},
};
use soroban_sdk::token::StellarAssetClient;
use std::{fmt::Debug, vec::Vec};

const YEAR: u64 = 365 * 24 * 3600;
/// The fund pays so many ten-thousandths of a share's price, so these amounts divide without a rest.
const LOT: i128 = 10_000;

fn forall<S: Strategy>(cases: u32, what: S, holds: impl Fn(S::Value) -> TestCaseResult)
where
    S::Value: Debug,
{
    let config = Config {
        cases,
        failure_persistence: None,
        ..Config::default()
    };
    let seed = TestRng::deterministic_rng(RngAlgorithm::ChaCha);
    if let Err(e) = TestRunner::new_with_rng(config, seed).run(&what, holds) {
        panic!("{e}");
    }
}

#[derive(Clone, Debug)]
struct Case {
    /// Shares, in lots, for each payout.
    lots: Vec<i128>,
    /// What the buyer pays, in ten-thousandths of the shares.
    price: i128,
    rate_bps: u32,
    seller_bps: u32,
    /// Seconds from the sale until the fund opens.
    wait: u64,
    /// What the fund pays for each payout, in ten-thousandths.
    pays: Vec<i128>,
}
fn cases() -> impl Strategy<Value = Case> {
    (1usize..8)
        .prop_flat_map(|n| {
            (
                prop::collection::vec(1i128..50_000, n),
                1i128..=12_000,
                0u32..=10_000,
                0u32..=10_000,
                0u64..=10 * YEAR,
                prop::collection::vec(1i128..=20_000, n),
            )
        })
        .prop_map(|(lots, price, rate_bps, seller_bps, wait, pays)| Case {
            lots,
            price,
            rate_bps,
            seller_bps,
            wait,
            pays,
        })
}

/// A sale that is sold, and whose fund opens after the wait. Gives its number and its shares.
fn sold(w: &World, c: &Case) -> (u32, i128) {
    let count = c.lots.iter().sum::<i128>() * LOT;
    let cash = count / LOT * c.price;
    StellarAssetClient::new(&w.e, &w.shares).mint(&w.seller, &count);
    StellarAssetClient::new(&w.e, &w.cash).mint(&w.b, &cash);
    StellarAssetClient::new(&w.e, &w.cash).mint(&w.fund.address, &(count * 2));
    let id = w.stub.list(&Terms {
        count,
        lowest: 1,
        rate_bps: c.rate_bps,
        seller_bps: c.seller_bps,
        ..w.terms()
    });
    w.stub.bid(&id, &w.b, &cash);
    w.stub.accept(&id);
    w.warp(c.wait);
    w.open_desk(id, c.pays[0]);
    // The clock of the interest stops here, so every payout below finds the same debt.
    w.stub.mark_payable(&id);
    (id, count)
}

#[test]
fn split_gives_out_all_of_every_payout_and_repays_the_lenders_first() {
    forall(150, cases(), |c| {
        let w = world();
        let (id, count) = sold(&w, &c);
        let first = w.stub.owed(&id);
        let debt = first.principal + first.interest;
        let (mut left, mut lenders, mut stub, mut paid) = (count, 0i128, 0i128, 0i128);
        for (lots, pays) in c.lots.iter().zip(&c.pays) {
            w.open_desk(id, *pays);
            let fund_had = w.cash_of(&w.fund.address);
            let (to_buyer, to_seller) = w.stub.settle(&id, &(lots * LOT), &0);
            let got = fund_had - w.cash_of(&w.fund.address);

            prop_assert_eq!(got, lots * pays, "the fund paid what it said");
            prop_assert_eq!(to_buyer + to_seller, got, "all of it was given out");
            prop_assert!(
                to_buyer >= 0 && to_seller >= 0,
                "nobody is paid less than nothing"
            );
            lenders += to_buyer;
            stub += to_seller;
            paid += got;
            left -= lots * LOT;
            if to_seller > 0 {
                prop_assert!(
                    lenders >= debt,
                    "a stub was paid before the lenders had it all back"
                );
            }
            if paid <= debt {
                prop_assert_eq!(stub, 0, "the lenders are still owed, so there is no stub");
            }
        }
        prop_assert_eq!(lenders + stub, paid);
        prop_assert!(lenders >= paid.min(debt), "the lenders come first");
        // What the contract wrote down, and what people can really take out, are the same sums.
        let s = w.stub.sale(&id).unwrap();
        prop_assert!(left == 0 && s.left == 0 && s.stage == Stage::Done);
        prop_assert_eq!((s.paid_in, s.to_seller), (paid, stub));
        prop_assert_eq!(w.stub.withdraw(&w.cash, &w.b), lenders);
        prop_assert_eq!(w.stub.withdraw(&w.cash, &w.seller), stub);
        prop_assert_eq!(w.cash_of(&w.stub.address), 0, "the contract keeps nothing");
        Ok(())
    });
}

#[test]
fn split_of_many_small_payouts_equals_one() {
    forall(100, cases(), |mut c| {
        // The same price all the way, or the two would not be paid the same.
        let pays = c.pays[0];
        c.pays.iter_mut().for_each(|p| *p = pays);
        let (many, one) = (world(), world());
        let (a, count) = sold(&many, &c);
        let (b, _) = sold(&one, &c);
        let mut stub = 0;
        for lots in &c.lots {
            stub += many.stub.settle(&a, &(lots * LOT), &0).1;
        }
        let (lenders, at_once) = one.stub.settle(&b, &count, &0);
        prop_assert_eq!(many.stub.sale(&a).unwrap().paid_in, lenders + at_once);
        // The seller's part is rounded down in each payout, so at most one unit is lost in each,
        // and the lenders get it. A unit is 0.0000001 of a dollar.
        let lost = at_once - stub;
        prop_assert!(
            lost >= 0 && lost < c.lots.len() as i128,
            "{} payouts paid a stub of {}, and one paid {}",
            c.lots.len(),
            stub,
            at_once
        );
        Ok(())
    });
}

#[test]
fn split_shown_beforehand_is_the_split_that_is_paid() {
    forall(100, cases(), |c| {
        let w = world();
        let (id, count) = sold(&w, &c);
        let price = count / LOT * c.price;
        let got = count / LOT * c.pays[0];
        let shown = w
            .stub
            .quote(&price, &c.rate_bps, &c.seller_bps, &c.wait, &got);
        prop_assert_eq!(w.stub.settle(&id, &count, &0), shown);
        Ok(())
    });
}
