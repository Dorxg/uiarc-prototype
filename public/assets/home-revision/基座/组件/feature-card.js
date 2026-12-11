/** 功能入口卡片。variant="primary|compact"；样式集中在组件内，继承 Core / Primitives。 */
import './feature-card-art.js?v=6';
const styles = new CSSStyleSheet();
styles.replaceSync(`
  :host { display: block; min-width: 0; container-type: inline-size; }
  * { box-sizing: border-box; }
  a {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    justify-content: center;
    text-align: center;
    align-items: center;
    gap: var(--spacing-spacing-base);
    min-width: 0;
    height: 100%;
    padding: var(--spacing-spacing-base);
    border: var(--core-borderwidth-1) solid var(--border-input);
    border-radius: var(--radius-radius-xl);
    background: var(--surface-input-surface);
    color: var(--text-secondary);
    text-decoration: none;
    -webkit-tap-highlight-color: transparent;
    font-family: var(--core-font-font-family-font-family-cn), "PingFang SC", sans-serif;
    font-size: var(--core-font-font-size-font-14);
    font-weight: var(--core-font-font-weight-regular);
    line-height: var(--core-font-line-height-font-14);
  }
  .icon { display: grid; place-items: center; flex: none; color: var(--icon-secondary-weak); }
  .visual { display: flex; align-items: center; justify-content: center; }
  ::slotted([slot="icon"]) { display: block; width: var(--spacing-spacing-l); height: var(--spacing-spacing-l); color: inherit; }
  .copy { display: flex; flex-direction: column; gap: var(--spacing-spacing-s); min-width: 0; }
  .title { color: var(--text-secondary); font-size: var(--core-font-font-size-font-14); font-weight: var(--core-font-font-weight-medium); line-height: var(--core-font-line-height-font-14); }
  .description { color: var(--text-secondary-weak-hover); font-size: var(--core-font-font-size-font-12); font-weight: var(--core-font-font-weight-regular); line-height: var(--core-font-line-height-font-12); }
  .artwork { display: none; }
  :host([variant="primary"]) .artwork.has-content { display: block; flex: none; width: clamp(calc(var(--spacing-spacing-xxl) + var(--spacing-spacing-xl)), calc(100cqi - var(--spacing-spacing-base) * 2 - var(--core-borderwidth-1) * 2 - var(--core-font-font-size-font-12) * 7 - var(--spacing-spacing-xs)), calc(var(--spacing-spacing-xxl) * 2 + var(--spacing-spacing-base))); aspect-ratio: 6 / 5; pointer-events: none; }
  :host([variant="primary"]) a.has-illustration { flex-direction: row-reverse; align-items: center; justify-content: space-between; gap: var(--spacing-spacing-xs); }
  :host([variant="primary"]) .visual.has-illustration { flex: none; justify-content: flex-start; gap: var(--spacing-spacing-s); }
  :host([variant="primary"]) a.has-illustration .copy { flex: 1; }
  ::slotted([slot="illustration"]) { display: block; width: 100%; height: 100%; }
  :host([variant="primary"]) a {
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    text-align: left;
    gap: var(--spacing-spacing-base);
    border-color: var(--border-primary-week);
    border-radius: var(--radius-radius-xl);
    background: linear-gradient(145deg, var(--surface-primary-week-select), var(--surface-primary-week) 65%, var(--surface-input-surface));
  }
  :host([variant="primary"]) .icon {
    width: calc(var(--spacing-spacing-l) + var(--spacing-spacing-base));
    height: calc(var(--spacing-spacing-l) + var(--spacing-spacing-base));
    border: var(--core-borderwidth-1) solid var(--border-primary-week);
    border-radius: var(--radius-radius-base);
    background: var(--surface-primary-week-select);
    color: var(--text-primary-weak);
  }
  :host([variant="primary"]) .icon[hidden], .icon[hidden] { display: none; }
  :host([tone="purple"]) {
    --feature-wash: var(--surface-primary-week);
    --feature-edge: var(--border-primary-week);
    --feature-ink: var(--text-primary-weak);
    --feature-focus: var(--border-border-weak-select);
  }
  :host([tone="slate"]) {
    --feature-wash: var(--surface-feature-cool-wash);
    --feature-edge: var(--border-feature-cool-edge);
    --feature-ink: var(--icon-feature-cool);
    --feature-focus: var(--icon-feature-cool);
  }
  :host([tone]) a.has-illustration {
    border-color: var(--border-input);
    background: radial-gradient(ellipse at 12% -15%, var(--feature-wash), transparent 65%), radial-gradient(ellipse at 110% 115%, var(--feature-wash), transparent 62%), linear-gradient(130deg, transparent 18%, var(--surface-input-surface) 48%, transparent 72%), linear-gradient(145deg, var(--feature-wash), var(--surface-input-surface) 68%, var(--feature-wash));
    box-shadow: none;
  }
  :host([tone]) a.has-illustration::before {
    content: "";
    position: absolute;
    inset: calc(var(--core-borderwidth-1) * -1);
    padding: var(--core-borderwidth-1);
    border-radius: inherit;
    background: linear-gradient(135deg, var(--feature-ink), var(--feature-edge) 34%, var(--border-input-pressed) 56%, var(--feature-edge) 74%, var(--feature-ink));
    -webkit-mask: linear-gradient(var(--text-text-static-white) 0 0) content-box, linear-gradient(var(--text-text-static-white) 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(var(--text-text-static-white) 0 0) content-box, linear-gradient(var(--text-text-static-white) 0 0);
    mask-composite: exclude;
    opacity: .5;
    pointer-events: none;
  }
  a:focus-visible { outline: var(--core-borderwidth-2) solid var(--border-border-weak-select); outline-offset: var(--core-borderwidth-2); }
  :host([tone]) a.has-illustration:focus-visible { outline-color: var(--feature-focus); }
  /* 手机入口只有默认和按下态，不设置 hover。 */
  a:active { background: var(--surface-input-surface-pressed); border-color: var(--border-input-pressed); }
  :host([variant="primary"]) a:active { background: var(--surface-primary-week-select); border-color: var(--border-primary-week-select); }
  :host([tone]) a.has-illustration:active { background: linear-gradient(125deg, var(--feature-wash), var(--surface-input-surface-pressed)); border-color: var(--feature-edge); }
  :host(:not([variant="primary"])) a { justify-content: flex-start; }
  /* 小卡在窄屏收紧左右内边距，上下 padding 始终保持 16。 */
  @container (max-width: 115px) {
    :host(:not([variant="primary"])) a { padding-inline: var(--spacing-spacing-s); }
  }
  /* 图文并排至少预留 80px 插图；空间不足时上下排列，避免流程图继续缩小。 */
  @container (max-width: 204px) {
    :host([variant="primary"]) .artwork.has-content { width: min(calc(var(--spacing-spacing-xxl) + var(--spacing-spacing-xl)), calc(100cqi - var(--spacing-spacing-base) * 2 - var(--core-borderwidth-1) * 2)); }
    :host([variant="primary"]) a.has-illustration { flex-direction: column; align-items: flex-start; gap: var(--spacing-spacing-s); }
    :host([variant="primary"]) a.has-illustration .copy { flex: none; width: 100%; }
  }

`);

class FeatureCard extends HTMLElement {
  static observedAttributes = ['label', 'description', 'href'];
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.adoptedStyleSheets = [styles];
    root.innerHTML = '<a><span class="visual" aria-hidden="true"><span class="icon"><slot name="icon"></slot></span><span class="artwork"><slot name="illustration"></slot></span></span><span class="copy"><span class="title"></span><span class="description"></span></span></a>';
    const slot=root.querySelector('slot[name="illustration"]');
    const sync=()=>{
      const illustrated=slot.assignedElements().length>0;
      slot.parentElement.classList.toggle('has-content',illustrated);
      root.querySelector('a').classList.toggle('has-illustration',illustrated);
      root.querySelector('.visual').classList.toggle('has-illustration',illustrated);
      root.querySelector('.icon').hidden=!root.querySelector('slot[name="icon"]').assignedElements().some(el=>!el.hasAttribute('hidden'));
    };
    root.querySelectorAll('slot').forEach(slot=>slot.addEventListener('slotchange',sync)); sync();
  }
  connectedCallback() { this.update(); }
  attributeChangedCallback() { this.update(); }
  update() {
    const anchor = this.shadowRoot.querySelector('a');
    anchor.setAttribute('href', this.getAttribute('href') || '#');
    this.shadowRoot.querySelector('.title').textContent = this.getAttribute('label') || '';
    this.shadowRoot.querySelector('.description').textContent = this.getAttribute('description') || '';
  }
}
if (!customElements.get('ty-feature-card')) customElements.define('ty-feature-card', FeatureCard);
