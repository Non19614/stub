//! A fund can take years to pay. Records on Stellar go to an archive when nobody
//! pays to keep them. Nothing may be lost, forgotten or paid twice because of it.

use crate::test::{world, World};
use soroban_sdk::testutils::{storage::Persistent as _, Ledger as _};

const FIVE_YEARS: u64 = 5 * 365 * 24 * 3600;

/// Time passes with nobody using the contract. A ledger closes about every 5 seconds.
fn sleep(w: &World, secs: u64) {
    w.e.ledger().with_mut(|l| {
        l.timestamp += secs;
        l.sequence_number += (secs / 5) as u32;
    });
}

fn sale(w: &World) -> u32 {
    let id = w.stub.list(&w.terms());
    w.stub.bid(&id, &w.b, &80);
    id
}

#[test]
fn a_sale_wakes_up_after_five_years() {
    let w = world();
    let id = sale(&w);
    w.stub.accept(&id);
    let ttl = w.e.as_contract(&w.stub.address, || {
        w.e.storage().persistent().get_ttl(&crate::Key::Sale(id))
    });
    assert!(
        (ttl as u64) * 5 < FIVE_YEARS,
        "the record must really expire"
    );
    sleep(&w, FIVE_YEARS);
    // 80 at 10% a year for five years.
    assert_eq!(w.stub.owed(&id).total, 120);
    w.open_desk(id, 20_000);
    assert_eq!(w.stub.settle(&id, &100, &0), (160, 40));
    sleep(&w, FIVE_YEARS);
    // The money that was put aside is archived too, and comes back once.
    let had = w.cash_of(&w.b);
    assert_eq!(w.stub.withdraw(&w.cash, &w.b), 160);
    assert_eq!(w.stub.withdraw(&w.cash, &w.b), 0);
    assert_eq!(w.cash_of(&w.b), had + 160);
    assert_eq!(w.stub.withdraw(&w.cash, &w.seller), 40);
    assert_eq!(w.cash_of(&w.stub.address), 0);
}

#[test]
fn an_archived_bid_is_not_forgotten() {
    let w = world();
    let id = sale(&w);
    sleep(&w, FIVE_YEARS);
    w.stub.cancel(&id);
    assert_eq!(w.stub.withdraw(&w.cash, &w.b), 80);
    assert_eq!(w.stub.return_shares(&id), 100);
}

#[test]
fn an_archived_count_does_not_start_again() {
    let w = world();
    let first = sale(&w);
    let used = w.holder(first);
    sleep(&w, FIVE_YEARS);
    // Starting again at 1 would aim the next sale at the first sale's contract.
    assert_ne!(w.stub.next_holder(&w.seller), used);
}
