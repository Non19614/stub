import type { Metadata } from "next";
import { Fund } from "./fund";

export const metadata: Metadata = {
  title: "Leave this fund early, with Stub",
  description: "Testnet demo. A pool pays at once for shares of this fund, and you keep a stub.",
};

export default async function Page({ params }: { params: Promise<{ pool: string }> }) {
  return <Fund pool={(await params).pool} />;
}
