/* 首页 · 双 11 弹窗换成无框舞台：没有卡片框，遮罩之上直接是三只 IP（Lumi、Vimo、Tino）的主视觉，右边是文案（窄屏上下排），每次弹出文案都依次进场。
   主视觉拆成彩带道具、Lumi、Tino、Vimo 四层高清图（首页-活动弹窗-IP-*.webp，都在同一个方框里各占原位，拼起来就是定格图），
   弹窗一打开四层依次弹出来，之后各自轻轻晃（动效都在 CSS 里）；身后的发散光芒也由 CSS 画。
   第一次关掉弹窗：主视觉（整张定格图 首页-活动弹窗-IP.webp）缩成一团光，沿弧线飞进右下角的狐狸 IP，那只狐狸笑着蹦一下、冒一句提示，告诉用户以后在这儿找它。
   跟三只 IP 一起受 ?vimo 开关控制（首页-版本2.html 里加载）。飞过侧边栏记在 localStorage，?film=1 再飞一遍 */
(() => {
  const sale = document.querySelector('[data-popup="sale"]');
  if (!sale) return;
  const hero = sale.querySelector('.promo__hero');
  const STILL = './assets/首页-活动弹窗-IP.webp?v=1';
  const art = document.createElement('div');
  art.className = 'promo__art';
  art.setAttribute('aria-hidden', 'true');
  art.innerHTML = ['fx', 'sprite', 'robot', 'fox']
    .map((name) => `<img data-layer="${name}" src="./assets/首页-活动弹窗-IP-${name}.webp?v=1" alt="" draggable="false" />`).join('');
  hero.replaceChildren(art);
  sale.classList.add('promo--fox');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const DOCK = 'ty-promo-dock';
  if (new URLSearchParams(location.search).get('film') === '1') localStorage.removeItem(DOCK);

  /* 到手价从原价数下来，和票券进场同时开始 */
  const price = sale.querySelector('.promo__price b');
  const countPrice = () => {
    if (calm) return;
    const to = Number(price.textContent);
    const from = Number(sale.querySelector('.promo__price s').textContent.match(/\d+/)[0]);
    const t0 = performance.now() + 700;
    price.textContent = from;
    const step = (now) => {
      const p = Math.min(1, Math.max(0, (now - t0) / 900));
      price.textContent = Math.round(from + (to - from) * (1 - (1 - p) ** 3));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* 飞的光团和星星放进 popover，压在正在淡出的弹窗上面 */
  const overlay = (className, html) => {
    const el = Object.assign(document.createElement('div'), { className, popover: 'manual', innerHTML: html });
    el.setAttribute('aria-hidden', 'true');
    document.body.append(el);
    try { el.showPopover(); } catch { el.removeAttribute('popover'); }
    return el;
  };

  /* 落进去：一圈小星星炸开，侧边栏的狐狸笑着蹦一下，冒一句提示 */
  const land = (pet, box) => {
    const burst = overlay('promo-fly-burst', '<i></i>'.repeat(8));
    burst.style.cssText = `left: ${box.left + box.width / 2}px; top: ${box.top + box.height / 2}px`;
    setTimeout(() => burst.remove(), 800);
    pet.dataset.face = 'joy';
    pet.classList.remove('is-hop');
    void pet.offsetWidth;
    pet.classList.add('is-hop');
    pet.querySelector('.vimo__say--hi').textContent = '我在这儿~ 点我聊聊';
    pet.classList.add('is-talking');
    setTimeout(() => { pet.classList.remove('is-hop'); pet.dataset.face = ''; }, 900);
    setTimeout(() => pet.classList.remove('is-talking'), 4200);
  };

  /* 第一次关掉弹窗：主视觉先往上一提，再缩成一团光沿弧线飞进右下角的狐狸 IP；手机上没有 IP，照常关 */
  const dock = () => {
    const pet = document.querySelector('.vimo.is-in[data-char="fox"]');
    const box = pet?.querySelector('.vimo__peek').getBoundingClientRect();
    if (calm || !box?.width || localStorage.getItem(DOCK)) return;
    localStorage.setItem(DOCK, '1');
    const r = art.getBoundingClientRect();
    const from = { x: r.left, y: r.top, w: r.width, h: r.height };
    const fly = overlay('promo-fly', `<img src="${STILL}" alt="" />`);
    fly.style.cssText = `left: ${from.x}px; top: ${from.y}px; width: ${from.w}px; height: ${from.h}px`;
    hero.style.visibility = 'hidden';
    sale.addEventListener('close', () => { hero.style.visibility = ''; }, { once: true });
    const dx = box.left + box.width / 2 - (from.x + from.w / 2);
    const dy = box.top + box.height / 2 - (from.y + from.h / 2);
    const end = box.width / from.w;
    fly.animate([
      { transform: 'none', filter: 'none' },
      { transform: 'translateY(-4%) scale(1.04)', filter: 'brightness(1.15)', offset: 0.16 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 160}px) scale(0.42) rotate(-14deg)`, filter: 'brightness(1.6)', offset: 0.5 },
      { transform: `translate(${dx * 0.86}px, ${dy * 0.86 - 50}px) scale(${Math.max(end * 1.6, 0.16)}) rotate(10deg)`, filter: 'brightness(2.4) blur(1px)', offset: 0.82 },
      { transform: `translate(${dx}px, ${dy}px) scale(${end})`, filter: 'brightness(3) blur(3px)', opacity: 0 },
    ], { duration: 1000, easing: 'cubic-bezier(0.45, 0, 0.3, 1)' }).finished.then(() => {
      fly.remove();
      land(pet, box);
    });
  };
  new MutationObserver(() => sale.classList.contains('is-closing') && dock()).observe(sale, { attributeFilter: ['class'] });

  /* 弹窗由 首页-活动弹窗.js 打开，每次打开到手价都从原价数下来 */
  new MutationObserver(() => sale.open && countPrice()).observe(sale, { attributeFilter: ['open'] });
})();
