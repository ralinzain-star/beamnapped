// Fills the made-up chat and ticks off the practice list. The saucer itself is the same game.js as everywhere else.
(() => {
  const A = globalThis.BeamArt, $ = (id) => document.getElementById(id);
  const person = (skin, hair, hairColor, outfit, topColor, extra = "none") => ({ height: 1, width: 1, head: 1, skin, hair, hairColor, ears: "human", eyes: "dot", outfit, topColor, pantsColor: "#28344a", extra });
  const PEOPLE = {
    Bob: { cfg: A.CAST.boss, back: "#e4d3a8", title: "Chief Everything Officer" },
    Miso: { cfg: person("#e8c0a0", "bob", "#c8442e", "suit", "#4a2844", "boba"), back: "#d8c4cc", title: "Product" },
    Bento: { cfg: person("#a87858", "short", "#2a1c24", "hoodie", "#3c6048", "headphones"), back: "#c4d6c8", title: "Engineering" },
    Olive: { cfg: person("#6e4a3c", "bun", "#2a1c24", "dress", "#8a6a34", "glasses"), back: "#e4d8b8", title: "Design" },
    Alice: { cfg: A.CAST.captain, back: "#cfcbe6", title: "Definitely working" },
    Pip: { cfg: A.CAST.courier, back: "#ecd0bc", title: "Deliveries" },
    Gary: { kind: "cow", back: "#cfdcc0", title: "Interim VP, Grazing" },
    Calendar: { kind: "cat", back: "#c8d4dc", app: true },
  };
  const FEED = [
    { day: "Monday, December 28" },
    ["Bob", "9:00", [["tag", "@channel"], " Good morning, team. Q4 is our most important quarter since Q3. I need the revised deck by end of day. Let us circle back, align, and synergize."], { marks: ["on it 6", "eyes 11"], thread: [["Miso", "Bento", "Olive"], "14 replies"] }],
    ["Miso", "9:04", "Which deck? There are five called final."],
    ["Bento", "9:05", "The one called final_FINAL_v7. Please do not open v8."],
    ["Calendar", "9:10", "Starting in 5 minutes", { event: ["Pre-meeting for the planning meeting", "9:15 to 10:45, Room Pasture, 23 guests"] }],
    ["Olive", "9:12", ["New hero image for the deck. ", ["tag", "@Miso"], " it is a stock photo, I promise."], { shot: true, marks: ["love it 3"] }],
    ["Alice", "9:15", "I have a UFO and a cat with no license. Who wants to skip the meeting?", { marks: ["me 21", "ME 9"] }],
    ["Pip", "9:18", "14 pizzas for a Bob? Reception is empty. The chairs are still spinning. Also why is the sky humming"],
    ["Gary", "9:21", "Moo. Mooooo. Moo, and I cannot stress this enough, moo.", { marks: ["great point 8"] }],
    ["Bento", "9:26", "Attaching the budget. Row 9 is not a typo.", { file: ["q4-budget-final_v7.xls", "Spreadsheet, 2.4 MB"] }],
    ["Bob", "9:30", "Has anyone seen the 9:15 meeting? Not the notes. The room."],
  ];

  const make = (tag, cls, ...kids) => { const el = document.createElement(tag); if (cls) el.className = cls; el.append(...kids); return el; };

  function face({ cfg, kind, back }) {
    const k = make("canvas", "face"), c = k.getContext("2d");
    k.width = k.height = 20;
    c.fillStyle = back;
    c.fillRect(0, 0, 20, 20);
    const top = cfg ? A.personTop(cfg) + 3 : kind === "cow" ? 24 : 18, left = cfg ? -10 : kind === "cow" ? 0 : -6;
    c.drawImage(A.sprite(kind, cfg, 1, "idle"), A.MID + left, A.FOOT - top, 20, 20, 0, 0, 20, 20);
    return k;
  }

  // The "photo" of last night
  function photo() {
    const k = make("canvas", "shot"), c = k.getContext("2d"), put = (color, ...box) => { c.fillStyle = color; c.fillRect(...box); };
    k.width = 150;
    k.height = 60;
    put("#0c242c", 0, 0, 150, 60);
    for (let i = 0; i < 26; i++) put("#3c6068", (i * 47) % 150, (i * 17) % 38, 1, 1);
    for (const x of [8, 24, 38, 116, 130, 146]) for (let r = 0; r < 26; r++) { const half = Math.floor(r / 3) + (r % 4 > 1 ? 1 : 0); put("#1f4458", x - half, 26 + r, half * 2 + 1, 1); }
    put("#7c8052", 0, 50, 150, 10);
    for (let y = 26; y < 53; y++) { const half = 8 + Math.floor((y - 26) * 0.3); put(`rgba(0,${120 + y},140,.7)`, 77 - half, y, half * 2, 1); }
    A.ufo(c, 77, 24, 1, true, { kind: "alien" });
    c.drawImage(A.sprite("cow", null, 1, "lift"), 18, 40, 40, 26, 58, 32, 40, 26);
    k.setAttribute("role", "img");
    k.setAttribute("aria-label", "A saucer with a cat on top lifting a cow from a dark field");
    return k;
  }

  for (const entry of FEED) {
    if (entry.day) { $("feed").append(make("div", "day", entry.day)); continue; }
    const [who, when, words, more = {}] = entry, { title, app } = PEOPLE[who];
    const text = make("div", "text");
    text.append(...(Array.isArray(words) ? words : [words]).map((part) => (Array.isArray(part) ? make("span", ...part) : part)));
    const body = make("div", "", make("div", "", make("span", "who", who), app ? make("span", "app", "APP") : make("span", "title", title), make("span", "when", when)), text);
    if (more.event) body.append(make("div", "event", make("strong", "", more.event[0]), make("div", "", more.event[1]), make("em", "", "Accept"), make("em", "", "Decline")));
    if (more.shot) body.append(photo());
    if (more.file) body.append(make("div", "file", make("i"), make("div", "", make("strong", "", more.file[0]), make("span", "", more.file[1]))));
    if (more.marks) body.append(make("div", "marks", ...more.marks.map((m) => make("span", "", m))));
    if (more.thread) body.append(make("div", "thread", ...more.thread[0].map((n) => face(PEOPLE[n])), make("strong", "", more.thread[1]), "Last reply 2 minutes ago"));
    $("feed").append(make("div", who === "Bob" ? "msg boss" : "msg", face(PEOPLE[who]), body));
  }
  for (const [name, unread] of [["Bob", 9], ["Miso"], ["Bento"], ["Pip", 1], ["Gary"]]) $("dms").append(make("li", unread ? "new" : "", face(PEOPLE[name]), name, ...(unread ? [make("b", "", String(unread))] : [])));
  $("members").append(...["Bob", "Miso", "Alice"].map((n) => face(PEOPLE[n])), make("span", "", "23"));
  $("me").append(face(PEOPLE.Alice));

  // game.js reports here, and only here: this function does not exist on other pages
  globalThis.BeamPractice = (what) => {
    if (what === "closed") $("again").hidden = false;
    const task = document.querySelector(`[data-task="${what}"]`);
    if (!task || task.classList.contains("did")) return;
    task.classList.add("did");
    if (!document.querySelector("#tasks li:not(.did)")) $("done").textContent = installed ? "You are a menace. Now open a real page and click the saucer in your toolbar." : "You are a menace. Install it and go bother a real page.";
  };

  // Photo booth: a made-up coworker to practice on, or a picture of your own
  const booth = $("booth"), mine = $("mine");
  const shoot = async (source, known) => {
    // The saucer may have been sent home
    if (!globalThis.__beamnapped) { $("booth-note").textContent = "The saucer is gone. Call the cat back first."; return; }
    booth.classList.remove("over");
    await globalThis.__beamnapped.fromPhoto(source, known);
  };
  $("use-kevin").addEventListener("click", () => shoot($("kevin"), { name: "Kevin", line: "Per my last emaaail!" }));
  $("use-mine").addEventListener("click", () => mine.click());
  mine.addEventListener("change", () => { const [file] = mine.files; mine.value = ""; if (file) shoot(file); });
  const carries = (e) => e.dataTransfer.types.includes("Files");
  booth.addEventListener("dragover", (e) => { if (carries(e)) { e.preventDefault(); booth.classList.add("over"); } });
  booth.addEventListener("dragleave", (e) => { if (!booth.contains(e.relatedTarget)) booth.classList.remove("over"); });
  booth.addEventListener("drop", (e) => { if (!carries(e)) return; e.preventDefault(); if (e.dataTransfer.files[0]) shoot(e.dataTransfer.files[0]); });

  const installed = location.protocol === "chrome-extension:";
  $("get").hidden = $("how").hidden = installed;
  $("again").addEventListener("click", () => location.reload());
  // The toolbar icon works on this page too
  if (installed) chrome.runtime.onMessage.addListener((message) => {
    if (message !== "toggle") return;
    if (globalThis.__beamnapped) globalThis.__beamnapped.close(); else location.reload();
  });
})();
