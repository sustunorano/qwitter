import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// 自動テストの設定。`npm test` で src/ 内の *.test.ts を実行します。
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: { include: ['src/**/*.test.ts'] },
});
