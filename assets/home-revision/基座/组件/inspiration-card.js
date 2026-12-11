import { renderStyledShadow } from './shadow-styles.js?v=1';
import {analysisStatus, processingHref, confirmAnalysis, startAnalysis} from './analysis-flow.js?v=8-time';
/** <ty-inspiration-card>：共用记录卡片规范；status 与 cover 分别描述解析状态和封面。 */
import './generation-dots.js?v=10-label-ellipsis';
import './like-button.js?v=5-one';
import './generation-failure.js?v=6-retry-part';
import {icon as libraryIcon} from './script-breakdown-data.js?v=1';
const stylesheet = new URL('./inspiration-card.css?v=43-ph', import.meta.url).href;
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths = {
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  more: '<circle cx="12" cy="5" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="19" r="1" fill="currentColor"/>',
};
const icon = (name, className = '') => `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
const tag = (value, variant = '', size = 'inspiration-meta') => `<ty-tag${variant ? ` variant="${variant}"` : ''} size="${size}">${esc(value)}</ty-tag>`;
const statusOf = analysisStatus;
const skeleton = '<div class="record__skeleton" aria-hidden="true"><span class="record__skeleton-tags"><i></i><i></i><i></i><i></i></span><span class="record__skeleton-text"><i></i><i></i></span></div>';

export class InspirationCard extends HTMLElement {
  static observedAttributes = ['label', 'story-id', 'kind', 'market', 'tags', 'description', 'date', 'cover', 'status', 'progress', 'saved', 'href', 'likes', 'variant', 'heat-label', 'error-code', 'error-message'];
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._story = {};
    // 封面失败态的重试：记录交给 <ty-breakdown-records> 重新排队，创意灵感走解析确认
    this.shadowRoot.addEventListener('generation-retry', event => {
      event.stopPropagation();
      if (this.getAttribute('variant') === 'record') this.dispatchEvent(new CustomEvent('record-retry', {bubbles:true, composed:true, detail:{id:this.story.id}}));
      else this.analyze(event.detail?.trigger || event.target);
    });
    this.shadowRoot.addEventListener('click', async event => {
      if (event.target.closest('ty-like-button')) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      const action = event.target.closest('[data-record-action]');
      if (action) {
        this.dispatchEvent(new CustomEvent(action.dataset.recordAction === 'menu' ? 'record-menu' : 'record-open', {
          bubbles: true, composed: true, detail: { id: this.story.id, ...(action.dataset.recordAction === 'menu' ? { trigger: action } : {}) },
        }));
        return;
      }
      const trigger = event.target.closest('[data-analyze]');
      if (!trigger) return;
      event.preventDefault(); this.analyze(trigger);
    });
    this.shadowRoot.addEventListener('like-change', event => {
      event.stopPropagation();
      this.saved = event.detail.pressed;
      this.dispatchEvent(new CustomEvent('save-change', {
        bubbles: true, composed: true, detail: { id: this.story.id, saved: this.saved },
      }));
    });
    this.shadowRoot.addEventListener('error', event => {
      if (!event.target.matches('img[data-cover]')) return;
      const fallback = document.createElement('span');
      fallback.className = 'project__cover project__cover--empty project__cover--portrait';
      fallback.setAttribute('role', 'img');
      fallback.setAttribute('aria-label', '暂无封面');
      fallback.innerHTML = '<i aria-hidden="true"></i>';
      event.target.replaceWith(fallback);
    }, true);
  }
  async analyze(trigger) {
    if (this.analysisConfirmOpen) return;
    this.analysisConfirmOpen = true; trigger.setAttribute('aria-busy','true');
    try { if (await confirmAnalysis({mode:'analyze', title:this.story.title, trigger})) startAnalysis(this.story, location.href); }
    finally { this.analysisConfirmOpen = false; trigger.removeAttribute('aria-busy'); }
  }
  connectedCallback() { this.render(); }
  attributeChangedCallback(name) {
    if (name === 'saved') this.syncSaved();
    else if (this.isConnected) this.render();
  }
  set story(value) { this._story = value || {}; if (this.isConnected) this.render(); }
  get story() {
    let tags = [];
    try { const value = JSON.parse(this.getAttribute('tags') || '[]'); if (Array.isArray(value)) tags = value; } catch { /* 无效标签不影响其余内容。 */ }
    return {
      id: this.getAttribute('story-id') || '', title: this.getAttribute('label') || '',
      kind: this.getAttribute('kind') || '', market: this.getAttribute('market') || '', tags,
      description: this.getAttribute('description') || '', date: this.getAttribute('date') || '',
      cover: this.getAttribute('cover') || '', status: this.getAttribute('status') || '',
      errorCode: this.getAttribute('error-code') || '', errorMessage: this.getAttribute('error-message') || '',
      progress: Number(this.getAttribute('progress')) || 0, href: this.getAttribute('href') || '', likes: Number(this.getAttribute('likes')) || 0, heatLabel: this.getAttribute('heat-label') || '', ...this._story,
    };
  }
  get saved() { return this.hasAttribute('saved'); }
  set saved(value) { this.toggleAttribute('saved', Boolean(value)); }
  syncSaved() {
    this.shadowRoot.querySelector('ty-like-button')?.toggleAttribute('pressed', this.saved);
  }
  render() {
    const story = this.story, status = statusOf(story), ready = status === 'ready', record = this.getAttribute('variant') === 'record';
    const progress = Math.round(Math.max(0, Math.min(100, Number(story.progress) || 0)));
    // 待解析还没有封面；解析中的点阵底是半透明的，铺封面会透图
    const cover = ['pending','processing'].includes(status) ? {} : typeof story.cover === 'string' ? { src: story.cover } : (story.cover || {});
    const classes = 'project__cover project__cover--portrait';
    const media = !cover.src ? `<span class="${classes} project__cover--empty" role="img" aria-label="暂无封面"><i aria-hidden="true"></i></span>`
      : cover.viewBox ? `<svg class="${classes}" preserveAspectRatio="xMidYMid slice" viewBox="${esc(cover.viewBox)}" role="img" aria-label="${esc(story.title)}封面"><image href="${esc(cover.src)}" width="${esc(cover.width)}" height="${esc(cover.height)}"/></svg>`
      : `<img class="${classes}" data-cover src="${esc(cover.src)}" alt="${esc(story.title)}封面" loading="lazy" draggable="false">`;
    // 状态统一放封面：待解析 / 解析中 / 解析失败（已有封面图时压暗蒙版，悬停出重试）/ AI已分析
    const failure = `<ty-generation-failure icon="doc" size="small" label="解析失败" retry code="${esc(story.errorCode || 'SCRIPT_ANALYSIS_FAILED')}" message="${esc(story.errorMessage || '剧本解析失败，请重试。')}"></ty-generation-failure>`;
    const coverState = status === 'pending' ? `<span class="project__pending" role="status">${icon('clock')}<span>待解析</span></span>`
      : status === 'processing' ? `<ty-generation-dots variant="script-cover" surface size="cover" label="解析中" progress="${progress}"></ty-generation-dots>`
      : status === 'failed' ? `<span class="project__failed${cover.src ? ' project__failed--dim' : ''}">${failure}</span>`
      : '<ty-tag variant="media-status" class="cover-status">AI已分析</ty-tag>';
    // 右侧有题材 / 简介就照常显示（失败也可能已解析出一部分），没有时用骨架占位，只有解析中带扫光
    const content = `${story.tags?.length ? `<div class="record__genres">${story.tags.map(value => tag(value, '', 'inspiration-genre')).join('')}</div>` : ''}${story.description ? `<p class="record__synopsis">${esc(story.description)}</p>` : ''}`;
    const body = ready || (status === 'failed' && content) ? content : status === 'processing' ? skeleton : skeleton.replace('record__skeleton"', 'record__skeleton record__skeleton--static"');
    // 记录一行「项目 | 日期 | 创建人」：创建人只给管理员、放最后，普通用户去掉它前面不变；日期完整保留，名字过长时省略，悬停看全称
    const admin = record && Boolean(story.owner || story.project), sep = '<i class="project__sep"></i>';
    const date = story.date ? `<time${admin ? ' class="record__date"' : ''} datetime="${esc(story.date)}">${esc(story.date)}</time>` : '';
    const meta = !admin ? date : `<span class="project__meta record__meta">${[
      story.project && `<span class="record__meta-item record__meta-project" title="所属项目：${esc(story.project)}"><span>${esc(story.project)}</span></span>`,
      date,
      story.owner && `<span class="record__meta-item record__meta-owner" title="创建人：${esc(story.owner)}"><span>${esc(story.owner)}</span></span>`,
    ].filter(Boolean).join(sep)}</span>`;
    renderStyledShadow(this, `<link rel="stylesheet" href="${stylesheet}"><article class="record record--inspiration story" data-status="${status}" aria-label="${esc(story.title)}">
      ${record ? `<button type="button" class="story-link" data-record-action="open" aria-label="查看 ${esc(story.title)}"></button>` : ['pending','failed'].includes(status) ? `<button type="button" class="story-link" data-analyze aria-label="解析《${esc(story.title)}》"></button>` : status === 'processing' ? `<a class="story-link" href="${esc(processingHref(story))}" aria-label="查看《${esc(story.title)}》解析进度"></a>` : story.href ? `<a class="story-link" href="${esc(story.href)}" aria-label="查看《${esc(story.title)}》剧情介绍"></a>` : ''}
      <div class="record-media">${media}${coverState}${!record && story.heatLabel ? `<ty-tag variant="heat" class="cover-heat" aria-label="热度 ${esc(story.heatLabel)}">${libraryIcon('fire',12)}${esc(story.heatLabel)}</ty-tag>` : ''}</div>
      <div class="record__body"><div class="record__content"><div class="record__heading"><h3 title="${esc(story.title)}">${esc(story.title)}</h3><div class="record__classification">${[story.kind, story.market].filter(Boolean).map(value => tag(value, 'warning')).join('')}</div></div>
      ${body}</div>
      <footer class="record__footer${admin ? ' record__footer--meta' : ''}">${meta}${record ? `<button class="record__more" type="button" data-record-action="menu" aria-label="${esc(story.title)}的更多操作" aria-haspopup="menu" aria-expanded="false">${icon('more')}</button>` : `<ty-like-button class="save" count="${esc(story.likes)}" label="收藏《${esc(story.title)}》" pressed-label="取消收藏《${esc(story.title)}》"${this.saved ? ' pressed' : ''}></ty-like-button>`}</footer></div></article>`);
    this.syncSaved();
  }
}
if (!customElements.get('ty-inspiration-card')) customElements.define('ty-inspiration-card', InspirationCard);
