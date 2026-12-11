/** 资源获取、待解析确认与解析中页面共用的交互和路由。 */
import {escapeHTML as esc, icon, readRecords, writeRecords, recordDate} from './script-breakdown-data.js?v=1';
import './generation-dots.js?v=10-label-ellipsis';
import {findInspirationStory} from './inspiration-data.js?v=7-time';
const CSS = new URL('./analysis-flow.css?v=6', import.meta.url).href;
const PROCESSING = new URL('../../剧本/剧本-解析中.html', import.meta.url);
const HOME = new URL('../../剧本/剧本首页.html', import.meta.url);
export const analysisStatus = story => ['pending','processing','ready','failed'].includes(story.status) ? story.status : story.analyzed === false ? 'pending' : 'ready';
export function analysisBackHref(value) {
  try { const url = new URL(value || HOME.href, location.href); return url.origin === location.origin ? url.href : HOME.href; } catch { return HOME.href; }
}
export function analysisRecord(story = {}) {
  return {id:story.analysisId || (story.id ? `inspiration-${story.id}` : `analysis-${crypto.randomUUID()}`), title:String(story.title || '').trim(), type:story.type || story.kind || '短剧', market:story.market || '国内', date:story.date || recordDate(), status:'processing', progress:Math.round(Math.max(0, Math.min(99, Number(story.progress ?? 24) || 0))), tags:Array.isArray(story.tags) ? story.tags : [], synopsis:story.synopsis || story.description || '', storyId:findInspirationStory(story.storyId || story.id)?.id, cover:typeof story.cover === 'string' ? story.cover : '', source:'local', ...(Array.isArray(story.files) ? {files:story.files} : {})};
}
export function processingHref(story, backHref = location.href) {
  const record = analysisRecord(story), url = new URL(PROCESSING);
  for (const key of ['id','title','type','market','date','progress']) url.searchParams.set(key, record[key]);
  if (record.storyId) url.searchParams.set('story',record.storyId);
  url.searchParams.set('from', analysisBackHref(backHref));
  return url.href;
}
export function startAnalysis(story, backHref = location.href) {
  const record = analysisRecord(story);
  try { const records = readRecords(); writeRecords([record, ...records.filter(item => item.id !== record.id)]); } catch { /* 路由同时携带展示数据，存储不可用时仍能查看当前状态。 */ }
  location.href = processingHref({...record, analysisId:record.id}, backHref);
}

class AnalysisConfirm extends HTMLElement {
  constructor() { super(); this.attachShadow({mode:'open'}); }
  connectedCallback() {
    this.shadowRoot.innerHTML = `<link rel="stylesheet" href="${CSS}"><dialog class="modal modal--analysis-confirm" aria-labelledby="confirm-title" aria-describedby="confirm-description confirm-warning"><header class="modal__head"><h2 class="modal__title" id="confirm-title"></h2><button type="button" class="modal__close" data-close aria-label="关闭">${icon('close')}</button></header><div class="modal__body"><p class="modal__desc" id="confirm-description"></p><p class="confirm-warning" id="confirm-warning" hidden></p></div><footer class="modal__foot"><button type="button" class="modal__btn" data-close>取消</button><button type="button" class="modal__btn modal__btn--strong" data-confirm></button></footer></dialog>`;
    this.dialog = this.shadowRoot.querySelector('dialog');
    this.shadowRoot.addEventListener('click', event => {
      if (event.target.closest('[data-close]')) this.dialog.close('cancel');
      if (event.target.closest('[data-confirm]')) this.dialog.close('confirm');
    });
    this.dialog.addEventListener('click', event => { const rect = this.dialog.getBoundingClientRect(); if (event.target === this.dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) this.dialog.close('cancel'); });
    this.dialog.addEventListener('close', () => this.finish(this.dialog.returnValue === 'confirm'));
  }
  async open({mode = 'resource', title = '', trigger} = {}) {
    this.opener = trigger || document.activeElement;
    const resource = mode === 'resource', root = this.shadowRoot;
    root.querySelector('#confirm-title').innerHTML = `<span class="modal__status modal__status--${resource ? 'info' : 'warning'}" aria-hidden="true">${icon('info',20)}</span>${resource ? '资源获取确认' : '是否解析该内容'}`;
    root.querySelector('#confirm-description').textContent = resource ? '此资源来源于网络共享资源' : title;
    root.querySelector('#confirm-warning').hidden = !resource;
    root.querySelector('#confirm-warning').textContent = resource ? '内容可能受版权保护，请确认是否获取内容' : '';
    root.querySelector('[data-confirm]').textContent = resource ? '确认获取' : '确认解析';
    const link = root.querySelector('link');
    if (!link.sheet) await new Promise(resolve => { link.addEventListener('load', resolve, {once:true}); link.addEventListener('error', resolve, {once:true}); });
    if (!this.isConnected) return false;
    return new Promise(resolve => {
      this.resolve = resolve;
      this.previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden'; this.locked = true;
      this.dialog.returnValue = ''; this.dialog.showModal();
      root.querySelector('.modal__foot [data-close]').focus();
    });
  }
  finish(confirmed = false) {
    if (this.locked) { document.body.style.overflow = this.previousOverflow; this.locked = false; }
    if (this.opener?.isConnected) this.opener.focus({preventScroll:true});
    this.opener = null; const resolve = this.resolve; this.resolve = null; resolve?.(confirmed);
  }
  disconnectedCallback() { this.finish(false); }
}
if (!customElements.get('ty-analysis-confirm')) customElements.define('ty-analysis-confirm', AnalysisConfirm);
export async function confirmAnalysis(options) {
  const element = document.createElement('ty-analysis-confirm');
  let context = options?.trigger;
  while (context) {
    const themed = context.closest?.('[data-theme]');
    if (themed) { element.setAttribute('data-theme',themed.getAttribute('data-theme')); break; }
    context = context.getRootNode?.().host;
  }
  document.body.append(element);
  try { return await element.open(options); } finally { element.remove(); }
}

const PREVIEW_DURATION = 5000;
const phaseFor = progress => progress >= 100 ? 2 : progress < 20 ? 0 : 1;
const PHASES = [
  {label:'剧本读取中',description:'正在读取剧本内容，请稍候…'},
  {label:'正在解析中',description:'正在分析人物、情节与剧本结构…'},
  {label:'解析完成',description:'正在打开剧本详情…'}
];
class AnalysisProgress extends HTMLElement {
  constructor() { super(); this.attachShadow({mode:'open'}); }
  connectedCallback() {
    this.abort?.abort(); this.abort = new AbortController();
    const params = new URLSearchParams(location.search), id = params.get('id');
    const existing = id && readRecords().find(item => item.id === id);
    const story = findInspirationStory(params.get('story') || (id?.startsWith('inspiration-') ? id.slice(12) : ''));
    this.record = this._data || existing || {id:id || `analysis-${crypto.randomUUID()}`, storyId:story?.id, title:params.get('title') || story?.title || '末日游戏：庇护所是瞭望塔', type:params.get('type') || story?.kind || '短剧', market:params.get('market') || story?.market || '国内', date:params.get('date') || recordDate(), progress:params.has('progress') ? Number(params.get('progress')) : 0, tags:story?.tags || [], synopsis:story?.description || '', status:'processing', source:'local'};
    if (story) this.record.storyId = story.id;
    this.backHref = analysisBackHref(this.getAttribute('back-href') || params.get('from'));
    this.render();
    window.addEventListener('storage', () => { const next = readRecords().find(item => item.id === this.record.id); if (next) this.data = next; }, {signal:this.abort.signal});
    window.addEventListener('pagehide', () => this.stop(), {signal:this.abort.signal});
    window.addEventListener('pageshow', event => { if (event.persisted && this.hasAttribute('autoplay')) this.start(); }, {signal:this.abort.signal});
    if (this.hasAttribute('autoplay')) this.start();
  }
  set data(value) { this._data = value; this.record = value; if (this.isConnected) { this.render(); if (this.hasAttribute('autoplay') && value.status === 'ready') this.finish(); } }
  get data() { return this.record; }
  get detailHref() {
    const target = new URL('../../剧本/剧本-剧情介绍.html',import.meta.url);
    if (findInspirationStory(this.record.storyId)) target.searchParams.set('story',this.record.storyId);
    else target.searchParams.set('record',this.record.id);
    target.searchParams.set('title',this.record.title);
    target.searchParams.set('completed','1');
    return target.href;
  }
  disconnectedCallback() { this.stop(); this.abort?.abort(); }
  start({progress = this.record.progress} = {}) {
    this.stop(); this.completed = false;
    if (this.record.status === 'ready' && this.hasAttribute('autoplay')) { this.finish(); return; }
    const initial = Math.max(0,Math.min(99,Number(progress) || 0)), started = performance.now();
    this.running = true; this.record.status = 'processing';
    if (initial < this.record.progress) { this.record.progress = initial; this.render(); }
    const tick = () => {
      const value = Math.floor(initial + (100-initial) * Math.min(1,(performance.now()-started)/(PREVIEW_DURATION-400)));
      this.updateProgress(value);
      if (value === 100) { clearInterval(this.ticker); this.ticker = null; }
    };
    tick(); this.ticker = setInterval(tick,100);
    this.finishTimer = setTimeout(() => this.finish(),PREVIEW_DURATION);
  }
  stop() { clearInterval(this.ticker); clearTimeout(this.finishTimer); this.ticker = null; this.finishTimer = null; this.running = false; }
  updateProgress(value) {
    const progress = Math.round(Math.max(0,Math.min(100,Number(value) || 0))), phase = phaseFor(progress), view = this.shadowRoot.querySelector('ty-generation-dots');
    this.record.progress = progress;
    view.setAttribute('progress',progress);
    if (view.getAttribute('active-step') !== String(phase)) {
      view.setAttribute('active-step',phase);
      view.setAttribute('label',PHASES[phase].label);
      view.setAttribute('description',PHASES[phase].description);
    }
  }
  finish() {
    if (this.completed || !this.isConnected) return;
    this.stop(); this.completed = true; this.updateProgress(100);
    this.record = {...this.record,status:'ready',progress:100};
    const event = new CustomEvent('analysis-complete',{detail:{record:this.record,href:this.detailHref},bubbles:true,composed:true,cancelable:true});
    if (!this.dispatchEvent(event)) return;
    try { writeRecords([this.record,...readRecords().filter(item => item.id !== this.record.id)]); } catch { /* 仍保留当前剧名与结果路由，存储异常不阻断预览。 */ }
    location.replace(this.detailHref);
  }
  render() {
    const d = this.record, progress = Math.round(Math.max(0,Math.min(100,Number(d.progress) || 0))), date = String(d.date || '').slice(0,10), phase = phaseFor(progress);
    this.shadowRoot.innerHTML = `<link rel="stylesheet" href="${CSS}"><div class="analysis-page"><header class="analysis-header"><a class="btn btn--back btn--back-neutral" href="${esc(this.backHref)}" aria-label="返回来源页面">${icon('chevron-l')}</a><h1 title="${esc(d.title)}">${esc(d.title)}</h1><time datetime="${esc(date)}">${esc(date.replaceAll('-','/'))}</time></header><main class="analysis-main"><section class="analysis-stage" aria-label="剧本解析状态"><ty-generation-dots variant="script-progress" label="${PHASES[phase].label}" description="${PHASES[phase].description}" hint="可离开当前页面，解析将在后台继续。完成后自动进入剧本详情。" steps='["剧本读取","内容解析","解析完成"]' active-step="${phase}" progress="${progress}"></ty-generation-dots></section></main></div>`;
  }
}
if (!customElements.get('ty-analysis-progress')) customElements.define('ty-analysis-progress', AnalysisProgress);
