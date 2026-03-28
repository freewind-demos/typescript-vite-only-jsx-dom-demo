import './style.css';

/**
 * JSX 由 only-jsx 在编译期变成对 jsx/jsxs 的调用，运行时创建真实 DOM。
 * 本 Demo 不包含自研 jsx-runtime 源文件，逻辑均在 node_modules/only-jsx。
 */

function App() {
  return (
    <>
      <h1>用 JSX 写 DOM（only-jsx）</h1>
      <p class="tag">TypeScript react-jsx + npm 包 only-jsx → 原生 DOM（非 React）</p>
      <section class="card">
        <h2>说明</h2>
        <ul>
          <li>运行时来自 only-jsx，仓库内无 jsx-runtime 源码</li>
          <li>属性名与 DOM 一致：用 class、onclick 等（非 React 的 className / onClick）</li>
        </ul>
        <button
          type="button"
          class="primary"
          onclick={() => {
            window.alert('事件来自 onclick，由 only-jsx 挂到元素上');
          }}
        >
          点一下试试
        </button>
      </section>
    </>
  );
}

const root = document.querySelector<HTMLDivElement>('#app');
if (!root) throw new Error('#app missing');
root.replaceChildren(<App />);
