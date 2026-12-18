/* Shared top bar, right side: last-out text, time clock (pickers, running timer, resume, clock button),
   members board, notes and account. Renders into <div class="topbar__right" id="topbarRight"> on every page,
   so spacing and behaviour hooks (ids) stay identical. Page scripts load after this one and wire the ids. */
(() => {
  const host = document.getElementById("topbarRight");
  if (!host) return;
  const sprite = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  sprite.setAttribute("width", "0"); sprite.setAttribute("height", "0"); sprite.setAttribute("aria-hidden", "true"); sprite.style.position = "absolute";
  sprite.innerHTML = `<symbol id="i-switch" viewBox="0 0 20 20"><path d="M4 7.5h10.5M11.5 4.5l3 3-3 3M16 12.5H5.5M8.5 9.5l-3 3 3 3"/></symbol>
<symbol id="i-notes" viewBox="0 0 20 20"><path d="M5.5 3.5h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1z"/><path d="M7.5 7.5h5M7.5 10.5h5M7.5 13.5h3"/></symbol>`;
  document.body.prepend(sprite);
  host.innerHTML = `
      <span class="topbar__last" id="topLast">Last out 4 minutes ago</span>
      <div class="clockctl" id="clockCtl">
        <span class="clockctl__state" id="topState" aria-hidden="true"><svg class="i" aria-hidden="true"><use href="#i-play"/></svg></span>
        <div class="pick">
          <button class="chip chip--activity" id="activityBtn" aria-haspopup="listbox" aria-expanded="false"><span id="activityLabel">Meetings</span></button>
          <div class="menu" id="activityMenu" role="listbox" aria-label="Activity" hidden></div>
        </div>
        <div class="pick">
          <button class="chip chip--project" id="projectBtn" aria-haspopup="listbox" aria-expanded="false"><span id="projectLabel">Mobile app</span></button>
          <div class="menu" id="projectMenu" role="listbox" aria-label="Project" hidden></div>
        </div>
      </div>
      <div class="clockrun" id="clockRun" hidden>
        <span class="clockrun__time" id="runTime" role="timer" aria-live="off">0:00:00</span>
        <span class="timer-btn__chips clockrun__now" id="runNow" hidden></span>
        <button class="round-btn timer-btn--switch" id="runSwitch" aria-label="Switch" title="Switch"><svg class="i" aria-hidden="true"><use href="#i-switch-activity"/></svg></button>
        <button class="round-btn timer-btn--break" id="runBreak" aria-label="Start break" title="Start break"><svg class="i" aria-hidden="true"><use href="#i-pause-fill"/></svg></button>
        <button class="round-btn timer-btn--clock-out" id="runStop" aria-label="Clock out" title="Clock out"><svg class="i" aria-hidden="true"><use href="#i-stop"/></svg></button>
      </div>
      <button class="timer-btn--resume timer-btn--36" id="topResumeBtn" hidden></button>
      <button class="round-btn timer-btn--clock-in is-pulsing" id="topClockBtn" aria-label="Clock in"><svg class="i" aria-hidden="true"><use href="#i-play"/></svg></button>
      <button class="round-btn round-btn--member" id="boardBtn" aria-label="Clock in for other members" title="Clock in for other members"><svg class="i i--16" aria-hidden="true"><use href="#i-member-board"/></svg></button>
  `;
  // Profile lives at the bottom of the sidebar.
  const foot = document.querySelector(".sidebar__foot");
  if (foot) {
    foot.insertAdjacentHTML("beforeend", `<div class="pick pick--profile">
        <button class="profile" id="accountBtn" aria-label="Account menu: Jane Long"><span class="avatar avatar--32 avatar--me" aria-hidden="true">${window.JibbleAvatars.img("Jane Long", 32)}</span><span class="profile__txt"><span class="profile__name">Jane Long</span><span class="profile__sub">Owner</span></span></button>
      </div>`);
  }

  /* Clock state swaps (out ↔ in ↔ break). Page scripts run their clock commit through jbClockSwap(fn): the
     update happens inside a view transition, so outgoing controls fade out and the new ones fade in
     (shell.css, "Clock state swap"). Without View Transitions or under reduced motion it just runs fn. */
  /* Morph: controls that appear fly out of the pressed top bar button (else out of the controls they replace)
     to their places; controls that leave fly into the controls that replace them. Names match shell.css. */
  const NAMES = { topLast: "tc-last", clockCtl: "tc-ctl", runTime: "tc-time", runSwitch: "tc-switch", runBreak: "tc-break",
    runStop: "tc-stop", topResumeBtn: "tc-resume", topClockBtn: "tc-btn" };
  const boxes = () => {
    const m = new Map();
    for (const [id, name] of Object.entries(NAMES)) {
      const el = document.getElementById(id);
      // On a break Switch turns into the Resume pill: a different control, so it flies in as new rather than stretching.
      const n = id === "runSwitch" && el?.classList.contains("resume") ? "tc-swresume" : name;
      if (el && el.getClientRects().length) m.set(n, el.getBoundingClientRect());
    }
    return m;
  };
  const mid = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  const hub = (rects) => rects.length ? mid({ left: Math.min(...rects.map(r => r.left)), top: Math.min(...rects.map(r => r.top)),
    width: Math.max(...rects.map(r => r.right)) - Math.min(...rects.map(r => r.left)),
    height: Math.max(...rects.map(r => r.bottom)) - Math.min(...rects.map(r => r.top)) }) : null;
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  /* The last top bar button pressed: kept through a confirm in the clock panel (Stop → Confirm still morphs out of Stop), for 30s at most. */
  let pressed = null, pressedAt = 0;
  document.addEventListener("pointerdown", e => {
    if (host.contains(e.target)) { pressed = e.target.closest("button"); pressedAt = Date.now(); }
    else if (!e.target.closest?.("dialog")) pressed = null;
  }, true);

  window.jbClockSwap = (fn) => {
    // A hidden page skips view transitions anyway (and rejects them); just update.
    if (!document.startViewTransition || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return fn();
    const before = boxes();
    const from0 = pressed && Date.now() - pressedAt < 30000 && pressed.getClientRects().length ? mid(pressed.getBoundingClientRect()) : null;
    pressed = null;
    const root = document.documentElement;
    root.classList.add("is-clock-swap"); // lets the dashboard widget's action row join this transition (shell.css)
    const t = document.startViewTransition(fn);
    t.finished.finally(() => root.classList.remove("is-clock-swap"));
    t.ready.then(() => {
      const after = boxes();
      const gone = [...before].filter(([n]) => !after.has(n)), came = [...after].filter(([n]) => !before.has(n));
      const from = from0 || hub(gone.map(([, r]) => r)), to = hub(came.map(([, r]) => r)) || from;
      if (!from || !to) return;
      const move = css("--ease-emphasized") || "ease-out", fade = css("--ease-standard") || "ease";
      const away = (p, c) => `translate(${p.x - c.x}px, ${p.y - c.y}px) scale(.3)`;
      // Path and fade run on separate curves: the path on the emphasized curve, the fade on the even opacity
      // curve over the first half, so a control is visible for most of its flight instead of popping in at once.
      came.forEach(([n, r], i) => {
        const pseudoElement = `::view-transition-new(${n})`, delay = 40 + i * 40;
        root.animate([{ transform: away(from, mid(r)) }, { transform: "none" }], { duration: 420, delay, easing: move, fill: "both", pseudoElement });
        root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 210, delay, easing: fade, fill: "both", pseudoElement });
      });
      gone.forEach(([n, r]) => {
        const pseudoElement = `::view-transition-old(${n})`;
        root.animate([{ transform: "none" }, { transform: away(to, mid(r)) }], { duration: 260, easing: css("--ease-in") || "ease-in", fill: "both", pseudoElement });
        root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: fade, fill: "both", pseudoElement });
      });
    }).catch(() => {});
  };

  /* Tooltips for icon-only buttons (every page): an icon button's title (else its aria-label) shows in the shared
     .tooltip after a short hover, or at once on keyboard focus. The native title is held back while it shows,
     so the two never double up. Keep the title short and generic ("Adjust overtime bank");
     the aria-label can carry the row context ("Adjust Devon Miles’s overtime bank") for screen readers. Opt out with data-no-tip; [data-tip] elements keep their page's own tooltip.
     Only small controls count, so card-sized overlay buttons (e.g. dashboard time off cards) stay quiet. */
  const tip = document.createElement("div");
  tip.className = "tooltip"; tip.id = "iconTip"; tip.setAttribute("role", "tooltip"); tip.hidden = true;
  document.body.append(tip);
  let tipFor = null, tipTimer = 0;
  const tipLabel = (el) => {
    if (el.closest("[data-tip], [data-tip-rows], [data-no-tip]") || el.matches(":disabled")) return "";
    if (el.dataset.hint) return el.dataset.hint; // any control can ask for this tooltip explicitly, text or not
    const r = el.getBoundingClientRect();
    if (!r.width || r.width > 64 || r.height > 64) return "";
    const text = [...el.childNodes].some(n => n.nodeType === 3 ? n.textContent.trim() :
      n.nodeType === 1 && n.tagName.toLowerCase() !== "svg" && n.textContent.trim() && n.getBoundingClientRect().width > 1);
    return text ? "" : (el.dataset.tipTitle || el.getAttribute("title") || el.getAttribute("aria-label") || "").trim();
  };
  const hideTip = () => {
    clearTimeout(tipTimer); tip.hidden = true;
    if (tipFor?.dataset.tipTitle != null) { if (!tipFor.hasAttribute("title")) tipFor.title = tipFor.dataset.tipTitle; delete tipFor.dataset.tipTitle; }
    tipFor = null;
  };
  const showTip = (el, label) => {
    tip.textContent = label; tip.hidden = false;
    tip.style.left = "0px"; tip.style.top = "0px";
    const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, gap = 6, m = 8;
    let top = r.bottom + gap;
    if (top + h > innerHeight - m) top = r.top - gap - h;
    tip.style.left = `${Math.round(Math.min(Math.max(m, r.left + r.width / 2 - w / 2), innerWidth - w - m))}px`;
    tip.style.top = `${Math.round(top)}px`;
  };
  const armTip = (el, delay) => {
    if (el === tipFor) return;
    hideTip();
    const label = tipLabel(el);
    if (!label) return;
    tipFor = el;
    if (el.hasAttribute("title")) { el.dataset.tipTitle = el.title; el.removeAttribute("title"); }
    tipTimer = setTimeout(() => { if (tipFor === el && el.isConnected) showTip(el, label); }, delay);
  };
  const ICON_BTN = "button, a[href], [role='button']";
  document.addEventListener("mouseover", e => { const el = e.target.closest?.(ICON_BTN); if (el) armTip(el, 400); else if (tipFor) hideTip(); });
  document.addEventListener("mouseout", e => { if (tipFor && !tipFor.contains(e.relatedTarget)) hideTip(); });
  document.addEventListener("focusin", e => { const el = e.target.closest?.(ICON_BTN); if (el && el.matches(":focus-visible")) armTip(el, 0); });
  document.addEventListener("focusout", () => { if (tipFor) hideTip(); });
  document.addEventListener("pointerdown", () => { if (tipFor) hideTip(); }, true);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && tipFor) hideTip(); });
  addEventListener("scroll", () => { if (tipFor) hideTip(); }, { capture: true, passive: true });
})();
