/* Date range picker (Airbnb-style): two months side by side (one below 720px), then one row of preset chips.
   No Start / End fields, no Apply / Cancel. Clicking a preset chip commits it and closes; picking the second day commits and closes;
   No clear control: the page's own "Clear filters" resets it via `value = null`. Escape / outside click close without changing the committed value (a half-picked range is discarded).
   createRangePicker(trigger, { value, presets, onChange, emptyLabel, today }) turns `trigger` (a .filter__btn whose first <span> is the label)
   into the opener and returns { value (get/set), close }. `value` is { from, to } (local midnight Date objects) or null for "no range".
   `presets` is [{ label, range(today) -> { from, to } }].
   Same visual language as shared/date-picker.js (36px square cells, today marker, .dp__nav chevrons); styles are the `.rp` block at the end of shared/components.css. */
function createRangePicker(trigger, opts = {}) {
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const mq = window.matchMedia("(max-width: 719px)"); /* one month below this width */
  const shown = () => mq.matches ? 1 : 2;
  const day = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const same = (a, b) => !!a && !!b && +day(a) === +day(b);
  const today = day(opts.today || new Date());
  const presets = opts.presets || [];
  const emptyLabel = opts.emptyLabel || "Any dates";
  const copy = v => v && v.from && v.to ? { from: day(v.from), to: day(v.to) } : null;
  const chevron = d => `<svg class="i" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const fmt = (d, year) => `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}${year ? " " + d.getFullYear() : ""}`;

  let committed = copy(opts.value);
  let draft = { from: null, to: null };
  let anchor = new Date(today.getFullYear(), today.getMonth(), 1); /* first month shown; the right grid is the next one */
  let cursor = today; /* the day that has keyboard focus */
  let hover = null;
  /* Month/year chooser (as in date-picker.js): a month title opens the months of its year, the year title opens the decade.
     `chooser` is null on the days view, else { view: "months" | "years", year, col } where col is the month column whose title was clicked. */
  let chooser = null;

  const rangeOf = p => { const r = p.range(today); return { from: day(r.from), to: day(r.to) }; };
  const presetFor = v => v && presets.find(p => { const r = rangeOf(p); return same(r.from, v.from) && same(r.to, v.to); });
  const labelFor = v => {
    if (!v) return emptyLabel;
    const p = presetFor(v);
    if (p) return p.label;
    if (same(v.from, v.to)) return fmt(v.from, v.from.getFullYear() !== today.getFullYear());
    const y = today.getFullYear(), fy = v.from.getFullYear(), ty = v.to.getFullYear();
    if (fy === y && ty === y) return `${fmt(v.from)} – ${fmt(v.to)}`;
    return fy === ty ? `${fmt(v.from)} – ${fmt(v.to, true)}` : `${fmt(v.from, true)} – ${fmt(v.to, true)}`;
  };
  const paintTrigger = () => { const s = trigger.querySelector("span"); if (s) s.textContent = labelFor(committed); trigger.classList.toggle("is-set", !!committed); };

  const pop = document.createElement("div");
  pop.className = "rp";
  pop.hidden = true;
  pop.setAttribute("role", "dialog");
  pop.setAttribute("aria-label", "Choose a date range");
  pop.innerHTML = `<div class="rp__months"></div>
    <div class="rp__foot"><div class="rp__chips" role="group" aria-label="Presets">${presets.map((p, i) => `<button type="button" class="rp__chip" data-preset="${i}" aria-pressed="false">${p.label}</button>`).join("")}</div></div>`;
  const monthsEl = pop.querySelector(".rp__months");
  trigger.after(pop);
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-expanded", "false");

  const monthAt = n => new Date(anchor.getFullYear(), anchor.getMonth() + n, 1);
  const renderMonth = (first, hasPrev, hasNext) => {
    const lead = (first.getDay() + 6) % 7, total = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    let cells = "";
    for (let i = 0; i < 42; i++) {
      const n = i - lead + 1;
      if (n < 1 || n > total) { cells += `<span class="rp__cell is-blank" aria-hidden="true"></span>`; continue; }
      const d = new Date(first.getFullYear(), first.getMonth(), n);
      cells += `<button type="button" class="rp__cell${same(d, today) ? " is-today" : ""}" data-t="${+d}" tabindex="${same(d, cursor) ? 0 : -1}" aria-label="${d.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}">${n}</button>`;
    }
    const prev = hasPrev ? `<button type="button" class="dp__nav" data-nav="-1" aria-label="Previous month">${chevron("M10 3.5L5.5 8l4.5 4.5")}</button>` : `<span class="rp__nav-gap"></span>`;
    const next = hasNext ? `<button type="button" class="dp__nav" data-nav="1" aria-label="Next month">${chevron("M6 3.5L10.5 8 6 12.5")}</button>` : `<span class="rp__nav-gap"></span>`;
    return `<div class="rp__month"><div class="rp__head">${prev}<button type="button" class="dp__title rp__title" data-up="${+first}" aria-live="polite" aria-label="${MONTHS[first.getMonth()]} ${first.getFullYear()}, choose a month">${MONTHS[first.getMonth()].slice(0, 3)} ${first.getFullYear()}<span class="dp__title-chev">${chevron("M4.5 6.5L8 10l3.5-3.5")}</span></button>${next}</div>
      <div class="dp__week">${WEEK.map(w => `<span aria-label="${w}"><span aria-hidden="true">${w[0]}</span></span>`).join("")}</div><div class="rp__grid" role="grid">${cells}</div></div>`;
  };
  const decade = y => Math.floor(y / 10) * 10;
  /* The chooser spans both month columns: chevrons step a year (months) or a decade (years). */
  const renderChooser = () => {
    const { view, year, col } = chooser, shownMonth = monthAt(col);
    const cells = view === "months"
      ? MONTHS.map((n, i) => {
          const on = shownMonth.getFullYear() === year && shownMonth.getMonth() === i, now = today.getFullYear() === year && today.getMonth() === i;
          return `<button type="button" class="dp__cell dp__cell--wide${on ? " is-selected" : ""}${now ? " is-today" : ""}" data-m="${i}" tabindex="${on || (!shownMonth || shownMonth.getFullYear() !== year) && i === 0 ? 0 : -1}">${n}</button>`;
        })
      : Array.from({ length: 10 }, (_, i) => decade(year) + i).map(y =>
          `<button type="button" class="dp__cell dp__cell--wide${shownMonth.getFullYear() === y ? " is-selected" : ""}${today.getFullYear() === y ? " is-today" : ""}" data-y="${y}" tabindex="${y === year ? 0 : -1}">${y}</button>`);
    const step = view === "months" ? "year" : "decade";
    const title = view === "months" ? String(year) : `${decade(year)} – ${decade(year) + 9}`;
    monthsEl.innerHTML = `<div class="rp__chooser"><div class="rp__head">
        <button type="button" class="dp__nav" data-cnav="-1" aria-label="Previous ${step}">${chevron("M10 3.5L5.5 8l4.5 4.5")}</button>
        <button type="button" class="dp__title rp__title" data-cup ${view === "years" ? "disabled" : ""} aria-live="polite">${title}${view === "years" ? "" : `<span class="dp__title-chev">${chevron("M4.5 6.5L8 10l3.5-3.5")}</span>`}</button>
        <button type="button" class="dp__nav" data-cnav="1" aria-label="Next ${step}">${chevron("M6 3.5L10.5 8 6 12.5")}</button>
      </div><div class="dp__grid dp__grid--wide rp__choices">${cells.join("")}</div></div>`;
  };
  const render = () => {
    /* Hold the days view's height while the chooser shows, so the popup and its preset row don't jump. */
    if (chooser && !monthsEl.style.minHeight) monthsEl.style.minHeight = `${monthsEl.offsetHeight}px`;
    if (!chooser) monthsEl.style.minHeight = "";
    if (chooser) return renderChooser();
    /* The cursor must live in a shown month so a tab stop always exists. */
    const c = new Date(cursor.getFullYear(), cursor.getMonth(), 1), a = monthAt(0), b = monthAt(shown() - 1);
    if (+c < +a || +c > +b) cursor = day(a);
    monthsEl.innerHTML = shown() === 1 ? renderMonth(a, true, true) : renderMonth(a, true, false) + renderMonth(monthAt(1), false, true);
    paint();
  };

  /* Range classes and field texts are painted in place so hovering never rebuilds the grid. */
  const paint = () => {
    let lo = draft.from, hi = draft.to, preview = false;
    if (lo && !hi && hover) { preview = true; hi = hover; if (hi < lo) [lo, hi] = [hi, lo]; }
    else if (lo && hi && hi < lo) [lo, hi] = [hi, lo];
    monthsEl.querySelectorAll("button.rp__cell").forEach(el => {
      const d = new Date(+el.dataset.t), isFrom = same(d, draft.from), isTo = same(d, draft.to);
      /* One --primary-50 band, ends included, like the Timesheets week row; no filled ends, even while picking (a lone first day is a one-day band). */
      const a = lo, b = hi || lo;
      el.classList.toggle("is-in", !!a && d >= a && d <= b);
      el.classList.toggle("is-start", !!a && same(d, a));
      el.classList.toggle("is-end", !!a && same(d, b));
      el.classList.toggle("is-preview", preview && !!lo && !!hi && d >= lo && d <= hi);
      if (isFrom || isTo) el.setAttribute("aria-pressed", "true"); else el.removeAttribute("aria-pressed");
    });
    const m = !!draft.from && !!draft.to && presets.find(p => { const r = rangeOf(p); return same(r.from, draft.from) && same(r.to, draft.to); });
    pop.querySelectorAll("[data-preset]").forEach(b => { const on = !!m && presets[+b.dataset.preset] === m; b.setAttribute("aria-pressed", on); b.classList.toggle("is-selected", on); });
  };

  const focusCell = () => (chooser ? monthsEl.querySelector('.rp__choices [tabindex="0"]') || monthsEl.querySelector(".rp__choices button")
    : monthsEl.querySelector('.rp__cell[tabindex="0"]') || monthsEl.querySelector("button.rp__cell"))?.focus();
  const isOpen = () => !pop.hidden;
  const close = refocus => {
    if (!isOpen()) return;
    pop.hidden = true; trigger.setAttribute("aria-expanded", "false");
    hover = null; chooser = null;
    if (refocus) trigger.focus();
  };
  const open = () => {
    draft = committed ? { from: new Date(committed.from), to: new Date(committed.to) } : { from: null, to: null };
    anchor = draft.from ? new Date(draft.from.getFullYear(), draft.from.getMonth(), 1) : new Date(today.getFullYear(), today.getMonth(), 1);
    cursor = draft.from || today; hover = null; chooser = null; render();
    pop.classList.remove("is-right", "is-up");
    pop.hidden = false; trigger.setAttribute("aria-expanded", "true");
    const box = trigger.getBoundingClientRect(), scroller = trigger.closest("dialog") || document.body, top = Math.max(0, scroller.getBoundingClientRect().top);
    pop.classList.toggle("is-up", window.innerHeight - box.bottom < pop.offsetHeight + 12 && box.top - top > pop.offsetHeight + 12);
    pop.style.left = "";
    const over = box.left + pop.offsetWidth - (window.innerWidth - 16);
    pop.classList.remove("is-right");
    /* Too wide to open from the trigger's left edge: slide left only as far as needed to stay 16px inside the window */
    if (over > 0) pop.style.left = `${-Math.min(over, box.left - 16)}px`;
    focusCell();
    pop.scrollIntoView({ block: "nearest" });
  };
  const commit = (v, closeAfter) => {
    committed = v ? { from: day(v.from), to: day(v.to) } : null;
    paintTrigger();
    if (closeAfter) close(true);
    opts.onChange?.(copy(committed));
  };

  const pick = d => {
    d = day(d);
    hover = null; cursor = d;
    if (draft.from && !draft.to) {
      if (d < draft.from) { draft.to = draft.from; draft.from = d; } else draft.to = d;
      return true; /* range complete */
    }
    draft.from = d; draft.to = null;
    return false;
  };

  trigger.addEventListener("click", () => isOpen() ? close(true) : open());
  pop.addEventListener("click", e => {
    const t = e.target.closest("button");
    if (!t || t.disabled) return;
    if (t.dataset.t) {
      if (pick(new Date(+t.dataset.t))) return commit(draft, true);
      paint(); t.focus(); return;
    }
    if (t.dataset.preset) {
      return commit(rangeOf(presets[+t.dataset.preset]), true);
    }
    if (t.dataset.up) { /* a month title: open its year's months */
      const m = new Date(+t.dataset.up);
      chooser = { view: "months", year: m.getFullYear(), col: +m === +monthAt(0) ? 0 : 1 }; render(); focusCell(); return;
    }
    if (t.hasAttribute("data-cup")) { chooser.view = "years"; render(); focusCell(); return; }
    if (t.dataset.cnav) {
      chooser.year += (chooser.view === "months" ? 1 : 10) * +t.dataset.cnav; render();
      monthsEl.querySelector(`[data-cnav="${t.dataset.cnav}"]`)?.focus(); return;
    }
    if (t.dataset.y) { chooser = { ...chooser, view: "months", year: +t.dataset.y }; render(); focusCell(); return; }
    if (t.dataset.m) { /* show the picked month in the column whose title was clicked */
      const m = new Date(chooser.year, +t.dataset.m, 1);
      anchor = new Date(m.getFullYear(), m.getMonth() - chooser.col, 1);
      cursor = m; chooser = null; render(); focusCell(); return;
    }
    if (t.dataset.nav) {
      anchor = monthAt(+t.dataset.nav); render();
      (monthsEl.querySelector(`[data-nav="${t.dataset.nav}"]`))?.focus(); return;
    }
  });
  /* Hover previews the range once a start is set. */
  monthsEl.addEventListener("pointerover", e => {
    const t = e.target.closest?.("button.rp__cell");
    if (!t || !draft.from || draft.to) return;
    hover = day(new Date(+t.dataset.t)); paint();
  });
  monthsEl.addEventListener("pointerleave", () => { if (hover) { hover = null; paint(); } });
  monthsEl.addEventListener("focusin", e => {
    const t = e.target.closest?.("button.rp__cell");
    if (t && draft.from && !draft.to) { hover = day(new Date(+t.dataset.t)); paint(); }
  });

  /* Keys: arrows move a day / a week across both months, PageUp/PageDown a month, Escape discards and refocuses the trigger, Tab cycles inside. */
  pop.addEventListener("keydown", e => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (chooser) { chooser = null; render(); focusCell(); } else close(true); return; }
    if (e.key === "Tab") {
      const items = [...pop.querySelectorAll("button:not(:disabled):not([hidden])")].filter(b => b.tabIndex >= 0 && b.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || !pop.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      return;
    }
    if (!e.target.classList.contains("rp__cell")) return;
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    let next = null;
    if (delta !== undefined) next = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + delta);
    else if (e.key === "PageUp" || e.key === "PageDown") next = new Date(cursor.getFullYear(), cursor.getMonth() + (e.key === "PageUp" ? -1 : 1), cursor.getDate());
    if (!next) return;
    e.preventDefault();
    cursor = next;
    const m = new Date(next.getFullYear(), next.getMonth(), 1);
    if (+m < +monthAt(0)) anchor = m; else if (+m > +monthAt(shown() - 1)) anchor = new Date(m.getFullYear(), m.getMonth() - (shown() - 1), 1);
    render(); focusCell();
    if (draft.from && !draft.to) { hover = day(cursor); paint(); }
  });

  /* "Inside" is judged by the event path and the popup's on-screen box (as in date-picker.js). */
  const inside = e => {
    if (e.composedPath().some(n => n === pop || n === trigger)) return true;
    const r = pop.getBoundingClientRect();
    return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  };
  document.addEventListener("pointerdown", e => { if (isOpen() && !inside(e)) close(false); });
  let pressing = false; /* a pointer is down inside the popup: focus may jump around, which must not count as leaving */
  ["pointerdown", "pointerup"].forEach(type => window.addEventListener(type, e => {
    if (!isOpen() || e.clientX === undefined) return;
    const r = pop.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    if (type === "pointerdown") pressing = true;
    else setTimeout(() => { pressing = false; if (isOpen() && !pop.contains(document.activeElement)) focusCell(); }, 0);
  }, true));
  pop.addEventListener("mousedown", e => e.preventDefault());
  pop.addEventListener("focusout", e => { if (isOpen() && !pressing && e.relatedTarget && !pop.contains(e.relatedTarget) && !trigger.contains(e.relatedTarget)) close(false); });
  mq.addEventListener?.("change", () => { if (isOpen()) render(); });
  paintTrigger();

  return {
    get value() { return copy(committed); },
    set value(v) { committed = copy(v); paintTrigger(); if (isOpen()) close(false); },
    close
  };
}
