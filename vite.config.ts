import path from "node:path";
import { defineConfig } from "vite";

const banner =
  "/* behaviors.js is part of Webrecorder project. Copyright (C) 2021-" +
  new Date().getFullYear() +
  ", Webrecorder Software. Licensed under the Affero General Public License v3. */";

export default defineConfig(({ mode }) => ({
  build: {
    lib: {
      entry: path.resolve("index.ts"),
      name: "btrixBehaviors",
      formats: ["iife"],
      fileName: () => "behaviors.js",
    },
    outDir: "dist",
    emptyOutDir: true,
    minify: mode === "production" ? "esbuild" : false,
    target: "es2022",
    rollupOptions: {
      output: {
        banner,
      },
    },
  },
}));
