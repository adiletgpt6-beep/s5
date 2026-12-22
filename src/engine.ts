import { calm } from "./quality";
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const span = (v: number, a: number, b: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Мягкое появление с лёгким перелётом за цель. */
export const land = (t: number) => { const u = 1 - clamp(t); return 1 - u * u * u + 0.45 * u * u * (1 - u); };
export const $ = <T extends HTMLElement = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector(s) as T;
export const $$ = <T extends HTMLElement = HTMLElement>(s: string, root: ParentNode = document) => [...root.querySelectorAll(s)] as T[];
export function rng(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }

type Track = { el: HTMLElement; top: number; size: number; near: boolean; update: (u: number, end: number) => void };
/** Сцены закреплены через sticky; положение предметов ведёт сглаженная прокрутка. */
export const view = { w: 390, h: 800, big: 844, y: 0, speed: 0, rem: 3.9, still: calm() };
const tracks: Track[] = [];
const ticks: ((now: number, dt: number) => void)[] = [];
const measures: (() => void)[] = [];
let dirty = true, running = false, last = 0, raf = 0;

export function track(selector: string, update: Track["update"]) {
  tracks.push({ el: $(selector), top: 0, size: 1, near: false, update });
}
export const onTick = (f: (now: number, dt: number) => void) => void ticks.push(f);
export const onMeasure = (f: () => void) => void measures.push(f);
/** Сколько экранов пройдено от начала сцены. */
export const passed = (name: string) => { const t = tracks.find((x) => x.el.id === name)!; return (view.y - t.top) / view.h; };
export const lengthOf = (name: string) => { const t = tracks.find((x) => x.el.id === name)!; return t.size / view.h; };

export function measure() {
  const probe = $("#probe");
  view.h = probe.clientHeight || innerHeight;
  view.big = Math.max($("#probe-big").clientHeight, view.h);
  view.w = Math.min(innerWidth, 480);
  view.rem = view.w / 100;
  for (const t of tracks) { t.top = t.el.getBoundingClientRect().top + scrollY; t.size = t.el.offsetHeight; }
  measures.forEach((f) => f());
  dirty = true;
}
function frame(now: number) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(50, now - last) / 16.67; last = now;
  const gap = scrollY - view.y, before = view.y;
  view.y = Math.abs(gap) < 0.3 || Math.abs(gap) > view.h * 2.5 || view.still ? scrollY : view.y + gap * (1 - Math.exp(-0.2 * dt));
  view.speed = view.y - before;
  if (view.speed || dirty) {
    for (const t of tracks) {
      const u = (view.y - t.top) / view.h, end = t.size / view.h, near = u > -1.3 && u < end + 0.3;
      // Последнее обновление за краем оставляет сцену в крайнем положении.
      if (near || t.near || dirty) t.update(view.still ? 0 : u, end);
      t.near = near;
    }
    dirty = false;
  }
  for (const f of ticks) f(now, dt);
}
export function start() {
  if (running) return;
  running = true; measure(); view.y = scrollY; last = performance.now(); raf = requestAnimationFrame(frame);
  addEventListener("resize", measure);
  new ResizeObserver(() => measure()).observe($("main"));
  document.addEventListener("visibilitychange", () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  });
}
export const refresh = () => { dirty = true; };
