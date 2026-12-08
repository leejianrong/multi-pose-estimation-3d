import { defineConfig } from "vite";

// One self-contained ES module (three.js included) for indah's custom-component seam.
export default defineConfig({
  build: {
    lib: { entry: `src/${process.env.MODULE ?? "room"}-element.ts`, formats: ["es"], fileName: () => `${process.env.MODULE ?? "room"}.js` },
    outDir: `dist-${process.env.MODULE ?? "room"}`,
    emptyOutDir: true,
  },
});
