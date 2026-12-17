/* Org filters: Locations, Groups, Schedules. One component on every page (user, 2026-12-16), so these three
   look and behave the same everywhere:
   - the button always shows the plain plural label ("Groups"), never "All groups"; a .filter__count chip
     shows from the first selection;
   - the menu is a multi-select: search, checkbox list, "No … found", and a "Clear selection" foot;
   - the options come from one list here, so every page offers the same locations, groups and schedules.
   Load after menu-search.js and before the page script.

   JibbleOrgFilter.mount(wrap, { kind, set, onChange, toggle, align })
     wrap      a .filter element (its contents are replaced)
     kind      "locations" | "groups" | "schedules"
     set       the page's Set of selected ids (mutated in place)
     onChange  called after every selection change (page re-renders, then calls the returned paint())
     toggle    the page's toggleMenu(btn, menu), so open/close stays with the page's other menus
     align     "right" anchors the menu to the button's right edge
   Returns paint(): syncs the count chip, aria-label and checkboxes with `set`.

   JibbleOrgFilter.buttonHTML(kind, n) / menuHTML(kind, set) / bindMenu(menu, set, onChange) are the pieces,
   for pages that build their filter bar themselves (Timesheets). */
(() => {
  if (window.JibbleOrgFilter) return;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const icon = (id, cls = "i") => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;

  const KINDS = {
    locations: { label: "Locations", opts: [
      { id: "main", name: "NY Main Office" }, { id: "east", name: "NY East Office" }, { id: "post", name: "NY Post" }, { id: "remote", name: "Remote" },
    ] },
    groups: { label: "Groups", opts: [
      { id: "design", name: "Design" }, { id: "eng", name: "Engineering" }, { id: "support", name: "Support" }, { id: "ops", name: "Operations" }, { id: "sales", name: "Sales" },
    ] },
    schedules: { label: "Schedules", opts: [
      { id: "std", name: "Standard 9–5" }, { id: "early", name: "Early shift" }, { id: "flex", name: "Flexible" }, { id: "rota", name: "Retail rota" },
    ] },
  };

  const ariaLabel = (kind, n) => `${KINDS[kind].label}${n ? `: ${n} selected` : ""}`;
  const buttonHTML = (kind, n) =>
    `<span>${KINDS[kind].label}</span><span class="filter__count"${n ? "" : " hidden"}>${n || ""}</span>${icon("chevron-down", "i i-16")}`;

  function menuHTML(kind, set) {
    const { label, opts } = KINDS[kind], low = label.toLowerCase();
    return `<label class="field-search field-search--menu">${icon("search", "i i-16")}<span class="sr-only">Search ${low}</span><input type="search" placeholder="Search" data-msearch autocomplete="off"><button type="button" class="field-search__clear" data-sclear aria-label="Clear search" title="Clear search" hidden>${icon("x-circle", "i i-16")}</button></label>
      <div data-list>${opts.map(o => `<label class="menu__opt" data-name="${esc(o.name.toLowerCase())}"><input type="checkbox" value="${esc(o.id)}"${set.has(o.id) ? " checked" : ""}><span class="box">${icon("check")}</span><span>${esc(o.name)}</span></label>`).join("")}</div>
      <p class="menu__empty" data-empty hidden>No ${low} found</p>
      <div class="menu__foot"><button type="button" data-clear>Clear selection</button></div>`;
  }

  function bindMenu(menu, set, onChange) {
    menu.onchange = e => {
      if (!e.target.matches("input[type=checkbox]")) return;
      e.target.checked ? set.add(e.target.value) : set.delete(e.target.value);
      onChange();
    };
    menu.oninput = e => {
      if (!e.target.matches("[data-msearch]")) return;
      menu.querySelector("[data-sclear]").hidden = !e.target.value;
      window.menuSearch?.(menu, e.target.value);
    };
    menu.onclick = e => {
      if (e.target.closest("[data-sclear]")) {
        e.preventDefault();
        const i = menu.querySelector("[data-msearch]");
        i.value = ""; i.dispatchEvent(new Event("input", { bubbles: true })); i.focus();
      } else if (e.target.closest("[data-clear]")) {
        set.clear();
        menu.querySelectorAll("input[type=checkbox]").forEach(i => { i.checked = false; });
        onChange();
        menu.querySelector("[data-msearch]")?.focus();
      }
    };
  }

  let seq = 0;
  function mount(wrap, { kind, set, onChange, toggle, align }) {
    const id = `org-${kind}-${++seq}`;
    wrap.innerHTML = `<button type="button" class="filter__btn" aria-haspopup="true" aria-expanded="false" aria-controls="${id}"></button>
      <div class="menu${align === "right" ? " is-right" : ""}" id="${id}" role="group" aria-label="Filter by ${KINDS[kind].label.toLowerCase()}" hidden>${menuHTML(kind, set)}</div>`;
    const btn = wrap.firstElementChild, menu = wrap.lastElementChild;
    const paint = () => {
      btn.innerHTML = buttonHTML(kind, set.size);
      btn.classList.toggle("is-active", set.size > 0);
      btn.setAttribute("aria-label", ariaLabel(kind, set.size));
      menu.querySelectorAll("input[type=checkbox]").forEach(i => { i.checked = set.has(i.value); });
    };
    btn.addEventListener("click", () => toggle(btn, menu));
    bindMenu(menu, set, () => { onChange(); paint(); });
    paint();
    return paint;
  }

  window.JibbleOrgFilter = { KINDS, opts: kind => KINDS[kind].opts, label: kind => KINDS[kind].label, ariaLabel, buttonHTML, menuHTML, bindMenu, mount };
})();
