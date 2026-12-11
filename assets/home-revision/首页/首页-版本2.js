// 线上构建会把视频封面改成 data-poster、进入视口才加载，读封面时两种都认
const posterOf = (video) => video?.poster || (video?.dataset.poster ? new URL(video.dataset.poster, location.href).href : '');

// 同一屏进来的预览视频轮流起播：上一个缓冲够了（或等满 2.5 秒）再起下一个，开头 2 秒先让首屏图片加载。一排视频同时起播会抢带宽，网慢时一起卡住
const playInTurn = (() => {
  const queue = new Set();
  let current = null;
  let release = null;
  let ready = document.readyState === 'complete';
  const next = () => {
    release?.();
    current = null;
    const [video] = queue;
    if (!ready || !video) return;
    queue.delete(video);
    current = video;
    const done = () => { if (current === video) next(); };
    const timer = setTimeout(done, 2500);
    video.addEventListener('canplaythrough', done, { once: true });
    release = () => { clearTimeout(timer); video.removeEventListener('canplaythrough', done); release = null; };
    video.play().catch(done);
  };
  if (!ready) {
    const go = () => { if (ready) return; ready = true; if (!current) next(); };
    addEventListener('load', go, { once: true });
    setTimeout(go, 2000);
  }
  return {
    play(video) {
      if (video.readyState >= HTMLMediaElement.HAVE_ENOUGH_DATA) return void video.play().catch(() => {});
      queue.add(video);
      if (!current) next();
    },
    pause(video) {
      queue.delete(video);
      video.pause();
      if (video === current) next();
    },
  };
})();

(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  /* 我的项目：搜索图标展开成搜索框，按项目名和说明过滤；Esc 或清空后失焦收起（交互同 <ty-projects>） */
  const recentSearch = document.querySelector('[data-recent-search]');
  if (recentSearch) {
    const toggle = recentSearch.querySelector('[data-search-toggle]');
    const box = recentSearch.querySelector('.section__search-box');
    const input = recentSearch.querySelector('[data-search-input]');
    const cards = [...document.querySelectorAll('.recent-card')];
    const empty = document.querySelector('[data-recent-empty]');
    const setOpen = open => {
      toggle.hidden = open;
      box.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      if (open) input.focus();
    };
    const filter = () => {
      const q = input.value.trim().toLowerCase();
      let shown = 0;
      cards.forEach(card => {
        const hit = !q || card.textContent.toLowerCase().includes(q);
        card.hidden = !hit;
        if (hit) shown += 1;
      });
      empty.hidden = shown > 0;
      empty.nextElementSibling.hidden = shown === 0;
    };
    toggle.addEventListener('click', () => setOpen(true));
    input.addEventListener('input', filter);
    input.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      input.value = '';
      filter();
      setOpen(false);
      toggle.focus();
    });
    input.addEventListener('blur', () => { if (!input.value.trim()) setOpen(false); });
  }

  /* 分类入口：桌面滚到对应分类板块；手机端没有板块，切到发现 Tab。?tab= 直达 */
  const tabs = document.querySelector('ty-home-tabs');
  const validTabs = ['video', 'mcn', 'inspiration', 'work', 'drama', 'asset', 'script', 'ip', 'artist'];
  const initialTab = new URLSearchParams(location.search).get('tab');
  const sectionOf = key => {
    const el = document.getElementById(`sec-${key}`);
    return el && el.offsetParent ? el : null;
  };
  customElements.whenDefined('ty-home-tabs').then(() => {
    tabs.show(validTabs.includes(initialTab) ? initialTab : tabs.dataset.active || 'video', false);
  });
  if (validTabs.includes(initialTab)) {
    addEventListener('load', () => sectionOf(initialTab)?.scrollIntoView({ behavior: 'instant' }), { once: true });
  }
  document.querySelectorAll('[data-home-tab]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      const key = link.dataset.homeTab;
      const behavior = reducedMotion.matches ? 'instant' : 'smooth';
      const section = sectionOf(key);
      const url = new URL(location.href);
      url.searchParams.set('tab', key);
      url.hash = section ? section.id : 'discover';
      history.replaceState(null, '', url);
      if (section) {
        section.scrollIntoView({ behavior });
        return;
      }
      tabs.show(key);
      document.getElementById('discover').scrollIntoView({ behavior });
    });
  });

  /* 活动轮播：一次显示 --per 张，按张前进，悬停暂停 */
  const banners = document.querySelector('[data-banners]');
  const track = banners.querySelector('[data-banners-track]');
  const slides = [...track.children];
  const prev = banners.querySelector('[data-banners-prev]');
  const next = banners.querySelector('[data-banners-next]');
  let page = 0;
  let timer = null;
  const steps = () => Math.max(1, slides.length - (Number(getComputedStyle(banners).getPropertyValue('--per')) || 1) + 1);
  const render = () => {
    const count = steps();
    page = Math.min(page, count - 1);
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    track.style.transform = `translateX(${-page * (slides[0].getBoundingClientRect().width + gap)}px)`;
    prev.disabled = page === 0;
    next.disabled = page === count - 1;
  };
  const go = (to) => { page = (to + steps()) % steps(); render(); restart(); };
  const restart = () => {
    clearTimeout(timer);
    if (reducedMotion.matches || document.hidden || banners.matches(':hover')) return;
    timer = setTimeout(() => go(page + 1), 4500);
  };
  prev.addEventListener('click', () => go(page - 1));
  next.addEventListener('click', () => go(page + 1));
  banners.addEventListener('mouseenter', () => clearTimeout(timer));
  banners.addEventListener('mouseleave', restart);
  document.addEventListener('visibilitychange', restart);
  new ResizeObserver(render).observe(banners);
  render();
  restart();
})();

// 分类板块：卡片、悬停预览、作品详情都复用首页 Tab（TY.homeCards）；创意灵感用灵感卡片，艺人库卡片写在页面里
(() => {
  const { homeCards } = window.TY || {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  /* 板块条目取 首页-作品数据.js（两个版本共用）。剧本、IP 卡片标题旁放不下徽标（版本2.css 隐藏），集数 / 字数挪到标签行 */
  const FEED = window.HOME_FEED || {};
  /* 免费资产板块四类轮流排（服装、人物、场景、道具），相邻卡片类别不同；点卡片仍走资产库详情 */
  const mixKinds = (list = []) => {
    const groups = [...list.reduce((map, it) => map.set(it.chip, [...(map.get(it.chip) || []), it]), new Map()).values()];
    return Array.from({ length: Math.max(0, ...groups.map((g) => g.length)) }, (_, i) => groups.map((g) => g[i])).flat().filter(Boolean);
  };
  const badgeToTag = (list = []) => list.map((it) => ({ ...it, badges: [], tags: [...it.badges, ...it.tags] }));
  const PAGE_ITEMS = { video: FEED.video, mcn: FEED.mcn, work: FEED.work, script: badgeToTag(FEED.script), ip: badgeToTag(FEED.ip), asset: mixKinds(window.TY?.HOME_TABS.asset.items) };

  /* 板块卡片的预览视频：进入视口自动播放，离开暂停；减少动态效果时只显示封面 */
  const cardVideos = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (isIntersecting) playInTurn.play(target);
    else playInTurn.pause(target);
  }), { threshold: 0.25 });
  const autoplayCards = (row, key) => {
    if (reduce.matches) return;
    row.querySelectorAll('.hcard').forEach((card) => {
      const src = PAGE_ITEMS[key] ? PAGE_ITEMS[key][itemIndex(card)]?.video : homeCards.video(key, itemIndex(card));
      const img = card.querySelector('.hcard__media img');
      if (!src || !img) return;
      const video = Object.assign(document.createElement('video'), { src, muted: true, loop: true, playsInline: true, preload: 'none' });
      video.className = 'hcard__video';
      video.setAttribute('aria-hidden', 'true');
      video.addEventListener('playing', () => video.classList.add('is-on'), { once: true });
      img.after(video);
      cardVideos.observe(video);
    });
  };

  /* 一排里同图卡片轮流排开，不扎堆；IP 和剧本广场同一份数据，IP 从后半段开始，两排不撞。data-index 记原始序号给预览和详情用 */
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
  const itemIndex = (card) => Number(card.dataset.index);
  /* 板块固定三排：条目不够就按原顺序补齐（复制件保留 data-index，预览和详情照常） */
  const fill = (row, total = 18) => {
    const cards = [...row.children];
    for (let i = 0; cards.length && row.children.length < total; i += 1) row.append(cards[i % cards.length].cloneNode(true));
  };
  /* 免费资产瀑布流（样式见 版本2.css #sec-asset）：每次往最矮的一列放一张，从队列前 6 张里挑和这一列上一张、左右两列最后一张都不同类的，
     竖着横着都不扎堆；每张卡按实际高度 + 列间距占几条 1px 行轨。每列放 4 张，行高截在最矮那一列的底；列数随断点变，宽度变了就重排 */
  const masonry = (row) => {
    const pool = [...row.children];
    const kindOf = (card) => [...card.classList].find((c) => c.startsWith('lcard--'));
    const layout = () => {
      if (!row.offsetWidth) return;
      // 先清掉上次的摆放再读列数：卡片还在上次的第 5、6 列时，网格会多出隐式列
      pool.forEach((card) => { card.hidden = false; card.style.gridArea = ''; });
      const style = getComputedStyle(row);
      const cols = style.gridTemplateColumns.split(' ').length;
      const gap = parseFloat(style.columnGap) || 0;
      const heights = new Map(pool.map((card) => [card, Math.ceil(card.getBoundingClientRect().height + gap)]));
      const ends = Array(cols).fill(0);
      const last = Array(cols).fill('');
      const queue = [...pool];
      const placed = new Set();
      while (queue.length && placed.size < cols * 4) {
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
  };

  // 灵感封面只给首页展示的这 12 个故事配了图（assets/v2/insp-<id>.jpg），其余仍是空封面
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

  document.querySelectorAll('[data-cat]').forEach((section) => {
    const key = section.dataset.cat;
    const row = section.querySelector('[data-rail-row]');
    if (key === 'inspiration') {
      renderInspiration(row);
      return;
    }
    if (key === 'artist') {
      fill(row);
      return;
    }
    if (!homeCards) return;
    row.innerHTML = homeCards.html(key, PAGE_ITEMS[key]);
    arrange(row, key);
    fill(row);
    autoplayCards(row, key);
    if (key === 'asset') masonry(row);
    row.addEventListener('click', (event) => {
      const card = event.target.closest('.hcard');
      if (!card || event.target.closest('ty-like-button')) return;
      if (event.target.closest('[data-mcn-go]')) {
        location.href = `../短视频/短视频-账号创作.html?mode=replica&account=${card.dataset.mcn}`;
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

// 社区视频墙：点视频打开作品详情（同首页 Tab 的播放详情），详情底部作品条是墙上当前可见的视频；简介取 首页-作品数据.js 里同一条
(() => {
  const wall = document.querySelector('.v2-wall');
  const { homeCards } = window.TY || {};
  if (!wall || !homeCards?.openItems) return;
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

// 社区视频墙：每条左上角爆款标签（同爆款AI剧 Tab 卡片，文字取 首页-作品数据.js 同一条的 tag）；右上角收藏，带数字（和首页 Tab 卡片同款）；数字优先取同一条的 like，没有就按标题给一个固定值；点收藏不跳转
document.querySelectorAll('.v2-wall__item').forEach((item) => {
  const like = Object.assign(document.createElement('ty-like-button'), { className: 'v2-wall__like' });
  const poster = posterOf(item.querySelector('video'));
  const title = item.querySelector('.v2-wall__cap b')?.textContent || '';
  const feed = window.HOME_FEED?.drama.find((d) => d.img === poster);
  if (feed?.tag) item.prepend(Object.assign(document.createElement('span'), { className: 'hcard__tag hcard__tag--drama', textContent: feed.tag }));
  const seed = [...title].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 9973, 7);
  like.setAttribute('count', feed?.like ?? 800 + (seed * 37) % 9200);
  like.addEventListener('click', (event) => { event.preventDefault(); event.stopPropagation(); });
  item.append(like);
});

// 横向轨道：左右翻一屏，到头隐藏对应箭头；箭头高度跟第一张卡片的画面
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

// 循环视频：进入视口才播放，离开暂停；减少动态效果时只显示封面
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const io = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (isIntersecting) playInTurn.play(target);
    else playInTurn.pause(target);
  }), { threshold: 0.25 });
  document.querySelectorAll('video[data-autoplay]').forEach((video) => io.observe(video));
})();

// 板块标题进入视口时扫一道品牌色，只播一次
(() => {
  const io = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    target.classList.add('is-in');
    io.unobserve(target);
  }), { threshold: 0.6 });
  document.querySelectorAll('.v2-head, .v2-more__head').forEach((head) => io.observe(head));
})();

// 福利轮播：进度条走完换下一张（悬停时进度条暂停），点进度条直接切；只有当前这张的背景视频在播，切到哪张就从头播（6 秒一张，视频 8 秒，不会播到循环接缝）
(() => {
  const promo = document.querySelector('[data-promo]');
  if (!promo) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const slides = [...promo.querySelectorAll('[data-promo-slide]')];
  const dots = [...promo.querySelectorAll('[data-promo-dot]')];
  let index = 0;
  let inView = false;
  // 一张可以备宽窄两版视频（CSS 按轮播宽只显示一版），播放、预载、回到开头都只认显示着的那版
  const videoOf = (slide) => [...slide.querySelectorAll('video')].find((video) => video.offsetWidth) || slide.querySelector('video');
  const sync = () => slides.forEach((slide, i) => {
    const on = i === index;
    slide.classList.toggle('is-on', on);
    slide.inert = !on;
    dots[i].setAttribute('aria-current', String(on));
    const video = videoOf(slide);
    // 拉宽拉窄换版时，新显示的那版接着旧版的进度播，不重放进场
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
      // 下一张提前缓冲，切过去直接动起来，不先停在封面上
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

// 无限画布横幅：鼠标位置写进 --v2-mx / --v2-my，给悬停点阵的光圈定位
document.querySelectorAll('.v2-canvas, .v2-world').forEach((banner) => {
  let frame = 0;
  let x = 0;
  let y = 0;
  banner.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    x = event.clientX;
    y = event.clientY;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const box = banner.getBoundingClientRect();
      banner.style.setProperty('--v2-mx', `${x - box.left}px`);
      banner.style.setProperty('--v2-my', `${y - box.top}px`);
    });
  }, { passive: true });
});

// 福利轮播：鼠标相对中心的位置（-1 ~ 1）写进 --tilt-x / --tilt-y，驱动整卡倾斜和前后景微移；移出归零
document.querySelectorAll('.v2-promo').forEach((promo) => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let frame = 0;
  let x = 0;
  let y = 0;
  const set = (tx, ty) => {
    promo.style.setProperty('--tilt-x', tx.toFixed(3));
    promo.style.setProperty('--tilt-y', ty.toFixed(3));
  };
  promo.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    x = event.clientX;
    y = event.clientY;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const box = promo.getBoundingClientRect();
      set(((x - box.left) / box.width) * 2 - 1, ((y - box.top) / box.height) * 2 - 1);
    });
  }, { passive: true });
  promo.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    set(0, 0);
  });
});

// 一句话拍短视频：几个示例想法轮播（输入框占位打字、手机换成片、便签换脚本、分镜换画面），点标签把想法填进输入框；发送进短视频对话页（mode=hot + idea）直接开聊，没输入就用当前示例。用户开始输入后停止轮播，不在视口时暂停
document.querySelectorAll('[data-world]').forEach((world) => {
  const form = world.querySelector('[data-world-form]');
  const input = world.querySelector('[data-world-input]');
  const video = world.querySelector('[data-world-video]');
  const cap = world.querySelector('[data-world-cap]');
  const script = world.querySelector('[data-world-script]');
  const board = [...world.querySelectorAll('[data-world-board] img')];
  const views = world.querySelector('[data-world-views]');
  const phone = video.parentElement;
  const chips = [...world.querySelectorAll('[data-world-chip]')];
  const ideas = [
    { text: '橘猫的一天：从赖床到拆家', clip: 'cat', views: '12.8w', shots: ['橘猫赖床伸懒腰', '跳上桌打翻水杯', '回头装无辜'] },
    { text: '深夜食堂，一碗拉面的治愈时刻', clip: 'ramen', views: '9.6w', shots: ['雨夜推开小店的门', '热汤浇上面的特写', '第一口，热气扑脸'] },
    { text: '周末 citywalk，带你逛老城小巷', clip: 'citywalk', views: '15.2w', shots: ['清晨巷口的早餐摊', '转角撞见老书店', '傍晚天台看日落'] },
    { text: '通勤一周穿搭，七天不重样', clip: 'outfit', views: '20.4w', shots: ['周一 · 西装利落', '周三 · 针织温柔', '周五 · 牛仔松弛'] },
  ];
  const HOLD = 6000;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  world.style.setProperty('--v2-world-hold', `${HOLD}ms`);
  let item = 0;
  let visible = false;
  let manual = false;
  let cycle = 0;
  let typer = 0;
  const typeHint = (full) => {
    clearInterval(typer);
    if (still || input.value) { input.placeholder = full; return; }
    let n = 0;
    input.placeholder = '';
    typer = setInterval(() => {
      n += 1;
      input.placeholder = full.slice(0, n);
      if (n >= full.length) clearInterval(typer);
    }, 60);
  };
  const show = (index) => {
    item = index;
    const idea = ideas[item];
    const poster = `./assets/v2/sv-${idea.clip}.jpg`;
    chips.forEach((chip, i) => chip.classList.toggle('is-on', i === item));
    cap.textContent = idea.text;
    views.textContent = idea.views;
    script.innerHTML = idea.shots.map((shot, i) => `<li><i>0${i + 1}</i>${shot}</li>`).join('');
    board.forEach((img) => { img.src = poster; });
    typeHint(idea.text);
    phone.classList.add('is-swap');
    setTimeout(() => {
      video.poster = poster;
      video.src = `./assets/v2/sv-${idea.clip}.mp4`;
      if (visible && !still) video.play().catch(() => {});
      phone.classList.remove('is-swap');
    }, 200);
    world.classList.remove('is-run');
    void world.offsetWidth;
    world.classList.add('is-run');
  };
  const schedule = () => {
    clearTimeout(cycle);
    if (visible && !manual && !still) cycle = setTimeout(() => { show((item + 1) % ideas.length); schedule(); }, HOLD);
  };
  const stop = () => { manual = true; clearTimeout(cycle); };
  chips.forEach((chip, i) => chip.addEventListener('click', () => {
    stop();
    input.value = ideas[i].text;
    show(i);
    input.focus();
  }));
  input.addEventListener('input', stop);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const idea = input.value.trim() || ideas[item].text;
    location.href = `${form.getAttribute('action')}?${new URLSearchParams({ mode: 'hot', idea, auto: '1' })}`;
  });
  show(0);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !still) video.play().catch(() => {});
    else video.pause();
    schedule();
  }).observe(world);
});

// 滑动效果：板块标题、卡片、视频墙、功能标签进入视口时依次上浮（样式见 版本2.css「滑动效果」）。同一帧进来的一批按从上到下、从左到右错开；
// 往回滚时从屏幕顶边进来的直接显示，不倒着播。创意灵感这类晚渲染的卡片进来后再补上。手机端、减少动态效果时不加
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(min-width: 768px)').matches) return;
  const ITEMS = '.v2-flow .v2-head > *, .v2-more__head, .v2-wall__item, .v2-flow .v2-wall__more, .v2-cat [data-rail-row] > *, .v2-more__chips > *';
  const band = (entry) => Math.round(entry.boundingClientRect.top / 48);
  const io = new IntersectionObserver((entries) => {
    entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => band(a) - band(b) || a.boundingClientRect.left - b.boundingClientRect.left)
      .forEach((entry, i) => {
        io.unobserve(entry.target);
        if (entry.boundingClientRect.top < 0) {
          entry.target.classList.add('is-risen', 'is-quiet');
          return;
        }
        entry.target.style.setProperty('--rise-i', Math.min(i, 8));
        entry.target.classList.add('is-risen');
      });
  }, { rootMargin: '0px 0px -8% 0px' });
  const seen = new WeakSet();
  const watch = () => document.querySelectorAll(ITEMS).forEach((el) => {
    if (seen.has(el)) return;
    seen.add(el);
    el.classList.add('v2-rise');
    io.observe(el);
  });
  watch();
  const rows = new MutationObserver(watch);
  document.querySelectorAll('.v2-cat [data-rail-row]').forEach((row) => rows.observe(row, { childList: true }));
})();
