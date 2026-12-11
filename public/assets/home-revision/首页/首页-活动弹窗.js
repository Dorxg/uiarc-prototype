/* 首页 · 打开即弹：默认已登录，弹双 11 季度会员；退出登录（?login=0）后弹新人礼包。?login=0 / ?login=1 切换演示状态 */
(() => {
  const sale = document.querySelector('[data-popup="sale"]');
  const gift = document.querySelector('[data-popup="gift"]');
  if (!sale || !gift) return;

  const param = new URLSearchParams(location.search).get('login');
  if (param === '0' || param === '1') localStorage.setItem('ty-login', param);
  const loggedIn = () => localStorage.getItem('ty-login') !== '0';

  /* 双 11 弹窗排版固定，窗口不够高时整体等比缩小，上下各留 40px，不顶天立地 */
  const fit = (dialog) => {
    if (!dialog.classList.contains('promo--hot') || !dialog.open) return;
    dialog.style.zoom = '';
    const room = innerHeight - 80;
    const height = dialog.offsetHeight;
    dialog.style.zoom = height > room ? String(Math.max(0.6, room / height)) : '';
  };
  addEventListener('resize', () => fit(sale));
  const open = (dialog) => { dialog.showModal(); fit(dialog); dialog.focus(); };
  const close = (dialog) => new Promise((done) => {
    if (!dialog.open) return done();
    dialog.classList.add('is-closing');
    setTimeout(() => { dialog.classList.remove('is-closing'); dialog.close(); done(); }, 200);
  });
  const benefit = async (view) => {
    await customElements.whenDefined('ty-benefit-dialog');
    document.querySelector('ty-benefit-dialog')[view]();
  };

  [sale, gift].forEach((dialog) => {
    dialog.addEventListener('cancel', (event) => { event.preventDefault(); close(dialog); });
    dialog.addEventListener('click', (event) => { if (event.target === dialog) close(dialog); });
    dialog.querySelectorAll('[data-popup-close]').forEach((button) => button.addEventListener('click', () => close(dialog)));
  });

  /* 手机端走底部福利抽屉（它只在 768 以下打开），桌面端在弹窗内切到二维码 */
  sale.querySelector('[data-promo-wechat]').addEventListener('click', async () => {
    if (innerWidth >= 768) return sale.classList.add('is-qr');
    await close(sale);
    benefit('open');
  });
  sale.querySelector('[data-promo-back]').addEventListener('click', () => sale.classList.remove('is-qr'));  sale.addEventListener('close', () => sale.classList.remove('is-qr'));

  /* 顶栏登录 / 退出由 基座.js 的 TyLogin 统一处理；原型没有桌面端登录页：桌面端直接记为已登录，手机端打开底部登录抽屉 */
  gift.querySelector('[data-gift-login]').addEventListener('click', async () => {
    await close(gift);
    if (innerWidth < 768) return benefit('openLogin');
    window.TyLogin.login();
  });

  /* 会员页挽留弹窗会把首页嵌成 iframe 做底，这时不自动弹，避免两层弹窗叠在一起；
     同一次打开网站只弹一次，从会员页等处回到首页不再重复弹 */
  if (window.top !== window) return;
  if (sessionStorage.getItem('ty-popup-shown') && !param) return;
  sessionStorage.setItem('ty-popup-shown', '1');
  setTimeout(() => open(loggedIn() ? sale : gift), 400);
})();
