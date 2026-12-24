#![no_std]
//! Holds the shares of ONE sale, so that whatever the issuer does to them
//! (freeze, claw back) can never reach another sale's shares.
//!
//! Stub makes one of these for every sale. Only that Stub contract can move
//! anything out. There is no admin, and the code can never be changed.

use soroban_sdk::{
    auth::{ContractContext, InvokerContractAuthEntry, SubContractInvocation},
    contract, contractclient, contractimpl, token, vec, Address, Env, IntoVal, Symbol,
};

#[contractclient(name = "FundClient")]
pub trait FundDesk {
    fn redeem(e: Env, holder: Address, n: i128, key: u32) -> i128;
}

const STUB: Symbol = soroban_sdk::symbol_short!("stub");

/// The Stub contract that made this one, once it has agreed to this call.
fn stub(e: &Env) -> Address {
    let s: Address = e.storage().instance().get(&STUB).unwrap();
    s.require_auth();
    s
}

#[contract]
pub struct Holder;

#[contractimpl]
impl Holder {
    pub fn __constructor(e: Env, stub: Address) {
        e.storage().instance().set(&STUB, &stub);
    }

    /// Give `n` of a token held here to `to`.
    pub fn send(e: Env, token_id: Address, to: Address, n: i128) {
        stub(&e);
        token::Client::new(&e, &token_id).transfer(&e.current_contract_address(), &to, &n);
    }

    /// Hand `n` shares to the fund and pass on to Stub exactly what it paid.
    pub fn cash_out(e: Env, fund: Address, shares: Address, cash: Address, n: i128, key: u32) {
        let stub = stub(&e);
        let me = e.current_contract_address();
        let cash = token::Client::new(&e, &cash);
        let before = cash.balance(&me);
        // Agree to one thing only: these shares, to this fund.
        e.authorize_as_current_contract(vec![
            &e,
            InvokerContractAuthEntry::Contract(SubContractInvocation {
                context: ContractContext {
                    contract: shares,
                    fn_name: Symbol::new(&e, "transfer"),
                    args: (me.clone(), fund.clone(), n).into_val(&e),
                },
                sub_invocations: vec![&e],
            }),
        ]);
        FundClient::new(&e, &fund).redeem(&me, &n, &key);
        let got = cash.balance(&me) - before;
        if got > 0 {
            cash.transfer(&me, &stub, &got);
        }
    }
}
