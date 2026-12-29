"use client";

// Tells the seller about a new bid while they do something else: in the tab's title, and
// as a message from the browser if they ask for it. Nothing leaves this device.

import { useEffect, useRef, useState } from "react";

const can = (): boolean => typeof Notification !== "undefined" && Notification.permission !== "denied";

/** `best` is the best bid in words, or "" if there is none. */
export function News({ id, best }: { id: number; best: string }) {
  const [asked, setAsked] = useState<"no" | "yes" | "cannot">("cannot");
  const last = useRef<string | null>(null);

  useEffect(() => {
    if (can()) setAsked(Notification.permission === "granted" ? "yes" : "no");
  }, []);

  useEffect(() => {
    const before = document.title;
    if (best) document.title = `${best} bid on sale ${id}`;
    const isNew = last.current !== null && best !== "" && best !== last.current;
    last.current = best;
    if (isNew && document.hidden && can() && Notification.permission === "granted") {
      try {
        new Notification(`New bid: ${best}`, { body: `On your sale ${id}.`, tag: `stub-${id}` });
      } catch {
        // Some phones only allow this from an installed app. The title has changed anyway.
      }
    }
    return () => {
      document.title = before;
    };
  }, [best, id]);

  if (asked === "cannot") return null;
  if (asked === "yes") return <p className="small">Keep this tab open. Your browser tells you when a bid arrives.</p>;
  const ask = () => void Notification.requestPermission().then((p) => setAsked(p === "granted" ? "yes" : "cannot"));
  return <button onClick={ask}>Tell me when a bid arrives</button>;
}
