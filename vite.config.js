import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import dsTokensPlugin from "./tools/ds-tokens-plugin.js";

// Classic (non-module) <script src> tags are not bundled by Vite, so copy them to dist as-is.
const CLASSIC_SCRIPTS = [
  "shared/account.js",
  "shared/icons.js",
  "shared/avatar-colors.js",
  "shared/clock-panel.js",
  "shared/top-clock.js",
  "shared/date-picker.js",
  "shared/range-picker.js",
  "shared/xlsx.js",
  "shared/dropdown.js",
  "shared/num-field.js",
  "shared/menu-search.js",
  "shared/time-off-store.js",
  "shared/topbar.js",
  "shared/nav-pill.js",
  "shared/spa-router.js",
  "dashboard/dashboard.js",
  "timeoff/timeoff.js",
  "overtime/overtime.js",
  "timesheets/timesheets.js",
  "live/live.js",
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
  },
});

export default defineConfig({
  plugins: [react(), copyClassicScripts(), dsTokensPlugin({ file: "shared/tokens.css" })],
  server: { open: "/dashboard/" },
  optimizeDeps: { exclude: ["maplibre-gl"] }, // keep its worker import resolvable
  build: {
    rollupOptions: {
      input: {
        dashboard: resolve(import.meta.dirname, "dashboard/index.html"),
        timesheets: resolve(import.meta.dirname, "timesheets/index.html"),
        timeoff: resolve(import.meta.dirname, "timeoff/index.html"),
        overtime: resolve(import.meta.dirname, "overtime/index.html"),
        live: resolve(import.meta.dirname, "live/index.html"),
        system: resolve(import.meta.dirname, "system/index.html"),
      },
    },
  },
});
