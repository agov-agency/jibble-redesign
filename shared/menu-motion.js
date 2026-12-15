/* Dropdown exit motion. Menus close by setting `hidden` (unchanged everywhere); this keeps a just-hidden
   .menu, .dp or .rp painted with .is-closing until its exit animation ends. `el.hidden` stays true the whole
   time, so open/close checks in page scripts keep working. The account menu runs its own exit (account.js). */
(() => {
  if (window.__menuMotion) return;
  window.__menuMotion = true;
  const SEL = ".menu:not(.menu--account), .dp, .rp";
  const finish = (el, tok) => { if (!tok || el._closeTok === tok) { el._closeTok = null; el.classList.remove("is-closing"); } };
  new MutationObserver(records => {
    for (const r of records) {
      const el = r.target;
      if (!el.matches?.(SEL)) continue;
      if (!el.hidden) { finish(el); continue; }           // reopened mid-exit: the enter animation restarts
      if (r.oldValue !== null || !el.isConnected) continue;  // was already hidden
      const tok = el._closeTok = {};
      el.classList.add("is-closing");
      if (!el.getAnimations().length) { finish(el); continue; }
      const onEnd = e => { if (e.target === el) { el.removeEventListener("animationend", onEnd); finish(el, tok); } };
      el.addEventListener("animationend", onEnd);
      setTimeout(() => { el.removeEventListener("animationend", onEnd); finish(el, tok); }, 300); // safety net
    }
  }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ["hidden"], attributeOldValue: true });
})();

/* Dropdown height motion. When an open .menu, .dp or .rp changes height because its content changed
   (a radio reveals a field, a list filters, an error appears), the height glides from the old value
   to the new one at one speed everywhere: --dur-base with --ease-out, the same as a menu opening.
   Opening and closing are left to the fade above; reduced motion skips the glide. */
(() => {
  if (window.__menuHeightMotion || !("ResizeObserver" in window)) return;
  window.__menuHeightMotion = true;
  const SEL = ".menu, .dp, .rp";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const token = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const ms = v => (v.endsWith("ms") ? parseFloat(v) : parseFloat(v) * 1000) || 180;
  const natural = el => { const s = el.style.height; el.style.height = ""; const h = el.getBoundingClientRect().height; el.style.height = s; return h; };
  const glide = (el, from, to) => {
    const prevOverflow = el.style.overflow;
    el.style.overflow = "hidden";
    const a = el._hAnim = el.animate([{ height: `${from}px` }, { height: `${to}px` }],
      { duration: ms(token("--dur-base")), easing: token("--ease-out") || "ease-out" });
    const done = () => {
      if (el._hAnim !== a) return;
      el._hAnim = null;
      el.style.overflow = prevOverflow;
      const now = natural(el);              // content changed again mid-glide: carry on from where it is
      el._h = now;
      if (Math.abs(now - to) > 1 && !el.hidden) glide(el, to, now);
    };
    a.onfinish = done; a.oncancel = done;
  };
  /* A menu footer (Clear selection) that appears while its menu is open, whether by CSS (:has) or by
     `hidden`, unfolds with the same motion. Created before the menu observer so it runs first in a frame
     and still sees the menu's previous height (0 means the menu itself is just opening: no unfold). */
  const footRo = new ResizeObserver(entries => {
    for (const e of entries) {
      const el = e.target;
      if (el._foldAnim) continue;
      const h = e.borderBoxSize?.[0]?.blockSize ?? el.getBoundingClientRect().height;
      const prev = el._fh;
      el._fh = h;
      const box = el.closest(SEL);
      if (prev === 0 && h > 0 && box && !box.hidden && box._h > 0) fold(el, true);
    }
  });
  const ro = new ResizeObserver(entries => {
    for (const e of entries) {
      const el = e.target;
      if (el._hAnim) continue;              // our own glide is resizing it
      const h = e.borderBoxSize?.[0]?.blockSize ?? el.getBoundingClientRect().height;
      const prev = el._h;
      el._h = h;
      if (el._hHold) continue;              // a reveal/collapse inside is already moving it at the same speed
      if (!prev || !h || el.hidden || el.classList.contains("is-closing") || reduce.matches || Math.abs(h - prev) < 1) continue;
      glide(el, prev, h);
    }
  });
  /* Reveal or collapse a block inside a dropdown with the same motion as the dropdown's own glide: its
     height (and vertical padding) runs 0 ↔ natural at --dur-base / --ease-out, and the dropdown follows it
     instead of gliding on its own, so the two move as one. */
  const fold = (el, open) => {
    const box = el.closest(SEL);
    el._foldAnim?.cancel();
    if (open) el.hidden = false;
    if (reduce.matches || !el.isConnected) { if (!open) el.hidden = true; return; }
    const cs = getComputedStyle(el);
    const full = { height: `${el.getBoundingClientRect().height}px`, paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom };
    const zero = { height: "0px", paddingTop: "0px", paddingBottom: "0px" };
    if (box) box._hHold = (box._hHold || 0) + 1;
    const prevOverflow = el.style.overflow;
    el.style.overflow = "hidden";
    const a = el._foldAnim = el.animate(open ? [zero, full] : [full, zero],
      { duration: ms(token("--dur-base")), easing: token("--ease-out") || "ease-out", fill: open ? "none" : "forwards" });
    const end = () => {
      a.onfinish = a.oncancel = null;
      if (el._foldAnim === a) {
        el._foldAnim = null; el.style.overflow = prevOverflow;
        if (!open && a.playState === "finished") { el.hidden = true; a.cancel(); } // hide before the held 0 height lets go
      }
      if (box) box._hHold = Math.max(0, box._hHold - 1);
    };
    a.onfinish = end; a.oncancel = end;
  };
  window.JibbleMotion = { reveal: el => fold(el, true), collapse: el => fold(el, false) };

  const watch = el => { if (!el._hWatched) { el._hWatched = true; ro.observe(el); } };
  const watchFoot = el => { if (!el._fWatched) { el._fWatched = true; el._fh = el.getBoundingClientRect().height; footRo.observe(el); } }; // a footer hidden from the start counts as 0
  const scan = root => {
    if (root.matches?.(SEL)) watch(root); root.querySelectorAll?.(SEL).forEach(watch);
    if (root.matches?.(".menu__foot")) watchFoot(root); root.querySelectorAll?.(".menu__foot").forEach(watchFoot);
  };
  scan(document);
  new MutationObserver(records => {
    for (const r of records) {
      if (r.type === "attributes") { if (r.target.matches?.(SEL)) watch(r.target); continue; }
      r.addedNodes.forEach(n => n.nodeType === 1 && scan(n));
    }
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden"] });
})();
