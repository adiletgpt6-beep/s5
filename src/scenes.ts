import { $, $$, clamp, land, mix, onTick, passed, span, track, view } from "./engine";
import { night, sparks, storm } from "./leaves";
import { wedding } from "./config";
import points from "./road.json";

const ROAD = points as [number, number][], MW = 900, MH = 1200;

/** Долина за страницами: камера идёт вдоль неё, а день становится ночью. */
function world() {
  const cam = $("#world .cam"), dusk = $("#world .dusk"), dark = $("#world .night"), veil = $("#world .veil");
  // [сцена, экран, сдвиг x (−1…1), масштаб, время суток 0…2, вуаль]
  const keys: [string, number, number, number, number, number][] = [
    ["wreath", -0.5, 0.95, 1.3, 0, 0], ["wreath", 1.6, 0.2, 1.05, 0, 0], ["plan", 0.6, -0.9, 1.25, 0, 0.1], ["plan", 2.4, -0.2, 1.5, 0, 0.2],
    ["road", 0.4, 0.4, 1.6, 0, 0.4], ["road", 2.45, 0.2, 1.3, 0, 0.4], ["road", 2.75, 0.5, 1.35, 1, 0], ["road", 3.7, 0.3, 1.05, 1, 0], ["tree", 0.5, 0, 1.1, 1, 0.2], ["tree", 4.3, 0, 1.1, 1.75, 0.2], ["rsvp", -0.5, 0.9, 1.14, 2, 0], ["rsvp", 0.6, 0.7, 1.04, 2, 0],
  ];
  let tilt = 0, tx = 0;
  addEventListener("deviceorientation", (e) => { if (e.gamma !== null) tilt = clamp(e.gamma / 30, -1, 1); });
  onTick((_, dt) => {
    tx += (tilt - tx) * 0.05 * dt;
    let i = -1; keys.forEach((k, j) => { if (passed(k[0]) >= k[1]) i = j; });
    const a = keys[Math.max(0, i)], b = keys[Math.min(keys.length - 1, i + 1)], from = passed(a[0]) - a[1], to = passed(b[0]) - b[1], t = i < 0 || a === b ? 0 : from / Math.max(0.01, from - to);
    const x = mix(a[2], b[2], t) + tx * 0.12, z = mix(a[3], b[3], t), day = mix(a[4], b[4], t);
    const width = view.big * 1.04 * (941 / 1672) * z, room = Math.max(0, (width - view.w) / 2);
    cam.style.transform = `translate3d(${(-clamp(x, -1, 1) * room).toFixed(1)}px,0,0) scale(${z.toFixed(4)})`;
    dusk.style.opacity = String(clamp(day)); dark.style.opacity = String(clamp(day - 1));
    veil.style.opacity = String(mix(a[5], b[5], t));
    night(span(day, 1.35, 1.9));
  });
}

function hero() {
  const words = $("#hero .words"), day = $("#hero .when"), cue = $("#hero .cue");
  track("#hero", (u) => {
    if (view.still) return;
    const go = span(u, 0.12, 0.95);
    // Имена уносит ветром: буквы разлетаются вслед за листьями.
    $$("b", words).forEach((b, i) => {
      const q = clamp(go * 1.7 - (i % 7) * 0.1);
      b.style.transform = q ? `translate(${-q * q * (60 + (i % 5) * 45)}px,${-q * (30 + (i % 3) * 50)}px) rotate(${-q * (40 + (i % 4) * 30)}deg)` : "";
      b.style.opacity = String(1 - q);
    });
    $(".kicker", words).style.opacity = String(1 - go * 2);
    day.style.transform = `translateY(${go * 60}px)`; day.style.opacity = String(1 - go * 1.6);
    cue.style.opacity = String(1 - span(u, 0, 0.12));
  });
}
function letter() {
  const paper = $("#letter .paper");
  track("#letter", (u, end) => {
    if (view.still) return;
    const come = clamp((u + 0.35) / 0.75), go = clamp((u - end + 1.15) / 0.6), q = 1 - land(come);
    paper.style.transform = `perspective(900px) translate3d(0,${q * 110 + go * go * 125}%,0) rotateX(${(1 - come) * -62 + go * 20}deg) rotate(${q * -9 + go * 8}deg)`;
    paper.style.visibility = come && go < 1 ? "visible" : "hidden";
    paper.style.setProperty("--read", String(span(u, 0.15, 0.75)));
  });
}
function meet() {
  const say = $("#meet .say");
  track("#meet", (u, end) => {
    if (view.still) return;
    const come = clamp((u + 0.1) / 0.35), go = span(u, end - 0.95, end - 0.7);
    say.style.transform = `scale(${land(come) * (1 - go * 0.4)}) rotate(${-3 + go * 12}deg)`; say.style.opacity = String(come * (1 - go));
  });
}
function wreath() {
  const hang = $("#wreath .hang"), swing = $("#wreath .swing"), tag = $("#wreath .tag"), ring = $("#wreath .ring");
  let a = 0, v = 0, ta = 0, tv = 0;
  track("#wreath", (u, end) => {
    if (view.still) return;
    const come = clamp((u + 0.45) / 0.85), go = clamp((u - end + 1.15) / 0.7);
    hang.style.transform = `translate3d(0,${((-(1 - land(come)) * 105 - go * go * 115) * view.big / 100).toFixed(1)}px,0)`;
    hang.style.visibility = come && go < 1 ? "visible" : "hidden";
    ring.style.transform = `rotate(${(1 - come) * -50 + u * 5}deg)`;
  });
  onTick((now, dt) => {
    const u = passed("wreath"); if (u < -1 || u > 3 || view.still) return;
    v += (-a * 0.0042 - v * 0.02 + view.speed * 0.0011 + Math.sin(now * 0.0009) * 0.0009) * dt; v = clamp(v, -0.75, 0.75); a = clamp(a + v * dt, -8, 8);
    tv += (-(ta + a * 0.9) * 0.012 - tv * 0.05) * dt; ta += tv * dt;
    swing.style.transform = `rotate(${a.toFixed(3)}deg)`; tag.style.transform = `rotate(${(ta * 0.7).toFixed(3)}deg)`;
  });
  swing.addEventListener("pointerdown", (e) => {
    const r = swing.getBoundingClientRect(); v += e.clientX < r.left + r.width / 2 ? -0.5 : 0.5;
    const left = $("#cat-layer").getBoundingClientRect().left; sparks(e.clientX - left, e.clientY, 14, 3);
  });
  const cells = $$("#wreath [data-n]"), until = +new Date(wedding.date);
  const tick = () => { const s = Math.max(0, Math.floor((until - Date.now()) / 1000)), n = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]; cells.forEach((c, i) => { const x = i ? String(n[i]).padStart(2, "0") : String(n[i]); if (c.textContent !== x) c.textContent = x; }); };
  tick(); setInterval(tick, 1000);
}
function plan() {
  const roll = $("#plan .roll"), sheet = $("#plan .sheet"), inner = $("#plan .inner"), rows = $$("#plan li");
  track("#plan", (u, end) => {
    if (view.still) return;
    const come = clamp((u + 0.4) / 0.7), go = clamp((u - end + 1.1) / 0.7), open = span(u, 0.2, end - 1.65), full = inner.offsetHeight, fit = Math.min(1, (view.h * 0.84 - 60) / (full + 40));
    roll.style.transform = `translate3d(${((1 - land(come)) * 120 - go * go * 130).toFixed(2)}%,0,0) rotate(${((1 - come) * 14 - go * 12).toFixed(2)}deg) scale(${fit})`;
    roll.style.visibility = come && go < 1 ? "visible" : "hidden";
    sheet.style.height = full * open + "px";
    rows.forEach((r) => r.classList.toggle("lit", r.offsetTop + r.offsetHeight * 0.55 < full * open));
  });
}
function road() {
  const map = $("#road .map"), walker = $("#walker"), prints = $("#road .prints"), card = $("#road .place"), head = $("#road .head"), glow = $("#road .arrive");
  // Следы лапок ложатся слева и справа от линии пути.
  const steps: SVGGElement[] = [];
  let d = 0;
  for (let i = 1; i < ROAD.length - 3; i++) {
    const [x0, y0] = ROAD[i - 1], [x, y] = ROAD[i]; d += Math.hypot(x - x0, y - y0); if (d < 38) continue; d = 0;
    const a = Math.atan2(y - y0, x - x0), side = steps.length % 2 ? 13 : -13, g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("transform", `translate(${x - Math.sin(a) * side} ${y + Math.cos(a) * side}) rotate(${(a * 180) / Math.PI + 90}) scale(1.25)`);
    g.innerHTML = '<ellipse cy="3" rx="6" ry="5"/><circle cx="-7" cy="-4" r="2.5"/><circle cx="-2.500" cy="-7" r="2.600"/><circle cx="2.500" cy="-7" r="2.600"/><circle cx="7" cy="-4" r="2.500"/>';
    g.dataset.i = String(i); prints.append(g); steps.push(g);
  }
  let arrived = false;
  track("#road", (u, end) => {
    const p = view.still ? 1 : span((u - 0.55) / 1.85, 0, 1) * 0.35 + clamp((u - 0.55) / 1.85) * 0.65;
    if (!view.still) {
      const come = clamp((u + 0.45) / 0.9), go = clamp((u - end + 1.05) / 0.8), q = 1 - land(come);
      // Карта поднимается с земли, а когда кошка дошла, камера влетает в двери зала — там накрыт стол.
      const fly = clamp((u - 2.45) / 0.6), zoom = 1 + fly * fly * 7;
      map.style.transform = `perspective(1100px) translate3d(0,${(q * 70).toFixed(1)}%,0) rotateX(${(((1 - come) * 74 + 7) * (1 - span(fly, 0, 0.3))).toFixed(2)}deg) rotateZ(${(q * -16).toFixed(2)}deg) scale(${((1 - q * 0.3) * zoom).toFixed(3)})`;
      map.style.transformOrigin = `47.5% ${88.5 + 1.5 * (1 - fly)}%`; map.style.opacity = String(1 - span(fly, 0.55, 1));
      map.style.visibility = come && fly < 1 ? "visible" : "hidden";
      head.style.opacity = String(span(u, -0.25, 0.15) * (1 - span(u, 2.4, 2.65)));
      const c = clamp((u - 3.0) / 0.35);
      card.style.transform = `translate3d(0,${((1 - land(c)) * 140 - go * go * 60).toFixed(1)}%,0) rotate(${(1 - c) * 8 - 1}deg)`; card.style.visibility = c ? "visible" : "hidden"; card.style.opacity = String(1 - go);
    }
    const last = ROAD.length - 1, f = p * last, i = Math.floor(f), t = f - i, [x, y] = ROAD[Math.min(i, last)], [nx, ny] = ROAD[Math.min(i + 1, last)];
    walker.style.left = (mix(x, nx, t) / MW) * 100 + "%"; walker.style.top = (mix(y, ny, t) / MH) * 100 + "%";
    steps.forEach((s) => { s.style.opacity = +s.dataset.i! < i - 1 ? "1" : "0"; });
    glow.style.opacity = String(span(p, 0.93, 1));
    if (p > 0.985 && !arrived && !view.still) { arrived = true; const r = glow.getBoundingClientRect(), l = $("#cat-layer").getBoundingClientRect().left; sparks(r.left - l + r.width / 2, r.top + r.height / 2, 46, 5); }
    if (p < 0.7) arrived = false;
  });
}
function finale() {
  const box = $("#finale .bye"); let blown = false;
  track("#finale", (u) => {
    const q = view.still ? 1 : span(u, -0.3, 0.35);
    box.style.opacity = String(q); box.style.transform = `translateY(${(1 - q) * 40}px)`;
    if (u > -0.55 && !blown) { blown = true; storm(false, 0.3); }
    if (u < -1.2) blown = false;
  });
}
export function mount() { track("#rsvp", () => {}); hero(); letter(); meet(); wreath(); plan(); road(); finale(); world(); }
