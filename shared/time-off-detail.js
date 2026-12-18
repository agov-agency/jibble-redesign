/* Time off request detail drawer, shared by Time off and Dashboard (Upcoming time off & holidays).
   Needs shared/time-off-store.js and the page to contain #scrim, #toast and the #detDrawer markup
   (aside.drawer with #detTitle, #detBody, #detFoot). Exposes window.JibbleTimeOffDetail:
     drawers({ scrim, beforeShow })  slide-in drawer controller: show, hide, current, focus trap, Escape, scrim click
     toast(msg, action, fn)           the page toast (#toast)
     mount({ drawers, onEdit, avatar }) wires #detDrawer; returns { open(id, ret, anchor), refresh, isOpen, decide }
     open() with `anchor` (an element or a list of them, e.g. a calendar chip's bar) shows the panel as a popover beside it.  */
(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const icon = (id, cls = "i") => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const STATUS_LABEL = { pending: "Pending", approved: "Approved", rejected: "Rejected", cancelled: "Cancelled" };
  const HALF_LABEL = { am: "Morning", pm: "Afternoon" };

  // ---------- Toast ----------
  let toastTimer;
  function toast(msg, action, fn) {
    const t = $("#toast");
    t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button">${esc(action)}</button>` : ""}`;
    t.hidden = false;
    if (action) t.querySelector("button").onclick = () => { fn(); t.hidden = true; };
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, action ? 6000 : 3200);
  }

  // ---------- Drawers ----------
  // Slide the panel out like the clock-in panel, then hide it (instant when motion is reduced).
  function animateOut(el, scrim) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.hidden = true; scrim.hidden = true; return; }
    el.classList.add("is-closing"); scrim.classList.add("is-closing");
    const done = () => { if (!el.classList.contains("is-closing")) return; el.classList.remove("is-closing"); scrim.classList.remove("is-closing"); el.hidden = true; if (!document.querySelector(".drawer:not([hidden]):not(.is-closing)")) scrim.hidden = true; };
    el.addEventListener("animationend", e => { if (e.target === el) done(); });
    setTimeout(done, 300); // fallback if animationend never fires
  }
  /* beforeShow runs before a drawer opens (Time off closes its menus there). Register any page-level Escape
     handler (such as menus) before calling drawers(): it runs first and can preventDefault to keep the drawer open. */
  function drawers({ scrim = $("#scrim"), beforeShow } = {}) {
    let open = null, ret = null;
    function show(el, focusSel, returnTo) {
      if (open && open !== el) open.hidden = true;
      else ret = returnTo || document.activeElement;
      if (beforeShow) beforeShow();
      el.classList.remove("is-closing"); scrim.classList.remove("is-closing");
      scrim.classList.toggle("is-clear", el.classList.contains("drawer--pop")); /* a popover has no dimmed backdrop; the clear scrim still closes it */
      scrim.hidden = false; el.hidden = false; open = el;
      requestAnimationFrame(() => (el.querySelector(focusSel || "select, input, textarea, button:not([data-close])") || el.querySelector("[data-close]")).focus());
    }
    function hide() {
      if (!open) return;
      animateOut(open, scrim); open = null;
      const back = typeof ret === "function" ? ret() : ret;
      if (back && document.contains(back)) back.focus();
      ret = null;
    }
    scrim.addEventListener("click", hide);
    document.addEventListener("click", e => { if (e.target.closest("[data-close]")) { e.preventDefault(); hide(); } });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") {
        if (e.defaultPrevented) return;
        if (open && !document.querySelector("dialog[open]")) { e.preventDefault(); hide(); }
        return;
      }
      if (e.key === "Tab" && open) { // keep focus inside the open drawer
        const f = $$("button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea, [tabindex='0']", open).filter(x => x.offsetParent);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
        else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
      }
    });
    return { show, hide, current: () => open };
  }

  // ---------- Request detail ----------
  function mount({ drawers: D, onEdit, avatar } = {}) {
    const S = window.JibbleTimeOff, drawer = $("#detDrawer");
    const initials = n => { const w = n.split(" ").filter(x => !x.endsWith(".")); return (w[0][0] + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase(); };
    const av = avatar || ((m, size) => `<span class="avatar avatar--${size}${m.id === S.ME ? " avatar--me" : ""}" aria-hidden="true">${window.JibbleAvatars.img(m.name, size)}</span>`);
    let detId = null, rejecting = false;
    /* Popover: Edit sits beside Close in the header; the footer keeps only Reject and Approve (pending), or is hidden. */
    const headEdit = document.createElement("button");
    headEdit.type = "button"; headEdit.className = "round-btn drawer__close det-edit"; headEdit.dataset.det = "edit";
    headEdit.setAttribute("aria-label", "Edit time off"); headEdit.title = "Edit"; headEdit.innerHTML = icon("pencil", "i"); headEdit.hidden = true;
    drawer.querySelector("[data-close]").before(headEdit);
    headEdit.addEventListener("click", () => onEdit(detId));

    function decide(id, status, extra = {}) {
      const r = S.requests.find(x => x.id === id), before = { status: r.status, decidedBy: r.decidedBy, decidedAt: r.decidedAt, reason: r.reason };
      const m = S.memberById(r.m), p = S.policyById(r.policy);
      let over = "";
      if (status === "approved" && p.allowance != null) {
        const b = S.balance(r.m, r.policy, r.from.slice(0, 4), r.id), need = S.workdays(r.from, r.to, r.half, r.from.slice(0, 4));
        if (need > b.available) over = ` It goes ${S.fmtDays(need - b.available)} over ${m.name.split(" ")[0]}’s allowance.`;
      }
      S.update(id, { status, ...extra });
      const verb = { approved: "Approved", rejected: "Rejected", cancelled: "Cancelled" }[status];
      toast(`${verb} ${m.name}’s ${p.name}.${over}`, "Undo", () => S.update(id, before));
    }

    /* Popover placement: beside the anchor's box (right, else left), else under or over it; kept on screen. */
    let anchorBox = null;
    const GAP = 8;
    function place() {
      if (!anchorBox || drawer.hidden) return;
      const a = anchorBox, w = drawer.offsetWidth, h = drawer.offsetHeight, vw = innerWidth, vh = innerHeight;
      const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
      let x, y;
      if (a.right + GAP + w <= vw - GAP) { x = a.right + GAP; y = a.top - GAP; }
      else if (a.left - GAP - w >= GAP) { x = a.left - GAP - w; y = a.top - GAP; }
      else { x = a.left; y = a.bottom + GAP + h <= vh - GAP ? a.bottom + GAP : a.top - GAP - h; }
      drawer.style.left = `${clamp(x, GAP, vw - w - GAP)}px`;
      drawer.style.top = `${clamp(y, GAP, vh - h - GAP)}px`;
    }
    let anchorEls = [];
    const boxOf = els => els.map(e => e.getBoundingClientRect()).reduce((u, r) => ({ left: Math.min(u.left, r.left), top: Math.min(u.top, r.top), right: Math.max(u.right, r.right), bottom: Math.max(u.bottom, r.bottom) }));
    /* On scroll the popover moves with its time off bar by the same amount (no re-clamp), so it stays beside it like part of the page */
    addEventListener("scroll", () => {
      if (!anchorBox || D.current() !== drawer) return;
      if (!anchorEls.every(e => e.isConnected)) anchorEls = [...document.querySelectorAll(`.ev[data-rid="${CSS.escape(detId)}"]`)];
      if (!anchorEls.length) return;
      const b = boxOf(anchorEls), dy = b.top - anchorBox.top, dx = b.left - anchorBox.left;
      anchorBox = b;
      if (dy) drawer.style.top = `${parseFloat(drawer.style.top) + dy}px`;
      if (dx) drawer.style.left = `${parseFloat(drawer.style.left) + dx}px`;
    }, { capture: true, passive: true });
    function open(id, returnTo, anchor) {
      const els = anchor ? [].concat(anchor) : [];
      anchorEls = els;
      anchorBox = els.length ? boxOf(els) : null;
      drawer.classList.toggle("drawer--pop", !!anchorBox);
      if (!anchorBox) { drawer.style.left = drawer.style.top = ""; }
      detId = id; rejecting = false; render();
      if (S.requests.some(x => x.id === id)) { D.show(drawer, $("#detFoot").hidden ? ".det-edit" : "#detFoot .btn--approve, #detFoot .btn--primary, #detFoot .btn", returnTo || els[0]); place(); }
    }
    addEventListener("resize", () => { if (anchorBox && D.current() === drawer) D.hide(); });
    function render() {
      const r = S.requests.find(x => x.id === detId);
      if (!r) { if (D.current() === drawer) D.hide(); return; }
      const m = S.memberById(r.m), p = S.policyById(r.policy), d = S.days(r), ex = S.excluded(r.from, r.to);
      const exTxt = [ex.weekend && `${ex.weekend} weekend ${ex.weekend === 1 ? "day" : "days"}`, ...ex.holidays].filter(Boolean).join(", ");
      $("#detTitle").textContent = p.name;
      let bal = "";
      if (!anchorBox && p.allowance != null && (r.status === "pending" || r.status === "approved")) {
        const y = r.from.slice(0, 4), b = S.balance(r.m, r.policy, y, r.id), after = b.available - S.workdays(r.from, r.to, r.half, y);
        bal = `<p class="det-bal">${r.status === "pending" ? "If approved, " : ""}${esc(m.name.split(" ")[0])} ${r.status === "pending" ? "will have" : "has"} <strong>${after} of ${b.entitled}</strong> ${esc(p.short.toLowerCase())} days left in ${y}.${after < 0 ? " That is over the allowance." : ""}</p>`;
      }
      $("#detBody").innerHTML = `
        <div class="det-head">${av(m, 40)}<span class="mem__text"><span class="mem__name">${esc(m.name)}</span><span class="mem__role">${esc(m.pos)}</span></span></div>
        <dl class="kv-list">
          <dt>Status</dt><dd><span class="tag tag--line tag--${r.status}">${STATUS_LABEL[r.status]}</span></dd>
          <dt>Policy</dt><dd>${esc(p.name)}${p.paid ? "" : `<span class="sub">(unpaid)</span>`}</dd>
          <dt>Dates</dt><dd>${esc(S.fmtRange(r.from, r.to))}${r.half ? ` · ${HALF_LABEL[r.half]}` : ""}</dd>
          ${r.mins ? `<dt>Hours</dt><dd>${esc(S.fmtAmount(r))}</dd>` : anchorBox ? "" : `<dt>Working days</dt><dd>${d}${exTxt ? `<span class="sub">Not counted: ${esc(exTxt)}</span>` : ""}</dd>`}
          ${r.note ? `<dt>Note</dt><dd>${esc(r.note)}</dd>` : ""}
          <dt>Requested</dt><dd>${esc(S.fmtDate(r.created))}</dd>
          ${r.decidedBy && r.status !== "pending" ? `<dt>${STATUS_LABEL[r.status]}</dt><dd>${esc(S.memberById(r.decidedBy).name)} · ${esc(S.fmtDate(r.decidedAt))}</dd>` : ""}
          ${r.reason ? `<dt>Reason</dt><dd>${esc(r.reason)}</dd>` : ""}
        </dl>
        ${bal}
        ${rejecting ? `<label class="field"><span class="field__label">Reason for rejecting <span class="field__aside">Optional, shown to ${esc(m.name.split(" ")[0])}</span></span><textarea id="rejReason" rows="3" maxlength="300" placeholder="Add a reason"></textarea></label>` : ""}`;
      const B = (act, label, cls) => `<button type="button" class="btn ${cls}" data-det="${act}">${label}</button>`;
      let foot;
      const pop = !!anchorBox, inHead = pop && (r.status === "pending" || r.status === "approved");
      headEdit.hidden = !inHead;
      if (rejecting) foot = B("back", "Back", "btn--outlined") + B("reject-confirm", "Reject request", "btn--primary");
      else if (inHead && r.status === "pending") foot = `<span class="spacer"></span>` + B("reject", `${icon("x", "i i-16")}Reject`, "btn--outlined btn--destructive-outlined") + B("approve", `${icon("check", "i i-16")}Approve`, "btn--approve");
      else if (inHead) foot = "";
      else if (r.status === "pending") foot = B("edit", `${icon("pencil", "i i-16")}Edit`, "btn--outlined") + `<span class="spacer"></span>` + B("reject", `${icon("x", "i i-16")}Reject`, "btn--outlined btn--destructive-outlined") + B("approve", `${icon("check", "i i-16")}Approve`, "btn--approve");
      else if (r.status === "approved") foot = B("cancel", r.to < S.TODAY ? "Remove" : "Cancel time off", "btn--outlined btn--destructive-outlined") + `<span class="spacer"></span>` + B("edit", `${icon("pencil", "i i-16")}Edit`, "btn--primary");
      else foot = B("delete", `${icon("trash", "i i-16")}Delete`, "btn--outlined btn--destructive-outlined") + `<span class="spacer"></span>` + B("reopen", "Move back to pending", "btn--outlined");
      $("#detFoot").innerHTML = foot; $("#detFoot").hidden = !foot;
      place(); /* the popover grows or shrinks with its content (e.g. the reject reason) */
    }

    $("#detFoot").addEventListener("click", e => {
      const act = e.target.closest("[data-det]")?.dataset.det; if (!act) return;
      const id = detId;
      if (act === "approve") { decide(id, "approved"); D.hide(); }
      else if (act === "reject") { rejecting = true; render(); $("#rejReason").focus(); }
      else if (act === "back") { rejecting = false; render(); $("#detFoot [data-det=reject]").focus(); }
      else if (act === "reject-confirm") { decide(id, "rejected", { reason: $("#rejReason").value.trim() || undefined }); D.hide(); }
      else if (act === "cancel") { decide(id, "cancelled"); D.hide(); }
      else if (act === "reopen") { const r = S.requests.find(x => x.id === id), v = S.validate(r, id); if (v.error) { toast(v.error); return; } S.update(id, { status: "pending", decidedBy: null, decidedAt: null, reason: undefined }); render(); toast("Moved back to pending."); }
      else if (act === "delete") {
        const r = S.remove(id); D.hide();
        toast(`Deleted ${S.memberById(r.m).name}’s ${S.policyById(r.policy).name}.`, "Undo", () => S.restore(r));
      }
      else if (act === "edit") onEdit(id);
    });

    // Keep an open drawer current when the store changes
    S.subscribe(() => { if (D.current() === drawer) render(); });
    return { open, refresh: render, isOpen: () => D.current() === drawer, decide };
  }

  window.JibbleTimeOffDetail = { drawers, toast, mount };
})();
