//! Written for bugs that were planted on purpose and that no other test noticed.
//! Each test names the exact edge. Numbers are written out, not taken from the
//! contract's own constants, so that changing a constant is noticed too.

use crate::test::{world, World};
use crate::{Error, Part, Stage};
use soroban_sdk::{
    testutils::{Address as _, Events as _, Ledger as _, MockAuth, MockAuthInvoke},
    token::{StellarAssetClient, TokenClient},
    Address, IntoVal,
};

const DAY: u64 = 86_400;

fn sold(w: &World) -> u32 {
    let id = w.stub.list(&w.terms());
    w.stub.bid(&id, &w.b, &80);
    w.stub.accept(&id);
    id
}
fn go_to(w: &World, time: u64) {
    w.e.ledger().with_mut(|l| l.timestamp = time);
}

#[test]
fn an_auction_may_last_thirty_days_and_not_a_second_more() {
    let w = world();
    let now = w.e.ledger().timestamp();
    let mut t = w.terms();
    t.bids_close = now + 30 * DAY + 1;
    t.seller_cutoff = t.bids_close;
    assert_eq!(w.stub.try_list(&t), Err(Ok(Error::BadClose)));
    t.bids_close = now + 30 * DAY;
    t.seller_cutoff = t.bids_close;
    assert!(w.stub.try_list(&t).is_ok());
}

#[test]
fn the_sellers_date_may_be_a_year_later_and_not_a_second_more() {
    let w = world();
    let mut t = w.terms();
    t.seller_cutoff = t.bids_close + 365 * DAY + 1;
    assert_eq!(w.stub.try_list(&t), Err(Ok(Error::BadClose)));
    t.seller_cutoff = t.bids_close + 365 * DAY;
    assert!(w.stub.try_list(&t).is_ok());
}

#[test]
fn each_bad_number_is_refused_alone() {
    let w = world();
    for (count, lowest) in [(0, 70), (-1, 70), (100, 0), (100, -1)] {
        let mut t = w.terms();
        t.count = count;
        t.lowest = lowest;
        assert_eq!(
            w.stub.try_list(&t),
            Err(Ok(Error::BadTerms)),
            "{count} {lowest}"
        );
    }
}

#[test]
fn the_seller_may_cash_out_from_the_very_second_of_their_date() {
    let w = world();
    let id = sold(&w);
    w.open_desk(id, 20_000);
    let date = w.stub.sale(&id).unwrap().t.seller_cutoff;
    go_to(&w, date - 1);
    assert_eq!(
        w.stub.try_settle_by_seller(&id, &100, &0),
        Err(Ok(Error::TooEarly))
    );
    go_to(&w, date);
    assert!(w.stub.try_settle_by_seller(&id, &100, &0).is_ok());
}

#[test]
fn a_payout_of_exactly_what_is_owed_is_enough_for_the_seller() {
    let w = world();
    let id = sold(&w);
    go_to(&w, w.stub.sale(&id).unwrap().t.seller_cutoff);
    assert_eq!(w.stub.owed(&id).total, 80);
    w.open_desk(id, 7_900);
    assert_eq!(
        w.stub.try_settle_by_seller(&id, &100, &0),
        Err(Ok(Error::NotFull))
    );
    w.open_desk(id, 8_000);
    assert_eq!(w.stub.settle_by_seller(&id, &100, &0), (80, 0));
}

/// Somebody sends shares to the holding contract. They are not part of the sale.
#[test]
fn shares_sent_by_a_stranger_cannot_be_cashed_out() {
    let w = world();
    let id = sold(&w);
    let holder = w.stub.sale(&id).unwrap().holder;
    TokenClient::new(&w.e, &w.shares).transfer(&w.seller, &holder, &50);
    w.open_desk(id, 10_000);
    assert_eq!(w.stub.owed(&id).shares, 100);
    for n in [101, 150, 0, -1] {
        assert_eq!(
            w.stub.try_settle(&id, &n, &0),
            Err(Ok(Error::TooMany)),
            "{n}"
        );
    }
    w.stub.settle(&id, &100, &0);
    assert!(w.stub.sale(&id).unwrap().stage == Stage::Done);
}

#[test]
fn the_running_totals_add_up() {
    let w = world();
    let id = sold(&w);
    w.open_desk(id, 20_000);
    w.stub.settle(&id, &50, &0); // 100: 80 owed, then 10 each
    w.stub.settle(&id, &50, &0); // 100: 50 each
    let s = w.stub.sale(&id).unwrap();
    assert_eq!((s.paid_in, s.to_seller), (200, 60));
}

#[test]
fn the_best_bid_can_be_read() {
    let w = world();
    let id = w.stub.list(&w.terms());
    assert!(w.stub.best_bid(&id).is_none());
    w.stub.bid(&id, &w.b, &80);
    let b = w.stub.best_bid(&id).unwrap();
    assert_eq!((b.buyer, b.cash), (w.b.clone(), 80));
}

/// Nothing owed must mean nothing sent and nothing announced, even to a frozen wallet.
#[test]
fn nothing_owed_sends_nothing() {
    let w = world();
    let id = sold(&w);
    w.open_desk(id, 10_000);
    w.stub.settle(&id, &100, &0);
    let shares = StellarAssetClient::new(&w.e, &w.shares);
    shares.set_authorized(&w.seller, &false);
    assert_eq!(w.stub.return_shares(&id), 0);
    assert!(w.e.events().all().events().is_empty());
    assert_eq!(w.stub.withdraw(&w.cash, &w.a), 0);
    assert!(w.e.events().all().events().is_empty());
}

// --- lines deleted on purpose ---------------------------------------------

/// Without this, anyone could approve a fund of their own and take real shares.
#[test]
fn only_the_admin_changes_the_list_of_funds() {
    let w = world();
    let thief = Address::generate(&w.e);
    let own_fund = Address::generate(&w.e);
    for (name, fund) in [("approve", &own_fund), ("revoke", &w.fund.address)] {
        for who in [&thief, &w.seller] {
            let invoke = MockAuthInvoke {
                contract: &w.stub.address,
                fn_name: name,
                args: (fund, &w.shares, &w.cash).into_val(&w.e),
                sub_invokes: &[],
            };
            let signed = [MockAuth {
                address: who,
                invoke: &invoke,
            }];
            let stub = w.stub.mock_auths(&signed);
            let r = match name {
                "approve" => stub.try_approve(fund, &w.shares, &w.cash),
                _ => stub.try_revoke(fund, &w.shares, &w.cash),
            };
            assert!(r.is_err(), "{name}");
        }
    }
    assert!(!w.stub.is_approved(&own_fund, &w.shares, &w.cash));
    assert!(w.stub.is_approved(&w.fund.address, &w.shares, &w.cash));
}

#[test]
fn nothing_can_be_done_with_a_sale_that_is_not_sold() {
    let w = world();
    let open = w.stub.list(&w.terms());
    let over = sold(&w);
    for id in [open, over] {
        w.open_desk(id, 10_000);
    }
    w.stub.mark_payable(&over);
    w.stub.settle(&over, &100, &0);
    go_to(&w, w.stub.sale(&open).unwrap().t.seller_cutoff);
    for id in [open, over] {
        let no = Error::NotSold;
        assert_eq!(w.stub.try_mark_payable(&id), Err(Ok(no)));
        assert_eq!(w.stub.try_mark_closed(&id), Err(Ok(no)));
        assert_eq!(w.stub.try_settle(&id, &100, &0), Err(Ok(no)));
        assert_eq!(w.stub.try_settle_by_seller(&id, &100, &0), Err(Ok(no)));
        assert_eq!(w.stub.try_owed(&id), Err(Ok(no)));
    }
}

#[test]
fn frozen_shares_are_refused_by_name() {
    let w = world();
    let id = sold(&w);
    w.open_desk(id, 10_000);
    StellarAssetClient::new(&w.e, &w.shares).set_authorized(&w.holder(id), &false);
    assert_eq!(w.stub.try_settle(&id, &100, &0), Err(Ok(Error::Frozen)));
}

/// Interest starts when the seller accepts, not when the clock did.
#[test]
fn no_interest_from_before_the_sale() {
    let w = world();
    go_to(&w, 50 * 365 * DAY);
    let id = sold(&w);
    assert_eq!(w.stub.owed(&id).total, 80);
}

#[test]
fn interest_is_paid_once() {
    let w = world();
    let id = sold(&w);
    go_to(&w, w.e.ledger().timestamp() + 365 * DAY);
    assert_eq!(w.stub.owed(&id).interest, 8);
    w.open_desk(id, 20_000);
    assert_eq!(w.stub.settle(&id, &50, &0), (94, 6)); // 88 owed, 12 over
    let o = w.stub.owed(&id);
    assert_eq!((o.principal, o.interest), (0, 0));
    assert_eq!(w.stub.settle(&id, &50, &0), (50, 50));
}

/// The issuer gives shares back after the sale is over, and the stub has a new owner.
#[test]
fn shares_that_come_back_go_to_the_stubs_owner() {
    let w = world();
    let id = sold(&w);
    StellarAssetClient::new(&w.e, &w.shares).mint(&w.a, &1);
    w.stub.offer(&id, &Part::Stub, &Some(w.a.clone()));
    w.stub.take(&id, &Part::Stub, &100, &80);
    w.open_desk(id, 10_000);
    w.stub.settle(&id, &100, &0);
    StellarAssetClient::new(&w.e, &w.shares).mint(&w.holder(id), &30);
    let (new, first) = (w.shares_of(&w.a), w.shares_of(&w.seller));
    assert_eq!(w.stub.return_shares(&id), 30);
    assert_eq!(
        (w.shares_of(&w.a), w.shares_of(&w.seller)),
        (new + 30, first)
    );
}

/// Somebody sends cash to the holding contract. It is not part of the payout.
#[test]
fn cash_sent_by_a_stranger_changes_no_payout() {
    let w = world();
    let id = sold(&w);
    TokenClient::new(&w.e, &w.cash).transfer(&w.a, &w.holder(id), &7);
    w.open_desk(id, 10_000);
    assert_eq!(w.stub.settle(&id, &100, &0), (90, 10));
}

/// The test fund is a stand-in, but the demo relies on it.
#[test]
fn the_test_fund_obeys_only_its_admin_and_says_what_it_does() {
    let w = world();
    w.fund.set(&7, &true, &5_000);
    let c = w.fund.cfg(&7).unwrap();
    assert_eq!((c.open, c.rate_bps), (true, 5_000));
    assert!(w.fund.meta().admin == w.admin && w.fund.meta().shares == w.shares);
    assert_eq!(w.fund.redeem(&w.seller, &10, &7), 5);
    assert!(w.fund.mock_auths(&[]).try_set(&7, &true, &20_000).is_err());
    assert_eq!(w.fund.cfg(&7).unwrap().rate_bps, 5_000);
}

/// WORKS, and is written down in LIMITS.md: the seller bids with a second wallet, so
/// that an honest buyer has to pay more. If nobody does, it costs the seller nothing.
#[test]
fn a_seller_can_push_the_price_up_with_a_second_wallet() {
    let w = world();
    let second = &w.a; // the seller's own
    let had = w.cash_of(second);
    let id = w.stub.list(&w.terms());
    w.stub.bid(&id, &w.b, &70);
    w.stub.bid(&id, second, &90);
    assert_eq!(w.stub.try_bid(&id, &w.b, &80), Err(Ok(Error::TooLow)));
    // The honest buyer stops here. The seller cancels and has everything back.
    w.stub.cancel(&id);
    assert_eq!(w.stub.withdraw(&w.cash, second), 90);
    assert_eq!(w.cash_of(second), had);
    assert_eq!(w.stub.return_shares(&id), 100);
    // The honest buyer has lost nothing either.
    assert_eq!(w.stub.withdraw(&w.cash, &w.b), 70);
}
