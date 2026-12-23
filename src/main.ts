import "@fontsource/marck-script/400.css";
import "@fontsource/yeseva-one/400.css";
import "@fontsource/alegreya/400.css";
import "@fontsource/alegreya/500.css";
import "./styles.css";
import { LANGS, LANG_NAMES, QUALITY_CHECK, isLang, latin, wedding, type Lang } from "./config";
import { dayMonth, deadline, local, t, tale, weekday, type Key } from "./i18n";
import { $, $$, measure, start, view } from "./engine";
import { calm, device, isLevel, pick, type Level } from "./quality";
import { greeting, readGuest } from "./guest";
import * as admin from "./admin";
import * as cat from "./cat";
import * as finale from "./finale";
import * as heap from "./cover-leaves";
import * as shop from "./order";
import * as film from "./film";
import * as depth from "./depth";
import * as leaves from "./leaves";
import * as music from "./music";
import * as rsvp from "./rsvp";
import * as scenes from "./scenes";
import * as tree from "./tree";

const params = new URLSearchParams(location.search), manual = QUALITY_CHECK || params.get("mode") === "manual", guest = readGuest(params);
const store = (k: string, v?: string) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* приватный режим */ } return null; };
let lang: Lang = "ky", chosen = false, custom: Record<string, unknown> = {}, order: Lang[] = [...LANGS], level: Level = "medium", forced: Level | null = null, stage: "cover" | "opening" | "open" = "cover";

{
  const q = params.get("lang"), saved = store("s5-lang");
  if (isLang(q)) { lang = q; chosen = true; } else if (isLang(saved)) { lang = saved; chosen = true; }
  const ql = params.get("quality"); if (isLevel(ql)) forced = ql;
}
const icons = [
  '<path d="M23 44l7 9h4l7-9M32 43V27M32 36l-7-7M32 36l7-7"/><circle cx="32" cy="23" r="4.5"/><circle cx="23" cy="27" r="4"/><circle cx="41" cy="27" r="4"/>',
  '<circle cx="27" cy="38" r="8.500"/><circle cx="37" cy="38" r="8.500"/><path d="M24 27l3-4 3 4-3 3z"/>',
  '<path d="M20 38h24q-1 10-9 10h-6q-8 0-9-10zM18 38h28M27 33q-3-3 0-6t0-5M33 33q-3-3 0-6t0-5M39 33q-3-3 0-6t0-5"/>',
  '<path d="M27 44V26l13-3v18"/><circle cx="23.500" cy="44" r="3.500"/><circle cx="36.500" cy="41" r="3.500"/><path d="M27 31l13-3"/>',
  '<path d="M20 48h24V38H20zM24 38h16v-8H24zM32 30v-4M20 43q3 3 6 0t6 0 6 0 6 0M32 24q-2-2 0-4 2 2 0 4z"/>',
];
/** Бумажный фонарик, который зажигается, когда свиток доходит до строки. */
const lantern = (i: number) => `<svg viewBox="0 0 64 72" aria-hidden="true"><defs><radialGradient id="g${i}"><stop stop-color="#ffe9a0"/><stop offset=".55" stop-color="#ffb04a" stop-opacity=".55"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient><radialGradient id="p${i}" cy=".55"><stop stop-color="#fff6c4"/><stop offset=".6" stop-color="#ffcf6b"/><stop offset="1" stop-color="#ee7a2e" stop-opacity=".4"/></radialGradient></defs><circle class="glow" cx="32" cy="36" r="48" fill="url(#g${i})"/><rect class="body" x="9" y="12" width="46" height="48" rx="19"/><rect class="glow" x="9" y="12" width="46" height="48" rx="19" fill="url(#p${i})"/><path d="M22 9h20v5H22zM22 58h20v5H22zM32 0v9M32 63v8" fill="#6d1717" stroke="#6d1717" stroke-width="1.500"/><g fill="none" stroke="#6d1717" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 0)">${icons[i]}</g></svg>`;
$("#plan ol").innerHTML = wedding.schedule.map((time, i) => `<li>${lantern(i % icons.length)}<div><time>${time}</time><span></span></div></li>`).join("");
$<HTMLAnchorElement>("#map-link").href = wedding.map;
const letters = (s: string) => { const f = document.createDocumentFragment(); [...s].forEach((c, i) => { const b = document.createElement("b"); b.textContent = c; b.style.setProperty("--i", String(i)); f.append(b); }); return f; };

function speak() {
  const names = latin(lang) ? wedding.latin : wedding.names, venue = latin(lang) ? wedding.venueLatin : wedding.venue, d = local();
  document.documentElement.lang = lang; document.title = `${names.join(" & ")} · ${t(lang, "title")}`;
  $$("[data-t]").forEach((e) => { e.textContent = t(lang, e.dataset.t as Key); });
  { // Слова кошки появляются по буквам, но переносятся целыми словами.
    const say = $("#meet .say"); let i = 0;
    say.replaceChildren(...t(lang, "guide").split(" ").flatMap((w, n) => { const s = document.createElement("s"); for (const c of w) { const b = document.createElement("b"); b.textContent = c; b.style.setProperty("--i", String(i++)); s.append(b); } return n ? [" ", s] : [s]; }));
  }
  $$("[data-aria]").forEach((e) => e.setAttribute("aria-label", t(lang, e.dataset.aria as Key)));
  $$("[data-names]").forEach((e) => { e.textContent = names.join(" & "); });
  $$("[data-name]").forEach((e) => { const n = names[+e.dataset.name!]; e.replaceChildren(letters(n)); e.setAttribute("aria-label", n); });
  $$("[data-greet]").forEach((e) => { e.textContent = greeting(guest, lang); });
  $$("[data-venue]").forEach((e) => { e.textContent = `«${venue}»`; });
  $$("[data-date]").forEach((e) => { e.textContent = `${dayMonth(lang)} ${d.getUTCFullYear()}`; });
  $$("[data-weekday]").forEach((e) => { e.textContent = `${weekday(lang)}, ${wedding.schedule[0]}`; });
  $$("[data-short]").forEach((e) => { e.textContent = `${String(d.getUTCDate()).padStart(2, "0")} · ${String(d.getUTCMonth() + 1).padStart(2, "0")} · ${d.getUTCFullYear()}`; });
  $("#lead").textContent = deadline(lang);
  const own = custom[lang]; $("#invite").textContent = typeof own === "string" && own.trim() ? own : t(lang, "invite");
  const units = t(lang, "units").split("|"); $$("[data-unit]").forEach((e) => { e.textContent = units[+e.dataset.unit!]; });
  const events = t(lang, "events").split("|"); $$("#plan li span").forEach((e, i) => { e.textContent = events[i]; });
  $$("#tree .leafcard").forEach((c, i) => { const [y, h, p] = tale[lang][i]; $("i", c).textContent = y; $("h3", c).textContent = h; $("p", c).textContent = p; });
  const stamp = (x: Date) => x.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z", from = new Date(wedding.date);
  $<HTMLAnchorElement>("#wreath .tag a").href = "https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: `${names.join(" & ")} · ${t(lang, "title")}`, dates: `${stamp(from)}/${stamp(new Date(+from + wedding.hours * 36e5))}`, location: `${venue}, ${t(lang, "address")}` });
  $("#lang-now").textContent = lang.toUpperCase();
  $$("#langs button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.lang === lang)));
  paintQuality();
  rsvp.speak(lang); finale.speak(lang); if (document.querySelector("#shop")) shop.speak(lang);
}
function paintQuality() {
  if (!manual) return;
  const names = t(lang, "levels").split("|"), now = stage === "cover" ? forced ?? pick(device()) : level;
  $$("#quality button").forEach((b, i) => { const mine = b.dataset.level === now; b.textContent = names[i]; b.setAttribute("aria-checked", String(mine)); if (mine) $("#quality-now").textContent = `${t(lang, "quality")}: ${names[i]}`; });
}
function menu() {
  const box = $("#langs"), btn = $("#lang"), show = (v: boolean) => { box.classList.toggle("on", v); box.inert = !v; btn.setAttribute("aria-expanded", String(v)); };
  box.replaceChildren(...order.map((l, i) => {
    const b = document.createElement("button"); b.type = "button"; b.dataset.lang = l; b.lang = l; b.setAttribute("role", "menuitemradio"); b.style.setProperty("--i", String(i)); b.textContent = LANG_NAMES[l];
    b.addEventListener("click", () => {
      show(false); if (l === lang) return;
      // Гость остаётся на той же сцене, даже если текст стал длиннее.
      const near = $$("main > section").find((s) => s.getBoundingClientRect().bottom > view.h * 0.4), y = near?.getBoundingClientRect().top ?? 0;
      lang = l; chosen = true; store("s5-lang", l); document.body.classList.add("swap");
      setTimeout(() => { speak(); if (near && stage === "open") scrollBy(0, near.getBoundingClientRect().top - y); document.body.classList.remove("swap"); }, 190);
    });
    return b;
  }));
  if (!btn.dataset.ready) {
    btn.dataset.ready = "1"; btn.addEventListener("click", () => show(!box.classList.contains("on")));
    document.addEventListener("pointerdown", (e) => { if (!(e.target as Element).closest("#lang, #langs")) show(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") show(false); });
  }
}

/** Бабочки и золотая пыль над закрытым конвертом; свет следует за пальцем и наклоном телефона. */
function cover() {
  const box = $("#cover"), art = $("#cover .art"); let x = 0, y = 0, tx = 0, ty = 0;
  if (!calm()) {
    addEventListener("deviceorientation", (e) => { if (e.gamma !== null && e.beta !== null) { tx = Math.max(-1, Math.min(1, e.gamma / 28)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 35)); } });
    box.addEventListener("pointermove", (e) => { tx = (e.clientX / innerWidth - 0.5) * 1.6; ty = (e.clientY / innerHeight - 0.5) * 1.6; });
    const sway = (now: number) => { if (stage !== "cover") return; x += (tx + Math.sin(now * 0.0006) * 0.3 - x) * 0.05; y += (ty + Math.cos(now * 0.0005) * 0.25 - y) * 0.05; art.style.transform = `translate3d(${-x * 9}px,${-y * 9}px,0) scale(1.05)`; $("#cover .flyers").style.transform = `translate3d(${x * 20}px,${y * 18}px,0)`; requestAnimationFrame(sway); };
    requestAnimationFrame(sway);
  }
  $("#seal").addEventListener("click", open, { once: true });
  // Пока гость смотрит на конверт, песня и ролик открытия уже загружаются.
  const early = () => setTimeout(() => {
    if (stage !== "cover") return;
    void music.prepare().catch(() => {});
    const l = forced ?? pick(device()), v = $<HTMLVideoElement>("#cover video"); if (l !== "light" && !calm()) { v.preload = "auto"; v.src = `/media/opening-${l}.mp4`; }
  }, 500);
  if (document.readyState === "complete") early(); else addEventListener("load", early, { once: true });
}
/** Бабочки вылетают из конверта прямо на гостя и уходят за край экрана. */
function butterflies(x: number, y: number) {
  const n = level === "high" ? 9 : level === "medium" ? 6 : 3;
  for (let i = 0; i < n; i++) {
    const f = document.createElement("i"); f.className = "fly dash"; f.append(document.createElement("i"), document.createElement("i")); $("#cover .magic").after(f);
    const a = -Math.PI * (0.06 + 0.88 * ((i * 0.618) % 1)), far = view.big * 0.75, dx = Math.cos(a) * far, dy = Math.sin(a) * far, tilt = (dx > 0 ? 1 : -1) * 30;
    f.animate([
      { transform: `translate(${x}px,${y}px) scale(.12)`, opacity: 0 },
      { transform: `translate(${x + dx * 0.05}px,${y + dy * 0.08}px) scale(.3)`, opacity: 1, offset: 0.12 },
      { transform: `translate(${x + dx * 0.22 - dy * 0.1}px,${y + dy * 0.3}px) scale(1) rotate(${-tilt * 0.5}deg)`, opacity: 1, offset: 0.35 },
      { transform: `translate(${x + dx}px,${y + dy}px) scale(${2.2 + (i % 3) * 0.7}) rotate(${tilt}deg)`, opacity: 1 },
    ], { duration: 2300 + (i % 4) * 300, delay: i * 110, easing: "cubic-bezier(.35,.1,.6,1)", fill: "both" }).onfinish = () => f.remove();
  }
}
function open() {
  if (stage !== "cover") return;
  stage = "opening"; level = forced ?? pick(device()); document.documentElement.dataset.level = level; paintQuality();
  admin.track("open"); music.begin(); navigator.vibrate?.(18);
  const box = $("#cover"), v = $<HTMLVideoElement>("#cover video");
  const spot = $("#seal").getBoundingClientRect(), sx = spot.left - box.getBoundingClientRect().left + spot.width / 2, sy = spot.top + spot.height / 2;
  box.classList.add("going");
  leaves.setup(level); start(); leaves.sparks(sx, sy, level === "light" ? 24 : 70, 9);
  // Дальше эффекты идут за роликом: клапан открылся, дым пошёл, дым закрыл экран.
  const cues: [number, () => void][] = [
    [0.55, () => { butterflies(sx, sy - view.w * 0.12); leaves.fountain(sx, sy - view.w * 0.08); leaves.sparks(sx, sy - view.w * 0.1, level === "light" ? 14 : 40, 6); }],
    [1.6, () => { leaves.fountain(sx, sy, 0.7); leaves.sparks(sx, sy, level === "light" ? 10 : 30, 8); }],
    [2.8, () => { leaves.fountain(sx, sy, 0.6); for (let i = 0; i < 3; i++) leaves.sparks(view.w * (0.2 + i * 0.3), sy + (i - 1) * 60, 14, 4); }],
    [3.7, () => { butterflies(view.w * 0.5, view.big * 0.42); leaves.sparks(view.w * 0.5, view.big * 0.42, level === "light" ? 14 : 46, 8); }],
  ]; film.mount(); void film.load(level);
  $$<HTMLImageElement>("img[data-src]").forEach((i) => { i.src = level === "light" ? i.dataset.src!.replace(/(day|dusk|night|map|(?:wide|near)-(?:back|pair)|wide-(?:back|pair)-dusk)\.webp$/, "$1-s.webp") : i.dataset.src!; });
  let gone = false, watch = 0;
  const inside = (fast: boolean) => {
    if (gone) return; gone = true; clearInterval(watch);
    leaves.storm(!fast, fast ? 0.7 : 1); box.classList.add("bloom"); box.classList.toggle("fast", fast);
    setTimeout(() => {
      reveal(); box.classList.add("gone");
      // Камера влетает сквозь листья к паре.
      if (!view.still) $("#film").animate([{ transform: "scale(1.45)", filter: level === "light" ? "none" : "brightness(1.7)" }, { transform: "scale(1)", filter: level === "light" ? "none" : "brightness(1)" }], { duration: 2600, easing: "cubic-bezier(.12,.75,.2,1)" }); setTimeout(() => { v.removeAttribute("src"); v.load(); box.remove(); }, 1300);
    }, view.still ? 0 : fast ? 380 : 900);
  };
  $("#skip").addEventListener("click", () => inside(true), { once: true });
  if (view.still) { inside(true); return; }
  const src = `/media/opening-${level}.mp4`; if (v.getAttribute("src") !== src) v.src = src; v.muted = true;
  let same = 0, was = -1;
  // Слабая сеть или запрет на видео не должны оставить гостя перед закрытым конвертом.
  watch = window.setInterval(() => {
    if (document.hidden) return;
    if (v.currentTime > 0.05) box.classList.add("playing");
    while (cues.length && v.currentTime >= cues[0][0]) cues.shift()![1]();
    if (v.duration && v.currentTime > v.duration - 2) return inside(false);
    same = v.currentTime === was ? same + 1 : 0; was = v.currentTime;
    if (same > 70) inside(true);
  }, 100);
  v.addEventListener("ended", () => inside(false), { once: true }); v.addEventListener("error", () => inside(true), { once: true });
  v.play().catch(() => setTimeout(() => inside(true), 600));
}
function reveal() {
  stage = "open"; document.documentElement.classList.remove("locked"); document.documentElement.classList.add("opened"); scrollTo(0, 0);
  $("#app").inert = false;
  tree.mount(level); scenes.mount(); film.enter(); void depth.mount(level); cat.mount(); heap.mount(level); finale.mount(level, (l) => guest.greets[l] ?? guest.name); leaves.trail(); leaves.awake(true); measure();
  $("#hero").classList.add("in"); $("#hero h1").focus({ preventScroll: true });
}

document.documentElement.classList.add("locked"); if (calm()) document.documentElement.classList.add("calm");
history.scrollRestoration = "manual";
measure();
leaves.mount($<HTMLCanvasElement>("#leaves"));
rsvp.mount(guest.name); shop.mount(); menu(); speak(); cover(); admin.track("view");
{ // До открытия движок ещё не запущен, а вихрь листьев уже нужен.
  const b = $("#sound"); music.bind((on) => b.setAttribute("aria-pressed", String(on))); b.addEventListener("click", music.toggle);
}
if (manual) {
  const btn = $("#quality-now"), box = $("#quality"), show = (v: boolean) => { box.classList.toggle("on", v); box.inert = !v; btn.setAttribute("aria-expanded", String(v)); paintQuality(); };
  btn.hidden = false; btn.addEventListener("click", () => show(!box.classList.contains("on"))); addEventListener("load", paintQuality);
  document.addEventListener("pointerdown", (e) => { if (!(e.target as Element).closest("#quality-now, #quality")) show(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") show(false); });
  $$("#quality button").forEach((b) => b.addEventListener("click", () => {
    forced = b.dataset.level as Level; show(false); params.set("quality", forced);
    // Внутри приглашения ролик и картинки уже загружены, поэтому другой режим начинается с обложки.
    if (stage === "cover") history.replaceState(history.state, "", "?" + params); else if (forced !== level) location.replace("?" + params);
  }));
}
admin.settings().then((s) => {
  if (!s) return; if (s.invitationText) custom = s.invitationText;
  if (Array.isArray(s.languages) && s.languages.length === LANGS.length && LANGS.every((l) => (s.languages as unknown[]).includes(l))) { order = s.languages as Lang[]; if (!chosen) lang = order[0]; menu(); }
  speak();
}).catch(() => {});
