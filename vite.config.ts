import { DevToolsVite } from "@effect/ui-devtools/node";
import { plugin as htmlServer } from "@effect/ui/html/HtmlServerVite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite-plus";

const ignores = [
  "vendor/**",
  ".wiki/**",
  "supabase/**",
  "src/adapters/outbound/postgres/gen/**",
  "README.md",
  "AGENTS.md",
];

export default defineConfig({
  plugins: [
    tailwindcss(),
    htmlServer({ entry: "/src/wiring/entry.server.ts" }),
    DevToolsVite.plugin(),
  ],
  fmt: {
    ignorePatterns: ignores,
  },
  lint: {
    ignorePatterns: ignores,
  },
  test: {
    include: ["src/**/*.test.ts"],
  },
});
