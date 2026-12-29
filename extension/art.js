// All pixel art lives here. Sprites are built from whole pixels, facing right, with their feet at FOOT.
globalThis.BeamArt ??= (() => {
  const TAU = Math.PI * 2;

  // ---------- Smooth shapes for the toolbar icons ----------

  const ellipse = (c, x, y, rx, ry, fill) => { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); };
  const shape = (c, fill, path) => { c.fillStyle = fill; c.beginPath(); path(c); c.fill(); };
  const stroke = (c, color, width, path) => { c.strokeStyle = color; c.lineWidth = width; c.lineCap = c.lineJoin = "round"; c.beginPath(); path(c); c.stroke(); };
  const line = (c, color, width, ...p) => stroke(c, color, width, () => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); });

  // ---------- Color helpers ----------

  const rgb = (hex) => { const v = parseInt(hex.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
  const hex = (c) => `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("")}`;
  const mix = (a, b, f) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * f)); };
  const dark = (color, f = 0.32) => mix(color, "#1a1228", f);
  const pale = (color, f = 0.25) => mix(color, "#e8d8d0", f);

  // ---------- Sprites ----------

  const CELL = 72, MID = 36, FOOT = 64;
  const cell = document.createElement("canvas");
  cell.width = cell.height = CELL;
  const pen = cell.getContext("2d");
  const dot = (x, y, w, h, color) => { pen.fillStyle = color; pen.fillRect(MID + x, FOOT + y, w, h); };
  const INK = "#1a1420";

  function cow(t, mode) {
    const W = "#b9ab9c", S = "#8a7d78", P = "#4b3a45", PINK = "#a8737a";
    const step = mode === "walk" ? [0, 1, 0, -1][Math.floor(t * 5) % 4] : mode === "lift" ? (Math.floor(t * 6) % 2 ? 1 : -1) : 0;
    for (const [x, s] of [[-9, -1], [7, 1]]) { dot(x + step * s, -7, 2, 6, S); dot(x + step * s, -1, 2, 1, INK); }
    const swish = mode === "lift" ? -4 : Math.floor(t * 2) % 5 === 0 ? 1 : 0;
    dot(-16, -16, 1, 8 + Math.min(0, swish), S);
    dot(-17 + Math.max(0, swish), -9 + Math.min(0, swish), 2, 3, P);
    dot(-14, -17, 24, 10, W);
    dot(-15, -16, 1, 7, W);
    dot(-14, -9, 24, 2, S);
    dot(-6, -7, 4, 2, PINK);
    dot(-11, -17, 6, 5, P); dot(-10, -12, 4, 1, P); dot(-1, -14, 7, 4, P); dot(0, -10, 5, 1, P); dot(-13, -10, 3, 1, P);
    dot(-14, -17, 24, 1, pale(W)); dot(-11, -17, 6, 1, S);
    for (const [x, s] of [[-13, 1], [4, -1]]) { dot(x + step * s, -8, 2, 7, W); dot(x + step * s, -1, 2, 1, INK); }
    const nod = mode === "lift" ? -1 : 0;
    dot(8, -20 + nod, 7, 7, W); dot(8, -20 + nod, 3, 4, P); dot(6, -20 + nod, 2, 2, S);
    dot(9, -22 + nod, 1, 2, "#d8c9a8"); dot(13, -22 + nod, 1, 2, "#d8c9a8");
    dot(13, -17 + nod, 4, 4, PINK); dot(16, -16 + nod, 1, 1, INK); dot(12, -19 + nod, 1, mode === "lift" ? 2 : 1, INK);
  }

  // Fur, shade, highlight and eyes. Flat and muted, like the people.
  const FUR = { cat: ["#4c5a66", "#364250", "#66757e", "#d8c75a"], alien: ["#7fa878", "#587c5c", "#9cbf90", INK] };
  function cat(t, mode, [F, D, L, EYE] = FUR.cat) {
    const step = mode === "walk" ? [0, 1, 0, -1][Math.floor(t * 8) % 4] : mode === "lift" ? (Math.floor(t * 8) % 2 ? 1 : -1) : 0;
    const curl = Math.floor(t * 2) % 2;
    dot(-9, -8, 2, 2, F); dot(-10, -13 + curl, 1, 6 - curl, F); dot(-9 - curl * 2, -14 + curl, 1, 1, L);
    for (const [x, s] of [[-5, -1], [5, 1]]) dot(x + step * s, -3, 1, 3, D);
    dot(-7, -8, 13, 5, F); dot(-7, -8, 13, 1, L); dot(-4, -8, 1, 3, D); dot(-1, -8, 1, 3, D); dot(2, -8, 1, 3, D);
    for (const [x, s] of [[-7, 1], [3, -1]]) dot(x + step * s, -3, 2, 3, F);
    dot(3, -13, 7, 6, F); dot(3, -14, 2, 1, F); dot(3, -15, 1, 1, F); dot(8, -14, 2, 1, F); dot(9, -15, 1, 1, F); dot(4, -13, 5, 1, L);
    const wink = mode !== "lift" && t % 4 < 0.2;
    dot(3, -11, 1, 4, D);
    dot(6, -11, 1, 1, wink ? D : EYE); dot(8, -11, 1, 1, wink ? D : EYE);
    dot(6, -10, 3, 2, "#c8c4b0"); dot(7, -10, 1, 1, "#a8737a");
  }

  // The saucer's own cat is green
  function alien(t, mode) {
    cat(t, mode, FUR.alien);
  }

  const OPTIONS = {
    hair: ["short", "bob", "bangs", "long", "bun", "curly", "spiky", "twin", "balding", "none"],
    ears: ["human", "cat", "bunny", "alien"],
    eyes: ["dot", "smile", "sleepy", "none"],
    outfit: ["tee", "dress", "overalls", "hoodie", "suit", "space", "boss", "courier"],
    extra: ["none", "glasses", "beret", "headphones", "scarf", "crown", "straw", "helmet", "boba"],
    beard: ["none", "stubble", "mustache", "beard"],
    trait: ["calm", "speedy", "jumpy"],
  };
  const COLORS = {
    skin: ["#e8c0a0", "#d0a080", "#a87858", "#6e4a3c", "#7fa878", "#8a92b8"],
    hairColor: ["#2a1c24", "#5a3428", "#74281e", "#c8442e", "#b8863c", "#8a4a68", "#3c6c80", "#b8b4b0"],
    topColor: ["#4a2844", "#7a3440", "#8a6a34", "#3c6048", "#2c5870", "#5a4a80", "#b0a498"],
    pantsColor: ["#38202e", "#28344a", "#4a3c38", "#6c6a54", "#2a4a48", "#5c3048"],
  };

  // Regulars who come with the game. They can be edited like anyone else.
  const CAST = {
    boss: { height: 1.05, width: 1.4, head: 1.1, skin: "#d8a088", hair: "balding", hairColor: "#8c8684", ears: "human", eyes: "dot", outfit: "boss", topColor: "#343c50", pantsColor: "#282e40", extra: "none", beard: "mustache", trait: "calm" },
    courier: { height: 0.95, width: 1, head: 1, skin: "#d0a080", hair: "short", hairColor: "#2a1c24", ears: "human", eyes: "dot", outfit: "courier", topColor: "#b8582e", pantsColor: "#2c3444", extra: "helmet", trait: "speedy" },
    captain: { height: 0.95, width: 1, head: 1.1, skin: "#ecc8b0", hair: "bangs", hairColor: "#74281e", ears: "human", eyes: "smile", outfit: "hoodie", topColor: "#3c3660", pantsColor: "#28344a", extra: "none", trait: "jumpy" },
  };

  // A cup of bubble tea; (x, y) is the top left of the lid
  function boba(x, y) {
    dot(x + 1, y - 2, 1, 2, "#c8587a");
    dot(x, y, 4, 1, "#e8dcd0"); dot(x, y + 1, 4, 4, "#c89868"); dot(x, y + 1, 1, 4, "#dcb488");
    dot(x + 1, y + 4, 1, 1, INK); dot(x + 3, y + 4, 1, 1, INK); dot(x + 2, y + 3, 1, 1, INK);
  }

  // Body measures in pixels
  const bodyOf = (p) => ({ leg: Math.round(13 * p.height), torso: Math.round(10 * p.height), w: Math.max(5, Math.round(6 * p.width)), hw: Math.max(5, Math.round(6 * p.head)), hh: Math.max(6, Math.round(7 * p.head)) });
  const personTop = (p) => { const b = bodyOf(p); return b.leg + b.torso + b.hh; };

  function person(p, t, mode) {
    const { leg, torso, w, hw, hh } = bodyOf(p), hip = -leg, sh = hip - torso, x0 = -Math.floor(w / 2), x1 = x0 + w;
    const lifted = mode === "lift", kick = Math.floor(t * 6) % 2;
    const space = p.outfit === "space", dress = p.outfit === "dress", tee = p.outfit === "tee", suit = p.outfit === "suit", overalls = p.outfit === "overalls", boss = p.outfit === "boss", courier = p.outfit === "courier", tea = p.extra === "boba";
    const top = space ? "#b8b8bc" : overalls ? "#b8a89c" : p.topColor;
    const pants = space ? "#a4a4ac" : suit ? dark(p.topColor, 0.25) : dress ? p.skin : p.pantsColor;
    const shoe = space ? "#7a3440" : "#4a3c48", sleeve = tee || dress ? p.skin : top;

    // A leg is a thigh and a shin, each shifted sideways
    const thigh = Math.floor(leg / 2);
    const drawLeg = (x, a, b, color, up = 0) => {
      dot(x + a, hip, 2, thigh, color);
      dot(x + b, hip + thigh, 2, leg - thigh - 1 - up, color);
      if (lifted) dot(x + b, -1, 2, 1, shoe); else dot(x + b, -1 - up, 3, 1, shoe);
    };
    const gait = mode === "walk" ? [[1, 2, -1, -3, 1], [0, 0, 0, -1, 2], [-1, -3, 1, 2, 0], [0, -1, 0, 0, 0]][Math.floor(t * 7) % 4] : lifted ? [0, 1 + kick, -1, -2 + kick, 0] : [0, 0, 0, 0, 0];
    const far = [x0 + Math.max(0, w - 6 >> 1), gait[2], gait[3], dark(pants)], close = [x1 - 2 - Math.max(0, w - 6 >> 1), gait[0], gait[1], pants];
    drawLeg(...far, gait[4] === 1 ? 1 : 0);
    drawLeg(...close, gait[4] === 2 ? 1 : 0);

    // Insulated box on the back
    if (courier) { dot(x0 - 9, sh - 3, 9, 11, "#c8703a"); dot(x0 - 9, sh - 3, 9, 2, "#dc8c50"); dot(x0 - 9, sh - 1, 1, 9, "#9c4e28"); dot(x0 - 7, sh + 2, 5, 3, "#e8d8c0"); dot(x0 - 5, sh + 3, 1, 1, "#a03c34"); }

    // Far arm
    const arm = torso - 1;
    if (lifted) { dot(x0 - 6, sh + 2 + kick, 6, 2, dark(sleeve)); if (sleeve !== top) dot(x0 - 2, sh + 1 + kick, 2, 3, dark(top)); dot(x0 - 8, sh + 2 + kick, 2, 1, p.skin); }
    else { const s = mode === "walk" ? Math.sign(gait[1]) : 0; dot(x0 - 1, sh + 1, 1, Math.ceil(arm / 2), dark(top)); dot(x0 - 1 + s, sh + 1 + Math.ceil(arm / 2), 1, Math.floor(arm / 2), dark(sleeve)); dot(x0 - 1 + s, sh + arm + 1, 1, 1, p.skin); }

    if (p.outfit === "hoodie") dot(x0 - 1, sh - 1, 3, 4, dark(top, 0.2));
    // Torso
    dot(x0, sh, w, torso, top);
    dot(x0, sh, 1, torso, dark(top));
    dot(x0 + 1, sh, w - 1, 1, pale(top, 0.12));
    const mid = x0 + Math.floor(w / 2);
    if (tee) dot(x0, hip - 1, w, 1, dark(pants));
    if (suit) { dot(mid, sh, 2, torso - 1, "#c8b8b4"); dot(mid, sh + 1, 1, torso - 3, "#a05870"); dot(mid - 1, sh, 1, torso, dark(top)); }
    if (boss) {
      // Jacket over a proud stomach, shirt, red tie, gold buttons
      dot(x1, hip - 7, 2, 7, top); dot(x1 + 2, hip - 6, 1, 5, top);
      dot(mid, sh, 3, torso - 1, "#dcd4cc"); dot(mid + 1, sh, 1, torso - 2, "#a8323a"); dot(mid + 1, sh + torso - 4, 2, 2, "#a8323a");
      dot(mid - 1, sh, 1, torso, dark(top)); dot(mid + 3, sh + 6, 1, 1, "#d8b050"); dot(mid + 3, sh + 8, 1, 1, "#d8b050");
    }
    if (courier) { dot(x0, sh + 5, w, 1, "#e8dcb0"); dot(x0 + 2, sh, 1, 5, "#7c3a22"); dot(mid + 1, sh + 2, 2, 2, "#e8d8c0"); }
    if (overalls) { dot(x0, hip - 4, w, 4, p.pantsColor); dot(x0 + 1, sh + 3, w - 2, torso - 6, p.pantsColor); dot(x0 + 1, sh, 1, 3, p.pantsColor); dot(x1 - 2, sh, 1, 3, p.pantsColor); dot(x0, hip - 4, 1, 4, dark(p.pantsColor)); }
    if (p.outfit === "hoodie") { dot(x0 + 1, hip - 3, w - 2, 1, dark(top)); dot(mid + 1, sh + 1, 1, 3, "#c8b8b4"); }
    if (space) { dot(mid - 1, sh + 3, 3, 2, p.topColor); dot(x0, hip - 1, w, 1, p.topColor); }
    if (dress) { for (let i = 0; i < 7; i++) { const flare = Math.floor(i / 2); dot(x0 - flare, hip - 2 + i, w + flare * 2, 1, p.topColor); dot(x0 - flare, hip - 2 + i, 1 + (i >> 2), 1, dark(p.topColor)); } dot(x0, hip - 3, w, 1, p.pantsColor); }

    // Near arm
    const sip = tea && mode === "idle" && t % 5 < 2;
    if (tea && !lifted && mode !== "call") {
      const cup = sip ? sh - 1 : sh + 3;
      dot(x1 - 1, sh + 1, 2, 4, pale(top, 0.08));
      boba(x1 + (sip ? 1 : 2), cup);
      dot(x1, cup + 2, 3, 2, sleeve); dot(x1 + 2, cup + 2, 2, 1, p.skin);
    } else if (lifted) { dot(x1, sh + 2, 3, 2, sleeve); dot(x1 + 2, sh + 3, 2, 4 - kick, sleeve); dot(x1 + 3, sh + 7 - kick, 1, 2, p.skin); if (sleeve !== top) dot(x1, sh + 1, 2, 3, top); }
    else if (mode === "call") { dot(x1 - 1, sh + 1, 3, 2, top); dot(x1 + 1 + kick, sh - 4, 2, 6, sleeve); dot(x1 + 1 + kick, sh - 6, 2, 2, p.skin); }
    else { const s = mode === "walk" ? -Math.sign(gait[1]) : 0, half = Math.ceil(arm / 2); dot(x1 - 1, sh + 1, 2, half, pale(top, 0.08)); dot(x1 - 1 + s, sh + 1 + half, 2, arm - half, sleeve); dot(x1 - 2, sh + 2, 1, arm - 1, dark(top)); dot(x1 - 1 + s, sh + arm + 1, 2, 1, p.skin); }

    if (tea && lifted) boba(x1 + 5, sh - 6 + kick);
    if (tea && mode === "call") boba(x1 + kick, sh - 10);
    // Briefcase, or a pizza carried flat
    const grip = mode === "walk" ? -Math.sign(gait[1]) : 0;
    if (boss && mode !== "call") { const bx = lifted ? x1 + 4 : x1 - 2 + grip, by = lifted ? sh + 10 : sh + arm + 3; dot(bx + 2, by - 1, 2, 1, "#3c2820"); dot(bx, by, 7, 5, "#7c5238"); dot(bx, by, 7, 1, "#946648"); dot(bx + 3, by + 1, 1, 1, "#d8b050"); }
    if (courier && mode !== "call") { const bx = lifted ? x1 + 4 : x1 + grip, by = lifted ? sh - 2 + kick : sh + arm; dot(bx, by, 9, 2, "#d8c09a"); dot(bx, by + 1, 9, 1, "#b09468"); dot(bx + 3, by, 2, 1, "#a03c34"); }

    head(p, -Math.floor(hw / 2) + (lifted ? -1 : 0), sh - hh, hw, hh, t, lifted);
    if (p.extra === "scarf") { dot(x0, sh - 1, w, 2, "#a03c34"); dot(x0 - (lifted ? 3 : 1), sh, 2, lifted ? 2 : 6, "#7a2c30"); }
  }

  // The head box includes one row of neck at the bottom
  function head(p, x, y, w, h, t, lifted) {
    const H = p.hairColor, D = dark(H), face = h - 1;
    if (p.hair === "long") { dot(x - 1, y + 1, 3, h + 5, D); dot(x - 1, y + 2, 1, h + 2, H); }
    if (p.hair === "bob") dot(x - 1, y + 1, 3, h - 1, D);
    if (p.hair === "bangs") { dot(x - 1, y, 3, h - 1, D); dot(x - 1, y, 1, h - 2, H); }
    if (p.hair === "twin") { dot(x - 3, y + 2, 2, h, H); dot(x - 3, y + 2, 1, h, D); dot(x + w, y + 3, 1, h - 2, D); }
    if (p.hair === "bun") dot(x - 1, y - 2, 3, 3, D);
    dot(x + 1, y + face, Math.max(2, w - 3), 1, dark(p.skin));
    dot(x, y, w, face, p.skin);
    dot(x, y + 2, 1, face - 2, dark(p.skin, 0.2));
    if (p.hair === "balding") { dot(x, y + 2, 2, face - 3, H); dot(x, y + 2, 1, face - 3, D); dot(x + 2, y, w - 3, 1, pale(p.skin, 0.3)); dot(x + 2, y - 1, 3, 1, H); }
    else if (p.hair !== "none") {
      dot(x, y - 1, w, 3, H);
      dot(x, y - 1, 2, p.hair === "short" || p.hair === "spiky" ? face - 1 : face, H);
      dot(x, y + 1, 1, face - 3, D);
      dot(x + 2, y - 1, w - 3, 1, pale(H, 0.18));
      if (p.hair === "bob" || p.hair === "long") dot(x + w - 1, y, 1, 3, H);
      if (p.hair === "curly") { dot(x - 1, y - 1, 1, 5, H); dot(x + w, y, 1, 2, H); for (let i = 0; i < w; i += 2) dot(x + i, y - 2, 1, 1, H); }
      if (p.hair === "spiky") for (let i = 0; i < w; i += 2) { dot(x + i, y - 3, 1, 2, H); dot(x + i - 1, y - 2, 1, 1, D); }
    }
    if (p.hair === "bangs") {
      // Straight fringe down to the eyes, a shine across the crown, sides to the chin
      dot(x, y, w, 3, H); dot(x, y + 2, 2, face - 1, H); dot(x, y + 3, 1, face - 2, D);
      dot(x + 1, y - 2, w - 3, 1, H); dot(x + 2, y, w - 4, 1, pale(H, 0.3)); dot(x + 4, y + 2, 1, 1, D); dot(x + w, y + 1, 1, face - 2, H);
    }
    const ey = y + 3, e2 = x + w - 1 - (w > 6 ? 1 : 0), e1 = e2 - 2;
    const blink = !lifted && t % 3.7 < 0.15;
    if (p.eyes === "sleepy" || blink) { dot(e1, ey + 1, 1, 1, dark(p.skin, 0.5)); dot(e2, ey + 1, 1, 1, dark(p.skin, 0.5)); }
    else if (p.eyes !== "none") { dot(e1, ey, 1, 1, INK); dot(e2, ey, 1, 1, INK); }
    if (p.eyes === "smile" && !lifted) { dot(e1, ey + 2, 2, 1, "#cc7c6a"); dot(e1 - 1, ey + 1, 1, 1, "#e09c8c"); }
    if (lifted) dot(e1 + 1, ey + 2, 1, 1, "#5a2430");
    const fur = p.hair === "none" ? p.skin : H;
    if (p.ears === "human" && p.hair !== "bangs") dot(x + 1, y + 3, 1, 2, dark(p.skin, 0.12));
    if (p.ears === "cat") for (const s of [0, w - 2]) { dot(x + s, y - 3, 2, 2, fur); dot(x + s + (s ? 1 : 0), y - 4, 1, 1, fur); }
    if (p.ears === "bunny") for (const s of [0, w - 2]) { dot(x + s, y - 7, 2, 6, fur); dot(x + s + 1, y - 6, 1, 4, "#a8737a"); }
    if (p.ears === "alien") for (const s of [0, w - 1]) { dot(x + s, y - 4, 1, 3, p.skin); dot(x + s, y - 5, 1, 1, "#7ff0ea"); }
    const e = p.extra;
    if (p.beard === "stubble") dot(x + 2, ey + 2, w - 2, face - 5, dark(p.skin, 0.22));
    if (p.beard === "beard") { dot(x + 1, ey + 2, w - 1, face - 5, H); dot(x + 2, y + face, w - 3, 1, H); dot(x + 1, ey + 1, 1, 1, H); dot(x + 1, ey + 2, 1, face - 5, D); dot(e1 + 1, ey + 2, 1, 1, lifted ? "#5a2430" : dark(p.skin, 0.2)); }
    if (p.beard === "mustache") { dot(e1, ey + 2, w - (e1 - x), 1, H); dot(e1, ey - 1, 1, 1, H); dot(e2, ey - 1, 1, 1, H); }
    if (e === "glasses") { dot(x + 2, ey - 1, w - 2, 1, INK); dot(e1, ey, 1, 1, "#7fc4c8"); dot(e2, ey, 1, 1, "#7fc4c8"); dot(e1 + 1, ey, 1, 1, INK); }
    if (e === "beret") { dot(x - 2, y - 2, w + 2, 2, "#8a2c30"); dot(x - 1, y - 3, w - 1, 1, "#a03c34"); dot(x + 2, y - 4, 1, 1, "#8a2c30"); }
    if (e === "headphones") { dot(x, y - 2, w, 1, "#c8b8b4"); dot(x - 1, y - 1, 1, 3, "#c8b8b4"); dot(x - 1, y + 2, 2, 3, "#a03c34"); }
    if (e === "crown") { dot(x, y - 3, w, 2, "#c89a3c"); for (let i = 0; i < w; i += 2) dot(x + i, y - 4, 1, 1, "#e0bc60"); }
    if (e === "straw") { dot(x - 2, y - 1, w + 4, 1, "#a8884c"); dot(x, y - 4, w, 3, "#c0a060"); dot(x, y - 2, w, 1, "#8a2c30"); }
    if (e === "helmet") { dot(x - 1, y - 2, w + 1, 4, "#b0a498"); dot(x, y - 3, w - 1, 1, "#c8bcb0"); dot(x + 1, y - 3, 2, 5, "#a03c34"); dot(x + w - 1, y + 1, 2, 1, INK); }
  }

  // Draws one sprite into the shared cell. `glow` tints it with beam light.
  function sprite(kind, cfg, t, mode, dir = 1, glow = 0) {
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, CELL, CELL);
    if (dir < 0) pen.setTransform(-1, 0, 0, 1, CELL, 0);
    if (cfg) person(cfg, t, mode); else ({ cow, cat, alien })[kind](t, mode);
    if (glow > 0.05) {
      pen.globalCompositeOperation = "source-atop";
      pen.fillStyle = `rgba(0,150,160,${glow * 0.26})`;
      pen.fillRect(0, 0, CELL, CELL);
      pen.globalCompositeOperation = "source-over";
    }
    return cell;
  }

  // ---------- Saucer ----------

  // Rows from top to bottom: width and color. The lights sit on the widest row.
  const HULL = [[18, "#94707c"], [22, "#7d5c6a"], [22, "#745463"], [24, "#5f4452"], [32, "#94707c"], [42, "#8a6674"], [50, "#7d5c6a"], [57, "#745463"], [61, "#6a4c5a"], [61, "#6a4c5a"], [57, "#5f4452"], [50, "#5f4452"], [42, "#543c4a"], [34, "#4a3442"]];
  const HULL_TOP = -9;
  // The pilot rides on top, seen from the chest up behind the cap, at the same pixel size as everyone else.
  // Each entry is a cut-out of the sprite: left edge, top, width, and rows shown above the hull.
  const seatOf = ({ kind, cfg }) => {
    if (cfg) { const { torso, hh } = bodyOf(cfg), above = 8; return [-12, -personTop(cfg) - above, 24, above + hh + torso - 4]; }
    return kind === "cow" ? [-1, -23, 20, 13] : [-11, -19, 22, 15];
  };
  function ufo(c, x, y, t, on, pilot) {
    const put = (dx, dy, w, h, color) => { c.fillStyle = color; c.fillRect(x + dx, y + dy, w, h); };
    if (pilot) {
      const [sx, sy, w, h] = seatOf(pilot);
      c.drawImage(sprite(pilot.kind, pilot.cfg, t, "idle"), MID + sx, FOOT + sy, w, h, x - (w >> 1), y + HULL_TOP - h, w, h);
    }
    HULL.forEach(([w, color], i) => {
      const left = -Math.floor(w / 2), row = HULL_TOP + i;
      put(left, row, w, 1, color);
      put(left, row, 1, 1, dark(color)); put(left + w - 1, row, 1, 1, dark(color));
      // Scattered plating marks
      for (let k = 3 + ((i * 7) % 5); k < w - 3; k += 9 + ((i * 5) % 7)) put(left + k, row, 2, 1, i < 9 ? pale(color, 0.14) : dark(color, 0.2));
    });
    for (let i = 0; i < 11; i++) {
      const lit = on ? (Math.floor(t * 10) + i) % 4 !== 0 : (Math.floor(t * 1.5) + i * 3) % 7 !== 0;
      put(-29 + i * 5 + (i > 5 ? 1 : 0) + 3, HULL_TOP + 8, 2, 2, lit ? "#8fd6d4" : "#4c7078");
      put(-29 + i * 5 + (i > 5 ? 1 : 0) + 3, HULL_TOP + 8, 1, 1, lit ? "#c8f2ec" : "#5c828a");
    }
    put(-8, HULL_TOP + 14, 16, 1, on ? "#6fe0dc" : "#33303c");
  }

  // ---------- Grass ----------

  // A strip of meadow, drawn once. Both ends thin out into loose tufts.
  function meadow(w, h) {
    const k = document.createElement("canvas");
    k.width = w;
    k.height = h;
    const c = k.getContext("2d"), noise = (n) => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
    const put = (x, y, dx, dy, color) => { c.fillStyle = color; c.fillRect(x, y, dx, dy); };
    for (let x = 0; x < w; x++) {
      const rim = Math.min(x, w - 1 - x), fade = Math.min(1, rim / 16);
      if (noise(x + 7) > fade * 1.6 + 0.1) continue;
      const top = 3 + Math.round((1 - fade) * (h - 6)) + Math.round(Math.sin(x * 0.21) * 0.6);
      put(x, top, 1, h - top, "#7c8052");
      put(x, top, 1, 1, "#8f9462");
      if (noise(x) > 0.55) put(x, top - 1 - Math.floor(noise(x + 50) * 2), 1, 3, noise(x + 90) > 0.5 ? "#8f9462" : "#686a44");
    }
    // Loose flecks of light and shade, only where there is grass
    c.globalCompositeOperation = "source-atop";
    for (let i = 0; i < w * 0.9; i++) {
      const y = 5 + Math.floor(noise(i + 300) * (h - 5));
      put(Math.floor(noise(i + 200) * w), y, 2 + Math.floor(noise(i + 400) * 3), 1, ["#686a44", "#8f9462", "#5c6040", "#a3a56c"][Math.floor(noise(i + 500) * 3.3)]);
    }
    return k;
  }

  // ---------- Pixel lettering ----------

  const GLYPHS = {};
  const define = (w, list) => { for (const item of list.split(" ")) GLYPHS[item[0]] = [w, item.slice(1)]; };
  define(3, "A111101111101101 B110101110101110 C111100100100111 D110101101101110 E111100110100111 F111100110100100 G111100101101111 H101101111101101 I111010010010111 J001001001101111 K101101110101101 L100100100100111 O111101101101111 P111101111100100 Q111101101111001 R111101110101101 S111100111001111 T111010010010010 U101101101101111 V101101101101010 X101101010101101 Y101101010010010 Z111001010100111");
  define(3, "0111101101101111 1110010010010111 2111001111100111 3111001011001111 4101101111001001 5111100111001111 6111100111101111 7111001001001001 8111101111101111 9111101111001111 ?111001010000010 ~000011110000000 -000000111000000");
  define(5, "M1000111011101011000110001 W1000110001101011101110001");
  define(4, "N10011101101110011001");
  define(2, ",0000000110");
  define(1, "!11101 .00001 '11000 :01010");
  GLYPHS[" "] = [2, ""];
  GLYPHS["’"] = GLYPHS["'"];
  // Width in pixels, or 0 if a letter is missing (Chinese, for example)
  const textWidth = (s) => { let w = -1; for (const ch of s.toUpperCase()) { if (!GLYPHS[ch]) return 0; w += GLYPHS[ch][0] + 1; } return w; };
  function text(c, s, x, y, color) {
    c.fillStyle = color;
    for (const ch of s.toUpperCase()) {
      const [w, bits] = GLYPHS[ch];
      for (let i = 0; i < bits.length; i++) if (bits[i] === "1") c.fillRect(x + (i % w), y + Math.floor(i / w), 1, 1);
      x += w + 1;
    }
  }

  // ---------- Photo to character ----------

  // Finds a face by skin tone, or takes the one it is shown, then reads hair, glasses, beard and clothes
  // from where they should be around it. Everything happens on this computer.
  // spot is an optional face, { x, y, w } in pixels of the picture: its middle and its width.
  function readPhoto(bitmap, spot) {
    const first = spot ? {} : readArea(bitmap, { x: 0, y: 0, w: bitmap.width, h: bitmap.height });
    const f = spot ? { x0: spot.x - spot.w / 2, y0: spot.y - spot.w * 0.65, fw: spot.w, fh: spot.w * 1.3 } : first.face;
    if (!f) return first;
    // Look again, closer: only the person, in as much detail as there is
    const area = { x: Math.max(0, f.x0 - f.fw * 1.6), y: Math.max(0, f.y0 - f.fh * 0.8) };
    area.w = Math.min(bitmap.width, f.x0 + f.fw * 2.6) - area.x;
    area.h = Math.min(bitmap.height, f.y0 + f.fh * 5.8) - area.y;
    const { look } = area.w > 8 && area.h > 8 ? readArea(bitmap, area, f) : { look: {} };
    return { found: true, look, spot: { x: f.x0 + f.fw / 2, y: f.y0 + f.fh / 2, w: f.fw } };
  }

  function readArea(bitmap, area, known) {
    const k = Math.min(1, (known ? 260 : 160) / Math.max(area.w, area.h));
    const w = Math.max(8, Math.round(area.w * k)), h = Math.max(8, Math.round(area.h * k));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext("2d", { willReadFrequently: true });
    c.imageSmoothingQuality = "high";
    c.drawImage(bitmap, area.x, area.y, area.w, area.h, 0, 0, w, h);
    const { data } = c.getImageData(0, 0, w, h);
    const at = (x, y) => { const i = (y * w + x) * 4; return [data[i], data[i + 1], data[i + 2], data[i + 3]]; };
    const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const light = (p) => p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11;

    // Most common colors of a list, each averaged within its bin
    const common = (list, n = 1) => {
      const bins = new Map();
      for (const p of list) {
        const key = ((p[0] >> 5) << 6) | ((p[1] >> 5) << 3) | (p[2] >> 5), b = bins.get(key) || [0, 0, 0, 0];
        for (let i = 0; i < 3; i++) b[i] += p[i];
        b[3]++;
        bins.set(key, b);
      }
      return [...bins.values()].sort((a, b) => b[3] - a[3]).slice(0, n).map((b) => [b[0] / b[3], b[1] / b[3], b[2] / b[3], b[3] / list.length]);
    };
    const region = (x0, y0, x1, y1, keep) => {
      const list = [];
      let all = 0;
      for (let y = Math.max(0, Math.round(y0)); y < Math.min(h, y1); y++) for (let x = Math.max(0, Math.round(x0)); x < Math.min(w, x1); x++) { all++; const p = at(x, y); if (keep(p)) list.push(p); }
      return { list, share: all ? list.length / all : 0 };
    };

    // Background: whatever dominates the top edge and the upper sides
    const edge = Math.max(1, Math.round(Math.min(w, h) * 0.04)), solid = (p) => p[3] > 127;
    const border = [region(0, 0, w, edge, solid), region(0, 0, edge, h * 0.6, solid), region(w - edge, 0, w, h * 0.6, solid)].flatMap((r) => r.list);
    const back = border.length ? common(border, 4).filter((b) => b[3] > 0.08) : [];
    const isBack = (p) => p[3] < 128 || back.some((b) => far(b, p) < 34);
    const isSkin = ([r, g, b, a]) => {
      const cb = 128 - 0.169 * r - 0.331 * g + 0.5 * b, cr = 128 + 0.5 * r - 0.419 * g - 0.081 * b;
      return a > 127 && r > 55 && r > b + 8 && cr > 134 && cr < 176 && cb > 78 && cb < 128;
    };

    // Every connected patch of pixels that pass the test, largest first. A leap steps over a glasses frame or a mustache.
    const patches = (test, leap = 1) => {
      const seen = new Uint8Array(w * h), list = [];
      for (let start = 0; start < w * h; start++) {
        if (seen[start] || !test(at(start % w, (start / w) | 0))) continue;
        const cells = [start];
        seen[start] = 1;
        for (let i = 0; i < cells.length; i++) {
          const x = cells[i] % w, y = (cells[i] / w) | 0;
          for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1], [x, y + leap], [x, y - leap]]) {
            const n = ny * w + nx;
            if (nx < 0 || ny < 0 || nx >= w || ny >= h || seen[n] || !test(at(nx, ny))) continue;
            seen[n] = 1;
            cells.push(n);
          }
        }
        if (cells.length > 12 && cells.length > w * h * 0.0015) list.push(cells);
      }
      return list.sort((a, b) => b.length - a.length);
    };
    // Read the face width from the top of a patch, before shoulders or arms join in
    const boxOf = (cells) => {
      const rows = new Map();
      for (const i of cells) { const y = (i / w) | 0, x = i % w, r = rows.get(y) || [x, x]; rows.set(y, [Math.min(r[0], x), Math.max(r[1], x)]); }
      const ys = [...rows.keys()].sort((a, b) => a - b);
      let r = rows.get(ys[0]), fw = 0, reach = Math.max(3, ys.length * 0.3);
      for (let turn = 0; turn < 5; turn++) {
        const widths = ys.filter((y) => y < ys[0] + reach).map((y) => rows.get(y)).sort((a, b) => a[1] - a[0] - (b[1] - b[0]));
        r = widths[Math.floor(widths.length * 0.7)];
        fw = Math.max(3, r[1] - r[0] + 1);
        reach = fw * 1.15;
      }
      return { x0: r[0], x1: r[1] + 1, y0: ys[0], fw, tall: ys.length, fh: Math.min(Math.max(ys.length, fw * 1.15), fw * 1.4) };
    };
    // Arms, red shirts and brown hair can all pass for skin. A face also has an eye on each side.
    const faceLike = (b, color) => {
      const glow = light(color);
      const eye = (a, z) => { const list = region(b.x0 + b.fw * a, b.y0 + b.fh * 0.12, b.x0 + b.fw * z, b.y0 + b.fh * 0.6, solid).list.map(light).sort((p, q) => p - q); return list.length ? Math.max(0, (glow - list[Math.floor(list.length * 0.08)]) / glow) : 0; };
      const bare = region(b.x0 + b.fw * 0.2, b.y0 + b.fh * 0.1, b.x1 - b.fw * 0.2, b.y0 + b.fh * 0.85, (p) => far(p, color) < 60).share;
      const middle = 1 - Math.abs((b.x0 + b.fw / 2) / w - 0.5), high = 1.15 - Math.min(1, b.y0 / h);
      return Math.sqrt(b.fw * b.fh) * Math.min(0.5, eye(0.14, 0.44), eye(0.56, 0.86)) * Math.min(1, bare * 1.2) ** 1.5 * (b.tall < b.fw * 0.7 ? 0.3 : 1) * middle * high;
    };
    const findFace = (test) => {
      const skins = [];
      for (const cells of patches(test).slice(0, 6)) for (const color of common(cells.map((i) => at(i % w, (i / w) | 0)), 3)) if (color[3] > 0.08 && isSkin([...color.slice(0, 3), 255]) && !skins.some((s) => far(s, color) < 26)) skins.push(color);
      let best = null;
      for (const color of skins.slice(0, 10)) for (const cells of patches((p) => test(p) && far(p, color) < 58, Math.max(2, Math.round(h * 0.03))).slice(0, 5)) {
        const b = boxOf(cells);
        // A tan wall has a person-shaped hole in it, a face is mostly filled
        const full = cells.filter((i) => { const x = i % w, y = (i / w) | 0; return x >= b.x0 && x < b.x1 && y < b.y0 + b.fh; }).length / (b.fw * b.fh);
        const score = faceLike(b, color) * Math.min(1, full * 1.4) ** 3;
        if (score > 0.4 && (!best || score > best.score)) best = { ...b, score };
      }
      return best;
    };
    const face = known
      ? { x0: (known.x0 - area.x) * k, x1: (known.x0 + known.fw - area.x) * k, y0: (known.y0 - area.y) * k, fw: known.fw * k, fh: known.fh * k }
      : findFace((p) => isSkin(p) && !isBack(p)) || findFace(isSkin);
    // First pass: only where the face is
    if (face && !known) return { face: { x0: area.x + face.x0 / k, y0: area.y + face.y0 / k, fw: face.fw / k, fh: face.fh / k } };

    const calmDown = (p) => { const grey = (p[0] + p[1] + p[2]) / 3; return hex(p.slice(0, 3).map((v) => (grey + (v - grey) * 0.88) * 0.95)); };
    const look = { ears: "human", eyes: "dot", extra: "none", beard: "none", outfit: "tee", hair: "short", height: 1, width: 1, head: 1 };
    if (!face) {
      // No face: treat the whole subject as a figure and read it from top to bottom
      const inside = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!isBack(at(x, y))) inside.push([x, y]);
      const ys = inside.map((p) => p[1]), top = ys.length > w * h * 0.02 ? ys[0] : 0, tall = ys.length > w * h * 0.02 ? ys[ys.length - 1] - top + 1 : h;
      const band = (a, b) => { const list = region(0, top + tall * a, w, top + tall * b + 1, (p) => !isBack(p)).list; return calmDown((list.length ? common(list) : common(region(0, h * a, w, h * b + 1, solid).list.concat([[90, 80, 90, 255]])))[0]); };
      return { found: false, look: { ...look, hairColor: band(0, 0.12), skin: band(0.12, 0.26), topColor: band(0.32, 0.55), pantsColor: band(0.65, 0.9) } };
    }

    const { x0, x1, fw, fh } = face, cx = (x0 + x1) / 2;
    let y0 = face.y0;
    // The lit side of the face, not the shadow and not the shine
    const lit = (list) => { const l = list.sort((a, b) => light(a) - light(b)).slice(Math.floor(list.length * 0.5), Math.ceil(list.length * 0.85)); return l.length ? [0, 1, 2].map((i) => l.reduce((sum, p) => sum + p[i], 0) / l.length) : null; };
    const skin = lit(region(x0 + fw * 0.15, y0 + fh * 0.15, x1 - fw * 0.15, y0 + fh * 0.85, isSkin).list) || lit(region(x0 + fw * 0.3, y0 + fh * 0.4, x1 - fw * 0.3, y0 + fh * 0.7, solid).list) || [200, 160, 130];
    look.skin = calmDown(skin);

    // The face itself. Everything is judged against how light the skin is.
    const glow = light(skin), share = (ax, ay, bx, by, test) => region(x0 + fw * ax, y0 + fh * ay, x0 + fw * bx, y0 + fh * by, (p) => solid(p) && test(p)).share;
    const shade = (p) => light(p) < glow * 0.68 && far(p, skin) > 40;
    // Eyes: the darkest row in the upper half of the face
    let brow = 0, eyeRow = 0.4, darkest = Infinity;
    while (brow < 0.4 && share(0.4, brow, 0.6, brow + 0.04, (p) => light(p) < glow * 0.6) > 0.6) brow += 0.03; // hair hanging into the ring
    for (let q = brow + 0.07; q < 0.52; q += 0.03) {
      const row = [...region(x0 + fw * 0.18, y0 + fh * q, x0 + fw * 0.4, y0 + fh * (q + 0.05), solid).list, ...region(x0 + fw * 0.6, y0 + fh * q, x0 + fw * 0.82, y0 + fh * (q + 0.05), solid).list];
      const mean = row.reduce((sum, p) => sum + light(p), 0) / (row.length || 1);
      if (row.length && mean < darkest) { darkest = mean; eyeRow = q + 0.025; }
    }
    // A fringe hides the forehead, so the skin starts right above the eyes. Move the face up to where it really begins.
    const fringe = eyeRow - brow < 0.22 && region(x0 + fw * 0.2, y0 + fh * (brow - 0.14), x1 - fw * 0.2, y0 + fh * (brow - 0.03), (p) => light(p) < glow * 0.75 && !isBack(p)).share > 0.6;
    let down = 0; // how far the mouth sits below where the moved ring expects it
    if (fringe && eyeRow < 0.42) { down = 0.42 - eyeRow; y0 -= fh * (0.42 - eyeRow); eyeRow = 0.42; }

    // Hair sits above the face and beside its upper half
    const notSkin = (p) => solid(p) && far(p, skin) > 48;
    const isHair = (p) => notSkin(p) && !isBack(p);
    const above = region(x0 - fw * 0.05, y0 - fh * 0.38, x1 + fw * 0.05, y0 + fh * 0.04, isHair);
    const beside = [region(x0 - fw * 0.22, y0, x0, y0 + fh * 0.45, isHair), region(x1, y0, x1 + fw * 0.22, y0 + fh * 0.45, isHair)];
    // Right above the forehead is the surest place. Farther out there may be a wall or a sky.
    const crownHair = region(x0 + fw * 0.2, face.y0 - fh * 0.16, x1 - fw * 0.2, face.y0 - fh * 0.02, isHair);
    let hair = crownHair.share > 0.6 ? common(crownHair.list)[0] : above.share > 0.2 ? common(above.list.concat(...beside.map((r) => r.list)))[0] : null;
    if (!hair) {
      // Dark hair in front of a dark background is still hair
      const crown = region(x0, y0 - fh * 0.2, x1, y0, notSkin);
      const guess = crown.share > 0.6 ? common(crown.list)[0] : null;
      if (guess && guess[0] + guess[1] + guess[2] < 190) hair = guess;
    }
    const topPart = region(cx - fw * 0.9, y0 + fh * 1.4, cx + fw * 0.9, y0 + fh * 2.5, isHair);
    const shirt = topPart.list.length > 8 ? common(topPart.list)[0] : null;
    look.topColor = shirt ? calmDown(shirt) : "#4a2844";
    if (hair) {
      look.hairColor = calmDown(hair);
      const likeHair = (p) => solid(p) && far(p, hair) < 52 && !isBack(p);
      const sides = (a, b, reach) => (region(x0 - fw * reach, y0 + fh * a, x0 + fw * 0.05, y0 + fh * b, likeHair).share + region(x1 - fw * 0.05, y0 + fh * a, x1 + fw * reach, y0 + fh * b, likeHair).share) / 2;
      // A shirt of the same color would look like long hair, so then only the part beside the face counts
      if (sides(1.02, 1.35, 0.3) > 0.4 && (!shirt || far(shirt, hair) > 60)) look.hair = "long";
      else if (sides(0.5, 0.9, 0.25) > 0.4) look.hair = "bob";
    } else { look.hair = "none"; look.hairColor = "#5a3428"; }

    // Details on the face
    // Glasses: a frame crosses the bare skin between the eyes and runs out toward the ears
    let bridge = 0;
    for (let q = eyeRow - 0.1; q <= eyeRow + 0.1; q += 0.02) bridge = Math.max(bridge, share(0.44, q, 0.56, q + 0.02, (p) => light(p) < glow * 0.74 && far(p, skin) > 34));
    if (bridge > 0.7 && share(0.18, eyeRow - 0.1, 0.82, eyeRow + 0.12, shade) > 0.14) look.extra = "glasses";
    // Beard and mustache: dark where cheeks, chin and upper lip should be skin
    // A chin in the shade is still half as light as the cheeks, a beard is not
    const whisker = (p) => light(p) < glow * 0.52;
    const chin = share(0.3, 0.8 + down, 0.7, 0.94 + down, whisker), jaw = (share(0.12, 0.68 + down, 0.26, 0.82 + down, whisker) + share(0.74, 0.68 + down, 0.88, 0.82 + down, whisker)) / 2, lip = share(0.34, 0.64 + down, 0.66, 0.72 + down, whisker);
    if (chin > 0.45 && jaw > 0.25) look.beard = "beard";
    else if (lip > 0.5 && chin < 0.3) look.beard = "mustache";
    // Teeth make a smile
    if (look.beard !== "beard" && share(0.3, 0.66 + down, 0.7, 0.86 + down, (p) => light(p) > glow * 1.02 && Math.max(p[0], p[1], p[2]) - Math.min(p[0], p[1], p[2]) < Math.min(60, (skin[0] - skin[2]) * 0.65)) > 0.07) look.eyes = "smile";
    if (look.hair === "bob" && fringe) look.hair = "bangs";
    // A pale shirt front between two dark sides is a jacket
    const pale = (p) => light(p) > 165 && Math.max(p[0], p[1], p[2]) - Math.min(p[0], p[1], p[2]) < 50;
    if (shirt) {
      const sidesDark = (region(cx - fw * 0.95, y0 + fh * 1.6, cx - fw * 0.5, y0 + fh * 2.4, (p) => light(p) < 110).share + region(cx + fw * 0.5, y0 + fh * 1.6, cx + fw * 0.95, y0 + fh * 2.4, (p) => light(p) < 110).share) / 2;
      if (sidesDark > 0.6 && region(cx - fw * 0.25, y0 + fh * 1.25, cx + fw * 0.25, y0 + fh * 1.8, pale).share > 0.25) look.outfit = "suit";
    }
    const lower = region(cx - fw * 0.8, y0 + fh * 4, cx + fw * 0.8, y0 + fh * 5.6, isHair);
    look.pantsColor = lower.list.length > 20 && lower.share > 0.15 ? calmDown(common(lower.list)[0]) : "#28344a";
    return { look };
  }

  return { TAU, CAST, OPTIONS, COLORS, CELL, MID, FOOT, ellipse, shape, stroke, line, sprite, personTop, ufo, meadow, text, textWidth, readPhoto };
})();
