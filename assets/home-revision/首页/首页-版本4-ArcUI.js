// 首页 · 版本4（Arc UI）
// 标题：开屏是品牌 slogan「全域闭环，化繁为简」，停一会儿后翻成当前创作类型的一句话并停住，不再自动轮播；切换类型时翻成对应那句；读屏读 h2 的 aria-label
(() => {
  const out = document.querySelector('.mt-home--arc [data-type]');
  const title = out?.closest('h2');
  const tabs = [...document.querySelectorAll('.mt-home--arc .mt-create__tab[data-headline]')];
  if (!out || !tabs.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let target = out.textContent;
  let busy = false;
  const flip = (text) => {
    title?.setAttribute('aria-label', text);
    target = text;
    if (busy || out.textContent === text) return;
    if (reduce) {
      out.textContent = text;
      return;
    }
    busy = true;
    out.classList.remove('is-in');
    out.classList.add('is-out');
    setTimeout(() => {
      out.textContent = target;
      out.classList.replace('is-out', 'is-in');
      setTimeout(() => {
        out.classList.remove('is-in');
        busy = false;
        if (out.textContent !== target) flip(target);
      }, 380);
    }, 220);
  };
  const current = () => tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
  const intro = setTimeout(() => flip(current().dataset.headline), 3000);
  new MutationObserver(() => {
    clearTimeout(intro);
    flip(current().dataset.headline);
  }).observe(tabs[0].parentElement, { subtree: true, attributeFilter: ['aria-selected'] });
})();

// Feed 筛选栏吸顶后才显示底部分隔线
(() => {
  const bar = document.querySelector('.mt-home--arc .mt-feed__bar');
  if (!bar) return;
  let raf = 0;
  const check = () => {
    raf = 0;
    const stuck = Math.abs(bar.getBoundingClientRect().top - parseFloat(getComputedStyle(bar).top)) < 1;
    bar.toggleAttribute('data-stuck', stuck);
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(check); };
  addEventListener('scroll', queue, { passive: true, capture: true });
  addEventListener('resize', queue);
  check();
})();

// 侧栏「学习」改成「发现」：跳跃学院 → 跳跃 TV → 官方赛事 → 生态广场（「社区」盖不住学教程、参加比赛这几类）
(() => {
  const TROPHY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>';
  const navItem = (label, icon, badge = '') => {
    const a = document.createElement('a');
    a.className = 'nav';
    a.href = '#';
    a.dataset.tip = label;
    const svg = icon.startsWith('<') ? icon : `<svg class="i"><use href="#${icon}" /></svg>`;
    a.innerHTML = `<i class="nav__icon" aria-hidden="true">${svg}</i><span class="nav__label">${label}</span>${badge ? `<span class="nav__badge">${badge}</span>` : ''}`;
    return a;
  };
  const apply = () => {
    const academy = [...document.querySelectorAll('ty-sidebar a.nav')].find((a) => a.textContent.trim() === '学院');
    const group = academy?.closest('.sidebar__group');
    if (!group) return false;
    group.setAttribute('aria-label', '发现');
    const title = group.querySelector('.sidebar__group-title');
    if (title) title.textContent = '发现';
    academy.querySelector('.nav__label').textContent = '跳跃学院';
    academy.dataset.tip = '跳跃学院';
    const shortVideo = [...document.querySelectorAll('ty-sidebar a.nav')].find((a) => a.textContent.trim() === '短视频');
    if (shortVideo && !shortVideo.querySelector('.nav__badge')) shortVideo.insertAdjacentHTML('beforeend', '<span class="nav__badge nav__badge--new">NEW</span>');
    const space = [...document.querySelectorAll('ty-sidebar .nav')].find((el) => el.textContent.trim() === '空间');
    if (space) {
      space.querySelector('.nav__label').textContent = '工作空间';
      space.dataset.tip = '工作空间';
    }

    const onHome = !!document.querySelector('main [data-home-tab]');
    // 图标按文案：学院=学士帽（基座自带）、TV=显示器、赛事=奖杯、广场=宫格
    const work = navItem('跳跃 TV', 'i-monitor');
    work.href = onHome ? '?tab=work' : '../首页/首页-版本4-ArcUI.html?tab=work';
    work.addEventListener('click', (event) => {
      const entry = document.querySelector('main [data-home-tab="work"]');
      if (!entry) return;
      event.preventDefault();
      entry.click();
    });
    const contest = navItem('官方赛事', TROPHY, '进行中');
    contest.dataset.contest = '';
    const partner = navItem('生态广场', 'i-grid');
    partner.href = '../官方合作/官方合作.html';
    group.append(work, contest, partner);

    // 落地页借用 v4 侧栏：高亮「生态广场」，「首页」回到 v4 首页而不是基座默认的版本2
    if (document.body.dataset.page === 'partner') {
      document.querySelectorAll('ty-sidebar .nav.is-on').forEach((el) => {
        el.classList.remove('is-on');
        el.removeAttribute('aria-current');
      });
      const icon = partner.querySelector('.nav__icon');
      icon.append(icon.firstElementChild.cloneNode(true));
      partner.classList.add('is-on');
      partner.setAttribute('aria-current', 'page');
      const home = [...document.querySelectorAll('ty-sidebar a.nav')].find((a) => a.textContent.trim() === '首页');
      if (home) home.href = '../首页/首页-版本4-ArcUI.html';
    }
    return true;
  };
  document.addEventListener('click', (event) => {
    if (!event.target.closest('[data-contest]')) return;
    event.preventDefault();
    window.TY?.toast?.('官方赛事即将上线，敬请期待');
  });
  customElements.whenDefined('ty-sidebar').then(() => {
    let tries = 0;
    const tick = () => { if (!apply() && tries++ < 20) setTimeout(tick, 100); };
    tick();
  });
})();

// 创作类型切换：选中项决定卡片的链接和文案，高亮块滑到选中项；左右方向键在选项间移动
document.querySelectorAll('.mt-create').forEach((root) => {
  const tabs = [...root.querySelectorAll('.mt-create__tab')];
  const pill = root.querySelector('.mt-create__pill');
  const panel = root.querySelector('.mt-canvas');
  const center = panel?.querySelector('.mt-canvas__center');
  const label = panel?.querySelector('.mt-canvas__label');
  const hint = panel?.querySelector('.mt-canvas__hint');
  const outs = panel?.querySelector('.mt-canvas__outs');
  const toolBox = root.closest('.mt-core')?.querySelector('.mt-tools');
  const tools = [...(toolBox?.querySelectorAll('.mt-tool[data-for]') || [])];
  if (!tabs.length || !panel) return;
  const place = (tab) => {
    pill.style.setProperty('--x', `${tab.offsetLeft}px`);
    pill.style.setProperty('--w', `${tab.offsetWidth}px`);
  };
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    if (focus) tab.focus();
    place(tab);
    if (root.dataset.kind === tab.dataset.kind) return;
    root.dataset.kind = tab.dataset.kind;
    panel.href = tab.dataset.href;
    panel.setAttribute('aria-labelledby', tab.id);
    label.textContent = tab.dataset.label;
    hint.textContent = tab.dataset.hint;
    if (outs) outs.replaceChildren(...(tab.dataset.outs || '').split('|').filter(Boolean).map((text) => Object.assign(document.createElement('span'), { textContent: text })));
    tools.forEach((tool) => { tool.hidden = !tool.dataset.for.split(' ').includes(tab.dataset.kind); });
    if (toolBox) toolBox.dataset.count = tools.filter((tool) => !tool.hidden).length;
    center.classList.remove('is-swap');
    toolBox?.classList.remove('is-swap');
    void center.offsetWidth;
    center.classList.add('is-swap');
    toolBox?.classList.add('is-swap');
    // #region agent log
    requestAnimationFrame(() => {
      const kids = [...center.children].map((el) => {
        const cs = getComputedStyle(el);
        return { cls: el.className, anim: cs.animationName, delay: cs.animationDelay, transform: cs.transform, opacity: cs.opacity };
      });
      const after = getComputedStyle(center, '::after');
      const before = getComputedStyle(panel, '::before');
      const panelCs = getComputedStyle(panel);
      const rootCs = getComputedStyle(root);
      const pillCs = pill ? getComputedStyle(pill) : null;
      const pr = panel.getBoundingClientRect();
      const tr = toolBox ? toolBox.getBoundingClientRect() : null;
      const cards = toolBox ? [...toolBox.querySelectorAll('.mt-tool:not([hidden])')].map((el) => ({ h: Math.round(el.getBoundingClientRect().height), t: el.textContent.trim().slice(0, 8) })) : [];
      const send = (hypothesisId, message, data) => fetch('http://127.0.0.1:7538/ingest/60e5cbf2-bcb1-4e44-8808-33fbbb60cd74',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'9096c2'},body:JSON.stringify({sessionId:'9096c2',hypothesisId,location:'首页-版本4-ArcUI.js:select',message,data,timestamp:Date.now()})}).catch(()=>{});
      send('A', 'swap motion', { kind: tab.dataset.kind, kids, afterAnim: after.animationName, afterH: after.height, beforeAnim: before.animationName });
      send('B', 'surfaces', { hue: rootCs.getPropertyValue('--hue').trim(), folder: rootCs.getPropertyValue('--folder').trim(), pillBg: pillCs && pillCs.backgroundColor, panelBg: panelCs.backgroundColor });
      send('C', 'tilt', { px: panel.style.getPropertyValue('--px'), py: panel.style.getPropertyValue('--py'), panelTransform: panelCs.transform });
      send('D', 'heights', { panelTop: Math.round(pr.top), panelH: Math.round(pr.height), toolsTop: tr && Math.round(tr.top), toolsH: tr && Math.round(tr.height), deltaTop: tr && Math.round(tr.top - pr.top), deltaBottom: tr && Math.round(tr.bottom - pr.bottom), cards, count: toolBox && toolBox.dataset.count });
    });
    // #endregion
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      select(tabs[(i + step + tabs.length) % tabs.length], true);
    });
  });
  const current = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
  pill.style.transition = 'none';
  place(current);
  requestAnimationFrame(() => pill.style.removeProperty('transition'));
  new ResizeObserver(() => place(tabs.find((t) => t.getAttribute('aria-selected') === 'true'))).observe(root);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  panel.addEventListener('pointermove', (event) => {
    const box = panel.getBoundingClientRect();
    panel.style.setProperty('--px', ((event.clientX - box.left) / box.width - .5).toFixed(3));
    panel.style.setProperty('--py', ((event.clientY - box.top) / box.height - .5).toFixed(3));
  });
  panel.addEventListener('pointerleave', () => {
    panel.style.removeProperty('--px');
    panel.style.removeProperty('--py');
  });
});

// 创作入口和近期活动卡：默认停在封面，悬停 / 键盘聚焦时才播；创作入口离开暂停，活动卡离开回到封面
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.mt-home--arc :is(.mt-entry, .mt-act)').forEach((entry) => {
    const video = entry.querySelector(':scope > video, :is(.mt-entry__media, .mt-act__media) video');
    if (!video) return;
    const rewind = entry.classList.contains('mt-act');
    const pause = () => {
      video.pause();
      if (rewind) video.load();
    };
    const play = () => {
      video.preload = 'auto';
      video.play().catch(() => {});
    };
    const stop = (event) => {
      if (!entry.contains(event.relatedTarget)) pause();
    };
    entry.addEventListener('pointerenter', play);
    entry.addEventListener('pointerleave', pause);
    entry.addEventListener('focusin', play);
    entry.addEventListener('focusout', stop);
  });
})();
