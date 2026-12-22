import { defineConfig } from "vite";
import { INVITATION_ADMIN_ENDPOINT, INVITATION_SITE_ID } from "./src/config/invitation-site";
// По этому файлу кабинет владельца сверяет, что сайт подключён к своей карточке.
const card = { name: "sakinah-card", generateBundle(this: { emitFile(f: object): string }) { this.emitFile({ type: "asset", fileName: "sakinah-invitation.json", source: JSON.stringify({ format: "sakinah-invitation/1", siteId: INVITATION_SITE_ID, adminEndpoint: INVITATION_ADMIN_ENDPOINT }) + "\n" }); } };
export default defineConfig({ plugins: [card], build: { target: "es2020", assetsInlineLimit: 0, rollupOptions: { input: { main: "index.html", links: "links/index.html" } } } });
