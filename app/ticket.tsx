import type { ReactNode } from "react";
import { CASH_CODE } from "../lib/demo";

export function Amount({ value, plus = false, unit = CASH_CODE }: { value: string; plus?: boolean; unit?: string }) {
  return (
    <p className="amount">
      <span className="num">
        {plus && "+"}
        {value}
      </span>{" "}
      <span className="unit">{unit}</span>
    </p>
  );
}

/**
 * The ticket. Left of the tear line is cash now, right of it is the stub.
 * `torn` pulls them apart after the sale; `stub` says what the stub is worth.
 */
export function Ticket(p: {
  cashLabel: string;
  cash: string;
  cashMore?: ReactNode;
  stubLabel: string;
  stubValue: string;
  stubMore?: ReactNode;
  stub: "maybe" | "paid" | "nothing";
  torn?: boolean;
  unit?: string;
}) {
  return (
    <section className="ticket" data-torn={p.torn ?? false} data-stub={p.stub} aria-label="Your ticket">
      <div className="half cash">
        <p className="what">{p.cashLabel}</p>
        <Amount value={p.cash} unit={p.unit} />
        {p.cashMore}
      </div>
      <div className="half stub">
        <p className="what">{p.stubLabel}</p>
        <Amount value={p.stubValue} plus={p.stub !== "nothing"} unit={p.unit} />
        {p.stubMore}
      </div>
    </section>
  );
}
