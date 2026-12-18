/* Overtime bank prototype: Balances and Payouts.
   Illustrative local data in localStorage ("jb-overtime-v1"); members come from the shared time off store
   (shared/time-off-store.js) so names and groups match Time off. Nothing is sent anywhere.

   Model: each member has a ledger of events, all in minutes of banked time off.
     posted   +mins   weekly overtime posted to the bank (parts: minutes per overtime type, ratio applied)
     adjust   ±mins   manual change by an admin
     toil     -mins   time off taken from the bank; status pending | approved | rejected
     payout   -mins   hours paid out instead of taken as time off (also a payout line)
   Available = posted + adjust − approved toil − payouts − pending toil (pending hours are held).
   Payout lines live apart: source "request" (paid out from the balance) or "archive" (left at the yearly reset). */
(() => {
  "use strict";
  const S = window.JibbleTimeOff;
  const $ = s => document.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const icon = (id, cls = "i") => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const TODAY = S.TODAY, THIS_YEAR = +TODAY.slice(0, 4);
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  // ---------- Formatting ----------
  const hm = mins => { const a = Math.round(Math.abs(mins)), h = Math.floor(a / 60), m = a % 60; return `${h}h ${m}m`; };
  const hmShort = mins => { const a = Math.round(Math.abs(mins)), h = Math.floor(a / 60), m = a % 60; return m ? `${h}h ${m}m` : `${h}h`; };
  const signed = mins => (mins > 0 ? "+" : mins < 0 ? "−" : "") + hm(mins);
  const dShort = k => { const d = S.parse(k); return `${d.getDate()} ${MON[d.getMonth()]}`; };
  const dLong = k => { const d = S.parse(k); return `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`; };
  const weekRange = from => { const to = S.addDays(from, 6), a = S.parse(from), b = S.parse(to); return a.getMonth() === b.getMonth() ? `${a.getDate()} – ${b.getDate()} ${MON[b.getMonth()]}` : `${dShort(from)} – ${dShort(to)}`; };
  const mondayOf = k => S.addDays(k, -((S.parse(k).getDay() + 6) % 7));
  const daysBetween = (a, b) => Math.round((S.parse(b) - S.parse(a)) / 864e5);
  const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;

  // ---------- Store ----------
  const KEY = "jb-overtime-v3"; /* v3: seed amounts with odd minutes */
  const DEFAULT_RULE = {
    types: [{ id: "daily", name: "Daily", ratio: 1.5 }, { id: "double", name: "Daily double", ratio: 2 }, { id: "weekly", name: "Weekly", ratio: 1 }, { id: "rest", name: "Rest day", ratio: 2 }, { id: "holiday", name: "Public holiday", ratio: 2 }],
    post: "weekly", unit: "both", dayHours: 8, reset: "payout",
  };
  let seedN = 7;
  const rnd = () => { seedN = (seedN * 16807) % 2147483647; return (seedN - 1) / 2147483646; };
  const pick = arr => arr[Math.floor(rnd() * arr.length)];
  let uid = 0;
  const id = p => `${p}${Date.now().toString(36)}${(uid++).toString(36)}`;

  function seed() {
    const events = [], lines = [];
    const lastMon = S.addDays(mondayOf(TODAY), -7); // last fully posted week
    const admin = "mh";
    S.MEMBERS.forEach((m, i) => {
      if (i % 6 === 5) return; // a few members never had overtime
      let bal = 0;
      for (let w = 45; w >= 0; w--) {
        const from = S.addDays(lastMon, -7 * w);
        if (from.slice(0, 4) !== String(THIS_YEAR) || rnd() > 0.32) continue;
        const parts = {};
        if (rnd() < 0.85) parts.daily = pick([30, 60, 90, 120, 150]) * 1.5;
        if (rnd() < 0.35) parts.weekly = pick([30, 60, 90]);
        if (rnd() < 0.2) parts.double = pick([30, 60]) * 2;
        if (rnd() < 0.12) parts.rest = pick([120, 240]) * 2;
        if (rnd() < 0.08) parts.holiday = pick([120, 240]) * 2;
        const mins = Object.values(parts).reduce((a, b) => a + b, 0);
        if (!mins) continue;
        events.push({ id: id("e"), m: m.id, kind: "posted", at: S.addDays(from, 7), week: from, mins, parts });
        bal += mins;
        if (bal > 600 && rnd() < 0.22) { // took some of it off
          const take = Math.min(bal - 60, pick([195, 270, 480]));
          const day = S.addDays(from, 9);
          if (day < TODAY) { events.push({ id: id("e"), m: m.id, kind: "toil", status: "approved", at: S.addDays(day, -5), from: day, to: day, mins: -take, unit: take >= 480 ? "days" : "hours" }); bal -= take; }
        }
        if (bal > 600 && rnd() < 0.3) { // paid out
          const pay = pick([225, 345, 450]), at = S.addDays(from, 8);
          if (at <= TODAY) {
            const e = { id: id("e"), m: m.id, kind: "payout", at, mins: -pay };
            events.push(e); bal -= pay;
            lines.push({ id: id("p"), m: m.id, source: "request", created: at, mins: pay, status: at < S.addDays(TODAY, -17) || rnd() < 0.4 ? "paid" : "due", ev: e.id });
            if (lines.at(-1).status === "paid") lines.at(-1).paidAt = S.addDays(at, 4) > TODAY ? TODAY : S.addDays(at, 4);
          }
        }
      }
      if (i % 3 !== 2 && bal > 300) { // a payment request in the last ten weeks
        const pay = Math.min(bal - 60, pick([165, 255, 375, 450])), at = S.addDays(TODAY, -((i * 7) % 70) - 1);
        const e = { id: id("e"), m: m.id, kind: "payout", at, mins: -pay };
        events.push(e); bal -= pay;
        const paid = at < S.addDays(TODAY, -14) || i % 2 === 0;
        lines.push({ id: id("p"), m: m.id, source: "request", created: at, mins: pay, status: paid ? "paid" : "due", ev: e.id, ...(paid ? { paidAt: S.addDays(at, 3) > TODAY ? TODAY : S.addDays(at, 3) } : {}) });
      }
      if (i % 7 === 2) { events.push({ id: id("e"), m: m.id, kind: "adjust", at: S.addDays(TODAY, -30 - i), mins: 120, note: "Birthday gift", by: admin }); bal += 120; }
      if (i % 5 === 1 && bal > 300) { // pending request, held
        const day = S.addDays(TODAY, 6 + i);
        events.push({ id: id("e"), m: m.id, kind: "toil", status: "pending", at: S.addDays(TODAY, -2), from: day, to: day, mins: -Math.min(pick([135, 195, 285]), bal - 60), unit: "hours", note: "Family appointment" });
      }
      if (i % 4 === 0) lines.push({ id: id("p"), m: m.id, source: "archive", sub: "Remaining balance", created: `${THIS_YEAR}-01-01`, mins: pick([300, 450, 600, 765]), status: "paid" });
      if (i % 9 === 3) lines.push({ id: id("p"), m: m.id, source: "archive", sub: "Cancelled time off request", created: S.addDays(TODAY, -3 - i), mins: pick([240, 480]), status: "due", info: `Time off from last year's bank, cancelled after the reset.` });
    });
    return { rule: structuredClone(DEFAULT_RULE), events, lines, lastPosted: lastMon };
  }
  let db;
  try { db = JSON.parse(localStorage.getItem(KEY)); } catch { db = null; }
  if (!db || !db.events) db = seed();
  /* Requests to take banked time off now live in Time off (policy "Overtime Bank"); drop the old local pending ones. */
  db.events = db.events.filter(e => !(e.kind === "toil" && e.status === "pending"));
  const otRequests = mid => S.requests.filter(r => r.policy === "overtime" && r.m === mid && (r.status === "pending" || r.status === "approved"));
  const reqMins = r => r.mins || Math.round(S.days(r) * db.rule.dayHours * 60);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* storage unavailable */ } render(); };

  const memberById = idv => S.MEMBERS.find(m => m.id === idv);
  const groupName = g => S.GROUPS.find(x => x.id === g)?.name || "";
  const typeById = t => db.rule.types.find(x => x.id === t);
  const cycleStart = `${THIS_YEAR}-01-01`, resetDay = `${THIS_YEAR + 1}-01-01`;

  function balance(mid) {
    const b = { posted: 0, adjust: 0, toil: 0, payout: 0, pending: 0, used: 0, usedToil: 0, usedPaid: 0, last: null, byType: {} };
    for (const e of db.events) {
      if (e.m !== mid) continue;
      if (e.kind === "posted") { b.posted += e.mins; if (!b.last || e.week > b.last) b.last = e.week; for (const [t, v] of Object.entries(e.parts)) b.byType[t] = (b.byType[t] || 0) + v; }
      else if (e.kind === "adjust") { b.adjust += e.mins; const t = e.type || "daily"; b.byType[t] = (b.byType[t] || 0) + e.mins; }
      else if (e.kind === "payout") { b.payout -= e.mins; if (e.at >= cycleStart) { b.used -= e.mins; b.usedPaid -= e.mins; } }
      else if (e.kind === "toil") {
        if (e.status === "approved") { b.toil -= e.mins; if (e.from >= cycleStart) { b.used -= e.mins; b.usedToil -= e.mins; } }
        else if (e.status === "pending") b.pending -= e.mins;
      }
    }
    for (const r of otRequests(mid)) {
      const mins = reqMins(r);
      if (r.status === "pending") b.pending += mins;
      else { b.toil += mins; if (r.from >= cycleStart) { b.used += mins; b.usedToil += mins; } }
    }
    b.available = b.posted + b.adjust - b.toil - b.payout - b.pending;
    /* What's left per overtime type: time off, payouts and holds are drawn from the types in rule order
       (Daily first), so the breakdown always adds up to Available. */
    let draw = b.toil + b.payout + b.pending;
    b.left = db.rule.types.map(t => { const have = Math.max(0, b.byType[t.id] || 0), take = Math.min(have, draw); draw -= take; return [t.name, have - take]; });
    return b;
  }

  // ---------- Prefs, state ----------
  const state = {
    view: "balances",
    balQ: "", bgrp: new Set(), pendingOnly: false, balSort: { key: "name", dir: "asc" },
    period: "month", anchor: TODAY, payQ: "", pgrp: new Set(), src: new Set(), st: new Set(), paySort: { key: "created", dir: "desc" },
    sel: new Set(),
  };
  const bannerKey = "jb-ot-banner-" + resetDay;

  // ---------- Menus (same behaviour as Time off) ----------
  let openMenu = null;
  function toggleMenu(btn, menu) {
    const was = openMenu && openMenu.menu === menu;
    closeMenus(false);
    if (was) return;
    menu.hidden = false; btn.setAttribute("aria-expanded", "true"); openMenu = { btn, menu };
    menu.style.translate = "";
    const r = menu.getBoundingClientRect();
    if (r.right > innerWidth - 8) menu.style.translate = `${innerWidth - 8 - r.right}px 0`;
    menu.querySelector("input, button")?.focus();
  }
  function closeMenus(refocus) {
    if (!openMenu) return;
    openMenu.menu.hidden = true; openMenu.btn.setAttribute("aria-expanded", "false");
    if (refocus) openMenu.btn.focus();
    openMenu = null;
  }
  document.addEventListener("click", e => { if (openMenu && !openMenu.menu.contains(e.target) && !openMenu.btn.contains(e.target)) closeMenus(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && openMenu) { e.preventDefault(); closeMenus(true); } });

  /* Multi-select filter: btn + menu ids share a prefix; opts() → [{id, name}] */
  function multiFilter(prefix, set, opts, onChange) {
    const btn = $(`#${prefix}Btn`), menu = $(`#${prefix}Menu`), count = $(`#${prefix}Count`);
    const paint = () => {
      count.hidden = !set.size; count.textContent = set.size;
      menu.innerHTML = opts().map(o => `<label class="menu__opt"><input type="checkbox" data-v="${esc(o.id)}" ${set.has(o.id) ? "checked" : ""}><span class="box">${icon("check")}</span>${esc(o.name)}</label>`).join("");
    };
    btn.addEventListener("click", () => toggleMenu(btn, menu));
    menu.addEventListener("change", e => {
      const v = e.target.dataset.v; if (v == null) return;
      e.target.checked ? set.add(v) : set.delete(v);
      onChange(); paint();
      $$("[data-v]", menu).find(x => x.dataset.v === v)?.focus();
    });
    return paint;
  }

  // ---------- Drawers, toast, tooltip ----------
  const D = window.JibbleTimeOffDetail, toast = D.toast;
  const drawers = D.drawers({ beforeShow: () => { closeMenus(false); tip.hidden = true; } });
  const tip = $("#tooltip");
  function showTip(t) {
    const text = t.dataset.tip, rows = t.dataset.tipRows; if (!text && !rows) return;
    if (rows) { tip.classList.add("tooltip--rows"); tip.innerHTML = `<dl>${JSON.parse(rows).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`; }
    else { tip.classList.remove("tooltip--rows"); tip.textContent = text; }
    tip.hidden = false;
    tip.style.left = "0px"; tip.style.top = "0px";
    const r = t.getBoundingClientRect(), b = tip.getBoundingClientRect();
    let x = r.left + r.width / 2 - b.width / 2; x = Math.min(Math.max(8, x), innerWidth - b.width - 8);
    let y = r.top - b.height - 8; if (y < 68) y = r.bottom + 8;
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  document.addEventListener("mouseover", e => { const t = e.target.closest("[data-tip], [data-tip-rows]"); if (t) showTip(t); else tip.hidden = true; });
  document.addEventListener("focusin", e => { const t = e.target.closest("[data-tip], [data-tip-rows]"); if (t) showTip(t); else tip.hidden = true; });
  document.addEventListener("scroll", () => { tip.hidden = true; }, true);

  function roving(group, sel, onPick) {
    group.addEventListener("click", e => { const b = e.target.closest(sel); if (b) pickR(b); });
    group.addEventListener("keydown", e => {
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
      e.preventDefault();
      const items = $$(sel, group), i = items.indexOf(document.activeElement);
      const n = items[(i + (["ArrowRight", "ArrowDown"].includes(e.key) ? 1 : -1) + items.length) % items.length];
      pickR(n); n.focus();
    });
    function pickR(b) { setRadio(group, sel, x => x === b); onPick(b); }
  }
  const setRadio = (group, sel, match) => $$(sel, group).forEach(x => { const on = match(x); x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; });

  // ---------- Sortable headers ----------
  function th(label, key, sort, { num = false, tipText = "" } = {}) {
    const dir = sort.key === key ? sort.dir : null;
    const ic = icon(dir === "asc" ? "chevron-up" : dir === "desc" ? "chevron-down" : "sort");
    const lbl = tipText ? `<span class="th-hint" data-tip="${esc(tipText)}">${label}</span>` : label;
    return `<th scope="col" class="${num ? "c-num" : ""}" ${dir ? `aria-sort="${dir === "asc" ? "ascending" : "descending"}"` : ""}><button type="button" class="sort" data-sort="${key}" ${dir ? `data-dir="${dir}"` : ""}>${num ? ic + lbl : lbl + ic}</button></th>`;
  }
  function flip(sort, key, defDir = "desc") { if (sort.key === key) sort.dir = sort.dir === "asc" ? "desc" : "asc"; else { sort.key = key; sort.dir = defDir; } }
  const cmp = (a, b, dir) => (a < b ? -1 : a > b ? 1 : 0) * (dir === "asc" ? 1 : -1);

  // ---------- Routing ----------
  const VIEWS = ["balances", "payouts"];
  const viewEl = x => $("#view" + x[0].toUpperCase() + x.slice(1));
  let routed = false;
  /* A tab switch: the tabs answer at once, the content changes with the page transition (shared/spa-router.js). */
  function route() {
    const v = (location.hash.match(/^#\/(\w+)/) || [])[1], next = VIEWS.includes(v) ? v : "balances";
    if (routed && next !== state.view && window.jbSwapView) {
      VIEWS.forEach(x => $(`#viewTabs [data-view="${x}"]`).setAttribute("aria-selected", x === next));
      return jbSwapView(viewEl(state.view), () => { routeNow(); return viewEl(state.view); });
    }
    routeNow();
  }
  function routeNow() {
    routed = true;
    const v = (location.hash.match(/^#\/(\w+)/) || [])[1];
    state.view = VIEWS.includes(v) ? v : "balances";
    VIEWS.forEach(x => {
      const tab = $(`#viewTabs [data-view="${x}"]`), on = x === state.view;
      tab.setAttribute("aria-selected", on); tab.tabIndex = on ? 0 : -1;
      $("#view" + x[0].toUpperCase() + x.slice(1)).hidden = !on;
    });
    document.title = `Jibble - Overtime bank · ${state.view === "balances" ? "Balances" : "Payouts"}`;
    closeMenus(false);
    render();
  }
  addEventListener("hashchange", route);
  $("#viewTabs").addEventListener("keydown", e => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    location.hash = "#/" + VIEWS[(VIEWS.indexOf(state.view) + 1) % 2];
    requestAnimationFrame(() => $(`#viewTabs [data-view="${state.view}"]`).focus());
  });

  function render() {
    const due = db.lines.filter(l => l.status === "due").length;
    $("#dueCount").hidden = !due; $("#dueCount").textContent = due; $("#dueCount").setAttribute("aria-label", `${due} due`);
    if (state.view === "balances") renderBalances(); else renderPayouts();
  }

  // ============ Balances ============
  const banked = () => S.MEMBERS.filter(m => db.events.some(e => e.m === m.id));
  function balRows() {
    const q = state.balQ.trim().toLowerCase();
    return banked().map(m => ({ m, b: balance(m.id) })).filter(({ m, b }) =>
      (!q || m.name.toLowerCase().includes(q)) && (!state.bgrp.size || state.bgrp.has(m.group)) && (!state.pendingOnly || b.pending > 0));
  }
  const paintBgrp = JibbleOrgFilter.mount($("#bgrpFilter"), { kind: "groups", set: state.bgrp, onChange: () => renderBalances(), toggle: toggleMenu });
  function renderBanner() {
    const el = $("#balBanner"), pend = banked().filter(m => balance(m.id).pending > 0).length, days = daysBetween(TODAY, resetDay);
    const resetTxt = db.rule.reset === "payout" ? "Unused hours are added to Payouts as due." : db.rule.reset === "carry" ? "Unused hours carry over to next year." : "Unused hours expire.";
    if (pend) {
      el.className = "ot-banner is-warn"; el.hidden = false;
      el.innerHTML = `${icon("warning", "i i-24")}<span class="ot-banner__text"><strong>${plural(pend, "member has", "members have")} pending time off from the bank.</strong> Approve or reject ${pend === 1 ? "it" : "them"} before ${dShort(resetDay)}; balances can’t reset while requests are pending.</span><a class="btn btn--ghost btn--36" id="bannerShow" href="../timeoff/index.html?status=pending&policy=overtime#/requests">Review requests<svg class="i i-16" aria-hidden="true"><use href="#i-arrow-right"/></svg></a>`;
    } else if (!localStorage.getItem(bannerKey)) {
      el.className = "ot-banner"; el.hidden = false;
      el.innerHTML = `${icon("info", "i i-24")}<span class="ot-banner__text"><strong>Balances reset in ${plural(days, "day")}.</strong> On ${dLong(resetDay)}, available hours return to 0. ${resetTxt}</span><button type="button" class="round-btn round-btn--36" id="bannerClose" aria-label="Dismiss" title="Dismiss">${icon("x", "i i-16")}</button>`;
    } else el.hidden = true;
  }
  $("#balBanner").addEventListener("click", e => {
    if (e.target.closest("#bannerClose")) { try { localStorage.setItem(bannerKey, "1"); } catch { /* */ } renderBanner(); }
  });
  const tipRows = rows => esc(JSON.stringify(rows));
  const rowsLabel = rows => rows.map(([k, v]) => `${k} ${v}`).join(", ");
  /* Summary cards (Figma 6556:66154): label, figure (28px hours + 16px minutes), caption with the change in green,
     and a 138×15 line chart bottom-right, level with the caption.
     weekly(): totals at the end of each of the last WEEKS weeks, walked back from today's figure by each week's net flow. */
  const WEEKS = 12;
  function weekly(now, flow) {
    const mon = mondayOf(TODAY), edge = k => k >= WEEKS - 1 ? "9999" : S.addDays(mon, -7 * (WEEKS - 2 - k));
    const pts = [now];
    for (let k = WEEKS - 2; k >= 0; k--) {
      const net = db.events.filter(e => e.at >= edge(k) && e.at < edge(k + 1)).reduce((a, e) => a + flow(e), 0);
      pts.unshift(Math.max(0, pts[0] - net));
    }
    return pts;
  }
  const bigHm = mins => { const a = Math.round(Math.abs(mins)), h = Math.floor(a / 60), m = a % 60; return `${h.toLocaleString("en-US")}h<span class="stat-card__unit">${m}m</span>`; };
  const tipMark = rows => `<span class="tip-mark" data-tip-rows="${tipRows(rows)}" tabindex="0" role="img" aria-label="${esc(rowsLabel(rows))}">${icon("info", "i")}</span>`;
  /* Caption: the change in green when it grew, then plain context */
  function delta(pts, suffix) {
    const d = pts.at(-1) - pts.at(-2);
    return d ? `<span class="${d > 0 ? "is-up" : "is-down"}">${d > 0 ? "+" : "−"}${hmShort(d)}</span> ${suffix}` : `No change ${suffix}`;
  }
  /* Smoothed line (Catmull-Rom → Bézier), 1.4px stroke, 2.4px end dot, no fill: same drawing as the Figma line chart.
     The chart stretches from the top of the figure to the bottom of the caption, so the line is drawn in a 0–100 box
     (non-scaling stroke) and the dot is an HTML element, which keeps it round at any height. */
  function spark(pts) {
    const W = 100, H = 100, lo = Math.min(...pts), hi = Math.max(...pts), span = hi - lo, PAD = 4;
    const xy = pts.map((v, i) => [(i * W) / (pts.length - 1), span ? PAD + (1 - (v - lo) / span) * (H - 2 * PAD) : H / 2]);
    let d = `M${xy[0][0].toFixed(2)} ${xy[0][1].toFixed(2)}`;
    for (let i = 0; i < xy.length - 1; i++) {
      const p0 = xy[i - 1] || xy[i], p1 = xy[i], p2 = xy[i + 1], p3 = xy[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1.map(n => n.toFixed(2)).join(" ")} ${c2.map(n => n.toFixed(2)).join(" ")} ${p2.map(n => n.toFixed(2)).join(" ")}`;
    }
    return `<span class="stat-card__chart" aria-hidden="true"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${d}"/></svg><span class="stat-card__dot" style="top: ${xy.at(-1)[1].toFixed(1)}%"></span></span>`;
  }
  /* Grid: label across the top; figure and caption on the left; chart on the right from the figure's top to the caption's bottom */
  function trendCard(label, value, caption, pts) {
    return `<div class="stat-card"><span class="stat-card__label">${label}</span><span class="stat-card__value">${value}</span><span class="stat-card__caption">${caption}</span>${pts ? spark(pts) : ""}</div>`;
  }
  function renderBalances() {
    renderBanner();
    const all = banked().map(m => balance(m.id));
    const sum = k => all.reduce((a, b) => a + b[k], 0);
    const avail = weekly(sum("available"), e => e.kind === "posted" || e.kind === "adjust" || e.kind === "payout" || (e.kind === "toil" && e.status !== "rejected") ? e.mins : 0);
    const used = weekly(sum("used"), e => (e.kind === "payout" && e.at >= cycleStart) || (e.kind === "toil" && e.status === "approved" && e.from >= cycleStart) ? -e.mins : 0);
    const pendN = banked().reduce((n, m) => n + db.events.filter(e => e.m === m.id && e.kind === "toil" && e.status === "pending").length + otRequests(m.id).filter(r => r.status === "pending").length, 0);
    const lp = S.parse(db.lastPosted), lpEnd = S.parse(S.addDays(db.lastPosted, 6));
    const lastWeek = lp.getMonth() === lpEnd.getMonth() ? `${lp.getDate()} – ${lpEnd.getDate()}<span class="stat-card__unit">${MON[lpEnd.getMonth()]}</span>` : weekRange(db.lastPosted);
    $("#balStats").innerHTML = trendCard("Available", bigHm(sum("available")), delta(avail, "last week"), avail)
      + trendCard("Pending", bigHm(sum("pending")), pendN ? `<a class="stat-card__go" href="../timeoff/index.html?status=pending&policy=overtime#/requests" aria-label="Review ${plural(pendN, "pending request")} in Time off">${plural(pendN, "request")}${icon("arrow-right", "i")}</a>` : "No requests", null)
      + trendCard("Used this cycle", bigHm(sum("used")) + tipMark([["Time off", hmShort(sum("usedToil"))], ["Paid", hmShort(sum("usedPaid"))]]), delta(used, "this week"), used)
      + trendCard("Last posted", lastWeek, `Reset cycle: ${dShort(cycleStart)} – ${dShort(S.addDays(resetDay, -1))}`, null);
    const rows = balRows(), s = state.balSort;
    const val = r => ({ name: r.m.name, available: r.b.available, pending: r.b.pending, used: r.b.used, last: r.b.last || "" })[s.key];
    rows.sort((a, b) => cmp(val(a), val(b), s.dir) || a.m.name.localeCompare(b.m.name));
    $("#balHead").innerHTML = `<tr>${th(`Member (${rows.length})`, "name", s)}${th("Available", "available", s)}${th("Pending", "pending", s)}${th("Used this cycle", "used", s)}${th("Last posted", "last", s)}<th scope="col" class="c-acts"><span class="sr-only">Actions</span></th></tr>`;
    $("#balBody").innerHTML = rows.map(({ m, b }) => {
      const availRows = b.left.map(([k, v]) => [k, hmShort(v)]), usedRows = [["Time off", hmShort(b.usedToil)], ["Paid", hmShort(b.usedPaid)]];
      const mark = rows => `<span class="tip-mark" data-tip-rows="${tipRows(rows)}" tabindex="0" role="img" aria-label="${esc(rowsLabel(rows))}">${icon("info", "i")}</span>`;
      return `<tr data-m="${m.id}">
        <td>${JibbleMember.cell({ name: m.name, pos: groupName(m.group) }, { me: m.id === S.ME })}</td>
        <td><span class="ot-v${b.available < 0 ? " is-neg" : !b.available ? " is-zero" : ""}">${b.available < 0 ? "−" : ""}${hm(b.available)}${mark(availRows)}</span></td>
        <td><span class="ot-v${b.pending ? "" : " is-zero"}">${hm(b.pending)}</span></td>
        <td><span class="ot-v${b.used ? "" : " is-zero"}">${hm(b.used)}${mark(usedRows)}</span></td>
        <td>${b.last ? weekRange(b.last) : `<span class="ot-v is-zero">–</span>`}</td>
        <td class="c-acts"><span class="row-acts">
          <button class="round-btn round-btn--36" data-act="adjust" aria-label="Adjust ${esc(m.name)}’s overtime bank" title="Adjust overtime bank">${icon("pencil")}</button>
          <button class="round-btn round-btn--36" data-act="history" aria-label="${esc(m.name)}’s balance history" title="Balance history">${icon("history")}</button>
        </span></td></tr>`;
    }).join("");
    const filtered = state.balQ || state.bgrp.size || state.pendingOnly;
    $("#balEmpty").hidden = !!rows.length;
    $("#balTable").closest(".tbl-wrap").hidden = !rows.length;
    $("#balEmpty").innerHTML = filtered ? `<strong>No members match</strong>Try another name or group.` : `<strong>No overtime banked yet</strong>Overtime is posted here every ${db.rule.post === "weekly" ? "Monday" : "month"} once members work past their schedule.`;
    $("#pendingChip").hidden = !state.pendingOnly;
    $("#balClear").hidden = !filtered;
    paintBgrp();
  }
  $("#balSearch").addEventListener("input", e => { state.balQ = e.target.value; renderBalances(); });
  $("#pendingChip").addEventListener("click", () => { state.pendingOnly = false; renderBalances(); $("#balSearch").focus(); });
  $("#balClear").addEventListener("click", () => { state.balQ = ""; $("#balSearch").value = ""; window.fieldSearchSync?.($("#balSearch")); state.bgrp.clear(); state.pendingOnly = false; renderBalances(); $("#balSearch").focus(); });
  $("#balHead").addEventListener("click", e => { const b = e.target.closest("[data-sort]"); if (!b) return; flip(state.balSort, b.dataset.sort, b.dataset.sort === "name" ? "asc" : "desc"); renderBalances(); $(`#balHead [data-sort="${b.dataset.sort}"]`).focus(); });
  $("#balBody").addEventListener("click", e => {
    const tr = e.target.closest("tr[data-m]"); if (!tr) return;
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act === "adjust") openAdjust(tr.dataset.m); else openHistory(tr.dataset.m);
  });

  // ---------- History drawer ----------
  let histM = null;
  function histItem(e) {
    const by = e.by ? memberById(e.by)?.name : null;
    const amt = v => `<b class="${v > 0 ? "is-pos" : v < 0 ? "is-neg" : ""}">${signed(v)}</b>`;
    let title = "", body = "", acts = "";
    if (e.kind === "posted") {
      title = `Overtime posted (${weekRange(e.week)})`;
      body = `<span class="hist__amt">${Object.entries(e.parts).map(([t, v]) => `${esc(typeById(t)?.name || t)} ${amt(v)}`).join(" · ")}</span>`;
    } else if (e.kind === "adjust") {
      title = `Balance adjusted${by ? ` by ${esc(by)}` : ""}`;
      body = `<span class="hist__amt">${amt(e.mins)}</span>${e.note ? `<span class="hist__note">${esc(e.note)}</span>` : ""}`;
    } else if (e.kind === "payout") {
      title = "Paid out";
      body = `<span class="hist__amt">${amt(e.mins)}</span>`;
    } else {
      const when = e.from === e.to ? dLong(e.from) : `${dShort(e.from)} – ${dLong(e.to)}`;
      title = { pending: "Time off requested · Pending", approved: "Time off from the bank", rejected: "Time off rejected" }[e.status];
      body = `<span class="hist__amt">${e.status === "rejected" ? `<s>${hm(e.mins)}</s> returned` : amt(e.mins)}${e.status === "pending" ? " held" : ""} · ${esc(when)}</span>${e.note ? `<span class="hist__note">${esc(e.note)}</span>` : ""}`;
      if (e.req) acts = `<a class="link-btn hist__link" href="../timeoff/index.html?status=${e.status}&policy=overtime#/requests">View in Time off</a>`;
      else if (e.status === "pending") acts = `<span class="hist__acts"><button type="button" class="btn btn--outlined btn--36" data-dec="rejected" data-e="${e.id}">Reject</button><button type="button" class="btn btn--positive btn--36" data-dec="approved" data-e="${e.id}">${icon("check", "i i-16")}Approve</button></span>`;
    }
    return `<li><span class="hist__head"><span class="hist__title">${title}</span><span class="hist__meta">${dLong(e.at)}</span></span>${body}${acts}</li>`;
  }
  function renderHistory() {
    const m = memberById(histM);
    $("#histTitle").textContent = `Balance history · ${m.name}`;
    const fromTimeOff = otRequests(histM).map(r => ({ id: r.id, req: true, m: r.m, kind: "toil", status: r.status, at: r.created, from: r.from, to: r.to, mins: -reqMins(r), note: r.note }));
    const list = db.events.filter(e => e.m === histM).concat(fromTimeOff).sort((a, b2) => (b2.at.localeCompare(a.at)) || (a.kind === "toil" ? -1 : 1));
    $("#histBody").innerHTML = (list.length ? `<ul class="hist">${list.map(histItem).join("")}</ul>` : `<p class="panel-note">No history yet.</p>`);
  }
  function openHistory(mid) { histM = mid; renderHistory(); drawers.show($("#histDrawer"), "[data-dec]"); }
  $("#histBody").addEventListener("click", e => {
    const b = e.target.closest("[data-dec]"); if (!b) return;
    const ev = db.events.find(x => x.id === b.dataset.e), m = memberById(ev.m);
    ev.status = b.dataset.dec; ev.decidedAt = TODAY;
    save(); renderHistory();
    toast(`${b.dataset.dec === "approved" ? "Approved" : "Rejected"} ${m.name}’s time off (${hm(ev.mins)}).`, "Undo", () => { ev.status = "pending"; delete ev.decidedAt; save(); if (drawers.current() === $("#histDrawer")) renderHistory(); });
    ($("#histBody [data-dec]") || $("#histDrawer [data-close]")).focus();
  });

  // ---------- Adjust drawer ----------
  let adjM = null;
  const adjType = $("#adjType");
  enhanceDropdownSelect(adjType);
  JibbleNum.enhance($("#adjHours"));
  function syncAdjust() {
    const t = typeById(adjType.value), h = parseFloat($("#adjHours").value) || 0;
    $("#adjRatio").textContent = t ? `TOIL ratio ×${t.ratio}` : "";
    const total = Math.round(h * 60 * (t?.ratio || 1));
    $("#adjTotal").innerHTML = total ? `Total <strong>${signed(total)}</strong>` : "";
    return total;
  }
  function openAdjust(mid) {
    adjM = mid;
    const m = memberById(mid), b = balance(mid);
    $("#adjSub").textContent = m.name;
    adjType.innerHTML = db.rule.types.map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join("");
    adjType.value = db.rule.types[0].id; adjType._sync();
    $("#adjHours").value = 1; $("#adjNote").value = ""; $("#adjError").hidden = true;
    syncAdjust();
    drawers.show($("#adjDrawer"), "#adjType + .dd .dd__btn");
  }
  $("#adjForm").addEventListener("input", syncAdjust);
  $("#adjForm").addEventListener("change", syncAdjust);
  $("#adjForm").addEventListener("submit", e => {
    e.preventDefault();
    const h = parseFloat($("#adjHours").value), err = $("#adjError");
    if (!h || Math.abs(h) > 200 || (h * 4) % 1) { err.textContent = "Enter hours from −200 to 200 (not 0), in quarter hours. Use a minus to deduct."; err.hidden = false; $("#adjHours").focus(); return; }
    const total = syncAdjust(), b = balance(adjM);
    if (total < 0 && b.available + total < 0) { err.textContent = `${memberById(adjM).name} has ${hm(b.available)} available. Deduct less, or deduct the full amount.`; err.hidden = false; $("#adjHours").focus(); return; }
    const ev = { id: id("e"), m: adjM, kind: "adjust", at: TODAY, mins: total, type: adjType.value, note: $("#adjNote").value.trim(), by: S.ME };
    db.events.push(ev); save();
    drawers.hide();
    toast(`Overtime bank updated for ${memberById(adjM).name} (${signed(total)}).`, "Undo", () => { db.events = db.events.filter(x => x !== ev); save(); });
  });

  // ---------- Add time off (TOIL) drawer ----------
  const T = { m: $("#tMember"), from: $("#tFrom"), to: $("#tTo"), date: $("#tDate"), hours: $("#tHours"), half: $("#tHalf"), note: $("#tNote") };
  enhanceDropdownSelect(T.m);
  enhanceDateInput(T.from, "Start date"); enhanceDateInput(T.to, "End date"); enhanceDateInput(T.date, "Date");
  JibbleNum.enhance(T.hours);
  let tOpen = true; /* "Overtime hours used" breakdown, open by default (Figma 6471:99820) */
  let tUnit = "hours";
  const unitOf = () => db.rule.unit === "both" ? tUnit : db.rule.unit;
  function toilDraft() {
    const u = unitOf(), dayM = db.rule.dayHours * 60;
    if (u === "hours") {
      const h = parseFloat(T.hours.value) || 0;
      return { u, from: T.date.value, to: T.date.value, mins: Math.round(h * 60), days: 0, h };
    }
    const from = T.from.value, to = T.to.value && T.to.value > from ? T.to.value : from;
    const single = to === from;
    const days = from ? (single && T.half.checked ? 0.5 : S.workdays(from, to, null)) : 0;
    return { u, from, to, days, mins: Math.round(days * dayM), single };
  }
  function syncToil() {
    const u = unitOf();
    $("#tUnitField").hidden = db.rule.unit !== "both"; /* hide the switch when only one unit is allowed (Figma note) */
    $("#tHoursRow").hidden = u !== "hours"; $("#tDaysRow").hidden = u !== "days"; $("#tHalfRow").hidden = u !== "days";
    setRadio($("#tUnit"), ".tabs__tab", x => x.dataset.unit === tUnit);
    const d = toilDraft();
    if (u === "days") { T.half.disabled = !d.single; if (!d.single) T.half.checked = false; if (T.from.value) T.to.min = T.from.value; }
    const mid = T.m.value, b = mid ? balance(mid) : null;
    $("#tAvail").textContent = b ? `${hm(b.available)} available` : "";
    const sum = $("#tSummary");
    if (!b || !d.from || !d.mins) { sum.hidden = true; return null; }
    sum.hidden = false;
    const left = b.available - d.mins, over = left < 0, dayM = db.rule.dayHours * 60;
    const fmtD = v => `${+v.toFixed(2)} ${v === 1 ? "day" : "days"}`;
    const head = u === "days" ? `Days off: <b>${fmtD(d.days)}</b>` : `Time off: <b>${hmShort(d.mins)}</b>`;
    if (over) {
      sum.innerHTML = `<p>${head}</p><p class="ot-use__warn">Not enough overtime: this needs ${hm(d.mins)}, and ${esc(memberById(mid).name)} has ${hm(b.available)} available.</p>`;
      return { d, over };
    }
    // Draw the hours from each overtime type in rule order (Daily first), as Available does.
    let need = d.mins;
    const used = b.left.map(([name, have], i) => { const take = Math.min(have, need); need -= take; return { name, ratio: db.rule.types[i].ratio, take, rest: have - take }; });
    const rows = used.filter(r => r.take);
    const leftRows = used.map(r => [r.name, hmShort(r.rest)]);
    sum.innerHTML = `<p>${head}</p>
      <button type="button" class="ot-use__toggle" aria-expanded="${tOpen}" aria-controls="tUseTbl">Overtime hours used: <b>${hm(d.mins)}</b>${icon(tOpen ? "chevron-up" : "chevron-down", "i i-16")}</button>
      <div class="ot-use__tbl" id="tUseTbl" ${tOpen ? "" : "hidden"}><table>
        <thead><tr><th scope="col">Overtime type</th><th scope="col">Overtime hours</th>${u === "days" ? `<th scope="col">Day off</th>` : ""}</tr></thead>
        <tbody>${rows.map(r => `<tr><td>${esc(r.name)} <span class="ot-use__ratio">(×${r.ratio})</span></td><td>${hm(r.take)}</td>${u === "days" ? `<td><b>${fmtD(r.take / dayM)}</b></td>` : ""}</tr>`).join("")}</tbody>
      </table></div>
      <p class="ot-v">Overtime left: <b>${hmShort(left)}</b><span class="tip-mark" data-tip-rows="${tipRows(leftRows)}" tabindex="0" role="img" aria-label="${esc(rowsLabel(leftRows))}">${icon("info", "i")}</span></p>`;
    return { d, over };
  }
  function openToil(mid) {
    const members = banked();
    T.m.innerHTML = `<option value="">Select a member</option>` + members.map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join("");
    T.m.value = mid || ""; T.m._sync();
    T.date.value = TODAY; T.hours.value = 2; T.from.value = TODAY; T.to.value = ""; T.half.checked = false; T.note.value = "";
    [T.date, T.from, T.to].forEach(x => x._sync?.());
    tUnit = db.rule.unit === "days" ? "days" : "hours";
    $("#toilError").hidden = true;
    syncToil();
    drawers.show($("#toilDrawer"), mid ? "#tUnit [aria-selected='true'], #tHours" : "#tMember + .dd .dd__btn");
  }
  roving($("#tUnit"), ".tabs__tab", b => { tUnit = b.dataset.unit; syncToil(); });
  $("#tSummary").addEventListener("click", e => { if (e.target.closest(".ot-use__toggle")) { tOpen = !tOpen; syncToil(); $("#tSummary .ot-use__toggle").focus(); } });
  ["input", "change"].forEach(t => $("#toilForm").addEventListener(t, e => { if (e.target !== T.note) { e.target._sync?.(); $("#toilError").hidden = true; syncToil(); } }));
  $("#toilForm").addEventListener("submit", e => {
    e.preventDefault();
    const err = $("#toilError"), fail = (msg, f) => { err.textContent = msg; err.hidden = false; f?.focus(); };
    if (!T.m.value) return fail("Choose a member.", $("#tMember + .dd .dd__btn"));
    const r = syncToil(), d = toilDraft();
    if (!d.from) return fail("Choose a date.");
    if (d.u === "hours" && (!(d.h > 0) || d.h > 24 || (d.h * 4) % 1)) return fail("Enter hours from 0.25 to 24, in quarter hours.", T.hours);
    if (!d.mins) return fail("These dates have no working days.");
    if (r?.over) return fail("Not enough overtime banked for this time off.");
    const m = memberById(T.m.value);
    const ev = { id: id("e"), m: m.id, kind: "toil", status: "approved", at: TODAY, from: d.from, to: d.to, mins: -d.mins, unit: d.u, note: T.note.value.trim(), by: S.ME };
    db.events.push(ev); save();
    drawers.hide();
    toast(`Added ${d.u === "days" ? plural(d.days, "day") : hmShort(d.mins)} off for ${m.name} from the overtime bank.`, "Undo", () => { db.events = db.events.filter(x => x !== ev); save(); });
  });
  document.addEventListener("click", e => { if (e.target.closest("[data-add-toil]")) openToil(null); });

  // ---------- Bank rule drawer ----------
  function openRule() {
    const r = db.rule;
    $("#ruleRatios").innerHTML = r.types.map(t => `<label class="ot-ratio"><span>${esc(t.name)}</span><span class="ot-ratio__in"><input type="number" min="0.25" max="5" step="0.25" value="${t.ratio}" data-type="${t.id}" aria-label="${esc(t.name)}: hours banked per overtime hour"></span></label>`).join("");
    $("#rulePost").value = r.post; $("#ruleReset").value = r.reset; $("#ruleDay").value = r.dayHours;
    $("#rulePost")._sync?.(); $("#ruleReset")._sync?.();
    setRadio($("#ruleUnit"), ".tabs__tab", x => x.dataset.unit === r.unit);
    $("#ruleError").hidden = true;
    drawers.show($("#ruleDrawer"), "#ruleRatios input");
  }
  enhanceDropdownSelect($("#rulePost")); enhanceDropdownSelect($("#ruleReset"));
  roving($("#ruleUnit"), ".tabs__tab", () => {});
  $("#ruleBtn")?.addEventListener("click", openRule); /* Edit bank rule button removed for now (user request); drawer kept */
  $("#ruleForm").addEventListener("submit", e => {
    e.preventDefault();
    const err = $("#ruleError"), inputs = $$("#ruleRatios input");
    const bad = inputs.find(i => !(+i.value >= 0.25 && +i.value <= 5));
    if (bad) { err.textContent = "Each ratio must be from ×0.25 to ×5."; err.hidden = false; bad.focus(); return; }
    const dh = +$("#ruleDay").value;
    if (!(dh >= 1 && dh <= 24)) { err.textContent = "A day off is from 1 to 24 hours."; err.hidden = false; $("#ruleDay").focus(); return; }
    const before = structuredClone(db.rule);
    inputs.forEach(i => { typeById(i.dataset.type).ratio = +i.value; });
    Object.assign(db.rule, { post: $("#rulePost").value, reset: $("#ruleReset").value, dayHours: dh, unit: $("#ruleUnit [aria-selected='true']").dataset.unit });
    save(); drawers.hide();
    toast("Bank rule saved. New ratios apply from the next posting.", "Undo", () => { db.rule = before; save(); });
  });

  // ============ Payouts ============
  const SOURCES = [{ id: "request", name: "Payment request" }, { id: "archive", name: "Archive" }];
  const STATUSES = [{ id: "due", name: "Due" }, { id: "paid", name: "Paid" }];
  function periodRange(anchor = state.anchor) {
    const a = S.parse(anchor);
    if (state.period === "month") {
      const from = S.key(new Date(a.getFullYear(), a.getMonth(), 1, 12)), to = S.key(new Date(a.getFullYear(), a.getMonth() + 1, 0, 12));
      return { from, to, label: `${MONTHS[a.getMonth()]} ${a.getFullYear()}`, current: from <= TODAY && TODAY <= to };
    }
    const from = mondayOf(anchor), to = S.addDays(from, 6);
    return { from, to, label: `${weekRange(from)} ${S.parse(to).getFullYear()}`, current: from <= TODAY && TODAY <= to };
  }
  function payLines() {
    const { from, to } = periodRange(), q = state.payQ.trim().toLowerCase();
    return db.lines.filter(l => {
      const m = memberById(l.m);
      return l.created >= from && l.created <= to && (!q || m.name.toLowerCase().includes(q)) && (!state.pgrp.size || state.pgrp.has(m.group))
        && (!state.src.size || state.src.has(l.source)) && (!state.st.size || state.st.has(l.status));
    });
  }
  const paintPgrp = JibbleOrgFilter.mount($("#pgrpFilter"), { kind: "groups", set: state.pgrp, onChange: () => { state.sel.clear(); renderPayouts(); }, toggle: toggleMenu });
  const paintSrc = multiFilter("src", state.src, () => SOURCES, () => { state.sel.clear(); renderPayouts(); });
  const paintSt = multiFilter("st", state.st, () => STATUSES, () => { state.sel.clear(); renderPayouts(); });
  function reveal(wrap, on) {
    if (!on && wrap.contains(document.activeElement)) $("#perNext").focus();
    wrap.classList.toggle("is-hidden", !on); wrap.inert = !on;
  }
  function renderPayouts() {
    const per = periodRange();
    perPicker.value = S.parse(state.anchor); /* keeps the picker's selection and trigger label in step */
    $("#perLabel").textContent = per.label;
    $("#periodLabel").textContent = state.period === "month" ? "Monthly" : "Weekly";
    $$("#periodMenu [data-period]").forEach(o => o.setAttribute("aria-selected", o.dataset.period === state.period));
    $("#perPrev").setAttribute("aria-label", `Previous ${state.period}`); $("#perNext").setAttribute("aria-label", `Next ${state.period}`);
    $("#perToday").textContent = state.period === "month" ? "This month" : "This week";
    reveal($("#perTodayWrap"), !per.current);
    /* Same cards as Balances: this period's total, the change from the previous period, and the last 12 periods */
    const back = k => { const a = S.parse(state.anchor); return state.period === "month" ? S.key(new Date(a.getFullYear(), a.getMonth() - k, 1, 12)) : S.addDays(state.anchor, -7 * k); };
    const series = st => Array.from({ length: 12 }, (_, i) => { const r = periodRange(back(11 - i)); return db.lines.filter(l => l.status === st && l.created >= r.from && l.created <= r.to).reduce((a, l) => a + l.mins, 0); });
    const payCard = (label, st) => { const pts = series(st); return trendCard(label, bigHm(pts.at(-1)), delta(pts, `vs previous ${state.period}`), pts); };
    $("#payStats").innerHTML = payCard("Due", "due") + payCard("Paid", "paid");
    const rows = payLines(), s = state.paySort;
    const val = l => ({ name: memberById(l.m).name, source: l.source, created: l.created, used: l.mins, status: l.status })[s.key];
    rows.sort((a, b) => cmp(val(a), val(b), s.dir) || b.created.localeCompare(a.created));
    const vis = new Set(rows.map(l => l.id));
    state.sel.forEach(x => { if (!vis.has(x)) state.sel.delete(x); });
    const allOn = rows.length && rows.every(l => state.sel.has(l.id)), someOn = rows.some(l => state.sel.has(l.id));
    const box = (attrs, on, label) => `<label class="check check--bare"><input type="checkbox" ${attrs} ${on ? "checked" : ""} aria-label="${esc(label)}"><span class="box">${icon("check")}</span></label>`;
    $("#payHead").innerHTML = `<tr><th scope="col" class="c-check">${box(`id="payAll"${rows.length ? "" : " disabled"}`, allOn, "Select all payout lines")}</th>${th(`Payout ${rows.length === 1 ? "line" : "lines"} (${rows.length})`, "name", s)}${th("Source", "source", s)}${th("Created", "created", s)}${th("Used", "used", s)}${th("Status", "status", s)}<th scope="col" class="c-acts"><span class="sr-only">Actions</span></th></tr>`;
    if ($("#payAll")) $("#payAll").indeterminate = someOn && !allOn;
    $("#payBody").innerHTML = rows.map(l => {
      const m = memberById(l.m), due = l.status === "due", src = SOURCES.find(x => x.id === l.source).name;
      return `<tr data-l="${l.id}" class="${state.sel.has(l.id) ? "is-selected" : ""}">
        <td class="c-check">${box(`data-sel="${l.id}"`, state.sel.has(l.id), `Select ${m.name}, ${src}, ${dLong(l.created)}`)}</td>
        <td>${JibbleMember.cell({ name: m.name, pos: groupName(m.group) }, { me: m.id === S.ME })}</td>
        <td>${src}${l.sub ? `<span class="sub">${l.info ? `<span class="ot-v">${esc(l.sub)}<span class="tip-mark" data-tip="${esc(l.info)}" tabindex="0" role="img" aria-label="${esc(l.info)}">${icon("info", "i")}</span></span>` : esc(l.sub)}</span>` : ""}</td>
        <td>${dLong(l.created)}${l.paidAt && !due ? `<span class="sub">Paid ${dShort(l.paidAt)}</span>` : ""}</td>
        <td>${hm(l.mins)}</td>
        <td><span class="tag tag--line tag--${l.status}">${due ? "Due" : "Paid"}</span></td>
        <td class="c-acts">${due
          ? `<button type="button" class="btn btn--positive btn--icon" data-act="paid" aria-label="Mark ${esc(m.name)}’s ${hm(l.mins)} as paid" title="Mark as paid">${icon("check")}</button>`
          : `<button type="button" class="btn btn--outlined btn--icon" data-act="due" aria-label="Mark ${esc(m.name)}’s ${hm(l.mins)} as due again" title="Mark as due">${icon("history")}</button>`}</td></tr>`;
    }).join("");
    const filtered = state.payQ || state.pgrp.size || state.src.size || state.st.size;
    $("#payEmpty").hidden = !!rows.length;
    $("#payTable").closest(".tbl-wrap").hidden = !rows.length;
    $("#payEmpty").innerHTML = filtered ? `<strong>No payouts match</strong>Try another member, source or status.` : `<strong>No payouts in ${esc(per.label)}</strong>Paid-out overtime and hours left at the yearly reset show up here.`;
    $("#payClear").hidden = !filtered;
    paintPgrp(); paintSrc(); paintSt();
    renderBulk();
  }
  function renderBulk() {
    const sel = db.lines.filter(l => state.sel.has(l.id)), dueN = sel.filter(l => l.status === "due").length, paidN = sel.length - dueN;
    $("#payBulk").hidden = !sel.length;
    if (!sel.length) return; /* keep the last labels while the bar fades out */
    $("#payBulkCountText").textContent = `${sel.length} selected`;
    $("#payBulkPaid").hidden = !dueN; $("#payBulkPaidLbl").textContent = `Mark as paid (${dueN})`;
    $("#payBulkDue").hidden = !paidN; $("#payBulkDueLbl").textContent = `Mark as due (${paidN})`;
  }
  function setStatus(lines, st) {
    const before = lines.map(l => [l, l.status, l.paidAt]);
    lines.forEach(l => { l.status = st; if (st === "paid") l.paidAt = TODAY; else delete l.paidAt; });
    save();
    const tot = hm(lines.reduce((a, l) => a + l.mins, 0));
    toast(lines.length === 1 ? `Marked ${memberById(lines[0].m).name}’s ${tot} as ${st}.` : `Marked ${lines.length} payout lines (${tot}) as ${st}.`, "Undo", () => { before.forEach(([l, s, p]) => { l.status = s; if (p) l.paidAt = p; else delete l.paidAt; }); save(); });
  }
  $("#payBody").addEventListener("click", e => {
    const tr = e.target.closest("tr[data-l]"); if (!tr) return;
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act) { setStatus([db.lines.find(l => l.id === tr.dataset.l)], act); $(`#payBody tr[data-l="${tr.dataset.l}"] [data-act]`)?.focus(); }
  });
  $("#payBody").addEventListener("change", e => {
    const v = e.target.dataset.sel; if (!v) return;
    e.target.checked ? state.sel.add(v) : state.sel.delete(v);
    renderPayouts(); $(`#payBody [data-sel="${v}"]`)?.focus();
  });
  $("#payHead").addEventListener("change", e => {
    if (e.target.id !== "payAll") return;
    const rows = payLines();
    if (e.target.checked) rows.forEach(l => state.sel.add(l.id)); else state.sel.clear();
    renderPayouts(); $("#payAll").focus();
  });
  $("#payHead").addEventListener("click", e => { const b = e.target.closest("[data-sort]"); if (!b) return; flip(state.paySort, b.dataset.sort, b.dataset.sort === "name" ? "asc" : "desc"); renderPayouts(); $(`#payHead [data-sort="${b.dataset.sort}"]`).focus(); });
  $("#payBulkCount").addEventListener("click", () => { state.sel.clear(); renderPayouts(); $("#paySearch").focus(); });
  $("#payBulkPaid").addEventListener("click", () => { setStatus(db.lines.filter(l => state.sel.has(l.id) && l.status === "due"), "paid"); state.sel.clear(); renderPayouts(); $("#paySearch").focus(); });
  $("#payBulkDue").addEventListener("click", () => { setStatus(db.lines.filter(l => state.sel.has(l.id) && l.status === "paid"), "due"); state.sel.clear(); renderPayouts(); $("#paySearch").focus(); });
  $("#paySearch").addEventListener("input", e => { state.payQ = e.target.value; state.sel.clear(); renderPayouts(); });
  $("#payClear").addEventListener("click", () => { state.payQ = ""; $("#paySearch").value = ""; window.fieldSearchSync?.($("#paySearch")); state.pgrp.clear(); state.src.clear(); state.st.clear(); state.sel.clear(); renderPayouts(); $("#paySearch").focus(); });
  function step(n) {
    const a = S.parse(state.anchor);
    state.anchor = state.period === "month" ? S.key(new Date(a.getFullYear(), a.getMonth() + n, 1, 12)) : S.addDays(state.anchor, 7 * n);
    state.sel.clear(); renderPayouts();
  }
  $("#perPrev").addEventListener("click", () => step(-1));
  $("#perNext").addEventListener("click", () => step(1));
  $("#perToday").addEventListener("click", () => { state.anchor = TODAY; state.sel.clear(); renderPayouts(); $("#perNext").focus(); });
  // Period: Weekly / Monthly dropdown (same as Timesheets' period menu) + the shared date picker on the range
  $("#periodBtn").addEventListener("click", () => toggleMenu($("#periodBtn"), $("#periodMenu")));
  $("#periodMenu").addEventListener("keydown", e => {
    const opts = $$("[data-period]", $("#periodMenu")), i = opts.indexOf(document.activeElement);
    const go = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: opts.length - 1 }[e.key];
    if (go != null) { e.preventDefault(); opts[Math.max(0, Math.min(opts.length - 1, go))].focus(); }
  });
  $("#periodMenu").addEventListener("click", e => {
    const o = e.target.closest("[data-period]"); if (!o) return;
    state.period = o.dataset.period; state.sel.clear(); closeMenus(true); renderPayouts();
  });
  const perPicker = createDatePicker($("#perBtn"), {
    value: S.parse(state.anchor),
    mode: () => state.period === "month" ? "month" : "day",
    label: () => periodRange().label,
    onChange: d => { state.anchor = S.key(d); state.sel.clear(); renderPayouts(); },
  });
  $("#perBtn").addEventListener("click", () => closeMenus(false));
  $("#exportBtn").addEventListener("click", () => toast("Export isn't part of this prototype."));

  // ---------- Shell: sidebar ----------
  const app = $("#app"), cb = $("#collapseBtn");
  const setCollapsed = c => {
    app.classList.toggle("is-collapsed", c);
    cb.setAttribute("aria-expanded", !c);
    cb.setAttribute("aria-label", c ? "Expand sidebar" : "Collapse sidebar"); cb.title = cb.getAttribute("aria-label");
    $$(".nav__item").forEach(a => { a.title = c ? a.textContent.trim() : ""; });
    try { localStorage.setItem("jb-sidebar-collapsed", JSON.stringify(c)); } catch { /* storage unavailable */ }
  };
  let savedCollapsed = false;
  try { savedCollapsed = JSON.parse(localStorage.getItem("jb-sidebar-collapsed")) === true; } catch { /* storage unavailable */ }
  setCollapsed(savedCollapsed);
  cb.addEventListener("click", () => setCollapsed(!app.classList.contains("is-collapsed")));
  requestAnimationFrame(() => requestAnimationFrame(() => app.classList.add("is-ready")));

  addEventListener("storage", e => { if (e.key === KEY) location.reload(); });
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* storage unavailable */ }
  route();
})();
