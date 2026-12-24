import type { Metadata } from "next";
import { Attacks } from "./attacks-view";

export const metadata: Metadata = { title: "Try to break Stub" };

export default function Page() {
  return (
    <>
      <h1>
        Try to take money
        <br />
        that is not yours.
      </h1>
      <p className="lead">Your test wallet signs each attack. The testnet answers.</p>
      <Attacks />
    </>
  );
}
