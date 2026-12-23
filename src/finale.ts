import { $, clamp, onTick, passed, span, view } from "./engine";
import { firework, sparks, storm } from "./leaves";
import { ring } from "./music";
import { t } from "./i18n";
import { latin, wedding, type Lang } from "./config";
import { local } from "./i18n";
import type { Globe, Words } from "./globe";
import type { Level } from "./quality";

// Финал: последний кадр ролика отъезжает назад, и вся осень оказывается в стеклянном шаре.
let globe: Globe | null = null, asked = false, lang: Lang = "ky", guest: (l: Lang) => string = () => "", busy = false;
const names = () => (latin(lang) ? wedding.latin : wedding.names).join(" & ");
const short = () => { const d = local(); return `${String(d.getUTCDate()).padStart(2, "0")} · ${String(d.getUTCMonth() + 1).padStart(2, "0")} · ${d.getUTCFullYear()}`; };
const words = (): Words => ({ names: names(), date: short(), guest: guest(lang).replace(/[!！]+$/, ""), wait: t(lang, "waiting") });
export function speak(l: Lang) { lang = l; globe?.say(words()); }

async function load(level: Level) {
  asked = true; const canvas = $<HTMLCanvasElement>("#ball canvas");
  try {
    const { create } = await import("./globe"); await document.fonts.ready;
    const g = await create(canvas, level); g.resize(view.w, view.big); g.say(words()); globe = g; document.documentElement.classList.add("ball");
  } catch (e) { console.warn(e); } // нет WebGL — остаётся прежний финал с фильмом
}
export function mount(level: Level, who: (l: Lang) => string) {
  guest = who; if (view.still) return;
  const box = $("#ball"), panel = $("#ball .panel"), bye = $("#finale .bye"), canvas = $("#ball canvas"); let out = 0, seen = false, blown = false, calm = 0, wide = 0, tall = 0;
  onTick((_, dt) => {
    // Шар готовится заранее, пока гость читает и не листает, чтобы не притормозить анимацию.
    if (!asked && passed("plan") > 0) { calm = view.speed ? 0 : calm + dt; if (calm > 36 || passed("tree") > 2.4) void load(level); }
    if (!globe) return;
    if (globe.lost()) { globe = null; document.documentElement.classList.remove("ball"); box.style.visibility = "hidden"; return; }
    const u = passed("finale"), show = span(u, 0.34, 0.6), here = show > 0; if (wide !== view.w || tall !== view.big) { wide = view.w; tall = view.big; globe.resize(wide, tall); globe.room(tall - view.h + panel.offsetHeight + 8); }
    box.style.visibility = here ? "visible" : "hidden"; box.style.opacity = String(show); bye.style.opacity = String(span(u, -0.3, 0.1) * (1 - span(u, 0.3, 0.45)));
    if (!here) { out = 0; seen = false; blown = false; panel.classList.remove("on"); return; }
    if (!blown) { blown = true; storm(false, 0.22); }
    // Отъезд идёт за пальцем, но мягко: резкий свайп не обрывает его.
    const want = clamp((u - 0.55) / 0.85); out += (want - out) * (1 - Math.exp(-0.055 * dt)); globe.tick(out, dt);
    if (out > 0.9 && !seen) { seen = true; globe.stir(1); panel.classList.add("on"); ring(); for (const x of [0.2, 0.8]) firework(view.w * x, view.h * 0.2); }
    if (out < 0.6 && seen) { seen = false; panel.classList.remove("on"); }
  });
  const shake = (x: number, y: number) => { if (!globe || out < 0.6) return; globe.shake(1.2); ring(); navigator.vibrate?.(22); sparks(x, y, 26, 6); $("#ball .hint").classList.add("gone"); };
  let from = 0, lastX = 0, moved = false, swing = 0;
  canvas.addEventListener("pointerdown", (e) => { from = e.timeStamp; lastX = e.clientX; moved = false; swing = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => { if (!from) return; const d = e.clientX - lastX; if (!moved && Math.abs(d) < 5) return; moved = true; lastX = e.clientX; swing += Math.abs(d); globe?.drag(d); globe?.stir(Math.min(0.12, Math.abs(d) * 0.004)); });
  canvas.addEventListener("pointerup", (e) => { if (from && !moved && e.timeStamp - from < 500) shake(e.clientX - canvas.getBoundingClientRect().left, e.clientY); else if (swing > view.w * 0.9) shake(view.w / 2, view.h * 0.55); from = 0; });
  canvas.addEventListener("pointercancel", () => { from = 0; });
  addEventListener("deviceorientation", (e) => { if (e.gamma !== null) globe?.lean(clamp(e.gamma / 35, -1, 1)); });
  // Телефон можно по-настоящему встряхнуть.
  let shook = 0; addEventListener("devicemotion", (e) => { const a = e.acceleration; if (!a || !seen) return; if (Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0) > 14 && e.timeStamp - shook > 1100) { shook = e.timeStamp; shake(view.w / 2, view.h * 0.55); } });
  $("#keep").addEventListener("click", () => void card());
  $("#card .close").addEventListener("click", close); $("#card").addEventListener("click", (e) => { if (e.target === e.currentTarget) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
}

/** Открытка 1080×1920 для историй: шар, имена, дата, место и обращение к гостю. */
let file: File | null = null, link = "";
function close() { const c = $("#card"); if (c.hidden) return; c.hidden = true; if (link) URL.revokeObjectURL(link); link = ""; $("#keep").focus({ preventScroll: true }); }
async function card() {
  if (!globe || busy) return; busy = true;
  try {
    const W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!;
    const back = g.createRadialGradient(W / 2, H * 0.56, 60, W / 2, H * 0.52, H * 0.62); back.addColorStop(0, "#8a3216"); back.addColorStop(0.45, "#4a1410"); back.addColorStop(1, "#180506"); g.fillStyle = back; g.fillRect(0, 0, W, H);
    g.drawImage(globe.shot(W, H), 0, 0);
    const put = (s: string, y: number, font: string, size: number, color: string) => { do { g.font = `${size}px ${font}`; size -= 3; } while (g.measureText(s).width > W - 150 && size > 26); g.fillStyle = color; g.fillText(s, W / 2, y); };
    g.textAlign = "center"; g.shadowColor = "#1a0404"; g.shadowBlur = 24; const script = '"Marck Script"', head = '"Yeseva One"', d = local(), who = words().guest;
    put(t(lang, "title"), 190, head, 46, "#ffd99a"); put(names(), 370, script, 176, "#fff3dc"); put(short(), 480, head, 74, "#ffd99a");
    if (who) put(who, 1650, script, 92, "#fff3dc");
    put(t(lang, "waiting"), who ? 1735 : 1690, script, who ? 64 : 92, "#ffd99a"); put(`«${latin(lang) ? wedding.venueLatin : wedding.venue}» · ${wedding.schedule[0]}`, 1815, head, 44, "#fff3dc"); void d;
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.92)); if (!blob) return;
    file = new File([blob], "invitation.jpg", { type: "image/jpeg" }); link = URL.createObjectURL(blob);
    const share = !!navigator.canShare?.({ files: [file] }), b = $("#card .share"), a = $<HTMLAnchorElement>("#card .save");
    $<HTMLImageElement>("#card img").src = link; a.href = link; a.download = "invitation.jpg"; b.hidden = !share; b.onclick = () => { if (file) navigator.share({ files: [file] }).catch(() => {}); };
    $("#card").hidden = false; $("#card .close").focus({ preventScroll: true }); ring();
  } finally { busy = false; }
}
