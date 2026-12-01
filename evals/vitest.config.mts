import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// 앱과 같은 OLLAMA_HOST·OLLAMA_MODEL로 평가하도록 .env.local을 읽는다(없으면 route.ts 기본값).
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("../", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["evals/**/*.eval.ts"],
    testTimeout: 300_000, // 케이스 하나에 실제 모델이 30~40초 걸린다
  },
});
