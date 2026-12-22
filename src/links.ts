import "@fontsource/yeseva-one/400.css";
import "@fontsource/alegreya/400.css";
import "./links.css";
import { LANGS, LANG_NAMES, type Lang } from "./config";
import { greeting, inviteUrl, parseGuest } from "./guest";

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
let lang: Lang = "ky";
const guest = el<HTMLInputElement>("guest");
function paint() {
  const name = parseGuest(guest.value), manual = document.querySelector<HTMLInputElement>("[name=mode]:checked")!.value === "manual";
  const mine = inviteUrl(location.origin, { lang, guest: name, manual }), site = inviteUrl(location.origin, { lang });
  el("url").textContent = mine; el("site").textContent = site;
  el<HTMLAnchorElement>("open").href = mine; el<HTMLAnchorElement>("open-site").href = site;
  el("greet").textContent = `На конверте: ${greeting({ name, greets: {} }, lang)}`;
  el("error").textContent = guest.value.trim() && !name ? "Уберите цифры и знаки. Пока в ссылке общее обращение." : "";
  el("status").textContent = "";
  document.querySelectorAll<HTMLElement>("#langs button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.lang === lang)));
}
el("langs").replaceChildren(...LANGS.map((l) => { const b = document.createElement("button"); b.type = "button"; b.dataset.lang = l; b.setAttribute("role", "radio"); b.textContent = LANG_NAMES[l]; b.addEventListener("click", () => { lang = l; paint(); }); return b; }));
guest.addEventListener("input", paint); document.querySelectorAll("[name=mode]").forEach((i) => i.addEventListener("change", paint));
document.querySelectorAll<HTMLElement>("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
  const out = el(b.dataset.copy!);
  try { await navigator.clipboard.writeText(out.textContent!); el("status").textContent = "Ссылка скопирована."; }
  catch { getSelection()?.selectAllChildren(out); el("status").textContent = "Ссылка выделена. Скопируйте её вручную."; }
}));
paint();
