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
