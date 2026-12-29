import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  server: {
    host: "127.0.0.1",
    port: 5173,
  },
  preview: {
    host: true,
    port: 4173,
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        markalar: resolve(import.meta.dirname, "markalar.html"),
        gizlilik: resolve(import.meta.dirname, "gizlilik.html"),
        sosyalMedya: resolve(import.meta.dirname, "hizmetler/konya-sosyal-medya-yonetimi.html"),
        videoProduksiyon: resolve(import.meta.dirname, "hizmetler/konya-reklam-filmi-video-produksiyon.html"),
        dijitalReklam: resolve(import.meta.dirname, "hizmetler/konya-dijital-reklam-yonetimi.html"),
        grafikTasarim: resolve(import.meta.dirname, "hizmetler/konya-grafik-tasarim-kurumsal-kimlik.html"),
        kafeRestoran: resolve(import.meta.dirname, "hizmetler/konya-kafe-restoran-sosyal-medya.html"),
        webTasarim: resolve(import.meta.dirname, "hizmetler/konya-web-tasarim.html"),
      },
    },
  },
});
