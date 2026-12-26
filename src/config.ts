/** Все данные свадьбы. Пара, история и место — примерные, до брифа реальной пары. */
export const LANGS = ["ky", "ru", "kk", "uz", "tr", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const LANG_NAMES: Record<Lang, string> = {
  ky: "Кыргызча", ru: "Русский", kk: "Қазақша", uz: "O‘zbekcha", tr: "Türkçe", en: "English",
};
export const isLang = (v: unknown): v is Lang => LANGS.includes(v as Lang);
export const latin = (l: Lang) => l === "uz" || l === "tr" || l === "en";

export const wedding = {
  /** В образце у каждого языка своя пара; у настоящей пары во всех строках одни имена: ky, ru, kk — кириллицей, uz, tr, en — латиницей. */
  names: {
    ky: ["Эмир", "Айжан"], ru: ["Илья", "Алиса"], kk: ["Арлан", "Дана"],
    uz: ["Temur", "Kamola"], tr: ["Baran", "Selin"], en: ["Thomas", "Emma"],
  } as Record<Lang, [string, string]>,
  /** Местное время мероприятия вместе со смещением часового пояса. */
  date: "2027-10-09T17:00:00+06:00",
  offsetHours: 6,
  hours: 6,
  venue: "Ала-Тоо",
  venueLatin: "Ala-Too",
  map: "https://2gis.kg/bishkek/firm/70000001021696566",
  schedule: ["17:00", "17:30", "18:30", "20:00", "21:30"],
};

/** Временно: кнопка качества видна всем, чтобы проверить три режима. Перед сдачей поставить false — останется только ?mode=manual. */
export const QUALITY_CHECK: boolean = true;
