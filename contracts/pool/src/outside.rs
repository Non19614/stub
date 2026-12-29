//! What this contract needs from the three contracts it talks to: Stub, the fund and
//! Blend. The tests run it against the real Stub, the real quarterly fund, and Blend's
//! own compiled code as it is live on testnet, so a wrong type here cannot pass.

use soroban_sdk::{contractclient, contracttype, Address, Env, Map, Symbol, Val, Vec};

// --- Stub (contracts/sale) ---------------------------------------------------

#[contracttype]
#[derive(Clone)]
pub struct Terms {
    pub seller: Address,
    pub fund: Address,
    pub shares: Address,
    pub cash: Address,
    pub count: i128,
    pub lowest: i128,
    pub rate_bps: u32,
    pub seller_bps: u32,
    pub bids_close: u64,
    pub seller_cutoff: u64,
}

#[contractclient(name = "StubClient")]
pub trait Stub {
    fn list(e: Env, t: Terms) -> u32;
    fn bid(e: Env, id: u32, buyer: Address, cash: i128);
    fn accept(e: Env, id: u32) -> i128;
    fn settle(e: Env, id: u32, n: i128, min_received: i128) -> (i128, i128);
    fn withdraw(e: Env, token_id: Address, who: Address) -> i128;
    /// A `Sale`, by field name: only four of its thirteen fields are used here.
    fn sale(e: Env, id: u32) -> Option<Map<Symbol, Val>>;
}

// --- the fund (contracts/quarterly) --------------------------------------------

/// Everything about this fund is fixed for good when it is made, its price as well.
#[contracttype]
#[derive(Clone)]
pub struct Rules {
    pub shares: Address,
    pub cash: Address,
    pub start: u64,
    pub every: u64,
    pub window: u64,
    pub limit: i128,
    pub price_bps: i128,
}

#[contractclient(name = "FundClient")]
pub trait Fund {
    fn rules(e: Env) -> Rules;
    fn room(e: Env, holder: Address) -> i128;
}

// --- Blend v2 (https://github.com/blend-capital/blend-contracts-v2) --------------

/// Blend counts what it owes a lender in its own units; one is worth `b_rate` / RATE_ONE.
pub const RATE_ONE: i128 = 1_000_000_000_000;
/// The two requests used here. Neither lets this pool borrow, or be liquidated.
pub const SUPPLY: u32 = 0;
pub const WITHDRAW: u32 = 1;

#[contracttype]
#[derive(Clone)]
pub struct Request {
    pub address: Address,
    pub amount: i128,
    pub request_type: u32,
}

#[contracttype]
#[derive(Clone)]
pub struct Positions {
    pub collateral: Map<u32, i128>,
    pub liabilities: Map<u32, i128>,
    pub supply: Map<u32, i128>,
}

#[contractclient(name = "BlendClient")]
pub trait Blend {
    fn submit(
        e: Env,
        from: Address,
        spender: Address,
        to: Address,
        requests: Vec<Request>,
    ) -> Positions;
    fn get_positions(e: Env, address: Address) -> Positions;
    /// A `Reserve`, by field name: only its number and its rate are used here.
    fn get_reserve(e: Env, asset: Address) -> Map<Symbol, Val>;
}
