import type { Metadata, Viewport } from "next";
import { Archivo, Spline_Sans_Mono } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import "../docs/design/tokens.css";
import "./globals.css";

// Downloaded when the site is built and served from it, never from Google.
const text = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--archivo" });
const number = Spline_Sans_Mono({ subsets: ["latin"], variable: "--spline" });

export const metadata: Metadata = {
  title: "Stub: cash today, and a share of what your fund pays later",
  description: "Testnet demo. Sell locked fund shares for cash now and keep a stub.",
};
export const viewport: Viewport = { themeColor: "#eef2f6" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${text.variable} ${number.variable}`}>
      <body>
        <header>
          <Link href="/" className="brand">
            Stub
          </Link>
          <nav aria-label="Main">
            <Link href="/">Sell</Link>
            <Link href="/buy">Buy</Link>
            <Link href="/market">Market</Link>
            <Link href="/issuers">Issuers</Link>
            <Link href="/stuck">Who is stuck</Link>
            <Link href="/real-case">Real case</Link>
            <Link href="/break">Try to break it</Link>
          </nav>
          <span className="label">Testnet demo. Test money only.</span>
        </header>
        <main>{children}</main>
        <footer>
          <a href="https://github.com/Non19614/stub">Code on GitHub</a>
          <a href="https://youtu.be/hiXH46z_Abc">Video, 57 seconds</a>
          <a href="https://github.com/Non19614/stub/tree/proof">What our robot found</a>
          <a href="https://github.com/Non19614/stub/blob/main/LIMITS.md">What it cannot do</a>
        </footer>
      </body>
    </html>
  );
}
