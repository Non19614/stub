#![no_std]
//! TEST STAND-IN for a fund that people are stuck in. NOT a real fund, and it holds no
//! real money.
//!
//! Private funds are not priced on a market. Now and then the fund itself says what a
//! share is worth, and when it finally pays, it may pay less. Here our test issuer does
//! both: `state` sets the stated value for everybody, and `set` decides what one Stub
//! sale is really paid. The two are never tied to each other, as in life.

use soroban_sdk::{contract, contracterror, contractimpl, contracttype, token, Address, Env};

#[contracterror]
#[derive(Copy, Clone, Debug, PartialEq)]
#[repr(u32)]
pub enum FundError {
    /// The fund is not paying for this sale's shares.
    Shut = 1,
    /// A value or a payout below zero.
    BadValue = 2,
}

#[contracttype]
#[derive(Clone)]
pub struct Meta {
    pub admin: Address,
    pub shares: Address,
    pub cash: Address,
}

/// What the fund says a share is worth, and when it said so.
#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub struct Value {
    /// In hundredths of a percent of one unit of cash.
    pub bps: i128,
    pub at: u64,
}

#[contracttype]
enum Key {
    Meta,
    Value,
    /// What the fund pays for one sale's shares, by the Stub sale number.
    Pays(u32),
}

fn meta(e: &Env) -> Meta {
    e.storage().instance().get(&Key::Meta).unwrap()
}
fn put_value(e: &Env, bps: i128) -> Result<(), FundError> {
    if bps < 0 {
        return Err(FundError::BadValue);
    }
    let at = e.ledger().timestamp();
    e.storage().instance().set(&Key::Value, &Value { bps, at });
    Ok(())
}
fn pays(e: &Env, sale: u32) -> Option<i128> {
    e.storage().persistent().get(&Key::Pays(sale))
}

#[contract]
pub struct Stated;

#[contractimpl]
impl Stated {
    pub fn __constructor(
        e: Env,
        admin: Address,
        shares: Address,
        cash: Address,
        bps: i128,
    ) -> Result<(), FundError> {
        let m = Meta {
            admin,
            shares,
            cash,
        };
        e.storage().instance().set(&Key::Meta, &m);
        put_value(&e, bps)
    }

    /// The fund says what a share is worth now.
    pub fn state(e: Env, bps: i128) -> Result<(), FundError> {
        meta(&e).admin.require_auth();
        put_value(&e, bps)
    }

    /// Start or stop paying for one sale's shares, and at what price.
    pub fn set(e: Env, sale: u32, open: bool, bps: i128) -> Result<(), FundError> {
        meta(&e).admin.require_auth();
        if bps < 0 {
            return Err(FundError::BadValue);
        }
        let (store, k) = (e.storage().persistent(), Key::Pays(sale));
        if open {
            store.set(&k, &bps);
        } else {
            store.remove(&k);
        }
        Ok(())
    }

    pub fn meta(e: Env) -> Meta {
        meta(&e)
    }
    pub fn value(e: Env) -> Value {
        e.storage().instance().get(&Key::Value).unwrap()
    }
    /// What the fund pays for this sale's shares. Nothing while it does not pay.
    pub fn pays(e: Env, sale: u32) -> Option<i128> {
        pays(&e, sale)
    }
    pub fn is_open(e: Env, sale: u32) -> bool {
        pays(&e, sale).is_some()
    }

    /// Take `n` shares from `holder` and pay for them in the same transaction.
    pub fn redeem(e: Env, holder: Address, n: i128, sale: u32) -> Result<i128, FundError> {
        holder.require_auth();
        let bps = pays(&e, sale).ok_or(FundError::Shut)?;
        let (m, me) = (meta(&e), e.current_contract_address());
        let cash = n * bps / 10_000;
        // A negative `n` is refused by the share's own contract.
        token::Client::new(&e, &m.shares).transfer(&holder, &me, &n);
        token::Client::new(&e, &m.cash).transfer(&me, &holder, &cash);
        Ok(cash)
    }
}
