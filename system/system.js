// Design system docs app. Pages (left) · content · table of contents (right).
// Components render from the real shared/ CSS; tokens are read live from tokens.css.

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const icon = (id, size = 16) => `<svg class="i${size === 16 ? " i-16" : ""}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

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
const roundButton = {
  sizes: [["28", "round-btn--28"], ["36", "round-btn--36"], ["40", ""]], size: "40",
  cell: (c, _r, ctx) => `<button class="round-btn ${c.cls} ${ctx.cls}" type="button" aria-label="${c.a}"${dis(ctx)}>${icon(c.i, ctx.size === "40" ? 20 : 16)}</button>`,
};

const SPECS = {
  button: {
    title: "Button",
    states: ["Disabled"],
    sizes: [["36", "btn--36"], ["40", ""]], size: "40", split: true,
    cols: [
      { cap: "Primary", cls: "btn--primary", label: "Save" },
      { cap: "Outlined", cls: "btn--outlined", label: "Cancel" },
      { cap: "Positive", cls: "btn--positive", label: "Approve" },
      { cap: "Ghost", cls: "btn--ghost", label: "Clear filters" },
      { cap: "Destructive Text", cls: "btn--destructive-text", label: "Delete" },
    ],
    rows: [""],
    cell: (c, _row, ctx) => `<button class="${["btn", c.cls, ctx.cls].filter(Boolean).join(" ")}" type="button"${dis(ctx)}>${c.label}</button>`,
    note: "One primary (<code>.btn--primary</code>) per area. 40px default, 36px in toolbars and drawer footers. <code>.btn--positive</code> keeps white text at AA; plain green does not.",
    sections: [{
      ...roundButton,
      title: "Round button",
      states: ["Disabled"],
      cols: [{ cls: "round-btn--outlined", i: "chevron-left", a: "Previous" }],
      rows: [""],
      description: "Icon only, always with <code>aria-label</code>. Use the outlined variant for secondary actions.",
    }, {
      title: "Icon button",
      states: ["Disabled"],
      choiceLabel: "icon",
      choices: [["Close", "close"], ["Search", "search"], ["Calendar", "calendar"]],
      cols: [{}],
      rows: [""],
      cell: (_c, _r, ctx) => {
        const [name, label] = { close: ["x", "Close"], search: ["search", "Search"], calendar: ["calendar", "Calendar"] }[ctx.choice];
        return `<button class="icon-btn" type="button" aria-label="${label}"${dis(ctx)}>${icon(name, 20)}</button>`;
      },
      note: "28px quiet action, muted until hover. Always with <code>aria-label</code>.",
    }],
  },
  "timer-buttons": {
    title: "Timer Button",
    sections: [
      {
        title: "Clock In",
        free: () => `<div class="ds-pulse-demo">
          <button class="round-btn round-btn--36 timer-btn--clock-in is-pulsing" type="button" aria-label="Clock in">${icon("play", 16)}</button>
          <button class="btn timer-btn--clock-in btn--48 is-pulsing" type="button">${icon("play", 20)} Clock in</button></div>`,
        note: "Use one Clock In button per view. The halo stays still with reduced motion.",
      },
      /* Round in the top bar; wide with a label in the dashboard's timer widget (icons as there). */
      ...[
        ["Break", "break", "pause-fill", "Start break"],
        ["Switch", "switch", "switch-activity", "Switch"],
        ["Clock Out", "clock-out", "stop", "Clock out"],
      ].map(([title, variant, ic, label]) => ({
        title,
        free: () => `<div class="ds-pulse-demo">
          <button class="round-btn round-btn--36 timer-btn--${variant}" type="button" aria-label="${label}">${icon(ic, 16)}</button>
          <button class="btn timer-btn--${variant} btn--48" type="button">${icon(ic, 20)} ${label}</button></div>`,
      })),
      {
        title: "Resume",
        free: () => `<button class="timer-btn--resume timer-btn--36" type="button" aria-label="Resume Sales, Website">${icon("play")}<span class="timer-btn__chips"><span class="chip chip--activity" style="--chip: var(--ap-orange)"><span>Sales</span></span><span class="chip chip--project"><span>Website</span></span></span></button>`,
      },
    ],
  },
  checkbox: {
    title: "Checkbox",
    states: ["Disabled"],
    cols: [{}],
    rows: [""],
    cell: (_c, _row, ctx) => `<label class="check"><input type="checkbox"${ctx.state.checked ? " checked" : ""}${dis(ctx)}><span class="box">${icon("check")}</span>Include breaks</label>`,
    mount: (sec) => {
      const input = sec.querySelector(".ds-comp__body input");
      input.addEventListener("change", () => {
        sec._ui.state.checked = input.checked;
        input.toggleAttribute("checked", input.checked);
        sec._code = snippetOf(sec);
        renderCode(sec);
      });
    },
  },
  input: {
    title: "Input",
    split: true,
    states: ["Disabled"],
    cols: [
      { cap: "Text Field", html: `<input type="text" placeholder="Add a note">` },
      { cap: "Invalid", html: `<input type="text" value="25:00" aria-invalid="true">`, hint: `<p class="fs__hint is-error">Enter a time under 24:00.</p>` },
      { cap: "Select", html: `<select data-no-search data-label="Select"><option value="">Select a type</option><option>Vacation</option><option>Sick leave</option></select>` },
      { cap: "Text Area", html: `<textarea placeholder="Reason"></textarea>` },
      { cap: "Search", search: true },
    ],
    rows: [""],
    /* Select is the shared dropdown (shared/dropdown.js) enhancing a <select>, never the native picker. A div wrapper, since a label would forward clicks to the hidden select. */
    cell: (c, _r, ctx) => { if (c.search) return `<label class="field-search" style="width:100%">${icon("search")}<input type="search" placeholder="Search members" aria-label="Search members"${dis(ctx)}></label>`; const tag = c.cap === "Select" ? "div" : "label"; return `<${tag} class="field" style="width:100%"><span class="field__label">${c.cap}${c.cap === "Text Field" ? ' <span class="field__aside">Optional</span>' : ""}</span>${c.html.replace(/^<(input|select|textarea)/, `<$1${dis(ctx)}`)}${c.hint || ""}</${tag}>`; },
    mount: (sec) => $$("select", sec).forEach((sel) => window.enhanceDropdownSelect?.(sel)),
    note: "<code>.field</code> wraps label, control and hint. Focus: Primary 100 border and orange caret, no ring. Error: <code>aria-invalid</code> + <code>.fs__hint.is-error</code>. Disabled: Disabled fill, Ink subtle text and label.",
  },
  "filter-button": {
    title: "Filter",
    free: () => `<div class="filter" data-demo-filter></div>`,
    code: `<div class="filter">\n  <button class="filter__btn" type="button" aria-haspopup="true" aria-expanded="false">\n    <span>Groups</span>\n    <span class="filter__count" hidden></span>\n    {chevron-down}\n  </button>\n  <div class="menu" role="group" hidden>...</div>\n</div>`,
    mount: (sec) => {
      const wrap = sec.querySelector("[data-demo-filter]");
      if (!wrap || !window.JibbleOrgFilter) return;
      const set = (sec._filterSet ||= new Set());
      let open = null;
      const close = (refocus) => {
        if (!open) return;
        open.menu.hidden = true; open.btn.setAttribute("aria-expanded", "false");
        if (refocus) open.btn.focus();
        open = null;
      };
      const toggle = (btn, menu) => {
        const was = open && open.menu === menu;
        close(false);
        if (was) return;
        menu.hidden = false; btn.setAttribute("aria-expanded", "true");
        open = { btn, menu };
        menu.querySelector("input, button")?.focus();
      };
      window.JibbleOrgFilter.mount(wrap, { kind: "groups", set, onChange: () => {}, toggle });
      /* Outside click and Escape close it, like the page filters. */
      sec._offDemo?.();
      const onDown = (e) => { if (open && !wrap.contains(e.target)) close(false); };
      const onKey = (e) => { if (open && e.key === "Escape") { e.stopPropagation(); close(true); } };
      document.addEventListener("pointerdown", onDown);
      document.addEventListener("keydown", onKey);
      sec._offDemo = () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
    },
    note: "Toolbar filter with a multi-select menu: search, checkbox list and Clear selection. A count chip shows from the first selection; hover it to clear. Built by <code>shared/org-filter.js</code>.",
  },
  tabs: {
    title: "Tabs",
    note: "Switch between views of the same data: pages in the top bar, scope, status or period on the dashboard. One tab is always selected (<code>aria-selected</code>); the white pill slides to it.",
    free: () => `<div class="tabs" role="tablist" aria-label="Views" data-demo="tabs"><button class="tabs__tab" role="tab" aria-selected="true">Tab 1</button><button class="tabs__tab" role="tab" aria-selected="false">Tab 2</button><button class="tabs__tab" role="tab" aria-selected="false">Tab 3</button></div>`,
  },
  pagination: {
    title: "Pagination",
    free: () => `<nav class="pager" aria-label="Pagination" style="padding-top:0"><div class="pager__pages"><button class="pg" disabled aria-label="Previous page">${icon("chevron-left")}</button><button class="pg" aria-current="page">1</button><button class="pg">2</button><button class="pg">3</button><span class="pg pg--gap">…</span><button class="pg">9</button><button class="pg" aria-label="Next page">${icon("chevron-right")}</button></div></nav>`,
    mount: (sec) => {
      const wrap = sec.querySelector(".pager__pages");
      const LAST = 9;
      let cur = 1;
      const draw = () => {
        const shown = [...new Set([1, cur - 1, cur, cur + 1, cur <= 2 ? 3 : 0, LAST].filter((n) => n >= 1 && n <= LAST))].sort((a, b) => a - b);
        const parts = [];
        shown.forEach((n, i) => {
          if (i && n - shown[i - 1] > 1) parts.push(`<span class="pg pg--gap">…</span>`);
          parts.push(`<button class="pg" data-page="${n}"${n === cur ? ' aria-current="page"' : ""}>${n}</button>`);
        });
        wrap.innerHTML = `<button class="pg" data-page="${cur - 1}" aria-label="Previous page"${cur === 1 ? " disabled" : ""}>${icon("chevron-left")}</button>${parts.join("")}<button class="pg" data-page="${cur + 1}" aria-label="Next page"${cur === LAST ? " disabled" : ""}>${icon("chevron-right")}</button>`;
      };
      wrap.onclick = (e) => {
        const b = e.target.closest(".pg[data-page]");
        if (!b || b.disabled) return;
        cur = Math.min(LAST, Math.max(1, +b.dataset.page));
        draw();
      };
      draw();
    },
  },
  avatar: {
    title: "Avatar",
    sizes: [["32", "avatar--32"], ["40", "avatar--40"], ["72", "avatar--72"]], size: "40",
    cols: [{ cap: "", t: "AK", c: 0 }],
    rows: [""],
    cell: (c, _r, ctx) => `<span class="avatar ${ctx.cls}" data-c="${c.c}">${c.t}</span>`,
    note: "Color comes from <code>shared/avatar-colors.js</code>, one of eight activity hues.",
  },
  tag: {
    title: "Tag",
    split: true,
    cols: [
      { cap: "Working", cls: "tag--ongoing", t: "Working" }, { cap: "On Break", cls: "tag--break", t: "On break" }, { cap: "Deleted", cls: "tag--deleted", t: "Deleted" },
      { cap: "Rest Day", cls: "tag--rest", t: "Rest day" }, { cap: "Vacation", cls: "tag--vacation", t: "Vacation" },
    ],
    rows: ["live", "request", "period"],
    cell: (c, row, _ctx, i) => row === "live" ? `<span class="tag ${c.cls}">${c.t}</span>`
      : row === "request" ? (REQ[i] ? `<span class="tag tag${REQ[i][0]}">${REQ[i][1]}</span>` : "")
      : (PERIOD[i] ? `<span class="tag tag--st-${PERIOD[i][0]}">${PERIOD[i][1]}</span>` : ""),
    note: "Row 1: time-tracking states (a dot means live). Row 2: request statuses <code>--pending</code>, <code>--approved</code>, <code>--rejected</code>, <code>--cancelled</code>. Row 3: timesheet period approval statuses <code>.tag--st-open</code>, <code>--st-progress</code>, <code>--st-approved</code>, <code>--st-reopened</code>. All in <code>shell.css</code>, so every page has them.",
  },
  chip: {
    title: "Chip",
    split: true,
    cols: [
      { cap: "Activity · Blue", token: "--ap-blue", t: "Design" }, { cap: "Activity · Violet", token: "--ap-violet", t: "Research" }, { cap: "Activity · Green", token: "--ap-green", t: "Support" },
      { cap: "Activity · Orange", token: "--ap-orange", t: "Sales" }, { cap: "Project", t: "Website", p: true },
    ],
    rows: [""],
    cell: (c) => c.p ? `<span class="chip chip--project"><span>${c.t}</span></span>` : `<span class="chip chip--activity" style="--chip: var(${c.token})"><span>${c.t}</span></span>`,
    note: "Activities take <code>--chip: var(--ap-*)</code>; projects are grey.",
  },
  "count-badge": {
    title: "Count Badge",
    free: () => `<div class="l-cluster" style="--gap: var(--space-4)"><span class="count-badge count-badge--warn">2</span><span class="count-badge">3</span><span class="count-badge">12</span><span class="count-badge">128</span><span class="filter__count">2</span></div>`,
    note: "<code>.count-badge</code> beside titles, <code>--warn</code> when something needs action; <code>.filter__count</code> inside filter buttons.",
  },
  icons: {
    title: "Icons",
    free: () => `<div class="ds-icons">${$$("#ds-icons symbol").map((s) => `<button class="ds-icon" type="button" data-copy='&lt;svg class="i"&gt;&lt;use href="#${s.id}"/&gt;&lt;/svg&gt;'>${icon(s.id.slice(2), 20)}<code>${s.id.slice(2)}</code></button>`).join("")}</div>`,
    note: "One sprite for every page: <code>shared/icons.js</code>. 20px, 1.5 stroke; <code>.i-16</code> for 16px. Add new icons there, never inline in a page. Click to copy the markup.",
  },
  toast: {
    title: "Toast",
    free: () => `<button class="btn btn--outlined btn--36" type="button" data-demo-toast>Delete time entry</button>`,
    code: `<div class="toast" role="status">\n  Time entry deleted\n  <button type="button">Undo</button>\n</div>`,
    mount: (sec) => {
      sec.querySelector("[data-demo-toast]").onclick = () => {
        toast.innerHTML = `Time entry deleted <button type="button">Undo</button>`;
        toast.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => (toast.hidden = true), 4000);
      };
    },
    note: "Appears bottom-center in ink after an action, with at most one action. Click the button to see it.",
  },
  tooltip: {
    title: "Tooltip",
    free: () => `<button class="icon-btn" type="button" aria-label="Last out" data-demo-tip="Last out: 18:04, Thu">${icon("info", 20)}</button>`,
    code: `<button class="icon-btn" type="button" title="Last out: 18:04, Thu">\n  {info}\n</button>`,
    mount: (sec) => {
      const btn = sec.querySelector("[data-demo-tip]");
      let tip = null, timer = 0;
      const hide = () => { clearTimeout(timer); tip?.remove(); tip = null; };
      const show = () => {
        hide();
        tip = document.createElement("div");
        tip.className = "tooltip"; tip.setAttribute("role", "tooltip");
        tip.textContent = btn.dataset.demoTip;
        document.body.append(tip);
        const r = btn.getBoundingClientRect(), w = tip.offsetWidth, m = 8;
        tip.style.left = `${Math.round(Math.min(Math.max(m, r.left + r.width / 2 - w / 2), innerWidth - w - m))}px`;
        tip.style.top = `${Math.round(r.bottom + 6)}px`;
      };
      btn.onmouseenter = () => { clearTimeout(timer); timer = setTimeout(show, 400); };
      btn.onmouseleave = hide;
      btn.onfocus = () => { if (btn.matches(":focus-visible")) show(); };
      btn.onblur = hide;
      btn.onpointerdown = hide;
    },
    note: "Icon-only buttons show their title in a tooltip after a short hover, or at once on keyboard focus (<code>shared/topbar.js</code>). Keep the text short.",
  },
  "empty-state": {
    title: "Empty State",
    free: () => `<p class="grid-empty" style="border-bottom:0"><strong>No time entries</strong>Try another period or clear the filters.</p>`,
    note: "<code>.grid-empty</code> inside tables; <code>.state</code> for a full-page empty view.",
  },
  "form-error": {
    title: "Form Error",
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
    title: "Sidebar",
    bare: true,
    note: "Live: click an item to move the current tab, use the collapse button to switch to the 64px rail. Gray rail (<code>--surface-200</code>) on the white page. <code>.nav</code>, <code>.nav__sub</code> and <code>.sidebar__foot</code> are <code>.l-stack</code> with <code>--gap: var(--space-0-5)</code>; items are at least 38px tall. <code>.nav__label</code> section titles are static; in the collapsed rail the label after the first becomes a divider centred between the lists, fading in once the collapse ends. Current item: a white tab (<code>.nav__pill</code>) that runs to the rail edge with inverted corners, filled icon (<code>#i-name-fill</code>) in <code>--ink</code>, no hover, default cursor. Others: <code>--ink-750</code>, hover 50% white inset by the item gap. The tab glides between items with <code>--ease-spring</code> over <code>--dur-page</code>, a light vertical stretch, and the icon fill fading on the same curve (<code>shared/nav-pill.js</code>, <code>window.jbNavPill.mount(nav).select(item)</code>). On app pages it glides across page loads, and the collapsed state is shared across pages (<code>jb-sidebar-collapsed</code>).",
    free: () => {
      const item = (ic, label, cur) => `<a class="nav__item${cur ? " is-current" : ""}" href="#/components/sidebar"${cur ? ' aria-current="page"' : ""}><svg class="i" aria-hidden="true"><use href="#i-${ic}${cur ? "-fill" : ""}"/></svg><span>${label}</span></a>`;
      return `<div class="ds-free"><div class="ds-sidebar-demo"><div class="app ds-sidebar-demo__app" data-sidebar-demo><aside class="sidebar" aria-label="Sidebar example">
        <div class="sidebar__head"><a class="logo" href="#/components/sidebar" aria-label="Jibble home"><img class="logo__mark" src="../shared/assets/jibble-mark.svg" alt="" width="20" height="20"><img class="logo__word" src="../shared/assets/jibble-wordmark.svg" alt="Jibble" width="60.3054" height="18"></a>
          <button class="icon-btn sidebar__collapse" type="button" data-sidebar-collapse aria-label="Collapse sidebar" aria-expanded="true" title="Collapse sidebar">${icon("collapse", 20)}</button></div>
        <nav class="nav l-stack" aria-label="Example navigation" data-nav-demo>
          ${item("nav-dashboard", "Dashboard", true)}${item("nav-clock", "Timesheets")}${item("nav-live-location", "Live locations")}${item("nav-timeoff", "Time off")}${item("hours-overtime", "Overtime bank")}${item("nav-reports", "Reports")}${item("invoice", "Invoices")}${item("monitor", "Productivity")}${item("spark", "Jibble AI")}
          <button type="button" class="nav__label nav__toggle" aria-expanded="true" aria-controls="dsNavSettings"><span>Settings</span><svg class="i nav__chev" aria-hidden="true"><use href="#i-chevron-down"/></svg></button>
          <div class="nav__sub l-stack" id="dsNavSettings">${item("nav-people", "People")}${item("nav-timetrack", "Time tracking")}${item("nav-calendar", "Work schedules")}${item("nav-timeoff", "Time off &amp; holidays")}${item("nav-map", "Locations")}${item("nav-activities", "Activities &amp; Projects")}${item("org", "Organization")}${item("nav-integrations", "Integrations")}</div>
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
        const tg = e.target.closest(".nav__toggle");
        if (tg) {
          const closed = tg.getAttribute("aria-expanded") === "true";
          tg.setAttribute("aria-expanded", String(!closed));
          document.getElementById(tg.getAttribute("aria-controls"))?.classList.toggle("is-closed", closed);
          return;
        }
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
/* Every component is its own page (#/components/<id>); the groups only order the sidebar. */
const COMPONENT_GROUPS = [
  { title: "Controls & Forms", items: ["button", "timer-buttons", "checkbox", "input", "filter-button"] },
  { title: "Navigation", items: ["sidebar", "tabs", "pagination"] },
  { title: "Data Display", items: ["avatar", "tag", "chip", "count-badge", "icons"] },
  { title: "Overlays", items: ["drawer", "menu", "tooltip"] },
  { title: "Feedback", items: ["toast", "empty-state", "form-error"] },
];
const COMPONENTS = COMPONENT_GROUPS.flatMap((g) => g.items.map((id) => ({ id, group: g.title })));

const PAGES = [
  { id: "foundations", title: "Foundations", lead: "Tokens read live from shared/tokens.css. Click any token to copy its var().", groups: [
    { title: "Colors", desc: "Use the token, never the hex. Status tints pair with their -text step for AA contrast.", items: colorSections() },
    { title: "Space and shape", items: [FOUNDATION.spacing, FOUNDATION.radius, FOUNDATION.elevation, FOUNDATION.layers] },
  ] },
  { id: "motion", hidden: true, title: "Motion", lead: "Durations, easing and the enter/exit patterns in shared/motion.css.", groups: [
    { title: "Tokens", items: [FOUNDATION.durations, FOUNDATION.easing] },
    { title: "Patterns", items: [FOUNDATION.patterns] },
  ] },
  { id: "typography", title: "Typography", lead: "PolySans in the product (Inter as fallback in this prototype). 12px minimum.", groups: [
    { title: "Type", items: [FOUNDATION.scale, FOUNDATION.weights] },
  ] },
  { id: "layouts", hidden: true, title: "Layouts", lead: "Pages arrange blocks with these classes instead of writing their own flex or grid. Set spacing with --gap: var(--space-*).", groups: [
    { title: "Layout classes", items: [
      layoutSpec("Stack", "l-stack", "<code>.l-stack</code>: vertical flow with even gaps.", blk(3), 'style="--gap: var(--space-2)"'),
      layoutSpec("Cluster", "l-cluster", "<code>.l-cluster</code>: wrapping row for toolbars, filters, button rows. <code>--between</code>, <code>--end</code>.", blk(5, "ds-blk--w")),
      layoutSpec("Grid", "l-grid", "<code>.l-grid</code>: responsive columns, never narrower than <code>--min</code>.", blk(5, "ds-blk--tall"), 'style="--min: 140px; --gap: var(--space-3)"'),
      layoutSpec("Sidebar", "l-sidebar", "<code>.l-sidebar</code>: fixed side (<code>--side</code>) + fluid main; wraps when narrow.", `<div class="ds-blk ds-blk--tall ds-blk--accent"></div><div class="ds-blk ds-blk--tall"></div>`, 'style="--side: 160px; --gap: var(--space-3)"'),
      { ...layoutSpec("Split", "l-split", "<code>.l-split</code> inside <code>.l-container</code>: two equal columns that stack under 480px.", blk(2, "ds-blk--tall")), free: () => `<div class="ds-free l-container"><div class="l-split">${blk(2, "ds-blk--tall")}</div></div>` },
    ] },
  ] },
];

/* ================= Rendering ================= */
const app = $(".ds-app");
const main = $("#main");
const toc = $("#toc");
/* Previous / next across the sidebar order: pages, then components */
const SEQUENCE = [...PAGES.filter((p) => !p.hidden).map((p) => `#/${p.id}`),...COMPONENTS.map((c) => `#/components/${c.id}`)];
function pageNav(href) {
  const i = SEQUENCE.indexOf(href);
  const btn = (target, dir, label) => target
    ? `<a class="round-btn round-btn--outlined round-btn--36" href="${target}" aria-label="${label}"><svg class="i" aria-hidden="true"><use href="#i-arrow-${dir}"/></svg></a>`
    : `<span class="round-btn round-btn--outlined round-btn--36 is-disabled" aria-hidden="true"><svg class="i" aria-hidden="true"><use href="#i-arrow-${dir}"/></svg></span>`;
  return `<nav class="ds-page-nav" aria-label="Page navigation">${btn(SEQUENCE[i - 1], "left", "Previous page")}${btn(SEQUENCE[i + 1], "right", "Next page")}</nav>`;
}
const pagesNav = $("#pages");
const pageLink = (href, key, label) => `<a class="ds-page-link" href="${href}" data-page="${key}">${esc(label)}</a>`;
pagesNav.innerHTML = PAGES.filter((p) => !p.hidden).map((p) => pageLink(`#/${p.id}`, p.id, p.title)).join("")
  + `<div class="ds-pages__divider" aria-hidden="true"></div>`
  + COMPONENT_GROUPS.map((g) => `<p class="ds-pages__group">${esc(g.title)}</p>` + g.items.map((id) => pageLink(`#/components/${id}`, `components/${id}`, SPECS[id].title)).join("")).join("");

function sectionControls(spec, ui) {
  const states = (spec.states || []).map((s) => `<label class="check"><input type="checkbox" data-state="${slug(s)}"${ui.state[slug(s)] ? " checked" : ""}><span class="box">${icon("check")}</span>${s}</label>`).join("");
  const sizes = spec.sizes ? `<div class="tabs ds-comp__sizes" role="tablist" aria-label="${esc(spec.title)} size">${spec.sizes.map(([l]) => `<button class="tabs__tab" type="button" role="tab" data-size="${l}" aria-selected="${l === ui.size}">${l}</button>`).join("")}</div>` : "";
  const choices = spec.choices ? `<div class="tabs ds-comp__sizes" role="tablist" aria-label="${esc(spec.title)} ${esc(spec.choiceLabel || "option")}">${spec.choices.map(([l, v]) => `<button class="tabs__tab" type="button" role="tab" data-choice="${v}" aria-selected="${v === ui.choice}">${l}</button>`).join("")}</div>` : "";
  const play = spec.play ? `<button class="btn btn--outlined btn--36 ds-comp__sizes" type="button" data-play-all>${icon("play")}Play all</button>` : "";
  if (!states && !sizes && !play && !choices) return "";
  return `<header class="ds-comp__controls">${states ? `<div class="ds-comp__states">${states}</div>` : ""}${choices}${sizes}${play}</header>`;
}

function body(spec, ui) {
  if (spec.free) return spec.bare ? spec.free(ui) : `<div class="ds-free">${spec.free(ui)}</div>`;
  const ctx = { size: ui.size, cls: spec.sizes ? spec.sizes.find(([l]) => l === ui.size)?.[1] || "" : "", state: ui.state, choice: ui.choice };
  const caps = spec.colOffset != null ? "" : spec.cols.map((c) => (c.cap ? `<button class="ds-matrix__cap" type="button" data-copy="${esc(c.cap)}">${esc(c.cap)}</button>` : "")).join("");
  const rows = spec.rows.map((r) => spec.cols.map((c, i) => `<div class="ds-matrix__cell">${spec.cell(c, r, ctx, i + (spec.colOffset || 0))}</div>`).join("")).join("");
  return `<div class="ds-matrix-wrap"><div class="ds-matrix" style="--cols: ${spec.cols.length}">${caps}${rows}</div></div>`;
}

/* Code sample: rendered markup, one element per line, indented; an element holding only text stays on one line */
const VOID_TAGS = new Set(["input", "br", "img", "hr", "meta", "link"]);
function formatNode(node, depth) {
  const pad = "  ".repeat(depth);
  if (node.nodeType === 3) { const t = node.textContent.trim(); return t ? [pad + t] : []; }
  if (node.nodeType !== 1) return [];
  const tag = node.tagName.toLowerCase();
  const attrs = [...node.attributes].map((a) => (a.value.trim() === "" ? a.name : `${a.name}="${a.value.replace(/\s+/g, " ").trim()}"`)).join(" ");
  const open = `<${tag}${attrs ? " " + attrs : ""}`;
  if (VOID_TAGS.has(tag)) return [`${pad}${open} />`];
  const kids = [...node.childNodes].filter((n) => n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim()));
  if (kids.every((n) => n.nodeType === 3)) return [`${pad}${open}>${kids.map((n) => n.textContent.trim()).join(" ")}</${tag}>`];
  return [`${pad}${open}>`, ...kids.flatMap((n) => formatNode(n, depth + 1)), `${pad}</${tag}>`];
}

function snippetOf(sec) {
  const body = sec.querySelector(".ds-comp__body");
  const cells = body.querySelectorAll(".ds-matrix__cell > *");
  const nodes = cells.length ? [...cells] : [...body.children];
  return nodes.map((n) => {
    const c = n.cloneNode(true);
    c.querySelectorAll("svg").forEach((svg) => {
      const name = svg.querySelector("use")?.getAttribute("href")?.replace("#i-", "");
      svg.replaceWith(document.createTextNode(name ? `{${name}}` : ""));
    });
    c.querySelectorAll("[aria-hidden]").forEach((el) => el.removeAttribute("aria-hidden"));
    return formatNode(c, 0).join("\n");
  }).join("\n\n");
}

function renderCode(sec) {
  const toggle = sec.querySelector(".ds-comp__code-btn");
  const lines = sec._code.split("\n");
  const previewLines = 3;
  toggle.hidden = lines.length <= previewLines;
  const pre = sec.querySelector(".ds-comp__code");
  pre.style.maxHeight = `${sec._codeOpen ? lines.length : Math.min(lines.length, previewLines)}lh`;
  toggle.setAttribute("aria-expanded", String(!!sec._codeOpen));
  toggle.querySelector("span").textContent = sec._codeOpen ? "Show less" : "Show more";
  pre.querySelector("code").textContent = sec._code;
  const nums = sec.querySelector(".ds-comp__nums");
  nums.hidden = lines.length === 1;
  nums.textContent = lines.map((_, i) => i + 1).join("\n");
}

function renderSection(sec) {
  const spec = sec._spec;
  sec.querySelector(".ds-comp__body").innerHTML = body(spec, sec._ui);
  sec._code = spec.code || snippetOf(sec);
  renderCode(sec);
  $$(".ds-demo", sec).forEach(replay);
  if (spec.mount) spec.mount(sec);
}

function markCurrent(key) {
  $$(".ds-page-link").forEach((a) => (a.dataset.page === key ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  $(".ds-page-link[aria-current]")?.scrollIntoView({ block: "nearest", inline: "nearest" });
}

function makeSection(spec, sid, heading = spec.title) {
  const ui = { size: spec.size || spec.sizes?.[0]?.[0], state: {}, choice: spec.choices?.[0]?.[1] };
  const sec = document.createElement("section");
  sec.className = "ds-comp";
  sec._spec = spec; sec._ui = ui;
  sec.innerHTML = `${heading == null ? "" : `<h3 class="ds-h3" id="${sid}">${esc(heading)}</h3>`}${spec.description ? `<p class="ds-comp__note">${spec.description}</p>` : ""}<div class="ds-comp__card">${sectionControls({ ...spec, title: heading }, ui)}<div class="ds-comp__stage"><div class="ds-comp__body"></div></div><div class="ds-comp__footer"><div class="ds-comp__code-wrap"><pre class="ds-comp__code" id="${sid}-code"><span class="ds-comp__nums" aria-hidden="true"></span><code></code></pre><button class="round-btn round-btn--outlined round-btn--28 ds-comp__copy" type="button" aria-label="Copy code"><svg class="i i-16" aria-hidden="true"><use href="#i-copy"/></svg></button></div><button type="button" class="ds-comp__code-btn" aria-controls="${sid}-code"><span>Show more</span>${icon("chevron-down")}</button></div></div>${spec.note ? `<p class="ds-comp__note">${spec.note}</p>` : ""}`;
  return sec;
}

/* Show variants first, then any additional sections. */
function renderComponent(id) {
  const c = COMPONENTS.find((x) => x.id === id) || COMPONENTS[0];
  const spec = SPECS[c.id];
  markCurrent(`components/${c.id}`);
  document.title = `Jibble - Design system - ${spec.title}`;
  app.classList.toggle("is-single", !spec.split && !spec.sections);
  main.innerHTML = `<header class="ds-page-head"><div class="ds-page-head__row"><h1 class="ds-h1">${esc(spec.title)}</h1>${pageNav(`#/components/${c.id}`)}</div></header>`;
  const tocLinks = [];
  if (spec.split) {
    /* One section per variant, each with its own sizes and states */
    const lead = spec.note ? `<p class="ds-lead">${spec.note}</p>` : "";
    main.querySelector(".ds-page-head").insertAdjacentHTML("beforeend", lead);
    spec.cols.forEach((col, idx) => {
      const sub = { ...spec, cols: [col], split: false, note: undefined, colOffset: idx };
      const sid = `${c.id}-${slug(col.cap)}`;
      const sec = makeSection(sub, sid, col.cap);
      main.append(sec);
      renderSection(sec);
      tocLinks.push(`<a href="#" data-target="${sid}">${esc(col.cap)}</a>`);
    });
  }
  if (spec.sections) {
    for (const part of spec.sections) {
      const sid = `${c.id}-${slug(part.title)}`;
      const sec = makeSection(part, sid);
      main.append(sec);
      renderSection(sec);
      tocLinks.push(`<a href="#" data-target="${sid}">${esc(part.title)}</a>`);
    }
  }
  if (!spec.split && !spec.sections) {
    const sec = makeSection(spec, c.id, null); /* a lone section needs no heading: the page title says it */
    main.append(sec);
    renderSection(sec);
  }
  /* Right-hand navigation for pages with several sections */
  toc.innerHTML = tocLinks.join("");
  toc.classList.toggle("ds-toc--sections", tocLinks.length > 0);
  observeToc();
}

function renderPage(id) {
  const page = PAGES.find((p) => p.id === id) || PAGES[0];
  markCurrent(page.id);
  toc.classList.remove("ds-toc--sections");
  document.title = `Jibble - Design system - ${page.title}`;
  app.classList.remove("is-single");
  main.innerHTML = `<header class="ds-page-head"><div class="ds-page-head__row"><h1 class="ds-h1">${page.title}</h1>${pageNav(`#/${page.id}`)}</div><p class="ds-lead">${page.lead}</p></header>`;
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
      const sec = makeSection(spec, sid);
      group.append(sec);
      renderSection(sec);
      tocHtml += `<a href="#/${page.id}/${sid}" data-target="${sid}">${esc(spec.title)}</a>`;
    }
    main.append(group);
  }
  toc.innerHTML = tocHtml;
  observeToc();
}

/* Right-hand navigation on component pages */
toc.addEventListener("click", (e) => {
  const link = e.target.closest("a[data-target]");
  if (!link) return;
  e.preventDefault();
  document.getElementById(link.dataset.target)?.closest(".ds-comp")?.scrollIntoView({ behavior: "smooth", block: "start" });
});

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
    $$("[data-size]", sec).forEach((b) => b.setAttribute("aria-selected", String(b === sizeBtn)));
    renderSection(sec);
    return;
  }
  const choiceBtn = e.target.closest("[data-choice]");
  if (sec && choiceBtn) {
    sec._ui.choice = choiceBtn.dataset.choice;
    $$("[data-choice]", sec).forEach((b) => b.setAttribute("aria-selected", String(b === choiceBtn)));
    renderSection(sec);
    return;
  }
  if (sec && e.target.closest(".ds-comp__code-btn")) {
    sec._codeOpen = !sec._codeOpen;
    renderCode(sec);
    return;
  }
  const copyCode = e.target.closest(".ds-comp__copy");
  if (copyCode) {
    const text = sec._code;
    navigator.clipboard?.writeText(text).catch(() => {});
    const use = copyCode.querySelector("use");
    copyCode.classList.add("is-copied");
    use.setAttribute("href", "#i-check");
    copyCode.setAttribute("aria-label", "Code copied");
    clearTimeout(copyCode._reset);
    copyCode._reset = setTimeout(() => {
      copyCode.classList.remove("is-copied");
      use.setAttribute("href", "#i-copy");
      copyCode.setAttribute("aria-label", "Copy code");
    }, 1600);
    toast.textContent = "Copied code";
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toast.hidden = true), 1400);
    return;
  }
  const demo = e.target.closest('[data-demo] button');
  if (demo) {
    const g = demo.closest("[data-demo]");
    const attr = "aria-selected";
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

/* Routing: #/page, #/page/section or #/components/<id>. Old #/primitives/<id> links land on the component. */
function route() {
  const [, pageId = "foundations", sectionId] = location.hash.split("/");
  if (pageId === "primitives" || pageId === "components") {
    const aliases = { "round-button": "button", "count-pill": "count-badge", "pulsing-button": "timer-buttons" };
    const target = aliases[sectionId] ?? sectionId;
    const id = COMPONENTS.some((c) => c.id === target) ? target : COMPONENTS[0].id;
    if (location.hash !== `#/components/${id}`) history.replaceState(null, "", `#/components/${id}`);
    const key = `components/${id}`;
    if (main.dataset.page !== key) { main.dataset.page = key; renderComponent(id); window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
    if (sectionId === "round-button") document.getElementById("button-round-button")?.scrollIntoView();
    return;
  }
  if (main.dataset.page !== pageId) {
    main.dataset.page = pageId;
    renderPage(pageId);
    if (!sectionId) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
  }
  if (sectionId) document.getElementById(sectionId)?.closest(".ds-comp")?.scrollIntoView();
}
window.addEventListener("hashchange", route);
if (!location.hash.startsWith("#/")) history.replaceState(null, "", "#/foundations");
route();
