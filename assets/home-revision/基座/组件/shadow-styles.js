/** Shadow 样式加载就绪后再展示内容；复用已加载的 link，局部更新不重复隐藏。 */
const roots = new WeakMap();

export function renderStyledShadow(host, markup) {
  const root = host.shadowRoot;
  let state = roots.get(root);
  if (!state) {
    state = { links: new Map(), version: 0 };
    roots.set(root, state);
  }
  const version = ++state.version;
  const template = document.createElement('template');
  template.innerHTML = markup;
  const current = new Set();
  const pending = [];
  for (const link of template.content.querySelectorAll('link[rel="stylesheet"]')) {
    const href = link.href;
    current.add(href);
    let entry = state.links.get(href);
    if (entry) link.remove();
    else {
      entry = { node: link, loaded: false };
      entry.ready = new Promise(resolve => {
        const finish = () => { entry.loaded = true; resolve(); };
        link.addEventListener('load', finish, { once: true });
        // 加载失败也结束等待，避免组件永久不可见。
        link.addEventListener('error', finish, { once: true });
      });
      state.links.set(href, entry);
    }
    if (!entry.loaded) pending.push(entry.ready);
  }
  for (const [href, entry] of state.links) {
    if (!current.has(href)) { entry.node.remove(); state.links.delete(href); }
  }
  const kept = new Set([...state.links.values()].map(entry => entry.node));
  for (const node of [...root.childNodes]) if (!kept.has(node)) node.remove();
  let guard;
  if (pending.length) {
    guard = document.createElement('style');
    guard.textContent = ':host { visibility: hidden !important; } :host * { visibility: hidden !important; }';
    root.append(guard);
    host.setAttribute('data-styles-loading', '');
  } else host.removeAttribute('data-styles-loading');
  root.append(template.content);
  Promise.all(pending).then(() => {
    if (state.version !== version) return;
    guard?.remove();
    host.removeAttribute('data-styles-loading');
  });
}
