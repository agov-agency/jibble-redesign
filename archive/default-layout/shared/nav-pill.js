/* Sidebar current-item pill. Moves the current item's white tab into one .nav__pill so it can glide
   between items (liquid, springy move). On app pages it glides from the previous page's item to this
   page's item after a sidebar navigation; /system/ uses the same API for its live sidebar demo.
   Load after the page script so the sidebar's collapsed state is already applied.
   API: window.jbNavPill.mount(nav) → { select(item) } — select() makes item current and glides to it. */
(function () {
  var KEY = "nav-pill-from";

  // Duration tokens in ms. The build's CSS minifier rewrites 400ms as .4s, so read the unit too.
  function ms(v) { v = v.trim(); return parseFloat(v) * (/[^m]s$/.test(v) ? 1000 : 1); }

  function tokens() {
    var root = getComputedStyle(document.documentElement);
    return {
      dur: ms(root.getPropertyValue("--dur-page")),
      ease: root.getPropertyValue("--ease-spring").trim(),
      easeFallback: root.getPropertyValue("--ease-emphasized").trim(), // engines without linear()
      standard: root.getPropertyValue("--ease-standard").trim(), // colour/opacity
    };
  }

  // Icon hrefs follow the state: the current item shows #i-name-fill, the others #i-name.
  function setIcon(item, filled) {
    var use = item.querySelector("svg.i:not([data-pill-ghost]) use");
    if (!use) return;
    var id = use.getAttribute("href").slice(1).replace(/-fill$/, "");
    if (filled && document.getElementById(id + "-fill")) id += "-fill";
    use.setAttribute("href", "#" + id);
  }

  // The icon fill and the label colour fade along with the glide instead of switching at once.
  // No dip: the outline icon stays fully opaque the whole time and only the filled icon fades,
  // on top of it (new item: fill fades in; previous item: fill fades out). Fading both at once
  // left each half-transparent mid-way and the icon visibly flickered.
  function iconSwap(item, addFillOverlay, color) {
    var base = item.querySelector("svg.i:not([data-pill-ghost])"), use = base && base.querySelector("use");
    if (!use) return null;
    var id = use.getAttribute("href").slice(1);
    var other = addFillOverlay ? id + "-fill" : id.replace(/-fill$/, "");
    if (other === id || !document.getElementById(other)) return null;
    var o = base.cloneNode(true);
    o.querySelector("use").setAttribute("href", "#" + other);
    o.setAttribute("data-pill-ghost", "");
    o.style.cssText = "position:absolute;pointer-events:none;left:" + base.offsetLeft + "px;top:" + base.offsetTop + "px;color:" + color;
    if (addFillOverlay) { // previous item: outline base stays, filled overlay on top fades out
      item.appendChild(o);
      return { el: o, from: 1, to: 0, end: function () { o.remove(); } };
    }
    // current item: outline overlay stays underneath, the filled base sits above it and fades in
    item.insertBefore(o, base);
    base.style.position = "relative"; base.style.zIndex = "var(--z-raised)"; base.style.opacity = "0";
    return { el: base, from: 0, to: 1, end: function () { o.remove(); base.style.position = base.style.zIndex = ""; } };
  }

  // Glide the pill from src to cur (cur is already the current item).
  // opts.hoverBg: cur's hover background at the click; it fades out as the pill arrives under it instead
  //   of dropping at once (which read as a second hover blink).
  // opts.elapsed: ms already played. A sidebar click starts the glide at once on the old page; the next
  //   page (SPA swap or full load) continues it from the same moment, so the two sidebars stay in step.
  // Finish an unfinished glide at once (fast repeated clicks): drop its ghost icons, fades and colours.
  function flush(nav) {
    (nav._pillSwaps || []).forEach(function (sw) { sw.el.getAnimations().forEach(function (a) { a.cancel(); }); sw.el.style.opacity = ""; sw.end(); });
    nav._pillSwaps = [];
    Array.prototype.forEach.call(nav.querySelectorAll(".nav__item"), function (it) {
      it.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });
      it.style.color = "";
    });
  }

  function glide(nav, pill, cur, src, opts) {
    var t = tokens();
    if (!t.dur || !t.ease || !pill.animate) return;
    if (!matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    pill.getAnimations().forEach(function (a) { a.cancel(); });
    var dy = src.offsetTop - cur.offsetTop;

    nav.classList.add("is-gliding");
    pill.style.translate = "0 " + dy + "px";
    var curColor = getComputedStyle(cur).color, srcColor = getComputedStyle(src).color;
    var elapsed = (opts && opts.elapsed) || 0;
    if (elapsed >= t.dur) { nav.classList.remove("is-gliding"); pill.style.translate = ""; return; }
    var swaps = nav._pillSwaps = [iconSwap(cur, false, srcColor), iconSwap(src, true, curColor)].filter(Boolean);
    cur.style.color = srcColor; src.style.color = curColor;

    function done() { nav.classList.remove("is-gliding"); }
    function start() {
      var anims = [];
      pill.style.translate = "";
      var move;
      try { move = pill.animate([{ translate: "0 " + dy + "px" }, { translate: "0 0" }], { duration: t.dur, easing: t.ease }); }
      catch (err) { move = pill.animate([{ translate: "0 " + dy + "px" }, { translate: "0 0" }], { duration: t.dur, easing: t.easeFallback }); }
      move.onfinish = done; move.oncancel = done;
      anims.push(move);
      if (opts && opts.hoverBg) anims.push(cur.animate([{ backgroundColor: opts.hoverBg }, { backgroundColor: "transparent" }], { duration: t.dur, easing: t.ease }));

      // A light vertical stretch mid-glide on the pill and the arriving icon (width never changes).
      var stretch = 1 + Math.min(Math.abs(dy) / 1000, 0.06);
      var swell = { duration: t.dur * 0.8, easing: t.standard };
      var swellFrames = [{ scale: "1 1" }, { scale: "1 " + stretch, offset: 0.35 }, { scale: "1 1" }];
      anims.push(pill.animate(swellFrames, swell));
      Array.prototype.forEach.call(cur.querySelectorAll("svg.i"), function (icon) { anims.push(icon.animate(swellFrames, swell)); });

      var fade = { duration: t.dur * 0.7, easing: t.standard };
      cur.style.color = ""; src.style.color = "";
      anims.push(cur.animate([{ color: srcColor }, { color: curColor }], fade));
      anims.push(src.animate([{ color: curColor }, { color: srcColor }], fade));
      swaps.forEach(function (sw) {
        sw.el.style.opacity = "";
        var a = sw.el.animate([{ opacity: sw.from }, { opacity: sw.to }], { duration: t.dur, easing: t.ease, fill: "forwards" }); /* same curve and length as the pill */
        a.onfinish = function () {
          sw.end();
          if (sw.to === 1) sw.el.getAnimations().forEach(function (x) { x.cancel(); }); // drop the fill-forwards hold
        };
        anims.push(a);
      });
      if (elapsed) anims.forEach(function (a) { a.currentTime = elapsed; });
    }
    start();
  }

  function mount(nav) {
    var cur = nav && nav.querySelector(".nav__item.is-current");
    if (!cur) return null;
    var pill = document.createElement("span");
    pill.className = "nav__pill";
    pill.setAttribute("aria-hidden", "true");
    nav.appendChild(pill); // appended, so .nav__label:first-child still matches
    nav.classList.add("has-pill");

    function place() { pill.style.top = cur.offsetTop + "px"; pill.style.height = cur.offsetHeight + "px"; }
    place();
    if ("ResizeObserver" in window) new ResizeObserver(place).observe(nav);

    return {
      nav: nav, pill: pill,
      current: function () { return cur; },
      glideFrom: function (src, opts) { if (src && src !== cur) glide(nav, pill, cur, src, opts); },
      // In-page selection (the /system/ demo): make item current, then glide to it from the old one.
      select: function (item, opts) {
        if (!item || item === cur) return;
        var src = cur;
        flush(nav);
        var bg = getComputedStyle(item).backgroundColor; // its hover background, if the pointer is on it
        opts = Object.assign({ hoverBg: /^rgba?\(0, 0, 0, 0\)$|transparent/.test(bg) ? null : bg }, opts);
        src.classList.remove("is-current"); src.removeAttribute("aria-current"); setIcon(src, false);
        item.classList.add("is-current"); item.setAttribute("aria-current", "page"); setIcon(item, true);
        cur = item; place();
        glide(nav, pill, cur, src, opts);
      },
    };
  }

  window.jbNavPill = { mount: mount };

  // App pages: the page sidebar (not the /system/ demos, which mount themselves).
  var nav = document.querySelector(".sidebar .nav:not([data-nav-demo])");
  var api = mount(nav);
  if (!api) return;
  var items = Array.prototype.slice.call(nav.querySelectorAll(".nav__item"));

  // A sidebar link click glides the pill at once, in step with the content fading out, and remembers
  // where it came from and when; the next page continues the same glide from that moment.
  nav.addEventListener("click", function (e) {
    var a = e.target.closest(".nav__item");
    if (!a || a === api.current() || a.getAttribute("href") === "#") return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // new tab/window
    var from = items.indexOf(api.current()), bg = getComputedStyle(a).backgroundColor;
    api.select(a);
    try { sessionStorage.setItem(KEY, JSON.stringify({ from: from, at: Date.now(), bg: bg })); } catch (err) {}
  });

  var saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY); } catch (err) {}
  if (saved && items[saved.from]) {
    var hoverBg = /^rgba?\(0, 0, 0, 0\)$|transparent/.test(saved.bg || "") ? null : saved.bg;
    api.glideFrom(items[saved.from], { elapsed: Math.max(0, Date.now() - saved.at), hoverBg: hoverBg });
  }
})();
