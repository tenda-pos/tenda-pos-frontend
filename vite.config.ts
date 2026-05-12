import { readFileSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

const packageJson = JSON.parse(
  readFileSync(new URL("./package.json", import.meta.url), "utf8"),
);
const appVersion = packageJson.version;
const buildDate = new Date().toISOString().split("T")[0];
const buildTimestamp = new Date().toISOString();

// https://vitejs.dev/config/
export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(appVersion),
    __BUILD_DATE__: JSON.stringify(buildDate),
    __BUILD_TIMESTAMP__: JSON.stringify(buildTimestamp),
  },
  plugins: [vue()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    port: 3000,
    host: true,
    allowedHosts: [".onrender.com"],
    proxy: {
      "/api": {
        target: "http://localhost:4000",
        changeOrigin: true,
        secure: false,
      },
    },
  },
  build: {
    target: "esnext",
    minify: "terser",
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: (id: string) => {
          if (!id.includes("node_modules")) {
            return undefined;
          }

          if (
            id.includes("vue") ||
            id.includes("vue-router") ||
            id.includes("pinia")
          ) {
            return "vendor";
          }

          if (id.includes("@vueuse/core") || id.includes("vee-validate")) {
            return "ui";
          }

          if (
            id.includes("axios") ||
            id.includes("zod") ||
            id.includes("dexie")
          ) {
            return "utils";
          }

          return "vendor";
        },
      },
    },
  },
});
