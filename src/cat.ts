import { $, clamp, lengthOf, mix, onTick, passed, span, view } from "./engine";
import { catFrame, onScreen } from "./film";
import { sparks } from "./leaves";
import { roadAt } from "./scenes";

// Кошка из ролика: 24 кадра шага и отдельный хвост, поэтому она живая и когда стоит.
const N = 24, W = 290, H = 345, PAD = 96, STAND = 8;
const SHIFT = [[2,3],[1,3],[1,4],[2,8],[2,11],[4,13],[6,15],[8,15],[11,13],[17,10],[21,6],[22,3],[22,4],[21,5],[20,7],[20,10],[18,12],[17,15],[14,17],[11,17],[9,16],[8,12],[6,9],[5,6]];
const atlas = new Image(), tail = new Image();
let el: HTMLElement, ctx: CanvasRenderingContext2D, x = -200, y = 0, s = 100, face = 1, turn = 1, step = STAND, gait = 0, hop = -1e5, pose = 0, fresh = true;

/** [сцена, пройдено экранов, x, y низа лап (доли экрана), рост в % ширины] */
type Stop = [string, number, number, number, number];
const route: Stop[] = [
  ["plan", 0.1, 0.3, 0.97, 38], ["plan", 0.8, 0.78, 0.985, 28], ["plan", 1.6, 0.84, 0.985, 28],
  ["wreath", 0.4, 0.8, 0.98, 32], ["wreath", 1.4, 0.2, 0.98, 32], ["wreath", 2.05, 0.3, 0.98, 30],
  ["road", 0.15, 0.5, 0.9, 30], ["road", 4.5, 0.5, 0.94, 30],
  ["tree", 0.1, 0.22, 0.672, 25], ["tree", 1.1, 0.24, 0.668, 22], ["tree", 2.2, 0.76, 0.672, 22], ["tree", 2.6, 0.76, 0.672, 23],
];
export function mount() {
  el = $("#cat"); ctx = $<HTMLCanvasElement>("#cat canvas").getContext("2d")!;
  atlas.src = "/media/cat.webp"; tail.src = "/media/tail.webp";
  $("#cat button").addEventListener("click", () => { hop = performance.now(); const r = el.getBoundingClientRect(); sparks(x, r.top + r.height * 0.3, 16, 3); hearts(); });
  onTick(tick);
}
function hearts() {
  for (let i = 0; i < 6; i++) {
    const h = document.createElement("i"); h.className = "heart"; h.textContent = "♥"; $("#fx").append(h);
    h.style.left = x + "px"; h.style.top = y - s * 1.1 + "px";
    const dx = (Math.random() - 0.5) * 120;
    h.animate([{ transform: "scale(0)", opacity: 1 }, { transform: `translate(${dx * 0.6}px,-60px) scale(1.1)`, opacity: 1, offset: 0.4 }, { transform: `translate(${dx}px,-150px) scale(.7) rotate(${dx / 4}deg)`, opacity: 0 }], { duration: 1300 + i * 130, easing: "ease-out" }).onfinish = () => h.remove();
  }
}
/** Прыжок от радости — после ответа гостя. */
export const cheer = () => { hop = performance.now(); hearts(); };

let ground = false;
/** Пока письмо запечатывают, кошка спрыгивает и смотрит снизу. */
export const sit = (v: boolean) => { ground = v; };
function goal() {
  const vw = view.w, vh = view.h, meet = passed("meet"), mEnd = lengthOf("meet");
  // Последний кадр ролика: спрайт стоит ровно там, где кошка в видео.
  const f = onScreen(70 + 290, 340 + 640), film = { x: f.x, y: f.y, s: 690 * f.k, on: span(meet, mEnd - 0.8, mEnd - 0.68) };
  let i = -1;
  route.forEach(([n, at], j) => { if (passed(n) >= at) i = j; });
  const at = (q: Stop) => ({ x: q[2] * vw, y: q[3] * vh, s: q[4] * view.rem });
  let g;
  if (i < 0) { const u = span(passed("plan"), -0.62, 0.1), b = at(route[0]); g = { x: mix(film.x, b.x, u), y: mix(film.y, b.y, u), s: mix(film.s, b.s, u) }; }
  else if (i === route.length - 1) g = at(route[i]);
  else { const a = route[i], b = route[i + 1], gap = a[0] === b[0] ? b[1] - a[1] : (passed(a[0]) - a[1]) - (passed(b[0]) - b[1]), u = span((passed(a[0]) - a[1]) / gap, 0, 1), A = at(a), B = at(b); g = { x: mix(A.x, B.x, u), y: mix(A.y, B.y, u), s: mix(A.s, B.s, u) }; }
  let show = film.on;
  // На карте кошка идёт по нарисованной тропинке, у анкеты — по краю письма.
  const r = roadAt(), on = span(r, 0.45, 0.85) * (1 - span(r, 3.1, 3.3));
  if (on) { const m = $("#walker").getBoundingClientRect(), left = $("#cat-layer").getBoundingClientRect().left; g = { x: mix(g.x, m.left - left, on), y: mix(g.y, m.top, on), s: mix(g.s, m.width || view.rem * 15, on) }; }
  // Дошла до зала — вошла внутрь и выглянула уже с карточки адреса.
  if (r > 2.3 && r < 5.2) {
    show *= 1 - span(r, 2.68, 2.82) * (1 - span(r, 4.1, 4.25));
    const c = span(r, 3.3, 3.6) * (1 - span(r, 4.6, 5.1));
    if (c) { const m = $("#road .place").getBoundingClientRect(), left = $("#cat-layer").getBoundingClientRect().left; g = { x: mix(g.x, m.left - left + m.width * 0.86, c), y: mix(g.y, m.top + 3, c), s: mix(g.s, view.rem * 21, c) }; }
  }
  const night = $("#perch").getBoundingClientRect(), q = span(night.top, vh * 1.35, vh * 0.8);
  if (q) { const left = $("#cat-layer").getBoundingClientRect().left; g = { x: mix(g.x, night.left - left, q), y: mix(g.y, night.top, q), s: mix(g.s, view.rem * 25, q) }; }
  show *= 1 - span(passed("finale"), -0.95, -0.6);
  if (ground) return { x: vw * 0.76, y: vh * 0.95, s: view.rem * 34, show: 1, tight: false };
  return { ...g, show, tight: on > 0.5 || q > 0.6 || (i < 0 && passed("plan") < -0.5) };
}
function tick(now: number, dt: number) {
  if (!atlas.complete || !atlas.naturalWidth) return;
  const g = goal(), shown = g.show > 0.01 && !(view.still && passed("plan") < -0.3);
  el.style.visibility = shown ? "visible" : "hidden"; el.style.opacity = String(g.show);
  if (!shown) { fresh = true; pose = passed("plan") < -0.45 ? 1 : 0; return; }
  const k = fresh || view.still ? 1 : 1 - Math.exp(-(g.tight ? 0.55 : 0.13) * dt), dx = (g.x - x) * k, dy = (g.y - y) * k;
  fresh = false; x += dx; y += dy; s += (g.s - s) * k;
  if (Math.abs(dx) > 0.35) face = Math.sign(dx);
  turn += (face - turn) * Math.min(1, 0.2 * dt);
  // Шаг складывается из собственного пути и прокрутки страницы.
  const move = Math.abs(dx) + Math.abs(view.speed) * 0.55 + Math.abs(dy) * 0.3;
  gait += ((move > 0.35 ? 1 : 0) - gait) * 0.12 * dt;
  if (move > 0.35) step += Math.min(1.5 * dt, move * 0.16);
  else { const d = (STAND - (step % N) + N) % N; if (d > 0.6 && d < N - 0.6) step += (d < N / 2 ? 1 : -1) * 0.45 * dt; }
  const linked = passed("plan") < -0.45 ? catFrame() : -1;
  if (linked >= 0) step = linked;
  step = (step + N) % N;
  const i = Math.floor(step) % N, j = clamp((now - hop) / 620), up = j < 1 ? Math.sin(j * Math.PI) : 0;
  const c = ctx.canvas;
  ctx.clearRect(0, 0, c.width, c.height);
  // Хвост раскачивается вокруг основания; от радости — быстрее.
  const joy = now - hop < 2600 ? 1 : 0, sway = Math.sin(now * (joy ? 0.014 : 0.0027)) * (joy ? 0.24 : 0.13) + Math.sin(now * 0.0011) * 0.05;
  ctx.save(); ctx.translate(SHIFT[i][0] + 18 + 58, PAD + SHIFT[i][1] + 60); pose += ((linked >= 0 ? 1 : 0) - pose) * (fresh || pose > 0.99 && linked >= 0 ? 1 : 0.06 * dt);
  // В момент выхода из ролика хвост отклонён так же, как в последнем кадре.
  ctx.rotate(sway * (1 - pose) - 0.24 * pose); ctx.drawImage(tail, -58, -149); ctx.restore();
  ctx.drawImage(atlas, (i % 6) * W, Math.floor(i / 6) * H, W, H, 0, PAD, W, H);
  const breathe = 1 + Math.sin(now * 0.0021) * 0.006 * (1 - gait), z = s / H;
  el.style.transform = `translate(${x}px,${y - up * s * 0.35}px) scale(${z * (Math.abs(turn) < 0.12 ? 0.12 * (turn < 0 ? -1 : 1) : turn)},${z * breathe}) translate(-50%,-94%)`;
  const sh = $("#cat-shadow"); sh.style.visibility = shown ? "visible" : "hidden"; sh.style.opacity = String(g.show * (0.55 - up * 0.3));
  sh.style.transform = `translate(${x}px,${y - s * 0.03}px) translate(-50%,-50%) scale(${(s / 100) * (1 - up * 0.25)})`;
}
