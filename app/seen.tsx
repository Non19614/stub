"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** A section that plays its small story once, when it comes into view. Without JavaScript it is simply there. */
export function Seen({ id, className, children }: { id?: string; className: string; children: ReactNode }) {
  const box = useRef<HTMLElement>(null);
  const [play, setPlay] = useState<"wait" | "go" | undefined>();
  useEffect(() => {
    const el = box.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < innerHeight * 0.6) return; // seen already: do not hide it again
    setPlay("wait");
    const look = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        setPlay("go");
        look.disconnect();
      },
      { rootMargin: "0px 0px -28% 0px" },
    );
    look.observe(el);
    return () => look.disconnect();
  }, []);
  return (
    <section id={id} className={className} ref={box} data-play={play}>
      {children}
    </section>
  );
}

/** A number that counts up when its section plays. Readers and searches get the real one. */
export function Count({ to, digits = 2, sign = "" }: { to: number; digits?: number; sign?: string }) {
  const box = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(to);
  useEffect(() => {
    const section = box.current?.closest("section");
    if (!section) return;
    let frame = 0;
    const watch = new MutationObserver(() => {
      if (section.dataset.play !== "go") return;
      watch.disconnect();
      const from = performance.now() + 250;
      const tick = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - from) / 1_100));
        setN(to * (1 - (1 - t) ** 3));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    watch.observe(section, { attributes: true, attributeFilter: ["data-play"] });
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to]);
  return (
    <span ref={box}>
      <span aria-hidden="true">
        {sign}
        {n.toFixed(digits)}
      </span>
      <span className="hidden">
        {sign}
        {to.toFixed(digits)}
      </span>
    </span>
  );
}
