// The passkey wallet, in the browser. Loaded only by visitors who choose it. The
// key never leaves their device: it signs, and our server sends and pays.

import { IndexedDBStorage, SmartAccountKit } from "smart-account-kit";
import { PASSKEY_CHECKER, WALLET_CODE } from "../lib/passkey-wallet";
import type { Signed } from "../lib/request";
import { NETWORK, RPC_URL, Address, callOp, simulateOp, type Call, xdr } from "../lib/stellar";

/** Pays for a call and sends it. */
export type Pay = (s: Signed) => Promise<{ hash: string; value?: string }>;

let kit: SmartAccountKit | null = null;
function open(): SmartAccountKit {
  kit ??= new SmartAccountKit({
    rpcUrl: RPC_URL,
    networkPassphrase: NETWORK,
    accountWasmHash: WALLET_CODE,
    webauthnVerifierAddress: PASSKEY_CHECKER,
    storage: new IndexedDBStorage(),
    rpName: "Stub testnet demo",
    // Never called: `send` below is replaced by our own signed request.
    relayerUrl: `${location.origin}/api/demo`,
  });
  return kit;
}

/** The device's own words help nobody, and a cancelled prompt is not an error of ours. */
async function device<T>(ask: () => Promise<T>): Promise<T> {
  try {
    return await ask();
  } catch (e) {
    const all = JSON.stringify([String(e), String((e as { cause?: unknown })?.cause ?? "")]);
    if (/NotAllowed|Abort|timed out|cancel/i.test(all)) {
      throw new Error("Your device did not confirm it. Nothing was lost.");
    }
    throw e;
  }
}

/** Make a passkey and its wallet. Must run straight from a press. */
export async function make(pay: Pay): Promise<{ address: string; credential: string }> {
  const k = open();
  let failed: unknown = null;
  k.relayer!.send = async (func, auth) => {
    try {
      const { hash } = await pay({ func, auth: [...auth] });
      return { success: true, hash, status: "confirmed" };
    } catch (e) {
      failed = e;
      return { success: false, error: "not sent" };
    }
  };
  const name = `Stub test wallet, ${new Date().toLocaleDateString("en-GB")}`;
  const r = await device(() => k.createWallet("Stub testnet demo", name, { autoSubmit: true }));
  // eslint-disable-next-line @typescript-eslint/only-throw-error -- it is what the kit threw, kept as it was
  if (!r.submitResult?.success) throw failed ?? new Error("Your wallet was not made. Please try again.");
  return { address: r.contractId, credential: r.credentialId };
}

const calls = (n: xdr.SorobanAuthorizedInvocation): number =>
  1 + n.subInvocations.reduce((a, x) => a + calls(x), 0);

/** Sign one call with the passkey, and have it sent. */
export async function act(
  c: Call,
  credential: string,
  pay: Pay,
  press: () => Promise<void>,
): Promise<{ hash: string; value?: string }> {
  const k = open();
  if (!k.isConnected) await k.connectWallet({ credentialId: credential });
  // Ask the network what this call needs permission for. Nobody signs here.
  const op = callOp(c);
  const { result } = await simulateOp(k.deployerPublicKey, op);
  const func = xdr.HostFunction.hostFunctionTypeInvokeContract(
    new xdr.InvokeContractArgs({ contractAddress: new Address(c.contract).toScAddress(), functionName: c.fn, args: c.args }),
  ).toXdr("base64");
  const auth: string[] = [];
  for (const e of result?.auth ?? []) {
    // Phones show the prompt only just after a press.
    await press();
    const contextRuleIds = Array<number>(calls(e.rootInvocation)).fill(0);
    auth.push(await device(() => k.signAuthEntry(e.toXdr("base64"), { contextRuleIds })));
  }
  return pay({ func, auth });
}
