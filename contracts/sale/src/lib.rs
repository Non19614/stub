#![no_std]
//! # Stub — cash now, a share of what pays later
//!
//! A holder locks fund shares they cannot redeem yet. Buyers compete with USDC
//! offers. The holder accepts the best one and is paid in the same transaction.
//! The shares stay locked in the contract until the fund pays. The buyer is
//! paid first, up to what they are owed; anything above that is split, and the
//! holder's part is their **stub**.
//!
//! ## Closed gaps and review fixes
//!
//! * **Gap 1 — pull, not push.** Every payout is a credit the owner withdraws
//!   (`withdraw`). A party who cannot receive never blocks anyone else.
//! * **Gap 2 — waiting has a price.** The buyer's claim carries interest at
//!   `rate_bps` a year, set by the seller before bidding.
//! * **Gap 6 — a bidder is never stranded.** After `bids_close`, anyone may
//!   `cancel` an un-accepted sale.
//! * **Fix 1 — approved funds only.** A sale may only use a fund+shares+cash
//!   triple the admin has approved. Revoking a triple never touches sales
//!   already listed.
//! * **Fix 2 — bounded auction.** `bids_close` must be in the future and within
//!   `MAX_AUCTION_SECS`, so a sale always becomes closeable.
//! * **Fix 3 — simple interest on unpaid principal only.** Unpaid principal and
//!   unpaid interest are stored apart. Interest is charged on principal alone,
//!   never on interest, so many small payouts split exactly like one. A payout
//!   covers interest first, then principal.
//! * **Fix 4 — no delay games, either way.** While the fund can pay, anyone may
//!   `mark_payable` to stop the buyer's interest. If the fund shuts again, anyone
//!   may `mark_closed` and interest resumes from that moment. After
//!   `seller_cutoff` the seller may also cash out, but only if that payout covers
//!   everything the buyer is still owed.
//! * **Fix 5 — the rate cap is really 100%/yr.**
//! * **Fix 6 — no silent bad price.** Both cash-out paths take `min_received`,
//!   and a payout of nothing is refused.

use soroban_sdk::{
    auth::{ContractContext, InvokerContractAuthEntry, SubContractInvocation},
    contract, contractclient, contracterror, contractevent, contractimpl, contracttype, token, vec,
    Address, Env, IntoVal, Symbol,
};

/// Seconds in a year (365 days), the basis for interest.
pub const YEAR: i128 = 365 * 24 * 3600;
/// Largest annual rate a seller may set: 10_000 bps = 100%/yr.
pub const MAX_RATE_BPS: u32 = 10_000;
/// Longest an auction may run from listing: 30 days.
pub const MAX_AUCTION_SECS: u64 = 30 * 24 * 3600;
/// Latest `seller_cutoff`, counted from `bids_close`: one year.
pub const MAX_CUTOFF_SECS: u64 = 365 * 24 * 3600;
/// `Sale::interest_raw` is in units of 1 / INTEREST_UNIT of a cash unit, so
/// accruing often loses nothing to rounding.
const INTEREST_UNIT: i128 = 10_000 * YEAR;

#[contractclient(name = "FundClient")]
pub trait FundDesk {
    fn redeem(e: Env, holder: Address, n: i128, key: u32) -> i128;
    fn is_open(e: Env, key: u32) -> bool;
}

#[contracterror]
#[derive(Copy, Clone, Debug, PartialEq)]
#[repr(u32)]
pub enum Error {
    NoSale = 1,
    BadTerms = 2,
    TooLow = 3,
    NotOpen = 4,
    NoBid = 5,
    NotSold = 6,
    TooEarly = 7,
    TooMany = 8,
    NotClosed = 9,
    NotApproved = 10,
    BadClose = 11,
    NotPayable = 12,
    NotFull = 13,
    NotAdmin = 14,
    StillOpen = 15,
    ZeroPayout = 16,
    BelowMin = 17,
}

#[contracttype]
#[derive(Clone)]
pub struct Terms {
    pub seller: Address,
    pub fund: Address,
    pub shares: Address,
    pub cash: Address,
    pub count: i128,
    /// Lowest acceptable first bid.
    pub lowest: i128,
    /// Annual rate (bps) of simple interest on the buyer's unpaid principal.
    pub rate_bps: u32,
    /// Seller's share (bps) of anything the fund pays above the buyer's claim.
    pub seller_bps: u32,
    pub bids_close: u64,
    /// Fix 4: after this time the seller may also cash out, if doing so pays
    /// the buyer in full.
    pub seller_cutoff: u64,
}

#[contracttype]
#[derive(Clone)]
pub struct Bid {
    pub buyer: Address,
    pub cash: i128,
}

#[contracttype]
#[derive(Clone, Copy, PartialEq)]
#[repr(u32)]
pub enum Stage {
    Open = 0,
    Sold = 1,
    Done = 2,
}

#[contracttype]
#[derive(Clone)]
pub struct Sale {
    pub t: Terms,
    pub stage: Stage,
    pub left: i128,
    /// Fix 3: what the buyer paid and has not had back. Earns interest.
    pub principal: i128,
    /// Fix 3: unpaid interest, in 1 / INTEREST_UNIT cash units. Earns nothing.
    pub interest_raw: i128,
    /// Ledger time interest is counted up to.
    pub accrued_at: u64,
    /// Fix 4: true while the fund is recorded as able to pay; interest is
    /// stopped. `mark_closed` (or `settle`) clears it when the fund shuts.
    pub payable: bool,
    /// Cumulative cash the fund has paid in (informational).
    pub paid_in: i128,
    /// Cumulative stub paid to the seller (informational).
    pub to_seller: i128,
    pub accepted_at: u64,
}

/// What the buyer is owed right now, with the fund's live state beside it.
#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub struct Owed {
    pub principal: i128,
    pub interest: i128,
    pub total: i128,
    /// Interest is stopped because the fund was recorded as open.
    pub payable: bool,
    /// The fund says it is open now. `payable && !fund_open` means the buyer
    /// is losing interest until someone calls `mark_closed`.
    pub fund_open: bool,
}

#[contracttype]
enum Key {
    Admin,
    Next,
    Sale(u32),
    Best(u32),
    /// GAP 1: money owed to an address in a token, waiting to be withdrawn.
    Credit(Address, Address),
    /// Fix 1: an approved fund+shares+cash triple.
    Approved(Address, Address, Address),
}

#[contractevent]
pub struct Split {
    #[topic]
    pub sale: u32,
    pub received: i128,
    pub buyer: i128,
    pub seller: i128,
}

#[contractevent]
pub struct Paid {
    #[topic]
    pub token: Address,
    #[topic]
    pub who: Address,
    pub amount: i128,
}

fn get(e: &Env, id: u32) -> Result<Sale, Error> {
    e.storage()
        .persistent()
        .get(&Key::Sale(id))
        .ok_or(Error::NoSale)
}
fn put(e: &Env, id: u32, s: &Sale) {
    e.storage().persistent().set(&Key::Sale(id), s);
}
fn best(e: &Env, id: u32) -> Option<Bid> {
    e.storage().persistent().get(&Key::Best(id))
}
fn set_best(e: &Env, id: u32, b: &Bid) {
    e.storage().persistent().set(&Key::Best(id), b);
}
fn admin(e: &Env) -> Address {
    e.storage().instance().get(&Key::Admin).unwrap()
}

/// GAP 1: record money owed instead of pushing it.
fn credit(e: &Env, token_id: &Address, who: &Address, n: i128) {
    if n > 0 {
        let k = Key::Credit(token_id.clone(), who.clone());
        let cur: i128 = e.storage().persistent().get(&k).unwrap_or(0);
        e.storage().persistent().set(&k, &(cur + n));
    }
}

/// GAP 2: simple interest on `principal` at `rate_bps` a year over `elapsed`
/// seconds, in 1 / INTEREST_UNIT cash units.
fn interest_raw(principal: i128, rate_bps: u32, elapsed: u64) -> i128 {
    principal * rate_bps as i128 * elapsed as i128
}

/// The same in whole cash units, rounded down.
fn interest(principal: i128, rate_bps: u32, elapsed: u64) -> i128 {
    interest_raw(principal, rate_bps, elapsed) / INTEREST_UNIT
}

/// Count interest up to `now`. While the fund is recorded as payable the clock
/// moves but nothing is added, so interest can later resume from any moment.
fn accrue(s: &mut Sale, now: u64) {
    if !s.payable {
        let dt = now.saturating_sub(s.accrued_at);
        s.interest_raw += interest_raw(s.principal, s.t.rate_bps, dt);
    }
    s.accrued_at = now;
}

/// Unpaid interest in whole cash units, rounded down.
fn interest_due(s: &Sale) -> i128 {
    s.interest_raw / INTEREST_UNIT
}

fn fund_is_open(e: &Env, s: &Sale, id: u32) -> bool {
    FundClient::new(e, &s.t.fund).is_open(&id)
}

#[contract]
pub struct Stub;

#[contractimpl]
impl Stub {
    pub fn __constructor(e: Env, admin: Address) {
        e.storage().instance().set(&Key::Admin, &admin);
    }

    // --- Fix 1: the approved-fund allowlist, admin-controlled ---------------

    pub fn approve(e: Env, fund: Address, shares: Address, cash: Address) {
        admin(&e).require_auth();
        e.storage()
            .persistent()
            .set(&Key::Approved(fund, shares, cash), &true);
    }

    pub fn revoke(e: Env, fund: Address, shares: Address, cash: Address) {
        admin(&e).require_auth();
        e.storage()
            .persistent()
            .remove(&Key::Approved(fund, shares, cash));
    }

    pub fn is_approved(e: Env, fund: Address, shares: Address, cash: Address) -> bool {
        e.storage()
            .persistent()
            .get(&Key::Approved(fund, shares, cash))
            .unwrap_or(false)
    }

    // --- sale lifecycle ------------------------------------------------------

    pub fn list(e: Env, t: Terms) -> Result<u32, Error> {
        t.seller.require_auth();
        if t.count <= 0 || t.lowest <= 0 || t.seller_bps > 10_000 || t.rate_bps > MAX_RATE_BPS {
            return Err(Error::BadTerms);
        }
        // Fix 1: only an approved fund+shares+cash triple. Checked once, here;
        // revoking later never affects a sale already listed.
        if !Self::is_approved(e.clone(), t.fund.clone(), t.shares.clone(), t.cash.clone()) {
            return Err(Error::NotApproved);
        }
        // Fix 2: the auction must end in the future and within the cap, and the
        // seller's own cutoff must fall within a year after bidding closes.
        let now = e.ledger().timestamp();
        if t.bids_close <= now
            || t.bids_close > now + MAX_AUCTION_SECS
            || t.seller_cutoff < t.bids_close
            || t.seller_cutoff > t.bids_close + MAX_CUTOFF_SECS
        {
            return Err(Error::BadClose);
        }
        token::Client::new(&e, &t.shares).transfer(
            &t.seller,
            &e.current_contract_address(),
            &t.count,
        );
        let id: u32 = e.storage().instance().get(&Key::Next).unwrap_or(0) + 1;
        e.storage().instance().set(&Key::Next, &id);
        put(
            &e,
            id,
            &Sale {
                left: t.count,
                t,
                stage: Stage::Open,
                principal: 0,
                interest_raw: 0,
                accrued_at: 0,
                payable: false,
                paid_in: 0,
                to_seller: 0,
                accepted_at: 0,
            },
        );
        Ok(id)
    }

    pub fn bid(e: Env, id: u32, buyer: Address, cash: i128) -> Result<(), Error> {
        buyer.require_auth();
        let s = get(&e, id)?;
        if s.stage != Stage::Open || e.ledger().timestamp() > s.t.bids_close {
            return Err(Error::NotOpen);
        }
        let prev = best(&e, id);
        if cash < s.t.lowest || prev.as_ref().map_or(false, |b| cash <= b.cash) {
            return Err(Error::TooLow);
        }
        token::Client::new(&e, &s.t.cash).transfer(&buyer, &e.current_contract_address(), &cash);
        set_best(&e, id, &Bid { buyer, cash });
        if let Some(o) = prev {
            credit(&e, &s.t.cash, &o.buyer, o.cash);
        }
        Ok(())
    }

    pub fn accept(e: Env, id: u32) -> Result<i128, Error> {
        let mut s = get(&e, id)?;
        s.t.seller.require_auth();
        if s.stage != Stage::Open {
            return Err(Error::NotOpen);
        }
        let b = best(&e, id).ok_or(Error::NoBid)?;
        let now = e.ledger().timestamp();
        s.stage = Stage::Sold;
        s.accepted_at = now;
        s.accrued_at = now;
        s.principal = b.cash; // the buyer's starting claim
        put(&e, id, &s);
        credit(&e, &s.t.cash, &s.t.seller, b.cash);
        Ok(b.cash)
    }

    /// GAP 6: before close only the seller may cancel; after close anyone may.
    pub fn cancel(e: Env, id: u32) -> Result<(), Error> {
        let mut s = get(&e, id)?;
        if s.stage != Stage::Open {
            return Err(Error::NotOpen);
        }
        if e.ledger().timestamp() <= s.t.bids_close {
            s.t.seller.require_auth();
        }
        s.stage = Stage::Done;
        put(&e, id, &s);
        credit(&e, &s.t.shares, &s.t.seller, s.left);
        if let Some(b) = best(&e, id) {
            credit(&e, &s.t.cash, &b.buyer, b.cash);
        }
        Ok(())
    }

    /// Fix 4: while the fund can pay for this sale, anyone may record it. This
    /// stops the buyer's interest, so a buyer cannot grow their claim by
    /// delaying. Returns the ledger time interest is counted up to.
    pub fn mark_payable(e: Env, id: u32) -> Result<u64, Error> {
        let mut s = get(&e, id)?;
        if s.stage != Stage::Sold {
            return Err(Error::NotSold);
        }
        if s.payable {
            return Ok(s.accrued_at);
        }
        if !fund_is_open(&e, &s, id) {
            return Err(Error::NotPayable);
        }
        accrue(&mut s, e.ledger().timestamp());
        s.payable = true;
        put(&e, id, &s);
        Ok(s.accrued_at)
    }

    /// Fix 4: the fund shut again. Anyone may record it, and the buyer's
    /// interest resumes from now (not from when the fund actually shut).
    pub fn mark_closed(e: Env, id: u32) -> Result<u64, Error> {
        let mut s = get(&e, id)?;
        if s.stage != Stage::Sold {
            return Err(Error::NotSold);
        }
        if !s.payable {
            return Err(Error::NotPayable);
        }
        if fund_is_open(&e, &s, id) {
            return Err(Error::StillOpen);
        }
        accrue(&mut s, e.ledger().timestamp());
        s.payable = false;
        put(&e, id, &s);
        Ok(s.accrued_at)
    }

    /// The buyer cashes out `n` shares, at a time of their choosing. Refused if
    /// the fund pays less than `min_received`, or nothing.
    pub fn settle(e: Env, id: u32, n: i128, min_received: i128) -> Result<(i128, i128), Error> {
        let s = get(&e, id)?;
        if s.stage != Stage::Sold {
            return Err(Error::NotSold);
        }
        best(&e, id).unwrap().buyer.require_auth();
        Self::do_settle(&e, id, n, min_received, false)
    }

    /// Fix 4: after `seller_cutoff` the seller may cash out too, but only if
    /// this payout covers everything the buyer is still owed.
    pub fn settle_by_seller(
        e: Env,
        id: u32,
        n: i128,
        min_received: i128,
    ) -> Result<(i128, i128), Error> {
        let s = get(&e, id)?;
        if s.stage != Stage::Sold {
            return Err(Error::NotSold);
        }
        s.t.seller.require_auth();
        if e.ledger().timestamp() < s.t.seller_cutoff {
            return Err(Error::TooEarly);
        }
        Self::do_settle(&e, id, n, min_received, true)
    }

    fn do_settle(
        e: &Env,
        id: u32,
        n: i128,
        min_received: i128,
        require_full: bool,
    ) -> Result<(i128, i128), Error> {
        let mut s = get(e, id)?;
        if n <= 0 || n > s.left {
            return Err(Error::TooMany);
        }
        let me = e.current_contract_address();
        let cash = token::Client::new(e, &s.t.cash);
        let before = cash.balance(&me);
        e.authorize_as_current_contract(vec![
            e,
            InvokerContractAuthEntry::Contract(SubContractInvocation {
                context: ContractContext {
                    contract: s.t.shares.clone(),
                    fn_name: Symbol::new(e, "transfer"),
                    args: (me.clone(), s.t.fund.clone(), n).into_val(e),
                },
                sub_invocations: vec![e],
            }),
        ]);
        FundClient::new(e, &s.t.fund).redeem(&me, &n, &id);
        let got = cash.balance(&me) - before;

        // Fix 6: an error here undoes the redemption, so no shares are lost.
        if got <= 0 {
            return Err(Error::ZeroPayout);
        }
        if got < min_received {
            return Err(Error::BelowMin);
        }

        accrue(&mut s, e.ledger().timestamp());
        let due = interest_due(&s);
        let owed = s.principal + due;
        if require_full && got < owed {
            // Fix 4: the seller may not force a sale that leaves the buyer short.
            return Err(Error::NotFull);
        }
        // Fix 3: interest first, then principal, then split what is left.
        let seller_cut = if got >= owed {
            s.principal = 0;
            s.interest_raw = 0;
            (got - owed) * s.t.seller_bps as i128 / 10_000
        } else {
            let to_interest = got.min(due);
            s.interest_raw -= to_interest * INTEREST_UNIT;
            s.principal -= got - to_interest;
            0
        };
        let to_buyer = got - seller_cut;

        s.left -= n;
        s.paid_in += got;
        s.to_seller += seller_cut;
        if s.left == 0 {
            s.stage = Stage::Done;
        } else if s.payable && !fund_is_open(e, &s, id) {
            // Fix 4: the fund shut during this payout; interest resumes now.
            s.payable = false;
        }
        put(e, id, &s);

        credit(e, &s.t.cash, &s.t.seller, seller_cut);
        credit(e, &s.t.cash, &best(e, id).unwrap().buyer, to_buyer);
        Split {
            sale: id,
            received: got,
            buyer: to_buyer,
            seller: seller_cut,
        }
        .publish(e);
        Ok((to_buyer, seller_cut))
    }

    /// GAP 1: pull. Pay out everything `who` is owed in `token`.
    pub fn withdraw(e: Env, token_id: Address, who: Address) -> i128 {
        let k = Key::Credit(token_id.clone(), who.clone());
        let n: i128 = e.storage().persistent().get(&k).unwrap_or(0);
        if n > 0 {
            e.storage().persistent().set(&k, &0i128);
            token::Client::new(&e, &token_id).transfer(&e.current_contract_address(), &who, &n);
            Paid {
                token: token_id,
                who,
                amount: n,
            }
            .publish(&e);
        }
        n
    }

    pub fn credit_of(e: Env, token_id: Address, who: Address) -> i128 {
        e.storage()
            .persistent()
            .get(&Key::Credit(token_id, who))
            .unwrap_or(0)
    }

    /// Same maths as a single-lump `settle`, exposed so the app shows exactly
    /// what the contract computes: the buyer's claim is `principal` plus
    /// interest over `elapsed`, and anything the fund pays above it is split.
    pub fn quote(
        _e: Env,
        principal: i128,
        rate_bps: u32,
        seller_bps: u32,
        elapsed: u64,
        received: i128,
    ) -> (i128, i128) {
        let owed = principal + interest(principal, rate_bps, elapsed);
        if received > owed {
            let due = (received - owed) * seller_bps as i128 / 10_000;
            (received - due, due)
        } else {
            (received, 0)
        }
    }

    pub fn sale(e: Env, id: u32) -> Option<Sale> {
        e.storage().persistent().get(&Key::Sale(id))
    }

    /// What the buyer is owed at this moment. After any partial payout this is
    /// the only correct figure; `quote` covers a single payout.
    pub fn owed(e: Env, id: u32) -> Result<Owed, Error> {
        let mut s = get(&e, id)?;
        if s.stage != Stage::Sold {
            return Err(Error::NotSold);
        }
        accrue(&mut s, e.ledger().timestamp());
        let interest = interest_due(&s);
        Ok(Owed {
            principal: s.principal,
            interest,
            total: s.principal + interest,
            payable: s.payable,
            fund_open: fund_is_open(&e, &s, id),
        })
    }

    pub fn best_bid(e: Env, id: u32) -> Option<Bid> {
        best(&e, id)
    }
}

#[cfg(test)]
mod test;
