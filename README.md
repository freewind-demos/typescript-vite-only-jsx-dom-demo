# TypeScript + Vite：JSX 写 DOM（only-jsx）

## 简介

这个 Demo 演示在不引入 React 的前提下，用 TypeScript 的 `react-jsx` 语法写界面，**运行时完全依赖 npm 包 [only-jsx](https://www.npmjs.com/package/only-jsx)**：仓库里**没有**自研的 `jsx-runtime.tsx` / `jsx-dev-runtime.tsx`，只在 `package.json` 里声明依赖。

## 快速开始

### 环境要求

Node.js 18+，本机已安装 pnpm。

### 运行

```bash
cd typescript-vite-only-jsx-dom-demo
pnpm install
pnpm dev
```

生产构建与预览：

```bash
pnpm build
pnpm preview
```

## 概念讲解

### 第一部分：为什么用 only-jsx

社区里「给 TypeScript `jsx: "react-jsx"` 提供 `jsxImportSource`」、且专门把 JSX 落到**原生 DOM** 的包不多。[only-jsx](https://github.com/only-jsx/jsx-runtime) 提供 `only-jsx/jsx-runtime`（导出 `jsx`、`jsxs`、`Fragment` 等），与官方自动 JSX 运行时约定一致，安装后把 `jsxImportSource` 设为 `"only-jsx"` 即可。

该包**当前只发布 `jsx-runtime` 子路径**，没有单独的 `jsx-dev-runtime`。因此在本 Demo 的 `vite.config.ts` 里做两件事：一是关闭 esbuild 的「开发版自动运行时」（`esbuild.jsxDev: false`），让转译结果走 `jsx` 而非 `jsxDEV`；二是为 `only-jsx/jsx-dev-runtime` 配 `resolve.alias` 指向包内的 `jsx-runtime` 入口，否则 Vite 做依赖预构建扫描时会按子路径解析并报「未在 exports 中导出」。

### 第二部分：tsconfig 怎么配

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "only-jsx"
  }
}
```

编译器会把 JSX 变成对 `only-jsx/jsx-runtime` 里函数的调用，不需要安装 React。

### 第三部分：和「迷你自研 runtime」Demo 在写法上的差别

only-jsx 对属性的处理更接近 DOM：非函数属性会走 `setAttribute`，函数属性会赋给 DOM 属性。因此更稳妥的写法是使用 HTML 常见名字，例如用 **`class`** 而不是 `className`，用 **`onclick`** 而不是 `onClick`（若写 `className`，可能被当成普通属性名设到元素上，而不是 `class`）。

### 第四部分：如何把根节点挂到页面

`only-jsx` 不负责「挂载 API」，得到的是 `Node`（例如 `DocumentFragment` 或 `HTMLElement`）。本 Demo 在入口里对容器调用：

```ts
root.replaceChildren(<App />);
```

与「自己写 `render(node, container)`」等价，只是命名来自浏览器原生 API。

## 完整示例

**`src/main.tsx`（节选）**

```tsx
import './style.css';

function App() {
  return (
    <>
      <h1>用 JSX 写 DOM（only-jsx）</h1>
      <section class="card">
        <button type="button" class="primary" onclick={() => window.alert('ok')}>
          点一下试试
        </button>
      </section>
    </>
  );
}

const root = document.querySelector<HTMLDivElement>('#app');
if (!root) throw new Error('#app missing');
root.replaceChildren(<App />);
```

**`vite.config.ts` 中与 only-jsx 相关的唯一必要配置：**

```ts
export default defineConfig({
  esbuild: {
    jsxDev: false,
  },
});
```

## 注意事项

- only-jsx 的周下载量不大，若用于生产项目请先评估维护与行为是否符合预期。
- 若将来该包补齐 `jsx-dev-runtime` 并导出 `jsxDEV`，可以再考虑打开 `jsxDev` 以使用开发版运行时（需以包文档为准）。

## 完整讲解（中文）

这个 Demo 想说明两件事。

第一，**「JSX 转 DOM」不必自己维护一份 runtime 源码**。只要有一个包在 `node_modules` 里实现了 `jsx` / `jsxs` / `Fragment`，并把路径挂在 `jsxImportSource` 上，你的业务代码里就可以只写组件和页面，runtime 随依赖安装而来。这里选用的是 only-jsx，同类目的包在 npm 上不算多，选型时以是否兼容 `react-jsx`、是否仍维护、文档是否清晰为准。

第二，**接第三方 runtime 时要对齐工具链细节**。即便设置了 `esbuild.jsxDev: false`，Vite 对依赖做预构建扫描时仍可能去解析 `only-jsx/jsx-dev-runtime`；而该包未在 `package.json` 的 `exports` 里声明这一子路径，会报错。本仓库用 `resolve.alias` 把该子路径指到包内真实的 `jsx-runtime` 文件，同时保留 `jsxDev: false`，避免转译结果去要包内不存在的 `jsxDEV`。这是在「不 fork 包、不在仓库里再写一层 dev runtime」的前提下常用的办法；若该包将来提供正式的 `jsx-dev-runtime`，可按上游文档简化配置。

第三，**不同 runtime 的属性约定可能和 React 不一致**。React 里习惯 `className` 和 `onClick`；only-jsx 更接近 DOM 属性命名，本 Demo 在注释和示例里用 `class` 与 `onclick`，避免样式和事件绑不上的问题。

按上面步骤安装依赖并执行 `pnpm dev`，浏览器里应能看到标题、说明列表和按钮；点击按钮会弹出提示。若你更关心「从底层理解 JSX 如何变成 `createElement`」而不是依赖社区包，可以去看自研极简 runtime 的 Demo；若你更关心「尽量少写胶水代码、直接依赖现成包」，以本 Demo 为准即可。
