#![no_std]
//! # Stub — cash now, a share of what pays later
//!
//! A holder locks fund shares they cannot redeem yet. Buyers compete with USDC
//! offers. The holder accepts the best one and is paid in the same transaction.
//! The shares stay locked, each sale's in a small holding contract of its own,
//! until the fund pays. The buyer is paid first, up to what they are owed; anything above that is split, and the
//! holder's part is their **stub**.
//!
//! ## Closed gaps and review fixes
//!
//! * **Gap 1 — nobody can block anyone else.** Money owed is a credit the owner
//!   withdraws (`withdraw`). Only `accept` pays directly, and if the seller's
//!   wallet cannot receive, that money becomes a credit too.
//! * **Gap 2 — waiting has a price.** The buyer's claim carries interest at
//!   `rate_bps` a year, set by the seller before bidding.
//! * **Gap 4 — a freeze or clawback hits one sale only.** Every sale's shares are
//!   in their own `holder` contract, whose code is fixed for good when Stub is
//!   deployed. Before the sale, missing or frozen shares cannot be bid on or
//!   accepted, and if any are missing anyone may cancel at once. After it the
//!   buyer bears the loss: the seller keeps the cash, and what is left still
//!   pays the buyer first. Interest keeps running while shares are frozen.
//! * **Gap 5 — no last-second wins.** A bid in the last `EXTEND_SECS` moves the
//!   close by `EXTEND_SECS`, never more than `MAX_EXTRA_SECS` past the close the
//!   seller chose.
//!   Every new bid is at least `MIN_RAISE_BPS` above the best one.
//! * **Gap 6 — a bidder is never stranded, and cannot walk away.** For
//!   `SELLER_ONLY_SECS` after `bids_close` only the seller may accept or
//!   `cancel`. After that anyone may cancel an un-accepted sale.
//! * **Gap 7 — both parts can be passed on.** The owner of the buyer's claim, or
//!   of the stub, `offer`s it to one wallet, and that wallet `take`s it, signing
//!   the least it agrees to. Both must be approved for the shares and the cash,
//!   so nobody can pass a part on to escape a freeze. Only the new owner can
//!   cash out from then on; money already credited stays with the old one.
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
//!   `mark_payable` to stop the buyer's interest. If the fund shuts again, or the
//!   issuer freezes the shares, anyone may `mark_closed` and interest resumes from that moment. After
//!   `seller_cutoff` the seller may also cash out, but only if that payout covers
//!   everything the buyer is still owed.
//! * **Fix 5 — the rate cap is really 100%/yr.**
//! * **Fix 6 — no silent bad price.** Both cash-out paths take `min_received`,
//!   and a payout of nothing is refused.

// The linter would write these four lines differently. That changes the compiled file, and
// this source has to stay the one that is live: see scripts/check-live.ts.
#![allow(
    deprecated,
    clippy::manual_is_multiple_of,
    clippy::needless_borrows_for_generic_args,
    clippy::unnecessary_map_or
)]

use soroban_sdk::{
    contract, contractclient, contracterror, contractevent, contractimpl, contracttype, token,
    xdr::ToXdr, Address, BytesN, Env,
};

/// Seconds in a year (365 days), the basis for interest.
pub const YEAR: i128 = 365 * 24 * 3600;
/// Largest annual rate a seller may set: 10_000 bps = 100%/yr.
pub const MAX_RATE_BPS: u32 = 10_000;
/// Longest an auction may run from listing: 30 days.
pub const MAX_AUCTION_SECS: u64 = 30 * 24 * 3600;
/// Gap 5: a bid this close to the end moves the close by the same amount.
pub const EXTEND_SECS: u64 = 5 * 60;
/// Gap 5: the most that all late bids together can add to an auction.
pub const MAX_EXTRA_SECS: u64 = 30 * 60;
// Whole steps only, so the last one ends exactly at the limit.
const _: () = assert!(MAX_EXTRA_SECS % EXTEND_SECS == 0);
/// A new bid must beat the best one by at least 1%, rounded up.
pub const MIN_RAISE_BPS: i128 = 100;
/// After bidding closes, the time in which only the seller may cancel: a day.
pub const SELLER_ONLY_SECS: u64 = 24 * 3600;
/// Latest `seller_cutoff`, counted from `bids_close`: one year.
pub const MAX_CUTOFF_SECS: u64 = 365 * 24 * 3600;
/// `Sale::interest_raw` is in units of 1 / INTEREST_UNIT of a cash unit, so
/// accruing often loses nothing to rounding.
const INTEREST_UNIT: i128 = 10_000 * YEAR;

#[contractclient(name = "FundClient")]
pub trait FundDesk {
    fn is_open(e: Env, key: u32) -> bool;
}

/// The holding contract of one sale (contracts/holder).
#[contractclient(name = "HolderClient")]
pub trait HoldingContract {
    fn send(e: Env, token_id: Address, to: Address, n: i128);
    fn cash_out(e: Env, fund: Address, shares: Address, cash: Address, n: i128, key: u32);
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
    /// The issuer has frozen this sale's shares, or its holder's cash.
    Frozen = 18,
    /// The issuer has taken some of this sale's shares.
    SharesGone = 19,
    NotDone = 20,
    /// Nobody offered it to anyone.
    NoOffer = 21,
    /// Not to yourself, and not to a contract that belongs to this sale.
    BadOwner = 22,
    /// One of the two wallets is not approved for the shares and the cash.
    NotAllowed = 23,
    /// Less is left, or a different amount is owed, than the receiver agreed to.
    Changed = 24,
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
    /// Late bids move this, and `seller_cutoff` by the same amount.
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

/// The two things that can be passed on once a sale is sold.
#[contracttype]
#[derive(Clone, Copy, PartialEq, Debug)]
#[repr(u32)]
pub enum Part {
    /// The buyer's: what they are owed, and their share of anything above it.
    Claim = 0,
    /// The seller's: their share of anything above what the buyer is owed.
    Stub = 1,
}

#[contracttype]
#[derive(Clone)]
pub struct Sale {
    pub t: Terms,
    /// Gap 4: the contract that holds this sale's shares and nothing else.
    pub holder: Address,
    /// Gap 7: who owns the buyer's claim now. Nobody before the sale.
    pub claim: Option<Address>,
    /// Gap 7: who owns the stub now. At first the seller.
    pub stub: Address,
    pub stage: Stage,
    /// Shares not cashed out yet. The issuer may have taken some of them: what
    /// is really there is the holder's own balance.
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
    /// Gap 5: late bids can never move `bids_close` past this.
    pub last_close: u64,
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
    /// The issuer has frozen the shares. `payable && frozen` means the same.
    pub frozen: bool,
    /// Shares that are really there and can still be cashed out.
    pub shares: i128,
}

#[contracttype]
enum Key {
    Admin,
    /// The hash of the holder's code. Set once, by the constructor.
    HolderCode,
    Next,
    /// How many sales an address has listed.
    Count(Address),
    Sale(u32),
    Best(u32),
    /// GAP 1: money owed to an address in a token, waiting to be withdrawn.
    Credit(Address, Address),
    /// Fix 1: an approved fund+shares+cash triple.
    Approved(Address, Address, Address),
    /// Gap 7: who may take this part of this sale.
    Offer(u32, Part),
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
pub struct Passed {
    #[topic]
    pub sale: u32,
    pub part: Part,
    pub from: Address,
    pub to: Address,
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

/// The lowest bid that beats `best`, rounded up.
fn next_bid(best: i128) -> i128 {
    best + (best * MIN_RAISE_BPS + 9_999) / 10_000
}

/// Unpaid interest in whole cash units, rounded down.
fn interest_due(s: &Sale) -> i128 {
    s.interest_raw / INTEREST_UNIT
}

/// Gap 4: the salt for a seller's sale number `n`. It has nothing to do with
/// anybody else's sales, so people listing at the same time cannot clash.
fn salt(e: &Env, seller: &Address, n: u32) -> BytesN<32> {
    e.crypto().sha256(&(seller.clone(), n).to_xdr(e)).to_bytes()
}
fn listed(e: &Env, seller: &Address) -> u32 {
    let k = Key::Count(seller.clone());
    e.storage().persistent().get(&k).unwrap_or(0)
}

/// Gap 4: shares of this sale that are really there.
fn shares_there(e: &Env, s: &Sale) -> i128 {
    let held = token::Client::new(e, &s.t.shares).balance(&s.holder);
    held.min(s.left)
}
/// Gap 4: the holder must be allowed to hand over shares and to receive cash.
fn frozen(e: &Env, s: &Sale) -> bool {
    let may = |t: &Address| token::StellarAssetClient::new(e, t).authorized(&s.holder);
    !may(&s.t.shares) || !may(&s.t.cash)
}
/// Gap 4: nobody pays for shares that are frozen or gone.
fn check_shares(e: &Env, s: &Sale) -> Result<(), Error> {
    if shares_there(e, s) < s.left {
        return Err(Error::SharesGone);
    }
    if frozen(e, s) {
        return Err(Error::Frozen);
    }
    Ok(())
}

/// Gap 7: who owns a part of a sale that has been sold.
fn owner(s: &Sale, part: Part) -> Address {
    match part {
        Part::Claim => s.claim.clone().unwrap(),
        Part::Stub => s.stub.clone(),
    }
}
/// Gap 7: approved by the issuers for both the shares and the cash, right now.
fn approved_for_both(e: &Env, s: &Sale, who: &Address) -> bool {
    [&s.t.shares, &s.t.cash].into_iter().all(|t| {
        let t = token::StellarAssetClient::new(e, t);
        matches!(t.try_authorized(who), Ok(Ok(true)))
    })
}

fn fund_is_open(e: &Env, s: &Sale, id: u32) -> bool {
    FundClient::new(e, &s.t.fund).is_open(&id)
}

#[contract]
pub struct Stub;

#[contractimpl]
impl Stub {
    /// `holder_code` can never be changed afterwards, not even by the admin.
    pub fn __constructor(e: Env, admin: Address, holder_code: BytesN<32>) {
        e.storage().instance().set(&Key::Admin, &admin);
        e.storage().instance().set(&Key::HolderCode, &holder_code);
    }

    pub fn holder_code(e: Env) -> BytesN<32> {
        e.storage().instance().get(&Key::HolderCode).unwrap()
    }

    /// Where the shares of `seller`'s next sale will be. The issuer of a
    /// regulated share approves this address before the seller lists.
    pub fn next_holder(e: Env, seller: Address) -> Address {
        let salt = salt(&e, &seller, listed(&e, &seller) + 1);
        e.deployer().with_current_contract(salt).deployed_address()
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
        // Gap 4: a new contract for this sale's shares, and only for them.
        let mine = listed(&e, &t.seller) + 1;
        e.storage()
            .persistent()
            .set(&Key::Count(t.seller.clone()), &mine);
        let holder = e
            .deployer()
            .with_current_contract(salt(&e, &t.seller, mine))
            .deploy_v2(
                Self::holder_code(e.clone()),
                (e.current_contract_address(),),
            );
        token::Client::new(&e, &t.shares).transfer(&t.seller, &holder, &t.count);
        let id: u32 = e.storage().instance().get(&Key::Next).unwrap_or(0) + 1;
        e.storage().instance().set(&Key::Next, &id);
        let seller = t.seller.clone();
        let s = Sale {
            left: t.count,
            last_close: t.bids_close + MAX_EXTRA_SECS,
            t,
            holder,
            claim: None,
            stub: seller,
            stage: Stage::Open,
            principal: 0,
            interest_raw: 0,
            accrued_at: 0,
            payable: false,
            paid_in: 0,
            to_seller: 0,
            accepted_at: 0,
        };
        check_shares(&e, &s)?;
        put(&e, id, &s);
        Ok(id)
    }

    pub fn bid(e: Env, id: u32, buyer: Address, cash: i128) -> Result<(), Error> {
        buyer.require_auth();
        let mut s = get(&e, id)?;
        let now = e.ledger().timestamp();
        if s.stage != Stage::Open || now > s.t.bids_close {
            return Err(Error::NotOpen);
        }
        let prev = best(&e, id);
        if cash < s.t.lowest || prev.as_ref().map_or(false, |b| cash < next_bid(b.cash)) {
            return Err(Error::TooLow);
        }
        check_shares(&e, &s)?;
        token::Client::new(&e, &s.t.cash).transfer(&buyer, &e.current_contract_address(), &cash);
        set_best(&e, id, &Bid { buyer, cash });
        if let Some(o) = prev {
            credit(&e, &s.t.cash, &o.buyer, o.cash);
        }
        // Gap 5: leave time to answer a late bid, up to a fixed end.
        if s.t.bids_close - now <= EXTEND_SECS && s.t.bids_close < s.last_close {
            s.t.bids_close += EXTEND_SECS;
            s.t.seller_cutoff += EXTEND_SECS;
            put(&e, id, &s);
        }
        Ok(())
    }

    /// The seller takes the best bid and is paid in the same transaction. If
    /// their wallet cannot receive it, the money is kept as a credit instead.
    pub fn accept(e: Env, id: u32) -> Result<i128, Error> {
        let mut s = get(&e, id)?;
        s.t.seller.require_auth();
        if s.stage != Stage::Open {
            return Err(Error::NotOpen);
        }
        let b = best(&e, id).ok_or(Error::NoBid)?;
        check_shares(&e, &s)?;
        let now = e.ledger().timestamp();
        s.stage = Stage::Sold;
        s.accepted_at = now;
        s.accrued_at = now;
        s.principal = b.cash; // the buyer's starting claim
        s.claim = Some(b.buyer);
        put(&e, id, &s);
        // Ask first. A transfer that fails here is undone, but testnet's
        // simulation then allows too few written bytes, and a normal wallet's
        // accept would be refused. Trying is still needed: a wallet can be
        // approved and yet be at its limit.
        let me = e.current_contract_address();
        let cash = token::StellarAssetClient::new(&e, &s.t.cash);
        let may_receive = matches!(cash.try_authorized(&s.t.seller), Ok(Ok(true)));
        if may_receive && matches!(cash.try_transfer(&me, &s.t.seller, &b.cash), Ok(Ok(()))) {
            Paid {
                token: s.t.cash,
                who: s.t.seller,
                amount: b.cash,
            }
            .publish(&e);
        } else {
            credit(&e, &s.t.cash, &s.t.seller, b.cash);
        }
        Ok(b.cash)
    }

    /// GAP 6: only the seller may cancel, until a day after bidding closes. That
    /// day is theirs to accept in, so a winner cannot take the bid back. After
    /// it anyone may cancel, so a bid is never stuck for longer.
    ///
    /// Gap 4: if the issuer took any of the shares there is nothing to accept,
    /// so anyone may cancel at once. The shares wait for `return_shares`.
    pub fn cancel(e: Env, id: u32) -> Result<(), Error> {
        let mut s = get(&e, id)?;
        if s.stage != Stage::Open {
            return Err(Error::NotOpen);
        }
        let sellers_time = e.ledger().timestamp() <= s.t.bids_close + SELLER_ONLY_SECS;
        if sellers_time && shares_there(&e, &s) == s.left {
            s.t.seller.require_auth();
        }
        s.stage = Stage::Done;
        put(&e, id, &s);
        if let Some(b) = best(&e, id) {
            credit(&e, &s.t.cash, &b.buyer, b.cash);
        }
        Ok(())
    }

    /// Once a sale is over, bring whatever shares its holder has back to the
    /// seller (or to whoever owns the stub by then). Anyone may call it, and it
    /// pays nobody else. Returns how many.
    pub fn return_shares(e: Env, id: u32) -> Result<i128, Error> {
        let s = get(&e, id)?;
        if s.stage != Stage::Done {
            return Err(Error::NotDone);
        }
        let n = token::Client::new(&e, &s.t.shares).balance(&s.holder);
        if n > 0 {
            HolderClient::new(&e, &s.holder).send(&s.t.shares, &s.stub, &n);
            Paid {
                token: s.t.shares,
                who: s.stub,
                amount: n,
            }
            .publish(&e);
        }
        Ok(n)
    }

    /// Gap 7: the owner of a part offers it to one wallet. A new offer replaces
    /// the last one, and `None` takes it back. Nothing changes until `take`.
    pub fn offer(e: Env, id: u32, part: Part, to: Option<Address>) -> Result<(), Error> {
        let s = get(&e, id)?;
        if s.stage != Stage::Sold {
            return Err(Error::NotSold);
        }
        let from = owner(&s, part);
        from.require_auth();
        let k = Key::Offer(id, part);
        let Some(to) = to else {
            e.storage().persistent().remove(&k);
            return Ok(());
        };
        if [&from, &e.current_contract_address(), &s.holder, &s.t.fund].contains(&&to) {
            return Err(Error::BadOwner);
        }
        e.storage().persistent().set(&k, &to);
        Ok(())
    }

    /// Gap 7: take a part that was offered to you. The numbers are what you were
    /// shown: at least `min_shares` still there, and the buyer owed at least
    /// `owed_limit` if you take the claim, or at most that if you take the stub.
    pub fn take(
        e: Env,
        id: u32,
        part: Part,
        min_shares: i128,
        owed_limit: i128,
    ) -> Result<(), Error> {
        let mut s = get(&e, id)?;
        if s.stage != Stage::Sold {
            return Err(Error::NotSold);
        }
        let to = Self::offered(e.clone(), id, part).ok_or(Error::NoOffer)?;
        to.require_auth();
        if frozen(&e, &s) {
            return Err(Error::Frozen);
        }
        let from = owner(&s, part);
        if !approved_for_both(&e, &s, &from) || !approved_for_both(&e, &s, &to) {
            return Err(Error::NotAllowed);
        }
        let mut now = s.clone();
        accrue(&mut now, e.ledger().timestamp());
        let owed = now.principal + interest_due(&now);
        let as_agreed = match part {
            Part::Claim => owed >= owed_limit,
            Part::Stub => owed <= owed_limit,
        };
        if shares_there(&e, &s) < min_shares || !as_agreed {
            return Err(Error::Changed);
        }
        match part {
            Part::Claim => s.claim = Some(to.clone()),
            Part::Stub => s.stub = to.clone(),
        }
        put(&e, id, &s);
        e.storage().persistent().remove(&Key::Offer(id, part));
        Passed {
            sale: id,
            part,
            from,
            to,
        }
        .publish(&e);
        Ok(())
    }

    pub fn offered(e: Env, id: u32, part: Part) -> Option<Address> {
        e.storage().persistent().get(&Key::Offer(id, part))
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
        // Gap 4: the buyer cannot cash out frozen shares, so they still wait.
        if frozen(&e, &s) {
            return Err(Error::Frozen);
        }
        accrue(&mut s, e.ledger().timestamp());
        s.payable = true;
        put(&e, id, &s);
        Ok(s.accrued_at)
    }

    /// Fix 4: the fund shut again, or the shares were frozen. Anyone may record
    /// it, and the buyer's interest resumes from now (not from when it happened).
    pub fn mark_closed(e: Env, id: u32) -> Result<u64, Error> {
        let mut s = get(&e, id)?;
        if s.stage != Stage::Sold {
            return Err(Error::NotSold);
        }
        if !s.payable {
            return Err(Error::NotPayable);
        }
        if fund_is_open(&e, &s, id) && !frozen(&e, &s) {
            return Err(Error::StillOpen);
        }
        accrue(&mut s, e.ledger().timestamp());
        s.payable = false;
        put(&e, id, &s);
        Ok(s.accrued_at)
    }

    /// The claim's owner cashes out `n` shares, at a time of their choosing. Refused if
    /// the fund pays less than `min_received`, or nothing.
    pub fn settle(e: Env, id: u32, n: i128, min_received: i128) -> Result<(i128, i128), Error> {
        let s = get(&e, id)?;
        if s.stage != Stage::Sold {
            return Err(Error::NotSold);
        }
        owner(&s, Part::Claim).require_auth();
        Self::do_settle(&e, id, n, min_received, false)
    }

    /// Fix 4: after `seller_cutoff` the stub's owner may cash out too, but only if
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
        owner(&s, Part::Stub).require_auth();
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
        // Gap 4: only shares that are really there, and not another sale's.
        if n <= 0 || n > shares_there(e, &s) {
            return Err(Error::TooMany);
        }
        if frozen(e, &s) {
            return Err(Error::Frozen);
        }
        let me = e.current_contract_address();
        let cash = token::Client::new(e, &s.t.cash);
        let before = cash.balance(&me);
        HolderClient::new(e, &s.holder).cash_out(&s.t.fund, &s.t.shares, &s.t.cash, &n, &id);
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

        credit(e, &s.t.cash, &owner(&s, Part::Stub), seller_cut);
        credit(e, &s.t.cash, &owner(&s, Part::Claim), to_buyer);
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
            frozen: frozen(&e, &s),
            shares: shares_there(&e, &s),
        })
    }

    pub fn best_bid(e: Env, id: u32) -> Option<Bid> {
        best(&e, id)
    }
}

#[cfg(test)]
extern crate std;
#[cfg(test)]
mod test;
#[cfg(test)]
mod test_age;
#[cfg(test)]
mod test_attack;
#[cfg(test)]
mod test_edges;
#[cfg(test)]
mod test_holder;
#[cfg(test)]
mod test_m2;
#[cfg(test)]
mod test_money;
#[cfg(test)]
mod test_other_fund;
#[cfg(test)]
mod test_pass;
#[cfg(test)]
mod test_quarterly;
#[cfg(test)]
mod test_split;
