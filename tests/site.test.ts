import { describe, expect, it } from "vitest";
import { LANGS, wedding } from "../src/config";
import { deadline, keys, t, tale } from "../src/i18n";
import { greeting, inviteUrl, parseGuest, readGuest } from "../src/guest";
import { pick } from "../src/quality";
import { isTemplateDemo } from "../src/demo";

describe("языки", () => {
  it("все строки и история есть на шести языках", () => {
    for (const l of LANGS) {
      for (const k of keys) expect(t(l, k), `${l}.${k}`).toBeTruthy();
      expect(tale[l]).toHaveLength(4);
      expect(t(l, "events").split("|")).toHaveLength(wedding.schedule.length);
      expect(t(l, "units").split("|")).toHaveLength(4); expect(t(l, "levels").split("|")).toHaveLength(3);
    }
  });
  it("«Пропустить» по правилам серии", () => expect(LANGS.map((l) => t(l, "skip"))).toEqual(["Өткөрүп жиберүү", "Пропустить", "Өткізіп жіберу", "O‘tkazib yuborish", "Atla", "Skip"]));
  it("срок ответа — за 10 дней до свадьбы", () => { for (const l of LANGS) expect(deadline(l)).toContain("29"); });
});
describe("гость", () => {
  it("пропускает имена и отбрасывает разметку", () => {
    expect(parseGuest("  Айгерим   эже ")).toBe("Айгерим эже"); expect(parseGuest("O‘g‘iloy")).toBe("O‘g‘iloy");
    for (const v of ["<b>x</b>", "http://a.b", "Имя 5", "a".repeat(81), null]) expect(parseGuest(v)).toBe("");
  });
  it("готовое обращение важнее имени", () => {
    const g = readGuest(new URLSearchParams("guest=Асан&guest_greet_ru=Дорогой Асан!"));
    expect(greeting(g, "ru")).toBe("Дорогой Асан!"); expect(greeting(g, "tr")).toBe("Асан!");
  });
  it("собирает ссылку", () => { const u = new URL(inviteUrl("https://x.y", { lang: "uz", guest: "Ali", manual: true })); expect(Object.fromEntries(u.searchParams)).toEqual({ lang: "uz", guest: "Ali", mode: "manual" }); });
});
describe("качество", () => {
  it("решает самое слабое звено", () => {
    expect(pick({ memory: 8, cores: 8, measured: 30 })).toBe("high"); expect(pick({ memory: 2, cores: 8, measured: 30 })).toBe("light");
    expect(pick({ memory: 8, cores: 8, net: "3g" })).toBe("medium"); expect(pick({ measured: 0.5 })).toBe("light"); expect(pick({})).toBe("high");
    expect(pick({ cores: 4 })).toBe("high"); expect(pick({ memory: 8, cores: 4 })).toBe("medium"); expect(pick({ cores: 2 })).toBe("light");
  });
});

describe("кнопка «Заказать»", () => {
  it("видна только на самом шаблоне", () => {
    expect(isTemplateDemo("https://sakinah-s5.vercel.app", "s5")).toBe(true);
    expect(isTemplateDemo("https://client.vercel.app", "s5")).toBe(false);
    expect(isTemplateDemo("https://sakinah-s5.vercel.app", "client")).toBe(false);
  });
});
