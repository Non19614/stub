//! M2 tests: direct payment on accept, late bids, and the issuer's clawback.
//! Each was written before its fix and shown failing first.

use crate::test::{world, World};
use crate::Error;
use soroban_sdk::{testutils::Ledger as _, token::StellarAssetClient, Address};

impl World {
    fn unfreeze_cash(&self, who: &Address) {
        StellarAssetClient::new(&self.e, &self.cash).set_authorized(who, &true);
    }
    fn closes(&self, id: u32) -> u64 {
        self.stub.sale(&id).unwrap().t.bids_close
    }
    /// Move to `secs` before bidding on `id` closes.
    fn before_close(&self, id: u32, secs: u64) {
        self.e.ledger().set_timestamp(self.closes(id) - secs);
    }
}

// --- Accept pays the seller directly ---------------------------------------

#[test]
fn accept_pays_the_seller_at_once() {
    let w = world();
    let id = w.stub.list(&w.terms());
    w.stub.bid(&id, &w.b, &80);
    assert_eq!(w.stub.accept(&id), 80);
    assert_eq!(w.cash_of(&w.seller), 80, "in the wallet, not a credit");
    assert_eq!(w.stub.credit_of(&w.cash, &w.seller), 0);
    assert_eq!(w.cash_of(&w.stub.address), 0);
    assert_eq!(w.stub.withdraw(&w.cash, &w.seller), 0, "never paid twice");
}

/// A seller who cannot receive still sells, and the money waits for them.
#[test]
fn accept_keeps_a_credit_for_a_seller_who_cannot_receive() {
    let w = world();
    let id = w.stub.list(&w.terms());
    w.stub.bid(&id, &w.b, &80);
    w.freeze_cash(&w.seller);
    assert_eq!(w.stub.accept(&id), 80);
    assert_eq!(w.stub.credit_of(&w.cash, &w.seller), 80);
    assert_eq!(w.cash_of(&w.stub.address), 80);
    w.unfreeze_cash(&w.seller);
    assert_eq!(w.stub.withdraw(&w.cash, &w.seller), 80);
    assert_eq!(w.cash_of(&w.seller), 80);
}

/// Accept pays the price of this sale only. Older credits are left as they are.
#[test]
fn accept_does_not_touch_older_credits() {
    let w = world();
    let first = w.stub.list(&w.terms());
    w.stub.bid(&first, &w.b, &80);
    w.freeze_cash(&w.seller);
    w.stub.accept(&first);
    w.unfreeze_cash(&w.seller);
    let second = w.stub.list(&w.terms());
    w.stub.bid(&second, &w.a, &75);
    w.stub.accept(&second);
    assert_eq!(w.cash_of(&w.seller), 75);
    assert_eq!(w.stub.credit_of(&w.cash, &w.seller), 80);
}

// --- GAP 5: a late bid extends the auction ---------------------------------

const MIN: u64 = 60;

#[test]
fn gap5_a_bid_in_the_last_five_minutes_adds_five_minutes() {
    let w = world();
    let id = w.stub.list(&w.terms());
    let close = w.closes(id);

    w.before_close(id, 5 * MIN + 1);
    w.stub.bid(&id, &w.a, &75);
    assert_eq!(w.closes(id), close, "one second too early to extend");

    w.before_close(id, 5 * MIN);
    w.stub.bid(&id, &w.b, &76);
    assert_eq!(w.closes(id), close + 5 * MIN);

    // The outbid buyer has time to answer after the first close.
    w.e.ledger().set_timestamp(close + 1);
    w.stub.bid(&id, &w.a, &77);
    assert_eq!(w.closes(id), close + 10 * MIN);
}

#[test]
fn gap5_a_refused_bid_extends_nothing() {
    let w = world();
    let id = w.stub.list(&w.terms());
    w.stub.bid(&id, &w.a, &75);
    let close = w.closes(id);
    w.before_close(id, 1);
    assert!(w.stub.try_bid(&id, &w.b, &75).is_err());
    assert_eq!(w.closes(id), close);
}

/// Two wallets outbidding each other by the smallest raise, for as long as
/// they can: never more than 30 minutes past the close the seller chose.
#[test]
fn gap5_extensions_stop_at_thirty_minutes() {
    let w = world();
    let id = w.stub.list(&w.terms());
    let close = w.closes(id);
    for who in [&w.a, &w.b] {
        StellarAssetClient::new(&w.e, &w.cash).mint(who, &10_000);
    }
    let mut cash = 75;
    for i in 0..50 {
        w.before_close(id, 0);
        w.stub.bid(&id, if i % 2 == 0 { &w.a } else { &w.b }, &cash);
        cash += (cash + 99) / 100;
    }
    assert_eq!(w.closes(id), close + 30 * MIN);
    w.e.ledger().set_timestamp(close + 30 * MIN + 1);
    assert!(matches!(
        w.stub.try_bid(&id, &w.a, &500),
        Err(Ok(Error::NotOpen))
    ));
}

/// Nobody can close the sale during the extra time, and anyone can after it.
#[test]
fn gap5_a_stranger_cannot_close_during_the_extra_time() {
    let w = world();
    let id = w.stub.list(&w.terms());
    let close = w.closes(id);
    w.before_close(id, 1);
    w.stub.bid(&id, &w.b, &80);
    w.e.mock_auths(&[]);
    w.e.ledger().set_timestamp(close + 5 * MIN);
    assert!(w.stub.try_cancel(&id).is_err());
    w.e.ledger()
        .set_timestamp(close + 5 * MIN + 24 * 60 * MIN + 1);
    assert!(w.stub.try_cancel(&id).is_ok());
    assert_eq!(w.stub.credit_of(&w.cash, &w.b), 80);
}

/// The seller's cash-out date moves too, so the winner never loses time.
#[test]
fn gap5_the_sellers_cutoff_moves_with_the_close() {
    let w = world();
    let mut t = w.terms();
    t.seller_cutoff = t.bids_close + 10;
    let id = w.stub.list(&t);
    w.before_close(id, 1);
    w.stub.bid(&id, &w.b, &80);
    let s = w.stub.sale(&id).unwrap();
    assert_eq!(s.t.seller_cutoff, s.t.bids_close + 10);
}

// --- Every new bid is at least 1% higher -----------------------------------

#[test]
fn a_new_bid_is_at_least_one_percent_higher_rounded_up() {
    // best bid, the lowest amount that beats it
    for (best, next) in [
        (1, 2),
        (99, 100),
        (100, 101),
        (101, 103),
        (200, 202),
        (800_000_001, 808_000_002),
    ] {
        let w = world();
        for who in [&w.a, &w.b] {
            StellarAssetClient::new(&w.e, &w.cash).mint(who, &1_000_000_000);
        }
        let mut t = w.terms();
        t.lowest = 1;
        let id = w.stub.list(&t);
        w.stub.bid(&id, &w.a, &best); // the first bid only has to meet the lowest
        assert!(
            matches!(
                w.stub.try_bid(&id, &w.b, &(next - 1)),
                Err(Ok(Error::TooLow))
            ),
            "{} over {best}",
            next - 1
        );
        assert!(
            w.stub.try_bid(&id, &w.b, &next).is_ok(),
            "{next} over {best}"
        );
    }
}
