"use client";

import { useEffect, useState } from "react";
import type { Market } from "../lib/house";

/** Our test seller's address, once our server has said it. Asking also keeps its sales open. */
export function useHouse(onOpened?: () => void): string {
  const [seller, setSeller] = useState("");
  useEffect(() => {
    let gone = false;
    const ask = async (again: number): Promise<void> => {
      const r = await fetch("/api/market").catch(() => null);
      if (gone || !r?.ok) return;
      const m = (await r.json()) as Market;
      setSeller(m.seller);
      if (m.opened) onOpened?.();
      if (m.more && again > 0) await ask(again - 1);
    };
    void ask(2);
    return () => {
      gone = true;
    };
  }, [onOpened]);
  return seller;
}
