import { defineConfig } from "vite";

// One self-contained ES module (three.js included) for indah's custom-component seam.
export default defineConfig({
  build: {
    lib: { entry: "src/room-element.ts", formats: ["es"], fileName: () => "room.js" },
    outDir: "dist-room",
    emptyOutDir: true,
  },
});
