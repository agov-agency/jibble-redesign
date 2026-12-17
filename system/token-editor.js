// Token editor for /system/. Edits preview live (inline custom properties on :root),
// drafts survive a reload (localStorage), and "Save" writes them to shared/tokens.css
// through the dev-only endpoint in tools/ds-tokens-plugin.js. In a static build it offers "Copy CSS" instead.

const ENDPOINT = "/__ds/tokens";
const DRAFT_KEY = "ds-token-drafts";
const root = document.documentElement;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const icon = (id, cls = "i i-16") => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const store = {
  get() { try { return JSON.parse(localStorage.getItem(DRAFT_KEY)) || {}; } catch { return {}; } },
  set(v) { try { Object.keys(v).length ? localStorage.setItem(DRAFT_KEY, JSON.stringify(v)) : localStorage.removeItem(DRAFT_KEY); } catch {} },
};

/* Base values as written in tokens.css */
function readBase() {
  const base = new Map();
  for (const sheet of document.styleSheets) {
    if (!sheet.href || !sheet.href.includes("/shared/tokens.css")) continue;
    try {
      for (const rule of sheet.cssRules) {
        if (rule.selectorText !== ":root") continue;
        for (const n of rule.style) if (n.startsWith("--")) base.set(n, rule.style.getPropertyValue(n).trim());
      }
    } catch {}
  }
  return base;
}

const GROUPS = [
  ["Colors", (n) => !/^--(text|leading|weight|space|radius|shadow|focus|z|dur|ease|font|tracking|sidebar|topbar|pad)/.test(n)],
  ["Typography", (n) => /^--(text|leading|weight)-|^--font$|^--tracking$/.test(n)],
  ["Spacing", (n) => n.startsWith("--space-")],
  ["Radius", (n) => n.startsWith("--radius")],
  ["Elevation", (n) => n.startsWith("--shadow") || n === "--focus-ring"],
  ["Motion", (n) => /^--(dur|ease)-/.test(n)],
  ["Layers", (n) => n.startsWith("--z-")],
  ["App shell", (n) => /^--(sidebar-w|topbar-h|pad)$/.test(n)],
];
const isHex = (v) => /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(v);

export function initTokenEditor({ openButton, toast }) {
  let base = readBase();
  let drafts = store.get();
  let canSave = false;
  let filter = "";

  const panel = document.createElement("aside");
  panel.className = "drawer ds-editor";
  panel.id = "tokenEditor";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-labelledby", "tokenEditorTitle");
  panel.hidden = true;
  panel.innerHTML = `
    <header class="drawer__head">
      <div><h2 class="drawer__title" id="tokenEditorTitle">Tokens</h2><p class="ds-editor__sub" id="editorMode">Checking save access…</p></div>
      <button class="round-btn drawer__close" type="button" data-close aria-label="Close token editor">${icon("x", "i")}</button>
    </header>
    <div class="ds-editor__search"><label class="field-search">${icon("search")}<input type="search" placeholder="Filter tokens" aria-label="Filter tokens" id="tokenFilter"></label></div>
    <div class="drawer__body ds-editor__body" id="tokenList"></div>
    <footer class="drawer__foot ds-editor__foot">
      <span class="ds-editor__count" id="draftCount" aria-live="polite"></span>
      <button class="btn btn--danger-text btn--36" type="button" id="resetAll">Reset all</button>
      <button class="btn btn--outlined btn--36" type="button" id="copyCss">Copy CSS</button>
      <button class="btn btn--ink btn--36" type="button" id="saveTokens">Save</button>
    </footer>`;
  document.body.append(panel);
  const $ = (s) => panel.querySelector(s);
  const list = $("#tokenList");

  const emit = (name) => document.dispatchEvent(new CustomEvent("ds:tokens-changed", { detail: { name, effective: effective() } }));
  const effective = () => { const m = new Map(base); for (const [n, v] of Object.entries(drafts)) m.set(n, v); return m; };

  function applyAll() {
    for (const n of base.keys()) if (!(n in drafts)) root.style.removeProperty(n);
    for (const [n, v] of Object.entries(drafts)) root.style.setProperty(n, v);
  }

  function setDraft(name, value) {
    const v = value.trim();
    if (!v || v === base.get(name)) { delete drafts[name]; root.style.removeProperty(name); }
    else { drafts[name] = v; root.style.setProperty(name, v); }
    store.set(drafts);
    updateRow(name);
    updateFoot();
    emit(name);
  }

  function rowHtml(name) {
    const v = drafts[name] ?? base.get(name);
    const changed = name in drafts;
    const picker = isHex(v) ? `<input class="ds-editor__color" type="color" value="${esc(v.slice(0, 7))}" data-color="${name}" aria-label="Pick ${name}">` : `<span class="ds-editor__chip" style="--v: var(${name})" data-kind="${GROUPS.find(([, t]) => t(name))?.[0] || ""}"></span>`;
    return `<div class="ds-editor__row${changed ? " is-changed" : ""}" data-row="${name}">
      ${picker}
      <label class="ds-editor__field"><span class="ds-editor__name">${esc(name)}</span><input type="text" value="${esc(v)}" data-input="${name}" spellcheck="false" autocomplete="off"></label>
      <button class="icon-btn" type="button" data-reset="${name}" aria-label="Reset ${name}" title="Reset" ${changed ? "" : "hidden"}>${icon("replay")}</button>
    </div>`;
  }

  function render() {
    const q = filter.toLowerCase();
    let html = "";
    for (const [title, test] of GROUPS) {
      const names = [...base.keys()].filter((n) => test(n) && (!q || n.includes(q) || String(drafts[n] ?? base.get(n)).toLowerCase().includes(q)));
      if (!names.length) continue;
      html += `<section class="ds-editor__group"><h3 class="ds-editor__group-title">${title} <span>${names.length}</span></h3>${names.map(rowHtml).join("")}</section>`;
    }
    list.innerHTML = html || `<p class="ds-editor__empty">No tokens match “${esc(filter)}”.</p>`;
  }

  function updateRow(name) {
    const row = list.querySelector(`[data-row="${CSS.escape(name)}"]`);
    if (!row) return;
    const v = drafts[name] ?? base.get(name);
    row.classList.toggle("is-changed", name in drafts);
    row.querySelector("[data-reset]").hidden = !(name in drafts);
    const text = row.querySelector("[data-input]");
    if (document.activeElement !== text) text.value = v;
    const color = row.querySelector("[data-color]");
    if (color && isHex(v) && document.activeElement !== color) color.value = v.slice(0, 7);
  }

  function updateFoot() {
    const n = Object.keys(drafts).length;
    $("#draftCount").textContent = n ? `${n} changed` : "No changes";
    $("#resetAll").disabled = !n;
    $("#copyCss").disabled = !n;
    $("#saveTokens").disabled = !n || !canSave;
    openButton.querySelector("[data-count]").textContent = n ? String(n) : "";
    openButton.querySelector("[data-count]").hidden = !n;
  }

  /* Events */
  list.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset.input) setDraft(t.dataset.input, t.value);
    if (t.dataset.color) {
      const name = t.dataset.color;
      const cur = drafts[name] ?? base.get(name);
      const alpha = cur.length === 9 ? cur.slice(7) : ""; // keep an existing alpha channel
      setDraft(name, (t.value + alpha).toUpperCase());
      list.querySelector(`[data-input="${CSS.escape(name)}"]`).value = drafts[name] ?? base.get(name);
    }
  });
  list.addEventListener("click", (e) => {
    const r = e.target.closest("[data-reset]");
    if (r) setDraft(r.dataset.reset, base.get(r.dataset.reset));
  });
  $("#tokenFilter").addEventListener("input", (e) => { filter = e.target.value.trim(); render(); });
  $("#resetAll").addEventListener("click", () => {
    drafts = {}; store.set(drafts); applyAll(); render(); updateFoot(); emit(null);
    toast("Changes discarded");
  });
  $("#copyCss").addEventListener("click", () => {
    const css = Object.entries(drafts).map(([n, v]) => `  ${n}: ${v};`).join("\n");
    navigator.clipboard?.writeText(css).catch(() => {});
    toast(`Copied ${Object.keys(drafts).length} declarations`);
  });
  $("#saveTokens").addEventListener("click", async () => {
    const btn = $("#saveTokens");
    btn.disabled = true; btn.textContent = "Saving…";
    try {
      const res = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ changes: drafts }) });
      const { applied = [], rejected = [], error } = await res.json();
      if (!res.ok) throw new Error(error || res.statusText);
      for (const n of applied) { base.set(n, drafts[n]); delete drafts[n]; }
      store.set(drafts);
      // tokens.css now holds the values; drop the inline copies once Vite has swapped the stylesheet.
      setTimeout(() => { applyAll(); render(); updateFoot(); emit(null); }, 600);
      toast(rejected.length ? `Saved ${applied.length}. Not saved: ${rejected.join(", ")}` : `Saved ${applied.length} to tokens.css`);
    } catch (err) {
      toast(`Couldn't save: ${err.message}`);
    } finally {
      btn.textContent = "Save"; updateFoot();
    }
  });

  /* Open / close (non-modal: the page stays usable so changes can be checked on real components) */
  let lastFocus;
  function open() {
    lastFocus = document.activeElement;
    render(); updateFoot();
    panel.hidden = false; panel.classList.remove("is-closing");
    document.body.classList.add("ds-editing");
    openButton.setAttribute("aria-expanded", "true");
    $("#tokenFilter").focus();
  }
  function close() {
    if (panel.hidden) return;
    const done = () => { if (panel.hidden) return; panel.hidden = true; panel.classList.remove("is-closing"); };
    document.body.classList.remove("ds-editing");
    openButton.setAttribute("aria-expanded", "false");
    panel.classList.add("is-closing");
    panel.addEventListener("animationend", done, { once: true });
    setTimeout(done, 300);
    lastFocus?.focus();
  }
  openButton.addEventListener("click", () => (panel.hidden ? open() : close()));
  panel.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) close(); });
  panel.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } });

  /* Can this server save? */
  fetch(ENDPOINT).then((r) => (r.ok ? r.json() : {})).then((j) => j.ok === true).catch(() => false).then((ok) => {
    canSave = ok;
    $("#editorMode").textContent = ok ? "Changes preview live. Save writes them to shared/tokens.css." : "Preview only on this server. Use Copy CSS and paste into shared/tokens.css.";
    updateFoot();
  });

  applyAll();
  updateFoot();
  if (Object.keys(drafts).length) emit(null);
  return { effective };
}
