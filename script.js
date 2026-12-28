const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (q) => document.querySelector(q);

// ---------- Art ----------

const art = {};
const names = ["ufo", "founder", "mug", "laptop", "boba",
  "alice", "bento", "miso", "bob", "cat-lift", "cow-lift"];
const loadArt = Promise.all(names.map((n) => new Promise((done) => { const img = new Image(); img.onload = img.onerror = done; img.src = `art/${n}.png`; art[n] = img; })));

const dice = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- Office furniture, standing on y ----------

const kit = (c) => {
  const R = (color, x, y, w, h) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const put = (n, x, y) => { if (art[n]?.naturalWidth) c.drawImage(art[n], Math.round(x), Math.round(y)); };
  const glow = (x, y, r, color) => { for (let i = 3; i > 0; i--) { c.fillStyle = color; const s = Math.round((r * i) / 3); c.fillRect(Math.round(x) - s, Math.round(y) - Math.round(s * 0.7), s * 2, Math.round(s * 1.4)); } };
  const desk = (x, y) => {
    glow(x + 12, y - 16, 13, "rgba(240,150,60,.09)");
    R("#305074", x, y - 10, 26, 2); R("#3d6695", x, y - 10, 26, 1); R("#1c3146", x + 1, y - 8, 2, 8); R("#1c3146", x + 23, y - 8, 2, 8); R("#243d57", x + 15, y - 8, 8, 7); R("#a8742c", x + 18, y - 5, 2, 1);
    R("#080e15", x + 6, y - 21, 13, 9); R("#1e334a", x + 7, y - 20, 11, 7); R("#080e15", x + 11, y - 12, 3, 2);
    // Quarterly results
    [0, 1, 1, 2, 3, 3, 4, 5].forEach((d, i) => R("#f0a050", x + 8 + i, y - 19 + d, 1, 1));
    R("#e8dcd0", x + 21, y - 13, 3, 3);
  };
  const chair = (x, y) => { R("#0b1520", x, y - 14, 2, 9); R("#0b1520", x, y - 6, 8, 2); R("#20354b", x + 3, y - 4, 2, 3); R("#20354b", x, y - 1, 8, 1); };
  const cabinet = (x, y) => { R("#34485d", x, y - 24, 12, 24); R("#49617a", x, y - 24, 12, 1); for (const d of [0, 8, 16]) { R("#1c2c3d", x + 1, y - 23 + d, 10, 1); R("#a8742c", x + 5, y - 19 + d, 3, 1); } R("#e8dcd0", x + 8, y - 26, 5, 2); R("#e8dcd0", x + 10, y - 17, 4, 1); };
  const rack = (x, y) => { glow(x + 7, y - 20, 14, "rgba(240,150,60,.08)"); R("#080e15", x, y - 38, 14, 38); R("#1a2b3d", x, y - 38, 14, 1); for (let i = 0; i < 8; i++) { R("#12202f", x + 1, y - 36 + i * 4, 12, 3); R(i % 3 ? "#ff9d3c" : "#bfe4f6", x + 2, y - 35 + i * 4, 1, 1); R(i % 2 ? "#ff9d3c" : "#1e334a", x + 4, y - 35 + i * 4, 1, 1); R("#283e55", x + 7, y - 35 + i * 4, 5, 1); } };
  const cooler = (x, y) => { R("#6696b6", x + 1, y - 22, 6, 8); R("#e6f0f6", x + 2, y - 20, 1, 4); R("#426a84", x + 1, y - 15, 6, 1); R("#b8b0b8", x, y - 14, 8, 14); R("#8a808e", x, y - 14, 1, 14); R("#0b1520", x + 2, y - 11, 4, 3); R("#6696b6", x + 3, y - 7, 1, 3); };
  const plant = (x, y) => { R("#305176", x, y - 6, 8, 6); R("#3c6594", x, y - 6, 8, 1); R("#4c4030", x + 3, y - 14, 1, 8); R("#5c5038", x + 1, y - 13, 2, 1); R("#5c5038", x, y - 12, 1, 3); R("#5c5038", x + 5, y - 15, 2, 1); R("#5c5038", x + 7, y - 14, 1, 4); R("#5c5038", x + 9, y - 1, 2, 1); };
  const notes = (x, y, w, h) => { const r = dice(47); for (let i = 0; i < w; i += 6) for (let j = 0; j < h; j += 6) if (r() > 0.18) { R(["#f4bc6c", "#e8894a", "#bfe4f6", "#e6f0f6"][Math.floor(r() * 4)], x + i, y + j + Math.floor(r() * 2), 4, 4); R("#2a4058", x + i + 1, y + j + 2, 2, 1); } };
  const lamp = (x, y, w) => { R("#ffe6bc", x, y, w, 2); R("#7a6a54", x, y - 1, w, 1); for (let i = 0; i < 12; i += 3) { c.fillStyle = "rgba(255,206,140,.05)"; c.fillRect(Math.round(x - i), y + 2, Math.round(w + i * 2), 12 + i * 2); } };
  const wall = (x, y, w, h, tone = "#13263a") => { R(tone, x, y, w, h); for (let i = 0; i < w; i += 22) R("rgba(0,0,0,.2)", x + i, y, 1, h); R("rgba(0,0,0,.22)", x, y + h - 9, w, 9); };
  return { R, put, glow, desk, chair, cabinet, rack, cooler, plant, notes, lamp, wall };
};

// Real text for a sign, centered on x
const SIGNS = { family: ["We are a family", "red"], watching: ["Bob sees you", "red"] };
function hang(name, x, y) {
  const el = document.createElement("span");
  el.className = `sign ${SIGNS[name][1]}`;
  el.textContent = SIGNS[name][0];
  el.style.left = `${x * PX}px`;
  el.style.top = `${y * PX}px`;
  labels.append(el);
}

// ---------- The office, and the hole in its floor ----------

const NIGHT = ["#2b4566", "#324d6f", "#395578", "#415e80", "#496688", "#527090", "#5c7997"];
const scene = $("#scene"), view = $("#drop"), v = view.getContext("2d");
const back = document.createElement("canvas"), labels = $("#labels");
let W, H, PX, floor, mid, hole;

function buildOffice() {
  const box = scene.getBoundingClientRect();
  PX = box.width < 560 ? 3 : 4;
  W = view.width = back.width = Math.ceil(box.width / PX);
  H = view.height = back.height = Math.ceil(box.height / PX);
  mid = W / 2;
  floor = Math.ceil(($(".intro").getBoundingClientRect().bottom - box.top) / PX) + 42;
  hole = Math.min(54, mid - 10);
  const c = back.getContext("2d"), k = kit(c), { R } = k, r = dice(13);
  labels.querySelectorAll(".sign").forEach((el) => el.remove());

  // Open night under the building
  R(NIGHT[0], 0, 0, W, H);
  for (let i = 0; i < (W * (H - floor)) / 420; i++) R(r() < 0.3 ? "#ffffff" : "#a9c2d8", r() * W, floor + 14 + r() * (H - floor), 1, 1);

  // One floor of the office
  k.wall(0, 0, W, floor, "#1d3856");
  R("#081628", 0, 0, W, 3); R("#3a5776", 0, 3, W, 1);
  R("#24405e", 0, floor - 3, W, 3);
  for (const x of W > 300 ? [0.06, 0.3, 0.7, 0.94] : [0.2, 0.8]) k.lamp(W * x - 14, 5, 28);
  const side = mid - hole - 6;
  if (W > 300) {
    const px = Math.round(W - side * 0.52 - 31);
    k.glow(px + 31, 44, 48, "rgba(240,150,60,.07)");
    k.put("founder", px, 14);
    R("#ff9d3c", px + 32, 34, 1, 1); R("#ff9d3c", px + 38, 34, 1, 1);
    hang("watching", px + 31, 78);
    hang("family", side * 0.5, 16);
    k.notes(Math.round(side * 0.5 - 34), 32, 70, 30);
  }
  // Furniture as far as the hole
  const wide = { desk: 32, chair: 13, cabinet: 18, rack: 20, cooler: 14, plant: 15 };
  const row = (items, from, dir, room) => { let used = 0; for (const it of items) { if (used + wide[it] > room) continue; const x = dir > 0 ? from + used : from - used - wide[it]; k[it](Math.round(x), floor); used += wide[it]; } };
  row(["plant", "desk", "chair", "cooler", "cabinet"], 4, 1, side);
  row(["rack", "rack", "desk", "cooler"], W - 2, -1, side);

  // Floor slab, snapped off around the hole, with the wiring hanging out
  for (const d of [-1, 1]) {
    for (let y = 0; y < 10; y++) {
      const edge = Math.round(hole + [0, 2, 1, 4, 3, 6, 5, 8, 7, 10][y] + (d > 0 ? y % 3 : 0)), x0 = d < 0 ? 0 : mid + edge, w = mid - edge;
      R(y === 0 ? "#4c7196" : y < 3 ? "#2b4a6c" : y < 8 ? "#16304c" : "#081628", x0, floor + y, w, 1);
    }
    for (let i = 0; i < 4; i++) R("#899aac", mid + d * (hole - 2 + i) - (d < 0 ? 0 : 1), floor + 4, 1, 1);
    // Wires, one of them still live
    [[14, 16, "#060b11"], [22, 11, "#e8893a"], [30, 20, "#060b11"]].forEach(([dx, len, color]) => { for (let i = 0; i < len; i++) R(color, mid + d * (hole + dx - Math.round(Math.sin(i / 5) * 2)), floor + 9 + i, 1, 1); });
    // Hazard tape. Facilities did what they could.
    for (let i = 0; i < 3; i++) R(i % 2 ? "#0a141e" : "#f0a23c", mid + d * (hole + 5) + i * d * 3 - 1, floor - 9, 3, 2);
    R("#acb9c8", mid + d * (hole + 4), floor - 11, 1, 11); R("#acb9c8", mid + d * (hole + 13), floor - 11, 1, 11);
  }
}

// ---------- Everyone in the beam ----------

// A spot in the beam: across (-1 to 1) and down (0 to 1). Bob is too heavy to go all the way up, so Bob stays.
const CAST = [
  { name: "bob", sheet: "bob", yell: "Synergyyyy!", at: [0.5, 0.15], stays: true },
  { name: "alice", sheet: "alice", yell: "Not another rounddd!", at: [-0.5, 0.2] },
  { name: "bento", sheet: "bento", yell: "It worked locallyyy!", at: [-0.62, 0.56] },
  { name: "miso", sheet: "miso", yell: "My teaaaa!", at: [0.2, 0.62] },
  { name: "cow", sheet: "cow-lift", yell: "Moo. Moo.", at: [0.68, 0.92] },
  { name: "cat", sheet: "cat-lift", yell: "Nyaaargh!", at: [-0.6, 0.9] },
];
const THINGS = [
  { sheet: "mug", at: [1.3, 0.3] }, { sheet: "laptop", at: [-1.15, 0.3] }, { sheet: "boba", at: [1.1, 0.62] },
  { card: "Can it pop more?", tone: "pop", at: [-2.5, 0.12] }, { card: "Is it done yet?", tone: "done", at: [2.1, 0.4] }, { card: "Got a minute?", tone: "minute", at: [-1.9, 0.72] },
];
const ship = { x: 0, y: 0, bump: 0 };
let crew = [], sparks = [];

const label = (cls, text = "") => { const el = document.createElement("span"); el.className = cls; el.textContent = text; el.style.visibility = "hidden"; labels.append(el); return el; };
const shout = label("say");
for (const f of THINGS) if (f.card) f.el = label(`card ${f.tone}`, f.card);

const halfMax = () => Math.min(60, mid - 3);
// How wide the beam is at a height
const half = (y) => Math.min(halfMax(), 12 + Math.max(0, y - (floor + 46)) * 0.62);
const spot = (f) => { const top = floor + 68, y = top + (H - 20 - top) * f.at[1]; return [ship.x + f.at[0] * half(y) * 0.8, y]; };

function start() {
  ship.x = mid;
  ship.y = floor + 40;
  sparks = [];
  // Most of the office is already out there when the page opens
  crew = [...THINGS, ...CAST].map((f, i) => {
    const [x, y] = spot(f), late = f.name === "alice" || f.name === "bento" || f.sheet === "mug";
    return { ...f, person: Boolean(f.name), state: "float", x, y, vy: 0, age: 0, beat: 1.5 + (i % 4) * 0.22, phase: i * 1.7, hold: 5 + ((i * 5) % 12) * 1.4, stretch: 0, wait: late ? 0.1 + (i % 3) * 0.9 : 0 };
  });
}

function leave(f) {
  const dir = f.at[0] < 0 ? 1 : -1;
  Object.assign(f, { dir, vy: 0, turn: 0, spin: 0.5 + Math.random() * 0.3, age: 0, stretch: 0, hold: 9 + Math.random() * 10 });
  // People run for it and miss the hole. Things just slide in.
  if (f.person) Object.assign(f, { state: "run", x: dir > 0 ? mid - hole - 74 : mid + hole + 74, y: floor - 18 });
  else Object.assign(f, { state: "fall", x: mid - dir * (hole - 14), y: floor - 6 });
}

function step(dt, now) {
  ship.x = mid + Math.sin(now * 0.6) * 3;
  ship.y = floor + 40 + Math.sin(now * 1.7) * 2;
  ship.bump = Math.max(0, ship.bump - dt * 4);
  for (const f of crew) {
    if (f.wait > 0) { f.wait -= dt; if (f.wait <= 0) leave(f); continue; }
    f.age += dt;
    const [sx, sy] = spot(f);
    if (f.state === "run") {
      f.x += f.dir * 62 * dt;
      if (Math.abs(f.x - mid) < hole - 6) { f.state = "fall"; f.age = 0; f.vy = -34; }
    } else if (f.state === "fall") {
      f.vy = Math.min(78, f.vy + 95 * dt);
      f.y += f.vy * dt;
      // The beam catches them once they are level with their spot
      if (f.y > sy - 6) { f.state = "float"; f.age = 0; }
    } else if (f.state === "float") {
      // Up, down, up, down, going nowhere
      const y = sy + Math.sin(now * f.beat + f.phase) * (f.stays ? 12 : f.person ? 9 : 5);
      f.vy += ((y - f.y) * 20 - f.vy * 5) * dt;
      f.y += f.vy * dt;
      f.x += (sx + Math.sin(now * 0.9 + f.phase) * 5 - f.x) * Math.min(1, dt * 2.2);
      // One at a time goes all the way up
      if (!f.stays && f.age > f.hold && !crew.some((o) => o.state === "lift" && !(o.wait > 0))) { f.state = "lift"; f.vy = 20; }
    } else {
      f.vy = Math.max(-100, f.vy - 110 * dt);
      f.y += f.vy * dt;
      f.x += (ship.x - f.x) * Math.min(1, dt * 5);
      f.stretch = Math.max(0, Math.min(1, 1 - (f.y - ship.y) / 40));
      if (f.y < ship.y + 8) { f.wait = 0.6 + Math.random() * 1.6; ship.bump = 1; for (let i = 0; i < 8; i++) sparks.push({ x: f.x, y: ship.y + 10, vx: (Math.random() - 0.5) * 70, vy: Math.random() * 40, life: 0.5, color: i % 2 ? "#bfe4f6" : "#ffffff" }); }
    }
  }
  for (const b of sparks) { b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 90 * dt; }
  sparks = sparks.filter((b) => b.life > 0);
}

const place = (el, x, y, size = 1) => { el.style.visibility = "visible"; el.style.transform = `translate(${(x * PX).toFixed(1)}px, ${(y * PX).toFixed(1)}px) translate(-50%, -50%) scale(${size.toFixed(2)})`; };

function paint(now) {
  const { R } = kit(v);
  v.drawImage(back, 0, 0);
  // A bad tube flickers, and so does the live wire
  if (!calm && Math.sin(now * 23) * Math.sin(now * 3.1) > 0.55) R("rgba(4,12,26,.2)", 0, 4, mid - hole, floor - 4);
  if (!calm && Math.sin(now * 17) * Math.sin(now * 2.3) > 0.6) for (const [dx, dy] of [[0, 0], [-2, 1], [2, 2], [0, 3]]) R("#ffd694", mid + hole + 22 + dx, floor + 20 + dy, 1, 1);
  // Paperwork and crumbs keep coming down
  for (let i = 0; i < 16; i++) { const p = (i * 0.618 + (calm ? 0 : now * (0.07 + (i % 4) * 0.02))) % 1, x = mid + Math.sin(i * 5.1) * hole * 0.95 + Math.sin(now * 1.6 + i) * 5, y = floor + 2 + p * (H - floor); if (i % 3) R(i % 2 ? "#e8dcd0" : "#d2d9e0", x, y, Math.sin(now * 3 + i) > 0 ? 4 : 3, Math.sin(now * 3 + i) > 0 ? 2 : 4); else R("#3a5776", x, y, 2, 2); }

  // Beam
  const top = Math.round(ship.y) + 6;
  for (let y = top; y < H; y++) {
    const f = Math.floor(((y - top) / (H - top)) * 10) / 10, h = Math.round(half(y));
    R(`rgba(${168 - f * 22},${214 - f * 14},${240 - f * 8},${0.6 - f * 0.24})`, ship.x + (mid - ship.x) * ((y - top) / (H - top)) - h, y, h * 2, 1);
  }
  for (let i = 0; i < 18; i++) { const p = (i * 0.37 + (calm ? 0 : now * 0.2)) % 1, y = H - p * (H - top); R(i % 3 ? "#e2f4ff" : "#ffffff", ship.x + Math.sin(i * 7) * half(y) * 0.85, y, 1, i % 4 ? 1 : 2); }

  for (const f of crew) {
    if (f.el) { if (f.wait > 0 || f.y < floor + 10) f.el.style.visibility = "hidden"; else { const w = f.el.offsetWidth / PX / 2 + 2; place(f.el, Math.max(w, Math.min(W - w, f.x)), f.y, 1 - f.stretch); } continue; }
    const img = art[f.sheet];
    if (f.wait > 0 || !img?.naturalWidth) continue;
    const w = f.person ? 60 : img.naturalWidth, h = img.naturalHeight, sx = f.person ? (Math.floor(now * (f.state === "run" ? 14 : 9) + f.phase * 3) % 8) * 60 : 0;
    v.save();
    v.translate(Math.round(f.x), Math.round(f.y));
    if (f.state === "fall") {
      if (f.vy > 30) for (let i = 0; i < 3; i++) R("rgba(255,255,255,.4)", -8 + i * 8, -34 - ((i * 7 + Math.floor(now * 20)) % 9), 1, 7);
      v.rotate((Math.floor(f.age / f.spin) % 4) * (Math.PI / 2) * (f.dir || 1));
    } else if (f.state === "lift") v.scale(1 - f.stretch * 0.45, 1 + f.stretch * 0.7);
    if (f.state === "run" && f.dir < 0) v.scale(-1, 1);
    v.drawImage(img, sx, 0, w, h, -Math.round(w / 2), -Math.round(h / 2), w, h);
    v.restore();
  }

  // Saucer over everyone it swallows
  const frame = calm ? 0 : Math.floor(now * 2.5) % 4;
  v.drawImage(art.ufo, frame * 66, 0, 66, 34, Math.round(ship.x) - 33, Math.round(ship.y - Math.sin(ship.bump * Math.PI) * 4) - 26, 66, 34);
  for (const b of sparks) R(b.color, b.x, b.y, 1, 1);

  // They take turns shouting
  const people = crew.filter((f) => f.person), turn = now / 3.2, who = people[Math.floor(turn) % people.length];
  if (turn % 1 < 0.7 && who.state === "float" && !(who.wait > 0)) {
    if (shout.textContent !== who.yell) shout.textContent = who.yell;
    const w = shout.offsetWidth / PX / 2 + 3;
    place(shout, Math.max(w, Math.min(W - w, who.x)), who.y - 25);
  } else shout.style.visibility = "hidden";
}

// ---------- The wild, all the way down ----------

const wild = $("#wild");
function buildWild() {
  const page = document.body.getBoundingClientRect(), S = PX;
  const w = wild.width = Math.ceil(page.width / S), h = wild.height = Math.ceil(page.height / S);
  const { R } = kit(wild.getContext("2d")), r = dice(7);
  const y = (el, edge) => Math.round((el.getBoundingClientRect()[edge] - page.top) / S);
  const from = y($("main"), "top"), to = y($(".ground"), "bottom"), at = (i) => from + ((to - from) * i) / NIGHT.length;
  R(NIGHT[0], 0, 0, w, h);
  NIGHT.forEach((color, i) => { R(color, 0, at(i), w, h); if (i) for (let x = 0; x < w; x += 4) R(color, x, at(i) - 2, 2, 2); });
  const words = [...document.querySelectorAll(".file")].map((el) => { const q = el.getBoundingClientRect(); return [(q.left - page.left) / S - 3, (q.top - page.top) / S - 3, (q.right - page.left) / S + 3, (q.bottom - page.top) / S + 3]; });
  for (let i = 0; i < (w * (to - from)) / 420; i++) { const color = r() < 0.3 ? "#ffffff" : "#c0d4e4", sx = r() * w, sy = from + (r() ** 1.3) * (to - from - 60); if (!words.some(([a, b, c, d]) => sx > a && sx < c && sy > b && sy < d)) R(color, sx, sy, 1, 1); }
  // Moon, off to the side, minding its own business
  if (w > 260) { const mx = Math.round(w * 0.16), my = from + 46; for (let dy = -17; dy <= 17; dy++) { const hw = Math.round(Math.sqrt(17.5 * 17.5 - dy * dy)); R("#f4f1e6", mx - hw, my + dy, hw * 2, 1); R("#cfd6da", mx - hw, my + dy, Math.max(2, hw - 9), 1); } for (const [a, b, s] of [[3, -6, 4], [8, 4, 3], [-1, 7, 5]]) R("#cfd6da", mx + a, my + b, s, s - 1); }
  // Hills, then pines, then the meadow
  const ridge = (color, base, size, seed) => { for (let x = 0; x < w; x++) { const up = Math.round(size * (Math.sin(x / 47 + seed) * 0.5 + Math.sin(x / 19 + seed * 2) * 0.22 + 0.8)); R(color, x, base - up, 1, h); } };
  ridge("#2c5078", to - 34, 26, 1); ridge("#1d3e63", to - 20, 20, 4);
  const pine = (x, base, tall) => { for (let i = 0; i < tall; i++) { const hw = Math.floor((i % 6) * 0.7 + i / 5); R(i % 6 > 3 ? "#0f2744" : "#15314f", x - hw, base - tall + i, hw * 2 + 1, 1); } };
  for (let x = 6; x < w; x += 7 + Math.floor(r() * 12)) if (Math.abs(x - w / 2) > halfMax() + 12) pine(x, to + 4, 16 + Math.floor(r() * 26));
  // The same beam, down to the grass
  const bw = halfMax(), m = w / 2;
  for (let i = from; i < to; i++) { const f = Math.floor(((i - from) / (to - from)) * 14) / 14; R(`rgba(146,200,232,${0.36 - f * 0.14})`, m - bw, i, bw * 2, 1); }
}

// ---------- Go ----------

for (const img of document.querySelectorAll("img.prop")) {
  const size = () => { img.style.width = `calc(var(--u) * ${img.naturalWidth})`; };
  if (img.complete) size(); else img.addEventListener("load", size);
}

let clock = 0, last = 0, seen = true;
loadArt.then(() => {
  // Without motion: one still frame
  const still = () => { for (let i = 0; i < 200; i++) { clock += 0.02; step(0.02, clock); } paint(clock); };
  let size = "";
  const build = () => { buildOffice(); buildWild(); if (size !== `${W} ${H}`) { size = `${W} ${H}`; start(); if (calm) still(); } paint(clock); };
  build();
  new ResizeObserver(build).observe(document.body);
  if (calm) return;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(scene);
  requestAnimationFrame(function tick(ms) {
    const dt = Math.min(0.05, (ms - last) / 1000);
    last = ms;
    if (seen) { clock += dt; step(dt, clock); paint(clock); }
    requestAnimationFrame(tick);
  });
});
