"use client";

import { useState } from "react";
import deployment from "../../deployment.json";
import { checkFund, isContract, lookUp, meaning, readToken, type Line } from "../../lib/fits";
import { QUARTERLY } from "../../lib/quarterly";

interface Answer {
  title: string;
  lines: Line[];
}
type State = { is: "idle" } | { is: "busy" } | { is: "failed"; why: string } | ({ is: "done" } & Answer);

export interface Example {
  name: string;
  value: string;
}

async function askToken(text: string): Promise<Answer> {
  const t = readToken(text);
  if (!t) throw new Error("Write it as CODE:ISSUER, such as BB1:G and the rest of the issuer's address.");
  const f = await lookUp(t);
  if (!f) throw new Error("No such token on Stellar mainnet.");
  const contracts = f.contracts > 0 ? ` and ${f.contracts.toLocaleString("en-GB")} contracts` : "";
  return {
    title: `Stub's contract can hold ${t.code}. ${f.accounts.toLocaleString("en-GB")} accounts${contracts} are set up to hold it today.`,
    lines: meaning(f),
  };
}
async function askFund(text: string): Promise<Answer> {
  const id = text.trim();
  if (!isContract(id)) throw new Error("That is not a contract address. It starts with C.");
  const lines = await checkFund(id).catch(() => {
    throw new Error("There is no contract with code of its own at that address on testnet.");
  });
  const fits = lines.every((l) => l.kind === "ok");
  return { title: fits ? "Stub can cash shares out at this contract." : "Stub cannot use this contract yet.", lines };
}

export function CheckToken({ examples }: { examples: Example[] }) {
  return (
    <Check id="token" label="Token on Stellar mainnet, as CODE:ISSUER" button="Check this token" examples={examples} ask={askToken} />
  );
}
export function CheckFund() {
  const examples = [
    { name: "Our test fund", value: deployment.fund },
    ...(QUARTERLY ? [{ name: "Our quarterly fund", value: QUARTERLY }] : []),
    { name: "One that does not fit", value: deployment.stub },
  ];
  return <Check id="fund" label="Contract address on Stellar testnet" button="Check this contract" examples={examples} ask={askFund} />;
}

function Check({
  id,
  label,
  button,
  examples,
  ask,
}: {
  id: string;
  label: string;
  button: string;
  examples: Example[];
  ask: (text: string) => Promise<Answer>;
}) {
  const [text, setText] = useState("");
  const [state, setState] = useState<State>({ is: "idle" });
  const run = async (value: string): Promise<void> => {
    setText(value);
    setState({ is: "busy" });
    try {
      setState({ is: "done", ...(await ask(value)) });
    } catch (e) {
      const why = e instanceof Error && e.name === "Error" ? e.message : "Stellar did not answer. Please try again.";
      setState({ is: "failed", why });
    }
  };
  return (
    <form
      data-check={id}
      data-state={state.is}
      onSubmit={(e) => {
        e.preventDefault();
        void run(text);
      }}
    >
      <label className="field">
        {label}
        <input value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} autoComplete="off" />
      </label>
      <div className="choices">
        <button className="main" disabled={state.is === "busy" || text.trim() === ""}>
          {state.is === "busy" ? "Reading Stellar" : button}
        </button>
        {examples.map((x) => (
          <button type="button" key={x.name} disabled={state.is === "busy"} onClick={() => void run(x.value)}>
            {x.name}
          </button>
        ))}
      </div>
      <div role="status">
        {state.is === "failed" && <p className="notice error">{state.why}</p>}
        {state.is === "done" && (
          <div className="notice fits">
            <p>
              <b>{state.title}</b>
            </p>
            <ul>
              {state.lines.map((l) => (
                <li key={l.text} data-kind={l.kind}>
                  <b>{{ ok: "Works", do: "To do", know: "Know this" }[l.kind]}</b> {l.text}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </form>
  );
}
