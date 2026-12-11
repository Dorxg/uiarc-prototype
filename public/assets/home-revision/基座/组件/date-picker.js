import { renderStyledShadow } from './shadow-styles.js?v=1';
/** 单日日期选择器 · Figma 10128:69863 / 70275 / 70348。确认后提交 value，取消不写入。 */
import {icon,escapeHTML as esc} from './script-breakdown-data.js?v=1';
const stylesheet=new URL('./date-picker.css?v=3',import.meta.url).href;
const asset=name=>new URL(`../assets/date-picker/${name}.svg`,import.meta.url).href;
const parse=value=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(value||''))return null;const [y,m,d]=value.split('-').map(Number),date=new Date(Date.UTC(y,m-1,d));return date.getUTCFullYear()===y&&date.getUTCMonth()===m-1&&date.getUTCDate()===d?date:null;};
const iso=date=>`${date.getUTCFullYear().toString().padStart(4,'0')}-${String(date.getUTCMonth()+1).padStart(2,'0')}-${String(date.getUTCDate()).padStart(2,'0')}`;
const today=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(p=>[p.type,p.value]));return `${p.year}-${p.month}-${p.day}`;};
const format=value=>{const d=parse(value);return d?`${d.getUTCFullYear()}年${String(d.getUTCMonth()+1).padStart(2,'0')}月${String(d.getUTCDate()).padStart(2,'0')}日`:'';};
const plusDays=(value,count)=>{const d=parse(value);d.setUTCDate(d.getUTCDate()+count);return iso(d);};
class DatePicker extends HTMLElement {
  static observedAttributes=['value','min','max','label','disabled','compact'];
  constructor(){super();this.attachShadow({mode:'open'});}
  connectedCallback(){
    if(!this.shadowRoot.childElementCount){
      renderStyledShadow(this, `<link rel="stylesheet" href="${stylesheet}"><button class="trigger ghost ghost--muted ghost--date" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="date-panel"><time class="value"></time>${icon('calendar',16)}</button><div class="calendar" id="date-panel" popover="auto" role="dialog" aria-label="选择日期"><header class="calendar__head"><div class="calendar__navigation"><button type="button" class="nav nav--previous-year" data-shift="-12" aria-label="上一年"><span class="asset"><img src="${asset('previous-year')}" alt=""></span></button><button type="button" class="nav nav--previous-month" data-shift="-1" aria-label="上个月"><span class="asset"><img src="${asset('previous-month')}" alt=""></span></button></div><strong class="calendar__month" aria-live="polite"></strong><div class="calendar__navigation"><button type="button" class="nav nav--next-month" data-shift="1" aria-label="下个月"><span class="asset"><img src="${asset('next-month')}" alt=""></span></button><button type="button" class="nav nav--next-year" data-shift="12" aria-label="下一年"><span class="asset"><img src="${asset('next-year')}" alt=""></span></button></div></header><div class="calendar__body"><div class="weekdays" aria-hidden="true">${['日','一','二','三','四','五','六'].map(d=>`<span>${d}</span>`).join('')}</div><div class="days" role="grid" aria-label="日期"></div></div><footer class="calendar__foot"><button type="button" class="btn btn--outline btn--calendar" data-today>此刻</button><button type="button" class="btn btn--outline btn--calendar" data-cancel>取消</button><button type="button" class="btn btn--primary btn--calendar" data-confirm>确定</button></footer></div>`);
    }
    this.trigger=this.shadowRoot.querySelector('.trigger');this.panel=this.shadowRoot.querySelector('.calendar');
    this.abort?.abort();this.abort=new AbortController();const signal=this.abort.signal;
    this.trigger.addEventListener('click',()=>this.opened?this.close(true):this.open(),{signal});
    this.trigger.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();this.open();}},{signal});
    this.panel.addEventListener('toggle',e=>{this.trigger.setAttribute('aria-expanded',String(e.newState==='open'));},{signal});
    this.panel.addEventListener('click',e=>{
      const target=e.target.closest('button');if(!target)return;
      if(target.dataset.shift){this.shift(Number(target.dataset.shift));return;}
      if(target.dataset.date){this.draft=target.dataset.date;this.focusDate=this.draft;this.view=parse(this.draft);this.view.setUTCDate(1);this.renderCalendar();this.focusDay();return;}
      if(target.hasAttribute('data-today')){this.draft=this.clamp(today());this.focusDate=this.draft;this.view=parse(this.draft);this.view.setUTCDate(1);this.renderCalendar();this.focusDay();return;}
      if(target.hasAttribute('data-cancel')){this.close(true);return;}
      if(target.hasAttribute('data-confirm')){if(!this.allowed(this.draft))return;const previous=this.value;this.value=this.draft;this.close(true);if(previous!==this.value)this.dispatchEvent(new CustomEvent('change',{bubbles:true,composed:true,detail:{value:this.value}}));}
    },{signal});
    this.panel.addEventListener('keydown',e=>this.onKey(e),{signal});
    this.positionBound=()=>this.position();
    window.addEventListener('resize',this.positionBound,{signal});window.addEventListener('scroll',this.positionBound,{capture:true,passive:true,signal});window.visualViewport?.addEventListener('resize',this.positionBound,{signal});
    this.resize=new ResizeObserver(this.positionBound);this.resize.observe(this);
    this.shadowRoot.querySelector('link').addEventListener('load',this.positionBound,{signal});
    this.syncTrigger();
  }
  disconnectedCallback(){this.close();this.abort?.abort();this.resize?.disconnect();}
  attributeChangedCallback(){if(!this.trigger)return;this.syncTrigger();if(this.hasAttribute('disabled'))this.close();}
  get value(){const value=this.getAttribute('value')||'';return parse(value)?value:'';}
  set value(value){this.setAttribute('value',parse(value)?value:'');}
  get opened(){return !!this.panel?.matches(':popover-open');}
  get expandedWidth(){const value=this.shadowRoot.querySelector('.value'),style=getComputedStyle(this.trigger);return (value?.scrollWidth||0)+16+(parseFloat(getComputedStyle(this).getPropertyValue('--spacing-spacing-s'))||8)+(parseFloat(style.paddingLeft)||0)+(parseFloat(style.paddingRight)||0);}
  allowed(value){return !!parse(value)&&(!parse(this.getAttribute('min'))||value>=this.getAttribute('min'))&&(!parse(this.getAttribute('max'))||value<=this.getAttribute('max'));}
  clamp(value){let result=value;if(parse(this.getAttribute('min'))&&result<this.getAttribute('min'))result=this.getAttribute('min');if(parse(this.getAttribute('max'))&&result>this.getAttribute('max'))result=this.getAttribute('max');return result;}
  syncTrigger(){const value=this.shadowRoot.querySelector('.value');value.textContent=format(this.value)||'选择日期';value.dateTime=this.value;this.trigger.disabled=this.hasAttribute('disabled');this.trigger.title=`${this.getAttribute('label')||'选择日期'}${this.value?'：'+format(this.value):''}`;this.trigger.setAttribute('aria-label',this.trigger.title);this.position();}
  open(){
    if(this.hasAttribute('disabled')||this.opened)return;
    this.draft=this.value&&this.allowed(this.value)?this.value:this.clamp(today());this.focusDate=this.draft;this.view=parse(this.draft);this.view.setUTCDate(1);this.renderCalendar();this.panel.showPopover();this.trigger.setAttribute('aria-expanded','true');this.position();this.focusDay();
  }
  close(restore=false){if(!this.opened)return;this.panel.hidePopover();this.trigger.setAttribute('aria-expanded','false');if(restore&&this.isConnected)this.trigger.focus({preventScroll:true});}
  shift(months){const view=new Date(this.view);view.setUTCMonth(view.getUTCMonth()+months);if(view.getUTCFullYear()<100||view.getUTCFullYear()>9999)return;this.view=view;this.focusDate=this.clamp(iso(view));this.renderCalendar();}
  renderCalendar(){
    const y=this.view.getUTCFullYear(),m=this.view.getUTCMonth(),first=new Date(Date.UTC(y,m,1)),start=new Date(first);start.setUTCDate(1-first.getUTCDay());
    this.shadowRoot.querySelector('.calendar__month').textContent=`${y}-${String(m+1).padStart(2,'0')}`;
    this.shadowRoot.querySelector('.days').setAttribute('aria-label',`${y}年${m+1}月`);
    const cells=Array.from({length:42},(_,i)=>{const d=new Date(start);d.setUTCDate(start.getUTCDate()+i);const value=iso(d);return {d,value,valid:this.allowed(value)};});
    if(!cells.some(c=>c.value===this.focusDate&&c.valid))this.focusDate=cells.find(c=>c.d.getUTCMonth()===m&&c.valid)?.value||cells.find(c=>c.valid)?.value||'';
    this.shadowRoot.querySelector('.days').innerHTML=Array.from({length:6},(_,row)=>`<div class="week" role="row">${cells.slice(row*7,row*7+7).map(({d,value,valid})=>`<div class="cell" role="gridcell" aria-selected="${value===this.draft}"><button type="button" class="day ${d.getUTCMonth()!==m?'is-outside':''}" data-date="${value}" tabindex="${value===this.focusDate?0:-1}" aria-label="${esc(format(value))}" ${value===today()?'aria-current="date"':''} ${valid?'':'disabled'}><span>${d.getUTCDate()}</span></button></div>`).join('')}</div>`).join('');
    this.shadowRoot.querySelector('[data-confirm]').disabled=!this.allowed(this.draft);
    this.shadowRoot.querySelectorAll('[data-shift]').forEach(button=>{const date=new Date(this.view);date.setUTCMonth(date.getUTCMonth()+Number(button.dataset.shift));const last=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,0));button.disabled=date.getUTCFullYear()<100||date.getUTCFullYear()>9999||(parse(this.getAttribute('min'))&&iso(last)<this.getAttribute('min'))||(parse(this.getAttribute('max'))&&iso(date)>this.getAttribute('max'));});
  }
  focusDay(){this.shadowRoot.querySelector(`.day[data-date="${this.focusDate}"]`)?.focus({preventScroll:true});}
  onKey(e){
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();this.close(true);return;}
    if(e.key==='Tab'){const buttons=[...this.panel.querySelectorAll('button:not(:disabled):not([tabindex="-1"])')];if(e.shiftKey&&this.shadowRoot.activeElement===buttons[0]){e.preventDefault();buttons.at(-1)?.focus();}else if(!e.shiftKey&&this.shadowRoot.activeElement===buttons.at(-1)){e.preventDefault();buttons[0]?.focus();}return;}
    const button=e.target.closest('[data-date]');if(!button)return;
    let next;const steps={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7};
    if(e.key in steps)next=plusDays(button.dataset.date,steps[e.key]);
    if(e.key==='Home')next=plusDays(button.dataset.date,-parse(button.dataset.date).getUTCDay());
    if(e.key==='End')next=plusDays(button.dataset.date,6-parse(button.dataset.date).getUTCDay());
    if(e.key==='PageUp'||e.key==='PageDown'){const d=parse(button.dataset.date),day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+(e.key==='PageUp'?-1:1)*(e.shiftKey?12:1));d.setUTCDate(Math.min(day,new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()));next=iso(d);}
    if(next){e.preventDefault();next=this.clamp(next);if(!this.allowed(next))return;this.focusDate=next;this.view=parse(next);this.view.setUTCDate(1);this.renderCalendar();this.focusDay();}
  }
  position(){
    if(!this.opened)return;const anchor=this.trigger.getBoundingClientRect(),box=this.panel.getBoundingClientRect(),gap=parseFloat(getComputedStyle(this).getPropertyValue('--spacing-spacing-s'))||8;
    const left=Math.max(gap,Math.min(anchor.right-box.width,innerWidth-box.width-gap));let top=anchor.bottom+gap;if(top+box.height>innerHeight-gap&&anchor.top-box.height-gap>=gap)top=anchor.top-box.height-gap;
    this.panel.style.left=`${left}px`;this.panel.style.top=`${Math.max(gap,Math.min(top,innerHeight-box.height-gap))}px`;
  }
}
if(!customElements.get('ty-date-picker'))customElements.define('ty-date-picker',DatePicker);
