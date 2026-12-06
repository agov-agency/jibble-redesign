// Dev-only Vite plugin: lets the /system/ token editor write values back to shared/tokens.css.
// POST /__ds/tokens  { "changes": { "--primary": "#FC6300", ... } }
// Only existing tokens in the first :root block are changed; comments and layout of the file stay as they are.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const NAME = /^--[a-z0-9-]+$/i;
const BAD_VALUE = /[;{}<>]|\/\*|\*\//;

export default function dsTokensPlugin({ file }) {
  return {
    name: "ds-tokens-writer",
    apply: "serve",
    configureServer(server) {
      const path = resolve(server.config.root, file);
      server.middlewares.use("/__ds/tokens", (req, res) => {
        const send = (code, body) => { res.statusCode = code; res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(body)); };
        if (req.method === "GET") return send(200, { ok: true, file });
        if (req.method !== "POST") return send(405, { error: "Use POST" });
        let raw = "";
        req.on("data", (c) => { raw += c; if (raw.length > 100_000) req.destroy(); });
        req.on("end", () => {
          let changes;
          try { ({ changes } = JSON.parse(raw)); } catch { return send(400, { error: "Body must be JSON" }); }
          if (!changes || typeof changes !== "object") return send(400, { error: "Missing changes" });

          const css = readFileSync(path, "utf8");
          const start = css.indexOf(":root");
          const open = css.indexOf("{", start);
          const close = css.indexOf("}", open);
          if (start < 0 || open < 0 || close < 0) return send(500, { error: ":root block not found" });
          let block = css.slice(open, close);

          const applied = [], rejected = [];
          for (const [name, value] of Object.entries(changes)) {
            const v = String(value).trim();
            if (!NAME.test(name) || !v || v.length > 300 || BAD_VALUE.test(v)) { rejected.push(name); continue; }
            const re = new RegExp(`(^|[\\s;{])(${name.replace(/[-]/g, "\\-")})(\\s*:\\s*)([^;]+)(;)`);
            if (!re.test(block)) { rejected.push(name); continue; }
            block = block.replace(re, (_m, pre, n, colon, _old, semi) => `${pre}${n}${colon}${v}${semi}`);
            applied.push(name);
          }
          if (applied.length) writeFileSync(path, css.slice(0, open) + block + css.slice(close));
          send(200, { applied, rejected });
        });
      });
    },
  };
}
