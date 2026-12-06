// Token lint: keeps pages built from the design system. No dependencies.
//   npm run lint:tokens            errors fail (exit 1), warnings are listed
//   npm run lint:tokens -- --quiet only errors
// Error:   a raw value that has a token (e.g. `gap: 8px` → var(--space-2)), any numeric z-index or font-weight.
// Warning: a raw value with no token yet (off-scale size, one-off shadow, hex color). Each is a decision to make:
//          add a token, or move to the nearest step.
// Allowed: an error or warning on a line that carries `/* ds-allow: <reason> */` is skipped (geometry, optical
//          alignment, panel widths). The reason is required so the exception explains itself.
// Scripts (.js/.jsx) are checked too: inline style="…" strings, React style objects (fontSize: 12 → font-size: 12px),
// and quoted hex colors.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const SCAN = ["shared", "dashboard", "timesheets", "timeoff", "system"];
const SKIP = new Set(["shared/tokens.css"]);
const QUIET = process.argv.includes("--quiet");

// Raw value → token, per property family. Mirrors shared/tokens.css.
const MAP = {
  "font-size": { "12px": "--text-xs", "14px": "--text-sm", "16px": "--text-md", "20px": "--text-lg", "24px": "--text-xl", "28px": "--text-2xl", "48px": "--text-3xl" },
  space: { "2px": "--space-0-5", "4px": "--space-1", "6px": "--space-1-5", "8px": "--space-2", "10px": "--space-2-5", "12px": "--space-3", "14px": "--space-3-5", "16px": "--space-4", "20px": "--space-5", "24px": "--space-6", "32px": "--space-8", "40px": "--space-10", "48px": "--space-12", "56px": "--space-14" },
  radius: { "2px": "--radius-xs", "4px": "--radius", "6px": "--radius-md", "8px": "--radius-lg", "12px": "--radius-card", "50%": "--radius-round", "999px": "--radius-pill" },
  duration: { ".1s": "--dur-instant", "100ms": "--dur-instant", ".15s": "--dur-fast", "150ms": "--dur-fast", ".18s": "--dur-base", "180ms": "--dur-base", ".24s": "--dur-slow", "240ms": "--dur-slow", ".5s": "--dur-chart", "500ms": "--dur-chart" },
  easing: { "cubic-bezier(.16, 1, .3, 1)": "--ease-emphasized", "cubic-bezier(.2, .8, .2, 1)": "--ease-out" },
};
const MIX_OK = /^#(000|fff|000000|ffffff)$/i; // mixing constants in color-mix()

const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(css|jsx?)$/.test(p)) files.push(p);
  }
};
SCAN.forEach((d) => walk(join(ROOT, d)));

const errors = [], warnings = [];
let lineAllowed = false, allowed = 0;
const report = (list, file, line, msg) => {
  if (lineAllowed) { allowed++; return; } // the line states why it is an exception
  list.push(`${file}:${line}  ${msg}`);
};

for (const abs of files) {
  const file = relative(ROOT, abs);
  if (SKIP.has(file)) continue;
  const lines = readFileSync(abs, "utf8").split("\n");
  const isScript = !abs.endsWith(".css");
  let inKeyframes = 0;
  lines.forEach((text, i) => {
    const ln = i + 1;
    if (/@keyframes/.test(text)) inKeyframes = 1;
    lineAllowed = /\/\*\s*ds-allow:\s*\S/.test(text);
    let code = text.replace(/\/\*.*?\*\//g, "").replace(/url\([^)]*\)/g, "url()");
    if (isScript) {
      if (/^\s*\/\//.test(code)) return;
      for (const h of code.matchAll(/["'`](#[0-9a-f]{3,8})["'`]/gi)) report(warnings, file, ln, `${h[1]} (raw color in script; use a color token)`);
      // Only style text is checked: style="…" attributes and React style keys. Other object keys (geometry, margins of charts) are free.
      const parts = [...code.matchAll(/style="([^"]*)"/g)].map(m => m[1]);
      for (const m of code.matchAll(/\b(fontSize|fontWeight|zIndex|borderRadius|boxShadow|gap|transition|animation)\s*:\s*("[^"]*"|'[^']*'|[\d.]+)/g)) {
        const prop = m[1].replace(/[A-Z]/g, c => "-" + c.toLowerCase());
        let val = m[2].replace(/^["']|["']$/g, "");
        if (/^[\d.]+$/.test(val) && /^(font-size|border-radius|gap)$/.test(prop)) val += "px";
        parts.push(`${prop}: ${val}`);
      }
      code = parts.join("; ");
    }
    for (const m of code.matchAll(/(?<![\w-])([a-z-]+)\s*:\s*([^;{}]+)/g)) {
      const prop = m[1];
      const value = m[2].replace(/(calc|min|max|clamp)\((?:[^()]|\([^()]*\))*\)/g, "$1()"); // arithmetic inside calc() is not a token use
      if (prop.startsWith("--")) continue;
      const each = (re, table, label) => {
        for (const t of value.matchAll(re)) {
          const raw = t[1];
          if (table[raw]) report(errors, file, ln, `${prop}: ${raw} → var(${table[raw]})`);
          else if (!/^(0|0px|-.*)$/.test(raw) && !inKeyframes) report(warnings, file, ln, `${prop}: ${raw} (no ${label} token)`);
        }
      };
      if (prop === "font-size") each(/(?<![\w.(-])([\d.]+px)(?![\w])/g, MAP["font-size"], "type");
      if (prop === "font-weight" && /^\s*\d+\s*$/.test(value)) {
        const w = { 300: "--weight-light", 400: "--weight-regular", 500: "--weight-medium" }[value.trim()];
        report(w ? errors : warnings, file, ln, w ? `font-weight: ${value.trim()} → var(${w})` : `font-weight: ${value.trim()} (no weight token)`);
      }
      if (prop === "z-index" && /^\s*[1-9]\d*\s*$/.test(value)) report(errors, file, ln, `z-index: ${value.trim()} → var(--z-*)`);
      if (/^(gap|row-gap|column-gap|padding.*|margin.*)$/.test(prop)) each(/(?<![\w.(-])(-?[\d.]+px)(?![\w])/g, MAP.space, "space");
      if (/radius$/.test(prop)) each(/(?<![\w.(-])([\d.]+(?:px|%))(?![\w])/g, MAP.radius, "radius");
      if (/^(transition|animation)/.test(prop)) {
        // Only the first time in each comma-separated item is a duration; a second one is a delay, which is free.
        const items = value.split(/,(?![^(]*\))/);
        for (const item of items) {
          const t = item.match(/(?<![\w.(-])(\d*\.\d+s|\d+ms)(?![\w])/);
          if (!t || /var\(--dur-/.test(item.slice(0, t.index))) continue; // duration already a token → this number is the delay
          const raw = t[1];
          if (MAP.duration[raw]) report(errors, file, ln, `${prop}: ${raw} → var(${MAP.duration[raw]})`);
          else if (!inKeyframes) report(warnings, file, ln, `${prop}: ${raw} (no duration token)`);
        }
        for (const [raw, tok] of Object.entries(MAP.easing)) if (value.includes(raw)) report(errors, file, ln, `${prop}: ${raw} → var(${tok})`);
      }
      for (const h of (isScript ? [] : value.matchAll(/#[0-9a-f]{3,8}\b/gi))) {
        if (MIX_OK.test(h[0]) && /color-mix/.test(value)) continue;
        if (MIX_OK.test(h[0]) || !inKeyframes) report(warnings, file, ln, `${prop}: ${h[0]} (raw color; use or add a color token)`);
      }
    }
    if (inKeyframes && /^\}/.test(text)) inKeyframes = 0;
  });
}

const out = (title, list) => list.length && console.log(`\n${title} (${list.length})\n  ${list.join("\n  ")}`);
out("Errors: raw values that have a token", errors);
if (!QUIET) out("Warnings: raw values with no token yet", warnings);
console.log(`\n${files.length - SKIP.size} files · ${errors.length} errors · ${warnings.length} warnings · ${allowed} allowed (ds-allow)`);
process.exit(errors.length ? 1 : 0);
