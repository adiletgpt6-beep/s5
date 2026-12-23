import { $ } from "./engine";
import { isTemplateDemo } from "./demo";
import { t } from "./i18n";
import type { Lang } from "./config";

// WhatsApp студии и каталог — те же, что на S1, S2 и S4.
const WHATSAPP = "996998083828", CATALOG = "https://sakinah-day.vercel.app/";
export function speak(l: Lang) {
  const [back, buy] = document.querySelectorAll<HTMLAnchorElement>("#shop a"); back.href = `${CATALOG}?lang=${l}`; buy.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t(l, "wanted"))}`;
}
export function mount() {
  const bar = $("#shop"); if (!isTemplateDemo(location.origin)) { bar.remove(); return; }
  bar.hidden = false; document.documentElement.classList.add("demo"); let from = 0;
  // Пока гость листает вниз, кнопки не мешают; возвращаются при движении вверх и в самом конце.
  addEventListener("scroll", () => {
    const y = scrollY, end = document.documentElement.scrollHeight - innerHeight - y < innerHeight * 0.35; if (!end && y >= 40 && Math.abs(y - from) < 12) return;
    bar.classList.toggle("away", !end && y >= 40 && y > from); from = y;
  }, { passive: true });
}
