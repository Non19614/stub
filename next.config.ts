// The live site needs nothing here. A copy without a key of its own (`npm run demo`) has no test
// issuer, so it asks the live site's server for the steps that only an issuer can do.
import type { NextConfig } from "next";

const LIVE = "https://stub-puce.vercel.app";
const borrows = !process.env.VERCEL && (!process.env.ISSUER_SECRET || process.env.STUB_BORROW === "1");

const config: NextConfig = {
  rewrites: async () => ({
    beforeFiles: borrows ? [{ source: "/api/:path*", destination: `${LIVE}/api/:path*` }] : [],
    afterFiles: [],
    fallback: [],
  }),
};
export default config;
