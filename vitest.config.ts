import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@hex-alsalam/domain": path.resolve(__dirname, "./packages/domain/src"),
    },
  },
  test: {
    environment: "node",
    include: [
      "packages/**/__tests__/*.test.ts",
      "apps/**/__tests__/*.test.ts",
      "tests/**/*.test.ts",
    ],
  },
});
