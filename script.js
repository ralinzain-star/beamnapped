// Night sky and one long beam from the saucer down to the grass, drawn in 4px pixels
const night = document.getElementById("night");
const SKY = ["#2a0a3a", "#350d46", "#421252", "#53185e", "#6a2268"];
const PX = 4;

function draw() {
  const page = document.body.getBoundingClientRect();
  const w = Math.ceil(page.width / PX), h = Math.ceil(page.height / PX);
  night.width = w;
  night.height = h;
  const c = night.getContext("2d");
  const fill = (color, ...box) => { c.fillStyle = color; c.fillRect(...box); };
  SKY.forEach((color, i) => fill(color, 0, Math.floor((h * i) / 5), w, h));
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // Keep stars away from the words
  const words = [...document.querySelectorAll(".file, header p")].map((el) => { const r = el.getBoundingClientRect(); return [(r.left - page.left) / PX - 2, (r.top - page.top) / PX - 2, (r.right - page.left) / PX + 2, (r.bottom - page.top) / PX + 2]; });
  const clear = (x, y) => !words.some(([l, t, r, b]) => x > l && x < r && y > t && y < b);
  for (let i = 0; i < (w * h) / 900; i++) {
    const color = random() < 0.25 ? "#f0d8ea" : "#8a5a96", x = Math.floor(random() * w), y = Math.floor(random() * h);
    if (clear(x, y)) fill(color, x, y, 1, 1);
  }

  const top = Math.round((document.getElementById("ufo").getBoundingClientRect().bottom - page.top) / PX) - 3;
  const bottom = Math.round((document.querySelector("footer").getBoundingClientRect().top - page.top) / PX) + 14;
  const most = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--beam")) / PX / 2;
  const mid = Math.round(w / 2);
  for (let y = top; y < bottom; y++) {
    const f = Math.floor(((y - top) / (bottom - top)) * 24) / 24;
    // Opens quickly under the saucer, then widens slowly
    const half = Math.round(Math.min(most, most * 0.3 + (y - top) * 0.42) * (0.82 + 0.18 * f));
    fill(`rgba(${60 + f * 50},${215 - f * 40},${210 - f * 30},${0.72 - f * 0.3})`, mid - half, y, half * 2, 1);
  }
  for (let i = 0; i < (bottom - top) / 5; i++) fill(i % 3 ? "#7ff0ea" : "#ffffff", mid + Math.round((random() - 0.5) * most * 1.5), top + 10 + Math.floor(random() * (bottom - top - 20)), 1, 1);
}

new ResizeObserver(draw).observe(document.body);
addEventListener("load", draw);

// Scale the floating props by their own pixel size
function sizeProps() {
  for (const img of document.querySelectorAll(".prop")) img.style.width = `calc(var(--u) * ${img.naturalWidth}${img.src.includes("card") ? " * .62" : ""})`;
}
addEventListener("load", sizeProps);

for (const who of document.querySelectorAll(".who")) {
  let timer;
  const say = document.createElement("span");
  say.className = "say";
  say.setAttribute("role", "status");
  say.hidden = true;
  who.append(say);
  who.addEventListener("click", () => {
    say.textContent = who.dataset.scream;
    say.hidden = false;
    who.classList.add("big");
    clearTimeout(timer);
    timer = setTimeout(() => { say.hidden = true; who.classList.remove("big"); }, 1800);
  });
}
