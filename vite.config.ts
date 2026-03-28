import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      // 包未在 exports 中提供 jsx-dev-runtime，Vite 依赖扫描仍会解析该子路径
      'only-jsx/jsx-dev-runtime': path.resolve(
        __dirname,
        'node_modules/only-jsx/jsx-runtime/index.js',
      ),
    },
  },
  esbuild: {
    // 转译 TSX 时不要用 dev 版自动运行时（包内无 jsxDEV）
    jsxDev: false,
  },
});
