/** 手机领取权益：组合现有 Modal / Button，业务内容通过属性配置。 */
const baseCSS = new URL('../base.css', import.meta.url).href;
const modalCSS = new URL('./modal.css?v=11', import.meta.url).href;
const buttonCSS = new URL('./button.css?v=8', import.meta.url).href;
const authCSS = new URL('./mobile-auth.css?v=17', import.meta.url).href;
const inputCSS = new URL('./input.css?v=3', import.meta.url).href;
const claimCSS = new URL('./benefit-claim.css?v=6', import.meta.url).href;
const celebrationCSS = new URL('./benefit-celebration.css?v=11', import.meta.url).href;
const defaultQR = new URL('../../影视/assets/wechat-qr.svg', import.meta.url).href;
const benefitPack = (fullPack = true) => `<section class="benefit-pack" aria-label="新人权益">
            <p class="benefit-pack__label">添加官方企业微信，即可领取</p>
            <ul class="benefits">
              <li><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v16M12 5a5 5 0 0 0-4-2H3v16h5a5 5 0 0 1 4 2 5 5 0 0 1 4-2h5V3h-5a5 5 0 0 0-4 2Z"/><path d="M6 8h2M16 8h2M6 12h2M16 12h2"/></svg><span>3 天 AIGC 训练营</span></li>
              <li><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10h16v11H4zM2 6h20v4H2zM12 6v15M12 6H8a2 2 0 1 1 2-2zm0 0h4a2 2 0 1 0-2-2z"/></svg><span>新人福利包</span>${fullPack ? '<small>限前 200 名</small>' : ''}</li>
              ${fullPack ? `<li><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12l9 3 9-3M10 15h4"/></svg><span>麦芽商单对接</span></li>` : ''}
            </ul>
          </section>`;
const bookTurnCount = 10;
const bookPageCount = bookTurnCount * 2;
const bookPages = Array.from({ length: bookPageCount }, (_, index) => `<span class="auth-course-book__page" style="--book-page-index:${index};--book-page-count:${bookPageCount}"><span class="auth-course-book__paper"><span class="auth-course-book__shade"></span><span class="auth-course-book__paper"><span class="auth-course-book__shade"></span><span class="auth-course-book__paper"><span class="auth-course-book__shade"></span></span></span></span></span>`).join('');
const css = new CSSStyleSheet();
css.replaceSync(`
  :host { font-family: var(--core-font-font-family-font-family-cn), sans-serif; }
  dialog:not([open]) { display: none; }
  dialog.modal {
    width: min(420px, calc(100% - var(--spacing-spacing-base) * 2));
    max-height: calc(var(--benefit-viewport-height, 100dvh) - var(--spacing-spacing-base) * 2);
    position: fixed;
    top: calc(var(--benefit-viewport-top, 0px) + var(--benefit-viewport-height, 100dvh) / 2);
    bottom: auto;
    margin: 0 auto;
    transform: translateY(-50%);
    overflow: hidden;
    animation: none;
    padding: var(--spacing-spacing-n2);
    gap: var(--spacing-spacing-base);
    border-width: var(--core-borderwidth-1);
    border-color: var(--border-modal-border);
    border-radius: var(--radius-radius-xl);
    font-size: var(--core-font-font-size-font-14);
    font-weight: var(--core-font-font-weight-regular);
    line-height: var(--core-font-line-height-font-14);
  }
  dialog::backdrop { background: var(--reference-surface-dark); }
  .modal__title { font-size: var(--core-font-font-size-font-18); font-weight: var(--core-font-font-weight-semibold); line-height: var(--core-font-line-height-font-18); }
  .modal__close { margin: 0; }
  .modal__body {
    flex: 0 1 auto;
    min-height: 0;
    max-height: calc(var(--benefit-viewport-height, 100dvh) - var(--benefit-header-height, 32px) - var(--spacing-spacing-n2) * 2 - var(--spacing-spacing-base) * 3 - var(--core-borderwidth-1) * 2);
    overflow-y: auto;
    overflow-x: hidden;
    overscroll-behavior-y: contain;
    touch-action: pan-y;
    -webkit-overflow-scrolling: touch;
    gap: var(--spacing-spacing-base);
    margin-right: calc(-1 * var(--spacing-spacing-n2));
    padding-right: var(--spacing-spacing-n2);
  }
  .modal__body > * { flex-shrink: 0; }
  ol, ul, figure { margin: 0; padding: 0; list-style: none; }
  .hint, .feedback { color: var(--text-secondary-weak-hover); text-align: center; font-size: var(--core-font-font-size-font-12); line-height: var(--core-font-line-height-font-12); }
  button:focus-visible { outline: var(--core-borderwidth-2) solid var(--border-border-weak-select); outline-offset: var(--core-borderwidth-2); }
  .feedback:empty { display: none; }
`);

class BenefitDialog extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.adoptedStyleSheets = [css];
    root.innerHTML = `<link rel="stylesheet" href="${baseCSS}"><link rel="stylesheet" href="${modalCSS}"><link rel="stylesheet" href="${buttonCSS}"><link rel="stylesheet" href="${inputCSS}"><link rel="stylesheet" href="${authCSS}"><link rel="stylesheet" href="${claimCSS}"><link rel="stylesheet" href="${celebrationCSS}">
      <dialog class="modal" aria-modal="true" aria-labelledby="benefit-title" aria-describedby="benefit-hint">
        <div class="celebration-fireworks" aria-hidden="true"></div>
        <span class="auth-handle" aria-hidden="true" hidden></span>
        <header class="modal__head"><span class="celebration-mark" aria-hidden="true" hidden><svg class="i" viewBox="0 0 24 24"><path d="m6 12 4 4 8-8"/></svg></span><h2 class="modal__title" id="benefit-title">领取训练营 + 新人福利</h2><button class="modal__close" type="button" aria-label="关闭"><svg class="i" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header>
        <div class="modal__body benefit-view">
          ${benefitPack()}
          <figure class="qr">
            <ol class="steps" aria-label="领取步骤"><li><span><b>01</b> 扫码</span></li><li><span><b>02</b> 添加</span></li><li><span><b>03</b> 领课程</span></li></ol>
            <img alt="企业微信二维码，长按识别添加" draggable="false">
            <figcaption class="hint" id="benefit-hint">长按识别二维码，添加领取</figcaption>
          </figure>
          <div class="actions"><button type="button" class="btn btn--primary btn--celebration" data-save><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-4-4 4 4 4-4M5 16v5h14v-5"/></svg>保存二维码</button><button type="button" class="ghost benefit-copy" data-copy><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span data-copy-label aria-live="polite">点击复制微信号</span></button></div>
          <p class="feedback" role="status" aria-live="polite"></p>
        </div>
        <div class="modal__body auth-login" hidden>
          <section class="auth-course" aria-label="新人免费课程">
            <div class="auth-course__copy"><p class="auth-course__eyebrow">新人专享<span>免费领取</span></p><h3>AI 创作，从第一课开始</h3><p>零基础入门 · 注册后即刻解锁</p></div>
            <div class="auth-course-book" aria-hidden="true">
              <div class="auth-course-book__volume">
                <span class="auth-course-book__back"></span>
                <div class="auth-course-book__pages">${bookPages}</div>
                <div class="auth-course-book__cover"><strong>AI</strong><small>创作入门</small></div>
              </div>
            </div>
          </section>
          <form class="auth-form" novalidate>
            <label class="control"><svg class="i control__lead" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 18h4"/></svg><input class="control__input" type="tel" inputmode="tel" autocomplete="tel" placeholder="请输入手机号" aria-label="手机号"></label>
            <div class="control"><svg class="i control__lead" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 8 4v6c0 5-8 9-8 9s-8-4-8-9V6zM8 11l3 3 5-6"/></svg><input class="control__input" type="text" inputmode="numeric" autocomplete="one-time-code" placeholder="请输入验证码" aria-label="验证码"><button type="button" class="auth-code">发送验证码</button></div>
            <label class="control"><svg class="i control__lead" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10h16v11H4zM2 6h20v4H2zM12 6v15"/><path d="M12 6H8a2 2 0 1 1 2-2zm0 0h4a2 2 0 1 0-2-2z"/></svg><input class="control__input" type="text" autocomplete="off" placeholder="邀请码（选填）" aria-label="邀请码（选填）"></label>
            <button type="submit" class="btn btn--primary btn--form auth-submit">登录/注册</button>
          </form>
          <p class="auth-agreement" id="auth-agreement">继续即代表您已阅读并同意<br><span>《用户协议》 《隐私政策》及《AI功能使用规范》</span></p>
        </div>
        <div class="modal__body benefit-view auth-success" hidden>
          <div class="benefit-pack auth-unlocked"><p>恭喜解锁完整《AIGC 训练营》＋新人福利包</p></div>
          <figure class="qr auth-qr">
            <img alt="企业微信二维码，长按识别添加" draggable="false">
          </figure>
          <div class="auth-instructions"><p>长按识别，添加老师领取课程</p><p class="hint" id="auth-success-hint">添加后自动发送课程链接 · 仅注册用户可领</p></div>
          <div class="actions">
            <button type="button" class="btn btn--primary btn--celebration" data-auth-save><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-4-4 4 4 4-4M5 16v5h14v-5"/></svg>立即领取 · 保存二维码</button>
            <button type="button" class="ghost auth-skip">跳过，先逛逛</button>
          </div>
          <p class="feedback" role="status" aria-live="polite"></p>
        </div>
      </dialog>`;
    this.dialog = root.querySelector('dialog');
    root.querySelector('.modal__close').addEventListener('click', () => this.close());
    this.dialog.addEventListener('click', event => {
      if (event.target !== this.dialog) return;
      const r = this.dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) this.close();
    });
    this.dialog.addEventListener('close', () => { if (!this.dialog.open) this.release(); });
    this.dialog.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const controls = [...this.dialog.querySelectorAll('button, input, a[href], [tabindex]:not([tabindex="-1"])')]
        .filter(node => !node.disabled && node.getClientRects().length);
      const first = controls[0], last = controls.at(-1);
      const active = root.activeElement;
      if (event.shiftKey && (active === first || !controls.includes(active))) {
        event.preventDefault(); last?.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault(); first?.focus();
      }
    });
    root.querySelector('[data-save]').addEventListener('click', () => this.saveQR());
    root.querySelector('[data-copy]').addEventListener('click', () => this.copyWeChat());
    root.querySelector('[data-auth-save]').addEventListener('click', () => this.saveQR());
    root.querySelector('.auth-skip').addEventListener('click', () => this.close());
    root.querySelector('.auth-code').addEventListener('click', () => {
      const button = root.querySelector('.auth-code');
      button.textContent = '已发送';
      button.disabled = true;
    });
    root.querySelector('.auth-form').addEventListener('submit', event => {
      event.preventDefault();
      this.setView('success');
      this.dispatchEvent(new CustomEvent('mobile-login', { bubbles: true, composed: true }));
      root.querySelector('.modal__title').focus();
    });
    this.onResize = () => { if (innerWidth >= 768) this.close(); else this.syncViewport(); };
    this.bookMotionPreference = matchMedia('(prefers-reduced-motion: reduce)');
    this.onBookMotionChange = () => this.playCourseBook();
  }
  connectedCallback() {
    this.shadowRoot.querySelectorAll('.qr img, .auth-qr img').forEach(img => { img.src = this.getAttribute('qr-src') || defaultQR; });
    window.addEventListener('resize', this.onResize);
    this.bookMotionPreference.addEventListener('change', this.onBookMotionChange);
    window.visualViewport?.addEventListener('resize', this.onResize);
    window.visualViewport?.addEventListener('scroll', this.onResize);
  }
  disconnectedCallback() {
    this.close(); this.release();
    window.removeEventListener('resize', this.onResize);
    this.bookMotionPreference.removeEventListener('change', this.onBookMotionChange);
    window.visualViewport?.removeEventListener('resize', this.onResize);
    window.visualViewport?.removeEventListener('scroll', this.onResize);
  }
  syncViewport() {
    const viewport = window.visualViewport;
    this.style.setProperty('--benefit-viewport-height', `${viewport?.height || innerHeight}px`);
    this.style.setProperty('--benefit-viewport-top', `${viewport?.offsetTop || 0}px`);
    if (this.dialog.open) this.style.setProperty('--benefit-header-height', `${this.shadowRoot.querySelector('.modal__head').getBoundingClientRect().height}px`);
  }
  setView(view) {
    this.clearCourseBook();
    this.clearCelebration();
    this.dialog.dataset.view = view;
    const root = this.shadowRoot;
    root.querySelector('.benefit-view').hidden = view !== 'benefit';
    root.querySelector('.auth-login').hidden = view !== 'login';
    root.querySelector('.auth-success').hidden = view !== 'success';
    root.querySelector('.auth-handle').hidden = view !== 'login';
    root.querySelector('.celebration-mark').hidden = view !== 'success';
    const title = root.querySelector('.modal__title');
    title.textContent = { benefit: '领取训练营 + 新人福利', login: '登录 / 注册', success: '注册成功' }[view];
    if (view === 'benefit') title.removeAttribute('tabindex');
    else title.tabIndex = -1;
    this.dialog.setAttribute('aria-describedby', { benefit: 'benefit-hint', login: 'auth-agreement', success: 'auth-success-hint' }[view]);
    if (this.dialog.open) {
      this.syncViewport();
      if (view === 'success') this.playCelebration();
      if (view === 'login') this.playCourseBook();
    }
    if (view === 'login') {
      const codeButton = root.querySelector('.auth-code');
      codeButton.textContent = '发送验证码';
      codeButton.disabled = false;
    }
  }
  openLogin() { this.open('login'); }
  open(view = 'benefit') {
    if (this.dialog.open || innerWidth >= 768) return;
    this.setView(view);
    this.opener = document.activeElement;
    this.previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    this.locked = true;
    this.feedback('');
    this.setCopyState(false);
    this.syncViewport();
    this.dialog.showModal();
    this.syncViewport();
    if (view === 'success') this.playCelebration();
    if (view === 'login') this.playCourseBook();
  }
  close() {
    this.clearCelebration();
    if (this.dialog.open) this.dialog.close();
    this.release();
  }
  release() {
    this.clearCourseBook();
    this.clearCelebration();
    if (!this.locked) return;
    document.documentElement.style.overflow = this.previousOverflow;
    this.locked = false;
    this.opener?.focus({ preventScroll: true });
  }
  clearCourseBook() {
    this.bookAnimations?.forEach(animation => animation.cancel());
    this.bookAnimations = [];
  }
  playCourseBook() {
    this.clearCourseBook();
    if (!this.dialog.open || this.dialog.dataset.view !== 'login' || this.bookMotionPreference.matches) return;
    const root = this.shadowRoot;
    // 沿用原 20 页版本的单页速度与起翻间隔，减少页数不再拉长间隔。
    const pageStart = index => 1400 + Math.pow(index / 19, .97) * 3420;
    const turnDuration = 580;
    const closingShift = 5400 - (pageStart(bookTurnCount - 1) + turnDuration);
    const duration = 8400 - closingShift;
    const startTime = document.timeline.currentTime + 480;
    const animate = (selector, frames) => {
      const animation = root.querySelector(selector).animate(frames, { duration, iterations: 1, fill: 'both' });
      animation.startTime = startTime;
      this.bookAnimations.push(animation);
    };
    const frame = (time, transform, easing = 'linear') => ({ offset: time / duration, transform, easing });
    const ease = 'cubic-bezier(.22,.7,.25,1)';
    const closeEase = 'cubic-bezier(.5,.05,.65,1)';
    const closedCover = 'translateZ(var(--core-borderwidth-2)) rotateY(0deg)';
    const openCover = 'translateZ(var(--core-borderwidth-2)) rotateY(-180deg)';
    animate('.auth-course-book', [
      frame(0, 'rotate(8deg)'), frame(180, 'rotate(8deg)', ease),
      frame(1050, 'rotate(0deg)'), frame(7300 - closingShift, 'rotate(0deg)', ease),
      frame(7900 - closingShift, 'rotate(8deg)'), frame(duration, 'rotate(8deg)')
    ]);
    animate('.auth-course-book__volume', [
      frame(0, 'translateX(0) scale(1)'), frame(180, 'translateX(0) scale(1)', ease),
      frame(1250, 'translateX(var(--spacing-spacing-base)) scale(.65)'),
      frame(6400 - closingShift, 'translateX(var(--spacing-spacing-base)) scale(.65)', closeEase),
      frame(7500 - closingShift, 'translateX(0) scale(1)'), frame(duration, 'translateX(0) scale(1)')
    ]);
    animate('.auth-course-book__cover', [
      frame(0, closedCover), frame(280, closedCover, ease), frame(1250, openCover),
      frame(6540 - closingShift, openCover, closeEase), frame(7460 - closingShift, closedCover), frame(duration, closedCover)
    ]);
    // 连续拨页：相邻纸页重叠运动，外缘滞后弯曲，落下后轻微回弹。
    // 按原速度翻 10 页后停下；另 10 页留在右侧，停留后合上。
    root.querySelectorAll('.auth-course-book__page').forEach((page, index) => {
      if (index >= bookTurnCount) return;
      const selector = `.auth-course-book__page:nth-child(${index + 1})`;
      const start = pageStart(index);
      const depthRight = `calc((${bookPageCount} - ${index}) * var(--core-borderwidth-1) / ${bookPageCount})`;
      const depthLeft = `calc(var(--core-borderwidth-2) + ${index + 1} * var(--core-borderwidth-1) / ${bookTurnCount})`;
      const right = `translateZ(${depthRight}) rotateY(0deg)`;
      const left = `translateZ(${depthLeft}) rotateY(-180deg)`;
      animate(selector, [
        frame(0, right), frame(start, right, 'ease-in'),
        frame(start + turnDuration * .16, `translateZ(${depthRight}) rotateY(-16deg)`),
        frame(start + turnDuration * .42, `translateZ(${depthLeft}) rotateY(-82deg)`),
        frame(start + turnDuration * .73, `translateZ(${depthLeft}) rotateY(-158deg)`, 'ease-out'),
        frame(start + turnDuration * .9, `translateZ(${depthLeft}) rotateY(-181deg)`, 'ease-in-out'),
        frame(start + turnDuration, left), frame(6500 - closingShift + index * 2, left, closeEase),
        frame(7380 - closingShift + index * 2, right), frame(duration, right)
      ]);
      [0, 1, 2].forEach(segment => {
        const shadeSelector = selector + ' > .auth-course-book__paper' + ' > .auth-course-book__paper'.repeat(segment) + ' > .auth-course-book__shade';
        animate(shadeSelector, [
          { offset: 0, opacity: 0 }, { offset: start / duration, opacity: 0, easing: 'ease-in-out' },
          { offset: (start + turnDuration * .42) / duration, opacity: .16 - segment * .04, easing: 'ease-in-out' },
          { offset: (start + turnDuration) / duration, opacity: 0 }, { offset: 1, opacity: 0 }
        ]);
      });
      [1, 2].forEach(segment => {
        const curl = segment === 1 ? [8, 32, 20, -7] : [12, 26, 28, -5];
        const segmentSelector = selector + ' > .auth-course-book__paper' + ' > .auth-course-book__paper'.repeat(segment);
        animate(segmentSelector, [
          frame(0, 'rotateY(0deg)'), frame(start, 'rotateY(0deg)', 'ease-in-out'),
          ...[.16, .42, .73, .9].map((progress, i) => frame(start + turnDuration * progress, `rotateY(${curl[i]}deg)`, 'ease-in-out')),
          frame(start + turnDuration, 'rotateY(0deg)'), frame(duration, 'rotateY(0deg)')
        ]);
      });
    });
  }

  clearCelebration() {
    this.celebrationGeneration = (this.celebrationGeneration || 0) + 1;
    this.celebrationAnimations?.forEach(animation => animation.cancel());
    this.celebrationAnimations = [];
    this.shadowRoot.querySelector('.celebration-fireworks').replaceChildren();
  }
  playCelebration() {
    this.clearCelebration();
    if (!this.dialog.open || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const layer = this.shadowRoot.querySelector('.celebration-fireworks');
    const generation = this.celebrationGeneration;
    const colors = ['--text-celebration-highlight', '--text-text-accent', '--reference-primary-strong', '--icon-icon-info'];
    const width = this.dialog.clientWidth;
    const height = this.dialog.clientHeight;
    const launchTime = document.timeline.currentTime;
    // 两侧同时向中间喷射；每片纸屑独立采样，避免规则阵列和重复扇面。
    const fragment = document.createDocumentFragment();
    for (let side = 0; side < 2; side++) {
      const direction = side === 0 ? 1 : -1;
      for (let i = 0; i < 140; i++) {
        const particle = document.createElement('span');
        particle.className = 'celebration-particle';
        particle.style.left = `${side === 0 ? 4 + Math.random() * 8 : width - 12 + Math.random() * 8}px`;
        particle.style.top = `${height * (.7 + Math.random() * .035)}px`;
        particle.style.setProperty('--celebration-spark-color', `var(${colors[Math.floor(Math.random() * colors.length)]})`);
        fragment.append(particle);
        const velocityX = direction * width * (1.1 + Math.random() * 1.1);
        const velocityY = -height * (.65 + Math.random() * .75);
        const gravity = height * (1.25 + Math.random() * .55);
        const drag = .9 + Math.random() * .6;
        const duration = 2200 + Math.random() * 900;
        const initialRotation = Math.random() * 360;
        const spin = (Math.random() - .5) * 1200;
        const flutter = 180 + Math.random() * 540;
        const frames = Array.from({ length: 21 }, (_, frame) => {
          const t = frame / 20;
          const seconds = t * duration / 1000;
          const x = velocityX * (1 - Math.exp(-drag * seconds)) / drag;
          const y = velocityY * seconds + .5 * gravity * seconds * seconds;
          const opacity = t < .05 ? t / .05 : t > .65 ? (1 - t) / .35 : 1;
          return { offset: t, opacity, transform: `translate3d(${x}px,${y}px,0) rotate(${initialRotation + spin * t}deg) rotateX(${flutter * t}deg)` };
        });
        const animation = particle.animate(frames, { duration, easing: 'linear', fill: 'both' });
        animation.startTime = launchTime;
        this.celebrationAnimations.push(animation);
      }
    }
    layer.append(fragment);
    Promise.allSettled(this.celebrationAnimations.map(animation => animation.finished)).then(() => {
      if (generation === this.celebrationGeneration) { layer.replaceChildren(); this.celebrationAnimations = []; }
    });
  }
  feedback(text) { this.shadowRoot.querySelectorAll('.feedback').forEach(node => { node.textContent = text; }); }
  async saveQR() {
    const success = this.dialog.dataset.view === 'success';
    const button = this.shadowRoot.querySelector(success ? '[data-auth-save]' : '[data-save]');
    button.disabled = true;
    try {
      const img = this.shadowRoot.querySelector(success ? '.auth-qr img' : '.qr img');
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 640;
      const context = canvas.getContext('2d');
      context.fillStyle = getComputedStyle(this).getPropertyValue('--text-text-static-white').trim();
      context.fillRect(0, 0, 640, 640);
      context.drawImage(img, 48, 48, 544, 544);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      const file = new File([blob], '跳跃视界-企业微信二维码.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: '领取训练营 + 新人福利' });
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url; link.download = file.name; link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        this.feedback('二维码已下载，可在下载文件中保存到相册');
      }
    } catch (error) {
      if (error.name !== 'AbortError') this.feedback('请长按上方二维码，选择保存图片');
    } finally { button.disabled = false; }
  }
  setCopyState(copied) {
    const button = this.shadowRoot.querySelector('[data-copy]');
    button.toggleAttribute('data-copied', copied);
    button.querySelector('[data-copy-label]').textContent = copied ? '复制成功' : '点击复制微信号';
    button.querySelector('svg').innerHTML = copied
      ? '<path d="m5 12 4 4L19 6"/>'
      : '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>';
  }
  async copyWeChat() {
    const account = this.getAttribute('wechat-id')?.trim();
    if (!account) { this.feedback('微信号暂未配置，请长按二维码添加'); return; }
    try {
      await navigator.clipboard.writeText(account);
      this.feedback('');
      this.setCopyState(true);
    } catch {
      this.setCopyState(false);
      this.feedback(`请手动复制微信号：${account}`);
    }
  }
}
if (!customElements.get('ty-benefit-dialog')) customElements.define('ty-benefit-dialog', BenefitDialog);
