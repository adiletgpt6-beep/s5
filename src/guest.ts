import { LANGS, type Lang } from "./config";
import { t } from "./i18n";

const bad = /[<>\p{Cc}\p{Cf}]/u;
/** Имя гостя или семьи из ссылки. Цифры, адреса и разметка дают нейтральное обращение. */
export function parseGuest(raw: string | null): string {
  const v = (raw ?? "").replace(/\s+/g, " ").trim();
  return v && v.length <= 80 && /^[\p{L}\p{M}][\p{L}\p{M}\s.,&'’‘ʻʼ`()-]*$/u.test(v) ? v : "";
}
export type Guest = { name: string; greets: Partial<Record<Lang, string>> };
export function readGuest(p: URLSearchParams): Guest {
  const greets: Guest["greets"] = {};
  for (const l of LANGS) {
    const v = p.get("guest_greet_" + l)?.trim();
    if (v && v.length <= 160 && !bad.test(v)) greets[l] = v;
  }
  return { name: parseGuest(p.get("guest")), greets };
}
/** Готовое обращение из админки, имя из ссылки или общее обращение. */
export const greeting = (g: Guest, l: Lang) => g.greets[l] ?? (g.name ? `${g.name}!` : t(l, "hello"));

export function inviteUrl(origin: string, o: { lang: Lang; guest?: string; manual?: boolean }) {
  const p = new URLSearchParams({ lang: o.lang });
  if (o.guest) p.set("guest", o.guest);
  if (o.manual) p.set("mode", "manual");
  return `${origin}/?${p}`;
}
