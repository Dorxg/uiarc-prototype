// 首页 · 版本2 会议修改（2026-11-06 改版沟通会）：Banner → 宣传位 → 开始创作 → 分类 Tab 无限 Feed。
// 在 首页-版本2.js 基础上：去掉进场上浮、标题扫光、轮播倾斜、画布 / 一句话横幅；卡片和视频墙只在悬停时播放，动效只留在顶部 Banner
const posterOf = (video) => video?.poster || (video?.dataset.poster ? new URL(video.dataset.poster, location.href).href : '');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const desktop = matchMedia('(min-width: 768px)');

/* 侧栏创作区按「剧本 → 影视 → 短视频 → 画布」排，转绘并进短视频不再单列（侧栏不在 shadow DOM，渲染后直接调） */
(() => {
  const ORDER = ['剧本', '影视', '短视频', '画布'];
  const apply = () => {
    const links = [...document.querySelectorAll('ty-sidebar a')];
    const item = (name) => {
      const link = links.find((a) => a.textContent.trim() === name);
      return link && (link.closest('li') || link);
    };
    const items = ORDER.map(item);
    if (items.some((el) => !el)) return false;
    const redraw = item('转绘');
    if (redraw) redraw.hidden = true;
    const anchor = items[0].parentElement;
    items.forEach((el) => anchor.append(el));
    links.forEach((a) => {
      if (!a.getAttribute('href')) return;
      const url = new URL(a.href, location.href);
      const path = decodeURIComponent(url.pathname);
      if (url.origin === location.origin && path.endsWith('.html') && !path.includes('/首页/')) a.href = `https://tiaoyue-guonei.vercel.app/${path.split('/').slice(-2).join('/')}${url.search}`;
    });
    return true;
  };
  customElements.whenDefined('ty-sidebar').then(() => {
    let tries = 0;
    const tick = () => { if (!apply() && tries++ < 20) setTimeout(tick, 100); };
    tick();
  });
})();

/* 宣传位里还没上线的入口（跳跃学院）：点了只提示，不跳转 */
document.querySelectorAll('[data-soon]').forEach((link) => link.addEventListener('click', (event) => {
  event.preventDefault();
  window.TY?.toast?.(`${link.dataset.soon}即将上线，敬请期待`);
}));

/* 悬停播放：卡片预览视频、视频墙都只在鼠标停留时播，移开暂停；减少动态效果时只显示封面 */
(() => {
  if (reduce.matches) return;
  const target = (el) => el?.closest?.('.hcard, .v2-wall__item');
  const videoOf = (box) => box.querySelector('.hcard__video, video');
  document.addEventListener('pointerover', (event) => {
    const box = target(event.target);
    if (!box || box.contains(event.relatedTarget)) return;
    const video = videoOf(box);
    if (!video) return;
    if (video.preload === 'none') video.preload = 'auto';
    video.play().then(() => video.classList.add('is-on')).catch(() => {});
  });
  document.addEventListener('pointerout', (event) => {
    const box = target(event.target);
    if (!box || box.contains(event.relatedTarget)) return;
    videoOf(box)?.pause();
  });
})();

// 分类板块：卡片、预览、作品详情复用首页 Tab（TY.homeCards）；创意灵感用灵感卡片，艺人库卡片写在页面里
const growers = new WeakMap();
(() => {
  const { homeCards } = window.TY || {};
  const FEED = window.HOME_FEED || {};
  const mixKinds = (list = []) => {
    const groups = [...list.reduce((map, it) => map.set(it.chip, [...(map.get(it.chip) || []), it]), new Map()).values()];
    return Array.from({ length: Math.max(0, ...groups.map((g) => g.length)) }, (_, i) => groups.map((g) => g[i])).flat().filter(Boolean);
  };
  const badgeToTag = (list = []) => list.map((it) => ({ ...it, badges: [], tags: [...it.badges, ...it.tags] }));
  const PAGE_ITEMS = { video: FEED.video, mcn: FEED.mcn, work: FEED.work, script: badgeToTag(FEED.script), ip: badgeToTag(FEED.ip), asset: mixKinds(window.TY?.HOME_TABS.asset.items) };
  const itemIndex = (card) => Number(card.dataset.index);

  /* 卡片预览视频只挂上不自动播，由上面的悬停播放接管 */
  const attachVideos = (row, key) => {
    if (reduce.matches) return;
    row.querySelectorAll('.hcard').forEach((card) => {
      const src = PAGE_ITEMS[key] ? PAGE_ITEMS[key][itemIndex(card)]?.video : homeCards.video(key, itemIndex(card));
      const img = card.querySelector('.hcard__media img');
      if (!src || !img) return;
      const video = Object.assign(document.createElement('video'), { src, muted: true, loop: true, playsInline: true, preload: 'none' });
      video.className = 'hcard__video';
      video.setAttribute('aria-hidden', 'true');
      img.after(video);
    });
  };
  const arrange = (row, key) => {
    const cards = [...row.children];
    cards.forEach((card, i) => { card.dataset.index = i; });
    const groups = new Map();
    cards.forEach((card) => {
      const src = card.querySelector('.hcard__media img')?.getAttribute('src');
      groups.set(src, [...(groups.get(src) || []), card]);
    });
    const order = [];
    for (let round = 0; order.length < cards.length; round += 1) {
      groups.forEach((list) => { if (list[round]) order.push(list[round]); });
    }
    const shift = key === 'ip' && !PAGE_ITEMS.ip ? Math.floor(order.length / 2) : 0;
    row.append(...order.slice(shift), ...order.slice(0, shift));
  };
  const clean = (clone) => {
    clone.querySelectorAll('video').forEach((video) => { video.classList.remove('is-on'); video.removeAttribute('autoplay'); });
    return clone;
  };
  const fill = (row, total = 18) => {
    const cards = [...row.children];
    for (let i = 0; cards.length && row.children.length < total; i += 1) row.append(clean(cards[i % cards.length].cloneNode(true)));
  };

  /* 免费资产瀑布流：往最矮的一列放，挑和上一张、左右两列最后一张不同类的；每列先放 4 张，Feed 往下滚时每次每列再加 4 张 */
  const masonry = (row) => {
    const pool = [...row.children];
    const originals = [...pool];
    let perCol = 4;
    const kindOf = (card) => [...card.classList].find((c) => c.startsWith('lcard--'));
    const layout = () => {
      if (!row.offsetWidth) return;
      pool.forEach((card) => { card.hidden = false; card.style.gridArea = ''; });
      const style = getComputedStyle(row);
      const cols = style.gridTemplateColumns.split(' ').length;
      const gap = parseFloat(style.columnGap) || 0;
      const heights = new Map(pool.map((card) => [card, Math.ceil(card.getBoundingClientRect().height + gap)]));
      const ends = Array(cols).fill(0);
      const last = Array(cols).fill('');
      const queue = [...pool];
      const placed = new Set();
      while (queue.length && placed.size < cols * perCol) {
        const c = ends.indexOf(Math.min(...ends));
        const clash = (card) => (kindOf(card) === last[c] ? 2 : 0) + (kindOf(card) === last[c - 1] ? 1 : 0) + (kindOf(card) === last[c + 1] ? 1 : 0);
        const card = queue.slice(0, 6).reduce((best, next) => (clash(next) < clash(best) ? next : best));
        queue.splice(queue.indexOf(card), 1);
        card.style.gridArea = `${ends[c] + 1} / ${c + 1} / span ${heights.get(card)} / span 1`;
        ends[c] += heights.get(card);
        last[c] = kindOf(card);
        placed.add(card);
      }
      pool.forEach((card) => { card.hidden = !placed.has(card); });
      row.style.height = `${parseFloat(style.paddingTop) + Math.min(...ends) - gap}px`;
    };
    let width = 0;
    new ResizeObserver(([entry]) => {
      if (!entry.contentRect.width || entry.contentRect.width === width) return;
      width = entry.contentRect.width;
      layout();
    }).observe(row);
    document.fonts?.ready.then(layout);
    growers.set(row, () => {
      const cols = getComputedStyle(row).gridTemplateColumns.split(' ').length;
      perCol += 4;
      while (pool.length < cols * perCol + 6) {
        const clone = clean(originals[pool.length % originals.length].cloneNode(true));
        row.append(clone);
        pool.push(clone);
      }
      layout();
    });
  };

  const inspirationCovers = new Set(['nanzhi-bookshop', 'nameless-exam', 'rain-call', 'ginger-tea', 'way-home', 'painted-rivers', 'outside-contract', 'last-ferry', 'alley-lights', 'herbal-shop', 'seventh-letter', 'doctor-tomorrow']);
  const inspirationCover = (id) => (inspirationCovers.has(id) ? new URL(`./assets/v2/insp-${id}.jpg`, location.href).href : '');
  const renderInspiration = async (row) => {
    const [{ INSPIRATION_STORIES }] = await Promise.all([
      import('../基座/组件/inspiration-data.js?v=7-time'),
      import('../基座/组件/inspiration-card.js?v=48-ph'),
    ]);
    const ready = INSPIRATION_STORIES.filter((story) => story.status === 'ready');
    row.replaceChildren(...Array.from({ length: ready.length ? 12 : 0 }, (_, i) => ready[i % ready.length]).map((story) => {
      const href = new URL('../剧本/剧本-剧情介绍.html', location.href);
      href.searchParams.set('story', story.id);
      const card = document.createElement('ty-inspiration-card');
      card.story = { ...story, href: href.href, cover: inspirationCover(story.id) };
      return card;
    }));
  };

  /* 普通卡片网格往下加载：每次按原顺序再接三排（复制件保留 data-index，详情照常） */
  const gridGrower = (row) => {
    const originals = [...row.children];
    return () => {
      const per = Number(getComputedStyle(row.closest('.v2-rail')).getPropertyValue('--per')) || 4;
      for (let i = 0; i < per * 3; i += 1) row.append(clean(originals[(row.children.length + i) % originals.length].cloneNode(true)));
    };
  };

  document.querySelectorAll('[data-cat]').forEach((section) => {
    const key = section.dataset.cat;
    const row = section.querySelector('[data-rail-row]');
    if (key === 'inspiration') {
      renderInspiration(row);
      return;
    }
    if (key === 'artist') {
      fill(row);
      growers.set(row, gridGrower(row));
      return;
    }
    if (!homeCards) return;
    row.innerHTML = homeCards.html(key, PAGE_ITEMS[key]);
    arrange(row, key);
    attachVideos(row, key);
    fill(row);
    if (key === 'asset') masonry(row);
    else growers.set(row, gridGrower(row));
    row.addEventListener('click', (event) => {
      const card = event.target.closest('.hcard');
      if (!card || event.target.closest('ty-like-button')) return;
      if (event.target.closest('[data-mcn-go]')) {
        location.href = `https://tiaoyue-guonei.vercel.app/短视频/短视频-账号创作.html?mode=replica&account=${card.dataset.mcn}`;
        return;
      }
      if (event.target.closest('button, select, input, a, label')) return;
      const item = PAGE_ITEMS[key]?.[itemIndex(card)];
      const conf = window.TY.HOME_TABS[key];
      if (item && conf.open) conf.open(item, card);
      else if (item) homeCards.openItems(key, PAGE_ITEMS[key], itemIndex(card), section);
      else homeCards.open(key, itemIndex(card), section);
    });
  });
})();

// 社区视频墙：左上爆款标签、右上收藏；点视频打开作品详情，作品条是墙上当前可见的视频
document.querySelectorAll('.v2-wall__item').forEach((item) => {
  const like = Object.assign(document.createElement('ty-like-button'), { className: 'v2-wall__like' });
  const poster = posterOf(item.querySelector('video'));
  const title = item.querySelector('.v2-wall__cap b')?.textContent || '';
  const feed = window.HOME_FEED?.drama.find((d) => d.img === poster);
  if (feed?.tag) item.prepend(Object.assign(document.createElement('span'), { className: 'hcard__tag hcard__tag--drama', textContent: feed.tag }));
  const seed = [...title].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 9973, 7);
  like.setAttribute('count', feed?.like ?? 800 + (seed * 37) % 9200);
  item.append(like);
});
document.addEventListener('click', (event) => {
  if (event.target.closest('.v2-wall__like')) { event.preventDefault(); event.stopPropagation(); }
}, true);
(() => {
  const wall = document.querySelector('.v2-wall');
  const { homeCards } = window.TY || {};
  if (!wall) return;
  const cols = [...wall.querySelectorAll('.v2-wall__col')];
  const originals = cols.map((col) => [...col.children]);
  growers.set(wall, () => cols.forEach((col, c) => originals[c].forEach((item) => {
    const clone = item.cloneNode(true);
    const video = clone.querySelector('video');
    if (video) {
      video.poster = posterOf(item.querySelector('video'));
      video.removeAttribute('data-poster');
      video.preload = 'none';
    }
    col.append(clone);
  })));
  if (!homeCards?.openItems) return;
  wall.addEventListener('click', (event) => {
    const item = event.target.closest('.v2-wall__item');
    if (!item || event.target.closest('ty-like-button')) return;
    event.preventDefault();
    const visible = [...wall.querySelectorAll('.v2-wall__item')].filter((el) => el.offsetParent);
    const items = visible.map((el) => {
      const video = el.querySelector('video');
      const [tag, chip] = (el.querySelector('.v2-wall__cap small')?.textContent || '').split('·').map((s) => s.trim());
      const feed = window.HOME_FEED?.drama.find((d) => d.img === posterOf(video));
      return feed ? { ...feed, tag, chip } : { img: posterOf(video), video: video.currentSrc || video.src, title: el.querySelector('.v2-wall__cap b')?.textContent || '', tag, chip };
    });
    homeCards.openItems('drama', items, visible.indexOf(item), wall.closest('section'));
  });
})();

/* 分类 Tab 无限 Feed：最多 5 个分类，Tab 吸顶；每个分类里最后一个板块往下滚持续加载（原型数据循环，加载 8 次后给「去看全部」） */
(() => {
  const feed = document.getElementById('mt-feed');
  if (!feed) return;
  const tabs = [...feed.querySelectorAll('[data-feed-tab]')];
  const panels = [...feed.querySelectorAll('[data-feed-panel]')];
  const MAX = 8;
  const ALL = {
    drama: ['去影视看全部作品', 'https://tiaoyue-guonei.vercel.app/影视/影视首页.html'],
    video: ['去短视频看全部', 'https://tiaoyue-guonei.vercel.app/短视频/短视频-首页.html'],
    work: ['去画布看全部精选', 'https://tiaoyue-guonei.vercel.app/画布/画布首页.html'],
    script: ['去剧本广场看全部', 'https://tiaoyue-guonei.vercel.app/剧本/剧本首页.html'],
    asset: ['去资产库看全部', 'https://tiaoyue-guonei.vercel.app/资产/资产-官方资产库.html'],
  };

  const io = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    const panel = target.closest('[data-feed-panel]');
    const grow = growers.get(panel.querySelector('.mt-endless .v2-wall, .mt-endless [data-rail-row]'));
    const count = Number(target.dataset.count || 0);
    if (!grow || count >= MAX) {
      io.unobserve(target);
      const [label, href] = ALL[panel.dataset.feedPanel];
      target.innerHTML = `<span>已经到底了</span><a class="btn btn--soft" href="${href}">${label}</a>`;
      target.classList.add('is-end');
      return;
    }
    target.dataset.count = count + 1;
    grow();
    // 加载后哨兵若仍在视口内，重新观察一次，接着加载
    io.unobserve(target);
    requestAnimationFrame(() => io.observe(target));
  }), { rootMargin: '0px 0px 600px 0px' });

  panels.forEach((panel) => {
    panel.lastElementChild.classList.add('mt-endless');
    const sentinel = Object.assign(document.createElement('div'), { className: 'mt-feed__more' });
    sentinel.innerHTML = '<span class="mt-feed__spin" aria-hidden="true"></span><span>加载更多…</span>';
    panel.append(sentinel);
  });

  const bar = feed.querySelector('.mt-feed__bar');
  const select = (key, { focus = false, scroll = true } = {}) => {
    tabs.forEach((tab) => {
      const on = tab.dataset.feedTab === key;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      if (on && focus) tab.focus();
    });
    panels.forEach((panel) => {
      const on = panel.dataset.feedPanel === key;
      panel.hidden = !on;
      const sentinel = panel.querySelector('.mt-feed__more');
      if (on && !sentinel.classList.contains('is-end')) io.observe(sentinel);
      else io.unobserve(sentinel);
    });
    // 切 Tab 时 Tab 栏已吸顶，就回到这一类的开头
    if (scroll && bar.getBoundingClientRect().top <= 72) feed.scrollIntoView({ behavior: 'instant' });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab.dataset.feedTab));
    tab.addEventListener('keydown', (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      select(tabs[(i + step + tabs.length) % tabs.length].dataset.feedTab, { focus: true });
    });
  });
  select(tabs[0].dataset.feedTab, { scroll: false });

  /* 页面上的分类入口（宣传位、开始创作里的链接）：桌面切到所属 Tab 再滚过去；手机端没有 Feed，切到发现 Tab。?tab= 直达 */
  const PANEL_OF = { drama: 'drama', video: 'video', mcn: 'video', work: 'work', inspiration: 'script', script: 'script', ip: 'script', asset: 'asset', artist: 'asset' };
  const mobileTabs = document.querySelector('ty-home-tabs');
  const open = (key, behavior) => {
    if (desktop.matches && PANEL_OF[key]) {
      select(PANEL_OF[key], { scroll: false });
      const section = document.getElementById(`sec-${key}`);
      const panel = document.getElementById(`mt-panel-${PANEL_OF[key]}`);
      const first = panel.firstElementChild === section;
      (first || !section ? feed : section).scrollIntoView({ behavior });
      return;
    }
    mobileTabs?.show(key);
    document.getElementById('discover')?.scrollIntoView({ behavior });
  };
  document.querySelectorAll('[data-home-tab]').forEach((link) => link.addEventListener('click', (event) => {
    event.preventDefault();
    const key = link.dataset.homeTab;
    const url = new URL(location.href);
    url.searchParams.set('tab', key);
    url.hash = '';
    history.replaceState(null, '', url);
    open(key, reduce.matches ? 'instant' : 'smooth');
  }));
  const initial = new URLSearchParams(location.search).get('tab');
  customElements.whenDefined('ty-home-tabs').then(() => mobileTabs?.show(PANEL_OF[initial] ? initial : mobileTabs.dataset.active || 'video', false));
  if (PANEL_OF[initial]) addEventListener('load', () => open(initial, 'instant'), { once: true });
})();

// 横向轨道（手机端）：左右翻一屏，到头隐藏对应箭头
document.querySelectorAll('[data-v2-rail]').forEach((rail) => {
  const row = rail.querySelector('[data-rail-row]');
  const prev = rail.querySelector('[data-rail-step="-1"]');
  const next = rail.querySelector('[data-rail-step="1"]');
  const sync = () => {
    const max = row.scrollWidth - row.clientWidth;
    prev.hidden = row.scrollLeft <= 2;
    next.hidden = row.scrollLeft >= max - 2;
    const media = row.querySelector('.v2-card__media, .hcard__media, .v2-artist__media');
    rail.style.setProperty('--nav-h', media ? `${media.offsetHeight}px` : '100%');
  };
  rail.addEventListener('click', (event) => {
    const step = event.target.closest('[data-rail-step]');
    if (step) row.scrollBy({ left: Number(step.dataset.railStep) * row.clientWidth });
  });
  row.addEventListener('scroll', sync, { passive: true });
  new ResizeObserver(sync).observe(row);
  sync();
});

/* 活动轮播（手机端）：一次显示 --per 张，按张前进，悬停暂停 */
(() => {
  const banners = document.querySelector('[data-banners]');
  if (!banners) return;
  const track = banners.querySelector('[data-banners-track]');
  const slides = [...track.children];
  const prev = banners.querySelector('[data-banners-prev]');
  const next = banners.querySelector('[data-banners-next]');
  let page = 0;
  let timer = null;
  const steps = () => Math.max(1, slides.length - (Number(getComputedStyle(banners).getPropertyValue('--per')) || 1) + 1);
  const render = () => {
    if (!slides[0]?.offsetWidth) return;
    const count = steps();
    page = Math.min(page, count - 1);
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    track.style.transform = `translateX(${-page * (slides[0].getBoundingClientRect().width + gap)}px)`;
    prev.disabled = page === 0;
    next.disabled = page === count - 1;
  };
  const restart = () => {
    clearTimeout(timer);
    if (reduce.matches || document.hidden || banners.matches(':hover') || !banners.offsetParent) return;
    timer = setTimeout(() => go(page + 1), 4500);
  };
  const go = (to) => { page = (to + steps()) % steps(); render(); restart(); };
  prev.addEventListener('click', () => go(page - 1));
  next.addEventListener('click', () => go(page + 1));
  banners.addEventListener('mouseenter', () => clearTimeout(timer));
  banners.addEventListener('mouseleave', restart);
  document.addEventListener('visibilitychange', restart);
  new ResizeObserver(render).observe(banners);
  render();
  restart();
})();

// 顶部 Banner：全页唯一保留动效的位置。进度条走完换下一张（悬停暂停），只有当前这张的背景视频在播；不再做鼠标倾斜
(() => {
  const promo = document.querySelector('[data-promo]');
  if (!promo) return;
  const slides = [...promo.querySelectorAll('[data-promo-slide]')];
  const dots = [...promo.querySelectorAll('[data-promo-dot]')];
  let index = 0;
  let inView = false;
  const videoOf = (slide) => [...slide.querySelectorAll('video')].find((video) => video.offsetWidth) || slide.querySelector('video');
  const sync = () => slides.forEach((slide, i) => {
    const on = i === index;
    slide.classList.toggle('is-on', on);
    slide.inert = !on;
    dots[i].setAttribute('aria-current', String(on));
    const video = videoOf(slide);
    slide.querySelectorAll('video').forEach((other) => {
      if (other === video || other.paused) return;
      video.currentTime = other.currentTime;
      other.pause();
    });
    const live = inView && !reduce.matches;
    if (on && live) {
      video.preload = 'auto';
      video.play().catch(() => {});
    } else {
      video.pause();
      if (live && i === (index + 1) % slides.length) video.preload = 'auto';
    }
  });
  const go = (to) => {
    index = (to + slides.length) % slides.length;
    videoOf(slides[index]).currentTime = 0;
    sync();
  };
  dots.forEach((dot, i) => dot.addEventListener('click', () => go(i)));
  promo.addEventListener('animationend', (event) => { if (event.animationName === 'v2-promo-fill') go(index + 1); });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  }).observe(promo);
  new ResizeObserver(() => sync()).observe(promo);
  sync();
})();

document.querySelector('[data-open-gift]')?.addEventListener('click', () => {
  document.querySelector('[data-popup="gift"]')?.showModal();
});
