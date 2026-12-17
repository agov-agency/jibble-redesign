/* Segmented control and top bar tabs: animated selection. Every .seg and .tabs gets one .seg__pill
   (the white selected tab), which slides to the selected option whenever its state changes:
   .seg__opt[aria-checked="true"] in a .seg, .tabs__tab[aria-selected="true"] in a .tabs. Page scripts
   keep setting aria-checked / aria-selected as before; this script only watches. Works for controls
   rendered later (clock panel, /system/ demos) and for hidden ones (placed once they get a size).
   Reduced motion: the pill jumps without sliding. */
(function () {
  // Not in spa-router's PERSIST list: it runs again on each SPA page, whose observers the router tears down.
  var reduce = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var GROUP = ".seg, .tabs";
  var SELECTED = '.seg__opt[aria-checked="true"], .tabs__tab[aria-selected="true"]';

  function place(seg, animate) {
    var pill = seg._segPill;
    var opt = seg.querySelector(SELECTED);
    if (!pill) return;
    if (!opt || !opt.offsetWidth) { pill.style.opacity = "0"; return; }
    var wasHidden = pill.style.opacity === "0";
    pill.classList.toggle("is-instant", !animate || wasHidden || reduce.matches);
    pill.style.opacity = "";
    pill.style.width = opt.offsetWidth + "px";
    pill.style.height = opt.offsetHeight + "px";
    pill.style.transform = "translate(" + opt.offsetLeft + "px, " + opt.offsetTop + "px)";
  }

  function mount(seg) {
    if (seg._segPill) return;
    var pill = document.createElement("span");
    pill.className = "seg__pill";
    pill.setAttribute("aria-hidden", "true");
    seg.insertBefore(pill, seg.firstChild);
    seg._segPill = pill;
    seg.classList.add("has-pill");
    place(seg, false);
    if ("ResizeObserver" in window) new ResizeObserver(function () { place(seg, false); }).observe(seg);
  }

  function scan(root) {
    if (root.nodeType !== 1) return;
    if (root.matches(GROUP)) mount(root);
    Array.prototype.forEach.call(root.querySelectorAll(GROUP), mount);
  }

  scan(document.body);

  /* Scope switch (Organization / Managed by me / Personal). Page scripts need no code: they keep setting
     aria-checked and rendering. Only user picks animate (pointerdown / keydown inside .scope-switch,
     which also snapshots the content before the page re-renders), not programmatic resets.
     Rows (tbody > tr, ul > li, calendar .ev) inside a [data-scope-content] region move as one flow,
     every part on one duration and curve (1.5 × --dur-slow, --ease-emphasized):
       a row that leaves is wiped away by a mask from its bottom edge up and fades out while it rides the flow,
       rows that stay slide from their old place to the new one,
       a row that arrives is unmasked from the top down and fades in while it rides the flow.
     Each leaving row heads for the new top of the next row that stays (each arriving row starts from the
     old top of the next row that stays), so a mask's moving edge is always the edge of its neighbour and
     nothing overlaps. When no row of a list stays, the old rows wipe away first, then the new ones open.
     The region's height eases from the old size to the new one on the same curve
     (data-scope-content="rows": not, for a region another script lays out).
     Rows are matched by key: data-key, data-rid, data-id, data-row or data-name, else the row header's
     text (th[scope=row]), else the first cell that has text (plus the calendar day, data-day).
     A region with no rows (charts) fades in with an 8px rise; a region that was hidden and now shows
     (an empty state) fades in. Fades end at the element's own resting opacity. Reduced motion: fades only. */
  var SCOPE_ROWS = "tbody > tr, ul > li, .ev";
  var scopeSnap = null;
  function cssVar(name, fallback) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback; }
  // The build minifies tokens to seconds (240ms → .24s), so read either unit.
  function ms(v) { return parseFloat(v) * (/[^m]s$/.test(v) ? 1000 : 1); }
  function timing() { return { dur: (ms(cssVar("--dur-slow", "240ms")) || 240) * 1.5, ease: cssVar("--ease-emphasized", "ease-out") }; }
  function px(v) { return parseFloat(v) || 0; }
  function rowKey(el) {
    var d = el.dataset, day = el.closest("[data-day]");
    var k = d.key || d.rid || d.id || d.row || d.name || el.getAttribute("aria-label") || textKey(el);
    return (day ? day.dataset.day + "|" : "") + k;
  }
  // No key attribute: the row header (th[scope=row]), else the first cell with text (a leading checkbox
  // or icon cell has none), else the row's own text.
  function textKey(el) {
    var cells = el.children, head = el.querySelector(':scope > th[scope="row"]');
    if (head && head.textContent.trim()) return head.textContent.trim().slice(0, 80);
    for (var i = 0; i < cells.length; i++) { var s = cells[i].textContent.trim(); if (s) return s.slice(0, 80); }
    return el.textContent.trim().slice(0, 80);
  }
  // Rows flow within their group: their parent element, except calendar bars, which group by their day
  // (the calendar re-renders, so its cells are new elements; the day is what stays).
  function groupOf(el) { var day = el.classList.contains("ev") && el.closest("[data-day]"); return day ? "day:" + day.dataset.day : el.parentElement; }
  function rowsOf(region) {
    return Array.prototype.filter.call(region.querySelectorAll(SCOPE_ROWS), function (r) { return r.getClientRects().length; });
  }
  function snapRegion(region) {
    var shown = region.getClientRects().length > 0;
    return {
      region: region, shown: shown, height: shown ? region.getBoundingClientRect().height : 0,
      rows: shown ? rowsOf(region).map(function (r) {
        var t = r.closest("table");
        return { el: r, key: rowKey(r), parent: groupOf(r), rect: r.getBoundingClientRect(), table: t && t.className,
          cells: r.tagName === "TR" ? Array.prototype.map.call(r.children, function (c) { return c.getBoundingClientRect().width; }) : null };
      }) : []
    };
  }
  function armScope(e) {
    if (!(e.target.closest && e.target.closest(".scope-switch"))) return;
    if (e.type === "keydown" && !/^(Arrow|Home|End| |Enter)/.test(e.key)) return;
    scopeSnap = { at: performance.now(), regions: Array.prototype.map.call(document.querySelectorAll("[data-scope-content]"), snapRegion) };
  }
  document.addEventListener("pointerdown", armScope, true);
  document.addEventListener("keydown", armScope, true);

  // Every animation here: same duration and curve; dropped after its time even if the tab never ran it.
  function run(el, frames, t, delay, onEnd) {
    var a = el.animate(frames, { duration: t.dur, delay: delay || 0, easing: t.ease, fill: "both" });
    var ended = false, end = function () { if (ended) return; ended = true; a.cancel(); if (onEnd) onEnd(); };
    a.onfinish = end;
    setTimeout(end, (delay || 0) + t.dur + 150);
  }
  function fadeIn(el, t, rise, delay) {
    var rest = getComputedStyle(el).opacity;
    run(el, rise && !reduce.matches ? [{ opacity: 0, translate: "0 8px" }, { opacity: rest, translate: "0 0" }] : [{ opacity: 0 }, { opacity: rest }], t, delay);
  }
  var SHUT = "inset(0 0 100% 0)", OPEN = "inset(0 0 0 0)";
  // Mask a row and fade it (out: to 0, in: from 0 to its resting opacity), on one curve: the mask on the
  // row itself, or on each cell of a table row (cells paint the row); the fade on the row.
  function mask(row, out, t, delay, onEnd) {
    var clip = out ? [{ clipPath: OPEN }, { clipPath: SHUT }] : [{ clipPath: SHUT }, { clipPath: OPEN }];
    var rest = getComputedStyle(row).opacity, fade = out ? [{ opacity: rest }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: rest }];
    if (row.tagName === "TR") { Array.prototype.forEach.call(row.children, function (c) { run(c, clip, t, delay); }); run(row, fade, t, delay, onEnd); }
    else run(row, [Object.assign({}, clip[0], fade[0]), Object.assign({}, clip[1], fade[1])], t, delay, onEnd);
  }
  // A leaving row keeps painting where it was: a clone in a layer inside its region.
  function ghost(region, old) {
    var layer = document.createElement("div");
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText = "position:absolute;pointer-events:none;margin:0;z-index:1;left:0;top:0;width:" + old.rect.width + "px;height:" + old.rect.height + "px";
    var clone = old.el.cloneNode(true), row = clone;
    clone.classList.remove("is-filtered"); clone.hidden = false; // a row hidden in place (filtered) still paints as it was
    if (old.el.tagName === "TR") {
      var tb = document.createElement("table"); tb.className = old.table || ""; tb.style.cssText = "width:100%;table-layout:fixed;margin:0";
      var body = document.createElement("tbody"); body.appendChild(clone); tb.appendChild(body); layer.appendChild(tb);
      Array.prototype.forEach.call(clone.children, function (c, i) { c.style.width = old.cells[i] + "px"; });
    } else if (old.el.tagName === "LI") {
      var ul = document.createElement("ul"); ul.style.cssText = "list-style:none;margin:0;padding:0"; ul.appendChild(clone); layer.appendChild(ul);
    } else { clone.style.width = "100%"; clone.style.margin = "0"; layer.appendChild(clone); }
    // Place it against whatever box it is positioned in: never change the region's own position
    // (a static list can carry insets meant for another layout).
    region.appendChild(layer);
    var origin = layer.getBoundingClientRect();
    layer.style.left = (old.rect.left - origin.left) + "px";
    layer.style.top = (old.rect.top - origin.top) + "px";
    return { layer: layer, row: row };
  }

  function flow(region, s, t) {
    var byParent = new Map();
    s.rows.forEach(function (o) { (byParent.get(o.parent) || byParent.set(o.parent, { old: [], now: [] }).get(o.parent)).old.push(o); });
    rowsOf(region).forEach(function (r) { var k = groupOf(r); (byParent.get(k) || byParent.set(k, { old: [], now: [] }).get(k)).now.push(r); });
    var moved = false;
    byParent.forEach(function (g, gk) {
      var pool = new Map(), match = new Map(), back = new Map();
      g.old.forEach(function (o) { (pool.get(o.key) || pool.set(o.key, []).get(o.key)).push(o); });
      g.now.forEach(function (r) { var l = pool.get(rowKey(r)), o = l && l.shift(); if (o) { match.set(o, r); back.set(r, o); } });
      var rect = new Map(); g.now.forEach(function (r) { rect.set(r, r.getBoundingClientRect()); });
      var anyStay = match.size > 0, leaving = g.old.filter(function (o) { return !match.has(o); });
      if (!leaving.length && g.now.length === match.size && !g.now.some(function (r) { var o = back.get(r), n = rect.get(r); return Math.abs(o.rect.top - n.top) > 0.5 || Math.abs(o.rect.left - n.left) > 0.5; })) return;
      moved = true;
      // A single column flows, and so does one calendar day (its bars stack in one column; a bar that runs over
      // several days slides as one, since each day's piece moves by the same lane step). A grid can't: a row there
      // would cross others on its way, so a row that changes place wipes away and opens again at its new place.
      var lefts = g.old.map(function (o) { return o.rect.left; }).concat(g.now.map(function (r) { return rect.get(r).left; }));
      var vertical = typeof gk === "string" || !g.old.concat(g.now.map(function (r) { return { el: r }; })).some(function (o) { return o.el.classList.contains("ev"); })
        && Math.max.apply(null, lefts) - Math.min.apply(null, lefts) < 1;
      var relocate = [];
      if (!vertical) g.now.forEach(function (r) {
        var o = back.get(r); if (!o) return;
        var n = rect.get(r);
        if (Math.abs(o.rect.left - n.left) > 0.5 || Math.abs(o.rect.top - n.top) > 0.5) { match.delete(o); back.delete(r); leaving.push(o); relocate.push(r); }
      });
      anyStay = vertical && match.size > 0;
      // Leaving: ride to the new top of the next row that stays (else the new bottom of the one before).
      g.old.forEach(function (o, i) {
        if (match.has(o)) return;
        var to = null;
        for (var j = i + 1; vertical && j < g.old.length && to === null; j++) if (match.has(g.old[j])) to = rect.get(match.get(g.old[j])).top;
        for (j = i - 1; vertical && j >= 0 && to === null; j--) if (match.has(g.old[j])) to = rect.get(match.get(g.old[j])).bottom;
        var dy = to !== null ? to - o.rect.top : 0;
        var gh = ghost(region, o);
        if (dy) run(gh.layer, [{ translate: "0 0" }, { translate: "0 " + dy + "px" }], t);
        mask(gh.row, true, t, 0, function () { gh.layer.remove(); });
      });
      // Staying (single column): slide from the old place.
      g.now.forEach(function (r) {
        var o = back.get(r); if (!o) return;
        var n = rect.get(r), dx = o.rect.left - n.left, dy = o.rect.top - n.top;
        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) run(r, [{ translate: dx + "px " + dy + "px" }, { translate: "0 0" }], t);
      });
      // Arriving: start from the old top of the next row that stays (else the old bottom of the one before).
      // When nothing flows (no row stays, or a grid), the old rows wipe away first, then the new ones open.
      g.now.forEach(function (r, i) {
        if (back.has(r)) return;
        var from = null;
        for (var j = i + 1; vertical && j < g.now.length && from === null; j++) if (back.has(g.now[j])) from = back.get(g.now[j]).rect.top;
        for (j = i - 1; vertical && j >= 0 && from === null; j--) if (back.has(g.now[j])) from = back.get(g.now[j]).rect.bottom;
        var dy = from !== null ? from - rect.get(r).top : 0;
        var delay = anyStay || !leaving.length ? 0 : t.dur;
        if (dy) run(r, [{ translate: "0 " + dy + "px" }, { translate: "0 0" }], t, delay);
        mask(r, false, t, delay);
      });
    });
    return moved;
  }

  function swapScope(snap) {
    var t = timing(), i = 0;
    snap.regions.forEach(function (s) {
      var region = s.region;
      if (!document.contains(region) || !region.getClientRects().length) return;
      if (!s.shown) { fadeIn(region, t, false, 0); return; }
      var hasRows = s.rows.length > 0 || rowsOf(region).length > 0;
      if (!hasRows) { fadeIn(region, t, true, Math.min(i++, 3) * 30); return; } // charts and other row-less blocks
      if (reduce.matches) { fadeIn(region, t, false, 0); return; }
      playFlow(s, t, region.dataset.scopeContent !== "rows");
    });
  }
  function playFlow(s, t, height) {
    var region = s.region;
    if (!flow(region, s, t) || !height) return;
    var to = region.getBoundingClientRect().height;
    if (Math.abs(to - s.height) <= 0.5) return;
    var ov = region.style.overflow; region.style.overflow = "hidden";
    run(region, [{ height: s.height + "px" }, { height: to + "px" }], t, 0, function () { region.style.overflow = ov; });
  }

  /* The scope flow for a change a page makes itself (Approvals: another week). jbFlow(apply) snapshots every
     [data-scope-content] region, runs `apply` (which renders), then plays the same row flow as a scope switch.
     jbFlow.timing() is the shared duration and curve for anything a page animates alongside. */
  window.jbFlow = function (apply) {
    var snap = { at: performance.now(), regions: Array.prototype.map.call(document.querySelectorAll("[data-scope-content]"), snapRegion) };
    apply();
    swapScope(snap);
  };
  window.jbFlow.timing = timing;

  new MutationObserver(function (records) {
    var moved = new Set(), scoped = false;
    records.forEach(function (r) {
      if (r.type === "childList") { Array.prototype.forEach.call(r.addedNodes, scan); return; }
      var seg = r.target.closest && r.target.closest(GROUP);
      if (seg && (r.target.classList.contains("seg__opt") || r.target.classList.contains("tabs__tab"))) moved.add(seg);
      if (scopeSnap && r.target.getAttribute("aria-checked") === "true" && r.target.closest(".scope-switch")) scoped = true;
    });
    if (scoped) { var snap = scopeSnap; scopeSnap = null; if (performance.now() - snap.at < 1000) swapScope(snap); }
    moved.forEach(function (seg) { mount(seg); place(seg, true); });
  }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-checked", "aria-selected"] });
})();
