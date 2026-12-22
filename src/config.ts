/** Все данные свадьбы. Пара, история и место — примерные, до брифа реальной пары. */
export const LANGS = ["ky", "ru", "kk", "uz", "tr", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const LANG_NAMES: Record<Lang, string> = {
  ky: "Кыргызча", ru: "Русский", kk: "Қазақша", uz: "O‘zbekcha", tr: "Türkçe", en: "English",
};
export const isLang = (v: unknown): v is Lang => LANGS.includes(v as Lang);
export const latin = (l: Lang) => l === "uz" || l === "tr" || l === "en";

export const wedding = {
  names: ["Эмир", "Айжан"],
  latin: ["Emir", "Aijan"],
  /** Местное время мероприятия вместе со смещением часового пояса. */
  date: "2027-10-09T17:00:00+06:00",
  offsetHours: 6,
  hours: 6,
  venue: "Ала-Тоо",
  venueLatin: "Ala-Too",
  map: "https://2gis.kg/bishkek/firm/70000001021696566",
  schedule: ["17:00", "17:30", "18:30", "20:00", "21:30"],
};

/**
 * Подключение к общей клиентской админке Sakinah: ID карточки сайта из кабинета владельца.
 * Пустая строка — демо: ответы гостей никуда не отправляются, и сайт об этом честно пишет.
 * Шестизначный код клиента сюда не вписывать.
 */
export const SITE_ID = "";
export const ADMIN_ENDPOINT = "https://priglasitelnuiadmin.vercel.app/api/invitation";
