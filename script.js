const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (q) => document.querySelector(q);

// ---------- Art ----------

const art = {};
const names = ["ufo", "founder", "mug", "laptop",
  "alice", "bento", "miso", "bob", "pip", "cat-lift", "cow-lift"];
const loadArt = Promise.all(names.map((n) => new Promise((done) => { const img = new Image(); img.onload = img.onerror = done; img.src = `art/${n}.png`; art[n] = img; })));

const dice = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- Office furniture, standing on y ----------

const kit = (c) => {
  const R = (color, x, y, w, h) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const put = (n, x, y) => { if (art[n]?.naturalWidth) c.drawImage(art[n], Math.round(x), Math.round(y)); };
  const glow = (x, y, r, color) => { for (let i = 3; i > 0; i--) { c.fillStyle = color; const s = Math.round((r * i) / 3); c.fillRect(Math.round(x) - s, Math.round(y) - Math.round(s * 0.7), s * 2, Math.round(s * 1.4)); } };
  const desk = (x, y) => {
    glow(x + 12, y - 16, 13, "rgba(240,150,60,.09)");
    R("#3b4a8f", x, y - 10, 26, 2); R("#4a5db4", x, y - 10, 26, 1); R("#242e5b", x + 1, y - 8, 2, 8); R("#242e5b", x + 23, y - 8, 2, 8); R("#2e396e", x + 15, y - 8, 8, 7); R("#a8742c", x + 18, y - 5, 2, 1);
    R("#0e1224", x + 6, y - 21, 13, 9); R("#273160", x + 7, y - 20, 11, 7); R("#0e1224", x + 11, y - 12, 3, 2);
    // Quarterly results
    [0, 1, 1, 2, 3, 3, 4, 5].forEach((d, i) => R("#f0a050", x + 8 + i, y - 19 + d, 1, 1));
    R("#e8dcd0", x + 21, y - 13, 3, 3);
  };
  const chair = (x, y) => { R("#111731", x, y - 14, 2, 9); R("#111731", x, y - 6, 8, 2); R("#293361", x + 3, y - 4, 2, 3); R("#293361", x, y - 1, 8, 1); };
  const cabinet = (x, y) => { R("#414a74", x, y - 24, 12, 24); R("#586394", x, y - 24, 12, 1); for (const d of [0, 8, 16]) { R("#252d51", x + 1, y - 23 + d, 10, 1); R("#a8742c", x + 5, y - 19 + d, 3, 1); } R("#e8dcd0", x + 8, y - 26, 5, 2); R("#e8dcd0", x + 10, y - 17, 4, 1); };
  const rack = (x, y) => { glow(x + 7, y - 20, 14, "rgba(240,150,60,.08)"); R("#0e1224", x, y - 38, 14, 38); R("#222b51", x, y - 38, 14, 1); for (let i = 0; i < 8; i++) { R("#192142", x + 1, y - 36 + i * 4, 12, 3); R(i % 3 ? "#ff9d3c" : "#bfe4f6", x + 2, y - 35 + i * 4, 1, 1); R(i % 2 ? "#ff9d3c" : "#273160", x + 4, y - 35 + i * 4, 1, 1); R("#333d6b", x + 7, y - 35 + i * 4, 5, 1); } };
  const cooler = (x, y) => { R("#8994c7", x + 1, y - 22, 6, 8); R("#e6f0f6", x + 2, y - 20, 1, 4); R("#505fa0", x + 1, y - 15, 6, 1); R("#b8b0b8", x, y - 14, 8, 14); R("#8a808e", x, y - 14, 1, 14); R("#111731", x + 2, y - 11, 4, 3); R("#8994c7", x + 3, y - 7, 1, 3); };
  const plant = (x, y) => { R("#3b4b91", x, y - 6, 8, 6); R("#485cb2", x, y - 6, 8, 1); R("#4c4030", x + 3, y - 14, 1, 8); R("#5c5038", x + 1, y - 13, 2, 1); R("#5c5038", x, y - 12, 1, 3); R("#5c5038", x + 5, y - 15, 2, 1); R("#5c5038", x + 7, y - 14, 1, 4); R("#5c5038", x + 9, y - 1, 2, 1); };
  const notes = (x, y, w, h) => { const r = dice(47); for (let i = 0; i < w; i += 6) for (let j = 0; j < h; j += 6) if (r() > 0.18) { R(["#f3d0b5", "#e8a798", "#cb76a4", "#aa8bbb"][Math.floor(r() * 4)], x + i, y + j + Math.floor(r() * 2), 4, 4); R("#353f6f", x + i + 1, y + j + 2, 2, 1); } };
  const lamp = (x, y, w) => { R("#ffe6bc", x, y, w, 2); R("#7a6a54", x, y - 1, w, 1); for (let i = 0; i < 12; i += 3) { c.fillStyle = "rgba(255,206,140,.05)"; c.fillRect(Math.round(x - i), y + 2, Math.round(w + i * 2), 12 + i * 2); } };
  const wall = (x, y, w, h, tone = "#1b244d") => { R(tone, x, y, w, h); for (let i = 0; i < w; i += 22) R("rgba(0,0,0,.2)", x + i, y, 1, h); R("rgba(0,0,0,.22)", x, y + h - 9, w, 9); };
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

const NIGHT = ["#31558b", "#36588f", "#3d5b95", "#455d9b", "#4d5fa2", "#5561a9", "#5c63af", "#6467b3"];
const scene = $("#scene"), view = $("#drop"), v = view.getContext("2d");
const back = document.createElement("canvas"), labels = $("#labels");
let W, H, PX, floor, mid, hole;

function buildOffice() {
  const box = scene.getBoundingClientRect();
  PX = box.width < 560 ? 3 : 4;
  W = view.width = back.width = Math.ceil(box.width / PX);
  mid = W / 2;
  floor = Math.ceil(($(".intro").getBoundingClientRect().bottom - box.top) / PX) + 42;
  // Just deep enough for the beam to reach its full width, so the first file comes soon
  H = view.height = back.height = floor + 104;
  scene.style.height = `${H * PX}px`;
  hole = Math.min(54, mid - 10);
  const c = back.getContext("2d"), k = kit(c), { R } = k, r = dice(13);
  labels.querySelectorAll(".sign").forEach((el) => el.remove());


  // One floor of the office
  k.wall(0, 0, W, floor, "#2a3a75");
  R("#131935", 0, 0, W, 3); R("#475490", 0, 3, W, 1);
  R("#2d3b76", 0, floor - 3, W, 3);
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
      R(y === 0 ? "#f3d0b5" : y < 3 ? "#cb76a4" : y < 8 ? "#4a4488" : "#2c2f66", x0, floor + y, w, 1);
    }
    for (let i = 0; i < 4; i++) R("#899aac", mid + d * (hole - 2 + i) - (d < 0 ? 0 : 1), floor + 4, 1, 1);
    // Wires, one of them still live
    [[14, 16, "#0b0f20"], [22, 11, "#e8893a"], [30, 20, "#0b0f20"]].forEach(([dx, len, color]) => { for (let i = 0; i < len; i++) R(color, mid + d * (hole + dx - Math.round(Math.sin(i / 5) * 2)), floor + 9 + i, 1, 1); });
    // Hazard tape. Facilities did what they could.
    for (let i = 0; i < 3; i++) R(i % 2 ? "#10162e" : "#f0a23c", mid + d * (hole + 5) + i * d * 3 - 1, floor - 9, 3, 2);
    R("#acb9c8", mid + d * (hole + 4), floor - 11, 1, 11); R("#acb9c8", mid + d * (hole + 13), floor - 11, 1, 11);
  }
}

// ---------- Everyone who falls ----------

// There is one of everybody. They stand in the office, then fall straight down to their own file.
const CAST = [
  { name: "bob", sheet: "bob", pace: 6 }, { name: "alice", sheet: "alice", pace: 11 }, { name: "bento", sheet: "bento", pace: 10 },
  { name: "miso", sheet: "miso", pace: 7 }, { name: "pip", sheet: "pip", pace: 14 }, { name: "cow", sheet: "cow-lift", pace: 5 }, { name: "cat", sheet: "cat-lift", pace: 18 },
];
// Loose things the saucer picks up. A spot in the beam: across (-1 to 1) and down (0 to 1).
const THINGS = [{ sheet: "mug", at: [0.62, 0.1] }, { sheet: "laptop", at: [-0.6, 0.55] }];
const ship = { x: 0, y: 0, home: 0, bump: 0 };
// The saucer drifts from side to side, and gives a little when tugged. The beam swings after it, and everyone in the beam after that.
const pull = { x: 0, y: 0 }, hand = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, held: false }, grab = $("#grab");
const chain = [$("#ray"), ...document.querySelectorAll(".lifted")].map((el) => ({ el, x: 0, y: 0, vx: 0, vy: 0 }));
const spring = (o, x, y, k, d, dt) => { o.vx += ((x - o.x) * k - o.vx * d) * dt; o.vy += ((y - o.y) * k - o.vy * d) * dt; o.x += o.vx * dt; o.y += o.vy * dt; };
let drift = 0;
function swing(dt) {
  if (act < CRACK + 1.6) return;
  // It holds still while someone has hold of it
  if (!hand.held) drift += dt;
  if (hand.held) spring(hand, hand.tx, hand.ty, 420, 38, dt); else spring(hand, 0, 0, 70, 10, dt);
  pull.x = Math.sin(drift * 0.45) * Math.min(18, mid * 0.2) * Math.min(1, drift / 4) + hand.x;
  pull.y = hand.y;
  chain.forEach((c, i) => {
    const lead = i ? chain[i - 1] : pull;
    spring(c, lead.x, lead.y, 60, 14, dt);
    // The beam moves in whole art pixels, so both halves of it stay lined up
    c.el.style.translate = i ? `${(c.x * PX).toFixed(1)}px ${(c.y * PX).toFixed(1)}px` : `${Math.round(c.x) * PX}px`;
  });
}
{
  let from = [0, 0];
  // A soft wall: the further out, the less it gives
  const soft = (d, max) => max * Math.tanh(d / PX / max);
  grab.addEventListener("pointerdown", (e) => { from = [e.clientX - hand.x * PX, e.clientY - hand.y * PX]; hand.tx = hand.x; hand.ty = hand.y; hand.held = true; grab.setPointerCapture(e.pointerId); grab.classList.add("held"); });
  grab.addEventListener("pointermove", (e) => { if (hand.held) { hand.tx = soft(e.clientX - from[0], Math.min(10, mid * 0.12)); hand.ty = soft(e.clientY - from[1], 6); } });
  for (const end of ["pointerup", "pointercancel", "lostpointercapture"]) grab.addEventListener(end, () => { hand.held = false; grab.classList.remove("held"); });
}

// Everyone can be tugged a little too, and springs back when let go
for (const el of document.querySelectorAll(".who")) {
  const at = { x: 0, y: 0, vx: 0, vy: 0 }, to = { x: 0, y: 0 };
  let from = null, last = 0, moving = false;
  const reach = (d, max) => max * Math.tanh(d / max);
  const step = (ms) => {
    let left = Math.min(0.05, (ms - last) / 1000);
    last = ms;
    for (; left > 0; left -= 1 / 120) { const dt = Math.min(left, 1 / 120); if (from) spring(at, to.x, to.y, 420, 34, dt); else spring(at, 0, 0, 110, 9, dt); }
    moving = Boolean(from) || Math.hypot(at.x, at.y) > 0.3 || Math.hypot(at.vx, at.vy) > 4;
    if (!moving) at.x = at.y = at.vx = at.vy = 0;
    el.style.transform = moving ? `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px)` : "";
    if (moving) requestAnimationFrame(step);
  };
  el.addEventListener("pointerdown", (e) => {
    if (e.button || el.matches(".gone, .falling")) return;
    from = [e.clientX, e.clientY]; to.x = at.x; to.y = at.y;
    el.setPointerCapture(e.pointerId);
    el.classList.add("held");
    if (!moving) { moving = true; last = performance.now(); requestAnimationFrame(step); }
  });
  el.addEventListener("pointermove", (e) => { if (from) { const max = Math.min(70, innerWidth * 0.13); to.x = reach(e.clientX - from[0], max); to.y = reach(e.clientY - from[1], max * 0.8); } });
  for (const end of ["pointerup", "pointercancel", "lostpointercapture"]) el.addEventListener(end, () => { from = null; el.classList.remove("held"); });
}

// The driver has opinions
const CALL = "Click anywhere. I have music.", blocked = () => tune.on && !document.hidden && tune.ctx.state !== "running";
const LINES = ["Drag me!", "No license. Never asked.", "Nyaaargh!", "Bob tastes like email.", "Moo is not a word.", "I live here now."];
if (!calm) { let line = 0; const bubble = grab.querySelector(".say"); bubble.addEventListener("animationiteration", () => { bubble.textContent = blocked() ? CALL : LINES[line++ % LINES.length]; }); setTimeout(() => { if (blocked()) bubble.textContent = CALL; else line = 1; }, 600); }

let crew = [], sparks = [];
// Seconds since the page opened. The floor holds for a moment, then it does not.
const CRACK = 0.7;
let act = calm ? Infinity : 0;

const halfMax = () => Math.min(60, mid - 15);
// How wide the beam is at a height
const half = (y) => {
  const top = floor + 46 + pull.y, down = Math.max(0, Math.min(1, (y - top) / (H - 6 - top)));
  return 12 + (halfMax() - 12) * Math.sin((down * Math.PI) / 2);
};
const spot = (f) => { const top = floor + 68 + chain[0].y, y = top + (H - 20 - top) * f.at[1]; return [ship.home + f.at[0] * half(y) * 0.8, y]; };

function start() {
  ship.x = mid;
  ship.y = floor + 40;
  sparks = [];
  ship.home = mid;
  // The page opens on the whole office standing where the hole is about to be. Rebuilds after that, such as turning a phone, do not repeat it.
  const fresh = act < CRACK, room = Math.min(hole * 2 - 22, W - 34);
  if (fresh) act = 0;
  crew = [...THINGS, ...CAST].map((f, i) => {
    const n = i - THINGS.length, [x, y] = f.at ? spot(f) : [mid, H];
    const g = { ...f, person: Boolean(f.name), away: Boolean(f.name) && !fresh, state: "float", x, y, vy: 0, age: 0, beat: 1.5 + (i % 4) * 0.22, phase: i * 1.7, hold: 5 + ((i * 5) % 12) * 1.4, stretch: 0, wait: 0 };
    if (fresh) Object.assign(g, { state: "stand", late: ((i * 7) % 5) * 0.05, x: mid + (n < 0 ? ((i * 0.37) % 1) - 0.5 : n / (CAST.length - 1) - 0.5) * room, y: floor - (n < 0 ? 5 : 18) });
    if (fresh && f.name) slots[f.name].el.classList.add("gone");
    return g;
  });
}

// Swallowed things slide back in through the hole
function leave(f) {
  const dir = f.at[0] < 0 ? 1 : -1;
  Object.assign(f, { dir, glide: false, state: "fall", x: mid - dir * (hole - 14), y: floor - 6, vy: 0, spin: 0.5 + Math.random() * 0.3, age: 0, stretch: 0, hold: 9 + Math.random() * 10 });
}

// ---------- From the office down to their own file ----------

const slots = Object.fromEntries([...document.querySelectorAll(".who")].map((el) => [el.getAttribute("aria-label").split(" ").pop().toLowerCase(), { el }]));
function measureSlots() {
  for (const slot of Object.values(slots)) {
    slot.x = slot.el.offsetWidth / 2; slot.y = slot.el.offsetHeight / 2;
    for (let el = slot.el; el; el = el.offsetParent) { slot.x += el.offsetLeft; slot.y += el.offsetTop; }
  }
}
// The same person at the same place on screen, from now on a page element, so they can leave the picture and keep falling
function drop(f) {
  f.away = true;
  const { el, x, y } = slots[f.name], box = scene.getBoundingClientRect(), pet = el.classList.contains("pet"), art = el.style.getPropertyValue("--art");
  const dx = box.left + scrollX + f.x * PX - x, dy = box.top + scrollY + f.y * PX - y, size = (PX * 60) / el.offsetWidth;
  const PULL = 1300, TOP = 1000, spin = (0.34 + ((f.phase * 3) % 1) * 0.22) * (dx > 0 ? -1 : 1);
  const fallen = (t) => (t < TOP / PULL ? (PULL * t * t) / 2 : TOP * t - (TOP * TOP) / PULL / 2);
  let land = 0;
  while (fallen(land) < -dy) land += 0.01;
  const whole = land + 0.6, frames = [], n = Math.ceil(whole * 30), turns = Math.max(1, Math.round(land / Math.abs(spin) / 4)) * 4;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * whole, p = Math.min(1, t / land), after = Math.max(0, t - land) / 0.6;
    // In the air they sink a little and come back up. On the grass they bounce.
    const settle = Math.sin(after * Math.PI * 2) * (1 - after) * (pet ? 0 : 26) - (pet ? Math.sin(after * Math.PI) * 16 : 0);
    frames.push({ transform: `translate(${(dx * (1 - p * p * (3 - 2 * p))).toFixed(1)}px, ${(t < land ? dy + fallen(t) : settle).toFixed(1)}px) rotate(${Math.floor(p * turns) * 90 * Math.sign(spin)}deg) scale(${(size + (1 - size) * p).toFixed(3)})` });
  }
  el.style.setProperty("--art", `url(art/${f.sheet}.png)`);
  el.classList.remove("gone"); el.classList.add("falling");
  const caught = () => { el.style.setProperty("--art", art); el.classList.remove("falling"); };
  setTimeout(caught, land * 1000);
  el.animate(frames, { duration: whole * 1000 });
}

function step(dt, now) {
  const before = act;
  act += dt;
  // The saucer hurries in from the side
  const near = Math.max(0, Math.min(1, (act - CRACK - 0.15) / 1.2));
  const sway = mid + Math.sin(now * 0.6) * 3;
  ship.home = sway + chain[0].x;
  ship.x = sway + pull.x + (1 - near) ** 3 * (mid + 40);
  if (before < CRACK && act >= CRACK) for (let i = 0; i < 46; i++) sparks.push({ x: mid + (Math.random() - 0.5) * hole * 2, y: floor + 2, vx: (Math.random() - 0.5) * 60, vy: -Math.random() * 55, life: 0.5 + Math.random() * 0.5, color: ["#f3d0b5", "#cb76a4", "#e8dcd0"][i % 3] });
  ship.y = floor + 40 + pull.y + Math.sin(now * 1.7) * 2;
  if (near === 1 && !calm) { grab.classList.add("ready"); grab.style.cssText = `width:${66 * PX}px;height:${36 * PX}px;transform:translate(${Math.round(ship.x - 33) * PX}px,${Math.round(ship.y - 26) * PX}px)`; }
  ship.bump = Math.max(0, ship.bump - dt * 4);
  for (const f of crew) {
    if (f.away) continue;
    if (f.wait > 0) { f.wait -= dt; if (f.wait <= 0) leave(f); continue; }
    f.age += dt;
    if (f.person) { if (act > CRACK + f.late) drop(f); continue; }
    const [sx, sy] = spot(f);
    if (f.state === "stand") {
      if (act > CRACK + f.late) Object.assign(f, { state: "fall", vy: 0, age: 0, dir: f.at[0] < 0 ? -1 : 1, spin: 0.5, glide: true });
    } else if (f.state === "fall") {
      f.vy = Math.min(78, f.vy + 95 * dt);
      f.y += f.vy * dt;
      if (f.glide) f.x += (sx - f.x) * Math.min(1, dt * 1.4);
      // The beam catches them once they are level with their spot
      if (f.y > sy - 6) { f.state = "float"; f.age = 0; }
    } else if (f.state === "float") {
      // Up, down, up, down, going nowhere
      const y = sy + Math.sin(now * f.beat + f.phase) * 5;
      f.vy += ((y - f.y) * 20 - f.vy * 5) * dt;
      f.y += f.vy * dt;
      f.x += (sx + Math.sin(now * 0.9 + f.phase) * 5 - f.x) * Math.min(1, dt * 2.2);
      // One thing at a time goes all the way up
      if (f.age > f.hold && !crew.some((o) => o.state === "lift" && !(o.wait > 0))) { f.state = "lift"; f.vy = 20; }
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

function paint(now) {
  const { R } = kit(v);
  v.clearRect(0, 0, W, H);
  v.drawImage(back, 0, 0);
  // The live wire spits now and then
  if (!calm && Math.sin(now * 17) * Math.sin(now * 2.3) > 0.6) for (const [dx, dy] of [[0, 0], [-2, 1], [2, 2], [0, 3]]) R("#ffd694", mid + hole + 22 + dx, floor + 20 + dy, 1, 1);
  // Paperwork and crumbs keep coming down
  for (let i = 0; i < 16; i++) { const p = (i * 0.618 + (calm ? 0 : now * (0.07 + (i % 4) * 0.02))) % 1, x = mid + Math.sin(i * 5.1) * hole * 0.95 + Math.sin(now * 1.6 + i) * 5, y = floor + 2 + p * (H - floor); if (i % 3) R(i % 2 ? "#e8dcd0" : "#d2d9e0", x, y, Math.sin(now * 3 + i) > 0 ? 4 : 3, Math.sin(now * 3 + i) > 0 ? 2 : 4); else R("#475490", x, y, 2, 2); }

  // The floor: whole, then cracked, then in pieces
  const from = Math.max(0, Math.round(mid - hole - 17)), tile = (x, w, h = 10) => v.drawImage(back, from, floor, 1, h, x, -5, w, h);
  if (act < CRACK) {
    v.save(); v.translate(0, floor + 5); tile(Math.round(mid - hole - 14), Math.round(hole * 2 + 28)); v.restore();
    for (const [at, lean] of [[-0.55, 1], [0.1, -1], [0.6, 1]]) for (let i = 0; i < Math.min(10, (act / CRACK) * 16 - 3); i++) R("#141a38", mid + at * hole + lean * i * 0.6 + (i % 3), floor + i, i % 4 ? 1 : 3, 1);
  } else if (act < CRACK + 4) for (let i = 0; i < 11; i++) {
    const t = act - CRACK - ((i * 4) % 7) * 0.02, w = 7 + ((i * 5) % 4) * 2, y = floor + 5 + t * 8 + 46 * t * t;
    if (t < 0 || y > H + 12) continue;
    v.save(); v.translate(Math.round(mid + ((i + 0.5) / 11 - 0.5) * hole * 2), Math.round(y)); v.rotate(Math.floor(t * (2 + (i % 3))) * (Math.PI / 2) * (i % 2 ? 1 : -1)); tile(-(w >> 1), w); v.restore();
  }

  // Beam
  const power = Math.max(0, Math.min(1, (act - CRACK - 0.9) / 0.4));
  v.globalAlpha = power;
  ray.style.opacity = power;
  const top = Math.round(ship.y) + 6;
  for (let y = top; y < H; y++) {
    const f = Math.floor(((y - top) / (H - top)) * 10) / 10, h = Math.round(half(y));
    R(`rgba(${190 - f * 6},${226 - f * 4},250,${0.62 - f * 0.3})`, ship.x + (mid + Math.round(chain[0].x) - ship.x) * ((y - top) / (H - top)) - h, y, h * 2, 1);
  }
  for (let i = 0; i < 18; i++) { const p = (i * 0.37 + (calm ? 0 : now * 0.2)) % 1, y = H - p * (H - top); R(i % 3 ? "#e2f4ff" : "#ffffff", ship.x + Math.sin(i * 7) * half(y) * 0.85, y, 1, i % 4 ? 1 : 2); }
  v.globalAlpha = 1;

  for (const f of crew) {
    if (f.away) continue;
    const img = art[f.sheet];
    if (f.wait > 0 || !img?.naturalWidth) continue;
    const w = f.person ? 60 : img.naturalWidth, h = img.naturalHeight, sx = f.person ? (Math.floor(now * f.pace + f.phase * 3) % 8) * 60 : 0;
    v.save();
    v.translate(Math.round(f.x), Math.round(f.y));
    if (f.state === "fall") {
      if (f.vy > 30) for (let i = 0; i < 3; i++) R("rgba(255,255,255,.4)", -8 + i * 8, -34 - ((i * 7 + Math.floor(now * 20)) % 9), 1, 7);
      v.rotate((Math.floor(f.age / f.spin) % 4) * (Math.PI / 2) * (f.dir || 1));
    } else if (f.state === "lift") v.scale(1 - f.stretch * 0.45, 1 + f.stretch * 0.7);
    v.drawImage(img, sx, 0, w, h, -Math.round(w / 2), -Math.round(h / 2), w, h);
    v.restore();
  }

  // Saucer over everyone it swallows
  const frame = calm ? 0 : Math.floor(now * 2.5) % 4;
  v.drawImage(art.ufo, frame * 66, 0, 66, 34, Math.round(ship.x) - 33, Math.round(ship.y - Math.sin(ship.bump * Math.PI) * 4) - 26, 66, 34);
  for (const b of sparks) R(b.color, b.x, b.y, 1, 1);

}

// ---------- Sky: grid, planets, stars ----------

const sky = $("#sky"), ray = $("#ray"), far = $("#far"), haze = $("#haze"), clouds = $("#clouds"), pines = $("#pines"), OVER = 36;

function buildSky() {
  const page = document.body.getBoundingClientRect(), S = PX;
  const w = sky.width = Math.ceil(page.width / S), h = sky.height = Math.ceil(page.height / S);
  const c = sky.getContext("2d"), { R } = kit(c), r = dice(7);
  const y = (el, edge) => Math.round((el.getBoundingClientRect()[edge] - page.top) / S);
  const from = y($("main"), "top"), to = y($(".ground"), "bottom");
  // Blue into violet, each band dithered into the next
  const bands = NIGHT.length, at = (i) => Math.round(floor + ((to - floor) * i) / bands);
  R(NIGHT[0], 0, 0, w, h);
  for (let i = 1; i < bands; i++) {
    R(NIGHT[i], 0, at(i), w, h);
    for (let row = 1; row < 7; row++) for (let x = (row * 3) % (row + 1); x < w; x += row + 1) R(NIGHT[i], x, at(i) - row, 1, 1);
  }
  for (let x = Math.round(w / 2) % 18; x < w; x += 18) R("rgba(255,255,255,.055)", x, 0, 1, h);
  for (let yy = 8; yy < h; yy += 18) R("rgba(255,255,255,.055)", 0, yy, w, 1);
  const disc = (x, yy, rad, color) => { for (let d = -rad; d <= rad; d++) { const hw = Math.round(Math.sqrt((rad + 0.4) ** 2 - d * d)); R(color, x - hw, yy + d, hw * 2 + 1, 1); } };
  const span = to - floor;
  for (const [px, py, rad, a] of [[0.76, 0.075, 23, 0.3], [0.66, 0.035, 11, 0.28], [0.24, 0.05, 5, 0.3], [0.15, 0.2, 13, 0.22], [0.27, 0.27, 4, 0.3], [0.8, 0.36, 9, 0.2], [0.2, 0.52, 16, 0.18], [0.74, 0.6, 5, 0.26], [0.3, 0.74, 8, 0.18]]) disc(Math.round(w * px), Math.round(floor + 20 + span * py), w < 200 ? Math.ceil(rad * 0.6) : rad, `rgba(214,220,240,${a})`);
  for (let i = 0; i < (w * span) / 650; i++) R(r() < 0.4 ? "#eef0fa" : "rgba(200,210,240,.5)", r() * w, floor + 12 + r() * span, 1, 1);

  // The beam goes on down to the grass, softer the further it gets
  const bw = halfMax(), m = Math.round(w / 2);
  ray.width = w; ray.height = h;
  const { R: L } = kit(ray.getContext("2d"));
  for (let i = from; i < to; i++) {
    const f = Math.floor(((i - from) / (to - from)) * 16) / 16;
    L(`rgba(184,222,250,${0.32 - f * 0.19})`, m - bw, i, bw * 2, 1);
  }
  buildClouds(w, h, to, y);
}

// ---------- Moonlit shelves of cloud, and what landed on them ----------

// Light on top, body, shade, flat underside
const NEAR = ["#eaf2ff", "#b9c8f0", "#93a3dc", "#7480c4"], MIDDLE = ["#8b9ad8", "#7685ca", "#6a77be", "#606bb2"], FAR = ["#5a70b4", "#5267ab", "#4c60a3", "#475a9b"];

// A shelf runs in from the edge of the page: stepped humps on top, a flat bottom, dithered in between
function shelf(R, side, w, tip, base, tall, tones, r) {
  const STEP = 3, X = (x, n) => OVER + (side ? w - x - n : x), humps = [];
  for (let x = -OVER; x < tip - tall * 0.5; x += tall * (0.7 + r() * 0.5)) humps.push([x, tall * (0.75 + r() * 0.55), tall * (0.55 + r() * 0.45)]);
  humps.push([tip - tall * 0.75, tall * 0.75, tall * 0.42]);
  const top = (x) => { let up = 0; for (const [cx, hw, hh] of humps) { const d = Math.abs(x - cx) / hw; if (d < 1) up = Math.max(up, hh * Math.sqrt(1 - d * d)); } return Math.round(up / STEP) * STEP; };
  for (let x = -OVER; x < tip; x += STEP) {
    const up = top(x + 1), next = top(x + 1 + STEP);
    if (up <= 0) continue;
    R(tones[1], X(x, STEP), base - up, STEP, up);
    const shade = Math.min(up, Math.round(tall * 0.34));
    for (let q = 0; q < shade; q++) for (let n = 0; n < STEP; n++) if (q < shade * 0.45 || (x + n + q) % 2 === 0) R(tones[2], X(x + n, 1), base - 1 - q, 1, 1);
    R(tones[0], X(x, STEP), base - up, STEP, 2);
    // The side that faces the beam catches it too
    if (next < up) R(tones[0], X(x + STEP - 1, 1), base - up, 1, Math.min(up, up - next + 1));
  }
  // Underside, trailing off in strips
  R(tones[3], X(-OVER, OVER + tip - 5), base, OVER + tip - 5, 2);
  R(tones[3], X(-OVER, OVER + tip * 0.62), base + 2, OVER + tip * 0.62, 1);
  R(tones[2], X(tip + 3, 7), base - 2, 7, 1);
  if (r() < 0.6) R(tones[1], X(tip * 0.4, tip * 0.34), base + 5, tip * 0.34, 1);
  return top;
}

// A cloud with no edge to hold on to, small enough to blow right across the page
function looseCloud(wide, tall, tones, r) {
  const k = document.createElement("canvas"), STEP = 3;
  k.width = wide; k.height = tall + 6;
  const { R } = kit(k.getContext("2d")), humps = [0.24, 0.5, 0.76].map((at, i) => [wide * at, wide * (0.2 + r() * 0.05), tall * (i === 1 ? 1 : 0.45 + r() * 0.3)]);
  const top = (x) => { let up = 0; for (const [cx, hw, hh] of humps) { const d = Math.abs(x - cx) / hw; if (d < 1) up = Math.max(up, hh * Math.sqrt(1 - d * d)); } return Math.round(up / STEP) * STEP; };
  for (let x = 0; x < wide; x += STEP) {
    const up = top(x + 1);
    if (!up) continue;
    R(tones[1], x, tall - up, STEP, up);
    for (let q = 0; q < Math.min(up, tall * 0.35); q++) for (let n = 0; n < STEP; n++) if (q < tall * 0.15 || (x + n + q) % 2 === 0) R(tones[2], x + n, tall - 1 - q, 1, 1);
    R(tones[0], x, tall - up, STEP, 2);
  }
  R(tones[3], wide * 0.1, tall, wide * 0.78, 2);
  R(tones[3], wide * 0.28, tall + 3, wide * 0.4, 1);
  return k;
}

function buildLoose(w, to) {
  const r = dice(19), small = w < 160 ? 0.7 : 1, sky = to - floor - 90, every = small < 1 ? 105 : 78, all = [];
  for (let i = 0, yy = floor + 70; yy < floor + 70 + sky; i++, yy += every * (0.8 + r() * 0.4)) {
    const k = looseCloud(Math.round((38 + r() * 34) * small), Math.round((11 + r() * 6) * small), i % 2 ? MIDDLE : FAR, r), trip = 70 + r() * 50;
    k.style.cssText = `top:${Math.round(yy) * PX}px;width:${k.width * PX}px;height:${k.height * PX}px;--end:${w * PX}px;--rest:${Math.round(r() * w * 0.8) * PX}px;--trip:${trip}s;--wait:${-r() * trip}s`;
    all.push(k);
  }
  $("#loose").replaceChildren(...all);
}

function buildClouds(w, h, to, y) {
  pines.width = w; pines.height = 48;
  pines.style.top = `${(to - 40) * PX}px`; pines.style.height = `${48 * PX}px`;
  buildLoose(w, to);
  for (const k of [far, haze, clouds]) { k.width = w + OVER * 2; k.height = h; k.style.width = `${(w + OVER * 2) * PX}px`; k.style.left = `${-OVER * PX}px`; }
  const col = mid - halfMax(), rows = [...document.querySelectorAll("section:not(.ground)")].map((el, i) => ({ top: y(el, "top"), end: y(el, "bottom"), words: i % 2 ? 0 : 1 }));
  const narrow = col < 30, ground = y($(".ground"), "top");
  // How far a bank reaches in from its edge: low behind a window, high across from one
  const reach = (side, yy) => {
    if (narrow) return 13 + Math.sin(yy / 31 + side * 2.4) * 5;
    const row = rows.find((q) => yy >= q.top && yy < q.end);
    const want = yy > ground ? 0.95 : row ? (row.words === side ? 0.36 : 0.86) : Math.min(0.62, ((yy - floor) / 90) * 0.62);
    return col * want * (0.86 + 0.2 * Math.sin(yy / 17 + side * 2) + 0.1 * Math.sin(yy / 7 + side));
  };
  const smooth = (side, yy) => { let sum = 0; for (let d = -24; d <= 24; d += 8) sum += reach(side, yy + d); return sum / 7; };
  const layer = (k, tones, grow, seed, top, gap) => {
    const { R } = kit(k.getContext("2d")), r = dice(seed), size = narrow ? 0.5 : 1;
    for (const side of [0, 1]) for (let yy = top + side * gap * 0.5 * size; yy < to + 8; yy += gap * size * (0.8 + r() * 0.5)) {
      const tip = (smooth(side, yy) + grow) * (0.7 + r() * 0.4);
      if (tip > 8) shelf(R, side, w, Math.round(tip), Math.round(yy), (13 + r() * 9) * size, tones, r);
    }
  };
  $(".backdrop").style.setProperty("--sway", `${Math.round(Math.min(18, Math.max(6, col * 0.16))) * PX}px`);
  layer(far, FAR, narrow ? 7 : 24, 5, floor + 52, 30);
  layer(haze, MIDDLE, narrow ? 3 : 8, 23, floor + 76, 40);
  layer(clouds, NEAR, narrow ? -2 : -12, 41, floor + 104, 62);
  // Office furniture that found something soft, one lot across from each window
  if (!narrow) {
    const c = clouds.getContext("2d"), k = kit(c), r = dice(77), wide = { desk: 32, chair: 13, cabinet: 18, rack: 18, cooler: 14, plant: 14 };
    const lots = [["desk", "chair"], ["rack", "rack"], ["cooler", "plant"], ["cabinet", "desk"], ["plant", "cooler"]];
    rows.forEach((row, i) => {
      const side = 1 - row.words, base = Math.round(row.top + (row.end - row.top) * 0.66), tip = Math.round(col * 0.84);
      // Pick spots first, then let the cloud close over their feet
      const seed = 300 + i * 7, dry = shelf(() => {}, side, w, tip, base, 17, NEAR, dice(seed));
      let x = Math.round(col * 0.3);
      for (const item of lots[i % lots.length]) { const at = OVER + (side ? w - x - wide[item] : x), up = Math.max(...[...Array(wide[item] - 4)].map((_, n) => dry(x + n))); k[item](at, base - up + 3); x += wide[item] + 2; }
      shelf(k.R, side, w, tip, base, 17, NEAR, dice(seed));
    });
  }
  // Pines on the last hill, between the banks
  const { R } = kit(pines.getContext("2d")), r = dice(3);
  for (let x = 4; x < w; x += 6 + Math.floor(r() * 9)) if (Math.abs(x - mid) > halfMax() + 6) { const tall = 12 + Math.floor(r() * 24); for (let i = 0; i < tall; i++) { const hw = Math.floor((i % 6) * 0.7 + i / 5); R(i % 6 > 3 ? "#28346c" : "#33427e", x - hw, 44 - tall + i, hw * 2 + 1, 1); } }
}

// ---------- Glints and shooting stars ----------

function buildGlints() {
  const box = $("#glints"), r = dice(19), pic = (w, h, draw) => { const k = document.createElement("canvas"); k.width = w; k.height = h; draw(kit(k.getContext("2d")).R); return k.toDataURL(); };
  const star = pic(7, 7, (R) => { R("rgba(255,255,255,.45)", 3, 0, 1, 7); R("rgba(255,255,255,.45)", 0, 3, 7, 1); R("#fff", 3, 2, 1, 3); R("#fff", 2, 3, 3, 1); });
  const comet = pic(90, 28, (R) => { for (let i = 0; i < 30; i++) R(`rgba(255,255,255,${(1 - i / 30) ** 1.4})`, i * 3, 26 - Math.floor(i * 0.86), 4, i < 9 ? 2 : 1); });
  const add = (src, cls, w, x, y, wait) => { const el = new Image(); el.src = src; el.alt = ""; el.className = cls; el.style.cssText = `width:${w * 4}px;left:${x}%;top:${y}%;animation-delay:${wait}s`; box.append(el); };
  for (let i = 0; i < 22; i++) add(star, "glint", 7, 8 + r() * 84, 4 + r() * 84, -r() * 6);
  [[52, 22, 0], [12, 37, -5], [62, 52, -9], [18, 68, -3]].forEach(([x, y, d]) => add(comet, "comet", 90, x, y, d));
}
buildGlints();

// ---------- Wishing well ----------

// This key is meant to be public. The database only lets it add a wish. Wishes are read in the Supabase dashboard.
const WELL = "https://naralqrbcvbaohhodwup.supabase.co/rest/v1/", KEY = "sb_publishable_qQAgAoRaLcT-ZNMqjIRbrQ_5-OPF-bz";
const toss = (table, row) => fetch(WELL + table, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) }).then((r) => { if (!r.ok) throw r; });

const wish = $("#wish"), text = $("#body"), told = $("#told");
const count = () => { $("#left").textContent = `${120 - text.value.length} left`; };
text.addEventListener("input", count);
wish.addEventListener("submit", async (e) => {
  e.preventDefault();
  const body = text.value.replace(/\s+/g, " ").trim(), button = wish.querySelector("button");
  if (!body) { told.textContent = "That wish is empty. Write something first."; return text.focus(); }
  if (/https?:|www\./i.test(body)) { told.textContent = "The well cannot swallow links. Take it out and try again."; return text.focus(); }
  button.disabled = true;
  told.textContent = "Falling...";
  try {
    await toss("wishes", { body });
    text.value = ""; count();
    const well = $(".well"); well.classList.remove("tossed"); void well.offsetWidth; well.classList.add("tossed");
    told.textContent = "Plop. Your wish is in. The cat is fishing it out.";
  } catch { told.textContent = "The well is stuck. Your wish is still in the box, so try again in a bit."; }
  button.disabled = false;
});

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
  const build = () => { buildOffice(); buildSky(); measureSlots(); if (size !== `${W} ${H}`) { size = `${W} ${H}`; start(); if (calm) still(); } paint(clock); };
  build();
  document.body.classList.add("ready");
  new ResizeObserver(build).observe(document.body);
  if (calm) return;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(scene);
  requestAnimationFrame(function tick(ms) {
    const dt = Math.min(0.05, (ms - last) / 1000);
    last = ms;
    swing(dt);
    // Opened halfway down the page, the floor still has to break
    if (seen || act < CRACK + 0.5) { clock += dt; step(dt, clock); paint(clock); }
    requestAnimationFrame(tick);
  });
});

// ---------- Ode to Joy, for two beeps and a buzz ----------

// Beethoven, 1824. Each note is a pitch and a length in beats, 64 beats in all.
const ODE = (() => {
  const first = "E4 1 E4 1 F4 1 G4 1 G4 1 F4 1 E4 1 D4 1 C4 1 C4 1 D4 1 E4 1 ", open = first + "E4 1.5 D4 .5 D4 2 ", close = first + "D4 1.5 C4 .5 C4 2 ";
  const middle = "D4 1 D4 1 E4 1 C4 1 D4 1 E4 .5 F4 .5 E4 1 C4 1 D4 1 E4 .5 F4 .5 E4 1 D4 1 C4 1 D4 1 G3 2 ";
  const bass = "C3 G3 C3 G3 G2 D3 G2 D3 C3 G3 C3 G3 ", A = bass + "G2 D3 G2 G2 ", B = bass + "G2 G2 C3 C3 ", M = "G2 D3 C3 G3 G2 D3 C3 G3 G2 D3 E3 B2 A2 D3 G2 G2 ";
  const read = (words) => { const w = words.trim().split(" "), out = []; let at = 0; for (let i = 0; i < w.length; i += 2) { out.push([at, w[i], +w[i + 1]]); at += +w[i + 1]; } return out; };
  return { lead: read(open + close + middle + close), bass: (A + B + M + B).trim().split(" ").map((n, i) => [i, n, 0.8]) };
})();
const BEAT = 60 / 138, LOOP = 64;
const pitch = (n) => 440 * 2 ** ((({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 })[n[0]] + (+n[1] - 4) * 12 - 9) / 12);
function beep(ctx, out, type, freq, at, long, loud) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(loud, at + 0.006); g.gain.setValueAtTime(loud * 0.7, at + 0.06); g.gain.setValueAtTime(loud * 0.7, at + long - 0.03); g.gain.linearRampToValueAtTime(0, at + long);
  o.connect(g).connect(out); o.start(at); o.stop(at + long + 0.01);
}
// Everything that starts between two beats, counted from the first note ever played
function playBeats(ctx, out, from, to, zero) {
  for (let round = Math.floor(from / LOOP); round * LOOP < to; round++) {
    const each = (notes, fn) => { for (const [b, n, len] of notes) { const at = round * LOOP + b; if (at >= from && at < to) fn(zero + at * BEAT, pitch(n), len * BEAT * 0.92); } };
    each(ODE.lead, (at, f, long) => { beep(ctx, out, "square", f * 2, at, long, 0.05); beep(ctx, out, "square", f, at, long, 0.022); });
    each(ODE.bass, (at, f, long) => beep(ctx, out, "triangle", f, at, long, 0.13));
  }
}
// On from the start, every visit. Many browsers block sound until the first click, tap or key, so then it starts on that.
const radio = $("#radio");
const tune = { ctx: null, on: true, next: 0, zero: 0 };
function pump() {
  if (tune.ctx.state !== "running") return;
  const to = (tune.ctx.currentTime + 0.4 - tune.zero) / BEAT;
  if (to > tune.next) { playBeats(tune.ctx, tune.ctx.destination, tune.next, to, tune.zero); tune.next = to; }
}
// Holding the clock holds the music, so it picks up where it left off
function hush() {
  if (tune.on && !tune.ctx) { tune.ctx = new AudioContext(); tune.zero = tune.ctx.currentTime + 0.08; tune.ctx.addEventListener("statechange", pump); setInterval(pump, 120); }
  if (tune.on && !document.hidden && !$("#film").open) tune.ctx.resume().catch(() => {}); else tune.ctx?.suspend();
}
radio.setAttribute("aria-pressed", tune.on);
radio.addEventListener("click", () => { tune.on = !tune.on; radio.setAttribute("aria-pressed", tune.on); hush(); });
for (const first of ["pointerdown", "pointerup", "keydown"]) document.addEventListener(first, (e) => { if (tune.on && tune.ctx?.state !== "running" && !radio.contains(e.target)) hush(); });
document.addEventListener("visibilitychange", hush);
hush();

// The films open large, with sound, only when asked for
const film = document.querySelector("#film"), reel = film.querySelector("video");
document.querySelectorAll("[data-film]").forEach((b) => b.addEventListener("click", () => {
  document.querySelector("#film-name").textContent = b.dataset.name;
  reel.poster = `video/${b.dataset.film}.jpg?3`;
  reel.src = `video/${b.dataset.film}.mp4?3`;
  film.showModal(); hush();
  reel.play().catch(() => {});
}));
// Pointing at one plays it in place without sound. Phones have nothing to point with, so there it plays while it is on screen.
document.querySelectorAll(".demos [data-film]").forEach((b) => {
  const quiet = b.querySelector("video");
  let want = false;
  const run = () => { want = true; quiet.play().then(() => { if (want) b.classList.add("playing"); else quiet.pause(); }).catch(() => {}); };
  const rest = () => { want = false; quiet.pause(); b.classList.remove("playing"); };
  if (matchMedia("(hover: hover)").matches) {
    b.addEventListener("mouseenter", () => { quiet.currentTime = 0; run(); });
    b.addEventListener("mouseleave", rest);
  } else if (!calm) new IntersectionObserver(([e]) => (e.isIntersecting ? run() : rest()), { threshold: 0.7 }).observe(b);
  b.addEventListener("click", rest);
});
document.querySelector("#film-close").addEventListener("click", () => film.close());
film.addEventListener("click", (e) => { if (e.target === film) film.close(); });
film.addEventListener("close", () => { reel.pause(); reel.removeAttribute("src"); reel.load(); hush(); });

// ---------- Visits, counted by Microsoft Clarity ----------

// The project ID from clarity.microsoft.com. Nothing loads while this is empty, or on a copy opened from a computer.
const CLARITY = "100saf4bs7v";
if (CLARITY && location.hostname === "ralinzain-star.github.io") {
  window.clarity = function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
  // No cookies, so every visit stands on its own
  window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
  document.head.append(Object.assign(document.createElement("script"), { async: true, src: `https://www.clarity.ms/tag/${CLARITY}` }));
  const count = (query, name) => document.querySelectorAll(query).forEach((el) => el.addEventListener("click", () => window.clarity("event", name)));
  count(".cta", "add_to_chrome");
  count(".coffee", "buy_coffee");
  count("[data-film]", "watch_demo");
  $("#wish").addEventListener("submit", () => window.clarity("event", "send_wish"));
}
