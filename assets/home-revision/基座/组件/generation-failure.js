import { renderStyledShadow } from './shadow-styles.js?v=1';
/** Figma 12092:116995：视频失败图标 + 生成失败，错误码由通用组件承载。 */
import './error-code.js?v=4-copy';
const stylesheet = new URL('./generation-failure.css?v=5-small-type', import.meta.url).href;
const icon = new URL('../assets/generation-failure/video-failed.svg', import.meta.url).href;
class GenerationFailure extends HTMLElement {
  static observedAttributes = ['code', 'message', 'label', 'variant', 'retry', 'icon', 'size'];
  constructor() { super(); this.attachShadow({ mode: 'open' }); }
  connectedCallback() {
    renderStyledShadow(this, `<link rel="stylesheet" href="${stylesheet}"><ty-error-code><img src="${icon}" alt="视频生成失败" /></ty-error-code><span data-label>生成失败</span><button type="button" class="btn btn--soft btn--compact" part="retry" hidden><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11a9 9 0 0 1 15.4-6.4L21 7M21 3v4h-4M21 13a9 9 0 0 1-15.4 6.4L3 17m0 4v-4h4"/></svg>重试</button>`);
    this.shadowRoot.querySelector('button').addEventListener('click', event => this.dispatchEvent(new CustomEvent('generation-retry', {bubbles:true, composed:true, detail:{code:this.getAttribute('code'),trigger:event.currentTarget}})));
    this.update();
  }
  attributeChangedCallback() { if (this.isConnected && this.shadowRoot.querySelector('ty-error-code')) this.update(); }
  update() {
    const error = this.shadowRoot.querySelector('ty-error-code');
    error.setAttribute('code', this.getAttribute('code') || 'VIDEO_GENERATION_FAILED');
    error.setAttribute('message', this.getAttribute('message') || '视频生成失败，请稍后重试。');
    const label = this.getAttribute('label') || '生成失败';
    this.shadowRoot.querySelector('[data-label]').textContent = label;
    if (this.getAttribute('icon') === 'alert') {
      // 沿用基座图标库 Remix error-warning-fill 的叹号图形。
      const symbol = document.querySelector('#app-sprite #i-alert');
      error.innerHTML = `<svg class="i status-icon" viewBox="0 0 24 24" aria-hidden="true">${symbol?.innerHTML || '<path fill="currentColor" stroke="none" d="M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22ZM11 15V17H13V15H11ZM11 7V13H13V7H11Z"/>'}</svg>`;
    } else if (this.getAttribute('icon')) {
      // 影视资产卡同款：类型线性图标 + 右下角 info 角标，图形取基座图标 sprite。
      const glyph = id => document.querySelector(`#app-sprite #i-${id}`)?.innerHTML || '';
      error.innerHTML = `<span class="type-icon" role="img"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${glyph(this.getAttribute('icon'))}</svg><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${glyph('info')}</svg></span>`;
      error.firstElementChild.setAttribute('aria-label', label);
    } else {
      error.innerHTML = `<img src="${icon}" />`;
      error.querySelector('img').alt = label;
    }
    const retry = this.shadowRoot.querySelector('button');
    retry.classList.toggle('btn--small', this.getAttribute('size') === 'small');
    retry.hidden = !this.hasAttribute('retry');
  }
}
if (!customElements.get('ty-generation-failure')) customElements.define('ty-generation-failure', GenerationFailure);
