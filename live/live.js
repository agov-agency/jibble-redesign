/* Live locations (Figma 2285:77934): Members Board and page state. The map (live/map.js) reads the
   same state through window.JibbleLive and reports pin clicks back. Illustrative data; routes are out of scope. */
(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const icon = (id, cls = "i") => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const initials = n => { const w = n.split(" ").filter(x => !x.endsWith(".")); return (w[0][0] + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase(); };

  // ---------- Data ----------
  // Locations with a geofence (radius in metres). Lower Manhattan and the Brooklyn waterfront, as in Figma.
  const LOCATIONS = [
    { id: "main", name: "NY Main Office", addr: "9513 Delaware St, Astoria, NY 11106", lng: -73.9797, lat: 40.7117, r: 170 },
    { id: "east", name: "NY East Office", addr: "9250 Jackson Ave, Brooklyn, NY 11213", lng: -73.9636, lat: 40.7166, r: 380 },
    { id: "post", name: "NY Post", addr: "45 Main St, Brooklyn, NY 11201", lng: -73.9888, lat: 40.7016, r: 320 },
    { id: "pier", name: "Pier 36 Warehouse", addr: "299 South St, New York, NY 10002", lng: -73.9946, lat: 40.7098, r: 270 },
  ];
  const ACTIVITIES = {
    meet: { name: "Meetings", color: "var(--ap-red)" }, mgmt: { name: "Management", color: "var(--ap-blue)" },
    res: { name: "Research", color: "var(--ap-pink)" }, sup: { name: "Support", color: "var(--ap-orange)" },
    dev: { name: "Development", color: "var(--ap-violet)" }, des: { name: "Design", color: "var(--ap-green)" },
  };
  // The second chip in Figma is the device the member clocked in from.
  const DEVICES = { ext: "Chrome Extension", desk: "Desktop App", mob: "Mobile App", web: "Web App" };
  const PHOTOS = new Set(["Angus MacGyver", "Angela Bower", "Chikayo Kodama", "Dalma Zayas Orta", "Devon Miles", "Hanna Ingveldardóttir",
    "Hazel C. Kennedy", "Jane Long", "Jonathan Higgins", "Latanya D. Walls", "Thaís Rodrigues Pereira", "Scott R. Maag"]);
  const slug = n => n.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\./g, "").replace(/\s+/g, "-");

  // [name, location (null = away from every location), status, minutes in this status, clocked-in time, tz, activity, device]
  // Members away from a location carry their own position.
  const NAMED = [
    ["Angus MacGyver", "east", "in", 62, "9:59 am", "GMT+2", "meet", "ext"],
    ["Angela Bower", null, "in", 63, "9:00 am", "GMT+2", "mgmt", null, [-73.9908, 40.7186]],
    ["Chikayo Kodama", "main", "in", 125, "9:14 am", "GMT+5", "meet", null],
    ["Dalma Zayas Orta", "main", "in", 0.75, "9:59 am", "GMT+5", null, null],
    ["Devon Miles", "main", "in", 182, "9:45 am", "GMT+6", "res", "desk"],
    ["Hanna Ingveldardóttir", null, "in", 242, "5:45 am", "GMT+2", "meet", "mob", [-73.9845, 40.7148]],
    ["Hazel C. Kennedy", "pier", "in", 255, "10:59 am", "GMT+2", null, null],
    ["Jane Long", "post", "in", 165, "10:01 am", "GMT+4", null, null],
    ["Jonathan Higgins", "main", "in", 10.8, "7:59 am", "GMT+1", null, null],
    ["Latanya D. Walls", "east", "in", 25, "10:23 am", "GMT+4", "sup", "web"],
    ["Thaís Rodrigues Pereira", "post", "in", 476, "7:12 pm", "GMT+8", null, null],
    ["Scott R. Maag", "main", "break", 12, "8:30 am", "GMT-5", "dev", "desk"],
    ["Xiong Yao", "main", "break", 4, "9:05 am", "GMT+8", null, null],
    ["Oliver Kuprešak", "main", "out", 0, "8:02 am", "GMT+1", null, null],
  ];
  const FIRST = ["Amara", "Bruno", "Camila", "Dmytro", "Elif", "Farah", "Gustavo", "Hiro", "Ines", "Jonas", "Kofi", "Lena", "Mateo", "Nadia", "Omar", "Priya", "Quentin", "Rosa", "Sven", "Tamar", "Umar", "Vera", "Wen", "Yara", "Zoltan"];
  const LAST = ["Okafor", "Lindqvist", "Moreau", "Kowalski", "Tanaka", "Haddad", "Silva", "Novak", "Brennan", "Ivanova", "Mensah", "Costa", "Fischer", "Nakamura", "Rahman", "Duarte"];
  const ACT_IDS = [null, "meet", "dev", "des", "sup", null, "mgmt", "res"];
  const DEV_IDS = [null, "mob", null, "desk", "web", null];
  const TZ = ["GMT+1", "GMT+2", "GMT+2", "GMT+3", "GMT+4", "GMT-5"];
  // Everyone else at the three busier sites: [location, in, break, out]
  const FILL = [["east", 9, 2, 1], ["post", 11, 1, 2], ["pier", 6, 1, 1]];

  const now = Date.now();
  let seq = 0;
  const members = [];
  const add = (name, loc, status, mins, at, tz, act, dev, pos) => members.push({
    id: "m" + (seq++), name, loc, status, at, tz, act, dev, pos: pos || null,
    photo: PHOTOS.has(name) ? `../shared/assets/avatars/${slug(name)}.png` : null,
    // In / Break: the timer runs from here. Out: the time tracked today, fixed.
    start: now - Math.round(mins * 60000), tracked: status === "out" ? 4 * 3600 + (seq * 977) % 9000 : 0,
  });
  NAMED.forEach(r => add(...r));
  let k = 0;
  FILL.forEach(([loc, nIn, nBreak, nOut]) => {
    const one = status => {
      const name = `${FIRST[(k * 7) % FIRST.length]} ${LAST[(k * 5 + 3) % LAST.length]}`;
      const h = 6 + (k % 5), m = (k * 13) % 60;
      add(name, loc, status, status === "break" ? 3 + (k % 20) : 20 + (k * 37) % 400, `${h}:${String(m).padStart(2, "0")} am`, TZ[k % TZ.length], ACT_IDS[k % ACT_IDS.length], DEV_IDS[k % DEV_IDS.length]);
      k++;
    };
    for (let i = 0; i < nIn; i++) one("in");
    for (let i = 0; i < nBreak; i++) one("break");
    for (let i = 0; i < nOut; i++) one("out");
  });

  // ---------- State shared with the map ----------
  const state = { loc: "all", status: "in", q: "", sel: null, fences: true };
  const subs = new Set();
  const set = (patch, origin) => {
    Object.assign(state, patch);
    render();
    subs.forEach(fn => fn(state, patch, origin));
  };
  const inLoc = m => state.loc === "all" || m.loc === state.loc;
  window.JibbleLive = { LOCATIONS, members, state, set, subscribe: fn => (subs.add(fn), () => subs.delete(fn)) };

  // ---------- Formatting ----------
  const dur = s => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
  const timeOf = m => m.status === "out" ? m.tracked : (Date.now() - m.start) / 1000;
  const avatar = (m, size) => m.photo
    ? `<span class="member__av avatar avatar--${size}"><img src="${m.photo}" alt="" width="${size}" height="${size}"></span>`
    : `<span class="member__av avatar avatar--${size}" aria-hidden="true">${esc(initials(m.name))}</span>`;
  const chips = m => [
    m.act && `<span class="tag chip--activity" style="--chip:${ACTIVITIES[m.act].color}">${esc(ACTIVITIES[m.act].name)}</span>`,
    m.dev && `<span class="tag chip--project">${esc(DEVICES[m.dev])}</span>`,
  ].filter(Boolean).join("");
  window.JibbleLive.chips = chips; // the map's member popover shows the same chips
  const WHEN = { in: "Clocked in at", break: "On a break since", out: "Clocked out; clocked in at" };

  // ---------- Location ----------
  // Picked from the map (a location's pin); "Show all locations" goes back to every member.
  $("#locAll").addEventListener("click", () => selectLocation("all", "board"));

  function selectLocation(loc, origin) {
    const sel = members.find(m => m.id === state.sel);
    set({ loc, sel: sel && (loc === "all" || sel.loc === loc) ? state.sel : null }, origin);
  }
  window.JibbleLive.selectLocation = selectLocation;

  // ---------- Search and status tabs ----------
  const search = $("#memberSearch"), sClear = $("#memberSearchClear");
  search.addEventListener("input", () => { sClear.hidden = !search.value; set({ q: search.value }); });
  sClear.addEventListener("click", () => { search.value = ""; sClear.hidden = true; search.focus(); set({ q: "" }); });
  search.addEventListener("keydown", e => { if (e.key === "Escape" && search.value) { e.preventDefault(); sClear.click(); } });

  const tabs = [...document.querySelectorAll("#statusTabs .seg__opt")];
  // Switching tabs keeps the selection only if that member is on the new tab.
  const setStatus = status => set({ status, sel: members.find(m => m.id === state.sel)?.status === status ? state.sel : null }, "board");
  tabs.forEach(t => t.addEventListener("click", () => setStatus(t.dataset.status)));
  $("#statusTabs").addEventListener("keydown", e => {
    const i = tabs.findIndex(t => t.dataset.status === state.status);
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const next = tabs[(i + d + tabs.length) % tabs.length];
    setStatus(next.dataset.status); next.focus();
  });

  // ---------- Member rows ----------
  const list = $("#memberList");
  list.addEventListener("click", e => {
    const row = e.target.closest(".member"); if (!row) return;
    set({ sel: state.sel === row.dataset.id ? null : row.dataset.id }, "board");
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && state.sel && !e.defaultPrevented&& !document.querySelector("dialog[open]")) set({ sel: null }, "board");
  });
  // A pin on the map selects its member: show them in the board, on their status tab.
  window.JibbleLive.selectMember = (id, origin) => {
    const m = members.find(x => x.id === id); if (!m) return;
    if (state.sel === id) { set({ sel: null }, origin); return; }
    const patch = { sel: id, status: m.status };
    if (state.q && !m.name.toLowerCase().includes(state.q.trim().toLowerCase())) { patch.q = ""; search.value = ""; sClear.hidden = true; }
    set(patch, origin);
    list.querySelector(`[data-id="${id}"]`)?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  function render() {
    const loc = LOCATIONS.find(l => l.id === state.loc);
    $("#boardLoc").hidden = !loc;
    $("#locName").textContent = loc ? loc.name : "";
    $("#locName").title = loc ? loc.addr : "";

    const here = members.filter(inLoc);
    const n = s => here.filter(m => m.status === s).length;
    $("#nIn").textContent = n("in"); $("#nBreak").textContent = n("break"); $("#nOut").textContent = n("out");
    tabs.forEach(t => { const on = t.dataset.status === state.status; t.setAttribute("aria-checked", on); t.tabIndex = on ? 0 : -1; });

    const q = state.q.trim().toLowerCase();
    const rows = here.filter(m => m.status === state.status && (!q || m.name.toLowerCase().includes(q)))
      .sort((a, b) => a.name.localeCompare(b.name));
    if (!rows.length) {
      const word = { in: "clocked in", break: "on a break", out: "clocked out" }[state.status];
      const where = loc ? ` at ${loc.name}` : "";
      list.innerHTML = `<li class="empty">${q ? `<strong>No members match “${esc(state.q.trim())}”</strong><span>Try another name.</span>` : `<strong>No one is ${word}${esc(where)}</strong><span>Members appear here as their status changes.</span>`}</li>`;
      return;
    }
    list.innerHTML = rows.map(m => `<li><button type="button" class="member member--btn" data-id="${m.id}" data-status="${m.status}" aria-pressed="${state.sel === m.id}">
      ${avatar(m, 40)}
      <span class="member__text"><span class="member__name">${esc(m.name)}</span>${m.act || m.dev ? `<span class="member__chips">${chips(m)}</span>` : ""}</span>
      <span class="member__side"><span class="member__when" title="${WHEN[m.status]} ${esc(m.at)} ${esc(m.tz)}">${esc(m.at)} ${esc(m.tz)}</span><span class="member__time" data-t>${dur(timeOf(m))}</span></span>
    </button></li>`).join("");
  }

  // Running timers for In and Break rows.
  setInterval(() => {
    list.querySelectorAll(".member:not([data-status='out'])").forEach(row => {
      const m = members.find(x => x.id === row.dataset.id);
      if (m) row.querySelector("[data-t]").textContent = dur(timeOf(m));
    });
  }, 1000);

  render();

  // ---------- Shell: sidebar ----------
  const app = $("#app"), cb = $("#collapseBtn");
  const setCollapsed = c => {
    app.classList.toggle("is-collapsed", c);
    cb.setAttribute("aria-expanded", !c);
    cb.setAttribute("aria-label", c ? "Expand sidebar" : "Collapse sidebar"); cb.title = cb.getAttribute("aria-label");
    document.querySelectorAll(".nav__item").forEach(a => { a.title = c ? a.textContent.trim() : ""; });
    try { localStorage.setItem("jb-sidebar-collapsed", JSON.stringify(c)); } catch { /* storage unavailable */ }
  };
  let savedCollapsed = false; // shared with the other app pages
  try { savedCollapsed = JSON.parse(localStorage.getItem("jb-sidebar-collapsed")) === true; } catch { /* storage unavailable */ }
  setCollapsed(savedCollapsed);
  cb.addEventListener("click", () => setCollapsed(!app.classList.contains("is-collapsed")));
  requestAnimationFrame(() => requestAnimationFrame(() => app.classList.add("is-ready")));
})();
