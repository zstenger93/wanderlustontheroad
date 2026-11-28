import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { copyFile, mkdir } from "node:fs/promises";

export default defineConfig({
  base: "/wanderlustontheroad/",
  plugins: [
    vue(),
    {
      name: "static-page-entries",
      async closeBundle() {
        for (const page of ["gallery", "aboutme"]) {
          await mkdir("dist/" + page, { recursive: true });
          await copyFile("dist/index.html", "dist/" + page + "/index.html");
        }
      },
    },
  ],
});
