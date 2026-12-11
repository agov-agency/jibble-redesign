/* Collapsible sidebar group (Settings). A .nav__toggle button opens and closes the list it controls (aria-controls);
   the state is shared across pages (localStorage "jb-nav-<id>-closed"). A group holding the current page stays open.
   In the collapsed 64px rail every item stays visible (CSS), so the toggle only works in the wide sidebar.
   Load before nav-pill.js so the pill measures the final layout. */
(function () {
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function dur() {
    var v = getComputedStyle(document.documentElement).getPropertyValue("--dur-slow").trim();
    return parseFloat(v) * (/[^m]s$/.test(v) ? 1000 : 1) || 300;
  }

  document.querySelectorAll(".nav__toggle[aria-controls]").forEach(function (btn) {
    var list = document.getElementById(btn.getAttribute("aria-controls"));
    if (!list) return;
    var key = "jb-nav-" + list.id + "-closed";

    function set(closed, animate) {
      btn.setAttribute("aria-expanded", String(!closed));
      if (!animate || reduce || list.getAnimations === undefined) { list.classList.toggle("is-closed", closed); return; }
      list.getAnimations().forEach(function (a) { a.cancel(); });
      list.classList.remove("is-closed");
      var h = list.scrollHeight;
      var anim = list.animate(
        closed ? [{ height: h + "px", opacity: 1 }, { height: "0px", opacity: 0 }]
               : [{ height: "0px", opacity: 0 }, { height: h + "px", opacity: 1 }],
        { duration: dur(), easing: getComputedStyle(document.documentElement).getPropertyValue("--ease-out").trim() || "ease-out" }
      );
      list.style.overflow = "hidden";
      anim.onfinish = function () { list.style.overflow = ""; list.classList.toggle("is-closed", closed); };
    }

    var closed = false;
    try { closed = localStorage.getItem(key) === "1"; } catch (e) { /* storage unavailable */ }
    if (list.querySelector(".is-current")) closed = false;
    set(closed, false);

    btn.addEventListener("click", function () {
      var next = btn.getAttribute("aria-expanded") === "true";
      set(next, true);
      try { localStorage.setItem(key, next ? "1" : "0"); } catch (e) { /* storage unavailable */ }
    });
  });
})();
