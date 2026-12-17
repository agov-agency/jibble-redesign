// Design system docs app. Pages (left) · content · table of contents (right).
// Components render from the real shared/ CSS; tokens are read live from tokens.css.

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const icon = (id, size = 16) => `<svg class="i${size === 16 ? " i-16" : ""}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
};

/* ================= Tokens ================= */
const tokens = new Map();
for (const sheet of document.styleSheets) {
  if (!sheet.href || !sheet.href.includes("/shared/tokens.css")) continue;
  for (const rule of sheet.cssRules) {
    if (rule.selectorText !== ":root") continue;
    for (const name of rule.style) if (name.startsWith("--")) tokens.set(name, rule.style.getPropertyValue(name).trim());
  }
}
const resolved = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const groupOf = (n) => {
  if (/^--(text|leading|weight)-|^--font$|^--tracking$/.test(n)) return "type";
  if (n.startsWith("--space-")) return "space";
  if (n.startsWith("--radius")) return "radius";
  if (n.startsWith("--shadow") || n === "--focus-ring") return "shadow";
  if (n.startsWith("--z-")) return "z";
  if (n.startsWith("--dur-")) return "dur";
  if (n.startsWith("--ease-")) return "ease";
  if (["--sidebar-w", "--topbar-h", "--pad"].includes(n)) return "metric";
  return "color";
};
const T = {};
for (const [name, raw] of tokens) (T[groupOf(name)] ||= []).push({ name, raw });
const tokenLabel = (name, raw, tag = "button") => {
  raw = tokens.get(name) ?? raw;
  const res = resolved(name);
  const val = raw.startsWith("var(") && res && res !== raw ? `${raw} → ${res}` : raw;
  const attrs = tag === "button" ? ` type="button" data-copy="var(${name})" aria-label="Copy var(${name})"` : "";
  return `<${tag} class="ds-token"${attrs}><span class="ds-token__name">${esc(name)}</span><span class="ds-token__val">${esc(val)}</span></${tag}>`;
};

/* ================= Copy ================= */
const toast = $("#toast");
let toastTimer;
function copy(text) {
  navigator.clipboard?.writeText(text).catch(() => {});
  toast.textContent = `Copied ${text}`;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.hidden = true), 1400);
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-copy]");
  if (t) copy(t.dataset.copy);
});

/* ================= Component specs =================
   A spec renders either a matrix (cols = variants, rows = compositions) or free HTML.
   ctx = { size, state: { [key]: boolean } } comes from the section's header controls. */
const dis = (ctx) => (ctx.state.disabled ? " disabled" : "");

const REQ = [["--pending", "Pending"], ["--approved", "Approved"], ["--rejected", "Rejected"], ["--cancelled", "Cancelled"]];
const PERIOD = [["open", "Open"], ["progress", "In progress"], ["approved", "Approved"], ["reopened", "Reopened"]];
const SPECS = {
  button: {
    title: "Button",
    states: ["Disabled"],
    sizes: [["36", "btn--36"], ["40", ""], ["48", "btn--lg"]], size: "40",
    cols: [
      { cap: ".btn--ink", cls: "btn--ink", label: "Save" },
      { cap: ".btn--outlined", cls: "btn--outlined", label: "Cancel" },
      { cap: ".btn--positive", cls: "btn--positive", label: "Approve" },
      { cap: ".btn--green", cls: "btn--green", label: "Clock in" },
      { cap: ".btn--ghost", cls: "btn--ghost", label: "Clear filters" },
      { cap: ".btn--danger-text", cls: "btn--danger-text", label: "Delete" },
    ],
    rows: ["", "left", "right"],
    cell: (c, row, ctx) => `<button class="btn ${c.cls} ${ctx.cls}" type="button"${dis(ctx)}>${row === "left" ? icon("plus") : ""}${c.label}${row === "right" ? icon("chevron-down") : ""}</button>`,
    note: "One primary (<code>.btn--ink</code>) per area. 40px default, 36px in toolbars and drawer footers, 48px only for Clock in. <code>.btn--positive</code> keeps white text at AA; plain green does not.",
  },
  "round-button": {
    title: "Round button",
    states: ["Disabled"],
    sizes: [["36", "round-btn--36"], ["40", ""]], size: "40",
    cols: [
      { cap: "--go", cls: "round-btn--go", i: "play", a: "Clock in" },
      { cap: "--stop", cls: "round-btn--stop", i: "stop", a: "Clock out" },
      { cap: "--break", cls: "round-btn--break", i: "pause", a: "Break" },
      { cap: "--ghost", cls: "round-btn--ghost", i: "play", a: "Start" },
      { cap: "--outline", cls: "round-btn--outline", i: "chevron-left", a: "Previous" },
    ],
    rows: [""],
    cell: (c, _r, ctx) => `<button class="round-btn ${c.cls} ${ctx.cls}" type="button" aria-label="${c.a}"${dis(ctx)}>${icon(c.i, ctx.size === "36" ? 16 : 20)}</button>`,
    note: "Icon only, always with <code>aria-label</code>. Disabled: filled variants take the Disabled fill and Ink subtle icon; outlined ones a Surface 200 border and hover-key icon.",
  },
  "pulsing-button": {
    title: "Pulsing button",
    free: () => `<div class="ds-pulse-demo">
      <button class="round-btn round-btn--go is-pulsing" type="button" aria-label="Clock in">${icon("play", 20)}</button>
      <button class="btn btn--green btn--lg is-pulsing" type="button">${icon("play")} Clock in</button></div>`,
    note: "<code>.is-pulsing</code> on a green <code>.round-btn--go</code> or <code>.btn--green</code>: a Green Tint halo breathes 3–9px around the button (1.6s, alternate) and follows its shape. Clock in only, one per view area. Still under reduced motion.",
  },
  "icon-button": {
    title: "Icon button",
    states: ["Disabled"],
    cols: [{ cap: "close", i: "x" }, { cap: "search", i: "search" }, { cap: "calendar", i: "calendar" }],
    rows: [""],
    cell: (c, _r, ctx) => `<button class="icon-btn" type="button" aria-label="${c.cap}"${dis(ctx)}>${icon(c.i, 20)}</button>`,
    note: "28px quiet action, muted until hover.",
  },
  checkbox: {
    title: "Checkbox",
    cols: [
      { cap: "Unchecked" }, { cap: "Checked", on: true }, { cap: "Indeterminate", ind: true },
      { cap: "Disabled", d: true }, { cap: "Disabled checked", d: true, on: true },
    ],
    rows: ["label", "bare"],
    cell: (c, row) => row === "bare"
      ? `<label class="check check--bare"><input type="checkbox" aria-label="Select row"${c.on ? " checked" : ""}${c.d ? " disabled" : ""}${c.ind ? " data-ind" : ""}><span class="box">${icon("check")}</span></label>`
      : `<label class="check"><input type="checkbox"${c.on ? " checked" : ""}${c.d ? " disabled" : ""}${c.ind ? " data-ind" : ""}><span class="box">${icon("check")}</span>Include breaks</label>`,
    note: "<code>.check + .box</code>. Rows: with label, and <code>.check--bare</code> for table rows (label goes in <code>aria-label</code>).",
  },
  input: {
    title: "Input",
    states: ["Disabled"],
    cols: [
      { cap: "Empty", html: `<input type="text" placeholder="Add a note">` },
      { cap: "Filled", html: `<input type="text" value="Website redesign">` },
      { cap: "Invalid", html: `<input type="text" value="25:00" aria-invalid="true">`, hint: `<p class="fs__hint is-error">Enter a time under 24:00.</p>` },
      { cap: "Select", html: `<select><option>Vacation</option><option>Sick leave</option></select>` },
      { cap: "Textarea", html: `<textarea placeholder="Reason"></textarea>` },
    ],
    rows: [""],
    cell: (c, _r, ctx) => `<label class="field" style="width:100%"><span class="field__label">${c.cap}${c.cap === "Empty" ? ' <span class="field__aside">Optional</span>' : ""}</span>${c.html.replace(/^<(input|select|textarea)/, `<$1${dis(ctx)}`)}${c.hint || ""}</label>`,
    note: "<code>.field</code> wraps label, control and hint. Focus: Primary 100 border and orange caret, no ring. Error: <code>aria-invalid</code> + <code>.fs__hint.is-error</code>. Disabled: Disabled fill, Ink subtle text and label.",
  },
  search: {
    title: "Search",
    cols: [{ cap: ".field-search" }],
    rows: [""],
    cell: () => `<label class="field-search" style="width:100%">${icon("search")}<input type="search" placeholder="Search members" aria-label="Search members"></label>`,
  },
  "filter-button": {
    title: "Filter button",
    cols: [
      { cap: "Default", html: `<button class="filter__btn" type="button" aria-expanded="false">Weekly ${icon("chevron-down")}</button>` },
      { cap: "Open", html: `<button class="filter__btn" type="button" aria-expanded="true">Weekly ${icon("chevron-down")}</button>` },
      { cap: "Selected", html: `<button class="filter__btn is-active" type="button" aria-expanded="false">Statuses <span class="filter__count">2</span>${icon("chevron-down")}</button>` },
      { cap: "Add filter", html: `<button class="filter__btn filter__btn--add" type="button">${icon("plus")}Add filter</button>` },
    ],
    rows: [""],
    cell: (c) => c.html,
    note: "Toolbar filters. The menu behaviour comes from <code>shared/dropdown.js</code>.",
  },
  segmented: {
    title: "Segmented control",
    free: () => `<div class="l-stack" style="--gap: var(--space-4)"><div class="seg" role="radiogroup" aria-label="Range" data-demo="seg"><button class="seg__opt" role="radio" aria-checked="false">Day</button><button class="seg__opt" role="radio" aria-checked="true">Week</button><button class="seg__opt" role="radio" aria-checked="false">Month</button></div>
      <div class="seg seg--full" role="radiogroup" aria-label="Type" data-demo="seg" style="max-width: 360px"><button class="seg__opt" role="radio" aria-checked="true">Paid</button><button class="seg__opt" role="radio" aria-checked="false">Unpaid</button></div></div>`,
    note: "<code>.seg</code> switches a view inside a card or panel; <code>.seg--full</code> fills the width in forms.",
  },
  tabs: {
    title: "Tabs",
    free: () => `<div class="tabs" role="tablist" data-demo="tabs"><button class="tabs__tab" role="tab" aria-selected="true">Timesheets</button><button class="tabs__tab" role="tab" aria-selected="false">Approvals</button><button class="tabs__tab" role="tab" aria-selected="false">Settings</button></div>`,
    note: "Page-level views in the top bar.",
  },
  "link-button": {
    title: "Link button",
    cols: [{ cap: "Plain", a: false }, { cap: "With arrow", a: true }],
    rows: [""],
    cell: (c) => `<a class="link-btn" href="#">Go to timesheets${c.a ? " " + icon("arrow-right") : ""}</a>`,
  },
  pagination: {
    title: "Pagination",
    free: () => `<nav class="pager" aria-label="Pagination" style="padding-top:0"><div class="pager__pages"><button class="pg" disabled aria-label="Previous page">${icon("chevron-left")}</button><button class="pg" aria-current="page">1</button><button class="pg">2</button><button class="pg">3</button><span class="pg pg--gap">…</span><button class="pg">9</button><button class="pg" aria-label="Next page">${icon("chevron-right")}</button></div></nav>`,
  },
  avatar: {
    title: "Avatar",
    sizes: [["32", "avatar--32"], ["40", "avatar--40"], ["72", "avatar--72"]], size: "40",
    cols: ["AK", "MO", "JL", "SR", "TP", "DV", "OB", "NH"].map((t, i) => ({ cap: `data-c="${i}"`, t, c: i })),
    rows: [""],
    cell: (c, _r, ctx) => `<span class="avatar ${ctx.cls}" data-c="${c.c}">${c.t}</span>`,
    note: "Color comes from <code>shared/avatar-colors.js</code>, one of eight activity hues.",
  },
  tag: {
    title: "Tag",
    cols: [
      { cap: "--ongoing", t: "Working" }, { cap: "--break", t: "On break" }, { cap: "--deleted", t: "Deleted" },
      { cap: "--rest", t: "Rest day" }, { cap: "--vacation", t: "Vacation" },
    ],
    rows: ["live", "request", "period"],
    cell: (c, row, _ctx, i) => row === "live" ? `<span class="tag tag${c.cap}">${c.t}</span>`
      : row === "request" ? (REQ[i] ? `<span class="tag tag${REQ[i][0]}">${REQ[i][1]}</span>` : "")
      : (PERIOD[i] ? `<span class="tag tag--st-${PERIOD[i][0]}">${PERIOD[i][1]}</span>` : ""),
    note: "Row 1: time-tracking states (a dot means live). Row 2: request statuses <code>--pending</code>, <code>--approved</code>, <code>--rejected</code>, <code>--cancelled</code>. Row 3: timesheet period approval statuses <code>.tag--st-open</code>, <code>--st-progress</code>, <code>--st-approved</code>, <code>--st-reopened</code>. All in <code>shell.css</code>, so every page has them.",
  },
  chip: {
    title: "Chip",
    cols: [
      { cap: "--ap-blue", t: "Design" }, { cap: "--ap-violet", t: "Research" }, { cap: "--ap-green", t: "Support" },
      { cap: "--ap-orange", t: "Sales" }, { cap: ".chip--project", t: "Website", p: true },
    ],
    rows: [""],
    cell: (c) => c.p ? `<span class="chip chip--project"><span>${c.t}</span></span>` : `<span class="chip chip--activity" style="--chip: var(${c.cap})"><span>${c.t}</span></span>`,
    note: "Activities take <code>--chip: var(--ap-*)</code>; projects are grey.",
  },
  "count-pill": {
    title: "Count pill",
    free: () => `<div class="l-cluster" style="--gap: var(--space-4)"><span class="count-pill count-pill--warn">2</span><span class="count-pill">3</span><span class="count-pill">12</span><span class="count-pill">128</span><span class="filter__count">2</span></div>`,
    note: "<code>.count-pill</code> beside titles, <code>--warn</code> when something needs action; <code>.filter__count</code> inside filter buttons.",
  },
  icons: {
    title: "Icons",
    free: () => `<div class="ds-icons">${$$("#ds-icons symbol").map((s) => `<button class="ds-icon" type="button" data-copy='&lt;svg class="i"&gt;&lt;use href="#${s.id}"/&gt;&lt;/svg&gt;'>${icon(s.id.slice(2), 20)}<code>${s.id.slice(2)}</code></button>`).join("")}</div>`,
    note: "One sprite for every page: <code>shared/icons.js</code>. 20px, 1.5 stroke; <code>.i-16</code> for 16px. Add new icons there, never inline in a page. Click to copy the markup.",
  },
  toast: {
    title: "Toast",
    free: () => `<div class="toast ds-static" role="status">Time entry deleted <button type="button">Undo</button></div>`,
    note: "Bottom-center, ink. One action at most.",
  },
  tooltip: {
    title: "Tooltip",
    free: () => `<div class="tooltip ds-static">Last out: 18:04, Thu</div>`,
  },
  "empty-state": {
    title: "Empty state",
    free: () => `<p class="grid-empty" style="border-bottom:0"><strong>No time entries</strong>Try another period or clear the filters.</p>`,
    note: "<code>.grid-empty</code> inside tables; <code>.state</code> for a full-page empty view.",
  },
  "form-error": {
    title: "Form error",
    free: () => `<p class="form-error" style="max-width: 420px">Couldn't save. The period overlaps an approved request.</p>`,
  },
  drawer: {
    title: "Drawer",
    free: () => `<button class="btn btn--outlined btn--36" type="button" data-open-drawer>Open drawer</button>`,
    note: "480px side panel with scrim. Header 24/24/8, body 8/20/20, footer with top divider. Slides in from the right.",
  },
  menu: {
    title: "Menu",
    free: () => `<div class="menu ds-static" role="listbox" aria-label="Period" style="width: 240px"><p class="menu__title">Period</p><button class="menu__opt" role="option">Daily Timesheets</button><button class="menu__opt" role="option" aria-selected="true">Weekly Timesheets ${icon("check")}</button><button class="menu__opt" role="option">Monthly Timesheets</button></div>`,
    note: "Opened by a filter button or dropdown field (<code>shared/dropdown.js</code>).",
  },
  sidebar: {
    title: "App sidebar",
    bare: true,
    note: "Live: click an item to move the current tab, use the collapse button to switch to the 64px rail. Gray rail (<code>--surface-200</code>) on the white page. <code>.nav</code>, <code>.nav__sub</code> and <code>.sidebar__foot</code> are <code>.l-stack</code> with <code>--gap: var(--space-0-5)</code>; items are at least 38px tall. <code>.nav__label</code> section titles are static; in the collapsed rail the label after the first becomes a divider centred between the lists, fading in once the collapse ends. Current item: a white tab (<code>.nav__pill</code>) that runs to the rail edge with inverted corners, filled icon (<code>#i-name-fill</code>) in <code>--ink</code>, no hover, default cursor. Others: <code>--ink-750</code>, hover 50% white inset by the item gap. The tab glides between items with <code>--ease-spring</code> over <code>--dur-page</code>, a light vertical stretch, and the icon fill fading on the same curve (<code>shared/nav-pill.js</code>, <code>window.jbNavPill.mount(nav).select(item)</code>). On app pages it glides across page loads, and the collapsed state is shared across pages (<code>jb-sidebar-collapsed</code>).",
    free: () => {
      const item = (ic, label, cur) => `<a class="nav__item${cur ? " is-current" : ""}" href="#/components/sidebar"${cur ? ' aria-current="page"' : ""}><svg class="i" aria-hidden="true"><use href="#i-${ic}${cur ? "-fill" : ""}"/></svg><span>${label}</span></a>`;
      return `<div class="ds-free"><div class="ds-sidebar-demo"><div class="app ds-sidebar-demo__app" data-sidebar-demo><aside class="sidebar" aria-label="Sidebar example">
        <div class="sidebar__head"><a class="logo" href="#/components/sidebar" aria-label="Jibble home"><img class="logo__mark" src="../shared/assets/jibble-mark.svg" alt="" width="20" height="20"><img class="logo__word" src="../shared/assets/jibble-wordmark.svg" alt="Jibble" width="60.3054" height="18"></a>
          <button class="icon-btn sidebar__collapse" type="button" data-sidebar-collapse aria-label="Collapse sidebar" aria-expanded="true" title="Collapse sidebar">${icon("collapse", 20)}</button></div>
        <nav class="nav l-stack" aria-label="Example navigation" data-nav-demo>
          <p class="nav__label"><span>Main</span></p>
          ${item("nav-dashboard", "Dashboard", true)}${item("nav-clock", "Timesheets")}${item("nav-live-location", "Live locations")}${item("nav-timeoff", "Time off")}${item("nav-reports", "Reports")}
          <p class="nav__label"><span>Settings</span></p>
          <div class="nav__sub l-stack">${item("nav-people", "People")}${item("nav-calendar", "Work schedules")}${item("org", "Organization")}</div>
        </nav>
        <div class="sidebar__foot l-stack">${item("download", "Get the app")}</div>
      </aside></div></div></div>`;
    },
    mount: (sec) => {
      const app = sec.querySelector("[data-sidebar-demo]");
      const nav = app && app.querySelector("[data-nav-demo]");
      const pill = nav && window.jbNavPill ? window.jbNavPill.mount(nav) : null;
      if (!pill) return;
      app.addEventListener("click", (e) => {
        const a = e.target.closest(".nav__item");
        if (a) { e.preventDefault(); if (nav.contains(a)) pill.select(a); return; }
        if (e.target.closest(".logo")) { e.preventDefault(); return; }
        const cb = e.target.closest("[data-sidebar-collapse]");
        if (!cb) return;
        const c = !app.classList.contains("is-collapsed");
        app.classList.toggle("is-collapsed", c);
        cb.setAttribute("aria-expanded", String(!c));
        cb.setAttribute("aria-label", c ? "Expand sidebar" : "Collapse sidebar"); cb.title = cb.getAttribute("aria-label");
        $$(".nav__item", app).forEach((i) => { i.title = c ? i.textContent.trim() : ""; });
      });
      requestAnimationFrame(() => requestAnimationFrame(() => app.classList.add("is-ready")));
    },
  },
  "read-only-field": {
    title: "Read-only field",
    free: () => `<div class="pair" style="max-width: 420px"><div class="ro-field"><span class="ro-field__label">Balance</span>12 days</div><div class="ro-field"><span class="ro-field__label">Used</span>8 days</div></div>`,
  },
};

/* ================= Foundation views ================= */
const colorFamilies = [
  ["Brand", (n) => n.startsWith("--primary")],
  ["Ink", (n) => /^--ink(-\d+|-muted|-subtle|-hover)?$/.test(n)],
  ["Ink alpha and overlay", (n) => n.startsWith("--ink-a") || n === "--scrim"],
  ["Surfaces and borders", (n) => /^--(surface|border|hover|pressed|disabled)/.test(n)],
  ["Status", (n) => /^--(green|red|yellow)/.test(n)],
  ["On dark", (n) => n.startsWith("--on-dark") || n === "--ap-none"],
  ["Activities and projects", (n) => n.startsWith("--ap-")],
];
function colorSections() {
  const used = new Set();
  return colorFamilies.map(([title, test]) => {
    const items = (T.color || []).filter((t) => !used.has(t.name) && test(t.name));
    items.forEach((t) => used.add(t.name));
    return {
      title,
      free: () => `<div class="ds-swatches">${items.map(({ name, raw }) => `<button class="ds-swatch" type="button" data-copy="var(${name})" aria-label="Copy var(${name})"><span class="ds-swatch__chip"><span style="background: var(${name})"></span></span>${tokenLabel(name, raw, "span")}</button>`).join("")}</div>`,
      bare: true,
    };
  });
}

const reduce = matchMedia("(prefers-reduced-motion: reduce)");
function trackRow(name, raw, dur, ease) {
  return `<div class="ds-track" data-dur="${dur}" data-ease="${ease}">${tokenLabel(name, raw)}<div class="ds-track__rail"><span class="ds-track__dot"></span></div><button class="icon-btn" type="button" data-play aria-label="Play ${name}" title="Play">${icon("play")}</button></div>`;
}

const FOUNDATION = {
  spacing: { title: "Spacing", bare: true, free: () => `<div class="ds-space">${(T.space || []).map(({ name, raw }) => `${tokenLabel(name, raw)}<span class="ds-token__val">${resolved(name) || raw}</span><span class="ds-space__bar" style="width: var(${name})"></span>`).join("")}</div>`, note: "4px base with 2px and 6px half steps. Use for gap, padding and margin." },
  radius: { title: "Radius", bare: true, free: () => `<div class="ds-radii">${(T.radius || []).map(({ name, raw }) => `<div class="ds-radius"><div class="ds-radius__shape" style="border-radius: var(${name})"></div>${tokenLabel(name, raw)}</div>`).join("")}</div>` },
  elevation: { title: "Elevation", bare: true, free: () => `<div class="ds-shadows">${(T.shadow || []).map(({ name, raw }) => `<div class="ds-shadow"><div class="ds-shadow__card" style="box-shadow: var(${name})"></div>${tokenLabel(name, raw)}</div>`).join("")}</div>`, note: "Flat by default. Shadow only on raised or floating layers." },
  layers: { title: "Layers", bare: true, free: () => `<div class="ds-z">${(T.z || []).slice().sort((a, b) => a.raw - b.raw).map(({ name, raw }) => `<div class="ds-z__row"><span class="ds-z__n">${esc(raw)}</span>${tokenLabel(name, raw)}</div>`).join("")}</div>`, note: "Named z-index layers, low to high. Pick a layer; don't invent a number." },
  durations: { title: "Durations", bare: true, play: true, free: () => `<div class="ds-tracks">${(T.dur || []).map(({ name, raw }) => trackRow(name, raw, name, "--ease-out")).join("")}</div>`, note: "Shown 3× slower so the difference is visible; the ratios are true." },
  easing: { title: "Easing", bare: true, play: true, free: () => `<div class="ds-tracks">${(T.ease || []).map(({ name, raw }) => trackRow(name, raw, "--dur-slow", name)).join("")}</div>`, note: "Hover and color: <code>--ease-standard</code>. Menus: <code>--ease-out</code>. Panels and reveals: <code>--ease-emphasized</code>. Exits: <code>--ease-in</code>." },
  patterns: {
    title: "Patterns", bare: true,
    free: () => `<div class="ds-demos">${[["m-fade", "Fade", ""], ["m-pop", "Menu, popover", "ds-chipcard--menu"], ["m-panel", "Drawer", "ds-chipcard--panel"], ["m-rise", "Card, page block", ""]].map(([cls, label, mod]) => `<div class="ds-demo" data-pattern="${cls}"><div class="ds-demo__stage${cls === "m-panel" ? " ds-demo__stage--end" : ""}"><div class="ds-chipcard ${mod}">${label}</div></div><div class="ds-demo__foot"><code>.${cls}</code><button class="icon-btn" type="button" data-replay aria-label="Replay ${label}" title="Replay">${icon("replay")}</button></div></div>`).join("")}</div>`,
    note: "Add the class when the element appears, <code>.is-closing</code> before it leaves. With reduced motion everything becomes a short fade.",
  },
  scale: {
    title: "Scale", bare: true,
    free: () => (T.type || []).filter((t) => t.name.startsWith("--text-")).reverse().map(({ name, raw }) => {
      const step = name.slice(7); const lead = tokens.has(`--leading-${step}`) ? `--leading-${step}` : null;
      return `<div class="ds-type__row"><button class="ds-token" type="button" data-copy="var(${name})"><span class="ds-token__name">${name}</span><span class="ds-token__val">${raw}${lead ? ` / ${tokens.get(lead)}` : ""}</span></button><div class="ds-type__sample" style="font-size: var(${name}); ${lead ? `line-height: var(${lead});` : ""}">Clocked in at 09:00 <span>· 7h 45m tracked</span></div></div>`;
    }).join(""),
    note: "Seven sizes; 12px is the floor.",
  },
  weights: {
    title: "Weights", bare: true,
    free: () => (T.type || []).filter((t) => t.name.startsWith("--weight-")).map(({ name, raw }) => `<div class="ds-type__row">${tokenLabel(name, raw)}<div class="ds-type__sample" style="font-size: var(--text-md); font-weight: var(${name})">Approve timesheet <span>· ${raw}</span></div></div>`).join(""),
    note: "300 for secondary text and inputs, 400 for labels and titles, 500 for rare emphasis.",
  },
};

const layoutSpec = (title, cls, desc, inner, extra = "") => ({ title, bare: true, note: desc, free: () => `<div class="ds-free"><div class="${cls}" ${extra}>${inner}</div></div>` });
const blk = (n, mod = "") => Array.from({ length: n }, () => `<div class="ds-blk ${mod}"></div>`).join("");

/* ================= Pages ================= */
const PAGES = [
  { id: "primitives", title: "Primitives", lead: "Basic controls, indicators and surfaces every screen is assembled from.", groups: [
    { title: "Controls & forms", desc: "Actions, input controls and form composition.", items: ["button", "round-button", "pulsing-button", "icon-button", "checkbox", "input", "search", "filter-button", "segmented"] },
    { title: "Navigation", items: ["tabs", "link-button", "pagination"] },
    { title: "Data display", items: ["avatar", "tag", "chip", "count-pill", "icons"] },
    { title: "Feedback", items: ["toast", "tooltip", "empty-state", "form-error"] },
  ] },
  { id: "components", title: "Components", lead: "Composed patterns built from primitives. The full set (date picker, clock panel, time entry row) moves here in step 3.", groups: [
    { title: "Navigation", items: ["sidebar"] },
    { title: "Overlays", items: ["drawer", "menu"] },
    { title: "Forms", items: ["read-only-field"] },
  ] },
  { id: "layouts", title: "Layouts", lead: "Pages arrange blocks with these primitives instead of writing their own flex or grid. Set spacing with --gap: var(--space-*).", groups: [
    { title: "Primitives", items: [
      layoutSpec("Stack", "l-stack", "<code>.l-stack</code>: vertical flow with even gaps.", blk(3), 'style="--gap: var(--space-2)"'),
      layoutSpec("Cluster", "l-cluster", "<code>.l-cluster</code>: wrapping row for toolbars, filters, button rows. <code>--between</code>, <code>--end</code>.", blk(5, "ds-blk--w")),
      layoutSpec("Grid", "l-grid", "<code>.l-grid</code>: responsive columns, never narrower than <code>--min</code>.", blk(5, "ds-blk--tall"), 'style="--min: 140px; --gap: var(--space-3)"'),
      layoutSpec("Sidebar", "l-sidebar", "<code>.l-sidebar</code>: fixed side (<code>--side</code>) + fluid main; wraps when narrow.", `<div class="ds-blk ds-blk--tall ds-blk--accent"></div><div class="ds-blk ds-blk--tall"></div>`, 'style="--side: 160px; --gap: var(--space-3)"'),
      { ...layoutSpec("Split", "l-split", "<code>.l-split</code> inside <code>.l-container</code>: two equal columns that stack under 480px.", blk(2, "ds-blk--tall")), free: () => `<div class="ds-free l-container"><div class="l-split">${blk(2, "ds-blk--tall")}</div></div>` },
    ] },
  ] },
  { id: "foundations", title: "Foundations", lead: "Tokens read live from shared/tokens.css. Click any token to copy its var().", groups: [
    { title: "Colors", desc: "Use the token, never the hex. Status tints pair with their -text step for AA contrast.", items: colorSections() },
    { title: "Space and shape", items: [FOUNDATION.spacing, FOUNDATION.radius, FOUNDATION.elevation, FOUNDATION.layers] },
  ] },
  { id: "motion", title: "Motion", lead: "Durations, easing and the enter/exit patterns in shared/motion.css.", groups: [
    { title: "Tokens", items: [FOUNDATION.durations, FOUNDATION.easing] },
    { title: "Patterns", items: [FOUNDATION.patterns] },
  ] },
  { id: "typography", title: "Typography", lead: "PolySans in the product (Inter as fallback in this prototype). 12px minimum.", groups: [
    { title: "Type", items: [FOUNDATION.scale, FOUNDATION.weights] },
  ] },
];

/* ================= Rendering ================= */
const main = $("#main");
const toc = $("#toc");
const pagesNav = $("#pages");
pagesNav.innerHTML = PAGES.map((p, i) => `<a class="ds-page-link" href="#/${p.id}" data-page="${p.id}"><span class="ds-page-link__n">${String(i + 1).padStart(2, "0")}</span>${p.title}</a>`).join("");

function sectionHead(spec, id, ui) {
  const states = (spec.states || []).map((s) => `<label class="check"><input type="checkbox" data-state="${slug(s)}"${ui.state[slug(s)] ? " checked" : ""}><span class="box">${icon("check")}</span>${s}</label>`).join("");
  const sizes = spec.sizes ? `<div class="seg ds-comp__sizes" role="radiogroup" aria-label="${esc(spec.title)} size">${spec.sizes.map(([l]) => `<button class="seg__opt" type="button" role="radio" data-size="${l}" aria-checked="${l === ui.size}">${l}</button>`).join("")}</div>` : "";
  const play = spec.play ? `<button class="btn btn--outlined btn--36 ds-comp__sizes" type="button" data-play-all>${icon("play")}Play all</button>` : "";
  return `<header class="ds-comp__head"><h3 class="ds-h3" id="${id}">${esc(spec.title)}</h3>${states ? `<div class="ds-comp__states">${states}</div>` : ""}${sizes}${play}</header>`;
}

function body(spec, ui) {
  if (spec.free) return spec.bare ? spec.free(ui) : `<div class="ds-free">${spec.free(ui)}</div>`;
  const ctx = { size: ui.size, cls: spec.sizes ? spec.sizes.find(([l]) => l === ui.size)?.[1] || "" : "", state: ui.state };
  const caps = spec.cols.map((c) => `<button class="ds-matrix__cap" type="button" data-copy="${esc(c.cap)}">${esc(c.cap)}</button>`).join("");
  const rows = spec.rows.map((r) => spec.cols.map((c, i) => `<div class="ds-matrix__cell">${spec.cell(c, r, ctx, i)}</div>`).join("")).join("");
  return `<div class="ds-matrix-wrap"><div class="ds-matrix" style="--cols: ${spec.cols.length}">${caps}${rows}</div></div>`;
}

function renderSection(sec) {
  const spec = sec._spec;
  sec.querySelector(".ds-comp__body").innerHTML = body(spec, sec._ui);
  $$("input[data-ind]", sec).forEach((i) => (i.indeterminate = true));
  $$(".ds-demo", sec).forEach(replay);
  if (spec.mount) spec.mount(sec);
}

function renderPage(id) {
  const page = PAGES.find((p) => p.id === id) || PAGES[0];
  $$(".ds-page-link").forEach((a) => (a.dataset.page === page.id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  document.title = `Jibble - Design system - ${page.title}`;
  main.innerHTML = `<header class="ds-page-head"><h1 class="ds-h1">${page.title}</h1><p class="ds-lead">${page.lead}</p></header>`;
  let tocHtml = "";
  for (const g of page.groups) {
    const gid = slug(g.title);
    const group = document.createElement("section");
    group.className = "ds-group";
    group.innerHTML = `<header class="ds-group__head"><h2 class="ds-h2" id="${gid}">${esc(g.title)}</h2>${g.desc ? `<p class="ds-group__desc">${g.desc}</p>` : ""}</header>`;
    tocHtml += `<p class="ds-toc__group">${esc(g.title)}</p>`;
    for (const item of g.items) {
      const spec = typeof item === "string" ? SPECS[item] : item;
      const sid = typeof item === "string" ? item : `${gid}-${slug(spec.title)}`;
      const ui = { size: spec.size || spec.sizes?.[0]?.[0], state: {} };
      const sec = document.createElement("section");
      sec.className = "ds-comp";
      sec._spec = spec; sec._ui = ui;
      sec.innerHTML = `${sectionHead(spec, sid, ui)}<div class="ds-comp__body"></div>${spec.note ? `<p class="ds-comp__note">${spec.note}</p>` : ""}`;
      group.append(sec);
      renderSection(sec);
      tocHtml += `<a href="#/${page.id}/${sid}" data-target="${sid}">${esc(spec.title)}</a>`;
    }
    main.append(group);
  }
  toc.innerHTML = tocHtml;
  observeToc();
}

/* Section controls: states, sizes */
main.addEventListener("change", (e) => {
  const sec = e.target.closest(".ds-comp");
  if (sec && e.target.dataset.state) { sec._ui.state[e.target.dataset.state] = e.target.checked; renderSection(sec); }
});
main.addEventListener("click", (e) => {
  const sec = e.target.closest(".ds-comp");
  const sizeBtn = e.target.closest("[data-size]");
  if (sec && sizeBtn) {
    sec._ui.size = sizeBtn.dataset.size;
    $$("[data-size]", sec).forEach((b) => b.setAttribute("aria-checked", String(b === sizeBtn)));
    renderSection(sec);
    return;
  }
  const demo = e.target.closest('[data-demo] button');
  if (demo) {
    const g = demo.closest("[data-demo]");
    const attr = g.dataset.demo === "tabs" ? "aria-selected" : "aria-checked";
    $$("button", g).forEach((b) => b.setAttribute(attr, String(b === demo)));
  }
  if (e.target.closest("a.link-btn[href='#']")) e.preventDefault();
  if (e.target.closest("[data-play]")) play(e.target.closest(".ds-track"));
  if (e.target.closest("[data-play-all]")) $$(".ds-track", sec).forEach(play);
  if (e.target.closest("[data-replay]")) replay(e.target.closest(".ds-demo"));
  if (e.target.closest("[data-open-drawer]")) openDrawer();
});

/* Motion helpers */
function play(row) {
  const dot = $(".ds-track__dot", row);
  dot.style.transition = reduce.matches ? "none" : `left calc(var(${row.dataset.dur}) * 3) var(${row.dataset.ease})`;
  row.classList.toggle("is-run");
}
function replay(demo) {
  const cls = demo.dataset.pattern;
  const t = $(".ds-chipcard", demo);
  t.classList.remove(cls, "is-closing");
  void t.offsetWidth;
  t.classList.add(cls);
}

/* Live drawer */
const drawer = $("#demoDrawer"), scrim = $("#demoScrim");
let lastFocus;
function openDrawer() {
  lastFocus = document.activeElement;
  drawer.hidden = scrim.hidden = false;
  drawer.classList.remove("is-closing"); scrim.classList.remove("is-closing");
  $("input", drawer).focus();
}
function closeDrawer() {
  if (drawer.hidden) return;
  const done = () => {
    if (drawer.hidden) return;
    drawer.hidden = scrim.hidden = true; drawer.classList.remove("is-closing"); scrim.classList.remove("is-closing"); lastFocus?.focus();
  };
  if (reduce.matches) return done();
  drawer.classList.add("is-closing"); scrim.classList.add("is-closing");
  drawer.addEventListener("animationend", (e) => { if (e.target === drawer) done(); }, { once: true });
  setTimeout(done, 300); // same fallback as timeoff.js: animationend doesn't fire in background tabs
}
drawer.addEventListener("click", (e) => { if (e.target.closest("[data-close-drawer]")) closeDrawer(); });
scrim.addEventListener("click", closeDrawer);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });

/* Table of contents: highlight the section in view */
let io;
function observeToc() {
  io?.disconnect();
  const links = $$("a", toc);
  io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      links.forEach((a) => a.classList.toggle("is-current", a.dataset.target === en.target.id));
    }
  }, { rootMargin: "0px 0px -75% 0px" });
  links.forEach((a) => { const t = document.getElementById(a.dataset.target); if (t) io.observe(t.closest(".ds-comp")?.querySelector("h3") || t); });
}

/* Routing: #/page or #/page/section */
function route() {
  const [, pageId = "primitives", sectionId] = location.hash.split("/");
  if (main.dataset.page !== pageId) {
    main.dataset.page = pageId;
    renderPage(pageId);
    if (!sectionId) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
  }
  if (sectionId) document.getElementById(sectionId)?.closest(".ds-comp")?.scrollIntoView();
}
window.addEventListener("hashchange", route);
if (!location.hash.startsWith("#/")) history.replaceState(null, "", "#/primitives");
route();

/* Token editor: live values feed back into the foundation views */
import { initTokenEditor } from "./token-editor.js";
initTokenEditor({ openButton: $("#editTokens"), toast: (msg) => { toast.textContent = msg; toast.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => (toast.hidden = true), 2200); } });
let rerenderTimer;
document.addEventListener("ds:tokens-changed", (e) => {
  for (const [n, v] of e.detail.effective) tokens.set(n, v);
  if (!["foundations", "motion", "typography"].includes(main.dataset.page)) return;
  clearTimeout(rerenderTimer);
  rerenderTimer = setTimeout(() => { const y = scrollY; renderPage(main.dataset.page); scrollTo(0, y); }, 250);
});

/* Preview background */
const previewSel = $("#previewSel");
const applyPreview = (v) => { document.body.dataset.preview = v; previewSel.value = v; store.set("ds-preview", v); };
previewSel.addEventListener("change", () => applyPreview(previewSel.value));
applyPreview(store.get("ds-preview") || "plain");
