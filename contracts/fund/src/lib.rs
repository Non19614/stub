#![no_std]
//! TEST STAND-IN for a fund issuer's redemption desk.
//!
//! This is NOT a real fund and holds NO real money. On testnet there is no real
//! issuer, so per the build plan (section 8) the fund share, the issuer's
//! cash-out desk and the demo bidders are ours and are labelled "test".
//!
//! The desk's redemption rate is set **per key**, not globally. Each Stub sale
//! passes its own sale id as the key, so two sales settling at the same time
//! never share a rate and never affect each other.

use soroban_sdk::{contract, contracterror, contractimpl, contracttype, token, Address, Env};

#[contracterror]
#[derive(Copy, Clone, Debug, PartialEq)]
#[repr(u32)]
pub enum FundError {
    /// This key's redemption window is shut.
    Shut = 1,
}

#[contracttype]
#[derive(Clone)]
pub struct Meta {
    pub admin: Address,
    pub shares: Address,
    pub cash: Address,
}

#[contracttype]
#[derive(Clone)]
pub struct Cfg {
    pub open: bool,
    pub rate_bps: i128,
}

#[contracttype]
enum Key {
    Meta,
    /// Per-sale redemption config, keyed by the Stub sale id.
    Cfg(u32),
}

#[contract]
pub struct Fund;

#[contractimpl]
impl Fund {
    pub fn __constructor(e: Env, admin: Address, shares: Address, cash: Address) {
        e.storage().instance().set(
            &Key::Meta,
            &Meta {
                admin,
                shares,
                cash,
            },
        );
    }

    /// Admin opens or shuts the desk for one sale `key` and sets its rate.
    pub fn set(e: Env, key: u32, open: bool, rate_bps: i128) {
        let m: Meta = e.storage().instance().get(&Key::Meta).unwrap();
        m.admin.require_auth();
        e.storage()
            .persistent()
            .set(&Key::Cfg(key), &Cfg { open, rate_bps });
    }

    /// Holder hands in `n` shares for sale `key` and is paid
    /// `n * rate_bps / 10_000` cash — only if that key's window is open.
    pub fn redeem(e: Env, holder: Address, n: i128, key: u32) -> Result<i128, FundError> {
        holder.require_auth();
        let cfg: Cfg = e.storage().persistent().get(&Key::Cfg(key)).unwrap_or(Cfg {
            open: false,
            rate_bps: 0,
        });
        if !cfg.open {
            return Err(FundError::Shut);
        }
        let m: Meta = e.storage().instance().get(&Key::Meta).unwrap();
        let me = e.current_contract_address();
        token::Client::new(&e, &m.shares).transfer(&holder, &me, &n);
        let out = n * cfg.rate_bps / 10_000;
        token::Client::new(&e, &m.cash).transfer(&me, &holder, &out);
        Ok(out)
    }

    pub fn meta(e: Env) -> Meta {
        e.storage().instance().get(&Key::Meta).unwrap()
    }

    pub fn cfg(e: Env, key: u32) -> Option<Cfg> {
        e.storage().persistent().get(&Key::Cfg(key))
    }

    /// Whether this sale's redemption window is open — the signal Stub uses to
    /// mark a sale payable and freeze the buyer's interest.
    pub fn is_open(e: Env, key: u32) -> bool {
        e.storage()
            .persistent()
            .get(&Key::Cfg(key))
            .map(|c: Cfg| c.open)
            .unwrap_or(false)
    }
}
