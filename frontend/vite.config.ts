import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

export default defineConfig({
  plugins: [react(), tailwindcss()],

  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },

  optimizeDeps: {
    include: ["fabric"],
    exclude: ["pdfjs-dist"],
  },

  build: {
    rollupOptions: {
      output: {},
    },
  },

  server: {
    port: 8098,
    proxy: {
      "/uploads": {
        target: "http://localhost:3016",
        changeOrigin: true,
      },
      "/api": {
        target: "http://localhost:3016",
        changeOrigin: true,
      },
    },
  },
});