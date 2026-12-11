import { renderStyledShadow } from './shadow-styles.js?v=1';
/** 图片 / 视频生成与解析的统一点阵状态。label / progress 可选；无参数只显示动画。 */
import {icon, escapeHTML as esc} from './script-breakdown-data.js?v=1';
const stylesheet = new URL('./generation-dots.css?v=14-label-ellipsis', import.meta.url).href;
const GLOWS = [
  { ax: 0.42, ay: 0.38, fx: 0.29, fy: 0.37, px: 0, py: 1.2, r: 0.14 },
  { ax: 0.4, ay: 0.4, fx: 0.21, fy: 0.17, px: 2.1, py: 4.0, r: 0.12 },
  { ax: 0.36, ay: 0.42, fx: 0.15, fy: 0.23, px: 4.4, py: 2.6, r: 0.16 }
];
class GenerationDots extends HTMLElement {
  static observedAttributes = ['label', 'progress', 'description', 'hint', 'seed', 'variant', 'task-label', 'steps', 'active-step'];
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.calm = matchMedia('(prefers-reduced-motion: reduce)');
    this.draw = this.draw.bind(this);
    this.restart = () => {
      cancelAnimationFrame(this.frame);
      const visible = this.isConnected && this.inView && !document.hidden;
      this.toggleAttribute('data-motion-paused', !visible);
      // 小封面沿用三组漂移光团的点阵动画；全页解析任务卡不参与 canvas 绘制。
      this.frame = visible && !['asset-analysis','script-progress'].includes(this.getAttribute('variant')) ? requestAnimationFrame(this.draw) : 0;
    };
  }
  connectedCallback() {
    this.inView = true;
    this.renderContent();
    this.resize = new ResizeObserver(this.restart);
    this.resize.observe(this);
    this.theme = new MutationObserver(this.restart);
    this.theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    this.intersection = new IntersectionObserver(([entry]) => { this.inView = entry.isIntersecting; this.restart(); });
    this.intersection.observe(this);
    this.calm.addEventListener('change', this.restart);
    document.addEventListener('visibilitychange', this.restart);
    this.restart();
  }
  renderContent() {
    const focus = this.getAttribute('variant') === 'script-progress';
    const copy = `<div class="copy" hidden><span class="pill" hidden><svg class="spinner" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg><span data-label></span><b data-progress aria-hidden="true"></b></span><strong data-description hidden></strong>${focus ? '' : '<small data-hint hidden></small>'}</div>`;
    const head = `<header class="job__head"><span class="job__icon">${icon('doc')}</span><span class="job__name" data-job-name></span><span class="job__state" data-job-state></span></header>`;
    const steps = `<ol class="analysis-steps" aria-label="解析阶段" hidden></ol>`;
    const meter = `<div class="job__progress"><span class="job__bar" role="progressbar" aria-label="剧本解析进度" aria-valuemin="0" aria-valuemax="100" data-job-progress><i></i></span><b data-meter-value><span data-meter-number></span><span class="meter-unit">%</span></b></div>`;
    renderStyledShadow(this, `<link rel="stylesheet" href="${stylesheet}"><canvas aria-hidden="true"></canvas>${focus ? `<article class="analysis-job job script-panel is-running" aria-label="剧本解析进度" hidden>${head}<div class="script-panel__body">${steps}<div class="script-panel__detail">${copy}${meter}</div></div><footer class="script-panel__footer">${icon('clock',14)}<small data-hint hidden></small></footer></article>` : `${copy}<article class="analysis-job job is-running" hidden>${head}${steps}${meter}</article>`}`);
    this.canvas = this.shadowRoot.querySelector('canvas'); this.stepsKey = null;
    this.syncText();
    this.shadowRoot.querySelector('link').addEventListener('load',this.restart,{once:true});
  }
  disconnectedCallback() {
    cancelAnimationFrame(this.frame);
    this.resize?.disconnect(); this.theme?.disconnect(); this.intersection?.disconnect();
    this.calm.removeEventListener('change', this.restart);
    document.removeEventListener('visibilitychange', this.restart);
    this.frame = 0;
  }
  attributeChangedCallback(name) { if (name === 'seed') this.restart(); else { if (name === 'variant' && this.canvas) this.renderContent(); else this.syncText(); if (name === 'variant') this.restart(); } }
  syncText() {
    if (!this.canvas) return;
    const label = this.getAttribute('label') || '', description = this.getAttribute('description') || '', hint = this.getAttribute('hint') || '';
    const raw = this.getAttribute('progress'), value = raw?.trim() ? Number(raw) : NaN;
    const hasProgress = Number.isFinite(value), visible = Boolean(label || description || hint || hasProgress);
    const root = this.shadowRoot;
    const focus = this.getAttribute('variant') === 'script-progress', asset = focus || this.getAttribute('variant') === 'asset-analysis', progress = Math.round(Math.max(0,Math.min(100,value || 0)));
    const job = root.querySelector('.analysis-job');
    job.hidden = !asset || !hasProgress;
    const stage = this.syncSteps(progress,asset);
    if (asset && hasProgress) {
      job.classList.toggle('is-done',progress === 100); job.classList.toggle('is-running',progress < 100);
      root.querySelector('[data-job-name]').textContent = this.getAttribute('task-label') || '剧本解析';
      const state = progress === 100 ? 'done' : stage === 0 ? 'reading' : 'running';
      if (job.dataset.state !== state) {
        root.querySelector('[data-job-state]').innerHTML = focus ? `<span class="script-status-dot" aria-hidden="true"></span>${state === 'done' ? '已完成' : '处理中'}` : `${icon(state === 'done' ? 'ok-fill' : 'loader',14)}${state === 'done' ? '已完成' : state === 'reading' ? '读取中' : '解析中'}`;
        job.dataset.state = state;
      }
      root.querySelector('[data-job-progress]').setAttribute('aria-valuenow', progress);
      const fill = root.querySelector('.job__bar i');
      fill.style.width = focus ? '100%' : `${progress}%`;
      fill.style.transform = focus ? `scaleX(${progress/100})` : '';
      root.querySelector('[data-meter-number]').textContent = progress;
    }
    root.querySelector('.copy').hidden = !visible;
    root.querySelector('.pill').hidden = !label && !hasProgress;
    for (const [name, text] of [['label',label],['progress',hasProgress ? `${Math.round(Math.max(0,Math.min(100,value)))}%` : ''],['description',description],['hint',hint]]) {
      const node = root.querySelector(`[data-${name}]`); node.hidden = !text; node.textContent = text;
    }
    const footer = root.querySelector('.script-panel__footer'); if (footer) footer.hidden = !hint;
    this.setAttribute('aria-hidden', String(!visible));
    if (visible) { this.setAttribute('role','status'); this.setAttribute('aria-label',label || description || '生成中'); }
    else { this.removeAttribute('role'); this.removeAttribute('aria-label'); }
  }
  syncSteps(progress,asset) {
    const list = this.shadowRoot.querySelector('.analysis-steps');
    let steps = [];
    try { const value = JSON.parse(this.getAttribute('steps') || '[]'); if (Array.isArray(value)) steps = value.filter(item => typeof item === 'string').slice(0,6); } catch {}
    list.hidden = !asset || !steps.length;
    if (list.hidden) return -1;
    const key = JSON.stringify(steps), active = Math.max(0,Math.min(steps.length-1,Number(this.getAttribute('active-step')) || 0));
    if (this.stepsKey !== key || list.children.length !== steps.length) {
      list.innerHTML = steps.map(label => `<li class="analysis-step"><span class="analysis-step__dot" aria-hidden="true"></span><span class="analysis-step__label" title="${esc(label)}">${esc(label)}</span><span class="analysis-step__caption"></span></li>`).join('');
      this.stepsKey = key;
    }
    [...list.children].forEach((step,index) => {
      const state = progress === 100 || index < active ? 'done' : index === active ? 'current' : 'waiting';
      if (step.dataset.state === state) return;
      step.dataset.state = state; step.className = `analysis-step is-${state}`;
      step.querySelector('.analysis-step__dot').innerHTML = state === 'done' ? icon('check',14) : state === 'current' ? icon('loader',14) : index+1;
      step.querySelector('.analysis-step__caption').textContent = state === 'done' ? '已完成' : state === 'current' ? '进行中' : '等待中';
      if (state === 'current') step.setAttribute('aria-current','step'); else step.removeAttribute('aria-current');
    });
    return active;
  }
  draw(now) {
    if (!this.isConnected || !this.inView || document.hidden) { this.frame = 0; return; }
    const cv = this.canvas, w = cv.clientWidth, h = cv.clientHeight;
    if (w && h) {
      const dpr = devicePixelRatio || 1;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      const ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = getComputedStyle(cv).color;
      const speed = this.getAttribute('variant') === 'script-cover' ? 3 : 1;
      const t = this.calm.matches ? 0 : now / 1000 * speed, n = Number(this.getAttribute('seed')) || 0, span = Math.max(w, h);
      const glows = GLOWS.map(g => ({
        x: w * (0.5 + g.ax * Math.sin(t * g.fx + g.px + n * 1.7)),
        y: h * (0.5 + g.ay * Math.sin(t * g.fy + g.py + n * 2.3)),
        s: 1 / (2 * (g.r * span) ** 2)
      }));
      for (let y = 4.5; y < h; y += 9) for (let x = 4.5; x < w; x += 9) {
        let e = Math.min(1, glows.reduce((sum, g) => sum + Math.exp(-((x - g.x) ** 2 + (y - g.y) ** 2) * g.s), 0));
        e = e * e * (3 - 2 * e);
        ctx.globalAlpha = 0.2 + e * 0.6;
        ctx.beginPath(); ctx.arc(x, y, 0.55 + e * 0.6, 0, Math.PI * 2); ctx.fill();
      }
    }
    this.frame = this.calm.matches ? 0 : requestAnimationFrame(this.draw);
  }
}
if (!customElements.get('ty-generation-dots')) customElements.define('ty-generation-dots', GenerationDots);
