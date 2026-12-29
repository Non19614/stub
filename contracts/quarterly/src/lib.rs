#![no_std]
//! TEST STAND-IN for a fund that lets holders out slowly. NOT a real fund, and it
//! holds no real money.
//!
//! Private-credit funds often buy shares back once a quarter, and only up to a
//! limit. Here the clock opens and shuts the window, and each holder may hand in at
//! most `limit` shares per quarter. There is no admin: nobody can open it early, keep
//! it shut, or change a rule. On testnet a quarter lasts a minute and a half.

use soroban_sdk::{contract, contracterror, contractimpl, contracttype, token, Address, Env};

#[contracterror]
#[derive(Copy, Clone, Debug, PartialEq)]
#[repr(u32)]
pub enum FundError {
    /// This quarter's window has shut.
    Shut = 1,
    /// More shares than this holder may still hand in this quarter.
    OverLimit = 2,
    BadRules = 3,
}

#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub struct Rules {
    pub shares: Address,
    pub cash: Address,
    /// Ledger time at which the first quarter begins.
    pub start: u64,
    /// Seconds in a quarter.
    pub every: u64,
    /// Seconds at the beginning of each quarter in which the fund buys.
    pub window: u64,
    /// Shares one holder may hand in per quarter.
    pub limit: i128,
    /// Cash paid for a share, in hundredths of a percent of one cash unit.
    pub price_bps: i128,
}

#[contracttype]
enum Key {
    Rules,
    /// The last quarter in which this holder handed in shares, and how many.
    Used(Address),
}

#[contract]
pub struct Quarterly;

fn rules_of(e: &Env) -> Rules {
    e.storage().instance().get(&Key::Rules).unwrap()
}

/// The number of the quarter whose window is open now, if one is.
fn open_quarter(e: &Env, r: &Rules) -> Option<u64> {
    let since = e.ledger().timestamp().checked_sub(r.start)?;
    (since % r.every < r.window).then_some(since / r.every)
}

fn used(e: &Env, holder: &Address, quarter: u64) -> i128 {
    let last: Option<(u64, i128)> = e.storage().persistent().get(&Key::Used(holder.clone()));
    match last {
        Some((q, n)) if q == quarter => n,
        _ => 0,
    }
}

#[contractimpl]
impl Quarterly {
    pub fn __constructor(e: Env, rules: Rules) -> Result<(), FundError> {
        let r = &rules;
        if r.window == 0 || r.window > r.every || r.limit <= 0 || r.price_bps <= 0 {
            return Err(FundError::BadRules);
        }
        e.storage().instance().set(&Key::Rules, r);
        Ok(())
    }

    pub fn rules(e: Env) -> Rules {
        rules_of(&e)
    }

    /// Whether the fund is buying now. The same for every sale: a holder who has used
    /// up this quarter's limit is still refused by `redeem`.
    pub fn is_open(e: Env, _sale: u32) -> bool {
        open_quarter(&e, &rules_of(&e)).is_some()
    }

    /// Shares this holder may still hand in now. 0 while the window is shut.
    pub fn room(e: Env, holder: Address) -> i128 {
        let r = rules_of(&e);
        open_quarter(&e, &r).map_or(0, |q| r.limit - used(&e, &holder, q))
    }

    /// Take `n` shares from `holder` and pay for them in the same transaction.
    pub fn redeem(e: Env, holder: Address, n: i128, _sale: u32) -> Result<i128, FundError> {
        holder.require_auth();
        let r = rules_of(&e);
        let quarter = open_quarter(&e, &r).ok_or(FundError::Shut)?;
        let total = used(&e, &holder, quarter) + n;
        if total > r.limit {
            return Err(FundError::OverLimit);
        }
        e.storage()
            .persistent()
            .set(&Key::Used(holder.clone()), &(quarter, total));
        let me = e.current_contract_address();
        let pays = n * r.price_bps / 10_000;
        // A negative `n` is refused by the share's own contract.
        token::Client::new(&e, &r.shares).transfer(&holder, &me, &n);
        token::Client::new(&e, &r.cash).transfer(&me, &holder, &pays);
        Ok(pays)
    }
}
