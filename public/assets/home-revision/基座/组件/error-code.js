import { renderStyledShadow } from './shadow-styles.js?v=1';
/** 通用错误码浮层：沿用资产库 / 分集页的错误信息样式，可悬停、聚焦与复制。 */
const stylesheet = new URL('./error-code.css?v=3-copy', import.meta.url).href;
class ErrorCode extends HTMLElement {
  static observedAttributes = ['code', 'message'];
  constructor() {
    super(); this.attachShadow({ mode: 'open' });
    this.deferClose = () => { clearTimeout(this.closeTimer); this.closeTimer = setTimeout(() => { if (!this.matches(':hover') && !this.shadowRoot.activeElement) this.close(); }, 150); };
    this.keepOpen = () => clearTimeout(this.closeTimer);
    this.outside = event => { if (!event.composedPath().includes(this)) this.close(); };
    this.reposition = () => { if (this.panel?.matches(':popover-open')) this.position(); };
    this.onScroll = () => this.reposition();
  }
  connectedCallback() {
    renderStyledShadow(this, `<link rel="stylesheet" href="${stylesheet}">
      <button type="button" class="trigger" aria-label="查看生成失败错误码" aria-haspopup="dialog" aria-expanded="false" aria-controls="error-panel"><slot></slot></button>
      <section class="err" id="error-panel" popover="manual" role="dialog" aria-label="错误码详情">
        <div class="details"><p class="code"></p><p class="message"></p></div>
        <button type="button" class="copy" aria-label="复制错误码"><span class="copy-icon" aria-hidden="true"></span><span class="copy-label" aria-live="polite">复制</span></button>
      </section>`);
    this.trigger = this.shadowRoot.querySelector('.trigger'); this.panel = this.shadowRoot.querySelector('.err');
    const hover = () => { if (!this.panel.matches(':popover-open')) this.open(); else this.keepOpen(); };
    this.trigger.addEventListener('pointerover', hover);
    this.trigger.addEventListener('pointermove', hover);
    this.trigger.addEventListener('pointerleave', this.deferClose);
    this.trigger.addEventListener('focus', () => { if (!this.skipFocus) this.open(); });
    this.trigger.addEventListener('click', event => { event.stopPropagation(); this.open(); this.shadowRoot.querySelector('.copy').focus(); });
    this.panel.addEventListener('pointerenter', this.keepOpen);
    this.panel.addEventListener('pointerleave', this.deferClose);
    this.panel.addEventListener('focusin', this.keepOpen);
    this.panel.addEventListener('click', event => event.stopPropagation());
    this.shadowRoot.addEventListener('focusout', this.deferClose);
    this.shadowRoot.addEventListener('keydown', event => {
      if (event.key === 'Escape' && this.panel.matches(':popover-open')) { event.preventDefault(); event.stopPropagation(); this.close(true); }
    });
    this.shadowRoot.querySelector('.copy').addEventListener('click', () => this.copy());
    this.shadowRoot.querySelector('link').addEventListener('load', this.reposition);
    addEventListener('pointerdown', this.outside);
    addEventListener('resize', this.reposition);
    addEventListener('scroll', this.onScroll, { capture: true, passive: true });
    this.update();
  }
  disconnectedCallback() {
    clearTimeout(this.closeTimer); clearTimeout(this.copyTimer);
    removeEventListener('pointerdown', this.outside);
    removeEventListener('resize', this.reposition);
    removeEventListener('scroll', this.onScroll, { capture: true });
  }
  attributeChangedCallback() { if (this.isConnected && this.panel) this.update(); }
  update() {
    this.shadowRoot.querySelector('.code').textContent = `错误码：${this.getAttribute('code') || 'UNKNOWN_ERROR'}`;
    const message = this.shadowRoot.querySelector('.message');
    message.textContent = this.getAttribute('message') || ''; message.hidden = !message.textContent;
    this.reposition();
  }
  open() {
    this.keepOpen();
    if (!this.panel.matches(':popover-open')) this.panel.showPopover();
    this.trigger.setAttribute('aria-expanded', 'true'); this.position();
  }
  position() {
    const r = this.trigger.getBoundingClientRect(), box = this.panel.getBoundingClientRect();
    const gap = parseFloat(getComputedStyle(this).getPropertyValue('--spacing-spacing-s')) || 8;
    const left = Math.max(gap, Math.min(r.left + (r.width - box.width) / 2, innerWidth - box.width - gap));
    const preferred = r.top - box.height - gap >= gap ? r.top - box.height - gap : r.bottom + gap;
    this.panel.style.left = `${left}px`; this.panel.style.top = `${Math.max(gap, Math.min(preferred, innerHeight - box.height - gap))}px`;
  }
  close(restoreFocus = false) {
    this.keepOpen();
    if (this.panel?.matches(':popover-open')) this.panel.hidePopover();
    this.trigger?.setAttribute('aria-expanded', 'false');
    if (restoreFocus) { this.skipFocus = true; this.trigger.focus({ preventScroll: true }); queueMicrotask(() => { this.skipFocus = false; }); }
  }
  async copy() {
    const text = this.getAttribute('code') || 'UNKNOWN_ERROR', label = this.shadowRoot.querySelector('.copy-label');
    let textarea;
    try {
      try { await navigator.clipboard.writeText(text); }
      catch {
        textarea = document.createElement('textarea'); textarea.value = text; textarea.readOnly = true;
        textarea.style.cssText = 'position:fixed;left:-9999px;'; document.body.append(textarea); textarea.select();
        if (!document.execCommand('copy')) throw new Error('copy unavailable');
      }
      label.textContent = '已复制';
      this.dispatchEvent(new CustomEvent('error-code-copy', { detail: { code: text }, bubbles: true, composed: true }));
    } catch { label.textContent = '复制失败'; }
    finally { textarea?.remove(); }
    clearTimeout(this.copyTimer); this.copyTimer = setTimeout(() => { label.textContent = '复制'; }, 2000);
  }
}
customElements.define('ty-error-code', ErrorCode);
