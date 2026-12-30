// "So what is it?" and "Can it do that?" on the home page. Everything here is pretend and stays in the page: no microphone, no requests.
"use strict";
(function tour() {
  const box = $("[data-tour]"), tabs = $$("[role=tab]", box), TONE = ["--yellow", "--pink", "--green", "--orange", "--pink", "--yellow"];

  /* ---------- tabs ---------- */
  function open(tab, focus) {
    tabs.forEach((t, i) => {
      const on = t === tab;
      t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      if (on) box.style.setProperty("--tone", `var(${TONE[i]})`);
    });
    if (focus) tab.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => open(t));
    t.addEventListener("keydown", e => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault(); open(tabs[(to + tabs.length) % tabs.length], true);
    });
  });

  /* ---------- fix ---------- */
  const fixer = $("[data-fixer]"), bars = $$("i", fixer), told = $("[data-told]"), check = $("[data-check]");
  const set = v => bars.forEach((b, i) => b.style.setProperty("--v", v[i]));
  let stage = 0;
  set([92, 71, 38]);
  check.addEventListener("click", async () => {
    if (check.disabled) return;
    if (stage === 0) {
      check.disabled = true; told.textContent = "Measuring…";
      for (const v of [[60, 80, 20], [97, 55, 60], [84, 74, 30], [92, 71, 38]]) { set(v); await wait(420); }
      fixer.children[0].classList.add("hot"); told.textContent = "Backup Buddy keeps the processor busy. It started with Windows and nobody is using it."; check.textContent = "Fix it"; stage = 1;
    } else if (stage === 1) {
      fixer.children[0].classList.remove("hot"); fixer.classList.add("fine"); set([9, 44, 6]);
      told.textContent = "Done. It won’t start by itself any more. Changed your mind? Undo it."; check.textContent = "Undo"; stage = 2;
    } else { fixer.classList.remove("fine"); set([92, 71, 38]); told.textContent = "Back to how it was."; check.textContent = "Check this PC"; stage = 0; }
    check.disabled = false;
  });

  /* ---------- ask ---------- */
  const SAYS = {
    loud: "Loud while you play is normal: the fans cool the parts that are busy. Loud while you do nothing isn’t. Want me to look for an app that’s working in the background?",
    blue: "Windows wrote down why. I can read that note and tell you in plain words. Has anything new been installed this week?",
    wifi: "Let’s see which half is slow. I’ll time the way to your router first, that takes five seconds. If that part is fine, it’s your internet provider." };
  const log = $("[data-log]");
  let talk = 0;
  $$("[data-q]").forEach(b => b.addEventListener("click", async () => {
    const mine = ++talk, q = document.createElement("p"), a = document.createElement("p");
    b.classList.add("used"); q.className = "q"; q.textContent = b.textContent; a.className = "a"; a.textContent = "…"; log.replaceChildren(q, a);
    await wait(500); if (mine !== talk) return;
    a.textContent = SAYS[b.dataset.q];
  }));

  /* ---------- talk ---------- */
  const mic = $("[data-mic]"), heard = $("[data-heard]"), LINES = [["Set a timer for ten minutes.", "Ten minutes, starting now."], ["What’s eating my disk space?", "Mostly your Downloads folder. Want to see the biggest files?"], ["Open my calendar app.", "It’s open."]];
  let line = 0, speaking = false;
  mic.addEventListener("click", async () => {
    if (speaking) return;
    speaking = true; mic.classList.add("on"); heard.textContent = "“";
    const [you, back] = LINES[line++ % LINES.length];
    for (const word of you.split(" ")) { await wait(230); heard.textContent += (heard.textContent === "“" ? "" : " ") + word; }
    heard.textContent += "”"; await wait(700);
    mic.classList.remove("on"); heard.textContent = back; speaking = false;
  });

  /* ---------- plan ---------- */
  const planner = $("[data-planner]"), planned = $("[data-planned]"), WEEK = { gym: [1, 4, "Gym 18:00", "Gym, every Monday at 18:00. I’ll remind you ten minutes before."], dentist: [5, 2, "Dentist 10:30", "Dentist on Friday at 10:30. Good luck."], movie: [6, 3, "Movie 20:00", "Movie night on Saturday at 20:00. You have nothing else that evening."] };
  $$("[data-add]").forEach(b => b.addEventListener("click", () => {
    const [day, row, name, text] = WEEK[b.dataset.add], there = $(`[data-item="${b.dataset.add}"]`, planner);
    b.classList.toggle("used", !there);
    if (there) { there.remove(); planned.textContent = "Taken out again."; return; }
    const s = document.createElement("span"); s.dataset.item = b.dataset.add; s.textContent = name; s.style.gridColumn = day; s.style.gridRow = row; planner.insertBefore(s, planned); planned.textContent = text;
  }));

  /* ---------- draw ---------- */
  const paint = $("[data-paint]"), NS = "http://www.w3.org/2000/svg";
  const shape = (tag, set) => { const e = document.createElementNS(NS, tag); for (const k in set) e.setAttribute(k, set[k]); return e; };
  const PLACE = {
    moon: () => [["rect", { width: 320, height: 240, fill: "#141414" }], ["circle", { cx: 160, cy: 340, r: 190, fill: "#D9D9D9" }], ["circle", { cx: 80, cy: 205, r: 14, fill: "#BDBDBD" }], ["circle", { cx: 236, cy: 196, r: 9, fill: "#BDBDBD" }], ["circle", { cx: 262, cy: 52, r: 24, fill: "#1F5BFF" }], ...[[40, 40], [96, 78], [190, 28], [222, 104], [58, 128], [300, 132]].map(([cx, cy]) => ["circle", { cx, cy, r: 2.6, fill: "#fff" }])],
    sea: () => [["rect", { width: 320, height: 240, fill: "#FF8CC6" }], ["circle", { cx: 236, cy: 92, r: 38, fill: "#FFC91F" }], ["rect", { y: 128, width: 320, height: 70, fill: "#1F5BFF" }], ["path", { d: "M0 198q40-22 80 0t80 0t80 0t80 0v42H0z", fill: "#FFC91F" }]],
    city: () => [["rect", { width: 320, height: 240, fill: "#1F5BFF" }], ...[[8, 96, 54], [70, 60, 44], [206, 82, 50], [264, 44, 48]].map(([x, y, width]) => ["rect", { x, y, width, height: 200, fill: "#141414" }]), ...[[20, 112], [40, 136], [82, 78], [98, 104], [218, 100], [238, 126], [276, 62], [294, 88], [276, 116]].map(([x, y]) => ["rect", { x, y, width: 9, height: 12, fill: "#FFC91F" }]), ["rect", { y: 206, width: 320, height: 34, fill: "#2C2C2C" }]] };
  const cat = () => [["path", { d: "M124 206V126L130 96L148 112H172L190 96L196 126V206Z", fill: "#FF8A1F", stroke: "#FF8A1F", "stroke-width": 10, "stroke-linejoin": "round" }], ["path", { d: "M198 198c34 0 34-46 12-52", fill: "none", stroke: "#FF8A1F", "stroke-width": 13, "stroke-linecap": "round" }], ["ellipse", { cx: 146, cy: 138, rx: 4.5, ry: 8, fill: "#141414" }], ["ellipse", { cx: 174, cy: 138, rx: 4.5, ry: 8, fill: "#141414" }], ["path", { d: "M153 154q7 7 14 0", fill: "none", stroke: "#141414", "stroke-width": 4, "stroke-linecap": "round" }]];
  const spook = () => [["use", { href: "img/brand.svg#ghost", x: 104, y: 88, width: 112, height: 124, color: "#fff" }], ["rect", { x: 125, y: 109, width: 70, height: 39, rx: 17.5, fill: "#141414" }], ["rect", { x: 143, y: 119, width: 8, height: 18, rx: 4, fill: "#3DF0B0" }], ["rect", { x: 169, y: 119, width: 8, height: 18, rx: 4, fill: "#3DF0B0" }]];
  const now = { hero: "ghost", place: "moon" }, PLACES = { moon: "on the moon", sea: "at the sea", city: "in the city" };
  function draw() {
    paint.replaceChildren(...[...PLACE[now.place](), ...(now.hero === "cat" ? cat() : spook())].map(([tag, set]) => shape(tag, set)));
    paint.setAttribute("aria-label", `A drawn ${now.hero} ${PLACES[now.place]}`);
  }
  for (const kind of ["hero", "place"]) { const all = $$(`[data-${kind}]`, box); all.forEach(b => b.addEventListener("click", () => { now[kind] = b.dataset[kind]; all.forEach(o => o.setAttribute("aria-pressed", o === b)); draw(); })); }
  draw();

  /* ---------- code ---------- */
  const lines = $("[data-lines]"), go = $("[data-write]"), apply = $("[data-apply]"), count = $("[data-count]"), NEW = ['<button id="b">Clicked 0 times</button>', "<script>", "  let n = 0;", "  b.onclick = () =>", "    b.textContent = `Clicked ${++n} times`;", "</script>"];
  let clicks = 0;
  const line1 = () => { const s = document.createElement("span"); s.textContent = "<h1>My shop</h1>"; return s; };
  go.addEventListener("click", async () => {
    if (go.disabled) return;
    go.disabled = true; apply.hidden = count.hidden = true; clicks = 0; count.textContent = "Clicked 0 times"; lines.replaceChildren(line1());
    for (const text of NEW) { await wait(260); const s = document.createElement("span"); s.className = "new"; s.textContent = text; lines.append(s); }
    go.disabled = false; go.textContent = "Write it again"; apply.hidden = false;
  });
  apply.addEventListener("click", () => { apply.hidden = true; $$(".new", lines).forEach(s => s.classList.remove("new")); count.hidden = false; count.focus({ preventScroll: true }); });
  count.addEventListener("click", () => { clicks++; count.textContent = `Clicked ${clicks} time${clicks === 1 ? "" : "s"}`; });
})();

/* ---------- can it do that? ---------- */
(function can() {
  // [verdict, question, answer, other words for it]
  const ALL = [
    ["yes", "Find out why my PC is slow?", "It measures what’s busy and names the app.", "lag laggy freeze freezing stutter fps performance speed game games gaming fortnite"],
    ["yes", "Fix my sound?", "It goes through your sound step by step until you hear something.", "audio speaker headphones headset mute volume microphone mic quiet"],
    ["yes", "Explain a blue screen or a crash?", "It reads what Windows wrote down and says it in plain words.", "crashes bsod restart error code turned off"],
    ["yes", "Fix my Wi-Fi?", "It looks at your signal, your router and your connection, and says which one is the problem.", "wifi internet router ping network connection slow fix"],
    ["yes", "Free up space?", "It shows what’s big and clears temporary files. Your own files stay.", "disk full storage clean cleanup drive space temp"],
    ["yes", "Work without the internet?", "Chat, checks and voice do, once they’re set up.", "offline plane no connection"],
    ["yes", "Run on a normal laptop?", "Windows 11 and 8 GB of memory are enough for the small AI.", "potato old weak cheap requirements ram gb slow pc computer"],
    ["yes", "Tell me what changed?", "It lines up your crashes with the apps, updates and drivers of that week.", "update driver installed history since broke broken yesterday"],
    ["yes", "Open apps and change settings?", "Say it to Overdrive: “open Spotify”, “make it dark”, “volume to 30”.", "overdrive control launch start brightness dark mode music play spotify skydive agent"],
    ["yes", "Listen and talk back?", "Out loud or typed, your choice.", "voice speak speech microphone hands free dictate dictation read aloud"],
    ["yes", "Fix my writing?", "Spelling, shorter, friendlier, more formal, or in another language.", "grammar spelling translate translation text essay rewrite homework"],
    ["yes", "Plan my week?", "Say “dentist on Friday at 10:30” and it’s in.", "planner calendar reminder remind schedule task todo timer alarm diary"],
    ["yes", "Make pictures?", "Yes, with a good graphics card and a separate download.", "image images art draw drawing photo generate wallpaper"],
    ["yes", "Write code?", "It changes files in a folder you pick. You see every line first.", "program programming coding website script developer app python"],
    ["yes", "Be used without a mouse, or with a screen reader?", "It works from the keyboard. There’s big text, strong contrast and easy reading too.", "accessible accessibility blind narrator keyboard large font dyslexia disability"],
    ["ask", "Send an email?", "It writes it. You press send.", "mail gmail message whatsapp discord reply write text friend"],
    ["ask", "Read my inbox?", "Only after you connect it. The password stays on your PC.", "mail email gmail check inbox password"],
    ["ask", "Delete files?", "It asks every time, and says which ones.", "remove trash bin erase delete"],
    ["ask", "Turn my PC off when a download is done?", "Say it to Overdrive. You get time to stop it.", "shutdown shut down sleep restart steam later"],
    ["ask", "Look at my screen?", "One screenshot when you ask in chat. Overdrive looks while it works, and shows that it does.", "see watch screenshot share view record recording"],
    ["no", "Repair broken hardware?", "It can tell you which part to look at. The screwdriver is yours.", "fan broken cable power supply graphics card dead repair hardware screen cracked"],
    ["no", "Pay for something by itself?", "Never. Buying, passwords and signing in are always yours.", "buy money order shop bank purchase login password sign"],
    ["no", "Replace my antivirus?", "Keep Windows Security on. Stormrix works next to it.", "virus viruses remove malware hacked security protect defender scam"],
    ["no", "Cheat in games?", "No. It stays out of games that watch for that.", "aimbot hack esp cheats fortnite valorant"],
    ["no", "Spy on somebody?", "No. No hidden recording, no secret watching.", "girlfriend boyfriend wife husband partner kids people track location hack listen secretly spying"],
    ["no", "Send my chats to you?", "We never get them. They’re encrypted on your PC.", "privacy private data collect sell read tracking who can see safe secure steal leak company"],
    ["no", "Run on a Mac or a phone?", "Windows 11 only for now.", "macos macbook apple iphone ipad android linux mobile chromebook windows 10 11 old version"],
    ["no", "Always be right?", "No AI is. It shows what it measured, so you can check.", "wrong mistake mistakes accurate trust correct truth"]];
  const WORD = { yes: "Yes.", ask: "You say.", no: "No." }, SKIP = new Set("can it do find get does a an the my me i you your to for of on in is with and or if when that this what be make please stormrix app computer pc".split(" "));
  const form = $("[data-can]"), field = $("input", form), out = $("[data-answers]");
  const cut = text => text.toLowerCase().replace(/wi-fi/g, "wifi").replace(/e-mail/g, "email").split(/[^a-z0-9]+/).filter(w => w.length > 1 && !SKIP.has(w));
  const BOOK = ALL.map(a => ({ a, ask: cut(a[1]), more: cut(a[3]) }));
  const near = (w, list) => list.reduce((best, x) => Math.max(best, x === w ? 3 : w.length > 2 && x.startsWith(w) ? 2 : w.length > 4 && x.length > 3 && w.startsWith(x) ? 2 : 0), 0);
  function find(text) {
    const words = cut(text);
    const hits = words.map(w => BOOK.map(b => Math.max(near(w, b.ask) * 1.4, near(w, b.more)))), rare = hits.map(h => h.filter(x => x).length || 1);      // a word that fits everywhere says little
    const all = BOOK.map((b, i) => ({ a: b.a, s: hits.reduce((s, h, w) => s + h[i] / rare[w], 0) })).filter(x => x.s).sort((x, y) => y.s - x.s);
    return all.filter(x => x.s > all[0].s * .55).slice(0, 3).map(x => x.a);
  }
  let shown = "";
  function show(list) {
    const key = list.map(a => a[1]).join();
    if (key === shown) return;
    shown = key;
    out.replaceChildren(...list.map(([kind, ask, text], i) => {
      const card = document.createElement("article"), h = document.createElement("h3"), b = document.createElement("b"), p = document.createElement("p");
      card.className = kind; card.style.setProperty("--n", i); b.textContent = ask; p.textContent = text; card.append(h, b, p); window.epicoWrite(h, WORD[kind]);
      return card;
    }));
  }
  const some = () => ["yes", "ask", "no"].map(k => { const all = ALL.filter(a => a[0] === k); return all[Math.floor(Math.random() * all.length)]; });
  field.addEventListener("input", () => {
    if (!cut(field.value).length) return;
    const got = find(field.value);
    show(got.length ? got : [["no", "I don’t know that one.", "Probably not yet. Ask us on the Support page, or try other words.", ""]]);
  });
  form.addEventListener("submit", e => { e.preventDefault(); field.dispatchEvent(new Event("input")); });
  $("[data-dice]").addEventListener("click", () => { field.value = ""; show(some()); });
  show([ALL[0], ALL[15], ALL[20]]);
})();
