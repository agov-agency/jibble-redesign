/* Filter count chip doubles as a clear control (user, 2026-12-16). On a hover-capable pointer, hovering
   .filter__count swaps the number for an × (CSS), and clicking it clears that filter without opening its menu.
   The page's own clear logic does the work: the menu's "Clear selection" ([data-clear]) when it has one,
   otherwise each checked option is unchecked and its change event fired, so page state and rendering stay
   in one place. Keyboard and touch users clear from the menu as before.
   No run-once guard: spa-router drops this page's document listeners on navigation, so each page load re-registers it. */
(() => {
  const canHover = matchMedia("(hover: hover) and (pointer: fine)");
  document.addEventListener("click", e => {
    const chip = e.target.closest?.(".filter__count");
    if (!chip || chip.hidden || !canHover.matches) return;
    const btn = chip.closest(".filter__btn");
    const id = btn?.getAttribute("aria-controls");
    const menu = (id && document.getElementById(id)) || btn?.closest(".filter")?.querySelector(".menu");
    if (!menu) return; // menu not built yet: fall through and open it
    e.preventDefault();
    e.stopImmediatePropagation();
    const clear = menu.querySelector("[data-clear]");
    if (clear) { clear.click(); return; }
    // Handlers may rebuild the menu, so re-query after every change.
    for (let i = 0, box; i < 100 && (box = menu.querySelector("input[type=checkbox]:checked")); i++) {
      box.checked = false;
      box.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }, true);
})();
