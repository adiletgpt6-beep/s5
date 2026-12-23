import { INVITATION_SITE_ID, TEMPLATE_SOURCE } from "./config/invitation-site";

/** Кнопки «Шаблоны» и «Заказать» есть только на самом шаблоне: у копии клиента другой номер и адрес. */
export const isTemplateDemo = (origin: string, id: string = INVITATION_SITE_ID) => id === TEMPLATE_SOURCE.siteId && (origin === TEMPLATE_SOURCE.origin || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));
