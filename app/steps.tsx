"use client";

// Progress of the current press, and the folded list of every transaction.

import { useCallback, useEffect, useRef, useState } from "react";
import { STUB_ERRORS } from "../lib/calls";
import { codesIn, txLink } from "../lib/stellar";
import { onPress } from "./wallet";

export interface Plan {
  key: string;
  /** Before, during and after, in plain words. */
  todo: string;
  doing: string;
  done: string;
}
export interface Step extends Plan {
  state: "todo" | "doing" | "done" | "failed";
  hash: string;
  ms: number;
}

/** Long messages are raw network output, which helps nobody. */
const plain = (e: unknown): string => {
  // What every browser's fetch throws when there is no answer, in its own words.
  if (e instanceof TypeError) return "Could not reach the network. Nothing was lost.";
  const text = e instanceof Error ? e.message : "";
  // Already in plain words, or in the visitor's own wallet's.
  if (e instanceof Error && e.name === "Told") return text;
  // The contract's own refusal, by its number.
  const why = codesIn(text).map((n) => STUB_ERRORS[n]).find(Boolean);
  if (why) return `The contract refused: ${why}. Nothing was lost.`;
  return text && text.length < 120 ? text : "That step did not go through. Nothing was lost.";
};

export function useSteps() {
  const [now, setNow] = useState<Step[]>([]);
  const [past, setPast] = useState<Step[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const again = useRef<() => void>(() => {});

  const plan = useCallback((list: Plan[]) => {
    setNow(list.map((p) => ({ ...p, state: "todo", hash: "", ms: 0 })));
  }, []);
  const run = useCallback(async (p: Plan, act: () => Promise<string>) => {
    const mark = (s: Partial<Step>) =>
      setNow((all) => all.map((x) => (x.key === p.key ? { ...x, ...s } : x)));
    setBusy(p.doing);
    mark({ state: "doing" });
    const from = performance.now();
    const hash = await act();
    const done = { state: "done" as const, hash, ms: Math.round(performance.now() - from) };
    mark(done);
    // A repeated press may pass a step that is already listed.
    setPast((all) => (all.some((s) => s.hash === hash) ? all : [...all, { ...p, ...done }]));
  }, []);
  /** Run a press. If it fails, "Try again" repeats it; finished parts are skipped. */
  const press = useCallback(async (work: () => Promise<void>): Promise<void> => {
    setError("");
    setBusy("Starting");
    again.current = () => void press(work);
    try {
      await work();
      setNow([]);
    } catch (e) {
      setError(plain(e));
      setNow((all) => all.map((s) => (s.state === "doing" ? { ...s, state: "failed" } : s)));
    } finally {
      setBusy("");
    }
  }, []);
  const clear = useCallback(() => {
    setNow([]);
    setPast([]);
    setError("");
  }, []);
  return { now, past, busy, error, setBusy, setError, plan, run, press, clear, again };
}
export type Steps = ReturnType<typeof useSteps>;

/** Phones show the fingerprint prompt only just after a press, so ask for one. */
function Confirm() {
  const [go, setGo] = useState<(() => void) | null>(null);
  useEffect(() => {
    onPress((next) => setGo(() => next));
    return () => onPress(null);
  }, []);
  if (!go) return null;
  return (
    <div className="notice" role="alert">
      <p>Your turn: this step needs you.</p>
      <button
        className="main"
        data-confirm
        onClick={() => {
          setGo(null);
          go();
        }}
      >
        Confirm with your fingerprint or face
      </button>
    </div>
  );
}

/** How far along, and for how long. It counts, so a slow step never looks stuck. */
function HowFar({ now, failed }: { now: Step[]; failed: boolean }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (failed) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1_000);
    return () => clearInterval(t);
  }, [failed]);
  const done = now.filter((s) => s.state === "done").length;
  const at = Math.min(done + 1, now.length);
  // Half a step for the one that is running.
  const far = done === now.length ? 100 : ((done + (failed ? 0 : 0.5)) / now.length) * 100;
  return (
    <div className="wait">
      <p className="far">
        <span>{failed ? "Stopped" : `Step ${at} of ${now.length}`}</span>
        <span>
          {seconds} second{seconds === 1 ? "" : "s"}
        </span>
      </p>
      <div className="track" aria-hidden="true">
        <i style={{ width: `${far}%` }} />
      </div>
    </div>
  );
}

export function Progress({ steps }: { steps: Steps }) {
  return (
    <>
      <Confirm />
      {steps.now.length > 0 && <HowFar now={steps.now} failed={steps.error !== ""} />}
      {steps.now.length > 0 && (
        <ol className="progress" aria-live="polite">
          {steps.now.map((s) => (
            <li key={s.key} data-state={s.state}>
              <span className="dot" aria-hidden="true" />
              {s.state === "failed" ? `${s.todo}: failed` : s[s.state]}
            </li>
          ))}
        </ol>
      )}
      {steps.error && (
        <div className="notice error" role="alert">
          <p>{steps.error}</p>
          <button onClick={() => steps.again.current()}>Try again</button>
        </div>
      )}
    </>
  );
}

export function Transactions({ steps }: { steps: Steps }) {
  const sent = steps.past.filter((s) => s.hash);
  if (sent.length === 0) return null;
  return (
    <details className="fold">
      <summary>
        <span className="num">{sent.length}</span>{" "}
        {sent.length === 1 ? "testnet transaction" : "testnet transactions"}
      </summary>
      <ol>
        {steps.past.map((s, i) => (
          <li key={i} data-step={s.done} data-ms={s.ms}>
            <span>{s.done}</span>
            {s.hash && (
              <a href={txLink(s.hash)} target="_blank" rel="noreferrer">
                View<span className="hidden"> transaction: {s.done}</span>
              </a>
            )}
          </li>
        ))}
      </ol>
    </details>
  );
}
