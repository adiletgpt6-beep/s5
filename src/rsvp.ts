import { $, $$, refresh, view } from "./engine";
import * as admin from "./admin";
import { cheer, sit } from "./cat";
import { burst, sparks } from "./leaves";
import type { Lang } from "./config";
import { t, type Key } from "./i18n";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
let lang: Lang = "ky", attend: "yes" | "no" | "" = "", people = 1, mine: admin.Personal | null = null, edit = false, problem: Key | "" = "", busy = false;
const form = () => $<HTMLFormElement>("#form"), nameBox = () => $<HTMLInputElement>("#guest-name"), note = () => $<HTMLTextAreaElement>("#note");

export function speak(l: Lang) { lang = l; paint(); }
function paint() {
  $$("[data-pick]").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.pick === attend)));
  $("#people").hidden = attend !== "yes"; $("#note-field").hidden = !attend;
  $("#note-label").textContent = t(lang, attend === "no" ? "reason" : "wish");
  $("#people output").textContent = String(people);
  $<HTMLButtonElement>("#less").disabled = people <= 1; $<HTMLButtonElement>("#more").disabled = people >= 20;
  $<HTMLButtonElement>("#send").disabled = !attend || busy || problem === "lost";
  $("#problem").textContent = problem ? t(lang, problem) : "";
  $("#thanks-text").textContent = t(lang, attend === "no" ? "sorry" : "seeYou");
  $("#thanks-answer").textContent = attend ? t(lang, attend) + (attend === "yes" && people > 1 ? ` · ${people}` : "") : "";
}
function done() { form().hidden = true; $("#thanks").hidden = false; $("#letter-card h2").hidden = true; paint(); refresh(); }

/** Подпись пальцем золотыми чернилами. Остаётся на письме, в админку уходит только имя текстом. */
function signature() {
  const c = $<HTMLCanvasElement>("#pad"), g = c.getContext("2d")!; let x = 0, y = 0, down = false, w = 2.6;
  const size = () => { const r = c.getBoundingClientRect(); if (r.width && c.width !== Math.round(r.width * 2)) { c.width = Math.round(r.width * 2); c.height = Math.round(r.height * 2); $("#pad-box").classList.remove("used"); } };
  const at = (e: PointerEvent) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * 2, (e.clientY - r.top) * 2]; };
  c.addEventListener("pointerdown", (e) => { size(); down = true; c.setPointerCapture(e.pointerId); [x, y] = at(e); $("#pad-box").classList.add("used"); });
  c.addEventListener("pointermove", (e) => {
    if (!down) return;
    const [nx, ny] = at(e), v = Math.hypot(nx - x, ny - y); if (v < 2) return;
    w += (Math.max(2.4, 7.5 - v * 0.13) - w) * 0.3;
    g.strokeStyle = "#a4502a"; g.lineCap = "round"; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
    g.strokeStyle = "#f0bd6a"; g.lineWidth = w * 0.35; g.stroke();
    if (Math.random() < 0.35) { const left = $("#cat-layer").getBoundingClientRect().left; sparks(e.clientX - left, e.clientY, 1, 1.2); }
    x = nx; y = ny;
  });
  for (const n of ["pointerup", "pointercancel"]) c.addEventListener(n, () => { down = false; });
  $("#pad-clear").addEventListener("click", () => { g.clearRect(0, 0, c.width, c.height); $("#pad-box").classList.remove("used"); });
}

/** Письмо складывается в конверт, ложится печать, и бабочки с обложки уносят его к луне. */
async function seal() {
  const card = $("#letter-card"), mail = $("#mail"), env = $("#mail .env"), slip = $("#mail .slip"), wax = $("#mail .wax"), flock = $$("#mail .fly");
  // Ответ уже сохранён: сбой украшения не должен помешать благодарности.
  const moving: Animation[] = [], play = (e: Element, k: Keyframe[], o: KeyframeAnimationOptions) => { const a = e.animate(k, o); moving.push(a); return a; };
  const reset = () => { moving.forEach((a) => a.cancel()); mail.hidden = true; sit(false); };
  try {
  slip.replaceChildren(); const b = document.createElement("b"); b.textContent = nameBox().value.trim(); slip.append(b);
  if ($("#pad-box").classList.contains("used")) { const i = new Image(); i.src = $<HTMLCanvasElement>("#pad").toDataURL(); i.alt = ""; slip.append(i); }
  if (view.still) { done(); return; }
  for (const e of [wax, ...flock]) e.style.opacity = "0";
  sit(true); card.scrollIntoView({ block: "center", behavior: "smooth" }); await wait(350);
  play(card, [{ transform: "none", opacity: 1 }, { transform: "perspective(900px) rotateX(38deg) scale(.82,.5)", opacity: 1, offset: 0.55 }, { transform: "perspective(900px) rotateX(0) scale(.5,.16)", opacity: 0 }], { duration: 850, easing: "cubic-bezier(.6,0,.4,1)", fill: "forwards" });
  await wait(520); mail.hidden = false;
  mail.style.top = Math.max(view.h * 0.42, Math.min(view.h * 0.6, card.getBoundingClientRect().top + card.offsetHeight / 2)) + "px";
  play(env, [{ transform: "scale(.5)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 480, easing: "cubic-bezier(.2,1.4,.5,1)", fill: "both" });
  play(slip, [{ transform: "translateY(-118%) rotate(-3deg)", opacity: 0 }, { transform: "translateY(-104%) rotate(-3deg)", opacity: 1, offset: 0.25 }, { transform: "translateY(0) rotate(0)", opacity: 1 }], { duration: 1250, easing: "ease-in-out", fill: "both" });
  await wait(1250);
  play(wax, [{ transform: "scale(3.2) rotate(-40deg)", opacity: 0 }, { transform: "scale(.9) rotate(0)", opacity: 1, offset: 0.7 }, { transform: "scale(1)", opacity: 1 }], { duration: 480, easing: "cubic-bezier(.6,0,.8,.6)", fill: "both" });
  await wait(340); navigator.vibrate?.(28);
  const left = $("#cat-layer").getBoundingClientRect().left, r = wax.getBoundingClientRect(); sparks(r.left - left + r.width / 2, r.top + r.height / 2, 34, 4.5);
  await wait(300);
  flock.forEach((f, i) => { const s = i % 2 ? 1 : -1; play(f, [{ transform: `translate(${s * 70}vw,${-20 + i * 14}vh) scale(1.6) rotate(${s * -40}deg)`, opacity: 0 }, { transform: `translate(${s * 18}vw,${-9 + i * 3}vh) scale(1.2) rotate(${s * 24}deg)`, opacity: 1, offset: 0.6 }, { transform: "none", opacity: 1 }], { duration: 1150 + i * 110, easing: "ease-out", fill: "both" }); });
  await wait(1500);
  play(mail, [{ transform: "translate(0,0) rotate(0)" }, { transform: "translate(-9vw,-12vh) rotate(-7deg)", offset: 0.25 }, { transform: "translate(11vw,-30vh) rotate(6deg) scale(.8)", offset: 0.55 }, { transform: "translate(24vw,-75vh) rotate(-5deg) scale(.22)", opacity: 1, offset: 0.93 }, { transform: "translate(25vw,-80vh) scale(.15)", opacity: 0 }], { duration: 2500, easing: "ease-in", fill: "forwards" });
  await wait(1900); cheer(); await wait(650);
  } catch (err) { console.warn(err); reset(); done(); return; }
  reset(); done(); $("#thanks").animate([{ opacity: 0, transform: "translateY(30px) scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 700, easing: "cubic-bezier(.2,1.3,.5,1)" });
  if (attend === "yes") for (let i = 0; i < 3; i++) { burst(view.w * (0.2 + i * 0.3), view.h * (0.3 + (i % 2) * 0.12), 30, 8); await wait(230); }
}
export function mount(guest: string) {
  signature(); nameBox().value = guest;
  $$("[data-pick]").forEach((b) => b.addEventListener("click", () => { attend = b.dataset.pick as "yes" | "no"; paint(); }));
  $("#less").addEventListener("click", () => { people = Math.max(1, people - 1); paint(); });
  $("#more").addEventListener("click", () => { people = Math.min(20, people + 1); paint(); });
  $("#demo").hidden = !admin.demo;
  nameBox().addEventListener("input", () => { $("#need-name").hidden = true; });
  form().addEventListener("submit", async (e) => {
    e.preventDefault(); if (!attend || busy) return;
    if (!nameBox().value.trim()) { $("#need-name").hidden = false; nameBox().focus({ preventScroll: true }); nameBox().scrollIntoView({ block: "center", behavior: view.still ? "auto" : "smooth" }); return; }
    (document.activeElement as HTMLElement | null)?.blur();
    busy = true; problem = ""; paint();
    try {
      const saved = await admin.send({ attend, people, note: note().value.trim() }, nameBox().value.trim(), edit);
      attend = saved.attend; people = saved.people || 1; edit = true;
    } catch (err) { console.warn(err); problem = "failed"; busy = false; paint(); return; }
    await seal(); busy = false; paint();
  });
  // Первое «Назад» во время ответа закрывает клавиатуру, лишнее — ведёт к кнопке отправки, а не с сайта.
  form().addEventListener("focusin", (e) => { if ((e.target as Element).matches("input,textarea") && !history.state?.reply) history.pushState({ reply: true }, ""); });
  addEventListener("popstate", () => { if (form().hidden || busy) return; (document.activeElement as HTMLElement | null)?.blur(); $("#send").scrollIntoView({ block: "center", behavior: view.still ? "auto" : "smooth" }); });
  $("#edit").addEventListener("click", () => { $("#thanks").hidden = true; $("#letter-card h2").hidden = false; form().hidden = false; paint(); refresh(); });
  admin.personal().then((p) => {
    if (!p) return; mine = p; nameBox().value = mine.name; nameBox().readOnly = true;
    if (p.reply) { attend = p.reply.attend; people = p.reply.people || 1; note().value = p.reply.note ?? ""; edit = true; done(); }
  }).catch(() => { problem = "lost"; paint(); });
  paint();
}
