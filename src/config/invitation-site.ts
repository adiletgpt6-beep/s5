/**
 * Подключение к общей клиентской админке Sakinah: постоянный ID карточки сайта из кабинета владельца.
 * Это не код клиента: шесть цифр сюда не вписывать.
 * "s5" — сам шаблон. В копии впишите ID её карточки. Пустая строка — демо: ответы никуда не отправляются.
 */
export const INVITATION_SITE_ID: string = "s5";
export const INVITATION_ADMIN_ENDPOINT = "https://priglasitelnuiadmin.vercel.app/api/invitation";

/** Из какого шаблона сделан сайт. В копиях не менять: по этой строке видно, что копия сделана из S5. */
export const TEMPLATE_SOURCE = { siteId: "s5", origin: "https://sakinah-s5.vercel.app" } as const;
