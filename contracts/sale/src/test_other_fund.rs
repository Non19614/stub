//! A fund that is not ours, written only from docs/for-issuers.md.
//!
//! It behaves like the private-credit funds in the README: it buys shares back in
//! a window once a quarter, and only up to a limit for everyone together. It knows
//! nothing about Stub and ignores the sale number. Stub must still sell its shares,
//! pay the buyer first over several quarters, and lose or invent nothing.

use crate::test::{world, World};
use crate::{Error, Stage, Terms};
use soroban_sdk::{contract, contractimpl, symbol_short, token, Address, Env, Symbol};

const DAY: u64 = 86_400;
const QUARTER: u64 = 91 * DAY;
const WINDOW: u64 = 5 * DAY;
const LIMIT: i128 = 40;

const FROM: Symbol = symbol_short!("from");
const SHARES: Symbol = symbol_short!("shares");
const CASH: Symbol = symbol_short!("cash");
const PRICE: Symbol = symbol_short!("price");

#[contract]
pub struct Quarterly;

#[contractimpl]
impl Quarterly {
    /// The first window opens a quarter after `from`. A share pays `price` percent.
    pub fn __constructor(e: Env, from: u64, shares: Address, cash: Address, price: i128) {
        let s = e.storage().instance();
        s.set(&FROM, &from);
        s.set(&SHARES, &shares);
        s.set(&CASH, &cash);
        s.set(&PRICE, &price);
    }

    /// Shares it still buys in this window. None when the window is shut.
    pub fn room(e: Env) -> Option<i128> {
        let since = e.ledger().timestamp() - e.storage().instance().get::<_, u64>(&FROM).unwrap();
        let quarter = since / QUARTER;
        let used: i128 = e.storage().persistent().get(&quarter).unwrap_or(0);
        (quarter > 0 && since % QUARTER < WINDOW).then_some(LIMIT - used)
    }

    pub fn is_open(e: Env, _key: u32) -> bool {
        Self::room(e).is_some_and(|n| n > 0)
    }

    pub fn redeem(e: Env, holder: Address, n: i128, _key: u32) -> i128 {
        holder.require_auth();
        assert!(Self::room(e.clone()).is_some_and(|room| n <= room));
        let s = e.storage().instance();
        let quarter = (e.ledger().timestamp() - s.get::<_, u64>(&FROM).unwrap()) / QUARTER;
        let used: i128 = e.storage().persistent().get(&quarter).unwrap_or(0);
        e.storage().persistent().set(&quarter, &(used + n));
        let me = e.current_contract_address();
        let pays = n * s.get::<_, i128>(&PRICE).unwrap() / 100;
        token::Client::new(&e, &s.get(&SHARES).unwrap()).transfer(&holder, &me, &n);
        token::Client::new(&e, &s.get(&CASH).unwrap()).transfer(&me, &holder, &pays);
        pays
    }
}

/// What an issuer does: put the fund on the ledger with cash, and have it approved.
fn quarterly(w: &World, price: i128) -> QuarterlyClient<'static> {
    let now = w.e.ledger().timestamp();
    let id = w.e.register(Quarterly, (now, &w.shares, &w.cash, price));
    token::StellarAssetClient::new(&w.e, &w.cash).mint(&id, &100_000);
    w.stub.approve(&id, &w.shares, &w.cash);
    QuarterlyClient::new(&w.e, &id)
}

/// 100 shares, sold to `buyer` for 80. No interest, so the numbers are easy to follow.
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
fn another_fund_pays_over_three_quarters_and_the_buyer_comes_first() {
    let w = world();
    let fund = quarterly(&w, 100);
    let id = sold(&w, &fund, &w.a);
    assert_eq!(w.cash_of(&w.seller), 80, "cash on the first day");

    // Shut: nobody can cash out, and nothing moves.
    assert!(w.stub.try_settle(&id, &40, &1).is_err());

    // The buyer gets everything until the 80 is repaid. Then the rest is split.
    for (n, buyer, stub) in [(40, 40, 0), (40, 80, 0), (20, 90, 10)] {
        w.warp(QUARTER);
        w.stub.settle(&id, &n, &n);
        assert_eq!((got(&w, &w.a), got(&w, &w.seller)), (buyer, stub));
    }
    assert!(w.stub.sale(&id).unwrap().stage == Stage::Done);
    assert_eq!(w.shares_of(&fund.address), 100, "the fund has every share");
}

#[test]
fn asking_for_more_than_the_quarter_allows_moves_nothing() {
    let w = world();
    let fund = quarterly(&w, 100);
    let id = sold(&w, &fund, &w.a);
    w.warp(QUARTER);
    assert!(w.stub.try_settle(&id, &41, &1).is_err());
    assert_eq!(got(&w, &w.a), 0);
    assert_eq!(w.shares_of(&w.holder(id)), 100);
    w.warp(WINDOW);
    assert!(
        w.stub.try_settle(&id, &40, &1).is_err(),
        "the window has shut"
    );
}

#[test]
fn two_sales_share_one_quarters_limit_and_neither_pays_for_the_other() {
    let w = world();
    let fund = quarterly(&w, 90);
    token::StellarAssetClient::new(&w.e, &w.shares).mint(&w.seller, &1000);
    let (one, two) = (sold(&w, &fund, &w.a), sold(&w, &fund, &w.b));
    let left = |id: u32| w.stub.sale(&id).unwrap().left;

    let mut quarters = 0;
    while left(one) + left(two) > 0 {
        w.warp(QUARTER);
        quarters += 1;
        for id in [one, two] {
            let n = left(id).min(fund.room().unwrap());
            if n > 0 {
                w.stub.settle(&id, &n, &1);
            }
        }
    }
    assert_eq!(quarters, 5, "200 shares, 40 a quarter");
    // Each sale paid in 90: 80 to its buyer, and the other 10 in two halves.
    assert_eq!((got(&w, &w.a), got(&w, &w.b)), (85, 85));
    assert_eq!(got(&w, &w.seller), 10);
    assert_eq!(
        w.cash_of(&w.stub.address),
        180,
        "exactly what is owed is there"
    );
}

#[test]
fn a_fund_is_refused_until_it_is_approved_and_no_sale_changes_when_it_is_revoked() {
    let w = world();
    let fund = quarterly(&w, 100);
    let id = sold(&w, &fund, &w.a);
    w.stub.revoke(&fund.address, &w.shares, &w.cash);
    let again = Terms {
        fund: fund.address.clone(),
        ..w.terms()
    };
    assert_eq!(w.stub.try_list(&again), Err(Ok(Error::NotApproved)));
    w.warp(QUARTER);
    w.stub.settle(&id, &40, &40);
    assert_eq!(got(&w, &w.a), 40);
}
