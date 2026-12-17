/* SPA navigation for the app pages (Dashboard, Timesheets, Live locations, Time off, Overtime bank). Load as a classic script in <head>,
   before any other script, so it can scope the page's listeners, timers and observers.

   Sidebar links to another app page are fetched and swapped in place instead of a full page load:
   0. the current page's content fades out (see "Content transition"), while
   1. the next page's HTML is fetched (prefetched on hover) and parsed;
   2. the current page's document/window listeners, timers and observers are torn down;
   3. the next page's .app is mounted hidden underneath the current one, its stylesheets added and its
      scripts run in their original order (classic scripts, then modules);
   4. once fonts and two frames are in, the old .app is removed and the new one revealed in one step.
   So the screen never blanks: the old page stays painted until the new one is ready, and nav-pill.js
   glides the current tab across as before. Anything that fails falls back to a normal page load.

   Scripts that set up document-wide behaviour once (PERSIST) run only on the first load. */

/* Layout: the flat layout (shared/layout-flat.css) is the default; every app page sets <html data-layout="flat"> in its markup.
   The old card layout is archived, unpublished, in archive/default-layout/. */

(function () {
  "use strict";
  if (window.__jbSpa || !window.fetch || !window.DOMParser || !history.pushState) return;
  window.__jbSpa = true;

  var APP_PAGES = /\/(dashboard|timesheets|timeoff|overtime|live|ai)\/(index\.html)?$/;
  var PERSIST = /\/shared\/(spa-router|icons|avatars|avatar-colors|menu-search)\.js(\?|$)/;
  var KEEP_BODY = function (el) { return el.id === "ds-icons" || el.tagName === "VITE-ERROR-OVERLAY"; };

  // ---------- Page scope: everything a page script registers globally, so it can be undone ----------
  var O = {
    docAdd: document.addEventListener, winAdd: window.addEventListener,
    docRemove: document.removeEventListener, winRemove: window.removeEventListener,
    setTimeout: window.setTimeout, clearTimeout: window.clearTimeout,
    setInterval: window.setInterval, clearInterval: window.clearInterval,
    raf: window.requestAnimationFrame, caf: window.cancelAnimationFrame
  };
  var scope;
  function newScope() { return { listeners: [], timeouts: new Set(), intervals: new Set(), frames: new Set(), observers: [] }; }
  scope = newScope();

  // Marks a user toggle of the sidebar, so the collapse button's fade-swap (shell.css) runs only on clicks, never on load.
  O.docAdd.call(document, "click", function (e) {
    var cb = e.target.closest && e.target.closest(".sidebar__collapse");
    var app = cb && cb.closest(".app");
    if (app) app.classList.add("is-toggled");
  }, true);

  function persistentCaller() {
    var s = document.currentScript;
    return !!(s && s.src && PERSIST.test(s.src));
  }

  function patchAdd(target, add) {
    target.addEventListener = function (type, fn, opts) {
      if (!persistentCaller()) scope.listeners.push([target, type, fn, opts]);
      return add.call(this, type, fn, opts);
    };
  }
  patchAdd(document, O.docAdd);
  patchAdd(window, O.winAdd);

  window.setTimeout = function (fn, ms) {
    var args = Array.prototype.slice.call(arguments, 2), s = scope, id;
    if (typeof fn !== "function") return O.setTimeout.apply(window, arguments);
    id = O.setTimeout.call(window, function () { s.timeouts.delete(id); fn.apply(window, args); }, ms);
    if (!persistentCaller()) s.timeouts.add(id);
    return id;
  };
  window.setInterval = function () {
    var id = O.setInterval.apply(window, arguments);
    if (!persistentCaller()) scope.intervals.add(id);
    return id;
  };
  window.requestAnimationFrame = function (fn) {
    var s = scope, id = O.raf.call(window, function (t) { s.frames.delete(id); fn(t); });
    if (!persistentCaller()) s.frames.add(id);
    return id;
  };

  ["MutationObserver", "ResizeObserver", "IntersectionObserver"].forEach(function (name) {
    var Orig = window[name];
    if (!Orig) return;
    var Tracked = function (cb, opts) {
      var o = new Orig(cb, opts);
      if (!persistentCaller()) scope.observers.push(o);
      return o;
    };
    Tracked.prototype = Orig.prototype;
    window[name] = Tracked;
  });

  function teardown() {
    var s = scope;
    scope = newScope();
    s.listeners.forEach(function (l) {
      (l[0] === document ? O.docRemove : O.winRemove).call(l[0], l[1], l[2], l[3]);
    });
    s.timeouts.forEach(function (id) { O.clearTimeout.call(window, id); });
    s.intervals.forEach(function (id) { O.clearInterval.call(window, id); });
    s.frames.forEach(function (id) { O.caf.call(window, id); });
    s.observers.forEach(function (o) { try { o.disconnect(); } catch (e) {} });
  }

  // ---------- Fetching ----------
  var cache = new Map();
  function pageKey(url) { var u = new URL(url, location.href); return u.origin + u.pathname.replace(/index\.html$/, ""); }
  function load(url) {
    var key = pageKey(url);
    if (!cache.has(key)) {
      cache.set(key, fetch(key, { credentials: "same-origin" }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.text();
      }).catch(function (err) { cache.delete(key); throw err; }));
    }
    return cache.get(key);
  }

  function routable(a, e) {
    if (!a || (e && (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey))) return null;
    if (a.target && a.target !== "_self") return null;
    if (a.hasAttribute("download")) return null;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin || !APP_PAGES.test(u.pathname)) return null;
    if (pageKey(u.href) === pageKey(location.href)) return null; // same page (hash links etc.)
    return u;
  }

  O.docAdd.call(document, "click", function (e) {
    var u = routable(e.target.closest && e.target.closest("a[href]"), e);
    if (!u) return;
    e.preventDefault();
    navigate(u.href, true);
  });
  O.docAdd.call(document, "pointerover", function (e) {
    var u = routable(e.target.closest && e.target.closest("a[href]"));
    if (u) load(u.href).catch(function () {});
  }, { passive: true });
  O.winAdd.call(window, "popstate", function () {
    if (pageKey(location.href) !== current) navigate(location.href, false);
  });

  // ---------- Navigation ----------
  var current = pageKey(location.href);
  var busy = false, queued = null;

  function navigate(url, push) {
    if (busy) { queued = [url, push]; return; }
    busy = true;
    var oldApp = document.getElementById("app");
    clockChange = false;
    var faded = oldApp ? fadeOut(oldApp) : Promise.resolve();
    load(url).then(function (html) {
      // The top bar clock moves with the content only when it appears or disappears (to or from Dashboard).
      var nextHasClock = !/id="topbarRight"[^>]*data-no-clock/.test(html);
      clockChange = !!oldApp && hasClock(oldApp) !== nextHasClock;
      var clockFaded = clockChange && hasClock(oldApp) ? fadeEls(clockEls(oldApp)) : Promise.resolve();
      return Promise.all([faded, clockFaded]).then(function () { return swap(url, html, push); });
    })
      .then(function () {
        busy = false;
        if (queued) { var q = queued; queued = null; navigate(q[0], q[1]); }
      })
      .catch(function (err) {
        console.error("[spa] falling back to a full page load", err);
        location.href = url;
      });
  }

  // Copies of the document's readable stylesheets for the ghost's shadow root (synchronous, so no flash).
  function cloneSheets() {
    if (!window.CSSStyleSheet || !("adoptedStyleSheets" in Document.prototype)) return [];
    var out = [];
    Array.prototype.forEach.call(document.styleSheets, function (sheet) {
      var text = "";
      try {
        Array.prototype.forEach.call(sheet.cssRules, function (r) { if (!(r instanceof CSSImportRule)) text += r.cssText + "\n"; });
      } catch (e) { return; } // cross-origin (Google Fonts): its @font-face rules apply document-wide anyway
      // :root never matches inside a shadow root, so rules keyed on <html> attributes (e.g. :root[data-layout="flat"])
      // would drop out and the old page would flash its unflattened look; aim them at the stand-in <html> instead.
      text = text.replace(/:root(?=\[)/g, "html");
      var s = new CSSStyleSheet();
      try { s.replaceSync(text); out.push(s); } catch (e) {}
    });
    return out;
  }

  // ---------- Content transition: opacity 100% -> 0% (old page) -> 100% (new page) ----------
  // Only the page's own content moves (main content and the top bar's left side); the sidebar and the
  // top bar clock stay put. Out: --dur-fast; in: --dur-slow with a 4px rise; both on --ease-standard,
  // the opacity curve, so the fade reads evenly instead of jumping. The new content is held at opacity 0
  // from the moment it is mounted, so it can only ever enter from 0. Reduced motion: an instant swap.
  // Exception: when one page has the top bar clock and the other doesn't (Dashboard has none,
  // #topbarRight[data-no-clock]), the clock controls fade out and in with the content.
  var clockChange = false;
  var CLOCK = ".topbar__right > :is(.topbar__last, .clockctl, .clockrun, #topResumeBtn, #topClockBtn)";
  function hasClock(app) { return !app.querySelector(".topbar__right[data-no-clock]"); }
  function clockEls(app) { return Array.prototype.slice.call(app.querySelectorAll(CLOCK)); }
  function fadeTargets(app) {
    var out = [], content = app.querySelector("#content"), bar = app.querySelector(".topbar");
    if (content) out.push(content);
    if (bar) Array.prototype.forEach.call(bar.children, function (el) { if (!el.classList.contains("topbar__right")) out.push(el); });
    if (clockChange && hasClock(app)) out = out.concat(clockEls(app));
    return out;
  }
  function motionOK() {
    return !!document.body.animate && matchMedia("(prefers-reduced-motion: no-preference)").matches;
  }
  function token(name, fallback) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
  }
  // Duration tokens in ms. The build's CSS minifier rewrites 150ms as .15s, so read the unit too.
  function ms(v) { return parseFloat(v) * (/[^m]s$/.test(v) ? 1000 : 1); }
  function fadeOut(app) { return fadeEls(fadeTargets(app)); }
  function fadeEls(els) {
    if (!motionOK() || !els.length) return Promise.resolve();
    var dur = ms(token("--dur-fast", "150")), ease = token("--ease-standard", "ease");
    var anims = els.map(function (el) { return el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: dur, easing: ease, fill: "forwards" }); });
    var done = Promise.all(anims.map(function (a) { return a.finished.catch(function () {}); }));
    return Promise.race([done, new Promise(function (r) { O.setTimeout.call(window, r, dur + 100); })]).then(function () {
      els.forEach(function (el) { el.style.opacity = "0"; });
      anims.forEach(function (a) { a.cancel(); });
    });
  }
  function holdHidden(app) {
    if (!motionOK()) return;
    fadeTargets(app).forEach(function (el) { el.style.opacity = "0"; });
  }
  function fadeIn(app) { fadeInEls(fadeTargets(app)); }
  function fadeInEls(els) {
    var clear = function () { els.forEach(function (el) { el.style.removeProperty("opacity"); }); };
    if (!motionOK()) { clear(); return; }
    var dur = ms(token("--dur-slow", "240")), ease = token("--ease-standard", "ease");
    var anims = els.map(function (el) {
      return el.animate([{ opacity: 0, translate: "0 4px" }, { opacity: 1, translate: "0 0" }], { duration: dur, easing: ease, fill: "forwards" });
    });
    var settled = false;
    var settle = function () {
      if (settled) return;
      settled = true;
      clear();
      anims.forEach(function (a) { a.cancel(); });
    };
    Promise.all(anims.map(function (a) { return a.finished.catch(function () {}); })).then(settle);
    // Where the animation clock doesn't run (a background tab), settle anyway so the content isn't left hidden.
    O.setTimeout.call(window, settle, dur + 250);
  }

  // Tab switches inside a page (Timesheets › Approvals, Time off › Requests, …) use the same content
  // transition as a page change: the visible view fades out, `apply` swaps the views and returns the one
  // now shown, which fades in. A newer call drops an older one's pending swap.
  var viewTok = 0;
  window.jbSwapView = function (from, apply) {
    var t = ++viewTok;
    if (!from || from.hidden || !motionOK()) { apply(); return; }
    fadeEls([from]).then(function () {
      if (t !== viewTok) return; // a newer switch is fading the same view
      from.style.removeProperty("opacity");
      var to = apply();
      if (!to) return;
      // The view's CSS page-enter would run on top (shell.css); this transition replaces it.
      to.getAnimations().forEach(function (a) { if (a.animationName === "page-enter") a.cancel(); });
      to.style.opacity = "0";
      fadeInEls([to]);
    });
  };

  function pin(btn) {
    btn.style.setProperty("opacity", "1");
    btn.style.setProperty("pointer-events", "auto");
    btn.style.setProperty("transition", "none");
  }
  function copyAttrs(from, to) {
    Array.prototype.forEach.call(from.attributes, function (a) { if (a.name !== "id" && a.name !== "style") to.setAttribute(a.name, a.value); });
  }

  function abs(raw, base) { return new URL(raw, base).href; }
  function waitLoad(el) {
    return new Promise(function (res) { el.addEventListener("load", res); el.addEventListener("error", res); });
  }

  function swap(url, html, push) {
    var doc = new DOMParser().parseFromString(html, "text/html");
    var nextApp = doc.getElementById("app");
    var oldApp = document.getElementById("app");
    if (!nextApp || !oldApp) throw new Error("no #app");

    // Collect the next page's scripts (by absolute URL) and drop them from the parsed body.
    // The build moves page modules into <head> (script type="module" src="/assets/…"), so take those too.
    var found = Array.prototype.slice.call(doc.head.querySelectorAll('script[type="module"][src]'))
      .concat(Array.prototype.slice.call(doc.body.querySelectorAll("script")));
    var scripts = found.map(function (s) {
      var info = { src: s.getAttribute("src") ? abs(s.getAttribute("src"), url) : null, module: s.type === "module", text: s.textContent };
      s.remove();
      return info;
    }).filter(function (s) { return !(s.src && PERSIST.test(s.src)); });

    // Stylesheets: add the ones the next page needs; remove the old page's extras only after the reveal.
    var have = {};
    Array.prototype.forEach.call(document.head.querySelectorAll('link[rel="stylesheet"]'), function (l) { have[l.href] = l; });
    var want = {}, adding = [];
    Array.prototype.forEach.call(doc.head.querySelectorAll('link[rel="stylesheet"]'), function (l) {
      var href = abs(l.getAttribute("href"), url);
      want[href] = true;
      if (!have[href]) {
        var n = document.createElement("link");
        n.rel = "stylesheet"; n.href = href;
        if (l.crossOrigin !== null) n.crossOrigin = l.crossOrigin;
        document.head.appendChild(n);
        adding.push(waitLoad(n));
      }
    });

    return Promise.all(adding).then(function () {
      // Freeze the old page: stop its listeners/timers, drop its body-level layers (drawers, toasts, dialogs).
      var navScroll = (oldApp.querySelector(".sidebar") || {}).scrollTop || 0;
      var hadFocusInNav = oldApp.querySelector(".nav") && oldApp.querySelector(".nav").contains(document.activeElement);
      // The collapse button only shows on sidebar hover. The frozen page is inert and the new one has no
      // hover until the pointer moves, so hold it shown across the swap if it was shown when clicking.
      var oldCollapse = oldApp.querySelector(".sidebar__collapse");
      // Same conditions as the reveal rules in shell.css (checked by state, not opacity, which may be mid-fade).
      var holdCollapse = !!oldCollapse && oldCollapse.matches(
        ".app:not(.is-collapsed) .sidebar:hover .sidebar__collapse, .app.is-collapsed .sidebar__head:hover .sidebar__collapse, .sidebar__collapse:focus-visible");
      if (holdCollapse) pin(oldCollapse);
      teardown();
      // <use href="#i-…"> resolves inside the shadow tree only, so the ghost gets its own copy of every icon
      // sprite (taken before the page's own sprites, e.g. topbar.js's, are removed below).
      var sprites = Array.prototype.filter.call(document.body.children, function (el) {
        return el.tagName.toLowerCase() === "svg" && el.querySelector("symbol");
      }).map(function (svg) { return svg.cloneNode(true); });
      Array.prototype.slice.call(document.body.children).forEach(function (el) {
        if (el !== oldApp && el.tagName !== "SCRIPT" && !KEEP_BODY(el)) el.remove();
      });

      // Keep the old page painted, but inside a shadow root, so the next page's document-wide
      // queries (getElementById, querySelectorAll) can't reach it while its scripts run.
      var y = window.scrollY;
      var ghost = document.createElement("div");
      ghost.setAttribute("aria-hidden", "true");
      ghost.inert = true;
      ghost.style.cssText = "position:absolute;top:0;left:0;right:0;z-index:2147483000";
      var shadow = ghost.attachShadow({ mode: "open" });
      // The ghost is a still frame. Moving the old page into it would restart its CSS animations (e.g. the
      // page-enter fade on Dashboard's <main>), which override the faded-out inline opacity, so stop them all.
      var still = cloneSheets();
      if (still.length) {
        var freeze = new CSSStyleSheet();
        freeze.replaceSync("*, *::before, *::after { animation: none !important; transition: none !important; }");
        still.push(freeze);
      }
      shadow.adoptedStyleSheets = still;
      sprites.forEach(function (svg) { shadow.appendChild(svg); });
      // Rules keyed on <html>/<body> (e.g. body[data-clock] … for the top bar clock) can't see across the
      // shadow boundary, so the old page sits in stand-in <html><body> elements carrying the same attributes.
      var fakeHtml = document.createElement("html"), fakeBody = document.createElement("body");
      copyAttrs(document.documentElement, fakeHtml);
      copyAttrs(document.body, fakeBody);
      fakeHtml.appendChild(fakeBody);
      shadow.appendChild(fakeHtml);
      document.body.appendChild(ghost);
      fakeBody.appendChild(oldApp);
      var oldSide = oldApp.querySelector(".sidebar");
      if (oldSide) oldSide.scrollTop = navScroll;
      window.scrollTo(0, y);

      if (push) history.pushState({ spa: true }, "", url);
      current = pageKey(location.href);
      document.title = doc.title;

      // Mount the next page hidden under the ghost.
      var app = document.adoptNode(nextApp);
      app.style.cssText = "position:absolute;top:0;left:0;right:0;visibility:hidden;pointer-events:none";
      holdHidden(app);
      ghost.before(app);
      Array.prototype.slice.call(doc.body.children).forEach(function (el) {
        if (el !== nextApp && el.id !== "ds-icons") document.body.appendChild(document.adoptNode(el));
      });
      var side = app.querySelector(".sidebar");
      if (side) side.scrollTop = navScroll;

      // Run the scripts in document order: classic ones first, modules after (as defer would).
      var ordered = scripts.filter(function (s) { return !s.module; }).concat(scripts.filter(function (s) { return s.module; }));
      var stamp = Date.now();
      // Modules run once per URL, so give page modules a fresh one each visit.
      ordered.forEach(function (s) { if (s.src) s.url = s.module ? s.src + (s.src.indexOf("?") < 0 ? "?" : "&") + "t=" + stamp : s.src; });
      // Download every script at once; they still run one by one below. Loading them in turn took about a
      // second on the deployed site, so the sidebar pill's glide had already run out when nav-pill.js started.
      var preloads = ordered.filter(function (s) { return s.url; }).map(function (s) {
        var l = document.createElement("link");
        l.rel = s.module ? "modulepreload" : "preload";
        if (!s.module) l.as = "script";
        l.href = s.url;
        document.head.appendChild(l);
        return l;
      });
      return ordered.reduce(function (p, s) {
        return p.then(function () {
          var el = document.createElement("script");
          if (s.module) el.type = "module";
          if (!s.src) { el.textContent = s.text; document.body.appendChild(el); return; }
          el.src = s.url;
          if (!s.module) el.async = false;
          var done = waitLoad(el);
          document.body.appendChild(el);
          return done;
        });
      }, Promise.resolve()).then(function () {
        preloads.forEach(function (l) { l.remove(); });
        var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
        return Promise.race([fonts, new Promise(function (r) { O.setTimeout.call(window, r, 300); })]);
      }).then(function () {
        // Two frames so the new page has painted; the timeout covers background tabs, where rAF doesn't run.
        return new Promise(function (r) {
          O.raf.call(window, function () { O.raf.call(window, r); });
          O.setTimeout.call(window, r, 150);
        });
      }).then(function () {
        ghost.remove();
        app.style.cssText = "";
        fadeIn(app);
        var newCollapse = holdCollapse && app.querySelector(".sidebar__collapse");
        if (newCollapse) {
          pin(newCollapse);
          var release = function () {
            O.docRemove.call(document, "pointermove", release, true);
            newCollapse.style.removeProperty("opacity");
            newCollapse.style.removeProperty("pointer-events");
            newCollapse.style.removeProperty("transition");
          };
          O.docAdd.call(document, "pointermove", release, true);
        }
        window.scrollTo(0, 0);
        Array.prototype.forEach.call(document.head.querySelectorAll('link[rel="stylesheet"]'), function (l) {
          if (!want[l.href] && !/fonts\.googleapis/.test(l.href)) l.remove();
        });
        var focusEl = hadFocusInNav ? app.querySelector(".nav__item.is-current") : app.querySelector(".topbar__title");
        if (focusEl) {
          if (!hadFocusInNav) focusEl.setAttribute("tabindex", "-1");
          focusEl.focus({ preventScroll: true });
        }
      });
    });
  }
})();
