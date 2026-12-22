import { defineConfig } from "vite";
export default defineConfig({ build: { target: "es2020", assetsInlineLimit: 0, rollupOptions: { input: { main: "index.html", links: "links/index.html" } } } });
