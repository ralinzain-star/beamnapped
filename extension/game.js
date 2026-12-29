(() => {
  // A second click on the toolbar icon puts the toy away.
  if (globalThis.__beamnapped) return globalThis.__beamnapped.close();

  const A = globalThis.BeamArt;
  const HOME = 370; // width of the strip at the side of the page where everyone lives
  const MAX_CREW = 12, EDGE = 14;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[(Math.random() * list.length) | 0];

  // Only the practice page listens to this
  const report = (what) => globalThis.BeamPractice?.(what);

  // ---------- Saved data ----------

  const STARTERS = [
    { id: "s1", name: "Miso", line: "Woop woop woop!", height: 0.95, width: 1, head: 1, skin: "#e8c0a0", hair: "bob", hairColor: "#c8442e", ears: "human", eyes: "dot", outfit: "suit", topColor: "#4a2844", pantsColor: "#38202e", extra: "none", trait: "jumpy" },
    { id: "s2", name: "Bento", line: "Glorp glorp?", height: 1.05, width: 1, head: 1, skin: "#a87858", hair: "short", hairColor: "#2a1c24", ears: "human", eyes: "dot", outfit: "hoodie", topColor: "#3c6048", pantsColor: "#28344a", extra: "headphones", trait: "calm" },
  ];
  // Joined later, so people with a saved crew get them too
  const NEWCOMERS = [
    { since: 1, id: "boss", role: "boss", name: "Bob", line: "Synergyyy!", ...A.CAST.boss },
    { since: 1, id: "courier", role: "courier", name: "Pip", line: "Ding dong!", ...A.CAST.courier },
    { since: 2, id: "captain", name: "Alice", line: "Hehehehe!", ...A.CAST.captain },
  ];
  function welcomeNewcomers() {
    if (save.cast >= 3) return;
    if (save.cast < 1) save.crew = save.crew.map((p) => (p.id === "s1" && p.extra === "none" ? { ...p, extra: "boba" } : p));
    for (const { since, ...p } of NEWCOMERS) if (since > save.cast && save.crew.length < MAX_CREW && !save.crew.some((q) => q.id === p.id)) save.crew.push(p);
    // Two of them got new names. Leave them alone if someone already renamed them.
    const renamed = { boss: ["Mr. Grubb", "Bob"], captain: ["Cap", "Alice"] };
    save.crew = save.crew.map((p) => (renamed[p.id]?.[0] === p.name ? { ...p, name: renamed[p.id][1] } : p));
    save.cast = 3;
    store.put("crew");
    store.put("cast");
  }
  const save = { crew: STARTERS, cast: 0, pilot: "alien" };
  const store = {
    async load() {
      try { Object.assign(save, await chrome.storage.local.get(Object.keys(save))); } catch { /* play without saved data */ }
      // The mustache used to be an accessory
      save.crew = save.crew.map((p) => (p.extra === "mustache" ? { ...p, extra: "none", beard: "mustache" } : p));
    },
    async put(key) {
      try { await chrome.storage.local.set({ [key]: save[key] }); return true; } catch { return false; }
    },
  };

  // ---------- DOM helpers (no innerHTML: some pages forbid it) ----------

  const h = (tag, props = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === "on") for (const [type, fn] of Object.entries(v)) el.addEventListener(type, fn);
      else if (k in el) el[k] = v;
      else el.setAttribute(k, v);
    }
    el.append(...kids.flat().filter((x) => x != null));
    return el;
  };
  const button = (label, cls, fn) => h("button", { type: "button", className: cls, on: { click: () => fn() } }, label);
  const icon = (size, draw) => {
    const k = h("canvas", { width: size * 2, height: size * 2 });
    k.style.width = k.style.height = `${size}px`;
    const x = k.getContext("2d");
    x.scale(2, 2);
    draw(x, size);
    return k;
  };

  const CSS = `
:host{all:initial}
*{box-sizing:border-box;min-width:0}
.root{position:absolute;inset:0;color:#fff;font:15px/1.4 ui-monospace,"SF Mono",Menlo,Consolas,"PingFang TC","Microsoft JhengHei",monospace;user-select:none;-webkit-user-select:none}
.root.card{overflow:hidden;border-radius:0;background:#0f2a34;box-shadow:0 0 0 1px rgba(92,200,196,.35) inset;pointer-events:auto}
.loot{position:absolute;inset:0;overflow:hidden;pointer-events:none}
[hidden]{display:none!important}
.ripple{position:absolute;inset:0;pointer-events:none;backdrop-filter:url(#bn-page)}
.scene,.pixel{image-rendering:pixelated}
.say{position:absolute;left:0;top:0;padding:4px 10px;max-width:calc(100% - 24px);background:#fff;color:#10141c;font-size:13px;font-weight:700;white-space:nowrap;overflow-wrap:anywhere;box-shadow:0 -2px #10141c,0 2px #10141c,-2px 0 #10141c,2px 0 #10141c;pointer-events:none}
.say::after{content:"";position:absolute;left:calc(50% + var(--tail) - 4px);width:8px;height:4px;background:#fff;top:100%;box-shadow:-2px 2px #10141c,2px 2px #10141c,0 2px #10141c;clip-path:inset(0 -2px -2px)}
.say.up::after{top:auto;bottom:100%;box-shadow:-2px -2px #10141c,2px -2px #10141c,0 -2px #10141c;clip-path:inset(-2px -2px 0)}
.scene{position:absolute;left:0;top:0;pointer-events:none}
.hit{position:absolute;left:0;top:0;pointer-events:auto;touch-action:none;cursor:grab;outline:none}
.hit:active{cursor:grabbing}
.meadow{isolation:isolate}
.ship{width:184px;height:104px;border-radius:50% 50% 50% 50%/78% 78% 22% 22%}
.ship:focus-visible{outline:3px solid #5cc8c4;outline-offset:4px}
.tools{position:absolute;left:10px;bottom:172px;pointer-events:auto;opacity:.72;transition:opacity .15s}
.tools:hover,.tools:focus-within{opacity:1}
.tools>div{display:flex;flex-direction:column;padding:3px;border-radius:0;background:#0f2a34;box-shadow:0 0 0 1px rgba(92,200,196,.35),0 4px 14px rgba(4,16,22,.35)}
.busy .tools{pointer-events:none}
h2{margin:0;font-size:21px;line-height:1.1;font-weight:700}
button,input{font:inherit;color:inherit}
button{min-height:40px;padding:6px 14px;border:0;border-radius:0;background:#274653;cursor:pointer;font-weight:600}
button:hover{background:#35606c}
button:focus-visible,input:focus-visible{outline:3px solid #5cc8c4;outline-offset:1px}
.tools button{width:36px;min-height:36px;padding:0;display:grid;place-items:center;background:transparent}
.tools button:hover{background:rgba(92,200,196,.2)}
button.go{background:#5cc8c4;color:#0f2a34}
button.go:hover{background:#8fe0da}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.maker{position:absolute;inset:0;overflow-y:auto;padding:14px 16px;display:grid;gap:12px;align-content:start;grid-auto-rows:max-content;scrollbar-color:#4f7f8c transparent}
.head{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.stage{display:grid;gap:8px;align-content:start}
.stage.view{grid-template-columns:120px minmax(0,1fr);gap:8px 14px}
.stage.view canvas{grid-row:span 2;width:100%;aspect-ratio:60/64;border-radius:0}
label{display:grid;gap:3px;font-size:13px;color:#a9c6c8}
input[type=text]{width:100%;min-height:38px;padding:6px 10px;border:1.5px solid #4f7f8c;border-radius:0;background:#081a21;color:#fff;font-size:16px;user-select:text;-webkit-user-select:text}
input[type=range]{width:100%;height:28px;accent-color:#5cc8c4;margin:0}
.tabs{display:flex;gap:4px}
.tabs button{flex:1;padding:6px 4px;background:transparent}
.tabs button[aria-pressed=true]{background:#5cc8c4;color:#0f2a34}
.opts{height:200px;overflow-y:auto;display:grid;gap:12px;align-content:start;padding:3px;scrollbar-color:#4f7f8c transparent}
.group{display:grid;gap:5px}
.group>span{font-size:13px;color:#a9c6c8}
.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.grid button{padding:0;background:#1b3c49;overflow:hidden}
.grid canvas{display:block;margin:auto}
.grid button[aria-pressed=true],.crew button[aria-pressed=true]{box-shadow:0 0 0 2.5px #5cc8c4 inset;background:#35606c}
.swatches{display:flex;flex-wrap:wrap;gap:7px}
.swatches button{width:38px;min-height:38px;padding:0}
.swatches button[aria-pressed=true]{box-shadow:0 0 0 3px #0f2a34 inset,0 0 0 2.5px #5cc8c4}
.crew{min-height:96px;display:flex;gap:6px;overflow-x:auto;padding:3px;scrollbar-color:#4f7f8c transparent}
.crew button{flex:none;width:66px;padding:2px 2px 5px;font-size:13px;background:#1b3c49}
.crew canvas{display:block;margin:auto}
.crew span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.drop{display:grid;gap:8px;padding:10px;background:#173641;box-shadow:0 0 0 1.5px #4f7f8c inset}
.drop.over{box-shadow:0 0 0 3px #5cc8c4 inset;background:#23505c}
.drop p{margin:0;font-size:13px;color:#a9c6c8}
.photo{display:grid;gap:8px}
.photo[hidden]{display:none}
.photo canvas{display:block;margin:auto;cursor:move;touch-action:none}
.photo canvas:focus-visible{outline:3px solid #5cc8c4;outline-offset:1px}
.note{font-size:13px;color:#a9c6c8;min-height:18px}`;

  // ---------- Overlay ----------

  // The host covers the window but lets every click through. Only the saucer, the characters
  // and the character maker take input.
  const host = h("div");
  const setHost = (styles) => { for (const [k, v] of Object.entries(styles)) host.style.setProperty(k, v, "important"); };
  setHost({ all: "initial", position: "fixed", margin: "0", padding: "0", border: "0", background: "transparent", overflow: "visible", "max-width": "none", "max-height": "none", "pointer-events": "none", "z-index": "2147483647", display: "block" });
  const shadow = host.attachShadow({ mode: "open" });
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(CSS);
  shadow.adoptedStyleSheets = [sheet];
  const root = h("div", { className: "root" });
  shadow.append(root);
  const show = (...els) => root.replaceChildren(...els);

  function place() {
    const card = state === "maker";
    root.classList.toggle("card", card);
    const w = card ? Math.min(360, W - EDGE * 2) : W, tall = card ? Math.min(690, H - EDGE * 2) : H;
    setHost({
      width: `${w}px`, height: `${tall}px`, right: "auto", bottom: "auto",
      left: `${card ? EDGE : 0}px`,
      top: `${card ? H - tall - EDGE : 0}px`,
      "border-radius": "0",
      "box-shadow": card ? "0 12px 34px rgba(4,16,22,.42)" : "none",
    });
  }

  // ---------- World ----------

  // Sizes on the page. Sprites are drawn at PX screen pixels per pixel.
  const PX = 3;
  const KINDS = {
    cow: { w: 90, h: 66, speed: 20 },
    cat: { w: 54, h: 45, speed: 38 },
    alien: { w: 54, h: 54, speed: 38 },
    custom: { w: 36, h: 93, speed: 14 },
  };
  const YELPS = {
    cow: ["Moo?", "Mooooo!", "Mmmmuh?!", "Moo-hoo-hoo", "MOO. MOO.", "Mrrrooop?", "Hmmmoo..."],
    cat: ["Mrow?", "Meowowow!", "Nyaaargh!", "Prrrt?", "Mlem", "Hhhhkkk!", "Mrrrp-ow?!"],
    alien: ["Myaaork!", "Bleep-mew?", "Zzzmrow!", "Meep meep!", "Nyoo-woo-woo"],
    boss: ["Harrrumph!", "Grrrmph.", "Hmmm?!", "Hup hup hup!", "Bah!", "Ahem. AHEM."],
    courier: ["Vrrroom!", "Beep beep!", "Hot hot hot!", "Ding-a-ding!", "Skrrrt!"],
    custom: ["Woooop!", "Blorp?!", "Hnnngh!", "Eeeeep!", "Wubba?", "Aaaauugh!", "Yoinks!", "Bwaaah!", "Gloop...", "Hoo-wee!", "Skrrrt!", "Nyoom!", "Ook?", "Ba-dum!", "Hrrrmph!"],
  };
  const HOLD = { cow: 2, cat: 1, alien: 1 }; // everyone in the crew comes along too
  const SPARK = ["#35c8d0", "#7ff0ea", "#1f98a8"];

  let W = 0, H = 0;
  let state = "scene", now = 0, last = 0, frame = 0, closed = false, makerPreview = null;
  let critters = [], bits = [], reply = null, touched = false;
  const ship = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, on: false, bounce: 0 };
  const drag = { mode: null, live: false, held: 0, sx: 0, sy: 0, dx: 0, dy: 0, x: 0, y: 0, who: null };
  const keys = new Set();

  const view = h("canvas", { className: "scene" });
  const out = view.getContext("2d");
  const shipEl = h("div", { className: "hit ship", tabIndex: 0, role: "application", "aria-label": "Saucer. Drag it over the animals to lift them, or use the arrow keys and Space. Click it, or press Enter, to change the pilot." });
  const handles = h("div", { className: "meadow" });

  // The buttons sit at the edge of the page, above the meadow
  const tools = h("div", { className: "tools" });
  const homeX = () => HOME / 2 + 6; // everyone lives on the left
  const low = () => H - 34, near = () => H - 9; // the strip along the bottom that characters walk on
  function goHome() {
    ship.tx = clamp(ship.tx, homeX() - 58, homeX() + 58);
    ship.ty = clamp(ship.ty, 116, Math.max(116, H - 190));
  }
  function measure() {
    const oldW = W, oldH = H;
    W = document.documentElement.clientWidth || innerWidth;
    H = innerHeight;
    view.width = Math.ceil(W / PX);
    view.height = Math.ceil(H / PX);
    out.imageSmoothingEnabled = false;
    view.style.width = `${view.width * PX}px`;
    view.style.height = `${view.height * PX}px`;
    if (!oldW) { ship.x = ship.tx = homeX(); ship.y = -60; ship.ty = Math.max(130, H - 330); }
    // Stay attached to the bottom
    const dy = oldW ? H - oldH : 0;
    for (const k of critters) { k.x = clamp(k.x, 20, W - 20); k.y += dy; k.gy += dy; k.goal = null; }
    ship.ty += dy;
    goHome();
  }

  // ---------- Who flies ----------

  const pilotNow = () => {
    const cfg = save.crew.find((p) => p.id === save.pilot);
    return cfg ? { kind: "custom", cfg } : { kind: ["cow", "cat"].includes(save.pilot) ? save.pilot : "alien" };
  };
  // Whoever takes the controls leaves the meadow, and the last pilot hops out
  function seat(id, guest) {
    const before = pilotNow();
    if (id === save.pilot) return;
    save.pilot = id;
    report("pilot");
    store.put("pilot");
    const taken = guest || critters.find((k) => (k.cfg ? k.cfg.id === id : k.kind === id));
    if (taken) taken.gone = true;
    else { const i = hold.findIndex((k) => (k.cfg ? k.cfg.id === id : k.kind === id)); if (i >= 0) hold.splice(i, 1); updateTools(); }
    spawn(before.kind, true, before.cfg);
    Object.assign(critters[critters.length - 1], { x: ship.x, y: ship.y - 30, vx: rand(80, 170) * (ship.x < homeX() ? 1 : -1), vy: -260, state: "fall", escape: 1 });
    critters = critters.filter((k) => !k.gone);
    ship.bounce = 1;
  }
  function nextPilot() {
    const ids = ["alien", ...save.crew.map((p) => p.id), "cow", "cat"], i = ids.indexOf(save.pilot);
    seat(ids[(i + 1) % ids.length]);
  }

  // ---------- Mushroom size ----------

  // A click flickers someone up to double size, and the next click back down
  const GROW = [1, 1.5, 1, 1.5, 2, 1.5, 2];
  function resize(k) {
    k.big = !k.big;
    report("grow");
    k.growing = calm ? 0 : 0.56;
    Object.assign(k, { say: k.big ? pick(["Biggg!", "Ta-daaah!", "Hoo-HAH!"]) : pick(["Smol.", "Eep!", "Pwoop..."]), sayFor: 1.4, wait: 1 });
    for (const other of critters) if (other !== k) other.sayFor = 0;
  }
  function applySize(k, dt) {
    k.growing = Math.max(0, (k.growing || 0) - dt);
    const step = Math.min(GROW.length - 1, Math.floor((1 - k.growing / 0.56) * GROW.length));
    k.grow = k.growing ? (k.big ? GROW[step] : 3 - GROW[step]) : k.big ? 2 : 1;
    k.w = k.w0 * k.grow;
    k.h = k.h0 * k.grow;
  }

  let spawned = 0;
  function spawn(kind, scatter, cfg) {
    const spot = (((spawned++ * 0.618) % 1) - 0.5) * 0.84; // golden-ratio steps keep the group spread out
    const dir = scatter ? pick([1, -1]) : 1, gy = rand(low(), near());
    const k = { kind, ...KINDS[kind], cfg, dir, x: scatter ? homeX() + spot * HOME : -34, y: gy, gy, vx: 0, vy: 0, rot: 0, size: 1, glow: 0, warp: 0, state: "walk", t: rand(0, 9), wait: 0, squash: 0, say: "", sayFor: 0 };
    if (cfg) { k.h = A.personTop(cfg) * PX; k.speed = cfg.trait === "speedy" ? 70 : 32; }
    Object.assign(k, { w0: k.w, h0: k.h, grow: 1, big: false });
    critters.push(k);
  }

  // Whoever is taken stays in the hold until the put-back button lets them out
  let hold = [], stocked = false;
  function release() {
    hold.forEach(({ kind, cfg }) => {
      spawn(kind, true, cfg);
      Object.assign(critters[critters.length - 1], { x: ship.x, y: ship.y + 40, vx: rand(-240, 240), vy: rand(-120, 60), state: "fall", escape: 1.2, size: 0.3 });
    });
    hold = [];
  }

  // Fills the meadow once, then only keeps up with changes made in the character maker
  function populate() {
    const everyone = () => [...critters, ...hold];
    if (!["alien", "cow", "cat"].includes(save.pilot) && !save.crew.some((p) => p.id === save.pilot)) {
      save.pilot = "alien"; // the pilot was deleted
      critters = critters.filter((k) => k.kind !== "alien");
      hold = hold.filter((k) => k.kind !== "alien");
    }
    if (!stocked) for (const [kind, count] of Object.entries(HOLD)) for (let i = kind === save.pilot ? 1 : 0; i < count; i++) spawn(kind, true);
    stocked = true;
    for (const k of everyone()) if (k.cfg) {
      const cfg = save.crew.find((p) => p.id === k.cfg.id);
      k.gone = !cfg;
      if (cfg) Object.assign(k, { cfg, h0: A.personTop(cfg) * PX });
    }
    critters = critters.filter((k) => !k.gone);
    hold = hold.filter((k) => !k.gone);
    const known = everyone().map((k) => k.cfg?.id);
    for (const p of save.crew) if (!known.includes(p.id) && p.id !== save.pilot) spawn("custom", true, p);
  }

  // The beam falls at a slant, towards the middle of the page
  let lean = null;
  const field = A.meadow(Math.round((HOME + 50) / PX), 17);
  const beamTop = () => ship.y + 18;
  const beamX = (y) => ship.x - (lean ?? 0) * (y - beamTop());
  const beamHalf = (y) => 24 + 72 * clamp((y - beamTop()) / Math.max(260, H - 14 - beamTop()), 0, 1);
  const inBeam = (x, y, w) => ship.on && y > beamTop() - 6 && Math.abs(x - beamX(y)) < beamHalf(y) + w * 0.12;

  function shout(k) {
    if (k.sayFor > 0) return;
    k.say = k.cfg?.line && Math.random() < 0.4 ? k.cfg.line : pick((YELPS[k.cfg?.role] || YELPS[k.kind]));
    for (const other of critters) other.sayFor = 0; // one voice at a time
    k.sayFor = 1.8;
    // Someone left on the ground calls out the name
    const friend = k.cfg && k.state === "walk" && critters.find((q) => q.cfg && q !== k && q.state === "walk");
    reply = friend ? { who: friend, name: k.cfg.name, wait: 1.9 } : null;
  }
  function callOut(dt) {
    if (!reply || (reply.wait -= dt) > 0) return;
    const { who, name } = reply;
    reply = null;
    if (who.gone || who.state !== "walk") return;
    for (const other of critters) other.sayFor = 0;
    Object.assign(who, { say: name + name.slice(-1).repeat(3), sayFor: 2, wait: 2.2, dir: Math.sign(ship.x - who.x) || 1 });
  }

  function take(k) {
    k.gone = true;
    hold.push({ kind: k.kind, cfg: k.cfg });
    swallow();
    updateTools();
  }
  function swallow() {
    report("beam");
    ship.bounce = 1;
    for (let i = 0; i < 12; i++) {
      const a = rand(0, A.TAU), v = rand(30, 130);
      bits.push({ x: ship.x, y: ship.y + 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rand(0.4, 0.9), color: pick(SPARK) });
    }
  }

  function moveCritter(k, dt) {
    k.t += dt;
    k.sayFor -= dt;
    k.escape = Math.max(0, (k.escape || 0) - dt);
    applySize(k, dt);
    k.squash = Math.max(0, k.squash - dt * 4);
    const tall = k.h, mid = k.y - (tall * k.size) / 2;
    if (k.state === "held") {
      k.vx = (clamp(drag.x, 10, W - 10) - k.x) * 12;
      k.vy = (drag.y + tall / 2 - k.y) * 12;
      k.x += k.vx * dt;
      k.y += k.vy * dt;
      k.rot += (clamp(k.vx * 0.004, -0.7, 0.7) - k.rot) * 8 * dt;
      k.glow += ((inBeam(k.x, mid, k.w) ? 1 : 0.25) - k.glow) * 6 * dt;
      return;
    }
    const caught = !k.escape && inBeam(k.x, mid, k.w) && (k.state === "lift" || critters.filter((q) => q.state === "lift").length < 3);
    k.glow += ((caught ? 1 : 0) - k.glow) * 7 * dt;
    const pull = k.state === "lift" && !calm ? clamp(1.05 - (mid - beamTop()) / 190, 0.12, 1) : 0;
    k.warp += (pull - k.warp) * 6 * dt;
    if (caught && k.state !== "lift") { if (k.state === "walk") shout(k); k.state = "lift"; }
    if (k.state === "lift") {
      if (!caught) { k.state = "fall"; return; }
      k.vy += (-Math.max(82, (near() - ship.y) / 3.2) - k.vy) * 2.2 * dt;
      k.vx += ((beamX(mid) - k.x) * 4 - k.vx) * 4 * dt;
      k.rot += (Math.sin(k.t * 2.2) * 0.42 - k.rot) * 2.5 * dt;
      k.x += k.vx * dt;
      k.y += k.vy * dt;
      k.size = clamp((mid - beamTop()) / 90 + 0.3, 0.3, 1);
      if (mid < beamTop() + 10) take(k);
    } else if (k.state === "fall") {
      k.vy = Math.min(900, k.vy + 620 * dt);
      k.x += k.vx * dt;
      k.y += k.vy * dt;
      k.rot *= 1 - 3 * dt;
      k.size = Math.min(1, k.size + dt * 3);
      if (k.x < 16 || k.x > W - 16) { k.x = clamp(k.x, 16, W - 16); k.vx *= -0.5; }
      if (!k.escape && Math.hypot(k.x - ship.x, mid - ship.y) < 30) return take(k); // tossed straight into the saucer
      if (k.y >= k.gy && k.vy > 0) {
        if (k.vy > 170) Object.assign(k, { y: k.gy, vy: -k.vy * 0.28, vx: k.vx * 0.5, squash: 1 });
        else Object.assign(k, { y: k.gy, vy: 0, vx: 0, rot: 0, size: 1, state: "walk", wait: 0.8, squash: 0.7 });
      }
    } else {
      k.wait -= dt;
      k.moving = k.wait <= 0;
      // Everyone roams the whole width of the page: pick a spot, stroll or trot there, look around, repeat
      if (k.moving) {
        if (k.goal == null) Object.assign(k, { goal: rand(24, W - 24), lane: rand(low(), near()), pace: Math.random() < 0.25 ? rand(2, 2.8) : rand(0.8, 1.4) });
        const dx = k.goal - k.x, step = k.speed * k.pace * dt;
        k.dir = Math.sign(dx) || k.dir;
        k.x += k.dir * Math.min(step, Math.abs(dx));
        k.gy += clamp(k.lane - k.gy, -step * 0.3, step * 0.3);
        k.y = k.gy;
        // Sometimes they change their mind halfway
        if (Math.abs(dx) < 3 || Math.random() < dt * 0.12) Object.assign(k, { goal: null, wait: rand(0.6, 3.5) });
      }
      k.hop = k.cfg?.trait === "jumpy" && k.moving ? Math.abs(Math.sin(k.t * 5)) * 13 : 0;
    }
  }

  function update(dt) {
    now += dt;
    const ax = keys.has("arrowright") - keys.has("arrowleft"), ay = keys.has("arrowdown") - keys.has("arrowup");
    if (drag.mode === "ship" && drag.live) { ship.tx = drag.x + drag.dx; ship.ty = drag.y + drag.dy; }
    ship.tx = clamp(ship.tx + ax * 260 * dt, 60, W - 60);
    ship.ty = clamp(ship.ty + ay * 220 * dt, 106, H - 110);
    // A quick press is a click. Moving or holding on makes it a drag.
    if (drag.mode && !drag.live && ((drag.held += dt) > 0.2 || Math.hypot(drag.x - drag.sx, drag.y - drag.sy) > 5)) startDrag();
    ship.on = (drag.mode === "ship" && drag.live) || keys.has(" ");
    // Hold still under the pointer so the buttons are easy to press
    const bob = calm || ship.on || shipEl.matches(":hover, :focus-within") ? 0 : Math.sin(now * 1.4) * 5;
    const pull = ship.on ? 10 : 4;
    ship.vx = (ship.tx - ship.x) * pull;
    ship.x += ship.vx * dt;
    ship.y += (ship.ty + bob - ship.y) * pull * dt;
    const slant = -0.24;
    lean = lean === null ? slant : lean + (slant - lean) * 2 * dt;
    ship.bounce = Math.max(0, ship.bounce - dt * 2.6);
    for (const k of critters) moveCritter(k, dt);
    critters = critters.filter((k) => !k.gone);
    callOut(dt);
    // Now and then someone makes a noise for no reason at all
    if (Math.random() < dt * 0.14 && !critters.some((k) => k.sayFor > 0)) {
      const k = pick(critters.filter((q) => q.state === "walk"));
      if (k) { Object.assign(k, { say: pick((YELPS[k.cfg?.role] || YELPS[k.kind])), sayFor: 1.6, wait: 1.6 }); }
    }
    if (ship.on) grabFromPage();
    moveWarp(dt);
    for (const p of items) moveItem(p, dt);
    items = items.filter((p) => !p.done);
    if (ship.on && Math.random() < dt * (calm ? 5 : 20)) {
      const y = rand(beamTop() + 20, H - 20);
      bits.push({ x: beamX(y) + rand(-0.85, 0.85) * beamHalf(y), y, vx: 0, vy: -rand(18, 60), t: 0, life: rand(1.2, 2.6), color: pick(SPARK), float: true });
    }
    for (const b of bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.float && b.y < beamTop() + 6) b.t = b.life; }
    bits = bits.filter((b) => b.t < b.life);
  }

  // ---------- Page elements as loot ----------

  // Nothing on the page is marked or changed until the beam touches it. The original then turns
  // invisible in place, and a paper-like copy flies. Closing the toy puts everything back.
  const loot = h("div", { className: "loot" });
  const PICKABLE = "img,picture,svg,video,canvas,h1,h2,h3,h4,h5,h6,button,a,input,textarea,select,p,li,dt,dd,summary,figure,blockquote,pre,td,th,label,[role=button],[role=img],[role=treeitem],[role=option],[role=tab]";
  const SKIP = new Set(["script", "style", "iframe", "object", "embed", "noscript", "link", "template"]);
  let items = [], nextGrab = 0;

  // ---------- Warping ----------

  // `ripple` is a beam-shaped window that bends whatever part of the page is behind it.
  const ripple = h("div", { className: "ripple", hidden: true });
  const svg = (tag, attrs, ...kids) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.append(...kids);
    return el;
  };
  const warpFilter = (id, frequency) => {
    const noise = svg("feTurbulence", { type: "fractalNoise", baseFrequency: frequency, numOctaves: 1, seed: 4, result: "n" });
    const bend = svg("feDisplacementMap", { in: "SourceGraphic", in2: "n", scale: 0, xChannelSelector: "R", yChannelSelector: "G" });
    return { noise, bend, el: svg("filter", { id, x: "-20%", y: "-20%", width: "140%", height: "140%", "color-interpolation-filters": "sRGB" }, noise, bend) };
  };
  const pageWarp = warpFilter("bn-page", "0.012 0.03"), itemWarp = warpFilter("bn-item", "0.02 0.05");
  const filters = svg("svg", { width: 0, height: 0, "aria-hidden": "true" }, pageWarp.el, itemWarp.el);
  let warpPower = 0, warpTick = 0;

  function moveWarp(dt) {
    warpPower += ((ship.on && !calm ? 1 : 0) - warpPower) * 6 * dt;
    ripple.hidden = warpPower < 0.03;
    if (ripple.hidden && !items.length) return;
    const y0 = beamTop() + 8, y1 = H - 12, a = beamHalf(y0), b = beamHalf(y1);
    ripple.style.clipPath = `polygon(${beamX(y0) - a}px ${y0}px,${beamX(y0) + a}px ${y0}px,${beamX(y1) + b}px ${y1}px,${beamX(y1) - b}px ${y1}px)`;
    if ((warpTick = !warpTick)) return; // half rate is plenty for noise
    const flow = Math.sin(now * 2.1);
    pageWarp.noise.setAttribute("baseFrequency", `${0.012 + flow * 0.003} ${0.03 + Math.cos(now * 2.7) * 0.007}`);
    pageWarp.bend.setAttribute("scale", (warpPower * (46 + Math.sin(now * 5) * 14)).toFixed(1));
    itemWarp.noise.setAttribute("baseFrequency", `${0.018 + flow * 0.005} ${0.045 + Math.cos(now * 3.3) * 0.012}`);
    itemWarp.bend.setAttribute("scale", (30 + Math.sin(now * 6) * 12).toFixed(1));
  }

  const MEDIA = "img,svg,video,canvas,input,textarea,select";
  const visible = (el) => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
  // Text that a stylesheet adds, such as the glyphs of an icon font
  const glyph = (el, which) => { const v = getComputedStyle(el, which).content; return /^"[^"]+"/.test(v) ? v.match(/^"([^"]+)"/)[1] : ""; };
  const ownContent = (el) => el.matches(MEDIA) || [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim())
    || getComputedStyle(el).backgroundImage.includes("url(") || !!glyph(el, "::before") || !!glyph(el, "::after");

  function suitable(el) {
    if (!el || el === document.body || el === document.documentElement || el.ownerSVGElement) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 7 || r.height < 7 || r.width > W * 0.92 || r.height > H * 0.6) return false;
    if (r.top + r.height / 2 < beamTop() + 20) return false; // mostly above the hatch already
    if (el.closest("[data-beam-keep]") || el.querySelector("[data-beam-keep]")) return false; // the practice page keeps its instructions
    if (el.type === "password" || el.contains(document.activeElement) || el.querySelector("iframe,object,embed,input[type=password]")) return false;
    // A piece that is already in the hold leaves a gap, but the rest around it can still go
    if (items.some((p) => p.el.contains(el) || (p.state !== "gone" && el.contains(p.el)))) return false;
    const inside = el.querySelectorAll("*");
    return inside.length <= 160 && visible(el) && [el, ...inside].some((n) => !n.ownerSVGElement && ownContent(n) && visible(n));
  }

  // The innermost element under a point, including ones that ignore the mouse
  function innermost(el, x, y) {
    for (let depth = 0; depth < 14 && el.localName !== "svg"; depth++) {
      const next = [...el.children].reverse().find((n) => {
        const r = n.getBoundingClientRect();
        return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom && !SKIP.has(n.localName) && visible(n);
      });
      if (!next) break;
      el = next;
    }
    return el;
  }

  // What to take at a point: a whole control, picture or block of text where possible
  function choose(x, y) {
    for (const top of document.elementsFromPoint(x, y)) {
      if (top === host) continue;
      let el = innermost(top, x, y);
      if (el.isContentEditable) {
        // Leave the inside of an editor alone, so a draft is never altered. Take the box around it.
        while (el.isContentEditable && el.parentElement) el = el.parentElement;
        for (let i = 0; i < 6 && el; i++, el = el.parentElement) if (suitable(el)) return el;
        return null;
      }
      const list = [el.closest("button,a,[role=button]"), el.closest("svg"), el.closest(PICKABLE)];
      if (ownContent(el)) {
        let block = el;
        while (getComputedStyle(block).display.startsWith("inline") && block.parentElement) block = block.parentElement;
        list.push(block, el);
      }
      const found = list.find(suitable);
      if (found) return found;
      // Anything further down is hidden behind this one
      if (!/^(transparent|rgba\(.*, 0\))$/.test(getComputedStyle(top).backgroundColor)) return null;
    }
    return null;
  }

  function grabFromPage() {
    if (now < nextGrab || items.filter((p) => p.state === "lift").length >= 3) return;
    for (let tries = 0; tries < 4; tries++) {
      const y = rand(beamTop() + 6, H - 10), el = choose(beamX(y) + rand(-0.9, 0.9) * beamHalf(y), y);
      if (!el) continue;
      nextGrab = now + 0.25;
      liftItem(el);
      return;
    }
  }

  // Copies an element with its computed look, so it survives outside the page's stylesheets.
  function replica(node) {
    if (node.nodeType === 3) return document.createTextNode(node.data);
    if (node.nodeType !== 1 || SKIP.has(node.localName)) return null;
    let copy;
    if (node.localName === "svg") {
      copy = node.cloneNode(true);
      for (const use of node.querySelectorAll("use")) {
        const ref = document.getElementById((use.getAttribute("href") || use.getAttribute("xlink:href") || "").replace(/^#/, ""));
        if (ref) copy.append(ref.cloneNode(true)); // icons kept in a shared sheet
      }
    } else if (node.localName === "video" || node.localName === "canvas") {
      copy = document.createElement("canvas");
      copy.width = node.videoWidth || node.width || 1;
      copy.height = node.videoHeight || node.height || 1;
      try { copy.getContext("2d").drawImage(node, 0, 0, copy.width, copy.height); } catch { /* leave it blank */ }
    } else {
      copy = node.localName.includes("-") || node.localName === "slot" ? document.createElement("span") : node.cloneNode(false);
      const kids = node.localName === "slot" ? node.assignedNodes({ flatten: true }) : (node.shadowRoot || node).childNodes;
      for (const kid of kids) { const k = replica(kid); if (k) copy.append(k); }
      for (const which of ["::before", "::after"]) {
        const text = glyph(node, which);
        if (!text) continue;
        const mark = document.createElement("span"), look = getComputedStyle(node, which);
        mark.textContent = text;
        for (const prop of look) mark.style.setProperty(prop, look.getPropertyValue(prop));
        if (which === "::before") copy.prepend(mark); else copy.append(mark);
      }
      if (node.matches("input:not([type=file]),textarea,select")) copy.value = node.value;
    }
    copy.removeAttribute("id");
    copy.removeAttribute("contenteditable");
    const st = getComputedStyle(node);
    for (const prop of st) copy.style.setProperty(prop, st.getPropertyValue(prop));
    copy.style.setProperty("transition", "none");
    copy.style.setProperty("animation", "none");
    if (node.localName === "img") {
      copy.removeAttribute("srcset");
      copy.removeAttribute("sizes");
      copy.loading = "eager";
      copy.src = node.currentSrc || node.src;
    }
    return copy;
  }

  function liftItem(el) {
    const r = el.getBoundingClientRect(), copy = replica(el);
    if (!copy) return;
    let paper = "", node = el;
    while (node && !paper) { const v = getComputedStyle(node).backgroundColor; if (!/^(transparent|rgba\(.*, 0\))$/.test(v)) paper = v; node = node.parentElement; }
    paper ||= "#fff";
    const set = { position: "absolute", left: "0", top: "0", right: "auto", bottom: "auto", width: `${r.width}px`, height: `${r.height}px`, "min-width": "0", "min-height": "0", "max-width": "none", "max-height": "none", margin: "0", float: "none", "box-sizing": "border-box", opacity: "1", visibility: "visible", "pointer-events": "none", translate: "none", rotate: "none", scale: "none", "transform-origin": "50% 50%", "background-color": paper, "box-shadow": `0 0 0 4px ${paper}, 0 0 0 5.6px #10141c, 0 6px 18px 3px rgba(27,26,69,.4)` };
    for (const [k, v] of Object.entries(set)) copy.style.setProperty(k, v);
    if (copy.style.display.startsWith("inline") || copy.style.display === "table-cell") copy.style.display = "block";
    const s = el.style, saved = ["opacity", "pointer-events"].map((k) => [k, s.getPropertyValue(k), s.getPropertyPriority(k)]);
    // Something wide may be caught by its end, so give it time to swing under the saucer
    const middle = r.top + r.height / 2, reach = Math.max(0, Math.abs(r.left + r.width / 2 - beamX(middle)) - beamHalf(middle) - r.width * 0.4) + 24;
    items.push({ el, copy, saved, reach, styled: el.hasAttribute("style"), w: r.width, h: r.height, x: r.left + r.width / 2, y: r.top + r.height / 2, vx: 0, vy: 0, rot: 0, spin: rand(-0.7, 0.7), size: 1, warp: 0, bent: false, wait: 0, state: "lift" });
    s.setProperty("opacity", "0", "important");
    s.setProperty("pointer-events", "none", "important");
    loot.append(copy);
  }

  function putBack(p) {
    p.copy.remove();
    p.done = true;
    for (const [k, value, priority] of p.saved) {
      if (value) p.el.style.setProperty(k, value, priority);
      else p.el.style.removeProperty(k);
    }
    // Reading the attribute first makes Chrome sync it, otherwise removal leaves style="" behind
    if (!p.styled && !p.el.getAttribute("style")) p.el.removeAttribute("style");
  }
  const putAllBack = () => { items.forEach(putBack); items = []; };

  // Everything in the hold flies out of the hatch and back to where it belongs.
  function returnLoot() {
    report("back");
    release();
    items.filter((p) => p.state === "gone").forEach((p, i) => {
      Object.assign(p, { state: "home", x: ship.x, y: ship.y + 16, vx: rand(-260, 260), vy: rand(60, 260), size: 0.12, wait: calm ? 0 : i * 0.07 });
    });
    updateTools();
  }

  function moveItem(p, dt) {
    if (p.state === "gone") return;
    // Some sites redraw their lists all the time. Whatever is already flying may finish its trip.
    if (!p.el.isConnected && !(p.state === "lift" && ship.on)) return putBack(p);
    if ((p.wait -= dt) > 0) return;
    if (p.state === "lift" && ship.on && p.y > beamTop() - 30 && Math.abs(p.x - beamX(p.y)) < beamHalf(p.y) + p.w * 0.4 + p.reach) {
      p.reach *= 1 - 0.8 * dt;
      const heavy = clamp(Math.sqrt(p.w * p.h) / 170, 0.8, 1.7);
      p.vy += (-Math.max(120, (H - ship.y) / 2.6) / heavy - p.vy) * 2.4 * dt;
      p.vx += ((beamX(p.y) - p.x) * 4.5 - p.vx) * 5 * dt;
      p.rot += (Math.sin(now * 3 + p.spin * 9) * 0.22 - p.rot) * 3 * dt;
      if (!calm && !p.bent) { p.bent = true; p.copy.style.filter = "url(#bn-item)"; }
      const fit = Math.min(1, 40 / Math.max(p.w, p.h)), near = clamp((p.y - beamTop()) / 230, 0, 1);
      p.size += (fit + (1 - fit) * near - p.size) * 6 * dt;
      p.warp += ((calm ? 0 : 1 - near) - p.warp) * 5 * dt;
      if (p.y < beamTop() + 9) {
        p.state = "gone";
        p.display = p.copy.style.display;
        p.copy.style.display = "none";
        swallow();
        updateTools();
        return;
      }
    } else {
      p.state = "home";
      const r = p.el.getBoundingClientRect(), dx = r.left + r.width / 2 - p.x, dy = r.top + r.height / 2 - p.y;
      p.vx += (dx * 55 - p.vx * 11) * dt;
      p.vy += (dy * 55 - p.vy * 11) * dt;
      p.rot *= 1 - 6 * dt;
      p.size += (1 - p.size) * 5 * dt;
      p.warp *= 1 - 5 * dt;
      if (p.bent && Math.hypot(dx, dy) < 90) { p.bent = false; p.copy.style.filter = "none"; }
      if (Math.hypot(dx, dy) < 1.5 && Math.hypot(p.vx, p.vy) < 25 && p.size > 0.97) return putBack(p);
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.copy.style.display === "none") p.copy.style.display = p.display;
    p.copy.style.transform = `translate(${p.x - p.w / 2}px,${p.y - p.h / 2}px) rotate(${p.rot}rad) perspective(${Math.max(260, p.h * 2)}px) rotateX(${p.warp * 52}deg) skewX(${Math.sin(now * 9 + p.spin * 8) * p.warp * 24}deg) scale(${p.size * (1 - p.warp * 0.35)},${p.size * (1 + p.warp * 1.9)})`;
  }

  // ---------- Rendering ----------

  // A soft ellipse built from whole rows of pixels
  function pixelOval(x, y, rx, ry, color) {
    out.fillStyle = color;
    for (let row = -Math.floor(ry); row <= ry; row++) {
      const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - (row / (ry + 0.5)) ** 2)));
      out.fillRect(Math.round(x) - half, Math.round(y) + row, half * 2, 1);
    }
  }

  // Flat steps of teal that thin out towards the ground
  function drawBeam() {
    const y0 = Math.round(beamTop() / PX) - 4, y1 = Math.round((H - 12) / PX), foot = beamX(H - 12) / PX, b = beamHalf(H) / PX;
    pixelOval(foot, y1, b * 1.25, 4, "rgba(84,150,96,.5)");
    for (let y = y0; y < y1; y++) {
      const f = Math.floor(((y - y0) / (y1 - y0)) * 14) / 14;
      const left = Math.round((beamX(y * PX) - beamHalf(y * PX)) / PX), right = Math.round((beamX(y * PX) + beamHalf(y * PX)) / PX);
      out.fillStyle = `rgba(${Math.round(f * 24)},${Math.round(104 + f * 40)},${Math.round(124 - f * 10)},${(0.88 - f * 0.42).toFixed(3)})`;
      out.fillRect(left, y, right - left, 1);
    }
    // Lit grass
    for (let i = -11; i <= 11; i++) {
      out.fillStyle = i % 3 ? "#6c9a68" : "#9cb87c";
      out.fillRect(Math.round(foot + (i / 11) * b * 1.1 + Math.sin(i * 9)), y1 + 1 - ((i * 7) & 1), 1, 2);
    }
  }

  const snap = (v) => Math.round(v / PX) * PX;
  function drawCritter(k) {
    const ground = k.state === "walk", s = k.size * k.grow;
    pixelOval(k.x / PX, k.gy / PX, (k.w * (ground ? 0.4 : 0.28)) / PX, 1, "rgba(16,20,28,.28)");
    const mode = !ground ? "lift" : k.cfg && k.sayFor > 0 ? "call" : k.moving ? "walk" : "idle";
    const cell = A.sprite(k.kind, k.cfg, k.t, mode, k.dir, k.glow);
    const x = Math.round(k.x / PX), y = Math.round((k.y - (k.hop || 0)) / PX) + (k.squash > 0.4 ? 1 : 0);
    if (s > 0.99 && s < 1.01 && k.warp < 0.03) { out.drawImage(cell, x - A.MID, y - A.FOOT); return; }
    // Row by row, so the picture can sway and stretch like a noodle on its way up
    const long = s * (1 + k.warp * 0.9), step = Math.ceil(long);
    for (let row = 0; row < A.CELL; row++) {
      const f = clamp((row - 20) / (A.FOOT - 20), 0, 1);
      const w = Math.max(1, Math.round(A.CELL * s * (1 - k.warp * (0.75 - f * 0.55))));
      const sway = Math.round(Math.sin(f * 8 - k.t * 12) * k.warp * 3.5);
      out.drawImage(cell, 0, row, A.CELL, 1, x - (w >> 1) + sway, y - Math.round((A.FOOT - row) * long), w, step);
    }
  }

  // Speech is lettered in pixels. Names or lines in other scripts fall back to normal text.
  const bubbleEl = h("div", { className: "say", hidden: true });
  function bubble(words, x, y, below) {
    const tw = A.textWidth(words);
    bubbleEl.hidden = tw > 0 && (tw + 8) * PX < W;
    if (bubbleEl.hidden) {
      const w = tw + 6, tail = Math.round(x / PX), left = clamp(tail - (w >> 1), 2, view.width - w - 2), top = Math.round(y / PX) - 4;
      const box = (grow, color) => {
        out.fillStyle = color;
        out.fillRect(left + 1 - grow, top - grow, w - 2 + grow * 2, 9 + grow * 2);
        out.fillRect(left - grow, top + 1 - grow, w + grow * 2, 7 + grow * 2);
        if (below) { out.fillRect(tail - 1 - grow, top - 1 - grow, 3 + grow * 2, 1 + grow); out.fillRect(tail - grow, top - 2 - grow, 1 + grow * 2, 1 + grow); }
        else { out.fillRect(tail - 1 - grow, top + 9, 3 + grow * 2, 1 + grow); out.fillRect(tail - grow + 1, top + 10, 1 + grow * 2, 1 + grow); }
      };
      box(1, "#10141c");
      box(0, "#ffffff");
      A.text(out, words, left + 3, top + 2, "#10141c");
      return;
    }
    if (bubbleEl.textContent !== words) bubbleEl.textContent = words;
    bubbleEl.classList.toggle("up", below);
    const w = bubbleEl.offsetWidth, left = clamp(x - w / 2, 10, Math.max(10, W - w - 10));
    bubbleEl.style.setProperty("--tail", `${clamp(x - left - w / 2, -w / 2 + 12, w / 2 - 12)}px`);
    bubbleEl.style.transform = `translate(${snap(left)}px,${snap(y - 13)}px)`;
  }

  // Invisible handles follow the drawing, so everything between them stays clickable on the page.
  function moveHandles() {
    shipEl.style.transform = `translate(${ship.x - 92}px,${ship.y - 78}px)`;
    for (const k of critters) {
      const s = k.size, w = Math.max(30, k.w * s), tall = Math.max(30, k.h * s);
      if (!k.el) { k.el = h("div", { className: "hit" }); k.el.critter = k; handles.append(k.el); }
      k.el.style.zIndex = k.state === "walk" ? Math.round(k.gy) : 9999; // same order as they are drawn
      k.el.style.width = `${w}px`;
      k.el.style.height = `${tall}px`;
      k.el.style.transform = `translate(${k.x - w / 2}px,${k.y - tall}px)`;
    }
    for (const el of [...handles.children]) if (!critters.includes(el.critter)) el.remove();
  }

  function render() {
    out.clearRect(0, 0, view.width, view.height);
    out.drawImage(field, Math.round(homeX() / PX - field.width / 2), Math.ceil(H / PX) - field.height);
    if (ship.on) drawBeam();
    critters.filter((k) => k.state === "walk").sort((a, b) => a.gy - b.gy).forEach(drawCritter);
    critters.filter((k) => k.state !== "walk").forEach(drawCritter);
    for (const b of bits) if (b.life - b.t > 0.25 || Math.floor(b.t * 16) % 2) { out.fillStyle = b.color; out.fillRect(Math.round(b.x / PX), Math.round(b.y / PX), 1, 1); }
    const shake = calm ? 0 : Math.round(Math.sin(now * 60) * ship.bounce * 1.4);
    A.ufo(out, Math.round(ship.x / PX) + shake, Math.round((ship.y - Math.sin(ship.bounce * Math.PI) * 6) / PX), now, ship.on, pilotNow());
    moveHandles();
    const talking = critters.find((k) => k.sayFor > 0);
    if (talking) bubble(talking.say, talking.x, Math.max(66, talking.y - talking.h * talking.size - 34), false);
    else if (!touched) bubble("Drag me around", ship.x, ship.y + 48, true);
    else bubbleEl.hidden = true;
  }

  function loop(ms) {
    if (closed) return;
    frame = requestAnimationFrame(loop);
    const dt = Math.min(0.033, (ms - last) / 1000 || 0);
    last = ms;
    if (state === "maker") return makerPreview?.(dt);
    update(dt);
    render();
  }

  // ---------- Playing: drag the saucer, or pick up anyone directly ----------

  const layer = h("div", {}, handles, shipEl, tools);
  layer.addEventListener("pointerdown", (e) => {
    const el = e.target.closest(".hit");
    if (e.button || !el) return;
    const who = el.critter;
    Object.assign(drag, { mode: who ? "critter" : "ship", who, live: false, held: 0, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, dx: ship.x - e.clientX, dy: ship.y - e.clientY });
    if (who) e.preventDefault(); // leave the page's focus and selection alone
    root.classList.add("busy");
    el.setPointerCapture(e.pointerId);
  });
  layer.addEventListener("pointermove", (e) => drag.mode && Object.assign(drag, { x: e.clientX, y: e.clientY }));
  function startDrag() {
    drag.live = true;
    const who = drag.who;
    if (!who) { touched = true; return; }
    shout(who);
    Object.assign(who, { state: "held", hop: 0 });
  }
  function settle() {
    goHome();
  }
  const letGo = (e) => {
    const k = drag.who, moved = Math.hypot(drag.x - drag.sx, drag.y - drag.sy) > 5;
    if (!drag.mode) return;
    if (!drag.live && moved) startDrag();
    if (!drag.live) {
      if (e.type === "pointerup") { if (k) resize(k); else nextPilot(); }
    } else if (k && !k.gone) {
      const aboard = Math.abs(drag.x - ship.x) < 78 && drag.y > ship.y - 95 && drag.y < ship.y + 30;
      Object.assign(k, { state: "fall", gy: rand(low(), near()), vx: clamp(k.vx, -420, 420), vy: clamp(k.vy, -520, 520) });
      if (aboard) seat(k.cfg ? k.cfg.id : k.kind, k); // dropped on the saucer: takes the controls
    } else if (drag.mode === "ship") settle(); // let go on the other half of the window and everyone moves over there
    drag.mode = drag.who = null;
    root.classList.remove("busy");
  };
  layer.addEventListener("pointerup", letGo);
  layer.addEventListener("pointercancel", letGo);

  let undo = null;
  const updateTools = () => { if (undo) undo.hidden = !hold.length && !items.some((p) => p.state === "gone"); };

  let closePhoto = () => {}, nudgePhoto = () => false, pastePhoto = async () => {};
  function menu() {
    closePhoto();
    state = "scene";
    makerPreview = null;
    populate();
    const ink = "#fff";
    const make = button(icon(24, (x) => { A.ellipse(x, 10, 8, 4, 4, ink); A.shape(x, ink, () => { x.moveTo(3, 21); x.quadraticCurveTo(3, 13, 10, 13); x.quadraticCurveTo(17, 13, 17, 21); }); A.line(x, "#5cc8c4", 2.2, 19, 4, 19, 11); A.line(x, "#5cc8c4", 2.2, 15.5, 7.5, 22.5, 7.5); }), "", () => maker());
    undo = button(icon(24, (x) => { A.stroke(x, "#5cc8c4", 2.3, () => x.arc(12, 13, 6.5, -2.5, 2.2)); A.shape(x, "#5cc8c4", () => { x.moveTo(3, 4); x.lineTo(12, 6); x.lineTo(5, 12.5); }); }), "", returnLoot);
    const shut = button(icon(24, (x) => { A.line(x, ink, 2.2, 7, 7, 17, 17); A.line(x, ink, 2.2, 17, 7, 7, 17); }), "", close);
    for (const [b, text] of [[make, "Make a character"], [undo, "Put the page back"], [shut, "Close"]]) { b.title = text; b.setAttribute("aria-label", text); }
    tools.replaceChildren(h("div", {}, undo, make, shut));
    updateTools();
    show(filters, ripple, loot, view, bubbleEl, layer);
    place();
  }

  // ---------- Character maker ----------

  const LABELS = { hair: "Style", hairColor: "Hair color", ears: "Ears", eyes: "Eyes", skin: "Skin", outfit: "Outfit", topColor: "Main color", pantsColor: "Pants", extra: "Accessory", beard: "Beard", trait: "Personality" };
  const TABS = { Face: ["skin", "eyes", "beard", "ears"], Hair: ["hair", "hairColor"], Clothes: ["outfit", "topColor", "pantsColor", "extra"], Body: ["height", "width", "head", "trait"] };
  const RANGES = { height: ["Height", 0.75, 1.35], width: ["Build", 0.75, 1.45], head: ["Head size", 0.8, 1.4] };
  const NAMES = ["Pudding", "Kiwi", "Mochi", "Turnip", "Biscuit", "Ziggy", "Noodle", "Plum"];
  const LINES = ["Wheeeee!", "Bloop bloop!", "Gwaaaah!", "Hoo hoo hoo?", "Zoinkle!", "Mip mip!", "Oogh...", "Yip yip yip!"];

  function randomCharacter() {
    const p = { id: `c${Date.now()}`, name: pick(NAMES), line: pick(LINES) };
    for (const [k, v] of Object.entries(A.OPTIONS)) p[k] = pick(v);
    for (const [k, v] of Object.entries(A.COLORS)) p[k] = pick(v);
    for (const [k, [, a, b]] of Object.entries(RANGES)) p[k] = +rand(a, b).toFixed(2);
    return p;
  }

  function maker(editing) {
    state = "maker";
    items = items.filter((p) => p.state === "gone" || putBack(p)); // nothing hangs in mid-air meanwhile
    let draft = editing ? { ...editing } : randomCharacter();
    let tab = "Face", t = 0, armed = false;
    const isSaved = () => save.crew.some((p) => p.id === draft.id);

    const preview = h("canvas", { className: "pixel", width: 60, height: 64, role: "img", "aria-label": "Preview of your character floating in the beam" });
    const name = h("input", { type: "text", id: "bn-name", maxLength: 12, on: { input: () => (draft.name = name.value) } });
    const say = h("input", { type: "text", id: "bn-line", maxLength: 28, on: { input: () => (draft.line = say.value) } });
    const tabs = h("div", { className: "tabs" });
    const opts = h("div", { className: "opts" });
    const crew = h("div", { className: "crew" });
    const note = h("span", { className: "note", role: "status" });
    const actions = h("div", { className: "row" });

    // Thumbnail of the head, or of the clothes
    const bust = (p, clothes) => {
      const k = h("canvas", { className: "pixel", width: 16, height: 16 }), g = k.getContext("2d");
      k.style.width = k.style.height = "64px";
      const top = A.personTop(p), skip = clothes ? Math.round(7 * p.head) - 1 : -4;
      g.drawImage(A.sprite("custom", p, 1, "idle"), A.MID - 8, A.FOOT - top + skip, 16, 16, 0, 0, 16, 16);
      return k;
    };

    const drawOptions = () => {
      const keep = opts.scrollTop;
      opts.replaceChildren(...TABS[tab].map((key) => {
        if (RANGES[key]) {
          const [text, min, max] = RANGES[key];
          const range = h("input", { type: "range", id: `bn-${key}`, on: { input: () => (draft[key] = +range.value) } });
          Object.assign(range, { min, max, step: 0.01 });
          range.value = draft[key];
          return h("label", {}, text, range);
        }
        const choose = (value, i) => () => { draft[key] = value; drawOptions(); opts.querySelector(`[data-pick="${key}-${i}"]`)?.focus({ preventScroll: true }); };
        const colors = A.COLORS[key];
        const buttons = (colors ? [...new Set([...colors, draft[key]])] : A.OPTIONS[key]).map((value, i) => {
          const b = h("button", { type: "button", "aria-pressed": String((draft[key] ?? "none") === value), "aria-label": colors ? `${LABELS[key]} ${i + 1}` : value, "data-pick": `${key}-${i}`, on: { click: choose(value, i) } });
          if (colors) b.style.background = value;
          else if (key === "trait") b.textContent = value[0].toUpperCase() + value.slice(1);
          else b.append(bust({ ...draft, extra: ["hair", "ears"].includes(key) ? "none" : draft.extra, [key]: value }, key === "outfit"));
          return b;
        });
        return h("div", { className: "group", role: "group", "aria-label": LABELS[key] }, h("span", {}, LABELS[key]), h("div", { className: colors ? "swatches" : "grid" }, buttons));
      }));
      opts.scrollTop = keep;
    };
    const drawTabs = () => tabs.replaceChildren(...Object.keys(TABS).map((key) => h("button", { type: "button", "aria-pressed": String(key === tab), on: { click: () => { tab = key; drawTabs(); opts.scrollTop = 0; drawOptions(); [...tabs.children].find((b) => b.textContent === key).focus(); } } }, key)));
    const drawCrew = () => crew.replaceChildren(
      ...save.crew.map((p) => h("button", { type: "button", "aria-pressed": String(p.id === draft.id), on: { click: () => load({ ...p }) } }, bust(p), h("span", {}, p.name))),
      save.crew.length < MAX_CREW ? h("button", { type: "button", "aria-pressed": String(!isSaved()), on: { click: () => load(randomCharacter()) } }, icon(60, (x, s) => A.line(x, "#5cc8c4", 6, s / 2, 16, s / 2, s - 16, s / 2, s / 2, 16, s / 2, s - 16, s / 2)), h("span", {}, "New")) : null);
    const drawActions = () => {
      armed = false;
      const remove = button("Delete", "", async () => {
        if (!armed) { armed = true; remove.textContent = "Really delete?"; return; }
        save.crew = save.crew.filter((p) => p.id !== draft.id);
        const ok = await store.put("crew");
        load(save.crew[0] ? { ...save.crew[0] } : randomCharacter());
        note.textContent = ok ? "Deleted." : "Deleted for now, but it could not be saved.";
      });
      actions.replaceChildren(
        button(isSaved() ? "Save changes" : "Save character", "go", keepDraft),
        button("Shuffle", "", () => { const { id, name: n, line } = draft; load({ ...randomCharacter(), ...(isSaved() ? { id, name: n, line } : {}) }); }),
        ...(isSaved() ? [remove] : []));
    };
    async function keepDraft() {
      if (!isSaved() && save.crew.length >= MAX_CREW) { note.textContent = `You can keep ${MAX_CREW} characters. Delete one first.`; return; }
      draft.name = draft.name.trim() || "Nobody";
      const copy = { ...draft }, photographed = !!picture;
      save.crew = isSaved() ? save.crew.map((p) => (p.id === copy.id ? copy : p)) : [...save.crew, copy];
      const ok = await store.put("crew");
      load({ ...copy });
      if (photographed) report("photo");
      note.textContent = ok ? `${copy.name} is out there now.` : `${copy.name} is here for this visit, but could not be saved.`;
    }
    // ----- From a photo. The picture never leaves this page. -----
    let picture = null, spot = null, grab = null;
    const file = h("input", { type: "file", accept: "image/*", hidden: true, "aria-label": "Photo to turn into a character", on: { change: () => { const f = file.files[0]; file.value = ""; if (f) openPhoto(f); } } });
    const frame = h("canvas", { tabIndex: 0, role: "img", "aria-label": "Your photo. Use the arrow keys to move the ring onto a face" });
    const size = h("input", { type: "range", id: "bn-ring", on: { input: () => { if (spot) { spot.w = +size.value * picture.width; readSpot(); } } } });
    Object.assign(size, { min: 0.03, max: 1, step: 0.005 });
    const photo = h("div", { className: "photo", hidden: true }, frame, h("label", {}, "Ring size", size));
    const hint = h("p", {}, "Or drop or paste one here. It never leaves your computer.");
    const choosePhoto = button("Turn a photo into a person", "go", () => file.click());
    const drop = h("div", { className: "drop" }, choosePhoto, hint, photo);

    const drawPhoto = () => {
      const k = Math.min(304 / picture.width, 210 / picture.height), g = frame.getContext("2d");
      frame.width = Math.round(picture.width * k * 2);
      frame.height = Math.round(picture.height * k * 2);
      frame.style.width = `${frame.width / 2}px`;
      frame.style.height = `${frame.height / 2}px`;
      g.scale(k * 2, k * 2);
      g.drawImage(picture, 0, 0);
      if (!spot) return;
      const ring = () => { g.beginPath(); g.ellipse(spot.x, spot.y, spot.w * 0.56, spot.w * 0.73, 0, 0, Math.PI * 2); };
      g.fillStyle = "rgba(8,26,33,.5)";
      ring(); g.rect(picture.width, 0, -picture.width, picture.height); g.fill("evenodd");
      ring(); g.lineWidth = 5 / k; g.strokeStyle = "#0f2a34"; g.stroke();
      ring(); g.lineWidth = 2.5 / k; g.strokeStyle = "#5cc8c4"; g.stroke();
    };
    const readSpot = () => {
      spot.x = clamp(spot.x, 0, picture.width);
      spot.y = clamp(spot.y, 0, picture.height);
      Object.assign(draft, A.readPhoto(picture, spot).look);
      drawPhoto();
      drawOptions();
      drawCrew();
    };
    const dropPhoto = () => {
      picture?.close();
      picture = spot = grab = null;
      photo.hidden = true;
      hint.hidden = false;
      choosePhoto.textContent = "Turn a photo into a person";
    };
    closePhoto = dropPhoto;
    async function openPhoto(source, known) {
      note.textContent = "Looking at the photo…";
      let next;
      try {
        next = await createImageBitmap(source);
        const k = 1400 / Math.max(next.width, next.height);
        if (k < 1) { const small = await createImageBitmap(next, { resizeWidth: Math.max(1, Math.round(next.width * k)), resizeHeight: Math.max(1, Math.round(next.height * k)), resizeQuality: "high" }); next.close(); next = small; }
      } catch { note.textContent = "That file could not be opened as a picture. Try a JPG or PNG."; return; }
      if (state !== "maker" || closed) return next.close();
      dropPhoto();
      picture = next;
      const { found, look, spot: face } = A.readPhoto(picture);
      spot = face || { x: picture.width / 2, y: picture.height * 0.35, w: Math.min(picture.width, picture.height) * 0.3 };
      size.value = spot.w / picture.width;
      // A photo of somebody new should not overwrite a character who is already saved
      load({ ...(isSaved() ? randomCharacter() : draft), ears: "human", trait: draft.trait, ...look, ...known }, true);
      photo.hidden = false;
      hint.hidden = true;
      choosePhoto.textContent = "Use another photo";
      drawPhoto();
      note.textContent = found ? "That is them. Wrong face? Drag the ring onto another one." : "No face found. Drag the ring onto one.";
    }
    const pointAt = (e) => { const r = frame.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * picture.width, (e.clientY - r.top) / r.height * picture.height]; };
    frame.addEventListener("pointerdown", (e) => {
      if (!picture) return;
      const [px, py] = pointAt(e), inside = Math.hypot((px - spot.x) / 0.56, (py - spot.y) / 0.73) < spot.w;
      grab = inside ? [px - spot.x, py - spot.y] : [0, 0];
      frame.setPointerCapture(e.pointerId);
      if (!inside) { spot.x = px; spot.y = py; readSpot(); }
    });
    frame.addEventListener("pointermove", (e) => { if (grab) { const [px, py] = pointAt(e); spot.x = px - grab[0]; spot.y = py - grab[1]; readSpot(); } });
    for (const type of ["pointerup", "pointercancel"]) frame.addEventListener(type, () => { if (grab) { grab = null; note.textContent = "Adjust anything below, then save."; } });
    nudgePhoto = (key) => {
      if (!picture || shadow.activeElement !== frame) return false;
      const d = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[key];
      if (d) { spot.x += d[0] * picture.width * 0.015; spot.y += d[1] * picture.width * 0.015; readSpot(); }
      return !!d;
    };
    pastePhoto = openPhoto;

    function load(p, fromPhoto) {
      if (!fromPhoto) dropPhoto();
      draft = p;
      name.value = p.name;
      say.value = p.line;
      note.textContent = "";
      drawOptions();
      drawCrew();
      drawActions();
    }

    const specks = Array.from({ length: 16 }, () => ({ x: rand(-1, 1), y: rand(0, 1), v: rand(0.05, 0.16), color: pick(SPARK) }));
    const x = preview.getContext("2d");
    const fill = (color, ...box) => { x.fillStyle = color; x.fillRect(...box); };
    makerPreview = (dt) => {
      t += dt;
      fill("#0c242c", 0, 0, 60, 64);
      for (let i = 0; i < 14; i++) fill("#2c5058", (i * 23) % 60, (i * 11) % 40, 1, 1);
      // Two pines and a field
      for (const px of [8, 52]) for (let row = 0; row < 26; row++) { const half = Math.floor(row / 3) + (row % 4 > 1 ? 1 : 0) - (row % 4 === 0 ? 1 : 0); fill(row % 4 ? "#1f4458" : "#28566a", px - half, 28 + row, half * 2 + 1, 1); }
      fill("#7c8052", 0, 54, 60, 10);
      for (let i = 0; i < 16; i++) fill(i % 2 ? "#8f9462" : "#686a44", (i * 17) % 60, 55 + ((i * 5) % 9), 3, 1);
      for (let y = 0; y < 60; y++) { const half = 8 + Math.floor(y * 0.22); fill(`rgba(0,${112 + y},140,${0.75 - y * 0.007})`, 30 - half, y, half * 2, 1); }
      for (const d of specks) {
        d.y = (d.y - (calm ? 0 : d.v * dt) + 1) % 1;
        fill(d.color, Math.round(30 + d.x * (7 + d.y * 13)), Math.round(d.y * 58), 1, 1);
      }
      x.drawImage(A.sprite("custom", draft, t, "idle", 1, 0.3), 30 - A.MID, 59 - A.FOOT + (calm ? 0 : Math.round(Math.sin(t * 1.6) * 1.4)));
    };

    const sheet = h("div", { className: "maker" },
      h("div", { className: "head" }, h("h2", {}, "Character maker"), button("Done", "", menu)),
      h("div", { className: "stage view" }, preview, h("label", {}, "Name", name), h("label", {}, "Shouts when lifted", say)),
      drop, note, tabs, opts, crew, actions, file);
    const carries = (e) => e.dataTransfer && [...e.dataTransfer.types].includes("Files");
    sheet.addEventListener("dragover", (e) => { if (carries(e)) { e.preventDefault(); e.stopPropagation(); drop.classList.add("over"); } });
    sheet.addEventListener("dragleave", (e) => { if (!sheet.contains(e.relatedTarget)) drop.classList.remove("over"); });
    sheet.addEventListener("drop", (e) => { if (!carries(e)) return; e.preventDefault(); e.stopPropagation(); drop.classList.remove("over"); if (e.dataTransfer.files[0]) openPhoto(e.dataTransfer.files[0]); });
    show(sheet);
    place();
    drawTabs();
    load(draft);
  }

  // ---------- Input and lifecycle ----------

  // Only keys pressed inside the card are ours. The page keeps the rest.
  function onKey(e) {
    if (e.target !== host) return;
    e.stopImmediatePropagation();
    const key = e.key.toLowerCase();
    if (key === "escape" && e.type === "keydown" && state === "maker" && !e.isComposing) return menu();
    if (state === "maker" && e.type === "keydown" && nudgePhoto(key)) return e.preventDefault();
    if (state !== "scene" || shadow.activeElement !== shipEl || e.metaKey || e.ctrlKey || e.altKey) return;
    if (key === "enter") { e.preventDefault(); if (e.type === "keydown" && !e.repeat) nextPilot(); return; }
    if (!["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(key)) return;
    e.preventDefault();
    touched = true;
    if (e.type === "keyup") { keys.delete(key); if (!keys.size) settle(); }
    else keys.add(key);
  }
  for (const type of ["click", "mousedown", "mouseup", "pointerdown", "pointerup", "pointermove", "touchstart", "touchmove", "touchend", "wheel", "contextmenu", "input", "change", "focusin", "focusout"]) host.addEventListener(type, (e) => e.stopPropagation());
  shipEl.addEventListener("blur", () => { keys.clear(); if (drag.mode !== "ship") goHome(); });
  const KEY_TYPES = ["keydown", "keyup", "keypress"];
  const onResize = () => { measure(); place(); };

  // A picture pasted while the maker has the focus
  function onPaste(e) {
    const picture = state === "maker" && e.target === host && [...(e.clipboardData?.files || [])].find((f) => f.type.startsWith("image/"));
    if (picture) { e.preventDefault(); e.stopImmediatePropagation(); pastePhoto(picture); }
  }

  function close() {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(frame);
    putAllBack();
    KEY_TYPES.forEach((type) => removeEventListener(type, onKey, true));
    removeEventListener("paste", onPaste, true);
    removeEventListener("resize", onResize);
    host.remove();
    delete globalThis.__beamnapped;
    report("closed");
  }

  async function open() {
    await store.load();
    welcomeNewcomers();
    if (closed) return;
    measure();
    menu();
    document.documentElement.append(host);
    host.popover = "manual"; // stay above dialogs and sticky headers
    host.showPopover();
    KEY_TYPES.forEach((type) => addEventListener(type, onKey, true));
    addEventListener("paste", onPaste, true);
    addEventListener("resize", onResize);
    frame = requestAnimationFrame(loop);
  }

  // The practice page hands over its sample picture here
  function fromPhoto(source, known) {
    if (state !== "maker") maker();
    return pastePhoto(source, known);
  }

  globalThis.__beamnapped = { close, fromPhoto };
  open();
})();
