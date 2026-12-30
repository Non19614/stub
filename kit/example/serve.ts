// npm run example: puts the example app on http://localhost:4000. It also passes the test
// issuer's steps on to our live site, because a browser may not ask another site by itself.

import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { build } from "esbuild";

const LIVE = "https://stub-puce.vercel.app";
const PORT = 4000;

const made = await build({ entryPoints: ["kit/example/app.ts"], bundle: true, format: "esm", write: false, define: { global: "globalThis" } });
const script = made.outputFiles[0]!.text;

createServer((req, res) => {
  const answer = async (): Promise<void> => {
    if (req.url === "/app.js") return void res.setHeader("content-type", "text/javascript").end(script);
    if (req.method === "POST" && req.url === "/api/demo") {
      const body: Buffer[] = [];
      for await (const c of req) body.push(c as Buffer);
      const r = await fetch(`${LIVE}/api/demo`, { method: "POST", headers: { "content-type": "application/json" }, body: Buffer.concat(body) });
      return void res.writeHead(r.status, { "content-type": "application/json" }).end(await r.text());
    }
    if (req.url !== "/") return void res.writeHead(404).end();
    res.setHeader("content-type", "text/html").end(readFileSync("kit/example/index.html"));
  };
  answer().catch(() => res.writeHead(502, { "content-type": "application/json" }).end('{"error":"the live site did not answer"}'));
}).listen(PORT, "127.0.0.1", () => console.log(`Open http://localhost:${PORT}  (Ctrl+C stops it)`));
