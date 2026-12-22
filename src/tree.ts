import { $, $$, clamp, land, mix, onMeasure, onTick, rng, span, track, view } from "./engine";
import { burst, firework, sparks } from "./leaves";
import type { Level } from "./quality";

// Дерево любви: ветви растут под пальцем, ветер приносит листья, и крона складывается в сердце.
type Branch = { x0: number; y0: number; cx: number; cy: number; x1: number; y1: number; w: number; at: number; len: number };
type Leaf = { x: number; y: number; s: number; a: number; k: number; at: number; dx: number; dy: number; spin: number; back: boolean };
const sheet = new Image(); sheet.src = "/media/leaves.webp";
let canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, dpr = 1, amount = 620, W = 390, H = 500, R = 160, CX = 195, CY = 200, GY = 480;
let branches: Branch[] = [], leaves: Leaf[] = [], tips: [number, number][] = [], done = false, shown = -1, slow = 0, now = -1, want = 0;

/** Сердце единичного размера: x — вправо, y — вверх. */
export const inHeart = (x: number, y: number) => { const q = x * x + y * y - 1; return q * q * q - x * x * y * y * y <= 0; };

function build() {
  const r = rng(4242), rr = (a: number, b: number) => a + r() * (b - a);
  branches = []; leaves = [];
  const px = (x: number) => CX + x * R, py = (y: number) => CY - y * R;
  const base = (GY - CY) / R;
  const grow = (x: number, y: number, a: number, len: number, w: number, at: number, depth: number) => {
    const x1 = x + Math.sin(a) * len, y1 = y + Math.cos(a) * len;
    if (depth < 6 && !inHeart(x1 * 1.12, y1 * 1.12 - 0.05) && y1 > -0.9) return;
    const bend = rr(-0.18, 0.18) * len;
    branches.push({ x0: px(x), y0: py(y), cx: px((x + x1) / 2 + Math.cos(a) * bend), cy: py((y + y1) / 2 - Math.sin(a) * bend), x1: px(x1), y1: py(y1), w: w * R, at, len: 0.13 });
    if (!depth) return;
    const n = depth > 4 ? 3 : 2;
    for (let i = 0; i < n; i++) grow(x1, y1, a + (i - (n - 1) / 2) * rr(0.5, 0.85) + rr(-0.12, 0.12), len * rr(0.72, 0.86), w * 0.62, at + 0.075, depth - 1);
  };
  // Ствол — четыре отрезка с лёгким изгибом.
  let x = 0, y = -base; const top = -0.78, n = 4;
  for (let i = 0; i < n; i++) {
    const nx = [0.035, -0.02, 0.03, 0][i], ny = mix(-base, top, (i + 1) / n);
    branches.push({ x0: px(x), y0: py(y), cx: px((x + nx) / 2 + (i % 2 ? 0.03 : -0.03)), cy: py((y + ny) / 2), x1: px(nx), y1: py(ny), w: mix(0.15, 0.1, i / n) * R, at: i * 0.045, len: 0.06 }); x = nx; y = ny;
  }
  for (const a of [-0.78, -0.36, 0.04, 0.42, 0.8]) grow(x, y, a, Math.abs(a) > 0.6 ? 0.42 : 0.5, 0.075, 0.17, 6);
  while (leaves.length < amount) {
    const lx = rr(-1.2, 1.2), ly = rr(-1.05, 1.25);
    if (!inHeart(lx, ly)) continue;
    const far = clamp((ly + 1) / 2.2), back = leaves.length < amount * 0.35;
    leaves.push({ x: px(lx), y: py(ly), s: R * rr(0.075, 0.13) * Math.sqrt(620 / amount) * (back ? 1.15 : 1), a: rr(0, 6.28), k: Math.floor(rr(0, 6)), at: 0.2 + far * 0.36 + r() * 0.24, dx: rr(0.5, 1.4) * W * (r() < 0.5 ? -1 : 1), dy: rr(-0.5, 0.15) * H, spin: rr(-7, 7), back });
  }
}
/** Пригорок, устланный листвой: рисуется один раз. */
function ground() {
  const c = $<HTMLCanvasElement>("#tree .ground"), h = Math.round(view.h * 0.4), g = c.getContext("2d")!, r = rng(77);
  c.width = Math.round(W * dpr); c.height = Math.round(h * dpr); c.style.height = h + "px"; g.scale(dpr, dpr);
  const top = (x: number) => h * 0.05 + ((x - W / 2) / W) ** 2 * h * 0.3;
  const fill = g.createLinearGradient(0, 0, 0, h); fill.addColorStop(0, "#a8432a"); fill.addColorStop(0.35, "#6b2220"); fill.addColorStop(1, "#2f0f16");
  g.fillStyle = fill; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= W; x += 6) g.lineTo(x, top(x)); g.lineTo(W, h); g.fill();
  if (!sheet.complete || !sheet.naturalWidth) return;
  const n = amount > 500 ? 900 : amount > 300 ? 600 : 380;
  for (let i = 0; i < n; i++) {
    const q = i / n, x = r() * (W + 40) - 20, y = top(x) + q * h * 0.97, s = 5 + q * 17;
    g.save(); g.translate(x, y); g.scale(1, 0.42 + q * 0.3); g.rotate(r() * 6.28); g.globalAlpha = 0.95; g.drawImage(sheet, Math.floor(r() * 6) * 160, 0, 160, 160, -s, -s, s * 2, s * 2); g.restore();
  }
  const dark = g.createLinearGradient(0, 0, 0, h); dark.addColorStop(0, "#3a0f1a00"); dark.addColorStop(0.35, "#3a0f1a55"); dark.addColorStop(1, "#24090fee");
  g.globalCompositeOperation = "source-atop"; g.fillStyle = dark; g.fillRect(0, 0, W, h);
}
function draw(p: number) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  ctx.lineCap = "round"; tips = [];
  for (const b of branches) {
    const t = clamp((p - b.at) / b.len); if (!t) continue;
    // Часть квадратичной кривой до точки t.
    const qx = mix(b.x0, b.cx, t), qy = mix(b.y0, b.cy, t), ex = mix(qx, mix(b.cx, b.x1, t), t), ey = mix(qy, mix(b.cy, b.y1, t), t);
    const w = Math.max(0.8, b.w * (0.35 + 0.65 * clamp((p - b.at) / 0.4)));
    ctx.strokeStyle = "#3a1712"; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(b.x0, b.y0); ctx.quadraticCurveTo(qx, qy, ex, ey); ctx.stroke();
    // По растущей ветке бежит золотой свет.
    if (t < 1) { ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = `rgba(255,190,90,${(0.85 * (1 - t)).toFixed(3)})`; ctx.lineWidth = w * 0.7 + 1.5; ctx.beginPath(); ctx.moveTo(b.x0, b.y0); ctx.quadraticCurveTo(qx, qy, ex, ey); ctx.stroke(); ctx.globalCompositeOperation = "source-over"; tips.push([ex, ey]); }
    if (w > 3) { ctx.strokeStyle = "#a8583566"; ctx.lineWidth = w * 0.28; ctx.beginPath(); ctx.moveTo(b.x0 + w * 0.24, b.y0); ctx.quadraticCurveTo(qx + w * 0.24, qy, ex + w * 0.2, ey); ctx.stroke(); }
  }
  if (!sheet.complete || !sheet.naturalWidth) { shown = -1; return; }
  for (const l of leaves) {
    const t = clamp((p - l.at) / 0.16); if (!t) continue;
    const e = 1 - (1 - t) ** 3, u = 1 - e, x = l.x + l.dx * u, y = l.y + l.dy * u + Math.sin(u * 5) * 26 * u, flip = u > 0.02 ? 0.35 + 0.65 * Math.abs(Math.cos(u * 9)) : 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(l.a + l.spin * u); ctx.scale(1, flip);
    ctx.globalAlpha = clamp(t * 4);
    const s = l.s;
    ctx.drawImage(sheet, (l.back ? (l.k % 2 ? 2 : 4) : l.k) * 160, 0, 160, 160, -s, -s, s * 2, s * 2); ctx.restore();
  }
}
export function mount(level: Level) {
  canvas = $<HTMLCanvasElement>("#tree canvas:not(.ground)"); ctx = canvas.getContext("2d")!;
  amount = level === "high" ? 640 : level === "medium" ? 420 : 230;
  dpr = Math.min(devicePixelRatio || 1, level === "high" ? 2 : level === "medium" ? 1.5 : 1);
  const cards = $$("#tree .leafcard"), stage = $("#tree .stage"), names = $("#tree .carved"), halo = $("#tree .halo"), hint = $("#tree .hint"), title = $("#tree .top");
  onMeasure(() => {
    if (W === view.w && H === Math.round(view.h * 0.66) && branches.length) return;
    W = view.w; H = Math.round(view.h * 0.66);
    R = Math.min(W * 0.37, H * 0.265); CX = W / 2; CY = H * 0.24 + R * 1.2; GY = H * 0.985;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); canvas.style.height = H + "px";
    for (const e of [names, halo]) { e.style.left = CX + "px"; e.style.top = CY - R * 0.12 + "px"; }
    build(); shown = -1; ground();
  });
  sheet.addEventListener("load", () => { shown = -1; ground(); });
  // Телефон не успевает — дерево рисуется мельче и с меньшим числом листьев.
  onTick((_, dt) => {
    if (shown <= 0 || shown >= 1 || !view.speed) return;
    slow = clamp(slow + (dt > 2.2 ? 1 : -0.5), 0, 20);
    if (slow < 20 || (dpr <= 1 && amount <= 230)) return;
    slow = 0; dpr = Math.max(1, dpr * 0.7); amount = Math.max(230, Math.round(amount * 0.7));
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); build(); shown = -1;
  });
  const beat = () => { for (const e of [canvas, names]) e.animate([{ scale: 1 }, { scale: 1.07 }, { scale: 0.99 }, { scale: 1.05 }, { scale: 1 }], { duration: 1100, easing: "ease-in-out" }); };
  // Крона догоняет прокрутку мягко, а с кончиков веток сыплются искры.
  onTick((_, dt) => {
    if (view.still || now < 0) return;
    const gap = want - now; now = Math.abs(gap) < 0.0006 || Math.abs(gap) > 0.8 ? want : now + gap * (1 - Math.exp(-0.11 * dt));
    if (Math.abs(now - shown) > 0.0004) {
      const grown = now > shown; shown = now; draw(now);
      if (grown && tips.length && now < 0.7) { const [x, y] = tips[Math.floor(Math.random() * tips.length)]; sparks(x, canvas.getBoundingClientRect().top + y, amount > 300 ? 2 : 1, 2.4); }
    }
  });
  canvas.style.transformOrigin = "50% 62%";
  track("#tree", (u, end) => {
    const p = view.still ? 1 : clamp((u - 0.1) / (end - 1.95)), glow = span(p, 0.74, 0.88), here = view.still ? 1 : span(u, -0.05, 0.35) * (1 - span(u, end - 1.35, end - 1));
    stage.style.setProperty("--in", String(here));
    want = clamp(p / 0.8); if (now < 0) now = want; if (view.still && shown !== 1) { shown = 1; draw(1); }
    names.style.opacity = String(glow * here); names.style.transform = `translate(-50%,-50%) scale(${0.6 + 0.4 * land(glow)})`;
    halo.style.opacity = String(glow * here);
    title.style.opacity = view.still ? "" : String(here * (1 - span(p, 0.52, 0.64)));
    hint.style.opacity = String(here * (1 - span(p, 0.12, 0.22)));
    cards.forEach((c, i) => {
      if (view.still) return;
      const a = 0.14 + i * 0.215, come = clamp((p - a) / 0.07), go = i === cards.length - 1 ? 0 : clamp((p - a - 0.165) / 0.05), side = i % 2 ? 1 : -1;
      const q = 1 - land(come);
      c.style.transform = `translate3d(${(q * side * 115 - go * go * side * 120).toFixed(2)}%,${(q * 30).toFixed(1)}%,0) rotate(${(q * side * 26 - go * side * 18 + side * -1.2).toFixed(2)}deg)`;
      c.style.visibility = come && go < 1 ? "visible" : "hidden";
    });
    if (glow > 0.9 && !done) { done = true; const r = canvas.getBoundingClientRect(); burst(CX, r.top + CY, 46, 7); firework(CX, r.top + CY); firework(CX - R * 0.7, r.top + CY - R * 0.5); firework(CX + R * 0.7, r.top + CY - R * 0.5); if (!view.still) beat(); }
    if (glow < 0.2) done = false;
    halo.classList.toggle("beat", glow > 0.9);
  });
}
