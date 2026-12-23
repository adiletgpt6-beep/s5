import { $, clamp, lengthOf, mix, onTick, passed, span, view } from "./engine";
import { storm } from "./leaves";
import { holds, take } from "./depth";
import type { Level } from "./quality";

// Осенний ролик: четыре плана. Прокрутка ведёт кадр, склейки прячутся за перетеканием и вихрем листьев.
const SHOTS = [[0, 3.32], [3.42, 5.9], [6.0, 7.73], [8.0, 10]] as const;
export const FILM = { w: 720, h: 1280 };
let box: HTMLElement, video: HTMLVideoElement, snap: HTMLCanvasElement, stills: HTMLImageElement[];
let shot = 0, ready = false, idle = 0, stage: "wait" | "walk" | "last" | "done" = "wait", held = false, entered = 0, target = 0, asked = -1;

export function mount() {
  box = $("#film"); video = $<HTMLVideoElement>("#film video"); snap = $<HTMLCanvasElement>("#film > canvas");
  stills = [...box.querySelectorAll<HTMLImageElement>(":scope > img")];
  video.addEventListener("seeked", () => { video.style.opacity = "1"; snap.classList.remove("on"); });
  video.addEventListener("error", () => { ready = false; video.style.opacity = "0"; });
  onTick((_, dt) => { if (entered && !document.hidden) { walk(dt); render(); } });
}
/** Ролик целиком скачивается заранее: так перемотка не ждёт сеть. До этого видны кадры-заставки. */
export async function load(level: Level) {
  // Медленный телефон может декодировать долго, поэтому готовность ждём без срока.
  video.addEventListener("loadeddata", () => {
    // Safari рисует кадры перемотки только после первого воспроизведения.
    void video.play().then(() => video.pause()).catch(() => {}).finally(() => { ready = true; asked = -1; });
  }, { once: true });
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch(`/media/film-${level}.mp4`);
      if (!r.ok) throw new Error(String(r.status));
      video.src = URL.createObjectURL(await r.blob()); video.load();
      return;
    } catch { await new Promise((ok) => setTimeout(ok, 1500)); }
  }
}
/** Номер кадра кошки, на котором ролик передаёт её странице. */
export const catFrame = () => (shot === 2 ? clamp(Math.floor(target * 24 + 0.01) - 162, 0, 23) : -1);
export const enter = () => { entered = 1; };

/** Пара сама идёт к зрителю в обычном темпе; дошла или гость начал листать — её принимает объёмная сцена. */
function walk(dt: number) {
  if (stage === "done") return;
  const far = passed("hero") > 0.02;
  if (stage === "wait") {
    idle += dt;
    if (ready && !far) { stage = "walk"; video.currentTime = 0; video.play().catch(() => { stage = "done"; take(); }); }
    else if (far || idle > 360) stage = "last";
  } else if (stage === "walk" && (far || video.ended || video.currentTime >= 3.22)) { video.pause(); stage = "last"; }
  // Слои могли ещё не загрузиться: ждём их, а пока ролик, как раньше, ведёт прокрутка.
  if (stage === "last") { take(); if (holds(0)) stage = "done"; }
}
function where(): { shot: number; t: number; show: number } {
  const hero = passed("hero"), letter = passed("letter"), meet = passed("meet"), fin = passed("finale");
  const mEnd = lengthOf("meet");
  if (fin > -1.02) return { shot: 3, t: clamp((fin + 0.9) / (Math.min(1.7, lengthOf("finale")) - 0.1)), show: span(fin, -1, -0.45) };
  if (meet > -0.42) return { shot: 2, t: clamp((meet + 0.42) / (mEnd - 0.35)), show: 1 - span(meet, mEnd - 0.75, mEnd - 0.4) };
  if (letter > -0.42) return { shot: 1, t: clamp((letter + 0.42) / lengthOf("letter")), show: 1 };
  return { shot: 0, t: clamp(hero / (lengthOf("hero") - 0.5)), show: 1 };
}
function render() {
  const p = where();
  box.style.opacity = String(p.show); box.style.visibility = p.show ? "visible" : "hidden";
  if (!p.show) return;
  const [a, b] = SHOTS[p.shot];
  target = mix(p.shot === 0 && stage !== "wait" ? 2.6 : a, b, p.t);
  const layers = holds(p.shot); held ||= layers;
  // Под слоями ролик заранее встаёт на следующий план, чтобы смена прошла без ожидания.
  if (layers) target = p.shot === 1 && p.t > 0.45 ? SHOTS[2][0] : SHOTS[1][1];
  if (p.shot !== shot) {
    if (ready && video.readyState > 1 && !held) {
      snap.width = 360; snap.height = 640; snap.getContext("2d")!.drawImage(video, 0, 0, 360, 640);
      snap.classList.add("on");
      setTimeout(() => snap.classList.remove("on"), 700);
    }
    if (Math.abs(p.shot - shot) === 1 && Math.abs(view.speed) < view.h) storm(false, 0.18);
    shot = p.shot; held = layers;
    stills.forEach((s, i) => s.classList.toggle("on", i === shot));
  }
  if (ready && stage !== "walk" && !video.seeking && Math.abs(target - asked) > 0.02) { asked = target; video.currentTime = target; }
}
/** Где на экране оказывается точка кадра: ролик заполняет экран с обрезкой по краям. */
export function onScreen(x: number, y: number) {
  const k = Math.max(view.w / FILM.w, view.big / FILM.h);
  return { x: (view.w - FILM.w * k) / 2 + x * k, y: (view.big - FILM.h * k) / 2 + y * k, k };
}
