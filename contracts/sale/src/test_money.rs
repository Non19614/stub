//! Gap 9: money in always equals money out.
//!
//! Random sequences of every action, by five people, over several sales at
//! once, with wallets being frozen and unfrozen, the fund opening, shutting and
//! changing its rate, the issuer freezing and clawing back locked shares, and
//! claims and stubs being passed from hand to hand. A separate ledger, kept here and written from the
//! rules rather than from the contract, says what everyone must have. After
//! every step it is compared with the real balances, to the last unit.
//!
//! Every run is the same. To look at one: SEED=7 cargo test random_ -- --nocapture

use crate::test::{world, World};
use crate::{Error, Part, Stage, Terms};
use soroban_sdk::{
    testutils::{Address as _, MockAuth, MockAuthInvoke},
    token, Address, IntoVal, Val,
};
use std::{collections::BTreeMap, format, string::String, sync::Mutex, vec::Vec};

/// xorshift64*: small, and the same everywhere.
struct Dice(u64);
impl Dice {
    fn roll(&mut self) -> u64 {
        self.0 ^= self.0 >> 12;
        self.0 ^= self.0 << 25;
        self.0 ^= self.0 >> 27;
        self.0.wrapping_mul(0x2545_F491_4F6C_DD1D)
    }
    fn below(&mut self, n: u64) -> u64 {
        self.roll() % n
    }
    fn between(&mut self, low: i128, high: i128) -> i128 {
        low + (self.roll() as u128 % (high - low + 1) as u128) as i128
    }
}

/// What this test expects of one sale. `owed` is exact: whole units in
/// `principal`, and `interest` in units of 1 / (10_000 * a year).
struct Book {
    seller: usize,
    count: i128,
    left: i128,
    /// Shares really there: `left`, less what the issuer took.
    there: i128,
    locked_up: bool,
    /// Who gets paid as the buyer, and as the seller.
    claim: usize,
    stub: usize,
    offers: [Option<usize>; 2],
    bid: Option<(usize, i128)>,
    stage: Stage,
    rate: i128,
    share: i128,
    principal: i128,
    interest: i128,
    since: u64,
    paused: bool,
    closes: u64,
    last: u64,
}
impl Book {
    fn owed_at(&self, now: u64) -> i128 {
        let more = self.principal * self.rate * (now - self.since) as i128;
        self.principal + (self.interest + if self.paused { 0 } else { more }) / EXACT
    }
}
const EXACT: i128 = 10_000 * 365 * 24 * 3600;
const PEOPLE: usize = 5;
const STEPS: u32 = 300;
/// The first two wallets start with shares; all five can bid, sell or both.
const CASH: i128 = 1_000_000_000_000;

#[derive(Default)]
struct Seen(BTreeMap<&'static str, u32>);
impl Seen {
    fn note(&mut self, what: &'static str) {
        *self.0.entry(what).or_default() += 1;
    }
}

/// From now on only `who` signs, and only this one call to Stub.
fn only(w: &World, who: &Address, fn_name: &'static str, args: soroban_sdk::Vec<Val>) {
    w.e.mock_auths(&[MockAuth {
        address: who,
        invoke: &MockAuthInvoke {
            contract: &w.stub.address,
            fn_name,
            args,
            sub_invokes: &[],
        },
    }]);
}

fn sequence(seed: u64, steps: u32, seen: &mut Seen) {
    let w = world();
    w.e.cost_estimate().budget().reset_unlimited();
    let mut d = Dice(seed.wrapping_mul(0x9E37_79B9_7F4A_7C15) | 1);
    let cash_admin = token::StellarAssetClient::new(&w.e, &w.cash);
    let share_admin = token::StellarAssetClient::new(&w.e, &w.shares);
    let people: Vec<Address> = (0..PEOPLE).map(|_| Address::generate(&w.e)).collect();
    for p in &people {
        cash_admin.mint(p, &CASH);
        share_admin.mint(p, &CASH);
    }
    cash_admin.mint(&w.fund.address, &(CASH * 1_000));

    // This test's own ledger.
    let mut cash = [CASH; PEOPLE];
    let mut shares = [CASH; PEOPLE];
    let mut owed_cash = [0i128; PEOPLE];
    let mut frozen = [false; PEOPLE];
    let mut books: BTreeMap<u32, Book> = BTreeMap::new();
    let mut desk: BTreeMap<u32, (bool, i128)> = BTreeMap::new();

    let mut step = 0;
    while step < steps {
        step += 1;
        let who = d.below(PEOPLE as u64) as usize;
        let now = w.e.ledger().timestamp();
        let id = 1 + d.below(books.len().max(1) as u64) as u32;
        let what: String;
        match d.below(30) {
            0 | 1 if books.len() < 6 => {
                // Odd amounts on purpose, from one unit to 100,000 shares.
                let top = 10i128.pow(1 + d.below(12) as u32);
                let count = d.between(1, top);
                let close = now + 1 + d.below(5_000);
                let t = Terms {
                    seller: people[who].clone(),
                    fund: w.fund.address.clone(),
                    shares: w.shares.clone(),
                    cash: w.cash.clone(),
                    count,
                    lowest: 1,
                    rate_bps: d.below(10_001) as u32,
                    seller_bps: d.below(10_001) as u32,
                    bids_close: close,
                    seller_cutoff: close + d.below(5_000),
                };
                let ok = w.stub.try_list(&t).is_ok();
                assert_eq!(ok, shares[who] >= count, "seed {seed} step {step} list");
                what = format!("list {count}");
                if ok {
                    shares[who] -= count;
                    let n = books.len() as u32 + 1;
                    books.insert(
                        n,
                        Book {
                            seller: who,
                            count,
                            left: count,
                            there: count,
                            locked_up: false,
                            claim: who,
                            stub: who,
                            offers: [None, None],
                            bid: None,
                            stage: Stage::Open,
                            rate: t.rate_bps as i128,
                            share: t.seller_bps as i128,
                            principal: 0,
                            interest: 0,
                            since: 0,
                            paused: false,
                            closes: close,
                            last: close + 1_800,
                        },
                    );
                    seen.note("list");
                }
            }
            2..=4 | 18 => {
                let Some(b) = books.get_mut(&id) else {
                    continue;
                };
                let best = b.bid.map_or(0, |x| x.1);
                let amount = d.between(1, best + b.count + 1);
                let ok = w.stub.try_bid(&id, &people[who], &amount).is_ok();
                // Written as a whole-number comparison, so nothing is rounded.
                let enough = best == 0 || amount * 100 >= best * 101;
                let can = b.stage == Stage::Open && now <= b.closes && enough;
                let whole = b.there == b.left && !b.locked_up;
                let able = !frozen[who] && cash[who] >= amount && whole;
                assert_eq!(
                    ok,
                    can && able,
                    "seed {seed} step {step} bid {amount}, {best}"
                );
                what = format!("bid {amount} on {id}: {ok}");
                if ok {
                    if b.closes - now <= 300 && b.closes < b.last {
                        b.closes += 300;
                        seen.note("late bid");
                    }
                    cash[who] -= amount;
                    if let Some((old, n)) = b.bid.replace((who, amount)) {
                        owed_cash[old] += n;
                        seen.note("outbid");
                    }
                }
            }
            5 | 19 | 20 => {
                let Some(b) = books.get_mut(&id) else {
                    continue;
                };
                let ok = w.stub.try_accept(&id).is_ok();
                let whole = b.there == b.left && !b.locked_up;
                let can = b.stage == Stage::Open && b.bid.is_some() && whole;
                if b.stage == Stage::Open && b.bid.is_some() && !whole {
                    seen.note("accept refused, frozen or gone");
                }
                assert_eq!(ok, can, "seed {seed} step {step} accept");
                what = format!("accept {id}: {ok}");
                if ok {
                    b.stage = Stage::Sold;
                    (b.claim, b.principal) = b.bid.unwrap();
                    b.since = now;
                    if frozen[b.seller] {
                        owed_cash[b.seller] += b.principal;
                        seen.note("accept, kept as a credit");
                    } else {
                        cash[b.seller] += b.principal;
                        seen.note("accept, paid at once");
                    }
                }
            }
            6 if d.below(3) == 0
                || books
                    .get(&id)
                    .is_some_and(|b| b.stage == Stage::Open && b.there < b.left) =>
            {
                let Some(b) = books.get_mut(&id) else {
                    continue;
                };
                // Half the time or more by someone who cannot sign for the seller.
                let stranger = d.below(if b.there < b.left { 4 } else { 2 }) != 1;
                if stranger {
                    w.e.mock_auths(&[]);
                }
                let ok = w.stub.try_cancel(&id).is_ok();
                w.e.mock_all_auths();
                let can = b.stage == Stage::Open
                    && (!stranger || now > b.closes + 86_400 || b.there < b.left);
                assert_eq!(ok, can, "seed {seed} step {step} cancel");
                if b.stage == Stage::Open && stranger {
                    seen.note(if ok {
                        "stranger cancels"
                    } else {
                        "stranger refused"
                    });
                }
                what = format!("cancel {id}: {ok}");
                if ok {
                    b.stage = Stage::Done;
                    if stranger && now <= b.closes + 86_400 {
                        seen.note("cancel at once after a clawback");
                    }
                    if let Some((buyer, n)) = b.bid {
                        owed_cash[buyer] += n;
                    }
                    seen.note("cancel");
                }
            }
            7 => {
                // From nothing to 150%, in odd steps.
                let (open, rate) = (d.below(4) > 0, d.below(15_001) as i128);
                w.fund.set(&id, &open, &rate);
                desk.insert(id, (open, rate));
                what = format!("desk {id} {open} {rate}");
            }
            8 | 24 => {
                let Some(b) = books.get_mut(&id) else {
                    continue;
                };
                let open = desk.get(&id).is_some_and(|x| x.0);
                let pause = d.below(2) == 0;
                let ok = if pause {
                    w.stub.try_mark_payable(&id).is_ok()
                } else {
                    w.stub.try_mark_closed(&id).is_ok()
                };
                let sold = b.stage == Stage::Sold;
                let can = if pause {
                    (open && !b.locked_up) || b.paused
                } else {
                    b.paused && (!open || b.locked_up)
                };
                assert_eq!(ok, sold && can, "seed {seed} step {step} mark");
                if sold && open && b.locked_up {
                    seen.note(if pause {
                        "pause refused, frozen"
                    } else {
                        "restart, frozen"
                    });
                }
                what = format!("mark {id} pause={pause}: {ok}");
                if ok && pause != b.paused {
                    if pause {
                        b.interest += b.principal * b.rate * (now - b.since) as i128;
                    }
                    b.since = now;
                    b.paused = pause;
                    seen.note("mark");
                }
            }
            9..=11 | 21..=23 => {
                let Some(b) = books.get_mut(&id) else {
                    continue;
                };
                if b.left == 0 {
                    continue;
                }
                let n = if b.there > 0 && d.below(3) == 0 {
                    b.there // all that is really left
                } else if d.below(3) == 0 {
                    b.left
                } else {
                    d.between(1, b.left)
                };
                let by_seller = d.below(2) == 0;
                // One time in four somebody else signs, perhaps a former owner.
                let right = if by_seller { b.stub } else { b.claim };
                let signer = if d.below(4) == 0 { who } else { right };
                let name = if by_seller {
                    "settle_by_seller"
                } else {
                    "settle"
                };
                only(&w, &people[signer], name, (id, n, 0i128).into_val(&w.e));
                let got = if by_seller {
                    w.stub.try_settle_by_seller(&id, &n, &0)
                } else {
                    w.stub.try_settle(&id, &n, &0)
                };
                w.e.mock_all_auths();
                if signer != right && b.stage == Stage::Sold {
                    assert!(
                        got.is_err(),
                        "seed {seed} step {step}: {signer} is not the owner"
                    );
                    seen.note("payout refused, wrong signer");
                    continue;
                }
                what = format!("settle {n} of {id}, by seller {by_seller}: {got:?}");
                let (open, rate) = desk.get(&id).copied().unwrap_or((false, 0));
                let received = n * rate / 10_000;
                let Ok(Ok((to_buyer, to_seller))) = got else {
                    let real = b.stage == Stage::Sold && n <= b.there && !b.locked_up;
                    let may = real && open && received > 0;
                    assert!(!may || by_seller, "seed {seed} step {step} {what}");
                    let sold = b.stage == Stage::Sold;
                    let why = match got {
                        Err(Ok(e)) => e,
                        _ => panic!("seed {seed} step {step} {what}"),
                    };
                    match why {
                        Error::NotSold => assert!(!sold),
                        Error::ZeroPayout => assert!(open && received == 0),
                        Error::TooEarly | Error::NotFull => assert!(by_seller),
                        // The test desk's own error 1, "shut", passed on.
                        Error::NoSale => assert!(sold && !open),
                        Error::TooMany => {
                            assert!(n > b.there);
                            seen.note("payout refused, shares gone");
                        }
                        Error::Frozen => {
                            assert!(b.locked_up);
                            seen.note("payout refused, frozen");
                        }
                        _ => panic!("seed {seed} step {step} {what}"),
                    }
                    continue;
                };
                assert!(
                    n <= b.there && !b.locked_up,
                    "seed {seed} step {step} {what}"
                );
                // The rules: interest, then principal, then share the rest.
                if !b.paused {
                    b.interest += b.principal * b.rate * (now - b.since) as i128;
                }
                b.since = now;
                let due = b.interest / EXACT;
                let over = (received - due - b.principal).max(0);
                assert_eq!(
                    to_seller,
                    over * b.share / 10_000,
                    "seed {seed} step {step}"
                );
                assert_eq!(to_buyer + to_seller, received, "seed {seed} step {step}");
                let pays_interest = received.min(due);
                let pays_principal = (received - pays_interest).min(b.principal);
                b.principal -= pays_principal;
                b.interest -= pays_interest * EXACT;
                if received >= due + pays_principal && b.principal == 0 {
                    b.interest = 0; // a fraction of one unit, forgiven when paid in full
                }
                if b.there < b.left {
                    seen.note("payout after a clawback");
                }
                if (b.claim, b.stub) != (b.bid.unwrap().0, b.seller) {
                    seen.note("payout to a new owner");
                }
                b.left -= n;
                b.there -= n;
                owed_cash[b.claim] += to_buyer;
                owed_cash[b.stub] += to_seller;
                if b.left == 0 {
                    b.stage = Stage::Done;
                    seen.note("final payout");
                } else {
                    seen.note("partial payout");
                }
                if to_seller > 0 {
                    seen.note("payout with a stub");
                }
                if by_seller {
                    assert!(received >= due + pays_principal && b.principal == 0);
                    seen.note("payout by the seller");
                }
            }
            12 => {
                let ok = w.stub.try_withdraw(&w.cash, &people[who]).is_ok();
                assert_eq!(ok, !frozen[who] || owed_cash[who] == 0);
                what = format!("withdraw by {who}: {ok}");
                if ok {
                    cash[who] += owed_cash[who];
                    owed_cash[who] = 0;
                } else {
                    seen.note("withdraw refused, frozen");
                }
                if let Some(b) = books.get_mut(&id) {
                    let got = w.stub.try_return_shares(&id);
                    let can = b.stage == Stage::Done && !(b.locked_up && b.there > 0);
                    assert_eq!(got.is_ok(), can, "seed {seed} step {step} return");
                    if can {
                        shares[b.stub] += b.there;
                        b.there = 0; // `left` stays: how many were listed
                    }
                }
            }
            13 => {
                if d.below(2) == 0 {
                    frozen[who] = !frozen[who];
                    cash_admin.set_authorized(&people[who], &!frozen[who]);
                    what = format!("frozen {who}: {}", frozen[who]);
                } else {
                    let most = 10u64.pow(1 + d.below(8) as u32);
                    let secs = d.below(most);
                    w.warp(secs);
                    what = format!("wait {secs}");
                }
            }
            // The issuer freezes, takes or gives back one sale's shares.
            // Mostly after the sale: before it, one lost share ends everything.
            14 | 15 => {
                let Some(b) = books.get_mut(&id) else {
                    continue;
                };
                if b.stage == Stage::Open && d.below(3) == 0 {
                    continue;
                }
                let holder = w.holder(id);
                match d.below(6) {
                    0 | 1 | 2 => {
                        // More often off than on, so that sales can finish.
                        b.locked_up = d.below(5) < 2;
                        share_admin.set_authorized(&holder, &!b.locked_up);
                        what = format!("shares of {id} frozen: {}", b.locked_up);
                    }
                    3 if b.there > 0 => {
                        let n = d.between(1, b.there);
                        share_admin.clawback(&holder, &n);
                        b.there -= n;
                        what = format!("clawback of {n} from {id}");
                        seen.note("clawback");
                    }
                    4 | 5 if b.there < b.left && !b.locked_up => {
                        share_admin.mint(&holder, &(b.left - b.there));
                        b.there = b.left;
                        what = format!("{id} got its shares back");
                    }
                    _ => continue,
                }
            }
            16 | 25 | 26 => {
                let Some(b) = books.get_mut(&id) else {
                    continue;
                };
                let part = [Part::Claim, Part::Stub][d.below(2) as usize];
                let from = [b.claim, b.stub][part as usize];
                let to = (d.below(8) > 0).then_some(who);
                let given = to.map(|i| people[i].clone());
                let signer = if d.below(4) == 0 { who } else { from };
                only(
                    &w,
                    &people[signer],
                    "offer",
                    (id, part, given.clone()).into_val(&w.e),
                );
                let ok = w.stub.try_offer(&id, &part, &given).is_ok();
                w.e.mock_all_auths();
                let can = b.stage == Stage::Sold && to != Some(from) && signer == from;
                if b.stage == Stage::Sold && signer != from {
                    seen.note("offer refused, wrong signer");
                }
                assert_eq!(ok, can, "seed {seed} step {step} offer");
                if ok {
                    b.offers[part as usize] = to;
                }
                what = format!("offer {part:?} of {id} to {to:?}: {ok}");
            }
            17 | 27..=29 => {
                let Some(b) = books.get_mut(&id) else {
                    continue;
                };
                let mut part = [Part::Claim, Part::Stub][d.below(2) as usize];
                if b.offers[part as usize].is_none() && d.below(4) > 0 {
                    part = [Part::Stub, Part::Claim][part as usize]; // the other may be offered
                }
                let from = [b.claim, b.stub][part as usize];
                // Now and then the receiver was shown other numbers.
                let owed = b.owed_at(now);
                let least = b.there + (d.below(6) == 0) as i128;
                let wrong = (d.below(6) == 0) as i128;
                let limit = if part == Part::Claim {
                    owed + wrong
                } else {
                    owed - wrong
                };
                let to = b.offers[part as usize];
                let signer = if d.below(6) == 0 {
                    who
                } else {
                    to.unwrap_or(who)
                };
                only(
                    &w,
                    &people[signer],
                    "take",
                    (id, part, least, limit).into_val(&w.e),
                );
                let ok = w.stub.try_take(&id, &part, &least, &limit).is_ok();
                w.e.mock_all_auths();
                let sold = b.stage == Stage::Sold && to == Some(signer) && !b.locked_up;
                let fair = least == b.there && wrong == 0;
                let free = !frozen[from] && !to.is_some_and(|i| frozen[i]);
                assert_eq!(ok, sold && fair && free, "seed {seed} step {step} take");
                if sold && fair && !free {
                    seen.note("take refused, a wallet is frozen");
                }
                if ok {
                    let new = to.unwrap();
                    if part == Part::Claim {
                        b.claim = new;
                    } else {
                        b.stub = new;
                    }
                    b.offers[part as usize] = None;
                    seen.note(if part == Part::Claim {
                        "claim passed"
                    } else {
                        "stub passed"
                    });
                }
                what = format!("take {part:?} of {id} by {to:?}: {ok}");
            }
            _ => continue,
        }
        if std::env::var("SEED").is_ok() {
            std::println!("{step:>4} {what}");
        }

        // Every person, and the contract itself, to the last unit.
        let at = format!("seed {seed} step {step}: {what}");
        for i in 0..PEOPLE {
            assert_eq!(w.cash_of(&people[i]), cash[i], "cash of {i}, {at}");
            assert_eq!(w.shares_of(&people[i]), shares[i], "shares of {i}, {at}");
            let credit = w.stub.credit_of(&w.cash, &people[i]);
            assert_eq!(credit, owed_cash[i], "credit of {i}, {at}");
        }
        let bids: i128 = books
            .values()
            .filter(|b| b.stage == Stage::Open)
            .filter_map(|b| b.bid.map(|x| x.1))
            .sum();
        let held: i128 = bids + owed_cash.iter().sum::<i128>();
        assert_eq!(w.cash_of(&w.stub.address), held, "cash held, {at}");
        // Every sale's shares are its own: nothing that happens to one sale may
        // change another's, and Stub itself never has any.
        for (id, b) in &books {
            let s = w.stub.sale(id).unwrap();
            assert_eq!(w.shares_of(&s.holder), b.there, "shares of sale {id}, {at}");
            assert_eq!(
                (s.left == b.left, s.principal),
                (true, b.principal),
                "{id}, {at}"
            );
            assert_eq!(w.cash_of(&s.holder), 0, "cash of holder {id}, {at}");
        }
        assert_eq!(w.shares_of(&w.stub.address), 0, "shares in Stub, {at}");
    }

    // Finish everything. The contract must end with nothing at all.
    for p in &people {
        cash_admin.set_authorized(p, &true);
    }
    for (id, b) in &books {
        let holder = w.holder(*id);
        share_admin.set_authorized(&holder, &true);
        match b.stage {
            Stage::Open => w.stub.cancel(id),
            Stage::Sold if b.there > 0 => {
                w.fund.set(id, &true, &10_000);
                w.stub.settle(id, &b.there, &0);
            }
            _ => {}
        }
        if w.stub.sale(id).unwrap().stage == Stage::Done {
            w.stub.return_shares(id);
        }
        assert_eq!(w.shares_of(&holder), 0, "seed {seed}: shares left behind");
        assert_eq!(w.cash_of(&holder), 0, "seed {seed}: cash left behind");
    }
    for p in &people {
        w.stub.withdraw(&w.cash, p);
    }
    assert_eq!(
        w.cash_of(&w.stub.address),
        0,
        "seed {seed}: cash left behind"
    );
    assert_eq!(
        w.shares_of(&w.stub.address),
        0,
        "seed {seed}: shares left behind"
    );
}

/// What all the tests below have seen, and how many of them are done.
static ALL: Mutex<(BTreeMap<&'static str, u32>, u64)> = Mutex::new((BTreeMap::new(), 0));
const GROUPS: u64 = 8;

fn run(group: u64) {
    let mut seen = Seen::default();
    if let Some(one) = std::env::var("SEED").ok().and_then(|s| s.parse().ok()) {
        return sequence(one, STEPS, &mut seen);
    }
    for seed in group * 100 + 1..=group * 100 + 100 {
        sequence(seed, STEPS, &mut seen);
    }
    let mut all = ALL.lock().unwrap();
    for (what, n) in seen.0 {
        *all.0.entry(what).or_default() += n;
    }
    all.1 += 1;
    if all.1 < GROUPS {
        return;
    }
    std::println!("{:?}", all.0);
    // A random test that never reaches the hard cases proves nothing.
    for what in [
        "outbid",
        "accept, paid at once",
        "accept, kept as a credit",
        "cancel",
        "stranger cancels",
        "stranger refused",
        "late bid",
        "mark",
        "partial payout",
        "final payout",
        "payout with a stub",
        "payout by the seller",
        "withdraw refused, frozen",
        "clawback",
        "accept refused, frozen or gone",
        "cancel at once after a clawback",
        "pause refused, frozen",
        "restart, frozen",
        "payout refused, shares gone",
        "payout refused, frozen",
        "payout after a clawback",
        "claim passed",
        "stub passed",
        "take refused, a wallet is frozen",
        "payout to a new owner",
        "payout refused, wrong signer",
        "offer refused, wrong signer",
    ] {
        assert!(all.0.get(what).is_some_and(|n| *n >= 80), "too few: {what}");
    }
}

// Eight tests, so they run side by side.
#[test]
fn random_sequences_1() {
    run(0);
}
#[test]
fn random_sequences_2() {
    run(1);
}
#[test]
fn random_sequences_3() {
    run(2);
}
#[test]
fn random_sequences_4() {
    run(3);
}
#[test]
fn random_sequences_5() {
    run(4);
}
#[test]
fn random_sequences_6() {
    run(5);
}
#[test]
fn random_sequences_7() {
    run(6);
}
#[test]
fn random_sequences_8() {
    run(7);
}
