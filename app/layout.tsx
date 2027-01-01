import type { Metadata, Viewport } from "next";
import { Inter_Tight } from "next/font/google";
import type { ReactNode } from "react";
import "../docs/design/tokens.css";
import "./globals.css";
import { Bar } from "./bar";

// Downloaded when the site is built and served from it, never from Google.
const text = Inter_Tight({ subsets: ["latin"], variable: "--inter" });

export const metadata: Metadata = {
  metadataBase: new URL("https://stub-puce.vercel.app"),
  title: "Stub: cash today, and a share of what your fund pays later",
  description: "Testnet demo. Sell locked fund shares for cash now and keep a stub.",
};
export const viewport: Viewport = { themeColor: "#f0f0f0" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={text.variable}>
      <body>
        <Bar />
        <main>
          <p className="pair">
            <span className="chip">
              Testnet <i />
            </span>
            <span className="label-chip">Test money only</span>
          </p>
          {children}
        </main>
        <footer>
          <a href="https://github.com/Non19614/stub">Code on GitHub</a>
          <a href="/check">Check every claim</a>
          <a href="https://youtu.be/FmBzVfFuVvg">Video, 90 seconds</a>
          <a href="https://github.com/Non19614/stub/tree/proof">What our robot found</a>
          <a href="https://github.com/Non19614/stub/blob/main/LIMITS.md">What it cannot do</a>
        </footer>
      </body>
    </html>
  );
}
