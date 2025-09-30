import tailwindcss from "@tailwindcss/vite";
import { TanStackRouterVite } from "@tanstack/router-plugin/vite";
import viteReact from "@vitejs/plugin-react";

import { defineConfig } from "vite";

// https://vitejs.dev/config/
export default defineConfig(() => {
  const plugins = [TanStackRouterVite(), viteReact(), tailwindcss()];

  return {
    plugins,
    resolve: {
      alias: {
        "@": new URL("./src", import.meta.url).pathname,
        "@images": new URL("./src/images", import.meta.url).pathname,
      },
    },
    server: {
      proxy: {
        "/backend/api/web": {
          target: "https://petstore3.swagger.io/api/v3/",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/backend\/api\/web/, ""),
        },
      },
    },

    optimizeDeps: {
      exclude: [
        "@kubb/cli",
        "@kubb/core",
        "@kubb/plugin-client",
        "@kubb/plugin-oas",
        "@kubb/plugin-react-query",
        "@kubb/plugin-ts",
        "@kubb/plugin-zod",
      ],
    },
    build: {
      chunkSizeWarningLimit: 1100,
      rollupOptions: {
        output: {
          manualChunks: {
            react: ["react", "react-dom"],
            tanstack: [
              "@tanstack/react-query",
              "@tanstack/react-router",
              "@tanstack/react-router-devtools",
            ],
            radix: [
              "@radix-ui/react-avatar",
              "@radix-ui/react-checkbox",
              "@radix-ui/react-dialog",
              "@radix-ui/react-dropdown-menu",
              "@radix-ui/react-navigation-menu",
              "@radix-ui/react-slot",
            ],
          },
        },
        external: [
          "@kubb/cli",
          "@kubb/core",
          "@kubb/plugin-client",
          "@kubb/plugin-oas",
          "@kubb/plugin-react-query",
          "@kubb/plugin-ts",
          "@kubb/plugin-zod",
        ],
      },
    },
  };
});
