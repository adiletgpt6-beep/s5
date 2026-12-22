import { $, clamp, lengthOf, mix, onTick, passed, span, view } from "./engine";
import { FILM, onScreen } from "./film";
import { sparks } from "./leaves";
import type { Level } from "./quality";

// Объёмные планы: пара вырезана из кадра фильма и стоит отдельно от фона.
// Имена рассыпаются в листья, листья кружат вокруг пары (и за ней, и перед ней), темнеет,
// вихрь складывается в горящее сердце, и камера пролетает сквозь него к письму.
type Leaf = { a: number; h: number; r: number; s: number; k: number; w: number; f: number; vf: number; sx: number; sy: number; q: number; hx: number; hy: number; rank: number };
const sheet = new Image(); sheet.src = "/media/leaves.webp";
const img = (s: string) => $<HTMLImageElement>("#depth " + s);
let box: HTMLElement, back: CanvasRenderingContext2D, front: CanvasRenderingContext2D, flare: HTMLElement, line: HTMLElement;
let wide: HTMLElement[] = [], near: HTMLElement[] = [], leaves: Leaf[] = [];
let dpr = 1, ready = false, taken = false, shown = "", popped = false, clean = true, slow = 0;

const disc = document.createElement("canvas"); disc.width = disc.height = 128;
{ const g = disc.getContext("2d")!, q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, "#fff3c4"); q.addColorStop(0.18, "#ffcf6ecc"); q.addColorStop(0.5, "#ff9a3a44"); q.addColorStop(1, "#ff8a2a00"); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }
/** Бумажный фонарик. */
const lamp = document.createElement("canvas"); lamp.width = 96; lamp.height = 128;
{
  const g = lamp.getContext("2d")!, q = g.createRadialGradient(48, 84, 4, 48, 64, 62); q.addColorStop(0, "#fff7cf"); q.addColorStop(0.35, "#ffc65e"); q.addColorStop(0.8, "#ee7a2c"); q.addColorStop(1, "#c9491f");
  g.shadowColor = "#ff9b3a"; g.shadowBlur = 16; g.fillStyle = q; g.beginPath(); g.moveTo(26, 22); g.quadraticCurveTo(48, 14, 70, 22); g.quadraticCurveTo(82, 62, 66, 104); g.quadraticCurveTo(48, 110, 30, 104); g.quadraticCurveTo(14, 62, 26, 22); g.fill();
  g.shadowBlur = 0; g.strokeStyle = "#a83a1866"; g.lineWidth = 1.5; for (const x of [36, 48, 60]) { g.beginPath(); g.moveTo(x, 19); g.quadraticCurveTo(x + (x - 48) * 0.7, 62, x, 106); g.stroke(); }
}
/** Лучи солнца за парой. */
const rays = document.createElement("canvas"); rays.width = rays.height = 512;
{
  const g = rays.getContext("2d")!; g.translate(256, 256);
  // Каждый луч — стопка клиньев: край получается мягким, без «солнышка» с резкими лучами.
  for (let i = 0; i < 13; i++) for (let j = 1; j < 9; j++) { const w = (0.03 + ((i * 7) % 5) * 0.03) * (j / 5); g.save(); g.rotate((i / 13) * 6.283 + Math.sin(i * 9) * 0.2); const q = g.createLinearGradient(0, 0, 256, 0); q.addColorStop(0, "#ffd98a1c"); q.addColorStop(0.5, "#ffc06a10"); q.addColorStop(1, "#ffb45a00"); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, -256 * w); g.lineTo(256, 256 * w); g.fill(); g.restore(); }
}
const heart = (t: number) => [16 * Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))];

export async function mount(level: Level) {
  box = $("#depth"); back = $<HTMLCanvasElement>("#depth .behind").getContext("2d")!; front = $<HTMLCanvasElement>("#depth .before").getContext("2d")!;
  flare = $("#film > .flare"); line = $("#depth .line"); if (view.still) return;
  wide = [img(".wb"), img(".wbd"), img(".wp"), img(".wpd")]; near = [img(".nb"), img(".np")];
  const n = level === "high" ? 170 : level === "medium" ? 105 : 64, R = Math.random;
  leaves = Array.from({ length: n }, (_, i) => {
    // Две трети листьев ложатся на контур сердца, остальные — внутрь.
    const edge = i % 3 !== 2, [x, y] = heart((i / n) * 6.283 * 7.03), z = edge ? 0.96 + R() * 0.12 : Math.sqrt(R()) * 0.9;
    return { a: (i % 3) * 2.094 + (R() + R() - 1) * 0.75, h: R(), r: 0.72 + R() * 0.4, s: 0.032 + R() ** 2 * 0.05, k: Math.floor(R() * 6), w: 0.8 + R() * 0.5, f: R() * 6, vf: 0.02 + R() * 0.04, sx: R(), sy: R(), q: R() * 0.35, hx: x * z, hy: y * z, rank: i / n };
  });
  dpr = Math.min(devicePixelRatio || 1, level === "high" ? 1.6 : level === "medium" ? 1.25 : 1); fit(); addEventListener("resize", fit); onTick(tick);
  try { await Promise.all([...wide, ...near].map((e) => (e as HTMLImageElement).decode())); ready = true; } catch { /* Без слоёв остаётся обычный фильм. */ }
}
function fit() { for (const c of [back.canvas, front.canvas]) { const w = Math.round(view.w * dpr), h = Math.round(view.big * dpr); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } }
  const o = onScreen(0, 0); for (const e of [...wide, ...near]) { e.style.width = FILM.w * o.k + "px"; e.style.height = FILM.h * o.k + "px"; }
}
/** Фильм спрашивает, какой план сейчас ведут слои. */
export const holds = (shot: number) => ready && taken && (shot === 0 || shot === 1);
/** Пара дошла до зрителя (или гость уже листает): дальше вместо видео объёмная сцена. */
export const take = () => { if (ready && !taken) taken = true; };

const put = (e: HTMLElement, x: number, y: number, s: number) => { e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(4)})`; };
/** Сдвиг, при котором точка (px, py) кадра при масштабе s приходит в (tx, ty), а края экрана остаются закрыты. */
function aim(px: number, py: number, tx: number, ty: number, s: number, free = false) {
  const o = onScreen(0, 0), w = FILM.w * o.k * s, h = FILM.h * o.k * s, p = onScreen(px, py);
  const X = clamp(tx - (p.x - o.x) * s, view.w - w, 0), Y = clamp(ty - (p.y - o.y) * s, view.big - h, free ? view.big : 0);
  return { X, Y, s, at: (x: number, y: number) => [X + x * o.k * s, Y + y * o.k * s] as const, k: o.k * s };
}
function tick(now: number, dt: number) {
  if (!ready) return;
  const u = passed("hero"), l = passed("letter"), m = passed("meet"), scene = !taken || m > -0.4 || u < -0.5 ? "" : l > -0.42 ? "near" : "wide";
  if (scene !== shown) { box.dataset.scene = shown = scene; if (scene) fit(); }
  if (!scene) { if (!clean) { clean = true; for (const c of [back, front]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); } } return; }
  clean = false;
  // Телефон не успевает — листьев становится меньше.
  if (dt > 2.2) slow += dt > 6 ? 0 : 1; else slow = Math.max(0, slow - 0.3);
  if (slow > 40 && leaves.length > 40) { leaves = leaves.filter((_, i) => i % 5 < 3); dpr = Math.max(0.8, dpr * 0.8); fit(); slow = 0; }
  for (const c of [back, front]) { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, view.w, view.big); }
  if (scene === "wide") terrace(u, now, dt); else portrait(l, now, dt);
}

/** Общий план: вихрь, сумерки, сердце, полёт сквозь него. */
function terrace(u: number, now: number, dt: number) {
  const w = view.w, h = view.big, t = now * 0.001;
  const go = span(u, 0.02, 0.4), dusk = span(u, 0.12, 0.62), form = clamp((u - 0.62) / 0.42), hold = span(u, 0.8, 1.1), d = clamp((u - 1.2) / 0.46), fly = d * d;
  const drift = Math.sin(t * 0.5) * 0.006, cx = mix(0.33, 0.5, go) * w, cy = mix(0.5, 0.46, go) * h;
  const B = aim(262, 600, cx - Math.sin(t * 0.4) * 3, cy, 1.02 + go * 0.12 + hold * 0.05 + fly * 1.1);
  // Перед сердцем пара опускается: небо над ней освобождается.
  const low = span(u, 0.5, 0.95), P = aim(262, 600, cx + Math.sin(t * 0.4) * 3, cy + low * h * 0.2 + fly * h * 0.5, 1.02 + drift + go * 0.2 - low * 0.04 + fly * 2.6, true);
  for (const e of wide.slice(0, 2)) put(e, B.X, B.Y, B.s); for (const e of wide.slice(2)) put(e, P.X, P.Y, P.s);
  wide[1].style.opacity = String(dusk); wide[3].style.opacity = String(dusk); for (const e of wide.slice(2)) e.style.opacity = String((e === wide[3] ? dusk : 1) * (1 - span(d, 0.55, 0.85)));
  flare.style.opacity = String(span(d, 0.6, 1)); flare.style.transform = `scale(${0.5 + d * 1.2})`;
  line.style.opacity = String(span(u, 0.78, 0.98) * (1 - span(u, 1.2, 1.36))); line.style.transform = `translateY(${((1 - span(u, 0.78, 1)) * 30).toFixed(1)}px)`;

  // Сердце стоит за парой, над плечами.
  const [px, py] = P.at(275, 330), beat = 1 + 0.035 * Math.max(0, Math.sin(t * 5.2)) ** 6 + 0.025 * Math.max(0, Math.sin(t * 5.2 - 0.9)) ** 6;
  const size = Math.min(w * 0.026, h * 0.0135) * beat * (1 + fly * 5), glow = span(form, 0.55, 1), hx = mix(px, w / 2, 0.75), hy = mix(h * 0.31, py, 0.12);
  back.globalCompositeOperation = "lighter";
  // Фонарики поднимаются, когда темнеет.
  if (dusk > 0.02) for (let i = 0; i < 9; i++) {
    const p = (t * (0.022 + (i % 4) * 0.006) + i * 0.137) % 1, z = 0.4 + ((i * 5) % 9) / 11, s = w * 0.1 * z, x = (0.06 + ((i * 0.37) % 0.9)) * w + Math.sin(t * 0.6 + i * 2) * 10, y = h * (0.86 - p * 1.02) - u * h * 0.06 * z;
    back.globalAlpha = dusk * (1 - fly) * clamp(p * 6) * clamp((1 - p) * 4) * 0.95;
    back.drawImage(disc, x - s * 1.5, y - s * 1.3, s * 3, s * 3); back.globalCompositeOperation = "source-over"; back.drawImage(lamp, x - s / 2, y - s * 0.6, s, s * 1.33); back.globalCompositeOperation = "lighter";
  }
  if (glow > 0.01) {
    const g = size * 46; back.globalAlpha = glow * 0.75; back.drawImage(disc, hx - g / 2, hy - g / 2, g, g);
    back.save(); back.translate(hx, hy); back.rotate(t * 0.12); back.globalAlpha = glow; back.drawImage(rays, -g * 0.75, -g * 0.75, g * 1.5, g * 1.5); back.drawImage(disc, -g * 0.16, -g * 0.16, g * 0.32, g * 0.32); back.restore();
    // Огненная линия обегает сердце.
    const path = (from: number, to: number) => { back.beginPath(); for (let i = 0; i <= 60; i++) { const [x, y] = heart(from + ((to - from) * i) / 60); back.lineTo(hx + x * size, hy + y * size); } back.stroke(); };
    const run = span(form, 0.6, 1) * Math.PI; back.lineCap = "round";
    for (const [lw, a, c] of [[size * 1.5, 0.22, "#ff8a2a"], [size * 0.6, 0.5, "#ffc45e"], [size * 0.2, 0.95, "#fff4cc"]] as const) { back.lineWidth = lw; back.globalAlpha = a * glow; back.strokeStyle = c; path(0, run); path(0, -run); }
  }
  back.globalCompositeOperation = "source-over";
  if (form >= 1 && !popped) { popped = true; sparks(hx, hy - size * 8, 26, 8); sparks(hx - size * 12, hy - size * 6, 14, 5); sparks(hx + size * 12, hy - size * 6, 14, 5); } else if (form < 0.5) popped = false;
  ribbon(P, span(u, 0.06, 0.5), span(u, 0.56, 0.86), t, u * 5.4);
  swirl(P, go, form, { hx, hy, size, t, turn: u * 5.4, dt, out: fly, idle: 0.1, face: P.at(275, 330) });
}
/** Крупный план: солнце за спиной пары, листья пролетают и за ней, и перед ней. */
function portrait(l: number, now: number, dt: number) {
  const w = view.w, h = view.big, t = now * 0.001, end = lengthOf("letter"), p = clamp((l + 0.42) / end), come = 1 - (1 - clamp((l + 0.42) / 0.55)) ** 3;
  const side = Math.sin(t * 0.45) * 4 + (p - 0.5) * -26;
  const B = aim(380, 520, w * 0.5 + side * 0.5, h * 0.41, 1.2 - come * 0.08 + p * 0.03), P = aim(400, 420, w * 0.52 - side * 0.6, h * 0.33, 1.7 - come * 0.62 + p * 0.09);
  put(near[0], B.X, B.Y, B.s); put(near[1], P.X, P.Y, P.s);
  flare.style.opacity = String(1 - span(l, -0.42, -0.2)); flare.style.transform = "scale(1.7)"; line.style.opacity = "0";
  const [x, y] = P.at(470, 300), g = w * 2.2;
  back.globalCompositeOperation = "lighter"; back.globalAlpha = 0.5 + 0.12 * Math.sin(t * 1.3); back.drawImage(disc, x - g * 0.36, y - g * 0.36, g * 0.72, g * 0.72);
  back.save(); back.translate(x, y); back.rotate(t * 0.07 + p); back.globalAlpha = 0.9; back.drawImage(rays, -g / 2, -g / 2, g, g); back.restore(); back.globalCompositeOperation = "source-over";
  swirl(P, 1, 0, { hx: 0, hy: 0, size: 0, t, turn: p * 4.5, dt, out: 0, idle: 0.3, only: 0.22, cx: 400, bottom: 1000, wide: 1.15, face: P.at(410, 400) });
}
type Air = { hx: number; hy: number; size: number; t: number; turn: number; dt: number; out: number; idle: number; only?: number; cx?: number; bottom?: number; wide?: number; face: readonly [number, number] };
/** Высота витка 0…1 → точка спирали вокруг пары. z > 0 — перед парой. */
function coil(rise: number, turn: number, cx: number, low: number, top: number, R: number) {
  const a = turn - rise * 7.5, z = Math.sin(a), deep = 1 / (1 - z * 0.36);
  return { x: cx + Math.cos(a) * R * deep * (0.8 + 0.3 * Math.sin(rise * 3.1)), y: mix(low, top, rise) + z * view.big * 0.085, z, deep };
}
/** Золотая лента света: обвивает пару снизу вверх, а потом уходит в сердце. */
function ribbon(P: ReturnType<typeof aim>, to: number, from: number, t: number, turn: number) {
  if (to <= from) return;
  const [cx] = P.at(262, 0), low = P.at(0, 1130)[1], top = P.at(0, 150)[1], n = 110, [fx, fy] = P.at(275, 330);
  for (const c of [back, front]) { c.globalCompositeOperation = "lighter"; c.lineCap = "butt"; }
  for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) {
    const q = i / n; if (q < from || q > to) continue;
    const spin = k * 2.094 + t * 0.55 + turn, A = coil(q, spin, cx, low, top, view.w * 0.4), B = coil(q + 1.02 / n, spin, cx, low, top, view.w * 0.4), c = A.z > 0 ? front : back;
    const a = clamp((to - q) * 7 + 0.15) * clamp((q - from) * 9 + 0.1) * (0.55 + 0.45 * Math.sin(q * 26 - t * 3 + k)) * (A.z > 0 ? clamp((Math.hypot((A.x - fx) / 1.35, A.y - fy) - view.w * 0.16) / (view.w * 0.12)) : 0.6);
    c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y);
    c.strokeStyle = "#ff9a34"; for (const wide of [16, 10, 6]) { c.globalAlpha = a * 0.13; c.lineWidth = wide * A.deep; c.stroke(); }
    c.globalAlpha = a * 0.9; c.strokeStyle = "#ffe6a6"; c.lineWidth = 2.6 * A.deep; c.stroke();
    if (i % 6 === k) { const s = 9 * A.deep * (0.6 + 0.4 * Math.sin(t * 5 + i)); c.globalAlpha = a; c.drawImage(disc, A.x - s, A.y - s, s * 2, s * 2); }
  }
  for (const c of [back, front]) c.globalCompositeOperation = "source-over";
}
function swirl(P: ReturnType<typeof aim>, go: number, form: number, o: Air) {
  if (!sheet.naturalWidth) return;
  const w = view.w, h = view.big, [cx] = P.at(o.cx ?? 262, 0), low = P.at(0, o.bottom ?? 1130)[1], top = P.at(0, 150)[1], R = w * 0.62 * (o.wide ?? 1);
  for (const b of leaves) {
    if (b.rank > (o.only ?? 1)) continue;
    // Часть листьев кружит и до прокрутки, остальные вылетают из букв имён.
    const early = !o.only && b.rank < o.idle, inn = early ? 1 : span(go * 1.35, b.q, b.q + 1), into = span(form * 1.4, b.q, b.q + 1);
    if (inn <= 0) continue;
    b.f += b.vf * o.dt * (1 - into * 0.7);
    const rise = (b.h + o.t * 0.028 * b.w + o.turn * 0.05) % 1, p = coil(rise, b.a + o.t * 0.55 + o.turn, cx, low, top, R * b.r), z = p.z, deep = p.deep;
    let x = p.x, y = p.y, s = b.s * w * deep, alpha = clamp(rise * 8) * clamp((1 - rise) * 8);
    if (!early && inn < 1) { x = mix((0.12 + b.sx * 0.76) * w, x, inn); y = mix((0.1 + b.sy * 0.14) * h, y, inn); s *= 0.3 + inn * 0.7; alpha = mix(1, alpha, inn) * clamp(inn * 6); }
    if (into > 0) { x = mix(x, o.hx + b.hx * o.size, into); y = mix(y, o.hy + b.hy * o.size, into); s = mix(s, w * (0.024 + b.s * 0.42) * (1 + o.out * 5), into); alpha = mix(alpha, 1, into); }
    const c = z > 0.1 && into < 0.4 ? front : back;
    // Лица листья облетают стороной.
    if (c === front) alpha *= clamp((Math.hypot((x - o.face[0]) / 1.35, y - o.face[1]) - w * 0.17) / (w * 0.1));
    c.save(); c.translate(x, y); c.rotate(b.a * 3 + b.f * 0.4); c.scale(1, 0.3 + 0.7 * Math.abs(Math.cos(b.f)));
    c.globalAlpha = alpha * (z > 0.1 ? 1 : 0.92) * (1 - span(o.out, 0.5, 1)); c.drawImage(sheet, b.k * 160, 0, 160, 160, -s, -s, s * 2, s * 2); c.restore();
  }
}
