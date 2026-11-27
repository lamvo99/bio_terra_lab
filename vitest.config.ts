import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

const srcDir = fileURLToPath(new URL("./src", import.meta.url));
const sanityDir = fileURLToPath(new URL("./sanity", import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      { find: /^@\/sanity$/, replacement: sanityDir },
      { find: /^@\/sanity\//, replacement: `${sanityDir}/` },
      { find: /^@\//, replacement: `${srcDir}/` },
    ],
  },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
    reporters: "default",
  },
});
