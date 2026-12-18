/* Time off prototype: Calendar, Requests and Balances over the shared time off store
   (shared/time-off-store.js). Adding, editing, approving, rejecting, cancelling and deleting
   time off all work and persist in localStorage, so Timesheets picks them up. */
(() => {
  "use strict";
  const S = window.JibbleTimeOff;
  const $ = s => document.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const icon = (id, cls = "i") => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const initials = n => { const w = n.split(" ").filter(x => !x.endsWith(".")); return (w[0][0] + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase(); };
  const avatar = (m, size = 32) => `<span class="avatar avatar--${size}${m.id === S.ME ? " avatar--me" : ""}" aria-hidden="true">${window.JibbleAvatars.img(m.name, size)}</span>`;
  const shortName = m => { const w = m.name.split(" "); return w.length > 1 ? `${w[0]} ${w[w.length - 1][0]}.` : w[0]; };
  const STATUS_LABEL = { pending: "Pending", approved: "Approved", rejected: "Rejected", cancelled: "Cancelled" };
  const HALF_LABEL = { am: "Morning", pm: "Afternoon" };
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const TODAY = S.TODAY, THIS_YEAR = +TODAY.slice(0, 4);

  // ---------- Per-viewer preferences ----------
  const prefs = {
    get(k, d) { try { const v = localStorage.getItem("jb-to-" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("jb-to-" + k, JSON.stringify(v)); } catch { /* storage unavailable */ } },
  };

  const state = {
    view: "calendar",
    scope: prefs.get("scope", "org"),
    month: { y: THIS_YEAR, m: +TODAY.slice(5, 7) - 1 },
    shown: new Set(), /* calendar policy filter: empty = every policy shown; not remembered between visits */
    stat: new Set(), pol: new Set(), mf: { grp: new Set(), posn: new Set(), emp: new Set() }, q: "", member: null, range: null, /* range: { from, to } Dates or null; set to "This week" below once the presets exist */
    year: THIS_YEAR, balQ: "", balM: null,
  };

  // ---------- Scope ----------
  // Balances has no Personal scope; fall back to Organization there without losing the saved choice.
  const effScope = () => state.view === "balances" && state.scope === "personal" ? "org" : state.scope;
  function scopeMembers() {
    if (effScope() === "personal") return S.MEMBERS.filter(m => m.id === S.ME);
    if (effScope() === "managed") return S.MEMBERS.filter(m => m.managed);
    return S.MEMBERS.slice();
  }
  const inScope = () => new Set(scopeMembers().map(m => m.id));

  // ---------- Menus ----------
  let openMenu = null;
  function toggleMenu(btn, menu) {
    const was = openMenu && openMenu.menu === menu;
    closeMenus(false);
    if (was) return;
    menu.hidden = false; btn.setAttribute("aria-expanded", "true"); openMenu = { btn, menu };
    menu.style.translate = "";
    const r = menu.getBoundingClientRect();
    const minL = (menu.closest("main")?.getBoundingClientRect().left ?? 0) + 8; /* right-aligned menus must not slide under the sidebar */
    if (r.right > innerWidth - 8) menu.style.translate = `${innerWidth - 8 - r.right}px 0`;
    else if (menu.offsetLeft + menu.offsetParent.getBoundingClientRect().left < minL) menu.style.translate = `${minL - menu.offsetLeft - menu.offsetParent.getBoundingClientRect().left}px 0`; /* layout box: the enter animation scales the rect */
    const first = menu.querySelector("input, [role=option], button"); if (first) first.focus();
  }
  function closeMenus(refocus) {
    if (!openMenu) return;
    openMenu.menu.hidden = true; openMenu.btn.setAttribute("aria-expanded", "false");
    if (refocus) openMenu.btn.focus();
    openMenu = null;
  }
  document.addEventListener("click", e => {
    if (openMenu && !openMenu.menu.contains(e.target) && !openMenu.btn.contains(e.target)) closeMenus(false);
  });

  // ---------- Drawers ----------
  // Shared drawer controller and toast: shared/time-off-detail.js. Menus close first on Escape.
  const D = window.JibbleTimeOffDetail, toast = D.toast;
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && openMenu) { e.preventDefault(); closeMenus(true); }
  });
  const drawers = D.drawers({ beforeShow: () => closeMenus(false) });
  const showDrawer = drawers.show, hideDrawer = drawers.hide;

  // ---------- Roving radio groups ----------
  function roving(group, sel, onPick) {
    group.addEventListener("click", e => { const b = e.target.closest(sel); if (b) pick(b); });
    group.addEventListener("keydown", e => {
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
      e.preventDefault();
      const items = $$(sel, group), i = items.indexOf(document.activeElement);
      const n = items[(i + (["ArrowRight", "ArrowDown"].includes(e.key) ? 1 : -1) + items.length) % items.length];
      pick(n); n.focus();
    });
    function pick(b) {
      $$(sel, group).forEach(x => { const on = x === b; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; });
      onPick(b);
    }
  }
  const setRadio = (group, sel, match) => $$(sel, group).forEach(x => { const on = match(x); x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; });

  // ---------- Routing ----------
  // Balances is not part of this prototype: its tab shows a toast, and #/balances falls back to Calendar. Its code below stays dormant.
  const VIEWS = ["calendar", "requests"];
  $("#tabBalances").addEventListener("click", () => toast("Balances aren't part of this prototype."));
  const viewEl = x => $("#view" + x[0].toUpperCase() + x.slice(1));
  let routed = false;
  /* A tab switch: the tabs answer at once, the content changes with the page transition (shared/spa-router.js). */
  function route() {
    const v = (location.hash.match(/^#\/(\w+)/) || [])[1], next = VIEWS.includes(v) ? v : "calendar";
    if (routed && next !== state.view && window.jbSwapView) {
      VIEWS.forEach(x => $(`#viewTabs [data-view="${x}"]`).setAttribute("aria-selected", x === next));
      return jbSwapView(viewEl(state.view), () => { routeNow(); return viewEl(state.view); });
    }
    routeNow();
  }
  function routeNow() {
    routed = true;
    const v = (location.hash.match(/^#\/(\w+)/) || [])[1];
    state.view = VIEWS.includes(v) ? v : "calendar";
    VIEWS.forEach(x => {
      const tab = $(`#viewTabs [data-view="${x}"]`), on = x === state.view;
      tab.setAttribute("aria-selected", on); tab.tabIndex = on ? 0 : -1;
      $("#view" + x[0].toUpperCase() + x.slice(1)).hidden = !on;
    });
    $("#yearBar").hidden = $("#balAdd").hidden = state.view !== "balances";
    $("#rangeFilter").hidden = state.view !== "requests";
    // Calendar: the scope switch shares the month bar's row (as on Timesheets › Approvals); other views keep it in .scope-row.
    const cal = state.view === "calendar";
    if (cal) $("#viewCalendar > .bar > .bar__group").prepend($("#scopeSeg")); else $(".scope-row").prepend($("#scopeSeg"));
    $(".scope-row").hidden = cal;
    $('#scopeSeg [data-scope="personal"]').hidden = state.view === "balances";
    $$(".tabs__tab:not([hidden])", $("#scopeSeg")).forEach(x => { const on = x.dataset.scope === effScope(); x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; });
    document.title = `Jibble - Time off · ${state.view[0].toUpperCase() + state.view.slice(1)}`;
    closeMenus(false);
    render();
  }
  addEventListener("hashchange", route);
  $("#viewTabs").addEventListener("keydown", e => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    const i = VIEWS.indexOf(state.view) + (e.key === "ArrowRight" ? 1 : -1);
    location.hash = "#/" + VIEWS[(i + VIEWS.length) % VIEWS.length];
    requestAnimationFrame(() => $(`#viewTabs [data-view="${state.view}"]`).focus());
  });

  // ---------- Render ----------
  function render() {
    renderPendingCount();
    if (state.view === "calendar") renderCalendar();
    else if (state.view === "requests") renderRequests();
    else renderBalances();
  }
  // The tab badge belongs to the top tabs: it counts every pending request, independent of the scope switch below.
  function renderPendingCount() {
    const n = S.requests.filter(r => r.status === "pending").length;
    const pill = $("#pendingCount");
    pill.hidden = !n; pill.textContent = n; pill.setAttribute("aria-label", `${n} pending`);
    state.nPending = n;
  }

  // ---------- Calendar ----------
  function monthDays() {
    const { y, m } = state.month;
    const first = new Date(y, m, 1, 12), last = new Date(y, m + 1, 0, 12);
    const start = S.addDays(S.key(first), -((first.getDay() + 6) % 7));
    const end = S.addDays(S.key(last), (7 - last.getDay()) % 7);
    const out = [];
    for (let k = start; k <= end; k = S.addDays(k, 1)) out.push(k);
    return out;
  }
  /* span: the month grid draws a request across weekends and holidays inside its range, so a long leave reads as one unbroken bar;
     the day panel keeps listing only working days. */
  function eventsOn(k, ids, span = false) {
    if (!span && (S.isWeekend(k) || S.HOLIDAYS[k])) return [];
    return S.requests
      .filter(r => (r.status === "approved" || r.status === "pending") && ids.has(r.m) && (!state.shown.size || state.shown.has(r.policy)) && r.from <= k && r.to >= k)
      .sort((a, b) => (a.status === b.status ? 0 : a.status === "approved" ? -1 : 1) || S.memberById(a.m).name.localeCompare(S.memberById(b.m).name));
  }
  /* seg: in the month grid, whether the bar continues from the day before (cl) or into the next day (cr), so consecutive days read as one bar;
     past: the day is before today, so that segment fades even while the request is still running;
     seamL / seamR: the bar crosses from yesterday into today, so the two shades meet exactly on the day line. */
  function evBtn(r, long, seg = {}) {
    const m = S.memberById(r.m), p = S.policyById(r.policy);
    const label = `${m.name}, ${p.name}${r.half ? `, ${HALF_LABEL[r.half].toLowerCase()} only` : ""}${r.mins ? `, ${S.fmtAmount(r)}` : ""}, ${STATUS_LABEL[r.status].toLowerCase()}`;
    const meta = long ? `<span class="ev__meta">${esc(p.name)}${r.half ? ` · ${HALF_LABEL[r.half]}` : ""}${r.mins ? ` · ${S.fmtAmount(r)}` : ""}${r.status === "pending" ? " · Pending" : ""}</span>` : "";
    if (r.policy === "parental") seg = { ...seg, past: false, seamL: false, seamR: false }; // Parental leave never fades, so its bar stays one even colour
    const cls = ["ev", `ev--${r.status}`, seg.cl && "is-cl", seg.cr && "is-cr", seg.seamL && "is-seam-l", seg.seamR && "is-seam-r", !long && (seg.past ?? r.to < TODAY) && "is-past", !long && r.half && !seg.cl && !seg.cr && `ev--half ev--${r.half}`].filter(Boolean).join(" ");
    return `<button type="button" class="${cls}" style="--c:${p.color}" data-rid="${r.id}" aria-label="${esc(label)}" title="${esc(label)}">${r.status === "pending" ? `<svg class="ev__dash" aria-hidden="true"><path/><path/><path/></svg>` : ""}${long ? `<span class="dot"></span>` : ""}<span class="ev__name">${esc(long ? m.name : shortName(m))}</span>${meta}</button>`;
  }
  // This month slides in and out (same as Timesheets' Today / current-period shortcuts).
  function reveal(wrap, on) {
    if (!on && wrap.contains(document.activeElement)) wrap.closest(".bar__group")?.querySelector(".round-btn")?.focus();
    wrap.classList.toggle("is-hidden", !on);
    wrap.inert = !on;
  }
  /* Lanes per week: a request keeps one row across the days it covers, so its bar runs unbroken through the week. */
  function weekLanes(evs) {
    const info = new Map();
    evs.forEach((list, i) => list.forEach(r => { let o = info.get(r.id); if (!o) info.set(r.id, o = { r, first: i, days: new Set() }); o.days.add(i); }));
    const lanes = [];
    [...info.values()]
      .sort((a, b) => a.first - b.first || b.days.size - a.days.size || (a.r.status === b.r.status ? 0 : a.r.status === "approved" ? -1 : 1) || S.memberById(a.r.m).name.localeCompare(S.memberById(b.r.m).name))
      .forEach(o => {
        let L = lanes.findIndex(used => ![...o.days].some(d => used.has(d)));
        if (L < 0) { L = lanes.length; lanes.push(new Set()); }
        o.days.forEach(d => lanes[L].add(d)); o.lane = L;
      });
    return { info, n: lanes.length };
  }
  function renderCalendar() {
    const { y, m } = state.month, ids = inScope();
    monPicker.value = new Date(y, m, 1);
    reveal($("#monTodayWrap"), !(y === THIS_YEAR && m === +TODAY.slice(5, 7) - 1));
    const days = monthDays(), MAX = 4;
    let html = `<div role="row" style="display:contents">${DOW.map((d, i) => `<div class="cal__dow${days.includes(TODAY) && (S.parse(TODAY).getDay() + 6) % 7 === i ? " is-today" : ""}" role="columnheader">${d}</div>`).join("")}</div>`;
    for (let w = 0; w < days.length; w += 7) {
      const week = days.slice(w, w + 7), evs = week.map(k => eventsOn(k, ids, true)), { info, n } = weekLanes(evs), cap = n > MAX + 1 ? MAX : n;
      html += `<div role="row" style="display:contents">` + week.map((k, i) => {
        const d = S.parse(k), out = d.getMonth() !== m, hol = S.HOLIDAYS[k];
        const ev = evs[i], slots = [];
        ev.forEach(r => { const o = info.get(r.id); if (o.lane < cap) slots[o.lane] = evBtn(r, false, { cl: o.days.has(i - 1), cr: o.days.has(i + 1), past: k < TODAY, seamL: k === TODAY && o.days.has(i - 1), seamR: week[i + 1] === TODAY && o.days.has(i + 1) }); });
        const placed = slots.filter(Boolean).length;
        const cls = ["cal__day", S.isWeekend(k) && "is-weekend", out && "is-out", k === TODAY && "is-today", hol && "is-hol"].filter(Boolean).join(" ");
        return `<div class="${cls}" role="gridcell" data-day="${k}" aria-label="${esc(S.fmtDate(k))}${hol ? ", " + esc(hol) : ""}${ev.length ? `, ${ev.length} off` : ""}">
          <div class="cal__top"><span class="cal__num"${k === TODAY ? ' aria-current="date"' : ""}${hol ? ` title="${esc(hol)}"` : ""}>${d.getDate()}</span></div>
          ${Array.from(slots, x => x || `<span class="ev-gap" aria-hidden="true"></span>`).join("")}
          ${ev.length > placed ? `<button type="button" class="cal__more" data-more="${k}">+${ev.length - placed} more</button>` : ""}
          <button type="button" class="cal__add" data-add-day="${k}" aria-label="Add time off on ${esc(S.fmtDate(k))}" title="Add time off">${icon("plus")}</button>
        </div>`;
      }).join("") + `</div>`;
    }
    $("#cal").innerHTML = html;
    fitDashes($("#cal"));
    renderLegendMenu();
  }
  /* Pending outline, drawn per bar size: each rounded corner is one solid dash, and each side fits a whole number of
     dashes with a gap at both ends, so every corner looks the same and no dash is cut. Runs again whenever a bar changes size. */
  const DASH = 3, GAP = 3.5, SW = 1.25, RAD = 3.4;
  function sideDash(path, len) {
    const n = Math.max(1, Math.round((len - GAP) / (DASH + GAP))), k = len / (n * (DASH + GAP) + GAP);
    path.setAttribute("stroke-dasharray", `${DASH * k} ${GAP * k}`); path.setAttribute("stroke-dashoffset", DASH * k);
  }
  const dashRO = new ResizeObserver(list => list.forEach(({ target: svg, contentRect: { width: w, height: h } }) => {
    if (!w || !h) return;
    const [corners, hz, vt] = svg.children, a = SW / 2, r = RAD, x0 = a, y0 = a, x1 = w - a, y1 = h - a;
    corners.setAttribute("d", `M${x0} ${y0 + r}A${r} ${r} 0 0 1 ${x0 + r} ${y0}M${x1 - r} ${y0}A${r} ${r} 0 0 1 ${x1} ${y0 + r}M${x1} ${y1 - r}A${r} ${r} 0 0 1 ${x1 - r} ${y1}M${x0 + r} ${y1}A${r} ${r} 0 0 1 ${x0} ${y1 - r}`);
    hz.setAttribute("d", `M${x0 + r} ${y0}H${x1 - r}M${x1 - r} ${y1}H${x0 + r}`); sideDash(hz, x1 - x0 - 2 * r);
    vt.setAttribute("d", `M${x1} ${y0 + r}V${y1 - r}M${x0} ${y1 - r}V${y0 + r}`); sideDash(vt, y1 - y0 - 2 * r);
  }));
  function fitDashes(root) { root.querySelectorAll(".ev__dash").forEach(svg => dashRO.observe(svg)); }
  /* Calendar policy filter. Built when it opens (search starts empty); calendar re-renders only sync the ticks,
     so typing in the search survives checking a box. */
  function buildLegendMenu() {
    $("#legendMenu").innerHTML = `<label class="field-search field-search--menu">${icon("search", "i i-16")}<span class="sr-only">Search policies</span><input type="search" placeholder="Search" data-msearch autocomplete="off"><button type="button" class="field-search__clear" data-sclear aria-label="Clear search" title="Clear search" hidden>${icon("x-circle", "i i-16")}</button></label>`
      + `<div data-list>${S.POLICIES.map(p => `<label class="menu__opt" style="--c:${p.color}" data-name="${esc(p.name.toLowerCase())}"><input type="checkbox" data-pol="${p.id}"><span class="box">${icon("check")}</span><span>${esc(p.name)}</span></label>`).join("")}</div>`
      + `<p class="menu__empty" data-empty hidden>No policies found</p>`
      + `<div class="menu__foot"><button type="button" data-clear>Clear selection</button></div>`;
    renderLegendMenu();
  }
  function renderLegendMenu() {
    const n = state.shown.size;
    $("#legendCount").hidden = !n; $("#legendCount").textContent = n;
    $("#legendMenu").querySelectorAll("[data-pol]").forEach(i => { i.checked = state.shown.has(i.dataset.pol); });
  }
  $("#legendBtn").addEventListener("click", () => { if ($("#legendMenu").hidden) buildLegendMenu(); toggleMenu($("#legendBtn"), $("#legendMenu")); });
  $("#legendMenu").addEventListener("change", e => {
    const id = e.target.dataset.pol; if (!id) return;
    e.target.checked ? state.shown.add(id) : state.shown.delete(id);
    renderCalendarKeepMenu();
  });
  $("#legendMenu").addEventListener("input", e => {
    if (!e.target.matches("[data-msearch]")) return;
    $("#legendMenu [data-sclear]").hidden = !e.target.value;
    menuSearch($("#legendMenu"), e.target.value);
  });
  $("#legendMenu").addEventListener("click", e => {
    if (e.target.closest("[data-sclear]")) { e.preventDefault(); const i = $("#legendMenu [data-msearch]"); i.value = ""; i.dispatchEvent(new Event("input", { bubbles: true })); i.focus(); return; }
    if (!e.target.closest("[data-clear]")) return;
    state.shown.clear();
    renderCalendarKeepMenu(true);
  });
  function renderCalendarKeepMenu(focusLegend) {
    const active = document.activeElement?.dataset?.pol;
    renderCalendar();
    const f = active ? $(`#legendMenu [data-pol="${active}"]`) : focusLegend ? $("#legendMenu [data-msearch]") : null;
    if (f) f.focus();
  }
  function stepMonth(n) { const d = new Date(state.month.y, state.month.m + n, 1); state.month = { y: d.getFullYear(), m: d.getMonth() }; renderCalendar(); }
  const monPicker = createDatePicker($("#monBtn"), { value: new Date(state.month.y, state.month.m, 1), mode: "month", label: d => `${MONTHS[d.getMonth()]} ${d.getFullYear()}`, onChange: d => { state.month = { y: d.getFullYear(), m: d.getMonth() }; renderCalendar(); } });
  /* Hovering one day of a multi-day bar highlights that unbroken bar only (not the same request's bars in other weeks). */
  function barRun(ev) {
    const id = ev.dataset.rid, run = [ev];
    for (const [cls, step] of [["is-cl", "previousElementSibling"], ["is-cr", "nextElementSibling"]]) {
      let e = ev;
      while (e?.classList.contains(cls)) { e = e.closest(".cal__day")[step]?.querySelector(`[data-rid="${id}"]`); if (e) run.push(e); }
    }
    return run;
  }
  $("#cal").addEventListener("mouseover", e => {
    const ev = e.target.closest("[data-rid]"), run = ev ? barRun(ev) : [];
    $$("#cal .ev.is-hot").forEach(x => !run.includes(x) && x.classList.remove("is-hot"));
    run.forEach(x => x.classList.add("is-hot"));
  });
  $("#cal").addEventListener("mouseleave", () => $$("#cal .ev.is-hot").forEach(x => x.classList.remove("is-hot")));
  $("#monPrev").addEventListener("click", () => stepMonth(-1));
  $("#monNext").addEventListener("click", () => stepMonth(1));
  $("#monToday").addEventListener("click", () => { state.month = { y: THIS_YEAR, m: +TODAY.slice(5, 7) - 1 }; renderCalendar(); $("#monNext").focus(); });
  $("#cal").addEventListener("click", e => {
    /* A chip opens the request as a popover beside its whole bar (this week's run of the request) */
    const ev = e.target.closest("[data-rid]"); if (ev) { openDetail(ev.dataset.rid, null, barRun(ev)); return; }
    const more = e.target.closest("[data-more]"); if (more) { openDay(more.dataset.more); return; }
    const add = e.target.closest("[data-add-day]"); if (add) { openAdd({ date: add.dataset.addDay }); return; }
  });
  $("#cal").addEventListener("dblclick", e => {
    if (e.target.closest("button")) return;
    const c = e.target.closest("[data-day]"); if (c) openAdd({ date: c.dataset.day });
  });

  function openDay(k) {
    const ev = eventsOn(k, inScope()), hol = S.HOLIDAYS[k];
    $("#dayTitle").textContent = S.fmtDate(k);
    $("#dayBody").innerHTML = (hol ? `<p class="day-hol">Public holiday: ${esc(hol)}</p>` : "")
      + (ev.length ? `<ul class="day-list l-stack">${ev.map(r => `<li>${evBtn(r, true)}</li>`).join("")}</ul>` : `<p class="panel-note">No one is off.</p>`);
    fitDashes($("#dayBody"));
    $("#dayAdd").dataset.day = k;
    showDrawer($("#dayDrawer"), ".ev");
  }
  $("#dayBody").addEventListener("click", e => { const b = e.target.closest("[data-rid]"); if (b) openDetail(b.dataset.rid); });
  $("#dayAdd").addEventListener("click", e => openAdd({ date: e.currentTarget.dataset.day }));

  // ---------- Requests ----------
  const STATUS_OPTS = [["pending", "Pending"], ["approved", "Approved"], ["declined", "Rejected & cancelled"]];
  /* Member filters on Requests (multi-select, same pattern as Policy) */
  const paintGrp = JibbleOrgFilter.mount($("#grpFilter"), { kind: "groups", set: state.mf.grp, onChange: () => renderRequests(), toggle: toggleMenu });
  const MEMBER_FILTERS = {
    grp: { org: "groups", of: m => m.group }, /* UI: shared/org-filter.js */
    posn: { opts: () => [...new Set(S.MEMBERS.map(m => m.pos))].sort().map(p => ({ id: p, name: p })), of: m => m.pos },
    emp: { opts: () => S.EMP, of: m => m.emp },
  };
  /* Date range filter (Requests): keeps requests that overlap the range. "Today" is the store's demo date, not the real clock. */
  const rel = (n = 0) => { const t = S.parse(TODAY); return new Date(t.getFullYear(), t.getMonth(), t.getDate() + n); };
  const monday = (n = 0) => rel(-((S.parse(TODAY).getDay() + 6) % 7) + n);
  const span = (a, b) => ({ from: a, to: b });
  const monthSpan = off => { const t = S.parse(TODAY); return span(new Date(t.getFullYear(), t.getMonth() + off, 1), new Date(t.getFullYear(), t.getMonth() + off + 1, 0)); };
  const RANGE_PRESETS = [
    { label: "This week", range: () => span(monday(), monday(6)) },
    { label: "This month", range: () => monthSpan(0) },
    { label: "Next month", range: () => monthSpan(1) },
    { label: "Last month", range: () => monthSpan(-1) },
    { label: "This year", range: () => { const y = S.parse(TODAY).getFullYear(); return span(new Date(y, 0, 1), new Date(y, 11, 31)); } },
  ];
  state.range = RANGE_PRESETS[0].range(); /* Requests open on "This week" */
  const rangePicker = createRangePicker($("#rangeBtn"), { value: state.range, presets: RANGE_PRESETS, today: rel(), emptyLabel: "Any dates", onChange: v => { state.range = v; renderRequests(); } });
  function filteredRequests() {
    const ids = inScope(), q = state.q.trim().toLowerCase();
    return S.requests.filter(r => {
      if (!ids.has(r.m)) return false;
      if (state.member && r.m !== state.member) return false;
      if (state.stat.size && !state.stat.has(r.status === "rejected" || r.status === "cancelled" ? "declined" : r.status)) return false;
      if (state.pol.size && !state.pol.has(r.policy)) return false;
      const mem = S.memberById(r.m);
      if (Object.entries(state.mf).some(([k, s]) => s.size && !s.has(MEMBER_FILTERS[k].of(mem)))) return false;
      if (q && !S.memberById(r.m).name.toLowerCase().includes(q)) return false;
      if (state.range && (r.to < S.key(state.range.from) || r.from > S.key(state.range.to))) return false; /* overlaps [from, to] */
      return true;
    }).sort((a, b) => b.from.localeCompare(a.from));
  }
  /* Duration, not "days": time off can also be hourly. Days for now (0.5 for a half day). */
  const duration = d => `${String(d)} ${d === 1 ? "day" : "days"}`;
  function renderRequests() {
    const list = filteredRequests();
    const nm = new Set(list.map(r => r.m)).size;
    $("#reqMemHead").innerHTML = `Member (${nm})`;
    $("#reqBody").innerHTML = list.map(r => {
      const m = S.memberById(r.m), p = S.policyById(r.policy), d = S.days(r);
      return `<tr data-rid="${r.id}">
        <td class="c-member">${JibbleMember.cell(m, { me: m.id === S.ME })}</td>
        <td>${esc(p.name)}</td>
        <td>${esc(S.fmtRange(r.from, r.to))}</td>
        <td class="c-num">${r.mins ? S.fmtAmount(r) : duration(d)}</td>
        <td><span class="tag tag--line tag--${r.status}">${STATUS_LABEL[r.status]}</span></td>
        <td>${esc(S.fmtDate(r.created))}${r.decidedAt && r.status !== "pending" ? `<span class="sub">${STATUS_LABEL[r.status]} ${esc(S.fmtDate(r.decidedAt, false))}</span>` : ""}</td>
        <td class="c-acts">${r.status === "pending" ? `<span class="acts-row">
          <button type="button" class="btn btn--outlined btn--destructive-outlined btn--icon" data-act="reject" aria-label="Reject ${esc(m.name)}’s ${esc(p.name)}" title="Reject">${icon("x", "i i-16")}</button>
          <button type="button" class="btn btn--positive btn--icon" data-act="approve" aria-label="Approve ${esc(m.name)}’s ${esc(p.name)}" title="Approve">${icon("check")}</button></span>`
          : `<button type="button" class="round-btn round-btn--36 row-open" data-act="open" aria-label="Open ${esc(m.name)}’s ${esc(p.name)}" title="Open request">${icon("chevron-right")}</button>`}</td>
      </tr>`;
    }).join("");
    const empty = $("#reqEmpty"), filtered = state.q || state.pol.size || state.member || state.range || state.stat.size || Object.values(state.mf).some(s => s.size);
    empty.hidden = !!list.length;
    $("#reqTable").closest(".tbl-wrap").hidden = !list.length;
    if (!list.length) empty.innerHTML = !filtered
      ? `<strong>No time off requests yet</strong>Requests from your team show up here for approval.`
      : `<strong>No time off matches</strong>Try another status, policy or member.`;
    const polN = state.pol.size;
    $("#polCount").hidden = !polN; $("#polCount").textContent = polN;
    $("#polMenu").innerHTML = S.POLICIES.map(p => `<label class="menu__opt"><input type="checkbox" data-pol="${p.id}" ${state.pol.has(p.id) ? "checked" : ""}><span class="box">${icon("check")}</span>${esc(p.name)}</label>`).join("");
    paintGrp();
    for (const [k, def] of Object.entries(MEMBER_FILTERS)) {
      if (def.org) continue;
      const s = state.mf[k];
      $(`#${k}Count`).hidden = !s.size; $(`#${k}Count`).textContent = s.size;
      $(`#${k}Menu`).innerHTML = def.opts().map(o => `<label class="menu__opt"><input type="checkbox" data-mf="${esc(o.id)}" ${s.has(o.id) ? "checked" : ""}><span class="box">${icon("check")}</span>${esc(o.name)}</label>`).join("");
    }
    $("#memberChip").hidden = !state.member;
    if (state.member) $("#memberChipLabel").textContent = S.memberById(state.member).name;
    $("#reqClear").hidden = !filtered;
    const stN = state.stat.size;
    $("#statusCount").hidden = !stN; $("#statusCount").textContent = stN;
    $("#statusMenu").innerHTML = STATUS_OPTS.map(([id, name]) => `<label class="menu__opt"><input type="checkbox" data-status="${id}" ${state.stat.has(id) ? "checked" : ""}><span class="box">${icon("check")}</span>${name}</label>`).join("");
  }
  $("#statusBtn").addEventListener("click", () => toggleMenu($("#statusBtn"), $("#statusMenu")));
  $("#statusMenu").addEventListener("change", e => {
    const id = e.target.dataset.status; if (!id) return;
    e.target.checked ? state.stat.add(id) : state.stat.delete(id);
    renderRequests(); $(`#statusMenu [data-status="${id}"]`).focus();
  });
  $("#reqSearch").addEventListener("input", e => { state.q = e.target.value; renderRequests(); });
  $("#polBtn").addEventListener("click", () => toggleMenu($("#polBtn"), $("#polMenu")));
  $("#polMenu").addEventListener("change", e => {
    const id = e.target.dataset.pol; if (!id) return;
    e.target.checked ? state.pol.add(id) : state.pol.delete(id);
    renderRequests(); $(`#polMenu [data-pol="${id}"]`).focus();
  });
  for (const k of Object.keys(MEMBER_FILTERS)) {
    if (MEMBER_FILTERS[k].org) continue;
    $(`#${k}Btn`).addEventListener("click", () => toggleMenu($(`#${k}Btn`), $(`#${k}Menu`)));
    $(`#${k}Menu`).addEventListener("change", e => {
      const id = e.target.dataset.mf; if (id == null) return;
      e.target.checked ? state.mf[k].add(id) : state.mf[k].delete(id);
      renderRequests(); $$(`#${k}Menu [data-mf]`).find(x => x.dataset.mf === id)?.focus();
    });
  }
  $("#memberChip").addEventListener("click", () => { state.member = null; renderRequests(); $("#reqSearch").focus(); });
  $("#reqClear").addEventListener("click", () => { state.q = ""; $("#reqSearch").value = ""; fieldSearchSync($("#reqSearch")); state.pol.clear(); state.stat.clear(); Object.values(state.mf).forEach(s => s.clear()); state.member = null; state.range = null; rangePicker.value = null; renderRequests(); $("#reqSearch").focus(); });
  $("#reqBody").addEventListener("click", e => {
    const tr = e.target.closest("tr[data-rid]"); if (!tr) return;
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act === "approve") decide(tr.dataset.rid, "approved");
    else if (act === "reject") decide(tr.dataset.rid, "rejected");
    else openDetail(tr.dataset.rid);
  });

  // Export isn't part of this prototype
  $("#exportBtn").addEventListener("click", () => toast("Export isn't part of this prototype."));

  // ---------- Balances ----------
  const num = v => String(+v.toFixed(1));
  const signed = v => v > 0 ? "+" + num(v) : num(v);
  const unit = v => Math.abs(v) === 1 ? "Day" : "Days";
  function balMembers() {
    const q = state.balQ.trim().toLowerCase();
    return scopeMembers().filter(m => !q || m.name.toLowerCase().includes(q));
  }
  function renderBalances() {
    const y = String(state.year), members = balMembers();
    $("#yearLabel").textContent = y;
    yearPicker.value = new Date(state.year, 0, 1);
    $("#yearNext").disabled = state.year >= THIS_YEAR + 1;
    if (!members.some(m => m.id === state.balM)) state.balM = members[0]?.id || null;
    $("#balMembers").innerHTML = members.map(m => `<li role="option" class="bal-mem" tabindex="${m.id === state.balM ? 0 : -1}" aria-selected="${m.id === state.balM}" data-m="${m.id}">
      <div class="mem">${avatar(m)}<span class="mem__text"><span class="mem__name">${esc(m.name)}</span><span class="mem__role">Balance: ${memberBalance(m.id, y)}</span></span></div></li>`).join("");
    $("#balEmpty").hidden = !!members.length;
    $("#balEmpty").innerHTML = `<strong>No members match “${esc(state.balQ)}”</strong>Check the spelling or clear the search.`;
    const m = S.memberById(state.balM);
    $(".bal-main").hidden = !m;
    if (!m) return;
    $("#balBody").innerHTML = S.POLICIES.map(p => {
      const capped = p.allowance != null, bb = p.bank ? null : S.balance(m.id, p.id, y);
      let taken, balCell;
      if (p.bank) {
        /* Overtime Bank is kept in hours: banked overtime minus time off taken from it. */
        const k = S.bankBalance(m.id, y);
        taken = hm(k.taken);
        balCell = `<span class="bal__v${k.available < 0 ? " is-neg" : ""}">${hm(k.available)}</span>`;
      } else {
        const b = bb;
        taken = num(b.taken + b.planned);
        balCell = capped
          ? `<span class="bal__v${b.available < 0 ? " is-neg" : b.available <= Math.max(1, p.allowance * 0.1) ? " is-low" : ""}">${num(b.available)} ${unit(b.available)}</span>`
          : `<span class="bal__v bal__v--none">No limit</span>`;
      }
      return `<tr data-p="${p.id}">
        <th scope="row">${esc(p.name)}</th>
        <td class="c-num">${capped ? num(bb.carryover) : "–"}</td>
        <td class="c-num">${capped ? num(p.allowance) : "–"}</td>
        <td class="c-num">${capped ? (bb.amend ? signed(bb.amend) : "0") : "–"}</td>
        <td class="c-num">${taken}</td>
        <td class="c-num">${balCell}</td>
        <td class="c-acts"><span class="row-acts">
          ${capped ? `<button class="round-btn round-btn--36" data-amend aria-label="Adjust ${esc(p.name)} balance for ${esc(m.name)}" title="Adjust balance"><svg class="i" aria-hidden="true"><use href="#i-pencil"/></svg></button>` : ""}
          <button class="round-btn round-btn--36" data-reqs aria-label="Show ${esc(p.name)} requests for ${esc(m.name)}" title="Show requests"><svg class="i" aria-hidden="true"><use href="#i-history"/></svg></button>
        </span></td></tr>`;
    }).join("");
  }
  /* Member list line: the main policy's (Vacation Leave) balance for the year. */
  function memberBalance(id, y) {
    const b = S.balance(id, "vacation", y);
    return `<span class="${b.available < 0 ? "is-neg" : ""}">${num(b.available)} ${unit(b.available).toLowerCase()}</span>`;
  }
  const hm = mins => { const a = Math.abs(mins), h = Math.floor(a / 60), mm = a % 60; return `${mins < 0 ? "−" : ""}${h}h${mm ? ` ${mm}m` : ""}`; };
  const yearPicker = createDatePicker($("#yearBtn"), { value: new Date(state.year, 0, 1), mode: "year", max: new Date(THIS_YEAR + 1, 11, 31), label: d => String(d.getFullYear()), onChange: d => { state.year = d.getFullYear(); renderBalances(); } });
  $("#yearPrev").addEventListener("click", () => { state.year--; renderBalances(); });
  $("#yearNext").addEventListener("click", () => { state.year++; renderBalances(); });
  $("#balSearch").addEventListener("input", e => { state.balQ = e.target.value; renderBalances(); });
  function pickBalMember(id, focus) {
    state.balM = id; renderBalances();
    if (focus) $(`#balMembers [data-m="${id}"]`)?.focus();
  }
  $("#balMembers").addEventListener("click", e => { const li = e.target.closest(".bal-mem"); if (li) pickBalMember(li.dataset.m); });
  $("#balMembers").addEventListener("keydown", e => {
    const items = $$(".bal-mem", $("#balMembers")), i = items.indexOf(document.activeElement);
    if (i < 0) return;
    const go = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 }[e.key];
    if (go != null) { e.preventDefault(); const t = items[Math.max(0, Math.min(items.length - 1, go))]; pickBalMember(t.dataset.m, true); }
  });
  $("#balBody").addEventListener("click", e => {
    const tr = e.target.closest("tr[data-p]"); if (!tr) return;
    if (e.target.closest("[data-amend]")) openAmend(tr.dataset.p);
    else if (e.target.closest("[data-reqs]")) {
      state.member = state.balM; state.pol = new Set([tr.dataset.p]); state.stat = new Set();
      state.q = ""; $("#reqSearch").value = ""; fieldSearchSync($("#reqSearch")); state.range = null; rangePicker.value = null;
      location.hash = "#/requests";
    }
  });

  // Adjust balance drawer
  let amd = null;
  function renderAmend() {
    const { m, p, y } = amd, b = S.balance(m.id, p.id, y), list = S.amendmentsFor(m.id, p.id, y);
    $("#amdTitle").textContent = `Adjust ${p.name}`;
    $("#amdSummary").innerHTML = `<strong>${esc(m.name)}</strong> · ${y}<br>${num(b.available)} of ${num(b.entitled)} ${b.entitled === 1 ? "day" : "days"} left (${num(p.allowance)} entitled${b.carryover ? `, ${num(b.carryover)} carried over` : ""}${b.amend ? `, ${signed(b.amend)} adjusted` : ""})`;
    $("#amdHistory").innerHTML = list.length ? `<h3 class="amd-sub">Adjustments in ${y}</h3><ul class="amd-list">${list.slice().reverse().map(a => `<li><b class="${a.days < 0 ? "is-neg" : ""}">${signed(a.days)} ${unit(a.days).toLowerCase()}</b><span>${esc(a.note || "No reason given")}</span><span class="sub">${S.fmtDate(a.at)} by ${esc(S.memberById(a.by)?.name || "Admin")}</span></li>`).join("")}</ul>` : "";
  }
  function openAmend(pid) {
    amd = { m: S.memberById(state.balM), p: S.policyById(pid), y: String(state.year) };
    $("#amdDays").value = 1; $("#amdNote").value = ""; $("#amdError").hidden = true;
    setRadio($("#amdDir"), ".tabs__tab", x => x.dataset.dir === "1");
    renderAmend();
    showDrawer($("#amdDrawer"), "#amdDays");
  }
  roving($("#amdDir"), ".tabs__tab", () => {});
  $("#amdForm").addEventListener("submit", e => {
    e.preventDefault();
    const v = parseFloat($("#amdDays").value);
    if (!(v > 0) || v > 365 || (v * 2) % 1) { $("#amdError").textContent = "Enter a number of days from 0.5 to 365, in half days."; $("#amdError").hidden = false; $("#amdDays").focus(); return; }
    const dir = +$("#amdDir [aria-selected='true']").dataset.dir, d = v * dir;
    S.amend(amd.m.id, amd.p.id, amd.y, d, $("#amdNote").value.trim());
    hideDrawer();
    toast(`${num(v)} ${unit(v).toLowerCase()} ${d > 0 ? "added to" : "deducted from"} ${amd.m.name}’s ${amd.p.name}.`);
  });

  // ---------- Scope ----------
  roving($("#scopeSeg"), ".tabs__tab:not([hidden])", b => {
    state.scope = b.dataset.scope; prefs.set("scope", state.scope);
    if (state.member && !inScope().has(state.member)) state.member = null;
    render();
  });

  // ---------- Detail drawer ----------
  // Markup, actions and decide() live in shared/time-off-detail.js (also used by Dashboard).
  const det = D.mount({ drawers, avatar, onEdit: id => openAdd({ editId: id }) });
  const openDetail = det.open, decide = det.decide;

  // ---------- Add / edit drawer ----------
  const F = { m: $("#fMember"), policy: $("#fPolicy"), from: $("#fFrom"), to: $("#fTo"), half: $("#fHalf"), note: $("#fNote") };
  enhanceDateInput(F.from, "Start date"); enhanceDateInput(F.to, "End date");
  enhanceDropdownSelect(F.m); enhanceDropdownSelect(F.policy);
  const ddBtn = sel => `${sel} + .dd .dd__btn`; /* the native select is hidden; focus goes to its dropdown button */
  let editId = null, halfWhich = "am";
  function openAdd({ date, editId: id } = {}) {
    editId = id || null;
    const r = id ? S.requests.find(x => x.id === id) : null;
    const members = scopeMembers();
    if (r && !members.some(m => m.id === r.m)) members.push(S.memberById(r.m));
    F.m.innerHTML = (members.length > 1 ? `<option value="">Select a member</option>` : "") + members.map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join("");
    F.m.value = r ? r.m : members.length === 1 ? members[0].id : "";
    F.m.disabled = !!r;
    F.policy.innerHTML = `<option value="">Select a policy</option>` + S.POLICIES.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join("");
    F.policy.value = r ? r.policy : "";
    F.from.value = r ? r.from : date || "";
    F.to.value = r && r.to !== r.from ? r.to : "";
    F.half.checked = !!r?.half; halfWhich = r?.half || "am";
    F.note.value = r ? r.note : "";
    $("#addTitle").textContent = r ? "Edit time off" : "Add time off";
    $("#addSave").textContent = r ? "Save changes" : "Add time off";
    $("#addError").hidden = true;
    Object.values(F).forEach(f => f.removeAttribute("aria-invalid"));
    F.m._sync(); F.policy._sync();
    syncAdd();
    showDrawer($("#addDrawer"), ddBtn(r || F.m.value ? "#fPolicy" : "#fMember"));
  }
  function draft() {
    return { m: F.m.value, policy: F.policy.value, from: F.from.value, to: F.to.value && F.to.value !== F.from.value ? F.to.value : "", half: F.half.checked ? halfWhich : null, note: F.note.value.trim() };
  }
  function syncAdd() {
    const d = draft();
    const single = !d.to;
    F.half.disabled = !single;
    if (!single) F.half.checked = false;
    F.half.closest(".check").title = single ? "" : "Half days are for single-day time off";
    $("#halfSeg").hidden = !F.half.checked;
    setRadio($("#halfSeg"), ".tabs__tab", x => x.dataset.half === halfWhich);
    if (F.from.value) F.to.min = F.from.value; else F.to.removeAttribute("min");
    // Balance hint next to the policy label
    const p = d.policy && S.policyById(d.policy), y = (d.from || TODAY).slice(0, 4);
    if (p && d.m) {
      const b = S.balance(d.m, d.policy, y, editId);
      $("#fPolicyAside").textContent = p.allowance == null ? `No limit · ${b.taken + b.planned} booked in ${y}` : `${b.available} of ${b.entitled} days left in ${y}`;
    } else $("#fPolicyAside").textContent = "";
    // Live summary
    const sum = $("#fSummary");
    if (!d.from || !d.m || !d.policy) { sum.hidden = true; return; }
    const v = S.validate(d, editId), ex = S.excluded(d.from, d.to || d.from);
    const exTxt = [ex.weekend && `${ex.weekend} weekend ${ex.weekend === 1 ? "day" : "days"}`, ...ex.holidays].filter(Boolean).join(", ");
    sum.hidden = false;
    sum.classList.toggle("is-warn", !!v.error);
    if (v.error) { sum.innerHTML = `<strong>Can’t book this yet</strong><span class="sub">${esc(v.error)}</span>`; return; }
    let after = "";
    if (p.allowance != null) { const b = S.balance(d.m, d.policy, y, editId); after = ` · ${b.available - S.workdays(d.from, d.to || d.from, d.half, y)} of ${b.entitled} left after this`; }
    sum.innerHTML = `<strong>${esc(S.fmtDays(v.days))} of ${esc(p.name)}</strong><span class="sub">${esc(S.fmtRange(d.from, d.to || d.from))}${exTxt ? ` · not counting ${esc(exTxt)}` : ""}${esc(after)}</span>`;
  }
  ["change", "input"].forEach(t => $("#addForm").addEventListener(t, e => { if (e.target !== F.note) { e.target.removeAttribute("aria-invalid"); e.target._sync?.(); $("#addError").hidden = true; syncAdd(); } }));
  roving($("#halfSeg"), ".tabs__tab", b => { halfWhich = b.dataset.half; syncAdd(); });
  $("#addForm").addEventListener("submit", e => {
    e.preventDefault();
    const d = draft(), v = S.validate(d, editId);
    if (v.error) {
      const err = $("#addError"); err.textContent = v.error; err.hidden = false;
      const f = F[v.field]; if (f) { f.setAttribute("aria-invalid", "true"); if (f._sync) { f._sync(); $(ddBtn(`#${f.id}`)).focus(); } else f.focus(); }
      return;
    }
    const m = S.memberById(d.m);
    if (editId) {
      const r = S.requests.find(x => x.id === editId), before = { policy: r.policy, from: r.from, to: r.to, half: r.half, note: r.note };
      S.update(editId, { policy: d.policy, from: d.from, to: d.to || d.from, half: d.half, note: d.note });
      hideDrawer(); toast(`Saved ${m.name}’s time off.`, "Undo", () => S.update(r.id, before));
    } else {
      const r = S.add(d);
      hideDrawer();
      toast(`Added ${S.fmtDays(v.days)} of ${S.policyById(d.policy).name} for ${m.name}.`, "Undo", () => S.remove(r.id));
      if (state.view === "calendar") { const t = S.parse(d.from); state.month = { y: t.getFullYear(), m: t.getMonth() }; renderCalendar(); }
    }
  });
  document.addEventListener("click", e => { if (e.target.closest("[data-add]")) openAdd({}); });

  // Re-render whenever the store changes (also keeps an open detail drawer current)
  S.subscribe(render);
  addEventListener("storage", e => { if (e.key === "jb-timeoff-v1") location.reload(); });

  // ---------- Shell: sidebar ----------
  const app = $("#app"), cb = $("#collapseBtn");
  const setCollapsed = c => {
    app.classList.toggle("is-collapsed", c);
    cb.setAttribute("aria-expanded", !c);
    cb.setAttribute("aria-label", c ? "Expand sidebar" : "Collapse sidebar"); cb.title = cb.getAttribute("aria-label");
    document.querySelectorAll(".nav__item").forEach(a => { a.title = c ? a.textContent.trim() : ""; });
    try { localStorage.setItem("jb-sidebar-collapsed", JSON.stringify(c)); } catch { /* storage unavailable */ }
  };
  let savedCollapsed = false; // shared with Dashboard and Time off
  try { savedCollapsed = JSON.parse(localStorage.getItem("jb-sidebar-collapsed")) === true; } catch { /* storage unavailable */ }
  setCollapsed(savedCollapsed);
  cb.addEventListener("click", () => setCollapsed(!app.classList.contains("is-collapsed")));
  requestAnimationFrame(() => requestAnimationFrame(() => $("#app").classList.add("is-ready")));

  // Top-bar clock: shared/top-clock.js (same session as Dashboard and Timesheets).

  /* Overtime bank "Review requests" arrives as ?status=pending&policy=overtime: open Requests with those filters, then tidy the URL. */
  const qs = new URLSearchParams(location.search), statusParam = qs.get("status"), policyParam = qs.get("policy");
  if (statusParam && STATUS_OPTS.some(([id]) => id === statusParam)) state.stat = new Set([statusParam]);
  if (policyParam && S.policyById(policyParam)) state.pol = new Set([policyParam]);
  /* Links from Overtime bank mean "all of these", so drop the default "This week" range */
  if (statusParam || policyParam) { state.range = null; rangePicker.value = null; history.replaceState(null, "", location.pathname + location.hash); }
  route();
  // Dashboard "Edit" arrives as ?edit=<request id>: open that request's edit drawer, then tidy the URL.
  const editParam = new URLSearchParams(location.search).get("edit");
  if (editParam) {
    history.replaceState(null, "", location.pathname + location.hash);
    if (S.requests.some(r => r.id === editParam)) openAdd({ editId: editParam });
  }
})();
