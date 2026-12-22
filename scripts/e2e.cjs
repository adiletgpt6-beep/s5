// Проверка собранного сайта в Chromium: npm run build && npm run preview, затем npm run e2e [адрес]
const { chromium } = require("playwright"), fs = require("fs");
const base = process.argv[2] || "http://localhost:4173", shots = process.env.SHOTS; if (shots) fs.mkdirSync(shots, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(); let bad = 0;
  const ok = (v, name) => { if (!v) bad++; console.log(v ? "ok  " : "FAIL", name); };
  async function page(q, o = {}) {
    const c = await b.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, isMobile: true, hasTouch: true, reducedMotion: o.calm ? "reduce" : "no-preference" }), p = await c.newPage();
    p.errors = []; p.on("pageerror", (e) => p.errors.push(e.message)); if (o.block) await p.route(o.block, (r) => o.hang ? undefined : r.abort());
    // Рабочая админка подменена: проверка не оставляет следов в настоящей базе.
    p.sent = []; await p.route("**/api/invitation**", (r) => { if (r.request().method() === "POST") { p.sent.push(r.request().postDataJSON()); return r.fulfill({ status: 204 }); } const inv = r.request().url().includes("invitation="); return r.fulfill({ json: inv ? { name: "Айбек Маматов", reply: null } : {} }); });
    await p.goto(`${base}/?${q}`); await p.waitForTimeout(300); return p;
  }
  const enter = async (p) => { await p.click("#seal"); await p.click("#skip").catch(() => {}); await p.waitForSelector("html.opened", { timeout: 15000 }); await p.waitForTimeout(1500); };
  const go = async (p, id, at) => { await p.evaluate(async ([id, at]) => { const y = document.getElementById(id).getBoundingClientRect().top + scrollY + at * innerHeight, a = scrollY; for (let i = 1; i <= 8; i++) { scrollTo(0, a + (y - a) * i / 8); await new Promise((r) => setTimeout(r, 20)); } }, [id, at]); await p.waitForTimeout(700); };
  // Текст, вылезший за экран или за свой блок.
  const spill = (p) => p.evaluate(() => { const out = []; if (document.documentElement.scrollWidth > innerWidth) out.push("page"); for (const e of document.querySelectorAll("main h1 span,main h2,main h3,main p,main strong,main a,main button,main small,main time,main li span")) { const r = e.getBoundingClientRect(); if (!r.width || getComputedStyle(e).visibility === "hidden" || r.bottom < 0 || r.top > innerHeight) continue; if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth) out.push("wide " + e.textContent.slice(0, 20)); if (r.left < -2 || r.right > innerWidth + 2) out.push("off " + e.textContent.slice(0, 20)); } return out; });
  const STOPS = [["hero", 0], ["letter", 0.6], ["plan", 0.9], ["wreath", 0.8], ["road", 1.8], ["road", 4.3], ["tree", 1.1], ["tree", 2.5], ["rsvp", 0.45], ["finale", 0.6]];
  const jobs = [];
  for (const [w, h, langs] of [[320, 568, ["ky", "kk"]], [390, 844, ["ru", "uz"]], [430, 932, ["tr", "en"]], [320, 640, ["ru", "uz"]]]) for (const l of langs) jobs.push(async () => {
    const p = await page(`lang=${l}&guest=${encodeURIComponent("Семья Абдыкадыровых")}`, { w, h }), tag = `${w}x${h} ${l}`; if (shots) await p.screenshot({ path: `${shots}/${w}x${h}-${l}-0.png` }); await enter(p); const found = [];
    let i = 1; for (const [id, at] of STOPS) { await go(p, id, at); found.push(...(await spill(p)).map((x) => `${id}: ${x}`)); if (shots) await p.screenshot({ path: `${shots}/${w}x${h}-${l}-${i++}.png` }); }
    ok(!found.length, `${tag}: вёрстка ${found.slice(0, 4)}`); ok(!p.errors.length, `${tag}: без ошибок ${p.errors[0] || ""}`); await p.context().close();
  });
  jobs.push(async () => { const p = await page("lang=ru"); await p.click("#seal"); await p.waitForSelector("html.opened", { timeout: 25000 }); ok(true, "открытие доходит до фильма само"); ok(await p.waitForFunction(() => !document.querySelector("#cover") && document.querySelector("#film video").readyState > 1, null, { timeout: 15000 }).then(() => true, () => false), "фильм загружен"); const t = () => p.evaluate(() => { const d = document.querySelector("#depth"), v = document.querySelector("#film video"), o = (q) => +getComputedStyle(d.querySelector(q)).opacity; return { scene: d.dataset.scene || "", dusk: o(".wbd"), line: o(".line"), time: v.currentTime }; });
    await go(p, "hero", 1.12); await p.waitForTimeout(500); const a = await t(); ok(a.scene === "wide" && a.dusk > 0.95 && a.line > 0.9, "вихрь и сердце за парой"); await go(p, "letter", 1); const b1 = await t(); await go(p, "meet", 0.8); await p.waitForTimeout(500); const c = await t(); ok(b1.scene === "near" && c.scene === "" && c.time > 6.1, `письмо и кошка ${b1.scene} ${c.time.toFixed(2)}`); await go(p, "hero", 0); await p.waitForTimeout(500); const d = await t(); ok(d.scene === "wide" && d.dusk < 0.1, "назад к началу"); await p.context().close(); });
  jobs.push(async () => { const p = await page("lang=ky", { block: "**/*.mp4", hang: true }); await p.click("#seal"); await p.waitForTimeout(700); ok(await p.isVisible("#skip"), "«Пропустить» видно, пока видео грузится"); await p.waitForSelector("html.opened", { timeout: 15000 }); ok(true, "зависшая сеть: сайт открывается сам"); await p.context().close(); });
  jobs.push(async () => { const p = await page("lang=ru", { block: "**/{wide,near}-*.webp" }); await enter(p); await p.waitForTimeout(4500); await go(p, "letter", 1); await p.waitForTimeout(500); const a = await p.evaluate(() => [document.querySelector("#depth").dataset.scene || "", document.querySelector("#film video").currentTime]); ok(a[0] === "" && a[1] > 3.4 && a[1] < 6, "без слоёв остаётся фильм " + a); await p.context().close(); });
  jobs.push(async () => { const p = await page("lang=ru", { block: "**/*.mp4" }); await p.click("#seal"); await p.waitForSelector("html.opened", { timeout: 9000 }); await p.waitForTimeout(1200); ok(await p.evaluate(() => { const i = document.querySelector("#film img.on"); return i.naturalWidth > 0; }), "без видео показываются кадры"); await p.context().close(); });
  jobs.push(async () => {
    const p = await page("lang=ru&guest=Асан&guest_greet_ru=" + encodeURIComponent("Дорогой Асан!")); ok((await p.textContent("#cover .to")) === "Дорогой Асан!", "обращение на конверте"); await enter(p); ok((await p.textContent("#letter h2")) === "Дорогой Асан!", "то же обращение в письме");
    await go(p, "rsvp", 0.6); ok(await p.inputValue("#guest-name") === "Асан", "имя подставлено"); await p.click("[data-pick=yes]"); await p.click("#more"); await p.click("#lang"); await p.click("#langs [data-lang=en]"); await p.waitForTimeout(500); ok(await p.inputValue("#guest-name") === "Асан" && (await p.textContent("#people output")) === "2", "смена языка сохраняет ответ");
    await p.click("#send"); for (const [i, ms] of [900, 700, 900, 700, 1200, 1000].entries()) { await wait(ms); if (shots) await p.screenshot({ path: `${shots}/seal${i}.png` }); }
    await p.waitForSelector("#thanks:not([hidden])", { timeout: 15000 }); await p.waitForTimeout(900); if (shots) await p.screenshot({ path: shots + "/thanks.png" }); ok(true, "письмо запечатано и улетело"); { const x = p.sent.find((v) => v.event === "reply"); ok(x && x.name === "Асан" && x.attend === "yes" && x.people === 2 && p.sent.some((v) => v.event === "view") && p.sent.some((v) => v.event === "open"), "ответ, просмотр и открытие уходят в админку"); } await p.click("#edit"); ok(await p.isVisible("#send"), "ответ можно изменить"); ok(!p.errors.length, "анкета без ошибок " + (p.errors[0] || "")); await p.context().close();
  });
  jobs.push(async () => {
    const id = "3f2b8c1e-5d47-4a9b-8c6d-1e2f3a4b5c6d", p = await page("lang=ru&invitation=" + id); await enter(p); await go(p, "rsvp", 0.6); ok(await p.inputValue("#guest-name") === "Айбек Маматов" && await p.evaluate(() => document.querySelector("#guest-name").readOnly), "личная ссылка: имя из карточки гостя");
    await p.click("[data-pick=no]"); await p.click("#send"); await p.waitForSelector("#thanks:not([hidden])", { timeout: 15000 }); const x = p.sent.find((v) => v.event === "reply"); ok(x.invitation === id && x.attend === "no", "личный ответ привязан к приглашению"); await p.context().close();
  });
  jobs.push(async () => {
    const p = await page("lang=ky", { w: 400, h: 600 }); await enter(p); let bare = "";
    for (const [id, u] of [["plan", 1.2], ["wreath", 0.8], ["road", 4.5], ["tree", 2], ["rsvp", 0.6]]) { await go(p, id, u); await p.waitForTimeout(500); const r = await p.evaluate(() => { const b = document.querySelector("#world .cam").getBoundingClientRect(); return b.left <= 0.5 && b.right >= innerWidth - 0.5; }); if (!r) bare += id + " "; }
    ok(!bare, "низкий экран: фон без полос " + bare); await p.context().close();
  });
  // Во встроенных браузерах (WhatsApp, Instagram) клавиатура сжимает само окно, а «Назад» её закрывает.
  jobs.push(async () => {
    const p = await page("lang=ky"); await enter(p); await go(p, "rsvp", 0.6); await p.click("[data-pick=yes]"); await p.click("#note"); await p.waitForTimeout(500);
    const top = () => p.evaluate(() => Math.round(document.querySelector("#note").getBoundingClientRect().top)), tall = () => p.evaluate(() => document.documentElement.scrollHeight), h0 = await tall();
    await p.setViewportSize({ width: 390, height: 480 }); await p.waitForTimeout(700); const mid = await top(), h1 = await tall(); await p.keyboard.type("Кутуктайбыз");
    ok(mid > -60 && mid < 480 && h1 === h0, `клавиатура открыта: поле на экране (${mid}), высота страницы ${h0} → ${h1}`);
    await p.evaluate(() => document.activeElement.blur()); await p.setViewportSize({ width: 390, height: 600 }); await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(900); const end = await top();
    ok(end > -60 && end < 844, `клавиатура закрыта: анкета на месте (${end})`);
    const url = p.url(); await p.goBack({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(900);
    ok(p.url() === url && await p.evaluate(() => { const r = document.querySelector("#send")?.getBoundingClientRect(); return !!r && r.top > 0 && r.bottom < innerHeight; }), "«Назад» при начатом ответе ведёт к кнопке отправки"); if (p.url() !== url) return p.context().close();
    ok(await p.inputValue("#note") === "Кутуктайбыз", "текст сохранился"); await p.click("#send"); await p.waitForTimeout(900); ok(await p.evaluate(() => { const r = document.querySelector("#need-name").getBoundingClientRect(); return r.height > 0 && r.top > 0 && r.bottom < innerHeight; }), "без имени: понятная подсказка на экране"); if (shots) await p.screenshot({ path: shots + "/need-name.png" }); await p.fill("#guest-name", "Адис"); await p.click("#send"); await p.waitForSelector("#thanks:not([hidden])", { timeout: 15000 }); ok(!p.errors.length, "ответ отправляется после «Назад» " + (p.errors[0] || "")); await p.context().close();
  });
  jobs.push(async () => {
    const p = await page("lang=ky&guest=Асан"); await enter(p); await go(p, "rsvp", 0.6); await p.click("[data-pick=yes]"); await p.evaluate(() => { Element.prototype.animate = () => { throw new Error("нет анимации"); }; }); await p.click("#send");
    ok(await p.waitForSelector("#thanks:not([hidden])", { timeout: 8000 }).then(() => true, () => false) && !(await p.textContent("#problem")), "сбой анимации не выдаётся за потерянный ответ"); await p.context().close();
  });
  jobs.push(async () => {
    const p = await page("lang=ky"); await enter(p); await go(p, "plan", 1.6); const at = () => p.evaluate(() => { const s = document.querySelector("#plan"); return -s.getBoundingClientRect().top / s.querySelector(".stage").offsetHeight; }), a = await at();
    await p.setViewportSize({ width: 390, height: 640 }); await p.waitForTimeout(700); const c = await at(); await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(700); const d = await at();
    ok(Math.abs(a - c) < 0.1 && Math.abs(a - d) < 0.1, `другая высота окна и поворот: та же сцена ${a.toFixed(2)} ${c.toFixed(2)} ${d.toFixed(2)}`); await p.context().close();
  });
  jobs.push(async () => { const p = await page("lang=ru", { calm: true }); await p.click("#seal"); await p.waitForSelector("html.opened", { timeout: 8000 }); await p.waitForTimeout(600); ok((await p.isVisible("#send")) && (await p.isVisible("#map-link")) && (await p.isVisible("#invite")), "уменьшенное движение: данные, карта и форма доступны"); if (shots) await p.screenshot({ path: shots + "/calm.png", fullPage: true }); ok(!p.errors.length, "уменьшенное движение без ошибок " + (p.errors[0] || "")); await p.context().close(); });
  jobs.push(async () => { const p = await page("lang=xx&mode=manual"); ok((await p.getAttribute("html", "lang")) === "ky", "неизвестный язык — кыргызский"); await p.click("#quality-now"); await p.waitForTimeout(300); if (shots) await p.screenshot({ path: shots + "/quality-menu.png" }); await p.click("#quality [data-level=light]"); if (shots) await p.screenshot({ path: shots + "/manual.png" }); await enter(p); ok((await p.getAttribute("html", "data-level")) === "light", "ручной выбор качества"); await p.click("#quality-now"); await p.click("#quality [data-level=high]"); await p.waitForSelector("#seal"); await enter(p); ok((await p.getAttribute("html", "data-level")) === "high", "смена качества внутри приглашения"); ok((await p.getAttribute("#map-link", "href")).startsWith("https://"), "ссылка на карту"); await p.context().close(); });
  jobs.push(async () => { const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); await p.goto(base + "/links/"); await p.click("[data-lang=tr]"); await p.fill("#guest", "Ayşe"); const u = new URL(await p.textContent("#url")); ok(u.searchParams.get("lang") === "tr" && u.searchParams.get("guest") === "Ayşe", "/links собирает личную ссылку"); if (shots) await p.screenshot({ path: shots + "/links.png" }); await c.close(); });
  const n = +(process.env.JOBS || 3), only = process.env.ONLY ? process.env.ONLY.split("/").map(Number) : [1, 1], list = jobs.filter((_, i) => i % only[1] === only[0] - 1);
  await Promise.all(Array.from({ length: n }, async () => { while (list.length) { try { await list.shift()(); } catch (e) { ok(false, e.message.split("\n")[0]); } } }));
  await b.close(); console.log(bad ? `ошибок: ${bad}` : "всё прошло"); process.exit(bad ? 1 : 0);
})();
