/** <ty-like-button>：全站唯一的收藏按钮（首页 Tab 卡片同款，样式在 like.css）。
 *  只有两种：带 count 显示数字；icon-only 只显示心形（32 圆）。点亮时自带心跳 + 散点动效，取消不播。
 *  点击后自己切换 pressed，并派发 like-change { pressed }（bubbles + composed）。不要另写收藏按钮。 */
const CSS = new URL('./like.css?v=3-one', import.meta.url).href;
const HEART = '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" />';

// 样式跟着组件走：所在文档或 shadow root 里没有就挂一份 like.css
const ensureCss = (root) => {
  const host = root instanceof ShadowRoot ? root : document.head;
  if (host.querySelector('link[data-ty-like]')) return;
  const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: CSS });
  link.dataset.tyLike = '';
  host.prepend(link);
};

const pop = (btn) => {
  const svg = btn.querySelector(':scope > svg');
  if (!svg || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  btn.classList.remove('ty-like-beat');
  void btn.offsetWidth;
  btn.classList.add('ty-like-beat');
  const b = btn.getBoundingClientRect();
  const s = svg.getBoundingClientRect();
  const burst = document.createElement('span');
  burst.className = 'ty-burst';
  burst.style.cssText = `left:${s.left - b.left - btn.clientLeft + s.width / 2}px;top:${s.top - b.top - btn.clientTop + s.height / 2}px`;
  btn.append(burst);
  setTimeout(() => { burst.remove(); btn.classList.remove('ty-like-beat'); }, 800);
};

class LikeButton extends HTMLElement {
  static observedAttributes = ['pressed', 'count', 'label', 'pressed-label', 'icon-only'];
  connectedCallback() {
    ensureCss(this.getRootNode());
    if (!this.btn) {
      this.innerHTML = `<button type="button" class="like"><svg viewBox="0 0 24 24" aria-hidden="true">${HEART}</svg><span class="like__n"></span></button>`;
      this.btn = this.firstElementChild;
      this.btn.addEventListener('click', () => {
        const on = !this.hasAttribute('pressed');
        this.toggleAttribute('pressed', on);
        if (on) pop(this.btn);
        this.dispatchEvent(new CustomEvent('like-change', { bubbles: true, composed: true, detail: { pressed: on } }));
      });
    }
    this.update();
  }
  attributeChangedCallback() { this.update(); }
  update() {
    if (!this.btn) return;
    const pressed = this.hasAttribute('pressed');
    const iconOnly = this.hasAttribute('icon-only');
    this.btn.classList.toggle('like--icon', iconOnly);
    this.btn.setAttribute('aria-pressed', String(pressed));
    this.btn.setAttribute('aria-label', pressed ? (this.getAttribute('pressed-label') || '取消收藏') : (this.getAttribute('label') || '收藏'));
    const n = this.btn.querySelector('.like__n');
    n.hidden = iconOnly;
    n.textContent = Math.max(0, Number(this.getAttribute('count')) || 0) + (pressed ? 1 : 0);
  }
}
if (!customElements.get('ty-like-button')) customElements.define('ty-like-button', LikeButton);
