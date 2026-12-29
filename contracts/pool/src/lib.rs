#![no_std]
//! # Pool — sell locked fund shares in one press
//!
//! Stub sells to whoever bids. This contract is a buyer that is always there. Lenders
//! put cash in; while it waits it earns interest in Blend. A holder of the fund's
//! shares calls `sell_now` once, and in that one transaction the shares are locked in
//! Stub, the cash comes out of Blend, the pool buys, and the holder is paid. The holder
//! keeps the stub: half of whatever the fund later pays above what the pool is owed.
//!
//! When the fund buys shares back, anyone may call `collect`. The cash goes back into
//! Blend and belongs to the lenders.
//!
//! ## What it will not do
//!
//! * **No admin.** The fund, the price and every limit are set once, here. Nobody can
//!   change them, stop it, or take the money.
//! * **It never asks the seller for a price.** It pays a fixed part of what the fund
//!   itself pays for a share, which is fixed in the fund's own code. A fund whose price
//!   can move needs a different pool.
//! * **It never borrows.** In Blend it only lends, so it cannot be liquidated there.
//!   It does carry Blend's own risk, and it can take out only what Blend has free.
//! * **Nobody can profit from good timing.** Whoever joins pays for claims at the most
//!   they can bring in, and whoever leaves is paid for them at what they cost.
//! * **One sale can never use up the pool**: at most `sale_bps` of it goes into one.

use soroban_sdk::{
    auth::{ContractContext, InvokerContractAuthEntry, SubContractInvocation},
    contract, contracterror, contractevent, contractimpl, contracttype, token, vec, Address, Env,
    IntoVal, Symbol, TryFromVal, Val,
};

#[allow(dead_code)] // the traits only make the clients
mod outside;
use outside::{BlendClient, FundClient, Request, StubClient, Terms, RATE_ONE, SUPPLY, WITHDRAW};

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
    /// The fund is not buying these shares now, and nothing else is waiting.
    Nothing = 107,
    /// That much of the pool is not in Blend: it waits for the fund.
    Waiting = 108,
}

#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub struct Limits {
    /// Paid at once, in hundredths of a percent of what the fund pays for a share.
    pub pay_bps: i128,
    /// Yearly interest on what the pool paid.
    pub rate_bps: u32,
    /// The seller's part of whatever the fund pays above that.
    pub seller_bps: u32,
    /// The most that one sale may take, in hundredths of a percent of the pool.
    pub sale_bps: i128,
}

#[contracttype]
#[derive(Clone)]
pub struct Setup {
    pub stub: Address,
    pub blend: Address,
    pub fund: Address,
    pub shares: Address,
    pub cash: Address,
    /// What the fund pays for a share, in hundredths of a percent of a unit of cash.
    pub price_bps: i128,
    pub limits: Limits,
}

/// The pool's own count of one sale it bought.
#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub struct Claim {
    /// What the pool paid and has not had back.
    pub cost: i128,
    /// What the fund will pay for the shares that are left.
    pub face: i128,
    /// Cash from this sale that has been counted already.
    pub counted: i128,
}

#[contracttype]
#[derive(Clone, Default, Debug, PartialEq)]
pub struct Totals {
    /// Units held by all lenders together.
    pub units: i128,
    /// The sums of every claim's `cost` and `face`.
    pub cost: i128,
    pub face: i128,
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

/// What this many shares get at once.
fn price(s: &Setup, count: i128) -> i128 {
    face(s, count) * s.limits.pay_bps / BPS
}
/// What the fund itself pays for them.
fn face(s: &Setup, count: i128) -> i128 {
    count * s.price_bps / BPS
}

#[contract]
pub struct Pool;

#[contractimpl]
impl Pool {
    /// The shares, the cash and the price come from the fund itself.
    pub fn __constructor(
        e: Env,
        stub: Address,
        blend: Address,
        fund: Address,
        limits: Limits,
    ) -> Result<(), Error> {
        let r = FundClient::new(&e, &fund).rules();
        let part = 1..=BPS;
        // It must not pay more than the fund does, or offer terms that Stub refuses.
        if !part.contains(&limits.pay_bps)
            || !part.contains(&limits.sale_bps)
            || limits.seller_bps > BPS as u32
            || limits.rate_bps > BPS as u32
        {
            return Err(Error::BadRules);
        }
        let s = Setup {
            stub,
            blend,
            fund,
            shares: r.shares,
            cash: r.cash,
            price_bps: r.price_bps,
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
        let worth = in_blend(&e, &s) + t.face;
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
    /// rest is in shares that wait for the fund.
    pub fn leave(e: Env, lender: Address, units: i128, min_cash: i128) -> Result<i128, Error> {
        lender.require_auth();
        let mine = units_of(&e, &lender);
        if units <= 0 || units > mine {
            return Err(Error::NotYours);
        }
        let (s, mut t) = (setup(&e), totals(&e));
        // Claims at what they cost, so nobody is paid for what has not come in yet.
        let free = in_blend(&e, &s);
        let cash = units * (free + t.cost) / t.units;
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
        let pay = price(&s, count);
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
            face: face(&s, count),
            counted: 0,
        };
        t.cost += claim.cost;
        t.face += claim.face;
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

    /// Hand in as many of a sale's shares as the fund takes now, and lend the cash out
    /// again. Anyone may call it, and it pays nobody but the pool. Returns the cash.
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
        let n = there.min(FundClient::new(&e, &s.fund).room(&holder));
        if n > 0 {
            stub.settle(&id, &n, &face(&s, n));
        }
        // The seller can make the fund pay too, after a day. Then this cash is already
        // waiting, perhaps for several sales at once. Each is counted by its own number.
        t.ahead += stub.withdraw(&s.cash, &me);
        let paid = sale("paid_in") - sale("to_seller");
        let got = paid - c.counted;
        // Never counted at more than the shares that are left can bring in.
        let rest = face(&s, there - n);
        let left = Claim {
            cost: rest.min(sale("principal")),
            face: rest,
            counted: paid,
        };
        if got == 0 && left == c {
            return Err(Error::Nothing);
        }
        t.ahead -= got;
        t.cost += left.cost - c.cost;
        t.face += left.face - c.face;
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
        let part = (in_blend + totals.cost) * s.limits.sale_bps / BPS;
        State {
            most: part.min(in_blend),
            totals,
            in_blend,
        }
    }

    /// What `count` shares get now, before any limit.
    pub fn quote(e: Env, count: i128) -> i128 {
        price(&setup(&e), count)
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
