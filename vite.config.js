import { copyFileSync, cpSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import dsTokensPlugin from "./tools/ds-tokens-plugin.js";

// Classic (non-module) <script src> tags are not bundled by Vite, so copy them to dist as-is.
// The list is read from the page entries below, so a new <script src> is never missed.
const PAGES = ["dashboard", "timesheets", "timeoff", "overtime", "live", "system"];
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
const copyClassicScripts = () => ({
  name: "copy-classic-scripts",
  apply: "build",
  closeBundle() {
    for (const file of CLASSIC_SCRIPTS) {
      const to = resolve(import.meta.dirname, "dist", file);
      mkdirSync(dirname(to), { recursive: true });
      copyFileSync(resolve(import.meta.dirname, file), to);
    }
    // Avatars are only referenced from JS template strings, so Vite never sees them.
    cpSync(resolve(import.meta.dirname, "shared/assets/avatars"), resolve(import.meta.dirname, "dist/shared/assets/avatars"), { recursive: true });
  },
});

export default defineConfig({
  plugins: [react(), copyClassicScripts(), dsTokensPlugin({ file: "shared/tokens.css" })],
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
