// Public servers refuse callers who ask too quickly. Waits and asks again, longer
// each time, and gives up only after several tries.

const sleep = (ms: number): Promise<void> => new Promise((f) => setTimeout(f, ms));

const statusOf = (e: unknown): number | undefined => {
  const x = e as { status?: number; response?: { status?: number } } | null;
  return x?.response?.status ?? x?.status;
};

/** A plain "no" (such as 404) will not change. Too many requests, a server fault or no answer may. */
export function worthAnotherTry(e: unknown): boolean {
  const s = statusOf(e);
  return !(s !== undefined && s >= 400 && s < 500 && s !== 408 && s !== 429);
}

export async function patiently<T>(ask: () => Promise<T>, tries = 8, firstWaitMs = 1500): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await ask();
    } catch (e) {
      if (i >= tries || !worthAnotherTry(e)) throw e;
      await sleep(Math.min(firstWaitMs * 2 ** (i - 1), 60_000));
    }
  }
}

/**
 * Another chain's bridge is sometimes slow. The server waits 40 seconds for it and then answers
 * 504, "not yet". Ask again, up to three times in all. Any other answer is final. Asking twice is
 * safe: the network delivers each message once.
 */
export async function untilConfirmed<T>(ask: () => Promise<T>, tries = 3): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await ask();
    } catch (e) {
      if (i >= tries || statusOf(e) !== 504) throw e;
    }
  }
}
