"use client";

import Link from "next/link";
import "./bar.css";
import { useEffect, useRef } from "react";
import { HAS_POOL } from "../lib/pool";

const MAIN = [
  ...(HAS_POOL ? ([["/lend", "Lend"]] as const) : []),
  ["/issuers", "Issuers"],
] as const;
const PROOF = [
  ["/check", "Check every claim"],
  ["/ten-funds", "Is 70% a fair price?"],
  ["/stuck", "Who is stuck on Stellar"],
  ["/real-case", "A real fund, replayed"],
  ["/break", "Try to break it"],
] as const;
/** The other ways to use Stub. */
const MORE = [
  ["/market", "Market: take the best bid"],
  ["/buy", "Buy, also from Arc"],
  ["/sell", "Sell to two test buyers"],
] as const;

/** The floating menu. On a phone, everything but the button folds into "Menu". */
export function Bar() {
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const lists = () => nav.current?.querySelectorAll("details") ?? [];
    const close = (e: Event) => {
      for (const d of lists()) if (d.open && !(e.target instanceof Node && d.contains(e.target))) d.open = false;
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") for (const d of lists()) d.open = false;
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", key);
    };
  }, []);
  return (
    <header className="bar">
      <Link href="/" className="mark">
        <svg viewBox="0 0 44 44" width="44" height="44" aria-hidden="true">
          <circle cx="22" cy="22" r="22" fill="#141414" />
          <path d="M12 15h13v3a1.6 1.6 0 0 0 0 3.2v1.6a1.6 1.6 0 0 0 0 3.2v3H12z" fill="#fff" />
          <path d="M27 15h5v14h-5v-3a1.6 1.6 0 0 1 0-3.2v-1.6a1.6 1.6 0 0 1 0-3.2z" fill="#4d94ff" transform="rotate(9 29 22)" />
        </svg>
        Stub
      </Link>
      <nav aria-label="Main" ref={nav}>
        {MAIN.map(([href, name]) => (
          <Link key={href} href={href} className="wide-only">
            {name}
          </Link>
        ))}
        <details className="wide-only">
          <summary>Proof</summary>
          <div>
            {PROOF.map(([href, name]) => (
              <Link key={href} href={href}>
                {name}
              </Link>
            ))}
          </div>
        </details>
        <details>
          <summary>
            <span className="wide-only">More</span>
            <span className="phone-only">Menu</span>
          </summary>
          <div>
            {MAIN.map(([href, name]) => (
              <Link key={href} href={href} className="phone-only">
                {name}
              </Link>
            ))}
            {MORE.map(([href, name]) => (
              <Link key={href} href={href}>
                {name}
              </Link>
            ))}
            {PROOF.map(([href, name]) => (
              <Link key={href} href={href} className="phone-only">
                {name}
              </Link>
            ))}
          </div>
        </details>
      </nav>
      <Link href={HAS_POOL ? "/now" : "/sell"} className="pill dark small-pill">
        Sell
      </Link>
    </header>
  );
}
