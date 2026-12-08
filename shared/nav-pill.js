/* Sidebar current-item pill. Moves the current item's white tab into one .nav__pill so it can glide
   from the previous page's item to this page's item after a sidebar navigation (liquid, springy move).
   Load after the page script so the sidebar's collapsed state is already applied. */
(function () {
  var nav = document.querySelector(".nav");
  var cur = nav && nav.querySelector(".nav__item.is-current");
  if (!cur) return;
  var KEY = "nav-pill-from";
  var items = Array.prototype.slice.call(nav.querySelectorAll(".nav__item"));

  var pill = document.createElement("span");
  pill.className = "nav__pill";
  pill.setAttribute("aria-hidden", "true");
  nav.appendChild(pill); // appended, so .nav__label:first-child still matches
  nav.classList.add("has-pill");

  function place() { pill.style.top = cur.offsetTop + "px"; pill.style.height = cur.offsetHeight + "px"; }
  place();
  if ("ResizeObserver" in window) new ResizeObserver(place).observe(nav);

  // Remember where the pill was when leaving through a real sidebar link.
  nav.addEventListener("click", function (e) {
    var a = e.target.closest(".nav__item");
    if (!a || a === cur || a.getAttribute("href") === "#") return;
    try { sessionStorage.setItem(KEY, String(items.indexOf(cur))); } catch (err) {}
  });

  var from = null;
  try { from = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); } catch (err) {}
  var src = from === null ? null : items[+from];
  if (!src || src === cur || !pill.animate) return;
  if (!matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

  var root = getComputedStyle(document.documentElement);
  var dur = parseFloat(root.getPropertyValue("--dur-glide")) || 520;
  var ease = root.getPropertyValue("--ease-spring").trim() || "cubic-bezier(.16, 1, .3, 1)";
  var dy = src.offsetTop - cur.offsetTop;

  // A straight vertical glide: no stretch or squish, only translate along --ease-spring.
  // Hold the pill on the previous item until the new page has painted (fonts in, two frames),
  // so a heavy first render (Timesheets) can't eat the first frames and make the move jump.
  nav.classList.add("is-gliding");
  pill.style.translate = "0 " + dy + "px";

  // The filled/outline icon and the label colour cross-fade along with the glide instead of switching
  // on load: the new item starts in its inactive look, the previous item starts in its current look.
  var curColor = getComputedStyle(cur).color, srcColor = getComputedStyle(src).color;
  function iconSwap(item, toFill, color) {
    var base = item.querySelector("svg.i"), use = base && base.querySelector("use");
    if (!use) return null;
    var id = use.getAttribute("href").slice(1);
    var other = toFill ? id + "-fill" : id.replace(/-fill$/, "");
    if (other === id || !document.getElementById(other)) return null;
    var o = base.cloneNode(true);
    o.querySelector("use").setAttribute("href", "#" + other);
    o.style.cssText = "position:absolute;pointer-events:none;left:" + base.offsetLeft + "px;top:" + base.offsetTop + "px;color:" + color;
    item.appendChild(o);
    base.style.opacity = "0";
    return { base: base, o: o };
  }
  var swaps = [iconSwap(cur, false, srcColor), iconSwap(src, true, curColor)].filter(Boolean);
  cur.style.color = srcColor; src.style.color = curColor;

  function done() { nav.classList.remove("is-gliding"); }
  function start() {
    pill.style.translate = "";
    var move;
    try { move = pill.animate([{ translate: "0 " + dy + "px" }, { translate: "0 0" }], { duration: dur, easing: ease }); }
    catch (err) { move = pill.animate([{ translate: "0 " + dy + "px" }, { translate: "0 0" }], { duration: dur, easing: "cubic-bezier(.16, 1, .3, 1)" }); }
    move.onfinish = done; move.oncancel = done;

    var fade = { duration: dur * 0.7, easing: "ease-in-out" };
    cur.style.color = ""; src.style.color = "";
    cur.animate([{ color: srcColor }, { color: curColor }], fade);
    src.animate([{ color: curColor }, { color: srcColor }], fade);
    swaps.forEach(function (sw) {
      sw.base.style.opacity = "";
      sw.base.animate([{ opacity: 0 }, { opacity: 1 }], fade);
      sw.o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: fade.duration, easing: fade.easing, fill: "forwards" }).onfinish = function () { sw.o.remove(); };
    });
  }
  var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([fonts, new Promise(function (r) { setTimeout(r, 300); })]).then(function () {
    requestAnimationFrame(function () { requestAnimationFrame(start); });
  });
})();
