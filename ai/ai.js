/* Jibble AI: chat history, empty state with the composer, conversation with an illustrative
   (canned) assistant. No backend: answers are matched by keyword from ANSWERS below. */
(() => {
  const root = document.getElementById("content");
  if (!root || !root.classList.contains("ai")) return;
  const $ = (id) => document.getElementById(id);
  const history = $("aiHistory"), toggleBtn = $("aiHistoryOpen"), aiRoot = $("content");
  const search = $("aiSearch");

  // Sidebar collapse: same as the other pages (state shared through localStorage "jb-sidebar-collapsed").
  const app = $("app"), cb = $("collapseBtn");
  const setCollapsed = (c) => {
    app.classList.toggle("is-collapsed", c);
    cb.setAttribute("aria-expanded", !c);
    cb.setAttribute("aria-label", c ? "Expand sidebar" : "Collapse sidebar"); cb.title = cb.getAttribute("aria-label");
    document.querySelectorAll(".nav__item").forEach((a) => { a.title = c ? a.textContent.trim() : ""; });
    try { localStorage.setItem("jb-sidebar-collapsed", JSON.stringify(c)); } catch { /* storage unavailable */ }
  };
  let savedCollapsed = false;
  try { const v = localStorage.getItem("jb-sidebar-collapsed"); if (v != null) savedCollapsed = JSON.parse(v); } catch { /* storage unavailable */ }
  setCollapsed(savedCollapsed);
  cb.addEventListener("click", () => setCollapsed(!app.classList.contains("is-collapsed")));
  requestAnimationFrame(() => requestAnimationFrame(() => app.classList.add("is-ready")));
  const chatsEl = $("aiChats"), chatsEmpty = $("aiChatsEmpty");
  const stage = $("aiStage"), thread = $("aiThread"), msgsEl = $("aiMsgs");
  const slotEmpty = $("aiSlotEmpty"), slotChat = $("aiSlotChat");
  const form = $("aiComposer"), prompt = $("aiPrompt"), send = $("aiSend");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const icon = (file, size = 24) => `<span class="ai-ico ai-ico--${size}" style="--src:url(./assets/${file})" aria-hidden="true"></span>`;

  // ---------- Data (illustrative) ----------
  const ANSWERS = [
    [/time entry/i, "To add a time entry for today, open Timesheets, select today and choose Add manual time. Pick the activity and project, set the start and end time, and save.\n\nThe entry shows in your timesheet right away and counts toward today's total."],
    [/timesheet report/i, "Here's your timesheet for last week (Dec 7–13):\n\nTracked: 38h 20m\nRegular: 36h 00m\nOvertime: 2h 20m\n\nTo export it, open Reports → Timesheets, set the date range to last week and select Export."],
    [/hours.*tracked|tracked.*today/i, "You've tracked 5h 42m today: 4h 10m on Meetings (Mobile app) and 1h 32m on Design (Website). Your schedule today is 8h, so 2h 18m are left."],
    [/attendance/i, "Your attendance this week:\n\nMon: 8h 05m, on time\nTue: 7h 52m, on time\nWed: 8h 30m, 10 min late\nThu: 5h 42m so far\n\nNo absences or time off this week."],
    [/locat|geofenc|gps|map/i, "To add a location, go to Settings → Locations and select New location. Search for an address, then drag the geofence edge to set its radius.\n\nMembers then clock in at that location only when they're inside the geofence, if you turn on location restrictions in Time tracking settings."],
    [/kiosk/i, "Kiosk mode lets several members clock in on one shared device.\n\nOpen the Jibble app on a tablet, sign in as an owner or admin and select Kiosk mode. Members then clock in with their PIN or face recognition."],
    [/invoic|bill/i, "Invoices are created from approved time entries.\n\nGo to Invoices, select New invoice, choose the client and date range, then review billable hours and rates before you finalise it."],
    [/overtime/i, "Overtime is any time tracked beyond the member's work schedule. You can see each member's overtime bank under Overtime bank, and pay out or convert hours to time off from there."],
    [/time ?off|leave|holiday|vacation/i, "Members request time off from Time off → Request. Managers get a notification and can approve or decline it. Balances update as soon as a request is approved."],
    [/member|invite|team/i, "To add a team member, go to People and select Invite. Enter their email or phone number and choose a role. They'll get an invite to join your organization."],
  ];
  const FALLBACK = "Here's what I found: you can manage this from Settings. If you tell me a bit more about what you're trying to do, I can point you to the exact steps.";
  // Example requests that cycle in the empty composer
  const HINTS = [
    "Add a time entry for today",
    "Generate a timesheet report for last week",
    "How many hours have I tracked today?",
    "Show my attendance for the week",
  ];
  const INVOICES = `👋 New in Jibble: Invoicing
You can now create invoices directly from the time your team tracks in Jibble.
Use approved time entries to prepare accurate invoices, review billable hours and rates, and make sure everything is correct before finalising the invoice. This helps reduce manual work, avoid calculation errors, and keep your time tracking and invoicing in one place.

With invoicing, you can:
• Turn tracked hours into invoices
• Review billable time before invoicing
• Organise invoice details in one place
• Reduce manual calculations and admin work
• Keep your records connected to your team's timesheets

Would you like a quick overview of how invoicing works?`;
  let seq = 0;
  const chats = [
    { id: ++seq, title: "New feature - Invoices", unread: true, msgs: [{ who: "ai", text: INVOICES }] },
    { id: ++seq, title: "New feature - Announcements", unread: true, msgs: [{ who: "ai", text: "📣 New in Jibble: Announcements\nShare updates with your whole team or selected groups. Members see them in the app and can confirm they've read them.\n\nWould you like to send your first announcement?" }] },
    { id: ++seq, title: "Weekly Average Time Tracking Analysis", msgs: [
      { who: "me", text: "What's our weekly average tracked time?" },
      { who: "ai", text: "Over the last 4 weeks your team tracked an average of 36h 20m per member each week, 1h 10m more than the month before. Most of the increase comes from the Mobile app project." },
    ] },
    { id: ++seq, title: "Project [Client A] report for all members", msgs: [
      { who: "me", text: "Make a report for the Client A project for all members" },
      { who: "ai", text: "Done. Client A has 182h 40m tracked this month across 9 members, 164h of it billable. Open Reports → Projects and filter by Client A to see the breakdown by member." },
    ] },
  ];
  let current = null; // chat id or null (empty state)
  let pending = null; // { timer, chat }

  // ---------- History ----------
  // All chats are rendered; the search hides the ones that don't match (.is-filtered) instead of rebuilding the list.
  function renderChats() {
    const q = search.value.trim().toLowerCase();
    chatsEl.innerHTML = chats.map((c) => `<li data-name="${esc(c.title.toLowerCase())}"${q && !c.title.toLowerCase().includes(q) ? ' class="is-filtered"' : ""}><button type="button" class="ai__chat" data-id="${c.id}"${c.id === current ? ' aria-current="true"' : ""}${c.unread ? ' aria-label="' + esc(c.title) + ', unread"' : ""}><span class="ai__chat-title">${esc(c.title)}</span>${c.unread ? '<span class="ai__dot" aria-hidden="true"></span>' : ""}</button></li>`).join("");
    chatsEmpty.hidden = chatsEl.querySelector("li:not(.is-filtered)") !== null;
    // New chat is the current item while no chat is open (the empty state)
    if (current === null) $("aiNew").setAttribute("aria-current", "true"); else $("aiNew").removeAttribute("aria-current");
  }
  // Typing filters like the filter menus (shared/menu-search.js): rows that come back fade in.
  const filterChats = () => window.menuSearch(chatsEl.parentElement, search.value);
  // The panel slides in over the content; the burger in the top bar turns into a cross.
  function setHistory(open, focusToggle = false) {
    aiRoot.classList.toggle("is-history-open", open);
    history.inert = !open;
    toggleBtn.setAttribute("aria-expanded", String(open));
    toggleBtn.setAttribute("aria-label", open ? "Hide chats" : "Show chats");
    toggleBtn.title = open ? "Hide chats" : "Show chats";
    if (focusToggle) toggleBtn.focus({ preventScroll: true });
  }
  const historyOpen = () => aiRoot.classList.contains("is-history-open");
  toggleBtn.addEventListener("click", () => setHistory(!historyOpen()));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && historyOpen() && !e.defaultPrevented && e.target !== search) setHistory(false, true);
  });
  document.addEventListener("pointerdown", (e) => {
    if (historyOpen() && !history.contains(e.target) && !toggleBtn.contains(e.target)) setHistory(false);
  });
  search.addEventListener("input", filterChats);
  search.addEventListener("search", filterChats);
  search.addEventListener("keydown", (e) => { if (e.key === "Escape" && search.value) { e.stopPropagation(); search.value = ""; filterChats(); window.fieldSearchSync?.(search); } });
  // Placeholder links and buttons ([data-soon]): show the same notice as the account menu (reuses the shared #toast)
  let noticeTimer;
  aiRoot.addEventListener("click", (e) => {
    const a = e.target.closest("[data-soon]");
    if (!a) return;
    e.preventDefault();
    let t = document.getElementById("toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite"); document.body.appendChild(t); }
    t.textContent = `${a.dataset.soon} isn't part of this prototype.`; t.hidden = false;
    clearTimeout(noticeTimer); noticeTimer = setTimeout(() => { t.hidden = true; }, 3200);
  });
  chatsEl.addEventListener("click", (e) => {
    const b = e.target.closest(".ai__chat");
    if (b) openChat(Number(b.dataset.id));
  });
  $("aiNew").addEventListener("click", () => openChat(null));

  // ---------- Views ----------
  function openChat(id) {
    stopPending(false);
    current = id;
    const chat = chats.find((c) => c.id === id);
    if (chat) chat.unread = false;
    root.dataset.state = chat ? "chat" : "empty";
    stage.hidden = !!chat;
    thread.hidden = !chat;
    (chat ? slotChat : slotEmpty).append(form);
    msgsEl.innerHTML = chat ? chat.msgs.map(msgHtml).join("") : "";
    renderChats();
    syncComposer();
    if (chat) thread.scrollTop = thread.scrollHeight;
    prompt.focus({ preventScroll: true });
  }

  // Empty state → first message: the composer glides from the centre of the stage down to its dock (FLIP: it is
  // moved to the dock, then animated from where it was), while the stage (gradient, logo) stays on top
  // as a layer and fades out. Call before openChat(); run the returned function once the chat is laid out.
  function leaveEmpty() {
    if (reduce) return null;
    const first = form.getBoundingClientRect();
    slotEmpty.style.height = first.height + "px"; // the hero keeps its shape while it fades
    return () => {
      stage.hidden = false;
      stage.classList.add("is-leaving");
      stage.addEventListener("animationend", () => {
        stage.classList.remove("is-leaving");
        stage.hidden = root.dataset.state === "chat";
        slotEmpty.style.height = "";
      }, { once: true });
      const last = form.getBoundingClientRect();
      form.animate([
        { transform: `translate(${first.left - last.left}px, ${first.top - last.top}px)`, width: first.width + "px" },
        { transform: "none", width: last.width + "px" },
      ], { duration: 480, easing: "cubic-bezier(.16, 1, .3, 1)" });
    };
  }

  // New messages fade in and rise a little, one after another (--d staggers them); opened chats render without it
  function appendMsgs(html, delay = 0) {
    const n = msgsEl.children.length;
    msgsEl.insertAdjacentHTML("beforeend", html);
    [...msgsEl.children].slice(n).forEach((li, i) => {
      li.classList.add("is-new");
      li.style.setProperty("--d", delay + i * 120 + "ms");
      li.addEventListener("animationend", (e) => { if (e.target === li) { li.classList.remove("is-new"); li.style.removeProperty("--d"); } }, { once: false });
    });
  }

  function msgHtml(m) {
    if (m.who === "me") return `<li class="msg msg--me"><div class="msg__text">${esc(m.text)}</div></li>`;
    if (m.who === "note") return `<li class="msg msg--note">${esc(m.text)}</li>`;
    return `<li class="msg msg--ai"><div class="msg__text">${esc(m.text)}</div>
      <div class="msg__acts">
        <button type="button" class="icon-btn msg__act" data-act="copy" aria-label="Copy" title="Copy">${icon("copy.svg", 20)}${icon("check.svg", 20)}</button>
        <button type="button" class="icon-btn msg__act" data-act="good" aria-pressed="${m.vote === "good"}" aria-label="Good response" title="Good response">${icon("good.svg", 20)}${icon("good-fill.svg", 20)}</button>
        <button type="button" class="icon-btn msg__act" data-act="bad" aria-pressed="${m.vote === "bad"}" aria-label="Bad response" title="Bad response">${icon("bad.svg", 20)}${icon("bad-fill.svg", 20)}</button>
      </div></li>`;
  }
  const waitHtml = `<li class="msg msg--wait" id="aiWait">${icon("loader.svg")}<span>Analyzing your question for the best answer...</span></li>`;

  msgsEl.addEventListener("click", (e) => {
    const b = e.target.closest(".msg__act");
    if (!b) return;
    const li = b.closest(".msg");
    const idx = [...msgsEl.children].indexOf(li);
    const m = chats.find((c) => c.id === current)?.msgs[idx];
    if (b.dataset.act === "copy") {
      navigator.clipboard?.writeText(m ? m.text : li.querySelector(".msg__text").textContent).catch(() => {});
      b.title = "Copied"; b.setAttribute("aria-label", "Copied"); b.classList.add("is-copied");
      clearTimeout(b._t);
      b._t = setTimeout(() => { b.title = "Copy"; b.setAttribute("aria-label", "Copy"); b.classList.remove("is-copied"); }, 1500);
      return;
    }
    const on = b.getAttribute("aria-pressed") !== "true";
    li.querySelectorAll('[data-act="good"], [data-act="bad"]').forEach((x) => x.setAttribute("aria-pressed", String(on && x === b)));
    if (m) m.vote = on ? b.dataset.act : null;
  });

  // ---------- Composer ----------
  function syncComposer() {
    const busy = !!pending;
    form.classList.toggle("is-busy", busy);
    form.classList.toggle("has-text", !!prompt.value.trim());
    send.disabled = !busy && !prompt.value.trim();
    send.setAttribute("aria-label", busy ? "Stop" : "Send");
    send.title = busy ? "Stop" : "Send";
    prompt.style.height = "auto";
    prompt.style.height = Math.min(prompt.scrollHeight, 300) + "px";
  }
  prompt.addEventListener("input", syncComposer);

  // Cycling example requests (CSS shows them only in the empty state while the field is empty)
  const hintsEl = $("aiHints");
  let hintIdx = 0;
  const showHint = (text) => {
    hintsEl.querySelectorAll(".composer__hint").forEach((el) => {
      el.classList.replace("is-in", "is-out") || el.classList.add("is-out");
      el.addEventListener("animationend", () => el.remove(), { once: true });
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) el.remove();
    });
    hintsEl.insertAdjacentHTML("beforeend", `<span class="composer__hint is-in">${esc(text)}</span>`);
  };
  showHint(HINTS[0]);
  setInterval(() => {
    if (!hintsEl.offsetParent || document.hidden) return; // not on screen: keep the current one
    hintIdx = (hintIdx + 1) % HINTS.length;
    showHint(HINTS[hintIdx]);
  }, 3000);
  prompt.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (pending) { stopPending(true); return; }
    const text = prompt.value.trim();
    if (text) ask(text);
  });

  function ask(text) {
    stopPending(false);
    let chat = chats.find((c) => c.id === current);
    let play = null;
    if (!chat) {
      chat = { id: ++seq, title: text.length > 48 ? text.slice(0, 47) + "…" : text, msgs: [] };
      chats.unshift(chat);
      play = root.dataset.state === "empty" ? leaveEmpty() : null;
      openChat(chat.id);
    }
    chat.msgs.push({ who: "me", text });
    prompt.value = "";
    // From the empty state the message waits for the composer to start its glide; the loader follows it
    appendMsgs(msgHtml({ who: "me", text }) + waitHtml, play ? 160 : 0);
    thread.scrollTop = thread.scrollHeight;
    pending = { chat, timer: setTimeout(() => answer(chat, text), 1600) };
    syncComposer();
    play?.();
  }
  function answer(chat, text) {
    pending = null;
    const reply = text === "How does Jibble AI work?"
      ? "Jibble AI answers questions about using Jibble and about your organization's data, like tracked hours, overtime and time off. Ask in plain words; I only see what your role can see in Jibble.\n\nAnswers can be wrong, so check anything important before you act on it."
      : (ANSWERS.find(([re]) => re.test(text)) || [, FALLBACK])[1];
    const m = { who: "ai", text: reply };
    chat.msgs.push(m);
    if (chat.id === current) {
      $("aiWait")?.remove();
      appendMsgs(msgHtml(m));
      thread.scrollTop = thread.scrollHeight;
    } else chat.unread = true;
    renderChats();
    syncComposer();
  }
  function stopPending(note) {
    if (!pending) return;
    clearTimeout(pending.timer);
    const chat = pending.chat;
    pending = null;
    $("aiWait")?.remove();
    if (note) {
      const m = { who: "note", text: "Response stopped" };
      chat.msgs.push(m);
      appendMsgs(msgHtml(m));
    }
    syncComposer();
  }

  // ---------- Background lines (Figma "Lines": 7 strips each side) ----------
  const L = [[634.25, -519.53, "-1267.5px -448.939px", "-622.5px -94.019px"], [536.75, -456.55, "-1170px -385.955px", "-525.001px -31.034px"], [439.25, -425.52, "-1072.5px -354.921px", "-427.5px 0px"], [341.75, -440.12, "-975px -369.525px", "-330px -14.605px"], [244.25, -475.72, "-877.5px -405.125px", "-232.5px -50.204px"], [146.75, -535.96, "-780px -465.37px", "-135.001px -110.449px"], [49.25, -646.41, "-682.499px -575.817px", "-37.5px -220.896px"]];
  const R = [[-633.25, -519.53, "0px -448.939px", "0px -94.019px"], [-535.75, -456.55, "-97.5px -385.955px", "-97.5px -31.034px"], [-438.25, -425.52, "-195px -354.921px", "-195px 0px"], [-340.75, -440.12, "-292.5px -369.525px", "-292.5px -14.605px"], [-243.25, -475.72, "-390px -405.125px", "-390px -50.204px"], [-145.75, -535.96, "-487.5px -465.37px", "-487.5px -110.449px"], [-48.25, -646.41, "-585px -575.817px", "-585px -220.896px"]];
  // The innermost right strip ends exactly on the centre line, so it also draws its right edge (the centre line).
  const strip = (side) => ([x, b, m1, m2]) => `<span class="ai-bg__strip ai-bg__strip--${side}${side === "r" && x === -48.25 ? " ai-bg__strip--mid" : ""}" style="--x:${x}px;--b:${b}px;--m1:${m1};--m2:${m2}"></span>`;
  $("aiBgLines").innerHTML = L.map(strip("l")).join("") + R.map(strip("r")).join("");

  // Stretch the 1184×704 Figma background to the stage's full width and height
  const bgEl = $("aiBg"), bgArt = $("aiBgArt");
  let bgFrozen = false;
  new ResizeObserver(([e]) => {
    const { width, height } = e.contentRect;
    if (bgFrozen || !width || !height) return;
    bgEl.style.setProperty("--ai-bg-sx", (width / 1184).toFixed(4));
    bgEl.style.setProperty("--ai-bg-sy", (height / 704).toFixed(4));
  }).observe(bgEl);

  // Sidebar collapse: resizing the background every frame re-rasterizes its masks, blends and SVGs (~70ms a frame).
  // While the rail animates, the box is frozen at its wider size, anchored right, and the art follows the stage with
  // a composited transform only; the normal layout comes back once the transition ends.
  cb.addEventListener("click", () => {
    if (bgFrozen || !bgEl.clientWidth) return;
    const startW = bgEl.clientWidth, h = bgEl.clientHeight, oldSide = $("app").querySelector(".sidebar").getBoundingClientRect().width;
    const t = app.getAnimations().find((a) => a.transitionProperty === "grid-template-columns");
    if (!t) return;
    const endW = startW + oldSide - (parseFloat(getComputedStyle(app).getPropertyValue("--sidebar-w")) || oldSide);
    const W = Math.max(startW, endW);
    bgFrozen = true;
    bgEl.style.left = "auto"; bgEl.style.width = `${W}px`;
    bgArt.style.willChange = "transform";
    let raf;
    const follow = () => {
      const w = stage.clientWidth;
      bgArt.style.transform = `translateX(${(W - w) / 2}px) scale(${w / 1184}, ${h / 704})`;
      raf = requestAnimationFrame(follow);
    };
    follow();
    const done = () => {
      cancelAnimationFrame(raf);
      bgFrozen = false;
      bgEl.style.left = bgEl.style.width = bgArt.style.transform = bgArt.style.willChange = "";
      // The box may end at the frozen size, so the observer won't fire: set the scale here.
      bgEl.style.setProperty("--ai-bg-sx", (bgEl.clientWidth / 1184).toFixed(4));
      bgEl.style.setProperty("--ai-bg-sy", (bgEl.clientHeight / 704).toFixed(4));
    };
    t.finished.then(done, done);
  });

  function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]); }

  renderChats();
  openChat(null);
})();
