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

  new MutationObserver(function (records) {
    var moved = new Set();
    records.forEach(function (r) {
      if (r.type === "childList") { Array.prototype.forEach.call(r.addedNodes, scan); return; }
      var seg = r.target.closest && r.target.closest(GROUP);
      if (seg && (r.target.classList.contains("seg__opt") || r.target.classList.contains("tabs__tab"))) moved.add(seg);
    });
    moved.forEach(function (seg) { mount(seg); place(seg, true); });
  }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-checked", "aria-selected"] });
})();
