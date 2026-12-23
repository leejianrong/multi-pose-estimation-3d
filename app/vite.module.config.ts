import { defineConfig } from "vite";

// One self-contained ES module (three.js included) for indah's custom-component seam.
export default defineConfig({
  build: {
    lib: { entry: `src/${process.env.MODULE ?? "room"}-element.ts`, formats: ["es"], fileName: () => `${process.env.MODULE ?? "room"}.js` },
    outDir: `dist-${process.env.MODULE ?? "room"}`,
    emptyOutDir: true,
    // indah refuses a module over 1 MB, and the live page bundles three.js and Tone.js; lib mode skips minifying es output
    rolldownOptions: { output: { minify: true } },
  },
});
