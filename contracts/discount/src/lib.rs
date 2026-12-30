#![no_std]
//! # Discount — sell shares of a fund you are stuck in, in one press
//!
//! The pool in `contracts/pool` pays almost all of a price that never changes. Nobody
//! would do that for a fund that people cannot get out of. This one works from what the
//! fund itself last said a share is worth, and pays only part of it. The rest is a
//! cushion: if the fund then pays less than it said, the seller's stub shrinks first, and
//! the lenders lose only when it pays less than the pool did.
//!
//! In one transaction the shares are locked in Stub, the cash comes out of Blend, the
//! pool buys, and the seller is paid. When the fund pays, anyone may call `collect`.
//!
//! ## What it will not do
//!
//! * **No admin.** The fund and every limit are set once, here.
//! * **It does not trust a stale or a wild value.** It buys nothing, and lets nobody join,
//!   if the fund has not spoken for `max_age` seconds or says more than `top_bps`.
//! * **It does not promise a price from the fund.** `collect` takes what the fund pays,
//!   as any holder has to. A fund that says 100 and pays 60 costs the lenders money.
//! * **Good timing earns nothing.** Whoever joins pays for claims at the most they can
//!   bring the pool, and whoever leaves is paid for them at what they cost, or at the
//!   stated value if that is lower.
//! * **It never borrows**, and one sale takes at most `sale_bps` of it.
//!
//! Most of the rest is the same as in `contracts/pool`, on purpose. That contract is live
//! and its code must stay as it is, so nothing in it was moved to share it with this one.

use soroban_sdk::{
    auth::{ContractContext, InvokerContractAuthEntry, SubContractInvocation},
    contract, contractclient, contracterror, contractevent, contractimpl, contracttype, token, vec,
    Address, Env, IntoVal, Symbol, TryFromVal, Val,
};

// Stub's and Blend's side of things, exactly as the other pool knows them.
#[allow(dead_code)] // the traits only make the clients
#[path = "../../pool/src/outside.rs"]
mod outside;
use outside::{BlendClient, Request, StubClient, Terms, RATE_ONE, SUPPLY, WITHDRAW};

/// What the fund says a share is worth, and when it said so.
#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub struct Value {
    /// In hundredths of a percent of one unit of cash.
    pub bps: i128,
    pub at: u64,
}
#[contracttype]
#[derive(Clone)]
pub struct Meta {
    pub admin: Address,
    pub shares: Address,
    pub cash: Address,
}
/// All that this pool asks of a fund, besides what Stub itself needs: `contracts/stated`.
#[allow(dead_code)]
#[contractclient(name = "FundClient")]
pub trait Fund {
    fn meta(e: Env) -> Meta;
    fn value(e: Env) -> Value;
    fn is_open(e: Env, sale: u32) -> bool;
}

const BPS: i128 = 10_000;
/// The least a lender may put in: one unit of cash.
pub const LEAST: i128 = 10_000_000;
/// This long after `close` the seller may make the fund pay, if that repays the pool.
const CUTOFF_SECS: u64 = 24 * 3_600;

#[contracterror]
#[derive(Copy, Clone, Debug, PartialEq)]
#[repr(u32)]
pub enum Error {
    BadRules = 101,
    /// Less than one unit of cash, or no shares at all.
    TooSmall = 102,
    /// The pool would pay less than the seller agreed to.
    BelowMin = 103,
    /// More than the pool puts into one sale.
    TooBig = 104,
    /// More units than this lender has.
    NotYours = 105,
    /// Not a sale that this pool bought.
    NotOurs = 106,
    /// The fund is not paying for these shares yet, and nothing else is waiting.
    Nothing = 107,
    /// That much of the pool is not in Blend: it waits for the fund.
    Waiting = 108,
    /// The fund has not said for too long what a share is worth, or it says too much.
    NoValue = 109,
}

#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub struct Limits {
    /// Paid at once, in hundredths of a percent of the stated value.
    pub pay_bps: i128,
    /// Yearly interest on what the pool paid.
    pub rate_bps: u32,
    /// The seller's part of whatever the fund pays above that.
    pub seller_bps: u32,
    /// The most that one sale may take, in hundredths of a percent of the pool.
    pub sale_bps: i128,
    /// A value that the fund stated more seconds ago than this is not used.
    pub max_age: u64,
    /// Nor is one above this, in hundredths of a percent of one unit of cash.
    pub top_bps: i128,
}

#[contracttype]
#[derive(Clone)]
pub struct Setup {
    pub stub: Address,
    pub blend: Address,
    pub fund: Address,
    pub shares: Address,
    pub cash: Address,
    pub limits: Limits,
}

/// The pool's own count of one sale it bought.
#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub struct Claim {
    /// What the pool paid and has not had back, for the shares that are there.
    pub cost: i128,
    /// The shares that wait for the fund.
    pub shares: i128,
    /// Cash from this sale that has been counted already.
    pub counted: i128,
}

#[contracttype]
#[derive(Clone, Default, Debug, PartialEq)]
pub struct Totals {
    /// Units held by all lenders together.
    pub units: i128,
    /// The sums of every claim's `cost` and `shares`.
    pub cost: i128,
    pub shares: i128,
    /// Cash that came in for sales nobody has called `collect` for yet.
    pub ahead: i128,
    /// How many sales the pool has bought.
    pub sales: u32,
}

/// The pool at this moment, for the page.
#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub struct State {
    pub totals: Totals,
    /// The pool's cash in Blend, with interest up to now.
    pub in_blend: i128,
    /// The most cash that one sale can get now.
    pub most: i128,
    /// The value the pool goes by. 0 if it uses none, and then it does not buy.
    pub value_bps: i128,
    /// What the waiting shares are worth to somebody who leaves, and to one who joins.
    pub low: i128,
    pub high: i128,
}

#[contracttype]
enum Key {
    Setup,
    Totals,
    Units(Address),
    Claim(u32),
    /// The Stub sale number of the pool's n-th purchase, from 1.
    Nth(u32),
}

#[contractevent]
pub struct Bought {
    #[topic]
    pub sale: u32,
    #[topic]
    pub seller: Address,
    pub shares: i128,
    pub paid: i128,
}

#[contractevent]
pub struct Collected {
    #[topic]
    pub sale: u32,
    pub cash: i128,
}

/// `units` is negative when a lender leaves.
#[contractevent]
pub struct Moved {
    #[topic]
    pub lender: Address,
    pub cash: i128,
    pub units: i128,
}

fn setup(e: &Env) -> Setup {
    e.storage().instance().get(&Key::Setup).unwrap()
}
fn totals(e: &Env) -> Totals {
    e.storage().instance().get(&Key::Totals).unwrap()
}
fn put_totals(e: &Env, t: &Totals) {
    e.storage().instance().set(&Key::Totals, t);
}
fn units_of(e: &Env, who: &Address) -> i128 {
    let k = Key::Units(who.clone());
    e.storage().persistent().get(&k).unwrap_or(0)
}

/// Read one field of another contract's answer.
fn field<T: TryFromVal<Env, Val>>(e: &Env, m: &soroban_sdk::Map<Symbol, Val>, name: &str) -> T {
    let v = m.get(Symbol::new(e, name)).unwrap();
    T::try_from_val(e, &v).ok().unwrap()
}

/// What the pool has in Blend now, rounded down.
fn in_blend(e: &Env, s: &Setup) -> i128 {
    let blend = BlendClient::new(e, &s.blend);
    let reserve = blend.get_reserve(&s.cash);
    let config = field(e, &reserve, "config");
    let data = field(e, &reserve, "data");
    let index: u32 = field(e, &config, "index");
    let rate: i128 = field(e, &data, "b_rate");
    let mine = blend.get_positions(&e.current_contract_address()).supply;
    mine.get(index).unwrap_or(0) * rate / RATE_ONE
}

/// Agree to one thing only, inside the next call: this much cash, to this contract.
fn allow_payment(e: &Env, s: &Setup, to: &Address, n: i128) {
    let args = (e.current_contract_address(), to.clone(), n).into_val(e);
    e.authorize_as_current_contract(vec![
        e,
        InvokerContractAuthEntry::Contract(SubContractInvocation {
            context: ContractContext {
                contract: s.cash.clone(),
                fn_name: Symbol::new(e, "transfer"),
                args,
            },
            sub_invocations: vec![e],
        }),
    ]);
}

/// Lend cash held here to Blend, or take it back to `to`.
fn blend(e: &Env, s: &Setup, request_type: u32, to: &Address, amount: i128) {
    let me = e.current_contract_address();
    if request_type == SUPPLY {
        allow_payment(e, s, &s.blend, amount);
    }
    let request = Request {
        address: s.cash.clone(),
        amount,
        request_type,
    };
    BlendClient::new(e, &s.blend).submit(&me, &me, to, &vec![e, request]);
}

/// What the fund says a share is worth, if the pool goes by it.
fn stated(e: &Env, s: &Setup) -> Option<i128> {
    let v = FundClient::new(e, &s.fund).value();
    let age = e.ledger().timestamp().checked_sub(v.at)?;
    let good = v.bps > 0 && v.bps <= s.limits.top_bps && age <= s.limits.max_age;
    good.then_some(v.bps)
}

/// What the waiting shares count for when somebody leaves: what they cost, or what the
/// fund says they are worth if that is less. Nothing, while the fund says nothing.
fn low(t: &Totals, value: i128) -> i128 {
    t.cost.min(t.shares * value / BPS)
}
/// And when somebody joins: the most that can come to the pool if the fund pays all of
/// what it says. The sellers get their part of the rest.
fn high(s: &Setup, t: &Totals, value: i128) -> i128 {
    let more = (t.shares * value / BPS - t.cost).max(0);
    t.cost + more * (BPS - s.limits.seller_bps as i128) / BPS
}

#[contract]
pub struct Discount;

#[contractimpl]
impl Discount {
    /// The shares and the cash come from the fund itself.
    pub fn __constructor(
        e: Env,
        stub: Address,
        blend: Address,
        fund: Address,
        limits: Limits,
    ) -> Result<(), Error> {
        let m = FundClient::new(&e, &fund).meta();
        let part = 1..=BPS;
        // It must not pay more than the stated value, or offer terms that Stub refuses.
        if !part.contains(&limits.pay_bps)
            || !part.contains(&limits.sale_bps)
            || limits.seller_bps > BPS as u32
            || limits.rate_bps > BPS as u32
            || limits.max_age == 0
            || limits.top_bps <= 0
        {
            return Err(Error::BadRules);
        }
        let s = Setup {
            stub,
            blend,
            fund,
            shares: m.shares,
            cash: m.cash,
            limits,
        };
        e.storage().instance().set(&Key::Setup, &s);
        put_totals(&e, &Totals::default());
        Ok(())
    }

    // --- for lenders -----------------------------------------------------------

    /// Put cash in. Returns the units it bought.
    pub fn deposit(e: Env, lender: Address, cash: i128) -> Result<i128, Error> {
        lender.require_auth();
        if cash < LEAST {
            return Err(Error::TooSmall);
        }
        let (s, mut t) = (setup(&e), totals(&e));
        // Claims at the most they can bring in, so nobody joins just before a payout.
        let value = stated(&e, &s).ok_or(Error::NoValue)?;
        let worth = in_blend(&e, &s) + high(&s, &t, value);
        let units = if t.units == 0 {
            cash
        } else {
            cash * t.units / worth
        };
        if units <= 0 {
            return Err(Error::TooSmall);
        }
        let me = e.current_contract_address();
        token::Client::new(&e, &s.cash).transfer(&lender, &me, &cash);
        blend(&e, &s, SUPPLY, &me, cash);
        t.units += units;
        put_totals(&e, &t);
        let k = Key::Units(lender.clone());
        let mine = units_of(&e, &lender) + units;
        e.storage().persistent().set(&k, &mine);
        Moved {
            lender,
            cash,
            units,
        }
        .publish(&e);
        Ok(units)
    }

    /// Take cash out for `units`. Refused while that much is not free in Blend: the
    /// rest is in shares that wait for the fund. It works without a stated value too, but
    /// then those shares count for nothing: `min_cash` says whether that is acceptable.
    pub fn leave(e: Env, lender: Address, units: i128, min_cash: i128) -> Result<i128, Error> {
        lender.require_auth();
        let mine = units_of(&e, &lender);
        if units <= 0 || units > mine {
            return Err(Error::NotYours);
        }
        let (s, mut t) = (setup(&e), totals(&e));
        // Nobody is paid for what has not come in yet.
        let free = in_blend(&e, &s);
        let waits = low(&t, stated(&e, &s).unwrap_or(0));
        let cash = units * (free + waits) / t.units;
        if cash <= 0 || cash < min_cash {
            return Err(Error::BelowMin);
        }
        // Asked for more than there is, Blend would pay what it has and say nothing.
        if cash > free {
            return Err(Error::Waiting);
        }
        t.units -= units;
        put_totals(&e, &t);
        let k = Key::Units(lender.clone());
        e.storage().persistent().set(&k, &(mine - units));
        blend(&e, &s, WITHDRAW, &lender, cash);
        Moved {
            lender,
            cash,
            units: -units,
        }
        .publish(&e);
        Ok(cash)
    }

    // --- for somebody with locked shares ---------------------------------------

    /// Lock `count` shares, and be paid now. One transaction: it all happens or none
    /// of it does. Returns the number of the Stub sale and the cash paid.
    ///
    /// `close` is when bidding would have ended, had the pool not bought at once. Stub
    /// wants a time in the future, and the seller has to sign it: read from the clock
    /// here, it would no longer be the time that they signed.
    pub fn sell_now(
        e: Env,
        seller: Address,
        count: i128,
        min_cash: i128,
        close: u64,
    ) -> Result<(u32, i128), Error> {
        seller.require_auth();
        let (s, mut t) = (setup(&e), totals(&e));
        let pay = Self::quote(e.clone(), count)?;
        if pay <= 0 {
            return Err(Error::TooSmall);
        }
        if pay < min_cash {
            return Err(Error::BelowMin);
        }
        if pay > Self::state(e.clone()).most {
            return Err(Error::TooBig);
        }
        let me = e.current_contract_address();
        let stub = StubClient::new(&e, &s.stub);
        let id = stub.list(&Terms {
            seller: seller.clone(),
            fund: s.fund.clone(),
            shares: s.shares.clone(),
            cash: s.cash.clone(),
            count,
            lowest: pay,
            rate_bps: s.limits.rate_bps,
            seller_bps: s.limits.seller_bps,
            bids_close: close,
            seller_cutoff: close.saturating_add(CUTOFF_SECS),
        });
        blend(&e, &s, WITHDRAW, &me, pay);
        allow_payment(&e, &s, &s.stub, pay);
        stub.bid(&id, &me, &pay);
        stub.accept(&id);

        let claim = Claim {
            cost: pay,
            shares: count,
            counted: 0,
        };
        t.cost += claim.cost;
        t.shares += claim.shares;
        t.sales += 1;
        let store = e.storage().persistent();
        store.set(&Key::Claim(id), &claim);
        store.set(&Key::Nth(t.sales), &id);
        put_totals(&e, &t);
        Bought {
            sale: id,
            seller,
            shares: count,
            paid: pay,
        }
        .publish(&e);
        Ok((id, pay))
    }

    /// Hand a sale's shares in once the fund pays for them, and lend the cash out again.
    /// Anyone may call it, and it pays nobody but the pool. Returns the cash.
    pub fn collect(e: Env, id: u32) -> Result<i128, Error> {
        let (s, mut t) = (setup(&e), totals(&e));
        let k = Key::Claim(id);
        let mut c: Claim = e.storage().persistent().get(&k).ok_or(Error::NotOurs)?;
        let me = e.current_contract_address();
        let stub = StubClient::new(&e, &s.stub);
        let sale = |name: &str| -> i128 { field(&e, &stub.sale(&id).unwrap(), name) };
        let holder: Address = field(&e, &stub.sale(&id).unwrap(), "holder");

        // The issuer may have taken shares back: what counts is what is there.
        let held = token::Client::new(&e, &s.shares).balance(&holder);
        let there = held.min(sale("left"));
        let pays = FundClient::new(&e, &s.fund).is_open(&id);
        let n = if pays { there } else { 0 };
        if n > 0 {
            // Whatever the fund pays, even if it said more. Only nothing is refused.
            stub.settle(&id, &n, &1);
        }
        // The seller can make the fund pay too, after a day. Then this cash is already
        // waiting, perhaps for several sales at once. Each is counted by its own number.
        t.ahead += stub.withdraw(&s.cash, &me);
        let paid = sale("paid_in") - sale("to_seller");
        let got = paid - c.counted;
        // Shares that were taken back take their part of the cost with them.
        let (rest, of) = (there - n, sale("left").max(1));
        let left = Claim {
            cost: sale("principal") * rest / of,
            shares: rest,
            counted: paid,
        };
        if got == 0 && left == c {
            return Err(Error::Nothing);
        }
        t.ahead -= got;
        t.cost += left.cost - c.cost;
        t.shares += left.shares - c.shares;
        c = left;
        e.storage().persistent().set(&k, &c);
        put_totals(&e, &t);
        if got > 0 {
            blend(&e, &s, SUPPLY, &me, got);
        }
        Collected {
            sale: id,
            cash: got,
        }
        .publish(&e);
        Ok(got)
    }

    // --- to read ---------------------------------------------------------------

    pub fn setup(e: Env) -> Setup {
        setup(&e)
    }

    pub fn state(e: Env) -> State {
        let (s, totals) = (setup(&e), totals(&e));
        let in_blend = in_blend(&e, &s);
        let value_bps = stated(&e, &s).unwrap_or(0);
        let low = low(&totals, value_bps);
        let part = (in_blend + low) * s.limits.sale_bps / BPS;
        State {
            most: part.min(in_blend),
            value_bps,
            low,
            high: high(&s, &totals, value_bps),
            totals,
            in_blend,
        }
    }

    /// What `count` shares get now, before any limit on size.
    pub fn quote(e: Env, count: i128) -> Result<i128, Error> {
        let s = setup(&e);
        let value = stated(&e, &s).ok_or(Error::NoValue)?;
        Ok(count * value / BPS * s.limits.pay_bps / BPS)
    }

    pub fn units(e: Env, lender: Address) -> i128 {
        units_of(&e, &lender)
    }

    pub fn claim(e: Env, id: u32) -> Option<Claim> {
        e.storage().persistent().get(&Key::Claim(id))
    }

    /// The Stub sale number of the pool's `n`-th purchase, from 1.
    pub fn nth(e: Env, n: u32) -> Option<u32> {
        e.storage().persistent().get(&Key::Nth(n))
    }
}

#[cfg(test)]
extern crate std;
#[cfg(test)]
mod test;
