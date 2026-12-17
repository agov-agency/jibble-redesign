import { copyFileSync, cpSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import dsTokensPlugin from "./tools/ds-tokens-plugin.js";

// Classic (non-module) <script src> tags are not bundled by Vite, so copy them to dist as-is.
// The list is read from the page entries below, so a new <script src> is never missed.
const PAGES = ["dashboard", "timesheets", "timeoff", "overtime", "live", "ai", "system"];
const CLASSIC_SCRIPTS = [
  ...new Set(
    PAGES.flatMap((page) => {
      const html = readFileSync(resolve(import.meta.dirname, page, "index.html"), "utf8");
      return [...html.matchAll(/<script\b([^>]*)>/g)]
        .map(([, attrs]) => attrs)
        .filter((attrs) => !/type\s*=\s*["']module["']/.test(attrs))
        .map((attrs) => attrs.match(/src\s*=\s*["']([^"']+)["']/)?.[1])
        .filter((src) => src && !/^(https?:)?\/\//.test(src))
        .map((src) => relative(import.meta.dirname, resolve(import.meta.dirname, page, src)));
    }),
  ),
];
const copyClassicScripts = () => {
  let outDir = resolve(import.meta.dirname, "dist");
  return {
  name: "copy-classic-scripts",
  apply: "build",
  configResolved(config) { outDir = resolve(config.root, config.build.outDir); },
  closeBundle() {
    for (const file of CLASSIC_SCRIPTS) {
      const to = resolve(outDir, file);
      mkdirSync(dirname(to), { recursive: true });
      copyFileSync(resolve(import.meta.dirname, file), to);
    }
    // Avatars are only referenced from JS template strings, so Vite never sees them.
    cpSync(resolve(import.meta.dirname, "shared/assets/avatars"), resolve(outDir, "shared/assets/avatars"), { recursive: true });
    cpSync(resolve(import.meta.dirname, "shared/assets/selfies"), resolve(outDir, "shared/assets/selfies"), { recursive: true });
    // Same for the timesheet screenshots and their placeholders (timesheets.js builds their paths).
    cpSync(resolve(import.meta.dirname, "timesheets/assets"), resolve(outDir, "timesheets/assets"), { recursive: true });
  },
  };
};

// Vite links a page's own CSS chunk before the shared chunk it splits out (tokens, layout, shell, components),
// so in the build shared rules won the cascade over page rules of equal specificity (e.g. `.l-stack > *`
// zeroed `.clock__period`'s margin). Move the page's stylesheet after the others, as in the source HTML.
const pageCssLast = () => ({
  name: "page-css-last",
  apply: "build",
  transformIndexHtml: {
    order: "post",
    handler(html, ctx) {
      const page = ctx.path.split("/").filter(Boolean)[0];
      const own = html.match(new RegExp(`[ \\t]*<link rel="stylesheet"[^>]*href="[^"]*/assets/${page}-[\\w-]+\\.css"[^>]*>\\n?`));
      if (!own) return html;
      const rest = html.replace(own[0], "");
      const last = [...rest.matchAll(/<link rel="stylesheet"[^>]*>/g)].at(-1);
      if (!last) return html;
      const at = last.index + last[0].length;
      return `${rest.slice(0, at)}\n  ${own[0].trim()}${rest.slice(at)}`;
    },
  },
});

export default defineConfig({
  plugins: [react(), copyClassicScripts(), pageCssLast(), dsTokensPlugin({ file: "shared/tokens.css" })],
  server: { open: "/dashboard/" },
  optimizeDeps: { exclude: ["maplibre-gl"] }, // keep its worker import resolvable
  build: {
    rollupOptions: {
      input: Object.fromEntries(
        PAGES.map((page) => [page, resolve(import.meta.dirname, page, "index.html")]),
      ),
    },
  },
});
