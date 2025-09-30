import { defineConfig } from "@kubb/core";
import { pluginClient } from "@kubb/plugin-client";
import { pluginOas } from "@kubb/plugin-oas";
import { pluginReactQuery } from "@kubb/plugin-react-query";
import { pluginTs } from "@kubb/plugin-ts";
import { pluginZod } from "@kubb/plugin-zod";

export default defineConfig(() => {
  return {
    root: ".",
    input: {
      path: "./spec/openapi.yaml",
    },
    output: {
      path: "./src/gen",
    },
    plugins: [
      pluginOas(),
      pluginTs(),
      pluginZod({
        output: { path: "./zod" },
        typed: false,
      }),
      pluginClient({
        client: "axios",
        importPath: "@/lib/http/client.ts",
        dataReturnType: "full",
        parser: "zod",
      }),
      pluginReactQuery({
        output: { path: "./hooks" },
        group: { type: "tag", name: ({ group }) => `${group}Hooks` },
        parser: "zod",
        client: {
          importPath: "@/lib/http/client.ts",
          dataReturnType: "full",
        },
        query: { methods: ["get"], importPath: "@tanstack/react-query" },
        mutation: {
          methods: ["post", "put", "delete"],
          importPath: "@tanstack/react-query",
        },
      }),
    ],
  };
});
