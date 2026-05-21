import path from "node:path";
import { defineConfig } from "vite";

const banner =
  "/* behaviors.js is part of Webrecorder project. Copyright (C) 2021-" +
  new Date().getFullYear() +
  ", Webrecorder Software. Licensed under the Affero General Public License v3. */";

export default defineConfig(({ mode }) => ({
  build: {
    lib: {
      entry: path.resolve("src/entries/fredrikstad-blad.ts"),
      name: "btrixFredrikstadBlad",
      formats: ["iife"],
      fileName: () => "sites/fredrikstad-blad.js",
    },
    outDir: "dist",
    emptyOutDir: false,
    minify: mode === "production" ? "esbuild" : false,
    target: "es2022",
    rollupOptions: {
      output: {
        banner,
      },
    },
  },
}));
