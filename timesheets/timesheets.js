/* Timesheets prototype (Admin). Illustrative local data only; edits live in memory for
   the session. Only per-viewer view preferences (page size) go to localStorage. */
(() => {
  "use strict";

  // ---------- Demo clock ----------
  // Anchored to Wed 18 Nov 2026, 11:40 (same anchor as the Dashboard). Time moves on from load.
  const TODAY = new Date(2026, 10, 18, 12);
  const DEMO_START_MIN = 11 * 60 + 40;
  /* Shared with the Dashboard (sessionStorage "jb-dashboard-clock"), so your own clock carries across pages. */
  const CLOCK_KEY = "jb-dashboard-clock", sessionDay = new Date().toDateString();
  let savedClock = null;
  try {
    const saved = JSON.parse(sessionStorage.getItem(CLOCK_KEY));
    if (saved?.day === sessionDay && Array.isArray(saved.entries) && saved.entries.length) savedClock = saved;
  } catch { /* Session storage may be unavailable for local files. */ }
  const loadedAt = savedClock?.loadedAt ?? Date.now();
  const nowMin = () => DEMO_START_MIN + (Date.now() - loadedAt) / 60000;

  const store = {
    get(k, d) { try { const v = localStorage.getItem("jb-ts-" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("jb-ts-" + k, JSON.stringify(v)); } catch { /* storage unavailable */ } },
  };

  // ---------- Dates ----------
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const DOW3 = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const mk = (y, m, d) => new Date(y, m, d, 12);
  const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const parseKey = k => { const [y, m, d] = k.split("-").map(Number); return mk(y, m - 1, d); };
  const addDays = (d, n) => mk(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const weekStart = d => addDays(d, -((d.getDay() + 6) % 7));
  const sameDay = (a, b) => key(a) === key(b);
  const TODAY_KEY = key(TODAY);
  const cmpDay = d => (key(d) < TODAY_KEY ? -1 : key(d) > TODAY_KEY ? 1 : 0);
  const fmtD = d => `${d.getDate()} ${MON[d.getMonth()]}`;
  const fmtDay = d => `${DOW3[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]}`;

  // ---------- Formatting ----------
  const pad = n => String(n).padStart(2, "0");
  const hhmm = min => { const t = Math.round(min); return `${pad(Math.floor(t / 60))}:${pad(t % 60)}`; };   // list cells: 07:58
  const hmm = min => { const t = Math.round(min); return `${Math.floor(t / 60)}:${pad(t % 60)}`; };          // durations: 1:13
  const clock12 = min => { let m = Math.round(min); m = ((m % 1440) + 1440) % 1440; const h = Math.floor(m / 60); return `${pad((h % 12) || 12)}:${pad(m % 60)} ${h < 12 ? "am" : "pm"}`; };
  const clockShort = min => { let m = Math.round(min); m = ((m % 1440) + 1440) % 1440; const h = Math.floor(m / 60); return `${(h % 12) || 12}:${pad(m % 60)} ${h < 12 ? "am" : "pm"}`; };
  const gmt = off => `GMT${off >= 0 ? "+" : "-"}${Math.abs(off)}`;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icon = (id, cls = "i") => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const initials = n => n.split(/\s+/).filter(w => /^[A-ZÀ-Ž]/.test(w)).slice(0, 2).map(w => w[0]).join("");
  const ago = min => { const m = Math.max(0, Math.round(min)); if (m < 1) return "just now"; if (m < 60) return `${m} minute${m === 1 ? "" : "s"} ago`; const h = Math.floor(m / 60); if (h < 24) return `${h} hour${h === 1 ? "" : "s"} ago`; const d = Math.floor(h / 24); return d === 1 ? "yesterday" : `${d} days ago`; };

  // ---------- Reference data ----------
  const ACTIVITIES = [
    { id: "dev", name: "Development", color: "var(--ap-violet)" },
    { id: "des", name: "Design", color: "var(--ap-green)" },
    { id: "res", name: "Research", color: "var(--ap-pink)" },
    { id: "test", name: "Testing", color: "var(--ap-turquoise)" },
    { id: "meet", name: "Meetings", color: "var(--ap-red)" },
    { id: "mgmt", name: "Management", color: "var(--ap-blue)" },
    { id: "sup", name: "Support", color: "var(--ap-orange)" },
    { id: "mkt", name: "Marketing", color: "var(--ap-purple)" },
  ];
  const PROJECTS = [
    { id: "web", name: "Website refresh", color: "var(--ap-violet)", tasks: ["Homepage", "Pricing page", "Blog templates"] },
    { id: "app", name: "Mobile app", color: "var(--ap-green)", tasks: ["Onboarding flow", "Offline mode", "Release 4.2"] },
    { id: "onb", name: "Client onboarding", color: "var(--ap-pink)", tasks: ["Kick-off calls", "Data import"] },
    { id: "desk", name: "Support desk", color: "var(--ap-turquoise)", tasks: ["Tier 1 queue", "Escalations"] },
    { id: "audit", name: "Q4 audit", color: "var(--ap-red)", tasks: ["Expense review", "Payroll checks"] },
    { id: "fit", name: "Warehouse fit-out", color: "var(--ap-blue)", tasks: ["Shelving", "Safety signage"] },
    { id: "brand", name: "Brand guidelines", color: "var(--ap-orange)", tasks: ["Logo usage", "Tone of voice"] },
  ];
  const LOCATIONS = [
    { id: "main", name: "NY Main Office" }, { id: "east", name: "NY East Office" }, { id: "post", name: "NY Post" }, { id: "remote", name: "Remote" },
  ];
  const SCHEDULES = [
    { id: "std", name: "Standard 9–5", rest: [0, 6] },
    { id: "early", name: "Early shift", rest: [0, 6] },
    { id: "flex", name: "Flexible", rest: [0] },
    { id: "rota", name: "Retail rota", rest: [1, 2] },
  ];
  const EMP = [{ id: "ft", name: "Full-time" }, { id: "pt", name: "Part-time" }, { id: "ct", name: "Contractor" }];
  const TZ = {
    ny: { off: -5, label: "(GMT-5) New York, United States" },
    la: { off: -8, label: "(GMT-8) Los Angeles, United States" },
    ldn: { off: 0, label: "(GMT+0) London, United Kingdom" },
    ber: { off: 1, label: "(GMT+1) Berlin, Germany" },
    ist: { off: 3, label: "(GMT+3) Istanbul, Türkiye" },
  };
  const VIEWER_TZ = TZ.ny;
  const regularOf = m => m.emp === "pt" ? 240 : 480; /* scheduled regular hours per workday: part-time 4h, everyone else 8h */
  const ME_ID = "jl";

  const P = (id, name, pos, group, sched, emp, tz, managed, loc) => ({ id, name, pos, group, sched, emp, tz, managed, loc, code: "" });
  const MEMBERS = [
    P("am", "Angus MacGyver", "Customer Service Representative", "support", "std", "ft", "ny", true, "main"),
    P("ab", "Angela Bower", "Marketing Manager", "sales", "std", "ft", "ny", true, "main"),
    P("ck", "Chikayo Kodama", "Sales Representative", "sales", "flex", "ft", "la", false, "remote"),
    P("dz", "Dalma Zayas Orta", "Administrative Assistant", "ops", "std", "pt", "ny", true, "east"),
    P("dm", "Devon Miles", "Financial Analyst", "ops", "std", "ft", "ny", false, "main"),
    P("hi", "Hanna Ingveldardóttir", "Human Resources Specialist", "ops", "std", "ft", "ldn", true, "remote"),
    P("hk", "Hazel C. Kennedy", "Software Developer", "eng", "flex", "ft", "ber", true, "remote"),
    P("jl", "Jane Long", "CEO", "ops", "std", "ft", "ny", false, "main"),
    P("lw", "Latanya D. Walls", "Project Manager", "eng", "std", "ft", "ny", true, "east"),
    P("mh", "Mario B. Hardin", "Operations Manager", "ops", "early", "ft", "ny", false, "post"),
    P("xy", "Xiong Yao", "Software Developer", "eng", "flex", "ft", "ist", true, "remote"),
    P("sm", "Scott R. Maag", "Support Specialist", "support", "early", "ft", "ny", false, "post"),
    P("ok", "Oliver Kuprešak", "Warehouse Associate", "support", "rota", "pt", "ny", false, "post"),
    P("ao", "Amara Okafor", "QA Engineer", "eng", "std", "ft", "ldn", true, "remote"),
    P("lf", "Luis Ferreira", "Facilities Coordinator", "ops", "rota", "ft", "ny", false, "east"),
    P("pn", "Priya Nair", "Data Analyst", "eng", "flex", "ct", "ber", false, "remote"),
    P("tw", "Tomasz Wójcik", "Support Specialist", "support", "early", "pt", "ber", false, "remote"),
    P("ed", "Elif Demir", "Product Designer", "design", "std", "ft", "ist", true, "remote"),
    P("rb", "Rosa Bianchi", "Brand Designer", "design", "flex", "ct", "ber", false, "remote"),
    P("kn", "Kwame Nkansah", "Account Executive", "sales", "std", "ft", "ny", false, "main"),
    P("sj", "Sofia Järvinen", "UX Researcher", "design", "std", "ft", "ldn", true, "remote"),
    P("mt", "Marcus Thompson", "Retail Associate", "sales", "rota", "pt", "la", false, "remote"),
    P("ys", "Yuki Sato", "Backend Engineer", "eng", "std", "ft", "la", false, "remote"),
    P("nb", "Noah Bergström", "Payroll Specialist", "ops", "std", "ft", "ldn", true, "remote"),
    P("tr", "Thaís Rodrigues Pereira", "Mobile Developer", "eng", "flex", "ft", "ny", true, "east"),
    P("jh", "Jonathan Higgins", "Logistics Coordinator", "ops", "std", "ft", "ny", false, "east"),
  ];
  MEMBERS.forEach((m, i) => { m.code = `JB-${String(1040 + i * 7)}`; m.idx = i; });
  const byId = id => MEMBERS.find(m => m.id === id);
  const ME = byId(ME_ID);
  // Neutral initials, as on the Dashboard; Activities & Projects colours stay on chips and the timeline.
  const avatar = (m, size = 48, extra = "") => `<span class="avatar avatar--${size}${m.id === ME_ID ? " avatar--me" : ""} ${extra}" aria-hidden="true">${window.JibbleAvatars.img(m.name, size)}</span>`;

  const HOLIDAYS = window.JibbleTimeOff ? window.JibbleTimeOff.HOLIDAYS : { "2026-11-11": "Veterans Day", "2026-11-26": "Thanksgiving Day", "2026-11-27": "Day after Thanksgiving", "2026-12-25": "Christmas Day" };
  // Approved time off comes from the shared store (edited on the Time off page); the list below is the fallback.
  const TIME_OFF = window.JibbleTimeOff ? window.JibbleTimeOff.timesheetRanges() : [
    { m: "ab", type: "vacation", from: "2026-11-16", to: "2026-11-16" },
    { m: "hk", type: "vacation", from: "2026-11-16", to: "2026-11-17" },
    { m: "dz", type: "sick", from: "2026-11-17", to: "2026-11-17" },
    { m: "dm", type: "sick", from: "2026-11-19", to: "2026-11-19" },
    { m: "ao", type: "vacation", from: "2026-11-19", to: "2026-11-20" },
    { m: "pn", type: "vacation", from: "2026-11-09", to: "2026-11-13" },
    { m: "sm", type: "sick", from: "2026-11-05", to: "2026-11-06" },
    { m: "kn", type: "vacation", from: "2026-11-23", to: "2026-11-25" },
    { m: "lw", type: "vacation", from: "2026-11-02", to: "2026-11-03" },
  ];
  const TIME_OFF_NAME = window.JibbleTimeOff ? window.JibbleTimeOff.policyNames() : { vacation: "Vacation Leave", sick: "Sick Leave" };
  const NOTES = [
    "Kick-off for the onboarding flow with the product team.", "Reviewing the support backlog before stand-up.",
    "Excited to start the new app project. Let's make it a success!", "Beginning research on the new feature.",
    "Payroll checks for the October close.",
    "Client call about the data import timeline.", "Pairing on the offline mode bug.", "", "", "", "",
  ];

  const OUT_NOTES = ["Staying late to tackle the workload on the website.", "Wrapped up the release checklist.", "Leaving early for a dentist appointment."];

  // ---------- Deterministic generator ----------
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  const dayNum = d => Math.round((d - mk(2026, 0, 1)) / 86400000);
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  let uid = 1;
  const PLATFORMS = ["mobile", "web", "desktop", "kiosk", "browser"];
  const PLATFORM_NAME = { mobile: "Mobile app", web: "Web app", desktop: "Desktop app", kiosk: "Kiosk", browser: "Browser extension" };

  function dayInfo(m, d) {
    const k = key(d);
    const sched = SCHEDULES.find(s => s.id === m.sched);
    const off = TIME_OFF.find(t => t.m === m.id && k >= t.from && k <= t.to);
    return {
      rest: sched.rest.includes(d.getDay()),
      holiday: HOLIDAYS[k] || null,
      timeoff: off ? off.type : null,
      future: cmpDay(d) > 0,
      today: k === TODAY_KEY,
    };
  }

  /* The shared top clock's saved session entries as this page's clock events. */
  function fromSavedClock(list) {
    const out = [];
    list.forEach((e, i) => {
      const x = ev(e.type === "break" ? "break" : "in", e.start, e.act || null, e.project || null, e.note || "", "web");
      x.loc = e.location || "";
      out.push(x);
      // A clock in is always followed by a break or a clock out, never by another clock in.
      const next = list[i + 1];
      if (e.end != null && (next?.start !== e.end || (e.type !== "break" && next?.type !== "break"))) { const o = ev("out", e.end, null, null, e.outNote || "", "web"); o.loc = e.outLocation || ""; out.push(o); }
    });
    return out;
  }
  function generate(m, d) {
    const info = dayInfo(m, d);
    if (info.future || info.timeoff) return [];
    if (m.id === ME_ID && info.today && savedClock) return fromSavedClock(savedClock.entries);
    if (m.id === ME_ID && info.today) {
      return [
        ev("in", 8 * 60 + 5, "meet", "app", "", "web"),
        ev("break", 10 * 60 + 15, null, null, "", "web"),
        ev("in", 10 * 60 + 34, "meet", "app", "Client call about the data import timeline.", "web"),
        ev("out", 11 * 60 + 36, null, null, "", "web"),
      ];
    }
    const r = rng(9973 + m.idx * 7919 + dayNum(d) * 104729);
    if (info.rest && r() > 0.1) return [];
    if (info.holiday && r() > 0.3) return [];
    if (!info.rest && !info.holiday && r() < 0.04) return [];
    const short = info.rest || info.holiday || m.emp === "pt";
    const early = m.sched === "early";
    let t = (early ? 6 * 60 + 30 : 7 * 60 + 45) + Math.floor(r() * (early ? 50 : 95));
    const target = short ? 150 + r() * 120 : 360 + r() * (r() < 0.25 ? 190 : 110); /* tuned so roughly a third of worked days run into overtime */
    const plat = pick(r, PLATFORMS);
    const a1 = pick(r, ACTIVITIES).id, p1 = pick(r, PROJECTS).id, a2 = pick(r, ACTIVITIES).id, p2 = r() < 0.6 ? p1 : pick(r, PROJECTS).id;
    const out = [];
    const block1 = short ? target : 110 + r() * 80;
    out.push(ev("in", t, a1, p1, pick(r, NOTES), plat, r));
    t += Math.round(block1);
    if (!short) {
      const brk = 20 + Math.round(r() * 40);
      out.push(ev("break", t, null, null, "", plat, r));
      t += brk;
      const block2 = Math.max(60, target - block1);
      out.push(ev("in", t, a2, p2, pick(r, NOTES), plat, r));
      t += Math.round(block2);
    }
    out.push(ev("out", t, null, null, r() < 0.25 ? pick(r, OUT_NOTES) : "", plat, r));
    if (info.today) {
      // Today: keep what has happened by the demo's 11:40, so some members are still clocked in.
      const now = DEMO_START_MIN;
      return out.filter(e => e.t <= now);
    }
    return out;
  }
  function ev(type, t, act, proj, note, plat, r) {
    const flags = {};
    if (r) {
      if (plat === "mobile" || plat === "kiosk") flags.loc = r() < 0.8;
      if (plat === "kiosk" || (plat === "mobile" && r() < 0.4)) flags.face = true;
      if (plat === "mobile" && r() < 0.08) flags.offline = true;
    }
    return { id: uid++, type, t, act, proj, task: "", note: note || "", plat, flags, manual: false, deleted: false, loc: "" };
  }

  // Entries cache: generated on first view, then edited in memory.
  const ENTRIES = new Map();
  function entriesFor(m, d) {
    const k = m.id + "|" + key(d);
    if (!ENTRIES.has(k)) ENTRIES.set(k, generate(m, d));
    return ENTRIES.get(k);
  }
  const HISTORY = [];   // { mid, day, ts, change, reason, by }

  // Seed the concept's scenario on Angus: a manual entry and a deleted one, both logged.
  (() => {
    const d = mk(2026, 10, 17), list = entriesFor(byId("am"), d);
    const e = ev("in", 9 * 60 + 15, "mgmt", "app", "", "mobile"); e.deleted = true; e.flags.loc = true;
    list.push(e);
    const first = list.find(x => x.type === "in");
    if (first) { first.manual = true; first.note = first.note || "Forgot to clock in on arrival."; }
    HISTORY.push({ mid: "am", day: key(d), ts: "17 Nov, 4:12 pm", change: `Added Clock in at ${first ? clockShort(first.t) : "9:02 am"}`, reason: "Forgot to clock in on arrival.", by: "Jane Long" });
    HISTORY.push({ mid: "am", day: key(d), ts: "17 Nov, 4:14 pm", change: "Deleted Clock in at 9:15 am", reason: "Duplicate entry", by: "Jane Long" });
  })();

  // Seed Amara's overtime scenario so the Payroll tab shows each kind: daily OT (Mon 16), daily + double OT (Tue 17),
  // public holiday work (Veterans Day, Wed 11) and rest-day work (Sat 14). Times are minutes from midnight.
  (() => {
    const m = byId("ao"), H = (h, mm = 0) => h * 60 + mm;
    const day = (dk, evs) => { ENTRIES.set(m.id + "|" + dk, evs.map(([type, t, act, proj, note, plat, flags]) => Object.assign(ev(type, t, act, proj, note, plat), { flags: flags || {} }))); };
    const F = { face: true, loc: true };
    day("2026-11-16", [["in", H(8, 5), "sup", "fit", "", "mobile", F], ["break", H(12), null, null, "", "mobile", F], ["in", H(12, 30), "meet", "fit", "Reviewing the support backlog before stand-up.", "mobile", F], ["out", H(18, 20), null, null, "Staying late to tackle the workload on the website.", "mobile", F]]);
    day("2026-11-17", [["in", H(7, 30), "test", "app", "Release 4.2 regression pass.", "mobile", F], ["break", H(12), null, null, "", "mobile", F], ["in", H(12, 30), "test", "app", "", "mobile", F], ["out", H(21, 10), null, null, "Release night: stayed until the build went out.", "mobile", F]]);
    day("2026-11-11", [["in", H(9), "sup", "desk", "Covering the support queue on the holiday.", "web"], ["out", H(13, 30), null, null, "", "web"]]);
    day("2026-11-14", [["in", H(10), "test", "app", "Weekend smoke test before Monday's release.", "web"], ["out", H(14, 15), null, null, "", "web"]]);
  })();

  // ---------- Day computation ----------
  function compute(m, d) {
    const info = dayInfo(m, d);
    const all = entriesFor(m, d);
    const live = all.filter(e => !e.deleted && e.type !== "hours").sort((a, b) => a.t - b.t);
    const hours = all.filter(e => !e.deleted && e.type === "hours");
    const now = nowMin();
    let worked = 0, brk = 0; const segs = []; const durs = new Map();
    live.forEach((e, i) => {
      if (e.type === "out") { durs.set(e.id, null); return; }
      const next = live[i + 1];
      let end = next ? next.t : (info.today ? now : null);
      const open = !next;
      if (end == null) { durs.set(e.id, null); return; }
      const len = Math.max(0, end - e.t);
      durs.set(e.id, { len, live: open && info.today });
      if (e.type === "in") worked += len; else brk += len;
      segs.push({ type: e.type, from: e.t, to: end, act: e.act, live: open && info.today, id: e.id });
    });
    hours.forEach(h => { worked += h.dur; durs.set(h.id, { len: h.dur }); });
    const last = live[live.length - 1];
    const status = info.today && last ? (last.type === "in" ? "in" : last.type === "break" ? "break" : "out") : null;
    const first = live.find(e => e.type === "in");
    const lastOut = [...live].reverse().find(e => e.type === "out");
    const acts = [...new Set(live.filter(e => e.type === "in").map(e => e.act).filter(Boolean))];
    return { info, all, live, hours, worked, brk, segs, durs, status, first, lastOut, acts, target: regularOf(m), has: live.length + hours.length > 0 };
  }
  const schedReg = c => c.info.rest || c.info.holiday || c.info.timeoff ? 0 : c.target; /* Daily Regular: the member's scheduled hours, same every workday; none on a day off */
  const otOf = p => p.dot + p.ddot + p.rest + p.hol; /* overtime: past 8h, plus any work on a rest day or public holiday */
  /* Overtime multipliers (sample rule set, set in Settings › Overtime). Payroll hours = regular + each overtime kind × its rate + time off. */
  const OT_RATES = { dot: 1.5, ddot: 2, rest: 1.5, hol: 1.5 };
  function payroll(c) {
    const w = c.worked /* breaks are unpaid, so overtime counts worked time only */, out = { worked: c.worked, regular: 0, pbrk: 0, dot: 0, ddot: 0, rest: 0, hol: 0, off: 0 }; /* pbrk: paid breaks; the sample break types are all unpaid, so it stays 0 */
    if (c.info.rest) out.rest = w;
    else if (c.info.holiday) out.hol = w;
    else if (w > 0) {
      /* Regular hours = the member's schedule (PRODUCT.md decision 8): a worked day pays the scheduled 8:00 (4:00 part-time),
         whatever was tracked; tracked time past the schedule is overtime (first 4h daily, then double). */
      const T = c.target; out.regular = T; out.dot = Math.min(Math.max(w - T, 0), 240); out.ddot = Math.max(w - T - 240, 0);
    }
    if (c.info.timeoff && !c.info.future && !c.info.rest && !c.info.holiday) out.off = c.target; /* time off counts once the day has happened */
    out.total = out.regular + out.pbrk + out.off + Object.entries(OT_RATES).reduce((s, [k, r]) => s + out[k] * r, 0);
    return out;
  }

  // ---------- State ----------
  const state = {
    view: "list",                 // list | approvals | detail
    period: "week",
    anchor: TODAY,
    scope: "org",
    search: "",
    filters: { groups: new Set(), members: new Set(), schedules: new Set(), codes: new Set(), positions: new Set(), emp: new Set() },
    extra: [],                    // added filters: codes | positions | emp
    hourFilters: { tracked: null, payroll: null },
    sort: { key: "name", dir: "asc" },
    page: 1,
    size: store.get("size", 10),
    detail: { mid: "am", day: key(addDays(TODAY, -1)), tab: "entries" },
    tzMode: "theirs",
    activity: savedClock?.activity ?? "meet", project: savedClock?.project ?? "app",
  };

  // ---------- Helpers ----------
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  function periodDays() {
    const a = state.anchor;
    if (state.period === "day") return [a];
    if (state.period === "week") { const s = weekStart(a); return [0, 1, 2, 3, 4, 5, 6].map(i => addDays(s, i)); }
    if (state.period === "year") { const y = a.getFullYear(), n = Math.round((mk(y + 1, 0, 1) - mk(y, 0, 1)) / 86400000); return Array.from({ length: n }, (_, i) => addDays(mk(y, 0, 1), i)); }
    const first = mk(a.getFullYear(), a.getMonth(), 1), n = new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate();
    return Array.from({ length: n }, (_, i) => addDays(first, i));
  }
  function rangeLabel(days = periodDays()) {
    if (state.period === "day") return fmtDay(days[0]);
    if (state.period === "week") return `${fmtD(days[0])} – ${fmtD(days[6])}`;
    if (state.period === "year") return String(days[0].getFullYear());
    return `${MONTH[days[0].getMonth()]} ${days[0].getFullYear()}`;
  }
  const PERIOD_WORD = { day: "Daily", week: "Weekly", month: "Monthly", year: "Yearly" };
  const PERIOD_UNIT = { day: "day", week: "week", month: "month", year: "year" };

  // ---------- Filters ----------
  const FILTER_DEFS = {
    groups: { label: JibbleOrgFilter.label("groups"), org: "groups", opts: () => JibbleOrgFilter.opts("groups"), match: (m, s) => s.has(m.group) }, /* org filters: shared/org-filter.js */
    members: { label: "Members", opts: () => MEMBERS.map(m => ({ id: m.id, name: m.name })), match: (m, s) => s.has(m.id), search: true },
    schedules: { label: JibbleOrgFilter.label("schedules"), org: "schedules", opts: () => JibbleOrgFilter.opts("schedules"), match: (m, s) => s.has(m.sched) },
    codes: { label: "Member codes", opts: () => MEMBERS.map(m => ({ id: m.code, name: m.code })), match: (m, s) => s.has(m.code), search: true, extra: true },
    positions: { label: "Positions", opts: () => [...new Set(MEMBERS.map(m => m.pos))].sort().map(p => ({ id: p, name: p })), match: (m, s) => s.has(m.pos), search: true, extra: true },
    emp: { label: "Employment types", opts: () => EMP, match: (m, s) => s.has(m.emp), extra: true },
  };
  const HOUR_DEFS = { payroll: "Payroll hours", tracked: "Tracked hours" };
  // Live order: Payroll hours, Groups, Members, Schedules, Tracked hours, then added filters.
  // Approvals (live) has no Payroll hours filter.
  const filterOrder = () => [...(state.view === "approvals" ? [] : ["h:payroll"]), "groups", "members", "schedules", "h:tracked", ...state.extra];

  const trackedOf = c => c.worked + c.brk;
  function hoursFor(m, kind, days, f) {
    let sum = 0;
    days.forEach(d => {
      const c = compute(m, d);
      if (f && f.exRest && (c.info.rest || c.info.holiday)) return;
      if (f && f.exOff && c.info.timeoff) return;
      sum += kind === "payroll" ? payroll(c).total : trackedOf(c);
    });
    return sum;
  }
  function hourMatch(f, minutes) {
    if (!f || !f.op) return true;
    if (f.op === "range") return minutes >= (f.a === "" ? 0 : f.a) && minutes <= (f.b === "" ? Infinity : f.b); /* minutes; empty From = 0, empty To = no limit */
    return true;
  }
  function inScope(member) {
    if (state.scope === "personal") return member.id === "jl";
    return state.scope !== "managed" || member.managed;
  }
  function visibleMembers(days = periodDays()) {
    const q = state.search.trim().toLowerCase();
    return MEMBERS.filter(m => {
      if (!inScope(m)) return false;
      if (q && !m.name.toLowerCase().includes(q) && !m.pos.toLowerCase().includes(q)) return false;
      for (const [k, def] of Object.entries(FILTER_DEFS)) { const s = state.filters[k]; if (s.size && !def.match(m, s)) return false; }
      for (const kind of state.view === "approvals" ? ["tracked"] : ["tracked", "payroll"]) {
        const f = state.hourFilters[kind];
        if (f && f.op && !hourMatch(f, hoursFor(m, kind, days, f))) return false;
      }
      return true;
    });
  }
  const activeFilterCount = () => Object.values(state.filters).reduce((n, s) => n + (s.size ? 1 : 0), 0)
    + Object.entries(state.hourFilters).filter(([k, f]) => f && f.op && !(k === "payroll" && state.view === "approvals")).length
    + (state.view === "approvals" && AP.statuses.size ? 1 : 0);

  function renderFilters() {
    const wrap = $("#filters");
    const focusedId = document.activeElement && document.activeElement.closest(".filter") ? document.activeElement.closest(".filter").dataset.f : null;
    wrap.innerHTML = filterOrder().map(id => {
      if (id.startsWith("h:")) {
        const kind = id.slice(2), f = state.hourFilters[kind], on = f && f.op;
        const label = on ? `${HOUR_DEFS[kind]}: ${opText(f)}` : HOUR_DEFS[kind];
        return `<div class="filter" data-f="${id}"><button class="filter__btn${on ? " is-active" : ""}" aria-haspopup="dialog" aria-expanded="false"><span>${esc(label)}</span>${icon("chevron-down", "i i-16")}</button></div>`;
      }
      const def = FILTER_DEFS[id], s = state.filters[id];
      const label = def.label; /* the label stays; a count chip shows from the first selection */
      const count = s.size ? ` <span class="filter__count">${s.size}</span>` : "";
      return `<div class="filter" data-f="${id}"><button class="filter__btn${s.size ? " is-active" : ""}" aria-haspopup="dialog" aria-expanded="false" aria-label="${esc(def.label)}${s.size ? `: ${s.size} selected` : ""}">${def.org ? JibbleOrgFilter.buttonHTML(def.org, s.size) : `<span>${esc(label)}</span>${count}${icon("chevron-down", "i i-16")}`}</button></div>`;
    }).join("");
    if (focusedId) wrap.querySelector(`[data-f="${focusedId}"] .filter__btn`)?.focus();
    // More filters: each extra filter toggles on and off in place; the menu stays open. Skip rebuilding while open so focus stays put.
    $("#clearAll").hidden = activeFilterCount() === 0 && !state.search;
  }
  /* Durations in the hours filter: a plain number is hours (10, 10.5 or 10,5 = 10h 30m); h:mm is hours and minutes (10:30).
     Stored and compared in minutes. */
  const parseDur = t => {
    t = String(t).trim().replace(",", ".");
    if (t === "") return "";
    let m;
    if ((m = /^(\d{1,3}):([0-5]\d)$/.exec(t))) return +m[1] * 60 + +m[2];
    if (/^\d{1,3}(?:\.\d+)?$/.test(t) || /^\.\d+$/.test(t)) return Math.round(+t * 60);
    return null;
  };
  const fmtDur = min => { const h = Math.floor(min / 60), m = min % 60; return m ? (h ? `${h}h ${m}m` : `${m}m`) : `${h}h`; };
  const fieldDur = min => (min === "" ? "" : `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`);
  /* Longest timesheet in the period for this kind (members in scope, no filters): the To placeholder. */
  const maxDur = kind => { const days = periodDays(); return MEMBERS.filter(inScope).reduce((mx, m) => Math.max(mx, Math.round(hoursFor(m, kind, days))), 0); };
  const opText = f => (f.a !== "" && f.b !== "" ? `${fmtDur(f.a)} – ${fmtDur(f.b)}` : f.a !== "" ? `≥ ${fmtDur(f.a)}` : `≤ ${fmtDur(f.b)}`);

  // Filter popovers are built on open, so they always reflect state.
  function openFilterMenu(wrap) {
    const id = wrap.dataset.f, btn = wrap.querySelector(".filter__btn");
    let menu = wrap.querySelector(".menu");
    if (!menu) { menu = document.createElement("div"); menu.className = "menu"; menu.hidden = true; menu.setAttribute("role", "dialog"); wrap.appendChild(menu); }
    if (id.startsWith("h:")) buildHourMenu(menu, id.slice(2)); else buildListMenu(menu, id);
    menu.setAttribute("aria-label", id.startsWith("h:") ? HOUR_DEFS[id.slice(2)] : FILTER_DEFS[id].label);
    toggleMenu(btn, menu);
  }
  function buildListMenu(menu, id) {
    const def = FILTER_DEFS[id], s = state.filters[id];
    const opts = def.opts();
    menu.innerHTML = def.org ? JibbleOrgFilter.menuHTML(def.org, s) : `${def.search ? `<label class="field-search field-search--menu">${icon("search", "i i-16")}<span class="sr-only">Search ${esc(def.label)}</span><input type="search" placeholder="Search" data-msearch autocomplete="off"><button type="button" class="field-search__clear" data-sclear aria-label="Clear search" title="Clear search" hidden>${icon("x-circle", "i i-16")}</button></label>` : ""}
      <div data-list>${opts.map(o => `<label class="menu__opt" data-name="${esc(o.name.toLowerCase())}"><input type="checkbox" value="${esc(o.id)}" ${s.has(o.id) ? "checked" : ""}><span class="box">${icon("check")}</span><span>${esc(o.name)}</span></label>`).join("")}</div>
      ${def.search ? `<p class="menu__empty" data-empty hidden>No ${esc(def.label.toLowerCase())} found</p>` : ""}
      <div class="menu__foot"><button type="button" data-clear>Clear selection</button></div>`;
    menu.onchange = e => { if (!e.target.matches("input[type=checkbox]")) return; e.target.checked ? s.add(e.target.value) : s.delete(e.target.value); state.page = 1; renderList(); renderFiltersKeepMenu(); };
    menu.oninput = e => { if (!e.target.matches("[data-msearch]")) return; menu.querySelector("[data-sclear]").hidden = !e.target.value; menuSearch(menu, e.target.value); };
    menu.onclick = e => {
      if (e.target.closest("[data-sclear]")) { e.preventDefault(); const i = menu.querySelector("[data-msearch]"); i.value = ""; i.dispatchEvent(new Event("input", { bubbles: true })); i.focus(); }
      if (e.target.closest("[data-clear]")) { s.clear(); menu.querySelectorAll("input[type=checkbox]").forEach(i => { i.checked = false; }); state.page = 1; renderList(); renderFiltersKeepMenu(); menu.querySelector("[data-msearch], input[type=checkbox]")?.focus(); }
    };
  }
  function buildHourMenu(menu, kind) {
    menu.classList.add("menu--hours");
    menu.dataset.clearJs = ""; /* Clear selection is shown/hidden here, not by the shared CSS rule */
    const f = state.hourFilters[kind] || {};
    /* Two clearable duration fields. Empty states say what empty means: From "00:00", To the longest timesheet
       in the period (empty To = no upper limit). Each takes hours (10, 10.5, 10,5) or h:mm (10:30). Both empty: no filter. */
    const val = k => (f.op === "range" ? fieldDur(f[k]) : "");
    const field = (attr, k, label, clear, ph) => `<div class="field hrs__field"><input type="text" ${attr} placeholder="${ph}" value="${val(k)}" aria-label="${label}" autocomplete="off" spellcheck="false"><button type="button" class="field-search__clear hrs__clear" data-fclear aria-label="${clear}" title="Clear" ${val(k) === "" ? "hidden" : ""}>${icon("x-circle", "i i-16")}</button></div>`;
    const has = f.op === "range";
    /* Range slider with a histogram of members' hours (members in scope, this period, no filters).
       Two native range inputs share one track (keyboard and screen readers get two sliders); 15-minute steps.
       Left thumb at 0 = empty From, right thumb at the max = empty To (no limit). */
    const STEP = 15, BINS = 28;
    const days = periodDays(), mins = MEMBERS.filter(inScope).map(m => Math.round(hoursFor(m, kind, days)));
    const MAX = Math.ceil(Math.max(0, ...mins) / STEP) * STEP;
    const counts = Array(BINS).fill(0);
    mins.forEach(v => { counts[Math.min(BINS - 1, Math.floor(v / (MAX || 1) * BINS))]++; });
    const peak = Math.max(1, ...counts); /* bar height ∝ √count, so small groups stay visible next to one big one */
    const slider = MAX ? `<div class="hslider" data-slider>
        <div class="hslider__bars" aria-hidden="true">${counts.map(c => `<i style="--h:${Math.sqrt(c / peak)}"${c ? " data-n" : ""}></i>`).join("")}</div>
        <div class="hslider__track" aria-hidden="true"></div>
        <input type="range" class="hslider__in" data-lo min="0" max="${MAX}" step="${STEP}" aria-label="Minimum hours">
        <input type="range" class="hslider__in" data-hi min="0" max="${MAX}" step="${STEP}" aria-label="Maximum hours">
      </div>` : "";
    menu.innerHTML = `
      <div class="hrs hrs--range">${field("data-a", "a", "Minimum hours", "Clear minimum", "00:00")}<span class="hrs__dash" aria-hidden="true">–</span>${field("data-b", "b", "Maximum hours", "Clear maximum", fieldDur(maxDur(kind)))}</div>
      ${slider}
      <p class="form-error" data-err hidden></p>
      <hr class="menu__sep">
      <label class="menu__opt"><input type="checkbox" data-exrest ${f.exRest ? "checked" : ""}><span class="box">${icon("check")}</span><span>Exclude rest days &amp; public holidays</span></label>
      <label class="menu__opt"><input type="checkbox" data-exoff ${f.exOff ? "checked" : ""}><span class="box">${icon("check")}</span><span>Exclude time offs</span></label>
      <div class="menu__foot"><button type="button" data-clear ${has ? "" : "hidden"}>Clear selection</button></div>`;
    const inA = menu.querySelector("[data-a]"), inB = menu.querySelector("[data-b]"), err = menu.querySelector("[data-err]");
    /* Field state: each clear (x) shows while its field has a value; Clear selection shows while a filter is applied. */
    const sync = () => {
      menu.querySelectorAll(".hrs__field").forEach(w => { w.querySelector("[data-fclear]").hidden = w.querySelector("input").value === ""; });
      menu.querySelector("[data-clear]").hidden = !state.hourFilters[kind]; /* only once the filter has applied and the table updated */
    };
    const sl = menu.querySelector("[data-slider]"), lo = sl?.querySelector("[data-lo]"), hi = sl?.querySelector("[data-hi]");
    const bars = sl ? [...sl.querySelectorAll(".hslider__bars i")] : [];
    /* Paint the slider from its two values: track fill, in-range bars, and which thumb sits on top near the ends. */
    const paint = () => {
      if (!sl) return;
      const a = +lo.value, b = +hi.value;
      sl.style.setProperty("--lo", a / MAX); sl.style.setProperty("--hi", b / MAX);
      bars.forEach((bar, i) => { const s0 = i / BINS * MAX, s1 = (i + 1) / BINS * MAX; bar.classList.toggle("is-in", s1 > a && s0 < b); });
      lo.classList.toggle("is-top", a >= MAX - STEP);
      lo.setAttribute("aria-valuetext", a ? fmtDur(a) : "No minimum"); hi.setAttribute("aria-valuetext", b >= MAX ? "No maximum" : fmtDur(b));
    };
    /* Fields → slider (unreadable text leaves the thumbs where they are). */
    const fromFields = () => {
      if (!sl) return;
      const a = parseDur(inA.value), b = parseDur(inB.value);
      if (a !== null) lo.value = a === "" ? 0 : Math.min(a, MAX);
      if (b !== null) hi.value = b === "" ? MAX : Math.min(b, MAX);
      paint();
    };
    fromFields();
    /* No Apply: the filter applies itself 0.5s after the last change, and right away on Enter. */
    let timer = null;
    const commit = () => {
      clearTimeout(timer); timer = null;
      const a = parseDur(inA.value), b = parseDur(inB.value);
      if (a === null || b === null) { err.textContent = "Enter hours as 10, 10.5 or 10:30."; err.hidden = false; return; }
      if (a !== "" && b !== "" && a > b) { err.textContent = "From can't be more than To."; err.hidden = false; return; }
      err.hidden = true;
      const prev = state.hourFilters[kind];
      if (a === "" && b === "") { if (!prev) return; state.hourFilters[kind] = null; }
      else state.hourFilters[kind] = { op: "range", a, b, exRest: menu.querySelector("[data-exrest]").checked, exOff: menu.querySelector("[data-exoff]").checked };
      state.page = 1; renderList(); renderHourBtn(kind); sync();
    };
    const schedule = () => { clearTimeout(timer); timer = setTimeout(commit, 500); };
    menu.oninput = e => {
      if (e.target.matches(".hrs input")) { err.hidden = true; fromFields(); sync(); schedule(); }
      if (e.target.matches(".hslider__in")) { /* slider → fields; thumbs can't cross */
        if (+lo.value > +hi.value) (e.target === lo ? lo : hi).value = e.target === lo ? hi.value : lo.value;
        inA.value = +lo.value ? fieldDur(+lo.value) : ""; inB.value = +hi.value >= MAX ? "" : fieldDur(+hi.value);
        err.hidden = true; paint(); sync(); schedule();
      }
    };
    menu.onchange = e => { if (e.target.matches("[data-exrest], [data-exoff]")) schedule(); };
    menu.onclick = e => {
      const fc = e.target.closest("[data-fclear]");
      if (fc) { const i = fc.closest(".hrs__field").querySelector("input"); i.value = ""; i.focus(); err.hidden = true; fromFields(); sync(); schedule(); }
      if (e.target.closest("[data-clear]")) { clearTimeout(timer); state.hourFilters[kind] = null; state.page = 1; closeMenus(true); renderList(); renderFilters(); }
    };
    menu.onkeydown = e => { if (e.key === "Enter" && e.target.matches(".hrs input")) { e.preventDefault(); commit(); } };
  }
  // Update an hours filter button (label, active state) in place, keeping its menu open.
  function renderHourBtn(kind) {
    const btn = $(`#filters [data-f="h:${kind}"] .filter__btn`);
    if (!btn) return renderFilters();
    const f = state.hourFilters[kind], on = f && f.op;
    btn.classList.toggle("is-active", !!on);
    btn.querySelector("span").textContent = on ? `${HOUR_DEFS[kind]}: ${opText(f)}` : HOUR_DEFS[kind];
    $("#clearAll").hidden = activeFilterCount() === 0 && !state.search;
  }
  // Re-render filter buttons without losing the open menu.
  function renderFiltersKeepMenu() {
    if (!openMenu) return renderFilters();
    const wrap = openMenu.menu.closest(".filter[data-f]");
    if (!wrap) return renderFilters();
    const id = wrap.dataset.f, def = FILTER_DEFS[id], s = state.filters[id], btn = wrap.querySelector(".filter__btn");
    btn.classList.toggle("is-active", s.size > 0);
    btn.querySelector("span").textContent = def.label;
    btn.querySelector(".filter__count")?.remove();
    if (s.size) btn.querySelector("span").insertAdjacentHTML("afterend", ` <span class="filter__count">${s.size}</span>`);
    $("#clearAll").hidden = activeFilterCount() === 0 && !state.search;
  }

  // ---------- Menus ----------
  let openMenu = null;
  function toggleMenu(btn, menu) {
    const wasOpen = openMenu && openMenu.menu === menu;
    closeMenus(false);
    if (wasOpen) return;
    menu.hidden = false; btn.setAttribute("aria-expanded", "true");
    openMenu = { btn, menu };
    clampMenu(menu);
    const first = menu.querySelector("[aria-current=date]:not(:disabled)") || menu.querySelector("[aria-selected=true], input:not([type=radio]), input:checked, [role=option], button.menu__opt, button.cal__day:not(:disabled), button");
    if (first) first.focus();
  }
  function closeMenus(refocus) {
    if (!openMenu) return;
    openMenu.menu.hidden = true; openMenu.btn.setAttribute("aria-expanded", "false");
    if (refocus && document.contains(openMenu.btn)) openMenu.btn.focus();
    openMenu = null;
  }
  function clampMenu(menu) {
    menu.style.translate = "";
    const r = menu.getBoundingClientRect(), padPx = 8;
    let dx = 0;
    if (r.right > innerWidth - padPx) dx = innerWidth - padPx - r.right;
    if (r.left + dx < padPx) dx = padPx - r.left;
    if (dx) menu.style.translate = `${dx}px 0`;
  }
  document.addEventListener("click", e => { if (openMenu && !openMenu.menu.contains(e.target) && !openMenu.btn.contains(e.target) && document.contains(e.target)) closeMenus(false); });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (openMenu) { e.preventDefault(); closeMenus(true); return; }
    if (openDrawer) { e.preventDefault(); closeDrawer(); }
  });
  function listboxKeys(menu) {
    menu.addEventListener("keydown", e => {
      if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
      e.preventDefault();
      const opts = [...menu.querySelectorAll("[role=option]")].filter(o => !o.hidden), i = opts.indexOf(document.activeElement);
      opts[(i + (e.key === "ArrowDown" ? 1 : -1) + opts.length) % opts.length]?.focus();
    });
  }

  // Overview range trigger uses the shared date picker (as in Clock in); picking a day moves to its period.
  let rangePicker = null;

  // ---------- Calendar popover ----------
  function buildCal(menu, mode, onPick) {
    let view = mk(state.view === "detail" ? parseKey(state.detail.day).getFullYear() : state.anchor.getFullYear(), (state.view === "detail" ? parseKey(state.detail.day) : state.anchor).getMonth(), 1);
    const sel = () => {
      if (mode === "detail") { const s = weekStart(parseKey(state.detail.day)); return [s, addDays(s, 6)]; }
      const d = periodDays(); return [d[0], d[d.length - 1]];
    };
    const draw = () => {
      const [s0, s1] = sel(); const ks0 = key(s0), ks1 = key(s1);
      const start = weekStart(view);
      const cells = [];
      for (let i = 0; i < 42; i++) {
        const d = addDays(start, i), k = key(d);
        if (i >= 35 && d.getMonth() !== view.getMonth()) break;
        const inSel = k >= ks0 && k <= ks1;
        const cls = ["cal__day", d.getMonth() !== view.getMonth() && "is-out", inSel && "is-sel", k === ks0 && "is-sel-start", k === ks1 && "is-sel-end", k === TODAY_KEY && "is-today"].filter(Boolean).join(" ");
        const disabled = mode === "detail" && k > TODAY_KEY && weekStart(d) > weekStart(TODAY);
        cells.push(`<button type="button" class="${cls}" data-day="${k}" ${disabled ? "disabled" : ""} aria-label="${fmtDay(d)}${k === TODAY_KEY ? ", today" : ""}" ${inSel ? 'aria-current="date"' : ""}>${d.getDate()}</button>`);
      }
      menu.innerHTML = `<div class="cal__head"><button type="button" class="icon-btn" data-nav="-1" aria-label="Previous month">${icon("chevron-left")}</button><span class="cal__title" aria-live="polite">${MONTH[view.getMonth()]} ${view.getFullYear()}</span><button type="button" class="icon-btn" data-nav="1" aria-label="Next month">${icon("chevron-right")}</button></div>
        <div class="cal__grid">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(x => `<span class="cal__dow" aria-hidden="true">${x}</span>`).join("")}${cells.join("")}</div>`;
    };
    draw();
    menu.onclick = e => {
      const n = e.target.closest("[data-nav]");
      if (n) { view = mk(view.getFullYear(), view.getMonth() + +n.dataset.nav, 1); draw(); menu.querySelector(`[data-nav="${n.dataset.nav}"]`).focus(); return; }
      const d = e.target.closest("[data-day]");
      if (d && !d.disabled) { onPick(parseKey(d.dataset.day)); closeMenus(true); }
    };
    menu.onkeydown = e => {
      const keys = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
      if (!(e.key in keys) || !e.target.dataset.day) return;
      e.preventDefault();
      const target = addDays(parseKey(e.target.dataset.day), keys[e.key]);
      if (target.getMonth() !== view.getMonth()) { view = mk(target.getFullYear(), target.getMonth(), 1); draw(); }
      menu.querySelector(`[data-day="${key(target)}"]`)?.focus();
    };
  }

  // ---------- List: table ----------
  function columns() {
    const days = periodDays();
    if (state.period === "week") return days.map((d, i) => ({ id: "d" + i, kind: "day", day: d, head: `<span class="day-h">${DOW3[d.getDay()]} <span class="day-n">${d.getDate()}</span></span>`, today: key(d) === TODAY_KEY, future: cmpDay(d) > 0, nosort: cmpDay(d) > 0 /* future days have no data: plain header, no sort or hover */, label: fmtDay(d) }));
    if (state.period === "day") {
      const d = days[0];
      return [
        { id: "first", kind: "first", day: d, head: "First in", label: "First in" },
        { id: "last", kind: "last", day: d, head: "Last out", label: "Last out" },
        { id: "reg", kind: "reg", day: d, head: "Regular", label: "Regular" },
        { id: "ot", kind: "ot", day: d, head: "Overtime", label: "Overtime" },
      ];
    }
    // Year: one heatmap column, a cell per day.
    if (state.period === "year") return [{ id: "heat", kind: "heat", days, head: heatHead(days), label: "Tracked hours by day", nosort: true }];
    // Month: the weekly cells (durations, chips, live dot, overtime moon) in compact columns.
    return days.map((d, i) => ({ id: "d" + i, kind: "day", compact: true, day: d, head: `<span class="day-h">${DOW3[d.getDay()]} <span class="day-n">${d.getDate()}</span></span>`, today: key(d) === TODAY_KEY, future: cmpDay(d) > 0, label: fmtDay(d), nosort: true }));
  }
  function cellValue(m, col) {
    if (col.kind === "day") return trackedOf(compute(m, col.day));
    if (col.kind === "week") return col.days.reduce((s, d) => s + compute(m, d).worked, 0);
    const c = compute(m, col.day);
    if (col.kind === "first") return c.first ? c.first.t : null;
    if (col.kind === "last") return c.lastOut ? c.lastOut.t : null;
    if (col.kind === "reg") return schedReg(c);
    if (col.kind === "ot") return otOf(payroll(c));
    return 0;
  }
  const totalFor = (m, days) => days.reduce((s, d) => s + trackedOf(compute(m, d)), 0);

  // ---------- Yearly heatmap ----------
  /* A cell per day: weeks run left to right (Monday-first), weekdays top to bottom; a label column for Mon, Wed, Fri comes first. */
  const heatPos = (d, first) => ({ col: Math.round((weekStart(d) - weekStart(first)) / 604800000) + 2, row: (d.getDay() + 6) % 7 + 1 });
  const heatWeeks = days => heatPos(days[days.length - 1], days[0]).col - 1;
  /* Levels by tracked time against the member's daily schedule: none, under half, under schedule, full schedule or more. */
  const heatLevel = (v, target) => !v ? 0 : v < target / 2 ? 1 : v < target ? 2 : 3;
  function heatHead(days) {
    const months = Array.from({ length: 12 }, (_, i) => mk(days[0].getFullYear(), i, 1));
    return `<span class="heat-head" style="--weeks:${heatWeeks(days)}" aria-hidden="true">${months.map((d, i) => `<span style="grid-column:${heatPos(d, days[0]).col}">${MONTH[i].slice(0, 3)}</span>`).join("")}</span><span class="sr-only">Tracked hours by day</span>`;
  }
  function heatHtml(m, days) {
    let tracked = 0;
    const labels = [["Mon", 1], ["Wed", 3], ["Fri", 5]].map(([t, r]) => `<span class="heat__dow" style="grid-area:${r}/1">${t}</span>`).join("");
    const cells = days.map(d => {
      const c = compute(m, d), { col, row } = heatPos(d, days[0]), v = trackedOf(c);
      if (v) tracked++;
      const off = c.info.timeoff ? TIME_OFF_NAME[c.info.timeoff] : c.info.holiday ? "Public Holiday" : c.info.rest ? "Rest day" : "";
      const ot = c.info.future ? 0 : otOf(payroll(c)); /* any overtime that day turns the cell red */
      const cls = c.info.future ? "is-future" : ot ? "is-ot" : `l${heatLevel(v, c.target)}`;
      const data = c.info.future ? "" : ` data-tip="${fmtDay(d)} · ${v ? hmm(v) : off || "No time"}${ot ? ` (${hmm(ot)} overtime)` : ""}" data-day="${m.id}|${key(d)}"`;
      return `<span class="heat__d ${cls}" style="grid-area:${row}/${col}"${data}></span>`;
    }).join("");
    return `<div class="heat" style="--weeks:${heatWeeks(days)}" role="img" aria-label="${esc(m.name)}, ${days[0].getFullYear()}: time tracked on ${tracked} ${tracked === 1 ? "day" : "days"}">${labels}${cells}</div>`;
  }

  function sortMembers(list, cols, days) {
    const { key: k, dir } = state.sort, f = dir === "asc" ? 1 : -1;
    const memo = new Map();
    const val = m => k === "name" ? m.name : k === "total" ? (memo.has(m) ? memo.get(m) : memo.set(m, totalFor(m, days)).get(m)) : cellValue(m, cols.find(c => c.id === k) || cols[0]);
    return [...list].sort((a, b) => {
      const va = val(a), vb = val(b);
      if (k === "name") return f * va.localeCompare(vb);
      if (va == null && vb == null) return a.name.localeCompare(b.name);
      if (va == null) return 1; if (vb == null) return -1;
      return f * (va - vb) || a.name.localeCompare(b.name);
    });
  }

  function sortHead(id, label, align) {
    const on = state.sort.key === id;
    const dir = on ? state.sort.dir : null;
    return `<button class="sort" data-sort="${id}" ${dir ? `data-dir="${dir}"` : ""} aria-label="Sort by ${esc(label.replace(/<[^>]+>/g, ""))}">${align === "right" ? icon(dir === "asc" ? "chevron-up" : dir === "desc" ? "chevron-down" : "sort") + label : label + icon(dir === "asc" ? "chevron-up" : dir === "desc" ? "chevron-down" : "sort")}</button>`;
  }

  // Shortcut buttons (Today, Current period) slide in and out instead of popping, as in the date picker footer.
  function reveal(wrap, on) {
    if (!on && wrap.contains(document.activeElement)) wrap.closest(".bar__group")?.querySelector(".filter__btn, .round-btn")?.focus();
    wrap.classList.toggle("is-hidden", !on);
    wrap.inert = !on;
  }
  function renderList() {
    const days = periodDays(), cols = columns();
    const all = visibleMembers();
    const sorted = sortMembers(all, cols, days);
    const pages = Math.max(1, Math.ceil(sorted.length / state.size));
    state.page = Math.min(state.page, pages);
    const rows = sorted.slice((state.page - 1) * state.size, state.page * state.size);

    $("#periodLabel").textContent = PERIOD_WORD[state.period];
    $$("#periodMenu [data-period]").forEach(o => o.setAttribute("aria-selected", o.dataset.period === state.period));
    if (rangePicker) rangePicker.value = state.anchor;
    $("#rangeLabel").textContent = rangeLabel(days);
    $("#prevBtn").setAttribute("aria-label", `Previous ${PERIOD_UNIT[state.period]}`);
    $("#nextBtn").setAttribute("aria-label", `Next ${PERIOD_UNIT[state.period]}`);
    reveal($("#todayWrap"), !days.some(d => key(d) === TODAY_KEY));
    $("#todayBtn").textContent = { week: "This week", month: "This month", year: "This year" }[state.period] || "Today";

    // Columns: member 302 → 240 floor, total 140 → 100, days share the rest (≥104).
    /* Month: every day column is a fixed compact width that fits a duration plus the overtime moon, and the table scrolls sideways. Member and Total are sized as in Weekly. */
    const MONTH_DAY = 84; /* narrowest width where the "Rest day" chip fits whole (63px chip + 4px air each side + 6px cell padding); longer chips clip with … */
    $("#gridCols").innerHTML = `<col data-col="member">${cols.map(() => state.period === "month" ? `<col style="width:${MONTH_DAY}px">` : "<col>").join("")}<col data-col="total">`;
    const dayMin = state.period === "day" ? 140 : state.period === "month" ? MONTH_DAY : state.period === "year" ? 680 : 112;
    $("#grid").classList.toggle("grid--month", state.period === "month");
    $("#grid").classList.toggle("grid--year", state.period === "year");
    $("#grid").style.minWidth = `${272 + cols.length * dayMin + 88}px`;
    sizeColumns();

    const ariaSort = id => state.sort.key === id ? (state.sort.dir === "asc" ? "ascending" : "descending") : "none";
    $("#gridHead").innerHTML = `<tr>
      <th scope="col" class="c-member" aria-sort="${ariaSort("name")}">${sortHead("name", `Member (${sorted.length})`)}</th>
      ${cols.map(c => `<th scope="col" class="${c.today ? "is-today" : c.future ? "is-future" : ""}" ${c.nosort ? "" : `aria-sort="${ariaSort(c.id)}"`}>${c.nosort ? c.head : sortHead(c.id, c.head)}</th>`).join("")}
      <th scope="col" class="c-total" aria-sort="${ariaSort("total")}">${sortHead("total", state.period === "day" ? "Tracked" : "Total", "right")}</th></tr>`;

    /* Row click (and the member link) opens the period's first day; a future first day falls back to the default day. */
    const rowDay = key(cmpDay(days[0]) > 0 ? defaultDay(days) : days[0]);
    $("#gridBody").innerHTML = rows.map(m => `<tr${state.period === "year" ? "" /* Yearly: the heatmap cells are the targets, the row itself is not a link */ : ` class="is-link" data-row="#/details/${m.id}/${rowDay}"`}>
      <th scope="row" class="c-member">${JibbleMember.cell(m, { me: m.id === ME_ID, href: state.period === "year" ? "" : `#/details/${m.id}/${rowDay}` })}</th>
      ${cols.map(c => `<td${c.future ? ' class="is-future"' : ""}>${cellHtml(m, c)}</td>`).join("")}
      <td class="c-total">${totalHtml(m, days)}</td></tr>`).join("");

    const empty = $("#gridEmpty");
    empty.hidden = rows.length > 0;
    $("#gridWrap").hidden = rows.length === 0;
    if (!rows.length) empty.innerHTML = `<strong>No members match</strong>${activeFilterCount() || state.search ? "Try another search or clear the filters." : "No members in this view."}`;

    renderPager(sorted.length, pages);
    updateScrollCue();
    if (state.view === "approvals") renderApprovals();
  }
  const defaultDay = days => days.find(d => key(d) === TODAY_KEY) || (cmpDay(days[0]) > 0 ? days[0] : days.filter(d => cmpDay(d) <= 0).pop() || days[0]);

  function tagFor(info) {
    if (info.timeoff) return `<span class="tag tag--${info.timeoff}" title="${TIME_OFF_NAME[info.timeoff]}"><span>${TIME_OFF_NAME[info.timeoff]}</span></span>`;
    if (info.holiday) return `<span class="tag tag--holiday" title="${esc(info.holiday)}"><span>Public Holiday</span></span>`;
    if (info.rest) return `<span class="tag tag--rest"><span>Rest day</span></span>`;
    return "";
  }

  // Live state: a status dot right of the running time (green = ongoing, yellow = on break), shared tooltip via data-tip.
  const liveDot = c => c.status === "in" ? `<span class="live-dot live-dot--in" data-tip="Ongoing" aria-hidden="true"></span>` : c.status === "break" ? `<span class="live-dot live-dot--break" data-tip="On break" aria-hidden="true"></span>` : "";
  function cellHtml(m, col) {
    if (col.kind === "heat") return heatHtml(m, col.days);
    if (col.kind === "week") {
      const v = cellValue(m, col);
      return `<button class="cell" data-goweek="${key(col.days[0])}" aria-label="${esc(m.name)}, ${esc(col.label)}: ${v ? hmm(v) + " tracked" : "no time"}. Open week"><span class="cell__h${v ? "" : " is-empty"}">${v ? hhmm(v) : "–"}</span></button>`;
    }
    const d = col.day, c = compute(m, d), href = `#/details/${m.id}/${key(d)}`;
    if (col.kind !== "day") {
      let body;
      if (col.kind === "first") body = c.first ? clock12(c.first.t) : null;
      else if (col.kind === "last") body = c.status === "in" || c.status === "break" ? null : c.lastOut ? clock12(c.lastOut.t) : null; /* still clocked in: no last out yet; the live dot sits beside Tracked, as in Weekly */
      else if (col.kind === "reg") { const r = schedReg(c); body = r ? hhmm(r) : null; }
      else if (col.kind === "ot") { const o = otOf(payroll(c)); body = o ? hhmm(o) : null; }
      else if (col.kind === "brk") body = c.brk ? hmm(c.brk) : null;
      else body = c.acts.length ? `<span class="acts">${c.acts.map(a => { const A = ACTIVITIES.find(x => x.id === a); return A ? `<span class="dd-chip dd-chip--color" style="--chip:${A.color}">${esc(A.name)}</span>` : ""; }).join("")}</span>` : null;
      const tag = col.kind === "first" ? tagFor(c.info) : "";
      return `<a class="cell" href="${href}" aria-label="${esc(m.name)}, ${esc(col.label)}: ${body ? String(body).replace(/<[^>]+>/g, " ").trim() : col.kind === "last" && c.status ? (c.status === "break" ? "none yet, on break" : c.status === "in" ? "none yet, ongoing" : "none") : "none"}">${tag}${body && body.startsWith("<") ? body : `<span class="cell__h${body ? "" : " is-empty"}">${body || "–"}</span>`}</a>`;
    }
    const tag = tagFor(c.info); /* Monthly too: the chip is clipped with "…" when the compact column is narrower */
    const v = trackedOf(c);
    // Live state is a status dot to the right of the time (green = ongoing, yellow = on break); the link's aria-label names it; data-tip shows the shared tooltip on hover.
    const live = liveDot(c);
    const showH = v > 0 || live || !(c.info.rest || c.info.timeoff || c.info.holiday);
    const ot = otOf(payroll(c));
    const otMark = ot ? `<span class="ot-mark" data-tip="${hmm(ot)} overtime" aria-hidden="true">${icon("hours-overtime-fill", "i")}</span>` : "";
    const hours = showH ? `<span class="cell__h${v ? "" : " is-empty"}${ot ? " is-ot" : ""}">${otMark}${v ? hhmm(v) : "–"}${live}</span>` : "";
    const state_ = [c.info.timeoff && TIME_OFF_NAME[c.info.timeoff], c.info.holiday && `Public Holiday (${c.info.holiday})`, c.info.rest && "Rest day", v ? `${hmm(v)} tracked` : "no time tracked", ot && `${hmm(ot)} overtime`, c.status === "in" && "ongoing", c.status === "break" && "on break"].filter(Boolean).join(", ");
    const add = c.info.future ? "" : `<button class="cell__add" data-add="${m.id}|${key(d)}" aria-label="Add time for ${esc(m.name)} on ${fmtDay(d)}" title="Add time">${icon("plus")}</button>`;
    // Future days are not interactive: no link, no hover, no add button.
    if (c.info.future) return `<div class="cell cell--future">${tag}${hours}</div>`;
    return `<a class="cell" href="${href}" aria-label="${esc(m.name)}, ${fmtDay(d)}: ${esc(state_)}">${tag}${hours}</a>${add}`;
  }
  function totalHtml(m, days) {
    const t = totalFor(m, days), live = state.period === "day" ? liveDot(compute(m, days[0])) : "";
    return `<span class="t${t ? "" : " is-empty"}">${t ? hhmm(t) : "–"}${live}</span>`;
  }

  function renderPager(n, pages) {
    $("#pager").hidden = n === 0;
    $("#pages").hidden = pages <= 1;
    const p = state.page;
    const nums = [];
    if (pages <= 7) for (let i = 1; i <= pages; i++) nums.push(i);
    else { nums.push(1); if (p > 3) nums.push("…"); for (let i = Math.max(2, p - 1); i <= Math.min(pages - 1, p + 1); i++) nums.push(i); if (p < pages - 2) nums.push("…"); nums.push(pages); }
    $("#pages").innerHTML = `<button class="pg" data-page="${p - 1}" ${p === 1 ? "disabled" : ""} aria-label="Previous page">${icon("arrow-left")}</button>
      ${nums.map(x => x === "…" ? `<span class="pg pg--gap" aria-hidden="true">…</span>` : `<button class="pg" data-page="${x}" ${x === p ? 'aria-current="page"' : ""} aria-label="Page ${x}">${x}</button>`).join("")}
      <button class="pg" data-page="${p + 1}" ${p === pages ? "disabled" : ""} aria-label="Next page">${icon("arrow-right")}</button>`;
    $("#sizeLabel").textContent = state.size;
    $$("#sizeMenu [data-size]").forEach(o => o.setAttribute("aria-selected", +o.dataset.size === state.size));
  }

  // Member 302 → 240 floor and Total 140 → 100 floor, in step with the content width (brief §4.1).
  function sizeColumns() {
    const w = $("#gridWrap").clientWidth || $("#content").clientWidth;
    const mc = $('#gridCols [data-col="member"]'), tc = $('#gridCols [data-col="total"]');
    if (!mc) return;
    mc.style.width = Math.round(Math.min(340, Math.max(272, w * 0.28))) + "px";
    tc.style.width = Math.round(Math.min(104, Math.max(88, w * 0.09))) + "px";
  }
  function updateScrollCue() {
    const w = $("#gridWrap");
    w.classList.toggle("is-scroll-l", w.scrollLeft > 1);
    w.classList.toggle("is-scroll-r", w.scrollLeft + w.clientWidth < w.scrollWidth - 1);
  }

  // ---------- Detail ----------
  const viewerShift = m => state.tzMode === "yours" ? (VIEWER_TZ.off - TZ[m.tz].off) * 60 : 0;
  function renderDetail() {
    const m = byId(state.detail.mid), day = parseKey(state.detail.day), ws = weekStart(day);
    const week = [0, 1, 2, 3, 4, 5, 6].map(i => addDays(ws, i));
    const c = compute(m, day);

    $("#dRangeLabel").textContent = `${fmtD(week[0])} – ${fmtD(week[6])}`;
    { const atNow = weekStart(addDays(ws, 7)) > weekStart(TODAY); $("#dNext").disabled = atNow; $("#dNext").style.visibility = atNow ? "hidden" : ""; }
    $("#addTimeBtn").disabled = false;

    // Detail tabs
    $$("#detailTabs [data-tab]").forEach(t => { const on = t.dataset.tab === state.detail.tab; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; });
    $("#panelEntries").hidden = state.detail.tab !== "entries";
    $("#panelPayroll").hidden = state.detail.tab !== "payroll";
    $("#panelShots").hidden = state.detail.tab !== "screenshots";
    /* The day strip serves Time entries and Screenshots; Payroll is a week view. */
    $("#days").hidden = state.detail.tab === "payroll";

    // Day strip
    $("#days").innerHTML = week.map(d => {
      const cc = compute(m, d), k = key(d), on = k === state.detail.day;
      const sub = cc.info.timeoff ? `<span class="tag">${TIME_OFF_NAME[cc.info.timeoff]}</span>` : cc.info.holiday && !cc.worked ? `<span class="tag">Public Holiday</span>` : cc.info.rest && !cc.worked ? `<span class="tag">Rest day</span>` : `<span class="day__total">${cc.info.future ? "–" : hhmm(cc.worked)}</span>`;
      return `<button role="tab" class="day${k === TODAY_KEY ? " is-today" : ""}${cc.info.future ? " is-future" : ""}" data-day="${k}" aria-selected="${on}" tabindex="${on ? 0 : -1}" aria-controls="${state.detail.tab === "screenshots" ? "panelShots" : "dayPanel"}" aria-label="${fmtDay(d)}${k === TODAY_KEY ? ", today" : ""}: ${cc.info.future ? "upcoming" : hmm(cc.worked) + " tracked"}${cc.info.rest ? ", rest day" : ""}"><span class="day__name">${DOW3[d.getDay()]} ${d.getDate()}</span>${sub}</button>`;
    }).join("");

    renderEntries(m, c, day);
    renderPayrollTab(m, week);
    renderShots(m, day);
    renderSide(m, week);
  }


  const PLAT = { mobile: ["phone", "Mobile app"], web: ["browser", "Web app"], desktop: ["kiosk", "Desktop app"], kiosk: ["kiosk", "Kiosk"], browser: ["globe", "Browser extension"] };
  // One table per day: Time · Type (with source flags) · Activity · Project · Note · Duration, edit/delete revealed on hover.
  function renderEntries(m, c, day) {
    const list = $("#entries");
    const rows = [...c.all].filter(e => e.type !== "hours").sort((a, b) => a.t - b.t || a.id - b.id);
    const hours = c.all.filter(e => e.type === "hours");
    // Day totals above the table: the shared summary card (shared/components.css .stat-card), as on Overtime bank.
    // Tracked = worked + breaks; auto deductions are not modelled (always 0).
    const big = min => { const t = Math.round(min); return `${Math.floor(t / 60)}h<span class="stat-card__unit">${t % 60}m</span>`; };
    const tot = (label, v) => `<div class="stat-card"><span class="stat-card__label">${label}</span><span class="stat-card__value">${big(v)}</span></div>`;
    $("#dayTotals").innerHTML = tot("Tracked hours", trackedOf(c)) + tot("Worked hours", c.worked) + tot(`Breaks<span class="unpaid">(unpaid)</span>`, c.brk) + tot("Auto deductions", 0);
    if (!rows.length && !hours.length) {
      const why = c.info.future ? "This day hasn't happened yet." : c.info.timeoff ? `${TIME_OFF_NAME[c.info.timeoff]} on this day.` : c.info.rest ? "Rest day. There are no time entries on this day." : "There are no time entries on this day.";
      list.innerHTML = `<div class="day-empty">${icon("clock")}<strong>Tick tock goes the clock</strong>${why}</div>`;
      return;
    }
    const shift = viewerShift(m);
    const none = `<span class="is-empty">–</span>`;
    // Flat layout (default): a borderless list, activity and project chips with the note under them in one column.
    list.innerHTML = `<table class="elist elist--list"><caption class="sr-only">Time entries, ${fmtDay(day)}</caption>
      <colgroup><col class="col-entry"><col class="col-type"><col class="col-flags"><col><col class="col-dur"><col class="col-ops"></colgroup>
      <thead class="sr-only"><tr><th scope="col">Time entry</th><th scope="col">Type</th><th scope="col">Details</th><th scope="col">Activity, project and note</th><th scope="col">Duration</th><th scope="col">Actions</th></tr></thead>
      <tbody>${rows.concat(hours).map((e, rowIdx) => {
      const A = e.act && ACTIVITIES.find(a => a.id === e.act), Pj = e.proj && PROJECTS.find(p => p.id === e.proj);
      const d = c.durs.get(e.id);
      const dur = d ? `<span class="entry__dur${d.live ? " is-live" : ""}">${hmm(d.len)}</span>` : none;
      const typeChip = e.type === "in" ? `<span class="type type--in">${icon("login")}Clock in</span>` : e.type === "break" ? `<span class="type type--break">${icon("coffee")}Break</span>` : e.type === "out" ? `<span class="type type--out">${icon("logout")}Clock out</span>` : `<span class="type type--hours">${icon("clock")}Hour entry</span>`;
      const [pi, pl] = PLAT[e.plat] || PLAT.web;
      const flags = [
        `<span role="img" aria-label="${pl}" data-tip="${pl}">${icon(pi)}</span>`,
        e.flags.offline ? `<span role="img" aria-label="Clocked offline" data-tip="Clocked offline">${icon("wifi-off")}</span>` : "",
        e.flags.loc ? `<span role="img" aria-label="Location recorded" data-tip="Location recorded">${icon("pin")}</span>` : "",
        e.flags.face ? `<span role="img" aria-label="Face recognition" data-tip="Face recognition">${icon("face")}</span>` : "",
        e.manual ? `<span role="img" aria-label="Manual entry" data-tip="Manual entry">${icon("hand")}</span>` : "",
      ].join("");
            /* Clock photo: a distinct selfie per punch when the entry was face-verified (members without generated selfies get a re-framed
         profile photo instead), otherwise an empty person placeholder (as in the concept). */
      const photo = e.flags.face
        ? (shot => shot
            ? `<span class="avatar avatar--48 elist__photo" aria-hidden="true">${shot}</span>`
            : `<span class="avatar avatar--48 elist__photo elist__photo--v${rowIdx % 4}" aria-hidden="true">${window.JibbleAvatars.img(m.name, 48)}</span>`)(window.JibbleAvatars.selfie(m.name, rowIdx, 48))
        : `<span class="elist__photo elist__photo--none" aria-hidden="true">${icon("person")}</span>`;
      const timeTxt = e.type === "hours" ? none : clock12(e.t + shift);
      const label = `${e.type === "hours" ? "Hour entry " + hmm(e.dur) : `${{ in: "Clock in", break: "Break", out: "Clock out" }[e.type]} at ${clock12(e.t + shift)}`}`;
      const act = A ? `<span class="dd-chip dd-chip--color" style="--chip:${A.color}" title="${esc(A.name)}">${esc(A.name)}</span>` : none;
      const proj = Pj ? `<span class="dd-chip dd-chip--grey" title="${esc(Pj.name)}${e.task ? ` · ${esc(e.task)}` : ""}">${esc(Pj.name)}${e.task ? ` · ${esc(e.task)}` : ""}</span>` : none;
      const note = e.note ? `<p class="entry__note" data-tip="${esc(e.note)}" data-tip-overflow>${esc(e.note)}</p>` : none;
      return `<tr class="${e.deleted ? "is-deleted" : ""}" data-id="${e.id}">
        <td><span class="elist__entry">${photo}<span class="c-time">${timeTxt}</span></span></td>
        <td>${typeChip}</td>
        <td><span class="flags">${flags}</span></td>
        <td>${A || Pj || e.note ? `<div class="elist__meta">${A || Pj ? `<div class="elist__chips">${A ? act : ""}${Pj ? proj : ""}</div>` : ""}${e.note ? note : ""}</div>` : ""}</td>
        <td class="c-dur">${dur}</td>
        <td class="c-ops">${e.deleted ? `<span class="tag tag--deleted">Deleted</span>` : `<span class="row-acts"><button class="round-btn round-btn--36" data-edit="${e.id}" aria-label="Edit ${esc(label)}" title="Edit">${icon("pencil")}</button><button class="round-btn round-btn--36" data-del="${e.id}" aria-label="Delete ${esc(label)}" title="Delete">${icon("trash")}</button></span>`}</td>
      </tr>`;
    }).join("")}</tbody></table>`;
  }

  // Payroll hours: the default table (card, 48px header, --border rows). Regular hours first, then paid breaks, overtime kinds and time off,
  // Payroll hours as the bold total row, one column per day. Overtime rows carry an info tooltip with the rule and its rate (sample rule set).
  const PAYROLL_ROWS = [
    ["Regular hours", p => p.regular],
    ["Paid breaks", p => p.pbrk],
    ["Daily", p => p.dot, false, "After 8:00 worked in a day.", OT_RATES.dot],
    ["Daily double", p => p.ddot, false, "After 12:00 worked in a day.", OT_RATES.ddot],
    ["Rest day", p => p.rest, false, "Any time worked on a rest day.", OT_RATES.rest],
    ["Public holiday", p => p.hol, false, "Any time worked on a public holiday.", OT_RATES.hol],
    ["Time off", p => p.off],
    ["Payroll hours", p => p.total, true],
  ];
  function renderPayrollTab(m, week) {
    const pays = week.map(d => payroll(compute(m, d))), infos = week.map(d => dayInfo(m, d));
    const v = x => x ? hmm(x) : `<span class="is-empty">-</span>`;
    const head = `<thead><tr><th scope="col">Breakdown</th>${week.map((d, j) => `<th scope="col" class="c-day${key(d) === TODAY_KEY ? " is-today" : ""}${infos[j].future ? " is-future" : ""}"><span class="day-h">${DOW3[d.getDay()]} <span class="day-n">${d.getDate()}</span></span>${infos[j].rest ? `<span class="sr-only">, rest day</span>` : ""}</th>`).join("")}</tr></thead>`;
    const body = `<tbody>${PAYROLL_ROWS.map(([label, f, lead, rule, rate]) => {
      const vals = pays.map(f);
      const tipBtn = rule ? `<span class="ptable__tip" tabindex="0" role="img" aria-label="${rule}" data-tip="${rule}">${icon("info")}</span>` : "";
      return `<tr${lead ? ` class="is-lead"` : ""}><th scope="row"><span class="ptable__label">${label}${rate ? `<span class="ptable__rate">(×${rate.toFixed(1)})</span>` : ""}${tipBtn}</span></th>${vals.map(x => `<td class="c-day">${v(x)}</td>`).join("")}</tr>`;
    }).join("")}</tbody>`;
    $("#panelPayroll").innerHTML = `<div class="entries"><table class="ptable"><caption class="sr-only">Payroll hours, ${fmtD(week[0])} – ${fmtD(week[6])}</caption>${head}${body}</table></div>`;
  }
  /* Screenshots (Figma 6609:107118): one row per tracked hour, six 10-minute slots. A slot shows the screenshot taken in it,
     "On break" when the member was on break, or an empty dashed frame when nothing was tracked. Images are sample captures. */
  const SHOT_IMGS = ["shot-mail", "shot-call", "shot-board", "shot-desktop", "shot-board-2"].map(n => `assets/${n}.jpg`);
  const SHOT_DELETED = new Set();
  const shotKey = (mid, dk, t) => `${mid}|${dk}|${t}`;
  function shotsFor(m, day) {
    const c = compute(m, day), segs = c.segs.filter(s => s.to > s.from);
    if (!segs.some(s => s.type === "in")) return null;
    const from = Math.floor(Math.min(...segs.map(s => s.from)) / 60) * 60, to = Math.ceil(Math.max(...segs.map(s => s.to)) / 60) * 60;
    const r = rng(31337 + m.idx * 7919 + dayNum(day) * 104729), dk = key(day), hours = [];
    for (let h = from; h < to; h += 60) {
      const slots = [];
      for (let a = h; a < h + 60; a += 10) {
        const b = a + 10, hit = type => segs.filter(s => s.type === type && s.from < b && s.to > a);
        const work = hit("in");
        if (work.length) {
          const lo = Math.max(a, work[0].from), hi = Math.min(b, work[work.length - 1].to);
          const t = Math.min(hi - 1, lo + Math.floor(r() * Math.max(1, hi - lo))), img = SHOT_IMGS[Math.floor(r() * SHOT_IMGS.length)];
          const k = shotKey(m.id, dk, t);
          slots.push(SHOT_DELETED.has(k) ? { kind: "deleted" } : { kind: "shot", t, img, k });
        } else slots.push({ kind: hit("break").length ? "break" : "empty" });
      }
      hours.push({ h, slots });
    }
    return hours;
  }
  function renderShots(m, day) {
    const hours = shotsFor(m, day), shift = viewerShift(m);
    if (!hours) {
      const c = compute(m, day);
      const why = c.info.future ? "This day hasn't happened yet." : "You can use the desktop app for time tracking and screenshot recording.";
      $("#panelShots").innerHTML = `<div class="day-empty">${icon("image")}<strong>No screenshots here</strong>${why}</div>`;
      return;
    }
    shotList = hours.flatMap(h => h.slots).filter(s => s.kind === "shot").map(s => ({ ...s, at: clockShort(s.t + shift) }));
    const slot = s => {
      if (s.kind === "shot") {
        const at = clockShort(s.t + shift);
        return `<li class="shot"><button type="button" class="shot__open" data-shot-open="${s.k}" aria-label="Open screenshot taken at ${at}"><img class="shot__img" src="${s.img}" alt="" loading="lazy" decoding="async"></button><span class="shot__time">${at}</span><button type="button" class="round-btn round-btn--outlined shot__del" data-shot-del="${s.k}" aria-label="Delete screenshot taken at ${at}" title="Delete">${icon("trash", "i i-16")}</button></li>`;
      }
      if (s.kind === "break") return `<li class="shot shot--note"><img src="assets/icon-start-break.svg" alt="" width="32" height="32"><span>On break</span></li>`;
      if (s.kind === "deleted") return `<li class="shot shot--note shot--deleted"><img src="assets/icon-no-image.svg" alt="" width="32" height="32"><span>Screenshot deleted</span></li>`;
      return `<li class="shot shot--empty" aria-hidden="true"></li>`;
    };
    $("#panelShots").innerHTML = `<ol class="shots" aria-label="Screenshots, ${fmtDay(day)}">${hours.map(({ h, slots }) =>
      `<li class="shots__hour"><h3 class="shots__time">${clockShort(h + shift)} – ${clockShort(h + 60 + shift)}</h3><ul class="shots__row">${slots.map(slot).join("")}</ul></li>`).join("")}</ol>`;
  }
  /* Full-screen viewer: a click on a capture opens it over the page; arrows step through the day's screenshots. */
  let shotList = [], viewerIdx = -1, viewerReturn = null;
  function showShot(i) {
    viewerIdx = (i + shotList.length) % shotList.length;
    const s = shotList[viewerIdx];
    let img = $("#shotViewerImg"); /* created on first open, so the markup never holds an image without a source */
    if (!img) { img = document.createElement("img"); img.className = "viewer__img"; img.id = "shotViewerImg"; $("#shotViewerTitle").before(img); }
    img.src = s.img.replace("assets/", "assets/full/");
    img.alt = `Screenshot taken at ${s.at}`;
    const m = byId(state.detail.mid), tz = gmt(state.tzMode === "yours" ? VIEWER_TZ.off : TZ[m.tz].off);
    $("#shotViewerTitle").textContent = `${m.name} at ${fmtDay(parseKey(state.detail.day))}, ${s.at} ${tz}`; /* as Hubstaff: who, when, zone */
    $("#shotViewerCount").textContent = `${viewerIdx + 1} / ${shotList.length}`;
    $$("#shotViewer .viewer__nav").forEach(b => { b.hidden = shotList.length < 2; });
  }
  function openViewer(k, from) {
    const i = shotList.findIndex(s => s.k === k); if (i < 0) return;
    viewerReturn = from; showShot(i);
    const v = $("#shotViewer"); v.classList.remove("is-closing"); v.hidden = false;
    document.querySelector(".app").inert = true;
    $("#shotViewerClose").focus();
  }
  function closeViewer() {
    const v = $("#shotViewer"); if (v.hidden) return;
    document.querySelector(".app").inert = false;
    const k = shotList[viewerIdx]?.k; viewerIdx = -1;
    v.classList.add("is-closing");
    const done = () => { if (v.classList.contains("is-closing")) { v.classList.remove("is-closing"); v.hidden = true; } };
    v.addEventListener("animationend", done, { once: true }); setTimeout(done, 300);
    ($(`[data-shot-open="${k}"]`) || viewerReturn || $("#panelShots")).focus(); /* back to the capture last shown */
  }
  let shotPending = null;
  function askDeleteShot(btn) {
    const m = byId(state.detail.mid), [, dk, t] = btn.dataset.shotDel.split("|");
    const tz = gmt(state.tzMode === "yours" ? VIEWER_TZ.off : TZ[m.tz].off);
    shotPending = btn.dataset.shotDel;
    $("#shotDialogTitle").textContent = `Delete the screenshot taken on ${fmtDay(parseKey(dk))} at ${clockShort(+t + viewerShift(m))} (${tz})?`;
    showDrawer($("#shotDialog"), btn);
    $("#shotDialog .drawer__foot [data-close]").focus(); /* destructive confirm: start on Cancel */
  }
  function deleteShot() {
    const k = shotPending; if (!k) return;
    shotPending = null; SHOT_DELETED.add(k);
    drawerReturn = $("#panelShots");
    closeDrawer(); renderShots(byId(state.detail.mid), parseKey(state.detail.day));
    toast("Screenshot deleted.", "Undo", () => { SHOT_DELETED.delete(k); renderShots(byId(state.detail.mid), parseKey(state.detail.day)); ($(`[data-shot-del="${k}"]`) || $("#panelShots")).focus(); });
  }

  function memberStatus(m) {
    const c = compute(m, TODAY);
    if (c.status === "in") return { s: "in", text: `Clocked in at ${clockShort(c.live.filter(e => e.type === "in").pop().t)}` };
    if (c.status === "break") return { s: "break", text: "" }; /* no "On break" text in Timesheets (user decision); the avatar dot still shows the state */
    if (c.lastOut) return { s: "out", text: `Last out ${ago(nowMin() - c.lastOut.t)}` };
    for (let i = 1; i < 14; i++) { const cc = compute(m, addDays(TODAY, -i)); if (cc.lastOut) return { s: "out", text: `Last out ${i === 1 ? "yesterday" : `${i} days ago`}` }; }
    return { s: "out", text: "No recent time" };
  }
  function renderSide(m, week) {
    const off = TZ[m.tz].off;
    const st = memberStatus(m);
    $("#whoBtn").innerHTML = `<span class="who__av" data-status="${st.s}">${avatar(m, 40)}</span><span class="who__text"><span class="who__name">${esc(m.name)}</span>${st.text ? `<span class="who__meta">${esc(st.text)}</span>` : ""}</span><svg class="i i-16 who__chev" aria-hidden="true"><use href="#i-chevron-down"/></svg>`;
    $("#whoBtn").setAttribute("aria-label", `Member: ${m.name}.${st.text ? ` ${st.text}.` : ""} Change member`);

    const comps = week.map(d => compute(m, d));
    const w = comps.reduce((s, c) => s + c.worked, 0), b = comps.reduce((s, c) => s + c.brk, 0);
    const pays = comps.map(payroll), sum = k => pays.reduce((s, p) => s + p[k], 0);
    const v = x => x ? hmm(x) : "-";
    const sched = SCHEDULES.find(s => s.id === m.sched);
    $("#info").innerHTML = `
      <div class="info__group">
        <h2 class="info__title">Timesheet info</h2>
        <span class="info__label">Timesheet timezone</span><span class="info__value">${esc(TZ[m.tz].label)}</span>
        <span class="info__label">Split time</span><span class="info__value">12:00 am</span>
        <span class="info__label">Work schedule</span><span class="info__value">${esc(sched.name)}</span>
      </div>
      <div class="info__group">
        <h2 class="info__title">Weekly summary</h2>
        <dl>
          <dt class="is-head">Tracked hours</dt><dd class="is-head">${v(w + b)}</dd>
          <dt>Worked hours</dt><dd>${v(w)}</dd>
          <dt>Breaks<span class="unpaid">(unpaid)</span></dt><dd>${v(b)}</dd>
          <dt>Auto deductions</dt><dd>-</dd>
          <dt class="is-head">Payroll hours</dt><dd class="is-head">${v(sum("total"))}</dd>
          <dt>Regular hours</dt><dd>${v(sum("regular"))}</dd>
          <dt>Daily OT</dt><dd>${v(sum("dot"))}</dd>
          <dt>Daily double OT</dt><dd>${v(sum("ddot"))}</dd>
          <dt>Rest day OT</dt><dd>${v(sum("rest"))}</dd>
          <dt>Public holiday OT</dt><dd>${v(sum("hol"))}</dd>
          <dt>Time off</dt><dd>${v(sum("off"))}</dd>
        </dl>
      </div>`;
  }
  function renderWhoList() {
    const q = $("#whoSearch").value.trim().toLowerCase();
    const list = MEMBERS.filter(m => inScope(m) && m.name.toLowerCase().includes(q));
    $("#whoList").innerHTML = list.length ? list.map(m => `<button class="who-opt" role="option" data-mid="${m.id}" aria-selected="${m.id === state.detail.mid}">${avatar(m, 32)}<span>${esc(m.name)}</span></button>`).join("") : `<p class="menu__title">No members match</p>`;
  }

  // ---------- Drawers ----------
  // Slide the panel out like the clock-in panel, then hide it (instant when motion is reduced).
  function animateOut(el, scrim) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.hidden = true; scrim.hidden = true; return; }
    el.classList.add("is-closing"); scrim.classList.add("is-closing");
    const done = () => { if (!el.classList.contains("is-closing")) return; el.classList.remove("is-closing"); scrim.classList.remove("is-closing"); el.hidden = true; if (!document.querySelector(".drawer:not([hidden]):not(.is-closing)")) scrim.hidden = true; };
    el.addEventListener("animationend", e => { if (e.target === el) done(); });
    setTimeout(done, 300); // fallback if animationend never fires
  }
  let openDrawer = null, drawerReturn = null;
  function showDrawer(el, from) {
    closeMenus(false);
    drawerReturn = from || document.activeElement;
    el.classList.remove("is-closing"); $("#scrim").classList.remove("is-closing");
    $("#scrim").hidden = false; el.hidden = false; openDrawer = el;
    document.querySelector(".app").inert = true;
    (el.querySelector("[aria-selected=true], [aria-checked=true], input:not([type=hidden]):not([disabled]), select, button:not([data-close])") || el).focus();
  }
  function closeDrawer() {
    if (!openDrawer) return;
    animateOut(openDrawer, $("#scrim")); openDrawer = null;
    document.querySelector(".app").inert = false;
    if (drawerReturn && document.contains(drawerReturn)) drawerReturn.focus();
  }
  $("#scrim").addEventListener("click", closeDrawer);
  $$("[data-close]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); closeDrawer(); }));
  // Keep focus inside the open drawer.
  document.addEventListener("keydown", e => {
    if (e.key !== "Tab" || !openDrawer) return;
    const f = [...openDrawer.querySelectorAll("button, input, select, textarea, [tabindex='0']")].filter(x => !x.disabled && x.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });

  // Add / edit time entry
  let editing = null;  // { mid, day, id|null }
  const entryForm = $("#entryForm");
  function fillSelect(sel, opts, value, placeholder) {
    sel.innerHTML = `<option value="">${placeholder}</option>` + opts.map(o => `<option value="${esc(o.id)}"${o.color ? ` data-color="${esc(o.color)}"` : ""} ${o.id === value ? "selected" : ""}>${esc(o.name)}</option>`).join("");
    sel._sync?.();
  }
  $$("#entryForm select[data-combo]").forEach(enhanceDropdownSelect);
  enhanceDateInput(entryForm.date, "Date");
  function setKind(kind) {
    $$("#kindSeg .tabs__tab").forEach(b => { const on = b.dataset.kind === kind; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
    $("#typeSeg").hidden = kind === "hours";
    $("#timeField").hidden = kind === "hours";
    $("#durField").hidden = kind !== "hours";
    syncTypeFields();
  }
  function setType(type) {
    $$("#typeSeg .tabs__tab").forEach(b => { const on = b.dataset.type === type; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
    syncTypeFields();
  }
  const curKind = () => $("#kindSeg [aria-selected=true]").dataset.kind;
  const curType = () => curKind() === "hours" ? "hours" : $("#typeSeg [aria-selected=true]").dataset.type;
  function syncTypeFields() {
    const t = curType();
    $$("#entryForm [data-for]").forEach(f => { f.hidden = !f.dataset.for.split(" ").includes(t); });
  }
  function openEntry(mid, dayK, id, from) {
    const m = byId(mid), list = entriesFor(m, parseKey(dayK)), e = id ? list.find(x => x.id === id) : null;
    editing = { mid, day: dayK, id: e ? e.id : null };
    $("#entryTitle").textContent = e ? "Edit time entry" : "Add manual time entry";
    $("#kindSeg").hidden = !!e;
    $("#entryDelete").hidden = !e;
    const st = memberStatus(m);
    const tz = gmt(TZ[m.tz].off);
    const whoMeta = e ? `Clocked ${e.type === "out" ? "out" : "in"} · ${esc(PLATFORM_NAME[e.plat] || "Web")}${e.manual ? " · Manual entry" : ""}` : esc(st.text);
    $("#entryWho").innerHTML = `<span class="who__av" data-status="${st.s}">${avatar(m, 72)}</span><span class="clock-member__text"><strong class="clock-member__name">${esc(m.name)}</strong>${whoMeta ? `<span class="clock-member__meta">${whoMeta}</span>` : ""}<span class="clock-member__chips"><span class="clock-member__chip" title="Clocking from">${tz}</span><span class="clock-member__chip" title="Split time">12:00</span></span></span>`;
    $("#entryTz").textContent = gmt(TZ[m.tz].off);
    entryForm.reset();
    entryForm.date.max = TODAY_KEY;
    entryForm.date.value = dayK;
    entryForm.date.disabled = !!e;
    fillSelect(entryForm.loc, LOCATIONS, e ? e.loc : m.loc, "Select a location");
    fillSelect(entryForm.act, ACTIVITIES, e ? e.act : "", "Select an activity");
    fillSelect(entryForm.proj, PROJECTS, e ? e.proj : "", "Select a project");
    if (e && e.type === "hours") { setKind("hours"); entryForm.dur.value = hmm(e.dur); }
    else {
      setKind("time"); setType(e ? e.type : "in");
      const t = e ? e.t : (dayK === TODAY_KEY ? Math.floor(nowMin()) : 9 * 60);
      entryForm.time.value = `${pad(Math.floor(t / 60))}:${pad(t % 60)}`;
    }
    entryForm.note.value = e ? e.note : "";
    $("#entryError").hidden = true;
    $$("#entryForm [aria-invalid]").forEach(x => x.removeAttribute("aria-invalid"));
    showDrawer($("#entryDrawer"), from);
  }
  roving($("#kindSeg"), ".tabs__tab", b => setKind(b.dataset.kind));
  roving($("#typeSeg"), ".tabs__tab", b => setType(b.dataset.type));
  entryForm.addEventListener("submit", e => {
    e.preventDefault();
    const err = msg => { const p = $("#entryError"); p.textContent = msg; p.hidden = false; };
    $$("#entryForm [aria-invalid]").forEach(x => x.removeAttribute("aria-invalid"));
    const m = byId(editing.mid), dayK = entryForm.date.value || editing.day;
    if (!dayK) { entryForm.date.setAttribute("aria-invalid", "true"); return err("Choose a date."); }
    if (dayK > TODAY_KEY) { entryForm.date.setAttribute("aria-invalid", "true"); return err("Time can't be added to a future date."); }
    const day = parseKey(dayK), list = entriesFor(m, day), type = curType();
    const base = { act: entryForm.act.value || null, proj: entryForm.proj.value || null, note: entryForm.note.value.trim(), loc: entryForm.loc.value };
    let label;
    if (type === "hours") {
      const mm = /^(\d{1,2}):([0-5]\d)$/.exec(entryForm.dur.value.trim());
      const dur = mm ? +mm[1] * 60 + +mm[2] : 0;
      if (!dur || dur > 1440) { entryForm.dur.setAttribute("aria-invalid", "true"); return err("Enter a duration as h:mm, for example 2:30."); }
      if (editing.id) Object.assign(list.find(x => x.id === editing.id), base, { dur });
      else list.push(Object.assign(ev("hours", null, null, null, "", "web"), base, { dur, manual: true }));
      label = `Hour entry of ${hmm(dur)}`;
    } else {
      if (!entryForm.time.value) { entryForm.time.setAttribute("aria-invalid", "true"); return err("Enter a time."); }
      const [hh, mi] = entryForm.time.value.split(":").map(Number), t = hh * 60 + mi;
      if (dayK === TODAY_KEY && t > nowMin()) { entryForm.time.setAttribute("aria-invalid", "true"); return err("That time hasn't happened yet."); }
      const others = list.filter(x => !x.deleted && x.type !== "hours" && x.id !== editing.id).sort((a, b) => a.t - b.t);
      if (others.some(x => x.t === t)) { entryForm.time.setAttribute("aria-invalid", "true"); return err(`There's already an entry at ${clockShort(t)}. Pick another time.`); }
      const prev = [...others].reverse().find(x => x.t < t);
      const next = others.find(x => x.t > t);
      if (type === "in" && (prev?.type === "in" || next?.type === "in")) { entryForm.time.setAttribute("aria-invalid", "true"); return err("A clock in must be followed by a break or a clock out, not another clock in. Pick another time or entry type."); }
      if (type !== "in" && (!prev || prev.type === "out")) { entryForm.time.setAttribute("aria-invalid", "true"); return err(`A ${type === "break" ? "break" : "clock out"} needs a clock in before it. Add the clock in first.`); }
      const name = { in: "Clock in", break: "Break", out: "Clock out" }[type];
      if (editing.id) {
        const x = list.find(y => y.id === editing.id), before = clockShort(x.t);
        Object.assign(x, base, { t, type: type === "in" ? "in" : type, manual: true });
        if (type !== "in") { x.act = null; x.proj = null; x.task = ""; }
        label = before !== clockShort(t) ? `${name} from ${before} to ${clockShort(t)}` : `${name} at ${clockShort(t)}`;
      } else {
        const x = Object.assign(ev(type, t, null, null, "", "web"), base, { manual: true });
        if (type !== "in") { x.act = null; x.proj = null; x.task = ""; }
        list.push(x);
        label = `${name} at ${clockShort(t)}`;
      }
    }
    HISTORY.push({ mid: m.id, day: dayK, ts: `${fmtD(TODAY)}, ${clockShort(nowMin())}`, change: `${editing.id ? "Changed" : "Added"} ${label}`, reason: base.note || "-", by: ME.name });
    const wasEdit = !!editing.id;
    closeDrawer();
    if (state.view === "detail") { state.detail.mid = m.id; state.detail.day = dayK; }
    rerender();
    toast(wasEdit ? "Time entry updated." : `Time added for ${m.name}.`);
  });

  // Delete asks for a reason first; the reason is kept with the change.
  let deletingId = null;
  const deleteForm = $("#deleteForm"), deleteReason = deleteForm.elements.reason;
  function askDelete(id, from) {
    deletingId = id; deleteForm.reset(); $("#deleteError").hidden = true; deleteReason.removeAttribute("aria-invalid");
    showDrawer($("#deleteDialog"), from);
    deleteReason.focus();
  }
  deleteReason.addEventListener("input", () => { if (deleteReason.value.trim()) { $("#deleteError").hidden = true; deleteReason.removeAttribute("aria-invalid"); } });
  deleteForm.addEventListener("submit", ev => {
    ev.preventDefault();
    const reason = deleteReason.value.trim();
    if (!reason) { $("#deleteError").hidden = false; deleteReason.setAttribute("aria-invalid", "true"); deleteReason.focus(); return; }
    closeDrawer(); deleteEntry(deletingId, reason);
  });
  function deleteEntry(id, reason) {
    const m = byId(state.detail.mid), day = parseKey(state.detail.day), e = entriesFor(m, day).find(x => x.id === id);
    if (!e) return;
    e.deleted = true;
    const label = e.type === "hours" ? `Hour entry of ${hmm(e.dur)}` : `${{ in: "Clock in", break: "Break", out: "Clock out" }[e.type]} at ${clockShort(e.t)}`;
    const h = { mid: m.id, day: key(day), ts: `${fmtD(TODAY)}, ${clockShort(nowMin())}`, change: `Deleted ${label}`, reason: reason || "-", by: ME.name };
    HISTORY.push(h);
    rerender();
    toast(`${label} deleted.`, "Undo", () => { e.deleted = false; HISTORY.splice(HISTORY.indexOf(h), 1); rerender(); ($(`#entries [data-edit="${e.id}"]`) || $("#entries")).focus(); });
    $("#entries").focus();
  }

  // ---------- Toast & tooltip ----------
  let toastTimer;
  function toast(msg, action, fn) {
    const t = $("#toast");
    t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button">${esc(action)}</button>` : ""}`;
    t.hidden = false;
    if (action) t.querySelector("button").onclick = () => { fn(); t.hidden = true; };
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, action ? 6000 : 3200);
  }
  const tip = $("#tooltip");
  function showTip(target) {
    const text = target.dataset.tip;
    if (!text) return;
    if (target.hasAttribute("data-tip-overflow") && target.scrollWidth <= target.clientWidth) return;
    tip.textContent = text; tip.hidden = false;
    tip.style.left = "0px"; tip.style.top = "0px"; // measure at origin so a stale position never squeezes the width
    const r = target.getBoundingClientRect(), t = tip.getBoundingClientRect();
    let x = r.left + r.width / 2 - t.width / 2; x = Math.min(Math.max(8, x), innerWidth - t.width - 8);
    let y = r.top - t.height - 8; if (y < 68) y = r.bottom + 8;
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  document.addEventListener("mouseover", e => { const t = e.target.closest("[data-tip]"); if (t) showTip(t); else tip.hidden = true; });
  document.addEventListener("focusin", e => { const t = e.target.closest("[data-tip]"); if (t) showTip(t); else tip.hidden = true; });
  document.addEventListener("scroll", () => { tip.hidden = true; }, true);

  // ---------- Roving groups ----------
  function roving(container, itemSel, onPick) {
    const items = () => [...container.querySelectorAll(itemSel)].filter(el => el.dataset.proto !== "off");
    container.addEventListener("click", e => { const it = e.target.closest(itemSel); if (it) onPick(it); });
    container.addEventListener("keydown", e => {
      const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      if (!(e.key in keys) && e.key !== "Home" && e.key !== "End") return;
      e.preventDefault();
      const list = items(), i = list.indexOf(document.activeElement);
      const next = e.key === "Home" ? 0 : e.key === "End" ? list.length - 1 : (i + keys[e.key] + list.length) % list.length;
      list[next].focus(); onPick(list[next]);
    });
  }

  // ---------- Routing ----------
  // #/overview · #/approvals · #/details/<member>/<yyyy-mm-dd>[/payroll|/screenshots]
  let listScroll = 0;
  function parseRoute() {
    const h = location.hash.replace(/^#\/?/, "");
    const [p, a, b, c] = h.split("/");
    if (p === "approvals") return { view: "approvals", none: a === "no-pay-periods" };
    if (p === "details" && byId(a) && /^\d{4}-\d{2}-\d{2}$/.test(b || "")) return { view: "detail", mid: a, day: b > TODAY_KEY ? TODAY_KEY : b, tab: c === "payroll" || c === "screenshots" ? c : "entries" };
    return { view: "list" };
  }
  /* List ↔ Approvals is a tab switch: the tabs answer at once, the content changes with the page transition (shared/spa-router.js). */
  const TAB_VIEWS = { list: "#viewList", approvals: "#viewApprovals" };
  const DETAIL_PANELS = { entries: "#panelEntries", payroll: "#panelPayroll", screenshots: "#panelShots" };
  function applyRoute() {
    const r = parseRoute(), prev = state.view;
    if (routed && prev !== r.view && TAB_VIEWS[prev] && TAB_VIEWS[r.view] && window.jbSwapView) {
      const ap = r.view === "approvals";
      $("#tabOverview").setAttribute("aria-selected", !ap); $("#tabApprovals").setAttribute("aria-selected", ap);
      return jbSwapView($(TAB_VIEWS[prev]), () => { routeNow(parseRoute()); return $(TAB_VIEWS[state.view]) || null; });
    }
    /* Member detail: Time entries ↔ Payroll, the same way. */
    if (routed && prev === "detail" && r.view === "detail" && r.mid === state.detail.mid && r.tab !== state.detail.tab && window.jbSwapView) {
      $$("#detailTabs [data-tab]").forEach(t => t.setAttribute("aria-selected", t.dataset.tab === r.tab));
      return jbSwapView($(DETAIL_PANELS[state.detail.tab]), () => { routeNow(parseRoute()); return $(DETAIL_PANELS[state.detail.tab]); });
    }
    routeNow(r);
  }
  let routed = false;
  function routeNow(r) {
    routed = true;
    const prev = state.view;
    if (prev === "list" && r.view !== "list") listScroll = scrollY;
    state.view = r.view;
    if (r.view === "detail") Object.assign(state.detail, { mid: r.mid, day: r.day, tab: r.tab });
    AP.none = !!r.none;
    placeSharedBars(r.view);
    closeMenus(false);
    $("#listTabs").hidden = r.view === "detail";
    $("#detailNav").hidden = r.view !== "detail";
    $("#viewList").hidden = r.view !== "list";
    $("#viewApprovals").hidden = r.view !== "approvals";
    $("#viewDetail").hidden = r.view !== "detail";
    $("#tabOverview").setAttribute("aria-selected", r.view !== "approvals"); $("#tabOverview").tabIndex = r.view !== "approvals" ? 0 : -1;
    $("#tabApprovals").setAttribute("aria-selected", r.view === "approvals"); $("#tabApprovals").tabIndex = r.view === "approvals" ? 0 : -1;
    document.title = r.view === "detail" ? `${byId(r.mid).name} - ${{ entries: "Time entries", payroll: "Payroll", screenshots: "Screenshots" }[r.tab]} - Jibble` : r.view === "approvals" ? "Jibble - Approvals" : "Jibble - Timesheets";
    rerender();
    if (r.view === "list" && prev === "detail") scrollTo(0, listScroll);
    else if (r.view !== prev) scrollTo(0, 0);
  }
  function go(hash) {
    if (location.hash !== hash) location.hash = hash;
  }
  addEventListener("hashchange", applyRoute);

  /* Write your own clock back for the Dashboard whenever today's entries change. */
  let clockSig = null;
  function syncClock() {
    const live = compute(ME, TODAY).live;
    const sig = JSON.stringify(live.map(e => [e.type, e.t, e.act, e.proj, e.note, e.loc]));
    if (clockSig === null) { clockSig = sig; return; }
    if (sig === clockSig) return;
    clockSig = sig;
    const entries = [];
    live.forEach((e, i) => {
      if (e.type === "out") return;
      const next = live[i + 1];
      const o = { type: e.type === "break" ? "break" : "work", start: e.t, end: next ? next.t : null };
      if (o.type === "work") { o.act = e.act || ""; o.project = e.proj || ""; o.note = e.note; o.location = e.loc; }
      if (next?.type === "out") { o.outNote = next.note; o.outLocation = next.loc; }
      entries.push(o);
    });
    try {
      const prev = JSON.parse(sessionStorage.getItem(CLOCK_KEY));
      sessionStorage.setItem(CLOCK_KEY, JSON.stringify({ day: sessionDay, loadedAt, activity: prev?.activity ?? "meet", project: prev?.project ?? "app", entries }));
    } catch { /* storage unavailable */ }
    document.dispatchEvent(new CustomEvent("jb:clock-reload")); /* top clock (shared/top-clock.js) picks up the edited entries */
  }
  /* Clocking in, out or on a break from the top bar (shared/top-clock.js) changes today's entries: take them in and redraw. */
  document.addEventListener("jb:clock-change", () => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(CLOCK_KEY));
      if (!saved?.entries?.length) return;
      ENTRIES.set(ME.id + "|" + key(TODAY), fromSavedClock(saved.entries));
      clockSig = JSON.stringify(compute(ME, TODAY).live.map(e => [e.type, e.t, e.act, e.proj, e.note, e.loc]));
    } catch { return; }
    redraw();
  });
  function rerender() {
    syncClock();
    redraw();
  }
  function redraw() {
    if (state.view === "list") { renderFilters(); renderList(); }
    if (state.view === "detail") renderDetail();
    if (state.view === "approvals") { renderFilters(); renderApprovals(); }
  }
  const detailHash = (mid, day, tab) => `#/details/${mid}/${day}${tab && tab !== "entries" ? "/" + tab : ""}`;

  // ---------- Approvals (live: weekly pay periods, Open / In progress / Approved / Reopened) ----------
  const AP = { week: weekStart(TODAY), status: new Map(), sel: new Set(), statuses: new Set(), none: false };
  let apPicker = null;
  const AP_STATUS = { open: "Open", progress: "In progress", approved: "Approved", reopened: "Reopened" };
  const curWeek = () => key(weekStart(TODAY));
  const hm = v => { const t = Math.round(v); return `${Math.floor(t / 60)}h ${pad(t % 60)}m`; };
  const apDays = () => [0, 1, 2, 3, 4, 5, 6].map(i => addDays(AP.week, i));
  const apRange = () => { const d = apDays(); return `${fmtD(d[0])} – ${fmtD(d[6])} ${d[6].getFullYear()}`; };
  function apStatus(m, ws) {
    const wk = key(ws);
    if (wk >= curWeek()) return "progress";
    if (AP.status.has(wk + "|" + m.id)) return AP.status.get(wk + "|" + m.id);
    // Seeded history: last period mostly open, older periods approved, with a few exceptions.
    const ago = Math.round((weekStart(TODAY) - ws) / (7 * 864e5)), i = MEMBERS.indexOf(m);
    if (ago === 1) return i % 4 === 1 ? "approved" : "open";
    if (ago === 2 && i % 5 === 2) return "reopened";
    return "approved";
  }
  function apTotals(m, days) {
    const t = { tracked: 0, regular: 0, ot: 0, off: 0 };
    days.forEach(d => { const c = compute(m, d), p = payroll(c); t.tracked += trackedOf(c); t.regular += p.regular; t.ot += otOf(p); t.off += p.off; });
    return t;
  }
  const apCan = st => st === "open" || st === "reopened";
  const apPick = st => apCan(st) || st === "approved"; /* selectable: can be approved, or reopened in bulk */
  // Week controls answer at once; the rows follow through a fade (apGo).
  function apNav() {
    const cur = key(AP.week) >= curWeek();
    $("#apRange").textContent = apRange();
    if (apPicker) apPicker.value = AP.week;
    $("#apNext").disabled = cur; $("#apNext").style.visibility = cur ? "hidden" : "";
    reveal($("#apCurrentWrap"), !cur);
  }
  function renderApprovals() {
    $("#apNone").hidden = !AP.none; $("#apMain").hidden = AP.none;
    if (AP.none) return;
    const days = apDays();
    apNav();
    const list = visibleMembers(days).map(m => ({ m, st: apStatus(m, AP.week), t: apTotals(m, days) }))
      .filter(x => !AP.statuses.size || AP.statuses.has(x.st)).sort((a, b) => a.m.name.localeCompare(b.m.name));
    [...AP.sel].forEach(id => { if (!list.some(x => x.m.id === id && apPick(x.st))) AP.sel.delete(id); });
    const act = list.filter(x => apPick(x.st)), allOn = act.length > 0 && act.every(x => AP.sel.has(x.m.id));
    const box = (attrs, on, label) => `<label class="check check--bare"><input type="checkbox" ${attrs} ${on ? "checked" : ""} aria-label="${esc(label)}"><span class="box">${icon("check")}</span></label>`;
    $("#apHead").innerHTML = `<tr><th scope="col" class="c-check">${box(`id="apAll"${act.length ? "" : " disabled"}`, allOn, "Select every member that can be approved or reopened")}</th>
      <th scope="col" class="c-member">Member (${list.length})</th><th scope="col">Tracked</th><th scope="col">Regular</th><th scope="col">Overtime</th><th scope="col">Time off</th><th scope="col">Status</th><th scope="col" class="c-act"><span class="sr-only">Actions</span></th></tr>`;
    const v = x => x ? `<span class="t">${hm(x)}</span>` : `<span class="t is-empty">–</span>`;
    const day1 = key(AP.week) > TODAY_KEY ? TODAY_KEY : key(AP.week);
    $("#apBody").innerHTML = list.map(({ m, st, t }) => `<tr data-key="${m.id}" class="${AP.sel.has(m.id) ? "is-selected" : ""}">
      <td class="c-check">${box(`data-apsel="${m.id}"${apPick(st) ? "" : " disabled"}`, AP.sel.has(m.id), apPick(st) ? `Select ${m.name}` : `${m.name}: ${AP_STATUS[st]}, nothing to approve or reopen`)}</td>
      <th scope="row" class="c-member">${JibbleMember.cell(m, { me: m.id === ME_ID, href: `#/details/${m.id}/${day1}` })}</th>
      <td>${v(t.tracked)}</td><td>${v(t.regular)}</td><td>${v(t.ot)}</td><td>${v(t.off)}</td>
      <td><span class="tag tag--line tag--st-${st}">${AP_STATUS[st]}</span></td>
      <td class="c-act">${apCan(st) ? `<button class="btn btn--positive btn--icon" data-approve="${m.id}" aria-label="Approve ${esc(m.name)}" title="Approve">${icon("check")}</button>` : st === "approved" ? `<button class="btn btn--outlined btn--icon" data-reopen="${m.id}" aria-label="Reopen ${esc(m.name)}" title="Reopen">${icon("history")}</button>` : ""}</td></tr>`).join("");
    $("#apEmpty").hidden = list.length > 0; $("#apGridWrap").hidden = !list.length;
    if (!list.length) $("#apEmpty").innerHTML = `<strong>No members match</strong>Try another search, status or filter.`;
    const some = act.some(x => AP.sel.has(x.m.id));
    if ($("#apAll")) $("#apAll").indeterminate = some && !allOn;
    $("#clearAll").hidden = activeFilterCount() === 0 && !state.search;
    $("#apBulk").hidden = !AP.sel.size;
    if (AP.sel.size) { /* empty selection: keep the last labels while the bar fades out */
      $("#apBulkCountText").textContent = `${AP.sel.size} selected`;
      $("#apBulkCount").setAttribute("aria-label", `${AP.sel.size} selected. Clear selection`);
      // Mixed selection: each action names how many rows it applies to.
      const { approve, reopen } = apSplit(), mixed = approve.length && reopen.length;
      $("#apBulkApprove").hidden = !approve.length;
      $("#apBulkReopen").hidden = !reopen.length;
      $("#apBulkApproveLbl").textContent = mixed ? `Approve (${approve.length})` : "Approve";
      $("#apBulkReopenLbl").textContent = mixed ? `Reopen (${reopen.length})` : "Reopen";
    }
    $("#statusBtn").classList.toggle("is-active", AP.statuses.size > 0);
    $("#statusLabel").textContent = "Statuses";
    $("#statusCount").textContent = AP.statuses.size || "";
    $("#statusCount").hidden = !AP.statuses.size;
  }
  // After a re-render, put focus back on the row's control (or the table) so keyboard users keep their place.
  function apFocus(id) {
    const t = id && ($(`#apBody [data-approve="${id}"]`) || $(`#apBody [data-reopen="${id}"]`) || $(`#apBody [data-apsel="${id}"]:not(:disabled)`));
    (t || $("#apAll") || $("#apBody .mem") || $("#apPrev")).focus();
  }
  function setApproval(ids, st, msg) {
    const wk = key(AP.week), prev = ids.map(id => [id, AP.status.get(wk + "|" + id)]);
    const one = ids.length === 1 ? ids[0] : null;
    ids.forEach(id => AP.status.set(wk + "|" + id, st));
    AP.sel.clear(); renderApprovals(); apFocus(one);
    toast(msg, "Undo", () => { prev.forEach(([id, was]) => { if (was === undefined) AP.status.delete(wk + "|" + id); else AP.status.set(wk + "|" + id, was); }); renderApprovals(); apFocus(one); });
  }
  function buildStatusMenu() {
    const menu = $("#statusMenu");
    menu.innerHTML = `<div data-list>${Object.entries(AP_STATUS).map(([id, n]) => `<label class="menu__opt"><input type="checkbox" value="${id}" ${AP.statuses.has(id) ? "checked" : ""}><span class="box">${icon("check")}</span><span>${n}</span></label>`).join("")}</div>
      <div class="menu__foot"><button type="button" data-clear>Clear selection</button></div>`;
    menu.onchange = e => { const i = e.target; if (i.checked) AP.statuses.add(i.value); else AP.statuses.delete(i.value); renderApprovals(); };
    menu.onclick = e => { if (e.target.closest("[data-clear]")) { AP.statuses.clear(); menu.querySelectorAll("input").forEach(i => { i.checked = false; }); renderApprovals(); menu.querySelector("input")?.focus(); } };
  }
  // The scope switch and the filter bar are one control set, moved between Timesheets and Approvals.
  function placeSharedBars(view) {
    const ap = view === "approvals";
    if (ap) { $("#apMain > .bar > .bar__group").prepend($("#scopeSeg")); $("#apFilterSlot").append($("#filterBar")); }
    else { $("#viewList > .bar > .bar__group").prepend($("#scopeSeg")); $("#gridWrap").before($("#filterBar")); }
    $("#statusWrap").hidden = !ap;
  }
  // Changing week: the column layout stays put (the checkbox column keeps its width).
  /* Rows flow like a scope switch (shared/seg-pill.js jbFlow): members who stay slide, new ones open, the others wipe away.
     The checkboxes and row buttons that come or go for a member who stays slide in from / out to their edge. */
  function apSlide(render) {
    const rows = () => new Set($$("#apBody tr").map(tr => tr.dataset.key));
    const pick = () => {
      const m = new Map();
      $$("#apGrid tr").forEach(tr => {
        const k = tr.dataset.key || "head";
        [["check", ".c-check", ".check"], ["act", ".c-act", ".btn"]].forEach(([kind, cell, sel]) => {
          const el = tr.querySelector(`:scope > ${cell} ${sel}`);
          if (el && getComputedStyle(el).visibility !== "hidden") m.set(`${k}|${kind}`, { el, kind, rect: el.getBoundingClientRect(), clone: el.cloneNode(true) });
        });
      });
      return m;
    };
    const was = pick(), wasRows = rows();
    render();
    const now = pick(), nowRows = rows(), t = jbFlow.timing(), wrap = $("#apGridWrap");
    const from = kind => kind === "check" ? "-12px 0" : "12px 0";
    const keep = k => k === "head" || (wasRows.has(k) && nowRows.has(k));
    now.forEach((n, id) => {
      if (was.has(id) || !keep(id.split("|")[0])) return;
      n.el.animate([{ opacity: 0, translate: from(n.kind) }, { opacity: 1, translate: "0 0" }], { duration: t.dur, easing: t.ease, fill: "backwards" });
    });
    was.forEach((o, id) => {
      if (now.has(id) || !keep(id.split("|")[0])) return;
      const layer = document.createElement("div");
      layer.setAttribute("aria-hidden", "true");
      layer.style.cssText = "position:absolute;left:0;top:0;pointer-events:none;z-index:var(--z-raised)";
      layer.appendChild(o.clone); o.clone.style.cssText = "margin:0";
      wrap.appendChild(layer);
      const origin = layer.getBoundingClientRect();
      layer.style.left = `${o.rect.left - origin.left}px`; layer.style.top = `${o.rect.top - origin.top}px`;
      const a = layer.animate([{ opacity: 1, translate: "0 0" }, { opacity: 0, translate: from(o.kind) }], { duration: t.dur, easing: t.ease, fill: "forwards" });
      a.onfinish = () => layer.remove(); setTimeout(() => layer.remove(), t.dur + 150);
    });
  }
  const apGo = w => {
    if (key(w) === key(AP.week)) return;
    AP.week = w; AP.sel.clear(); apNav();
    if (window.jbFlow) jbFlow(() => apSlide(renderApprovals));
    else renderApprovals();
  };
  const apStep = dir => { const n = addDays(AP.week, 7 * dir); if (key(n) > curWeek()) return; apGo(n); };
  $("#apRangeBtn").addEventListener("click", () => closeMenus(false));
  apPicker = createDatePicker($("#apRangeBtn"), { value: AP.week, max: TODAY, mode: "week", label: apRange, onChange: d => apGo(weekStart(d)) });
  $("#apPrev").addEventListener("click", () => apStep(-1));
  $("#apNext").addEventListener("click", () => apStep(1));
  $("#apCurrent").addEventListener("click", () => { apGo(weekStart(TODAY)); $("#apPrev").focus(); });
  $("#apGrid").addEventListener("change", e => {
    const i = e.target;
    if (i.id === "apAll") $$("#apBody [data-apsel]:not(:disabled)").forEach(x => { if (i.checked) AP.sel.add(x.dataset.apsel); else AP.sel.delete(x.dataset.apsel); });
    else if (i.dataset.apsel) { if (i.checked) AP.sel.add(i.dataset.apsel); else AP.sel.delete(i.dataset.apsel); }
    else return;
    renderApprovals();
    (i.id === "apAll" ? $("#apAll") : $(`#apBody [data-apsel="${i.dataset.apsel}"]`))?.focus();
  });
  $("#apGrid").addEventListener("click", e => {
    const a = e.target.closest("[data-approve]"), r = e.target.closest("[data-reopen]");
    if (a) setApproval([a.dataset.approve], "approved", `${byId(a.dataset.approve).name}'s timesheet approved for ${apRange()}.`);
    if (r) setApproval([r.dataset.reopen], "reopened", `${byId(r.dataset.reopen).name}'s timesheet reopened for ${apRange()}.`);
  });
  function apSplit() {
    const ids = [...AP.sel], st = id => apStatus(byId(id), AP.week);
    return { approve: ids.filter(id => apCan(st(id))), reopen: ids.filter(id => st(id) === "approved") };
  }
  const plural = n => `${n} timesheet${n > 1 ? "s" : ""}`;
  $("#apBulkApprove").addEventListener("click", () => { const ids = apSplit().approve; setApproval(ids, "approved", `${plural(ids.length)} approved for ${apRange()}.`); });
  $("#apBulkReopen").addEventListener("click", () => { const ids = apSplit().reopen; setApproval(ids, "reopened", `${plural(ids.length)} reopened for ${apRange()}.`); });
  $("#apBulkCount").addEventListener("click", () => { AP.sel.clear(); renderApprovals(); ($("#apAll:not(:disabled)") || $("#apPrev")).focus(); });
  $("#statusBtn").addEventListener("click", () => { buildStatusMenu(); toggleMenu($("#statusBtn"), $("#statusMenu")); });

  // ---------- Wire up: list ----------
  $("#periodBtn").addEventListener("click", () => toggleMenu($("#periodBtn"), $("#periodMenu")));
  listboxKeys($("#periodMenu"));
  $("#periodMenu").addEventListener("click", e => {
    const o = e.target.closest("[data-period]"); if (!o) return;
    state.period = o.dataset.period;
    if (state.period === "day" && cmpDay(state.anchor) > 0) state.anchor = TODAY;
    if (state.sort.key !== "name" && state.sort.key !== "total") state.sort = { key: "name", dir: "asc" };
    state.page = 1; closeMenus(true); renderList();
  });
  const step = dir => {
    const a = state.anchor;
    state.anchor = state.period === "day" ? addDays(a, dir) : state.period === "week" ? addDays(a, 7 * dir) : state.period === "year" ? mk(a.getFullYear() + dir, a.getMonth(), Math.min(a.getDate(), 28)) : mk(a.getFullYear(), a.getMonth() + dir, Math.min(a.getDate(), 28));
    renderList();
  };
  $("#prevBtn").addEventListener("click", () => step(-1));
  $("#nextBtn").addEventListener("click", () => step(1));
  $("#todayBtn").addEventListener("click", () => { state.anchor = TODAY; renderList(); $("#rangeBtn").focus(); });
  $("#rangeBtn").addEventListener("click", () => closeMenus(false));
  rangePicker = createDatePicker($("#rangeBtn"), { value: state.anchor, mode: () => state.period === "year" ? "year" : state.period === "month" ? "month" : state.period === "week" ? "week" : "day", label: () => rangeLabel(periodDays()), onChange: d => { state.anchor = d; renderList(); } });
  rangePicker.value = state.anchor; $("#rangeLabel").textContent = rangeLabel();
  roving($("#scopeSeg"), ".tabs__tab", b => {
    state.scope = b.dataset.scope; state.page = 1;
    $$("#scopeSeg .tabs__tab").forEach(x => { const on = x === b; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; });
    renderList(); renderFilters();
  });
  $("#exportBtn").addEventListener("click", () => toast("Export isn't part of this prototype."));
  $("#search").addEventListener("input", e => { state.search = e.target.value; state.page = 1; renderList(); $("#clearAll").hidden = activeFilterCount() === 0 && !state.search; });
  $("#filters").addEventListener("click", e => {
    const b = e.target.closest(".filter__btn"); if (b) openFilterMenu(b.closest(".filter"));
  });
  // More filters: each tick adds or removes its filter at once (no Apply); the menu stays open. Unticking clears the filter's values.
  $("#addFilterBtn").addEventListener("click", () => {
    const menu = $("#addFilterMenu");
    if (menu.hidden) menu.innerHTML = Object.keys(FILTER_DEFS).filter(k => FILTER_DEFS[k].extra)
      .map(k => `<label class="menu__opt"><input type="checkbox" value="${k}" ${state.extra.includes(k) ? "checked" : ""}><span class="box">${icon("check")}</span><span>${esc(FILTER_DEFS[k].label)}</span></label>`).join("");
    toggleMenu($("#addFilterBtn"), menu);
  });
  $("#addFilterMenu").addEventListener("change", e => {
    const k = e.target.matches("input[type=checkbox]") && e.target.value; if (!k) return;
    if (e.target.checked) { if (!state.extra.includes(k)) state.extra.push(k); }
    else { state.extra = state.extra.filter(x => x !== k); if (state.filters[k].size) { state.filters[k].clear(); state.page = 1; } }
    renderList(); renderFilters();
  });
  function clearAll() {
    Object.values(state.filters).forEach(s => s.clear());
    state.hourFilters = { tracked: null, payroll: null }; state.extra = []; AP.statuses.clear();
    state.search = ""; $("#search").value = ""; fieldSearchSync($("#search")); state.page = 1;
    renderList(); renderFilters();
  }
  $("#clearAll").addEventListener("click", () => { clearAll(); $("#search").focus(); });

  $("#gridHead").addEventListener("click", e => {
    const s = e.target.closest("[data-sort]"); if (!s) return;
    const k = s.dataset.sort;
    state.sort = state.sort.key === k ? { key: k, dir: state.sort.dir === "asc" ? "desc" : "asc" } : { key: k, dir: k === "name" ? "asc" : "desc" };
    renderList();
    $(`#gridHead [data-sort="${k}"]`).focus();
  });
  $("#gridBody").addEventListener("click", e => {
    const add = e.target.closest("[data-add]");
    if (add) { const [mid, d] = add.dataset.add.split("|"); openEntry(mid, d, null, add); return; }
    const wk = e.target.closest("[data-goweek]");
    if (wk) { state.period = "week"; state.anchor = parseKey(wk.dataset.goweek); state.sort = { key: "name", dir: "asc" }; renderList(); $("#rangeBtn").focus(); return; }
    const hd = e.target.closest(".heat__d[data-day]");
    if (hd) { const [mid, d] = hd.dataset.day.split("|"); go(`#/details/${mid}/${d}`); return; }
    const a = e.target.closest("a[href^='#/details']");
    if (a) { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); go(a.getAttribute("href")); } return; }
    if (e.target.closest("a, button, input, [data-tip]")) return;
    const row = e.target.closest("tr[data-row]");
    if (row && !getSelection().toString()) go(row.dataset.row);
  });
  $("#pages").addEventListener("click", e => {
    const b = e.target.closest("[data-page]"); if (!b || b.disabled) return;
    state.page = +b.dataset.page; renderList();
    $("#grid").scrollIntoView({ block: "start", behavior: "instant" });
    ($(`#pages [aria-current]`) || $("#pages .pg")).focus();
  });
  $("#sizeBtn").addEventListener("click", () => toggleMenu($("#sizeBtn"), $("#sizeMenu")));
  listboxKeys($("#sizeMenu"));
  $("#sizeMenu").addEventListener("click", e => { const o = e.target.closest("[data-size]"); if (!o) return; state.size = +o.dataset.size; store.set("size", state.size); state.page = 1; closeMenus(true); renderList(); });
  $("#gridWrap").addEventListener("scroll", updateScrollCue, { passive: true });
  addEventListener("resize", () => { sizeColumns(); updateScrollCue(); });
  // Keep a focused cell visible inside the scroll region, clear of the pinned columns.
  $("#gridWrap").addEventListener("focusin", e => {
    const td = e.target.closest("td"); if (!td || td.classList.contains("c-total")) return;
    const w = $("#gridWrap"), r = td.getBoundingClientRect(), wr = w.getBoundingClientRect();
    const left = wr.left + $("#grid .c-member").offsetWidth, right = wr.right - $("#grid .c-total").offsetWidth;
    if (r.left < left) w.scrollLeft -= left - r.left; else if (r.right > right) w.scrollLeft += r.right - right;
  });
  $("#entryDelete").addEventListener("click", () => { const id = editing.id, row = $(`#entries [data-edit="${id}"]`); closeDrawer(); askDelete(id, row); });
  $("#payPeriodsBtn").addEventListener("click", () => toast("Pay periods are set up in Settings. That screen isn't part of this prototype."));

  // ---------- Wire up: detail ----------
  $("#backBtn").addEventListener("click", e => { e.preventDefault(); go("#/overview"); });
  roving($("#days"), ".day", b => {
    history.replaceState(null, "", detailHash(state.detail.mid, b.dataset.day, state.detail.tab));
    state.detail.day = b.dataset.day; renderDetail();
    $(`#days [data-day="${b.dataset.day}"]`).focus();
  });
  const weekStep = dir => {
    const d = addDays(parseKey(state.detail.day), 7 * dir);
    const target = key(d) > TODAY_KEY ? TODAY_KEY : key(d);
    history.replaceState(null, "", detailHash(state.detail.mid, target, state.detail.tab));
    state.detail.day = target; renderDetail();
  };
  $("#dPrev").addEventListener("click", () => weekStep(-1));
  $("#dNext").addEventListener("click", () => weekStep(1));
  $("#dRangeBtn").addEventListener("click", () => {
    buildCal($("#dCalMenu"), "detail", d => { const k = key(d) > TODAY_KEY ? TODAY_KEY : key(d); history.replaceState(null, "", detailHash(state.detail.mid, k, state.detail.tab)); state.detail.day = k; renderDetail(); });
    toggleMenu($("#dRangeBtn"), $("#dCalMenu"));
  });
  document.addEventListener("clock-manual-time", () => { openEntry(state.detail.mid, TODAY_KEY, null, null); setKind("hours"); });
  $("#addTimeBtn").addEventListener("click", () => openEntry(state.detail.mid, state.detail.day, null, $("#addTimeBtn")));
  roving($("#detailTabs"), "[data-tab]", t => { go(detailHash(state.detail.mid, state.detail.day, t.dataset.tab)); requestAnimationFrame(() => $(`#detailTabs [data-tab="${t.dataset.tab}"]`).focus()); });
  $("#entries").setAttribute("tabindex", "-1");
  $("#panelShots").setAttribute("tabindex", "-1");
  $("#panelShots").addEventListener("click", e => {
    const b = e.target.closest("[data-shot-del]"); if (b) { askDeleteShot(b); return; }
    const o = e.target.closest("[data-shot-open]"); if (o) openViewer(o.dataset.shotOpen, o);
  });
  $("#shotViewerClose").addEventListener("click", closeViewer);
  $("#shotViewerPrev").addEventListener("click", () => showShot(viewerIdx - 1));
  $("#shotViewerNext").addEventListener("click", () => showShot(viewerIdx + 1));
  $("#shotViewer").addEventListener("click", e => { if (e.target === e.currentTarget || e.target.classList.contains("viewer__stage")) closeViewer(); });
  $("#shotViewer").addEventListener("keydown", e => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeViewer(); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); showShot(viewerIdx + (e.key === "ArrowLeft" ? -1 : 1)); }
    else if (e.key === "Tab") { /* keep focus inside */
      const f = [...$("#shotViewer").querySelectorAll("button")].filter(x => !x.hidden);
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  $("#shotDelete").addEventListener("click", deleteShot);
  $("#entries").addEventListener("click", e => {
    const ed = e.target.closest("[data-edit]"); if (ed) { openEntry(state.detail.mid, state.detail.day, +ed.dataset.edit, ed); return; }
    const del = e.target.closest("[data-del]"); if (del) { askDelete(+del.dataset.del, del); return; }
    const tr = e.target.closest("tr[data-id]");
    if (!tr || e.target.closest("button, a, [data-tip]") || tr.classList.contains("is-deleted")) return;
    openEntry(state.detail.mid, state.detail.day, +tr.dataset.id, tr.querySelector("[data-edit]"));
  });
  $("#whoBtn").addEventListener("click", () => { $("#whoSearch").value = ""; renderWhoList(); toggleMenu($("#whoBtn"), $("#whoMenu")); $("#whoSearch").focus(); });
  $("#whoSearch").addEventListener("input", renderWhoList);
  $("#whoMenu").addEventListener("keydown", e => {
    if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    const opts = [...$("#whoList").querySelectorAll("[role=option]")], i = opts.indexOf(document.activeElement);
    opts[i < 0 ? 0 : (i + (e.key === "ArrowDown" ? 1 : -1) + opts.length) % opts.length]?.focus();
  });
  $("#whoList").addEventListener("click", e => {
    const o = e.target.closest("[data-mid]"); if (!o) return;
    closeMenus(false);
    go(detailHash(o.dataset.mid, state.detail.day, state.detail.tab));
    requestAnimationFrame(() => $("#whoBtn").focus());
  });

  // ---------- Wire up: shell ----------
  const app = $("#app"), cb = $("#collapseBtn");
  const setCollapsed = c => {
    app.classList.toggle("is-collapsed", c);
    cb.setAttribute("aria-expanded", !c);
    cb.setAttribute("aria-label", c ? "Expand sidebar" : "Collapse sidebar"); cb.title = cb.getAttribute("aria-label");
    document.querySelectorAll(".nav__item").forEach(a => { a.title = c ? a.textContent.trim() : ""; });
    try { localStorage.setItem("jb-sidebar-collapsed", JSON.stringify(c)); } catch { /* storage unavailable */ }
  };
  let savedCollapsed = false; // shared with Dashboard and Time off
  try { savedCollapsed = JSON.parse(localStorage.getItem("jb-sidebar-collapsed")) === true; } catch { /* storage unavailable */ }
  setCollapsed(savedCollapsed);
  sizeColumns(); updateScrollCue();
  cb.addEventListener("click", () => { setCollapsed(!app.classList.contains("is-collapsed")); sizeColumns(); updateScrollCue(); });
  $("#app").addEventListener("transitionend", e => {
    if (e.target === e.currentTarget && e.propertyName === "grid-template-columns") { sizeColumns(); updateScrollCue(); }
  });
  requestAnimationFrame(() => requestAnimationFrame(() => $("#app").classList.add("is-ready")));

  // Live durations and "last out" text tick on.
  setInterval(() => {
    if (state.view === "detail" && state.detail.day === TODAY_KEY && !openDrawer && !openMenu && !document.activeElement.closest("#entries, #days, #panelShots")) renderDetail();
  }, 30000);

  applyRoute();
})();
