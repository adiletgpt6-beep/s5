import { $, clamp, onTick, passed, view } from "./engine";
import { gust } from "./leaves";
import type { Level } from "./quality";

// Отсчёт спрятан под листьями: гость смахивает их пальцем, а если не трогает — их сдувает ветер.
type Leaf = { x: number; y: number; vx: number; vy: number; a: number; va: number; s: number; k: number; o: number; free: boolean };
export function mount(level: Level) {
  if (view.still) return;
  const box = $("#wreath .round"), canvas = $<HTMLCanvasElement>("#wreath .heap"), hint = $("#wreath .wipe"), ctx = canvas.getContext("2d")!, sheet = new Image(); sheet.src = "/media/leaves.webp";
  let heap: Leaf[] = [], S = 0, waited = 0, wind = 0, clean = false;
  const fill = () => {
    S = box.clientWidth; if (!S) return; const d = Math.min(devicePixelRatio || 1, level === "light" ? 1 : 2); canvas.width = canvas.height = Math.round(S * 1.5 * d); ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = level === "light" ? 60 : 100; waited = wind = 0; clean = false; hint.classList.remove("gone"); canvas.style.visibility = "visible";
    heap = Array.from({ length: n }, (_, i) => { const r = Math.sqrt((i + 0.5) / n) * S * 0.36, a = i * 2.4; return { x: S * 0.75 + Math.cos(a) * r, y: S * 0.75 + Math.sin(a) * r, vx: 0, vy: 0, a: a * 3, va: 0, s: S * (0.085 + ((i * 7) % 5) * 0.009), k: i % 6, o: 1, free: false }; });
  };
  const push = (x: number, y: number, dx: number, dy: number, reach: number) => {
    for (const l of heap) { const ex = l.x - x, ey = l.y - y, d = Math.hypot(ex, ey); if (d > reach) continue; const f = 1 - d / reach; l.free = true; l.vx += dx * 0.3 * f + (ex / (d + 1)) * f * 5; l.vy += dy * 0.3 * f + (ey / (d + 1)) * f * 5 - f * 2; l.va += (Math.random() - 0.5) * 0.3; }
  };
  let px = 0, py = 0;
  const at = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * S * 1.5, ((e.clientY - r.top) / r.height) * S * 1.5]; };
  box.addEventListener("pointerdown", (e) => { [px, py] = at(e); push(px, py, 0, 0, S * 0.22); hint.classList.add("gone"); waited = Math.min(waited, 60); });
  box.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" && !e.buttons) return; const [x, y] = at(e); push(x, y, x - px, y - py, S * 0.17); px = x; py = y; waited = Math.min(waited, 60); });
  onTick((_, dt) => {
    const u = passed("wreath"); if (u < -1.1 || u > 3) { if (heap.length || clean) { heap = []; clean = false; canvas.style.visibility = "hidden"; } return; }
    if (!heap.length && !clean) { if (u < 0.6 && sheet.complete) fill(); else clean = true; }
    if (clean) return;
    if (u > 0.25) waited += dt; if (u > 1 || waited > 200) wind += dt;
    if (wind) { hint.classList.add("gone"); for (const l of heap) if (!l.free && l.x < S * 0.3 + wind * S * 0.02) { l.free = true; l.vx = 3 + Math.random() * 6; l.vy = -3 - Math.random() * 4; l.va = (Math.random() - 0.5) * 0.25; } }
    ctx.clearRect(0, 0, S * 1.5, S * 1.5); let left = 0;
    for (const l of heap) {
      if (l.o <= 0) continue;
      if (l.free) { l.vy += 0.13 * dt; l.vx *= 0.985 ** dt; l.x += l.vx * dt; l.y += l.vy * dt; l.a += l.va * dt; const far = Math.hypot(l.x - S * 0.75, l.y - S * 0.75); l.o -= (far > S * 0.3 ? 0.03 : 0.006) * dt; if (l.o <= 0) { if (Math.random() < 0.15) { const r = canvas.getBoundingClientRect(); gust(((l.x / S) / 1.5) * r.width + r.left - $("#cat-layer").getBoundingClientRect().left, ((l.y / S) / 1.5) * r.height + r.top, 1); } continue; } }
      left++; ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.a); ctx.globalAlpha = clamp(l.o); ctx.drawImage(sheet, l.k * 160, 0, 160, 160, -l.s, -l.s, l.s * 2, l.s * 2); ctx.restore();
    }
    // Почти всё убрано — остаток уносит сам.
    if (left && left < heap.length * 0.45) wind += dt;
    if (!left) { heap = []; clean = true; canvas.style.visibility = "hidden"; }
  });
}
