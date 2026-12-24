//! Gap 7: the buyer passes on the claim, the seller passes on the stub.
//! The owner offers it to one wallet; that wallet takes it, and signs the least
//! it agrees to. A test signs for one person at a time, so a wrong owner is
//! really refused.

use crate::test::{sold, world, World};
use crate::{Error, Part};
use soroban_sdk::{
    testutils::{Address as _, MockAuth, MockAuthInvoke},
    token::{Client as TokenClient, StellarAssetClient},
    Address, IntoVal, Val, Vec,
};
use std::vec;

const YEAR: u64 = 365 * 24 * 3600;
use Part::{Claim, Stub};

impl World {
    /// Only `who` signs, and only this call.
    fn as_only(&self, who: &Address, name: &'static str, args: Vec<Val>) {
        self.e.mock_auths(&[MockAuth {
            address: who,
            invoke: &MockAuthInvoke {
                contract: &self.stub.address,
                fn_name: name,
                args,
                sub_invokes: &[],
            },
        }]);
    }
    fn offer(&self, who: &Address, id: u32, part: Part, to: &Address) -> bool {
        let to = Some(to.clone());
        self.as_only(who, "offer", (id, part, to.clone()).into_val(&self.e));
        self.stub.try_offer(&id, &part, &to).is_ok()
    }
    fn take(&self, who: &Address, id: u32, part: Part, shares: i128, owed: i128) -> bool {
        self.as_only(who, "take", (id, part, shares, owed).into_val(&self.e));
        self.stub.try_take(&id, &part, &shares, &owed).is_ok()
    }
    /// Pass a part on, with limits that anything meets.
    fn pass(&self, from: &Address, id: u32, part: Part, to: &Address) -> bool {
        let any = if part == Claim { 0 } else { i128::MAX };
        self.offer(from, id, part, to) && self.take(to, id, part, 0, any)
    }
    fn settle_as(&self, who: &Address, id: u32, n: i128) -> Option<(i128, i128)> {
        self.as_only(who, "settle", (id, n, 0i128).into_val(&self.e));
        self.stub.try_settle(&id, &n, &0).ok()?.ok()
    }
    fn seller_settle_as(&self, who: &Address, id: u32, n: i128) -> Option<(i128, i128)> {
        self.as_only(who, "settle_by_seller", (id, n, 0i128).into_val(&self.e));
        self.stub.try_settle_by_seller(&id, &n, &0).ok()?.ok()
    }
    fn credit(&self, who: &Address) -> i128 {
        self.stub.credit_of(&self.cash, who)
    }
    /// The issuer approves or freezes a wallet, for one asset.
    fn allow(&self, token: &Address, who: &Address, yes: bool) {
        self.e.mock_all_auths();
        StellarAssetClient::new(&self.e, token).set_authorized(who, &yes);
    }
    fn desk(&self, id: u32) {
        self.e.mock_all_auths();
        self.open_desk(id, 10_000);
    }
}

/// A sale sold to B for 80 at no interest, and two newcomers.
fn start() -> (World, u32, Address, Address) {
    let w = world();
    let id = sold(&w, 100, 80, 0, 5_000);
    let (x, y) = (Address::generate(&w.e), Address::generate(&w.e));
    (w, id, x, y)
}

// --- who can cash out afterwards --------------------------------------------

#[test]
fn a_passed_claim_belongs_to_the_new_owner_only() {
    let (w, id, x, _) = start();
    w.desk(id);
    assert!(w.pass(&w.b, id, Claim, &x));
    assert_eq!(w.settle_as(&w.b, id, 100), None, "the old owner");
    assert_eq!(w.settle_as(&w.seller, id, 100), None);
    assert_eq!(w.settle_as(&x, id, 100), Some((90, 10)));
    assert_eq!((w.credit(&x), w.credit(&w.b)), (90, 0));
    assert_eq!(w.credit(&w.seller), 10, "the stub did not move");
}

#[test]
fn a_passed_stub_belongs_to_the_new_owner_only() {
    let (w, id, x, _) = start();
    w.desk(id);
    assert!(w.pass(&w.seller, id, Stub, &x));
    w.warp(7201);
    assert_eq!(
        w.seller_settle_as(&w.seller, id, 100),
        None,
        "the old owner"
    );
    assert_eq!(w.seller_settle_as(&w.b, id, 100), None);
    assert_eq!(w.seller_settle_as(&x, id, 100), Some((90, 10)));
    assert_eq!((w.credit(&x), w.credit(&w.seller)), (10, 0));
    assert_eq!(w.credit(&w.b), 90);
    assert_eq!(w.cash_of(&w.seller), 80, "the price stays with the seller");
}

/// Money already credited stays with the old owner; the rest goes to the new.
#[test]
fn passing_on_between_two_payouts() {
    let (w, id, x, y) = start();
    w.desk(id);
    assert_eq!(w.settle_as(&w.b, id, 90), Some((85, 5)));
    assert!(w.pass(&w.b, id, Claim, &x));
    assert!(w.pass(&w.seller, id, Stub, &y));
    assert_eq!((w.credit(&w.b), w.credit(&w.seller)), (85, 5));
    assert_eq!(w.settle_as(&x, id, 10), Some((5, 5)));
    assert_eq!((w.credit(&w.b), w.credit(&w.seller)), (85, 5));
    assert_eq!((w.credit(&x), w.credit(&y)), (5, 5));
}

#[test]
fn a_chain_of_owners_ends_with_the_last() {
    let (w, id, x, y) = start();
    w.desk(id);
    assert!(w.pass(&w.b, id, Claim, &x));
    assert!(!w.pass(&w.b, id, Claim, &w.a), "no longer theirs to give");
    assert!(w.pass(&x, id, Claim, &y));
    assert!(w.pass(&y, id, Claim, &w.b), "back to the first");
    assert_eq!(w.settle_as(&x, id, 100), None);
    assert_eq!(w.settle_as(&y, id, 100), None);
    assert_eq!(w.settle_as(&w.b, id, 100), Some((90, 10)));
}

// --- what cannot be passed, and to whom -------------------------------------

#[test]
fn only_while_sold() {
    let w = world();
    let x = Address::generate(&w.e);
    let id = w.stub.list(&w.terms());
    w.stub.bid(&id, &w.b, &80);
    assert!(!w.offer(&w.b, id, Claim, &x), "a bid is not a claim yet");
    assert!(!w.offer(&w.seller, id, Stub, &x));
    let (w, id, x, _) = start();
    w.desk(id);
    assert!(w.offer(&w.b, id, Claim, &x));
    assert_eq!(w.settle_as(&w.b, id, 100), Some((90, 10)));
    assert!(!w.take(&x, id, Claim, 0, 0), "finished");
}

#[test]
fn to_yourself_is_refused() {
    let (w, id, ..) = start();
    assert!(!w.offer(&w.b, id, Claim, &w.b));
    assert!(!w.offer(&w.seller, id, Stub, &w.seller));
}

#[test]
fn to_a_contract_of_this_sale_is_refused() {
    let (w, id, ..) = start();
    let contracts = [w.stub.address.clone(), w.holder(id), w.fund.address.clone()];
    for to in contracts {
        assert!(!w.offer(&w.b, id, Claim, &to));
        assert!(!w.offer(&w.seller, id, Stub, &to));
    }
}

/// One person may end up with both parts. The sums stay the same, and so does
/// the seller's date.
#[test]
fn to_the_other_side_of_the_sale() {
    let (w, id, x, _) = start();
    w.desk(id);
    assert!(w.pass(&w.b, id, Claim, &w.seller));
    assert_eq!(w.seller_settle_as(&w.seller, id, 50), None, "too early");
    assert_eq!(w.settle_as(&w.b, id, 50), None);
    assert_eq!(w.settle_as(&w.seller, id, 50), Some((50, 0)));
    assert!(w.pass(&w.seller, id, Stub, &x), "each part on its own");
    assert_eq!(w.settle_as(&w.seller, id, 50), Some((40, 10)));
    assert_eq!((w.credit(&w.seller), w.credit(&x)), (90, 10));

    let (w, id, ..) = start();
    w.desk(id);
    assert!(w.pass(&w.seller, id, Stub, &w.b));
    assert_eq!(w.settle_as(&w.b, id, 100), Some((90, 10)));
    assert_eq!(w.credit(&w.b), 100);
}

#[test]
fn an_unapproved_or_frozen_wallet_cannot_receive() {
    let (w, id, x, _) = start();
    for part in [Claim, Stub] {
        let from = if part == Claim { &w.b } else { &w.seller };
        for token in [&w.shares, &w.cash] {
            assert!(w.offer(from, id, part, &x));
            w.allow(token, &x, false);
            assert!(!w.take(&x, id, part, 0, 1_000), "not approved");
            w.allow(token, &x, true);
        }
    }
    assert!(w.pass(&w.b, id, Claim, &x));
}

/// Passing it on must not be a way out of a freeze, even if it was offered
/// before the freeze came.
#[test]
fn a_frozen_owner_cannot_pass_it_on() {
    let (w, id, x, _) = start();
    for part in [Claim, Stub] {
        let from = if part == Claim { &w.b } else { &w.seller };
        for token in [&w.shares, &w.cash] {
            assert!(w.offer(from, id, part, &x));
            w.allow(token, from, false);
            assert!(!w.take(&x, id, part, 0, 1_000));
            w.allow(token, from, true);
        }
    }
    assert!(w.pass(&w.seller, id, Stub, &x));
}

/// Nothing changes hands while the sale's own shares are frozen.
#[test]
fn during_a_freeze_of_the_shares() {
    let (w, id, x, _) = start();
    w.desk(id);
    assert!(w.offer(&w.b, id, Claim, &x));
    let holder = w.holder(id);
    w.allow(&w.shares, &holder, false);
    assert!(!w.take(&x, id, Claim, 0, 0));
    assert_eq!(w.settle_as(&x, id, 100), None);
    w.allow(&w.shares, &holder, true);
    assert!(w.take(&x, id, Claim, 100, 80));
    assert_eq!(w.settle_as(&x, id, 100), Some((90, 10)));
}

/// The new owner loses approval later: their money waits, nobody else's does.
#[test]
fn approval_lost_after_taking() {
    let (w, id, x, _) = start();
    w.desk(id);
    assert!(w.pass(&w.b, id, Claim, &x));
    w.allow(&w.cash, &x, false);
    assert_eq!(w.settle_as(&x, id, 100), Some((90, 10)));
    assert!(w.stub.try_withdraw(&w.cash, &x).is_err());
    assert_eq!(w.credit(&x), 90);
    assert_eq!(w.stub.withdraw(&w.cash, &w.seller), 10);
    w.allow(&w.cash, &x, true);
    assert_eq!(w.stub.withdraw(&w.cash, &x), 90);
}

// --- signatures and offers --------------------------------------------------

#[test]
fn both_must_sign_and_only_the_named_wallet_can_take() {
    let (w, id, x, y) = start();
    assert!(!w.take(&x, id, Claim, 0, 0), "nothing was offered");
    assert!(!w.offer(&x, id, Claim, &x), "not the owner");
    assert!(!w.offer(&w.seller, id, Claim, &x), "the other part's owner");
    assert!(!w.offer(&w.b, id, Stub, &x));
    assert!(w.offer(&w.b, id, Claim, &x));
    assert_eq!(w.stub.offered(&id, &Claim), Some(x.clone()));
    assert!(!w.take(&y, id, Claim, 0, 0), "offered to someone else");
    assert!(!w.take(&w.b, id, Claim, 0, 0), "the owner cannot push it");
    assert!(!w.take(&x, id, Stub, 0, 1_000), "the other part");
    assert!(w.take(&x, id, Claim, 0, 0));
    assert!(!w.take(&x, id, Claim, 0, 0), "an offer works once");
}

#[test]
fn an_offer_can_be_taken_back_or_replaced() {
    let (w, id, x, y) = start();
    assert!(w.offer(&w.b, id, Claim, &x));
    w.e.mock_all_auths();
    w.stub.offer(&id, &Claim, &None);
    assert!(!w.take(&x, id, Claim, 0, 0));
    assert!(w.offer(&w.b, id, Claim, &x));
    assert!(w.offer(&w.b, id, Claim, &y));
    assert!(!w.take(&x, id, Claim, 0, 0));
    assert!(w.take(&y, id, Claim, 0, 0));
}

// --- the receiver gets what they were shown ---------------------------------

/// The owner cashes out first, then lets the other take an empty claim.
#[test]
fn owner_cashes_out_before_the_claim_is_taken() {
    let (w, id, x, _) = start();
    w.desk(id);
    assert!(w.offer(&w.b, id, Claim, &x));
    assert_eq!(w.settle_as(&w.b, id, 60), Some((60, 0)));
    assert!(!w.take(&x, id, Claim, 100, 0), "fewer shares than shown");
    assert!(!w.take(&x, id, Claim, 0, 80), "less owed than shown");
    assert!(w.take(&x, id, Claim, 40, 20), "the true numbers");
}

/// A clawback between the page and the signature counts as well.
#[test]
fn a_clawback_before_it_is_taken() {
    let (w, id, x, y) = start();
    assert!(w.offer(&w.b, id, Claim, &x));
    assert!(w.offer(&w.seller, id, Stub, &y));
    w.e.mock_all_auths();
    StellarAssetClient::new(&w.e, &w.shares).clawback(&w.holder(id), &30);
    assert!(!w.take(&x, id, Claim, 71, 80));
    assert!(!w.take(&y, id, Stub, 71, 80));
    assert!(w.take(&x, id, Claim, 70, 80));
    assert!(w.take(&y, id, Stub, 70, 80));
}

/// For a stub the danger is the other way: the buyer being owed more.
#[test]
fn more_is_owed_before_the_stub_is_taken() {
    let w = world();
    let id = sold(&w, 100, 80, 1_000, 5_000);
    let x = Address::generate(&w.e);
    assert!(w.offer(&w.seller, id, Stub, &x));
    w.warp(YEAR);
    w.e.mock_all_auths();
    let r = w.stub.try_take(&id, &Stub, &100, &87);
    assert!(matches!(r, Err(Ok(Error::Changed))), "88 is owed now");
    assert!(w.take(&x, id, Stub, 100, 88));
}

/// Passing things on moves no money and no shares.
#[test]
fn nothing_moves() {
    let (w, id, x, y) = start();
    let cash = TokenClient::new(&w.e, &w.cash);
    let before = (w.cash_of(&w.stub.address), w.shares_of(&w.holder(id)));
    assert!(w.pass(&w.b, id, Claim, &x) && w.pass(&w.seller, id, Stub, &y));
    let after = (w.cash_of(&w.stub.address), w.shares_of(&w.holder(id)));
    assert_eq!(before, after);
    for who in vec![x, y] {
        assert_eq!((cash.balance(&who), w.credit(&who)), (0, 0));
    }
    assert_eq!(w.stub.owed(&id).total, 80);
}
