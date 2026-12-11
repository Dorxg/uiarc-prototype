import { renderStyledShadow } from './shadow-styles.js?v=1';
/** 创意灵感：保留已定原型的内容、双列卡片和右侧榜单；视觉继承 Core / Primitives。 */
import './date-picker.js?v=3-load-stable-1';
import './inspiration-card.js?v=48-ph';
import { icon as libraryIcon, escapeHTML, readRecords } from './script-breakdown-data.js?v=1';
import { INSPIRATION_STORIES, featuredFirst, inspirationRanking } from './inspiration-data.js?v=7-time';

const stylesheet = new URL('./inspiration.css?v=29-ph', import.meta.url).href;
const saved = new Set();
const categories = ['全部', '短剧', '漫剧', '小说'];
const rankings = ['短剧榜', '漫剧榜', '小说榜', '海外短剧榜'];
// 首页推荐的故事排在最前；其余的解析示例分散在前几屏，便于直接查看状态；每部原始剧本仍只展示一次。
const stories = INSPIRATION_STORIES.filter(story => !story.featured && story.status !== 'processing');
INSPIRATION_STORIES.filter(story => !story.featured && story.status === 'processing').forEach((story, index) => stories.splice(index * 3 + 1, 0, story));
stories.unshift(...featuredFirst(INSPIRATION_STORIES.filter(story => story.featured)));
const completedStories = () => new Set(readRecords().filter(record => record.status === 'ready').map(record => record.storyId || (record.id.startsWith('inspiration-') ? record.id.slice(12) : '')));
const paths = {
  search: '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
  calendar: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4m8-4v4M4 11h16m-12 4h4"/>',
  trophy: '<path d="M8 3h8v6a4 4 0 0 1-8 0ZM8 5H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4m-4 1v5m-4 3h8m-6-3h4"/>',
};
const icon = (name, className = '') => `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;

class Inspiration extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.category = '全部';
    this.query = '';
    this.rankingDate = '2026-08-25';
  }
  connectedCallback() {
    this.analysisAbort?.abort(); this.analysisAbort = new AbortController();
    const sync = () => this.syncAnalysisStates();
    window.addEventListener('storage',sync,{signal:this.analysisAbort.signal});
    window.addEventListener('pageshow',sync,{signal:this.analysisAbort.signal});
    if (this.shadowRoot.childElementCount) return;
    const ranking = !this.hasAttribute('no-ranking');
    renderStyledShadow(this, `
      <link rel="stylesheet" href="${stylesheet}">
      <section aria-label="创意灵感">
        <nav class="htabs__bar htabs__bar--inspiration" aria-label="灵感分类与搜索">
          <div class="htabs__side"><div class="htabs__chips">${categories.map((name, i) => `<button type="button" data-category="${name}"${i ? '' : ' class="is-on"'} aria-pressed="${!i}">${name}</button>`).join('')}</div></div>
          <div class="htabs__side htabs__side--end"><label class="htabs__search">${icon('search', 'i')}<input type="search" placeholder="请输入剧名、人物设定或剧情关键词" aria-label="搜索创意灵感"></label><button type="button" class="ghost view-all">全部</button></div>
        </nav>
        <div class="content"><div class="stories" role="region" aria-label="灵感作品" tabindex="-1"></div>${ranking ? `
          <aside class="ranking" aria-label="热力排行榜">
            <header class="ranking-heading"><h3><span class="hot">HOT!</span>热力排行榜</h3><div class="ranking-heading__meta"><span class="update">每日10:00更新</span><ty-date-picker class="ranking-date" value="${this.rankingDate}" label="选择榜单日期"></ty-date-picker></div></header>
            <div class="ranking-tabs seg seg--ranking" role="tablist" aria-label="榜单分类">${rankings.map((name, i) => `<button type="button" class="seg__item" role="tab" id="rank-${name}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${name}</button>`).join('')}</div>
            <div class="ranking-panel" role="tabpanel" aria-label="短剧榜" tabindex="0"></div>
          </aside>` : ''}
        </div>
      </section>`);
    this.renderStories();
    if (ranking) this.renderRanking('短剧榜');
    if (this.getAttribute('scroll-mode') === 'workspace') this.shadowRoot.querySelector('.stories').tabIndex = 0;
    const datePicker = this.shadowRoot.querySelector('ty-date-picker');
    datePicker?.addEventListener('change', () => {
      this.rankingDate = datePicker.value;
      this.dispatchEvent(new CustomEvent('ranking-date-change', {bubbles:true,composed:true,detail:{date:this.rankingDate,category:this.shadowRoot.querySelector('.ranking-tabs [aria-selected="true"]').textContent}}));
    });
    this.shadowRoot.querySelector('input[type="search"]').addEventListener('input', event => {
      this.query = event.target.value.trim();
      this.renderStories();
    });
    this.shadowRoot.addEventListener('save-change', event => {
      const { id, saved: selected } = event.detail;
      selected ? saved.add(id) : saved.delete(id);
    });
    this.shadowRoot.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.dataset.category) {
        this.category = button.dataset.category;
        this.shadowRoot.querySelectorAll('[data-category]').forEach(tab => {
          tab.setAttribute('aria-pressed', String(tab === button));
          tab.classList.toggle('is-on', tab === button);
        });
        this.renderStories();
      }
      if (button.classList.contains('view-all')) {
        const target = new URL('../../剧本/剧本-创意灵感.html', import.meta.url);
        target.searchParams.set('kind', this.category === '全部' ? '短剧' : this.category);
        if (this.query) target.searchParams.set('q', this.query);
        location.href = target.href;
      }
      if (button.getAttribute('role') === 'tab') this.selectRanking(button);
    });
    this.shadowRoot.querySelector('.ranking-tabs')?.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const tabs = [...this.shadowRoot.querySelectorAll('[role="tab"]')];
      const i = tabs.indexOf(event.target);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (i + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      this.selectRanking(tabs[next]);
      tabs[next].focus();
    });
  }
  disconnectedCallback() { this.analysisAbort?.abort(); }
  syncAnalysisStates() {
    const ready = completedStories();
    this.shadowRoot.querySelectorAll('ty-inspiration-card').forEach(card => {
      if (ready.has(card.story.id) && card.story.status !== 'ready') card.story = {...card.story,status:'ready',progress:100};
    });
  }
  detailHref(story) {
    const href = this.getAttribute('detail-href') || new URL('../../剧本/剧本-剧情介绍.html', import.meta.url).href;
    const target = new URL(href, document.baseURI);
    target.searchParams.delete('record');
    target.searchParams.set('story', story.id);
    return target.href;
  }
  renderStories() {
    const ready = completedStories();
    const visible = stories.filter(story => (this.category === '全部' || story.kind === this.category) && `${story.title}${story.tags.join('')}${story.description}${story.market}`.includes(this.query));
    const list = this.shadowRoot.querySelector('.stories');
    if (!visible.length) {
      list.innerHTML = '<p class="empty" role="status">暂无匹配内容</p>';
      return;
    }
    list.replaceChildren(...visible.map(story => {
      const card = document.createElement('ty-inspiration-card');
      card.story = {
        ...story,
        ...(ready.has(story.id) ? {status:'ready',progress:100} : {}),
        href: this.detailHref(story),
        cover: story.cover || '',
      };
      card.saved = saved.has(story.id);
      return card;
    }));
  }
  selectRanking(button) {
    this.shadowRoot.querySelectorAll('[role="tab"]').forEach(tab => {
      const selected = tab === button;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    this.renderRanking(button.textContent);
  }
  renderRanking(name) {
    const panel = this.shadowRoot.querySelector('.ranking-panel');
    panel.setAttribute('aria-label', name);
    panel.setAttribute('aria-labelledby', `rank-${name}`);
    const ranked = inspirationRanking(name);
    panel.innerHTML = ranked.length ? `<ol>${ranked.map((story, i) => `<li><span class="rank rank-${i + 1}" aria-label="第${i + 1}名">${i < 3 ? libraryIcon('trophy',16) : String(i + 1).padStart(2, '0')}</span><a class="rank-title" href="${escapeHTML(this.detailHref(story))}" title="${escapeHTML(story.title)}" aria-label="查看《${escapeHTML(story.title)}》剧情介绍">${escapeHTML(story.title)}</a><span class="heat">${libraryIcon('heat',14)}${escapeHTML(story.heat)}</span></li>`).join('')}</ol>` : '<p class="empty" role="status">暂无榜单数据</p>';
    panel.scrollTop = 0;
  }
}
if (!customElements.get('ty-inspiration')) customElements.define('ty-inspiration', Inspiration);
