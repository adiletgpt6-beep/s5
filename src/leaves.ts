import { clamp, onTick, view } from "./engine";
import type { Level } from "./quality";

// Один холст на весь сайт: листопад, вихри-переходы, светлячки и праздничные листья.
type Bit = { x: number; y: number; vx: number; vy: number; s: number; a: number; va: number; f: number; vf: number; k: number; life: number; fade: number; petal: number; glow: boolean; delay: number; grow: number };
const sheet = new Image(); sheet.src = "/media/leaves.webp";
let ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, dpr = 1, limit = 26;
let bits: Bit[] = [], bursts: Bit[] = [], mood = 0, on = false, slow = 0, blank = true;
const r = (a: number, b: number) => a + Math.random() * (b - a);

const petal = document.createElement("canvas"); petal.width = petal.height = 96;
{
  const g = petal.getContext("2d")!, q = g.createLinearGradient(20, 10, 70, 90);
  q.addColorStop(0, "#fff3f1"); q.addColorStop(0.55, "#f9bcc0"); q.addColorStop(1, "#e88a97");
  g.fillStyle = q; g.beginPath(); g.moveTo(48, 90); g.bezierCurveTo(4, 66, 10, 14, 40, 10); g.quadraticCurveTo(48, 18, 56, 10); g.bezierCurveTo(88, 16, 92, 66, 48, 90); g.fill();
  g.globalCompositeOperation = "source-atop"; g.lineWidth = 1.6;
  for (let i = -3; i < 4; i++) { g.strokeStyle = i % 2 ? "#ffffff88" : "#d9748455"; g.beginPath(); g.moveTo(48, 90); g.quadraticCurveTo(48 + i * 14, 50, 48 + i * 10, 8); g.stroke(); }
  const edge = g.createRadialGradient(48, 56, 16, 48, 46, 50); edge.addColorStop(0, "#fff0"); edge.addColorStop(1, "#d8607888"); g.fillStyle = edge; g.fillRect(0, 0, 96, 96);
}
const spark = document.createElement("canvas"); spark.width = spark.height = 48;
{
  const g = spark.getContext("2d")!, q = g.createRadialGradient(24, 24, 0, 24, 24, 24);
  q.addColorStop(0, "#fffbe0"); q.addColorStop(0.2, "#ffd46b"); q.addColorStop(0.5, "#ffb03a55"); q.addColorStop(1, "#ffb03a00");
  g.fillStyle = q; g.fillRect(0, 0, 48, 48);
}
const make = (o: Partial<Bit>): Bit => ({ x: 0, y: 0, vx: 0, vy: 1, s: 20, a: r(0, 6), va: r(-0.03, 0.03), f: r(0, 6), vf: r(0.02, 0.07), k: Math.floor(r(0, 6)), life: 1, fade: 0, petal: 0, glow: false, delay: 0, grow: 0, ...o });
const ambient = (top: boolean) => { const near = Math.random() ** 2; return make({ x: r(-0.1, 1.1) * view.w, y: top ? r(-120, -20) : r(0, view.big), vx: r(-0.5, 0.15) * (1 + near), vy: 0.5 + near * 1.3, s: 9 + near * 24 }); };

/** 0 — днём падают листья, 1 — ночью остаются светлячки. */
export const night = (v: number) => { mood = v; };
export function awake(v: boolean) { on = v; if (v && !bits.length && !view.still) bits = Array.from({ length: limit }, () => ambient(false)); }

/** Вихрь через весь экран. petals=true: лепестки по пути превращаются в кленовые листья. */
export function storm(petals: boolean, power = 1) {
  if (view.still) return;
  const n = Math.round((limit < 12 ? 60 : limit < 20 ? 110 : 190) * power), w = view.w, h = view.big;
  for (let i = 0; i < n; i++) {
    const q = i / n, big = Math.random();
    bursts.push(make({ x: r(1.05, 1.5) * w, y: r(-0.25, 1.05) * h, vx: -r(0.018, 0.03) * w, vy: r(-0.001, 0.005) * h, s: w * (0.07 + big * big * 0.27), va: r(-0.09, 0.09), vf: r(0.05, 0.13), petal: petals ? 1 : 0, delay: q * 42 }));
  }
}
export function burst(x: number, y: number, n: number, power = 7) {
  if (view.still) return;
  for (let i = 0; i < n; i++) { const a = r(0, 6.283), v = r(0.2, 1) * power; bursts.push(make({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * 0.55, s: r(9, 24), fade: r(0.006, 0.012), va: r(-0.12, 0.12) })); }
}
/** Ветер срывает листья с точки: ими рассыпается письмо. */
export function gust(x: number, y: number, n: number) {
  if (view.still) return;
  for (let i = 0; i < n; i++) bursts.push(make({ x, y, vx: r(1.2, 6), vy: r(-5.5, -0.5), s: r(8, 20), fade: r(0.009, 0.017), va: r(-0.14, 0.14), vf: r(0.05, 0.14) }));
}
/** Салют: золотой шар искр и кленовые листья. */
export function firework(x: number, y: number) {
  const n = limit < 12 ? 22 : limit < 20 ? 44 : 70; if (view.still) return;
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + r(-0.05, 0.05), v = i % 3 ? r(5.4, 6.6) : r(2, 4); bursts.push(make({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: r(8, 19), fade: r(0.009, 0.018), glow: true })); }
  burst(x, y, Math.round(n / 5), 5);
}
/** Фонтан из конверта: лепестки и листья летят на зрителя и растут, приближаясь. */
export function fountain(x: number, y: number, power = 1) {
  if (view.still) return;
  const n = Math.round((limit < 12 ? 16 : limit < 20 ? 34 : 60) * power), w = view.w;
  for (let i = 0; i < n; i++) {
    const a = r(-2.75, -0.4), v = r(0.006, 0.02) * w;
    bursts.push(make({ x: x + r(-0.12, 0.12) * w, y, vx: Math.cos(a) * v * 1.1, vy: Math.sin(a) * v * 1.25, s: w * r(0.014, 0.034), grow: r(0.014, 0.032), va: r(-0.08, 0.08), vf: r(0.04, 0.11), petal: 1, delay: i * 0.9 }));
  }
}
export function sparks(x: number, y: number, n: number, power = 3) {
  if (view.still) return;
  for (let i = 0; i < n; i++) { const a = r(0, 6.283), v = r(0.1, 1) * power; bursts.push(make({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: r(6, 16), fade: r(0.014, 0.03), glow: true })); }
}
/** За пальцем тянется золотая пыль. */
export function trail() {
  let at = 0; if (view.still) return;
  addEventListener("touchmove", (e) => { const t = e.touches[0]; if (!t || e.timeStamp - at < (limit < 12 ? 90 : 45) || (e.target as Element).closest?.("form,#card")) return; at = e.timeStamp; sparks(t.clientX - canvas.getBoundingClientRect().left, t.clientY, limit < 12 ? 1 : 2, 1.6); }, { passive: true });
}
export function setup(level: Level) {
  limit = level === "high" ? 26 : level === "medium" ? 15 : 7;
  dpr = Math.min(devicePixelRatio || 1, level === "high" ? 2 : level === "medium" ? 1.5 : 1);
  bits = bits.slice(0, limit); fit();
}
function fit() { if (!canvas) return; canvas.width = Math.round(view.w * dpr); canvas.height = Math.round(view.big * dpr); }
export function mount(el: HTMLCanvasElement) {
  canvas = el; ctx = el.getContext("2d")!; fit(); addEventListener("resize", () => { if (Math.abs(canvas.width - view.w * dpr) > 2) fit(); });
  onTick((now, dt) => {
    if (!bits.length && !bursts.length && blank) return;
    // Если телефон не успевает, листьев становится меньше.
    if (dt > 2.2) slow++; else slow = Math.max(0, slow - 0.3);
    if (slow > 40 && limit > 6) { limit = Math.floor(limit * 0.6); bits.length = Math.min(bits.length, limit); dpr = Math.max(1, dpr * 0.75); fit(); slow = 0; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, view.w, view.big); blank = true;
    if (on) for (let i = 0; i < bits.length; i++) {
      const b = bits[i];
      b.vx += Math.sin(now * 0.0006 + b.k) * 0.004 * dt;
      b.y += (b.vy - view.speed * 0.012 * b.s * 0.1) * dt; b.x += (b.vx + Math.sin(now * 0.001 + b.k * 2) * 0.4) * dt;
      if (b.y > view.big + 40 || b.x < -60) bits[i] = ambient(true); else if (b.y < -140) b.y = view.big + 30;
      draw(b, dt, now, b.s > 22 ? 0.9 : 0.75);
    }
    bursts = bursts.filter((b) => b.life > 0 && b.x > -0.4 * view.w && b.y < view.big + 160);
    for (const b of bursts) {
      if (b.delay > 0) { b.delay -= dt; blank = false; continue; }
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= b.fade * dt; if (b.grow) { b.s *= 1 + b.grow * dt; if (b.s > view.w * 0.3) b.life -= 0.05 * dt; }
      if (b.fade) { b.vx *= 0.975 ** dt; b.vy = b.glow ? b.vy * 0.97 ** dt : Math.min(2.6, b.vy + 0.1 * dt); }
      draw(b, dt, now, 1);
    }
  });
}
function draw(b: Bit, dt: number, now: number, alpha: number) {
  blank = false; b.a += b.va * dt; b.f += b.vf * dt;
  const firefly = b.glow ? 1 : b.fade || b.petal || Math.abs(b.vx) > 6 ? 0 : mood;
  ctx.save(); ctx.translate(b.x, b.y);
  if (firefly > 0.02) { ctx.globalAlpha = firefly * clamp(b.life * 2) * (0.45 + 0.55 * Math.sin(now * 0.003 + b.k * 9 + b.s)); ctx.drawImage(spark, -b.s / 1.6, -b.s / 1.6, b.s * 1.25, b.s * 1.25); }
  if (firefly < 0.98) {
    ctx.rotate(b.a); ctx.scale(1, 0.28 + 0.72 * Math.abs(Math.cos(b.f)));
    const pet = b.petal ? clamp((b.x / view.w - 0.38) * 5) : 0;
    ctx.globalAlpha = alpha * (1 - firefly) * clamp(b.life * 2);
    if (pet < 1 && sheet.complete && sheet.naturalWidth) { const o = ctx.globalAlpha; ctx.globalAlpha = o * (1 - pet); ctx.drawImage(sheet, b.k * 160, 0, 160, 160, -b.s, -b.s, b.s * 2, b.s * 2); ctx.globalAlpha = o; }
    if (pet > 0) { ctx.globalAlpha *= pet; ctx.drawImage(petal, -b.s * 0.8, -b.s * 0.8, b.s * 1.6, b.s * 1.6); }
  }
  ctx.restore();
}
