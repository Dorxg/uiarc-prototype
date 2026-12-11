// 官方合作落地页：入场动画、数据条计数（读屏只读终值）、页内目录滑动高亮
const OP_MOTION = document.documentElement.classList.contains('op-motion');

// 数字从 0 计数到终值，最后几位慢下来；宽度按终值预留，单位不跟着跳
const opCount = (el, to, { duration = 1400, delay = 0, decimals = 0, format = (n) => n } = {}) => {
  const start = performance.now() + delay;
  const step = (now) => {
    const t = Math.min(1, Math.max(0, (now - start) / duration));
    const value = to * (1 - (1 - t) ** 4);
    el.textContent = format(decimals ? value.toFixed(decimals) : Math.round(value));
    if (t < 1) requestAnimationFrame(step);
  };
  el.textContent = format(decimals ? (0).toFixed(decimals) : 0);
  requestAnimationFrame(step);
};

(() => {
  const nums = [...document.querySelectorAll('.op-stats [data-count]')];
  nums.forEach((el) => {
    el.style.minWidth = `${el.dataset.count.length}ch`;
    el.setAttribute('aria-hidden', 'true');
    const sr = document.createElement('span');
    sr.className = 'op-sr';
    sr.textContent = el.dataset.count;
    el.before(sr);
  });
})();

// 入场：同一组里按顺序错开 70ms（--i），进视口加 .is-in，动画走完加 .is-done 让悬停过渡接手
(() => {
  if (!OP_MOTION) return;
  const GROUPS = ['.op-hero__copy > *', '.op-stat', '.op-sec__head', '.op-offer__item', '.op-track > li', '.op-want__grid > li', '.op-dirs > li', '.op-who', '.op-cta', '.op-steps > li', '.op-features', '.op-ns__stat', '.op-ns__points > li', '.op-phone', '.op-wall', '.op-press__lead', '.op-press__list > li', '.op-teams__head', '.op-teams__list > li', '.op-foot', '.op-foot__top', '.op-foot__steps > li', '.op-foot__nav'];
  const targets = [];
  GROUPS.forEach((sel) => {
    const byParent = new Map();
    document.querySelectorAll(`.op ${sel}`).forEach((el) => {
      const list = byParent.get(el.parentElement) || [];
      el.style.setProperty('--i', list.length);
      list.push(el);
      byParent.set(el.parentElement, list);
      targets.push(el);
    });
  });
  const play = (ico) => {
    ico.classList.remove('is-play');
    ico.getBoundingClientRect();
    ico.classList.add('is-play');
  };
  document.querySelectorAll('.op h2 > .op-ico').forEach((ico) => {
    ico.parentElement.addEventListener('pointerenter', () => play(ico));
    ico.addEventListener('animationend', () => ico.classList.remove('is-play'));
  });
  const show = (el) => {
    el.classList.add('is-in');
    const i = Number(el.style.getPropertyValue('--i')) || 0;
    setTimeout(() => el.classList.add('is-done'), 680 + i * 70);
    const ico = el.querySelector('h2 > .op-ico');
    if (ico) setTimeout(() => play(ico), 1000);
    el.querySelectorAll('[data-op-count]').forEach((num) => opCount(num, Number(num.dataset.opCount), { delay: 300, duration: 1800 }));
  };

  const hero = document.querySelector('.op-hero');
  const rankUp = hero?.querySelector('.op-rank__up b');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    hero?.classList.add('is-in');
    hero?.querySelectorAll('.op-hero__copy > *, .op-features').forEach(show);
    if (rankUp) opCount(rankUp, 1140, { delay: 700, duration: 1200, format: (n) => `${n}%` });
  }));

  const stats = document.querySelector('.op-stats');
  const io = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    io.unobserve(entry.target);
    if (entry.target === stats) {
      stats.classList.add('is-in');
      stats.querySelectorAll('[data-count]').forEach((el, i) => opCount(el, Number(el.dataset.count), { delay: 200 + i * 90, decimals: (el.dataset.count.split('.')[1] || '').length }));
      return;
    }
    show(entry.target);
  }), { rootMargin: '0px 0px -40px 0px' });
  targets.filter((el) => !hero?.contains(el)).forEach((el) => io.observe(el));
  if (stats) io.observe(stats);
})();

// 创作工具 scroll-story：标题和左右两栏吸住后，按滚过的距离每 --op-step 切一步；右边只显示当前这段示意动画，切到时从头播一遍；点步骤名滚到对应进度
(() => {
  const story = document.querySelector('.op-story');
  const pin = document.querySelector('.op-story__pin');
  const track = document.querySelector('.op-track');
  const items = [...document.querySelectorAll('.op-track__item')];
  const shots = [...document.querySelectorAll('.op-shot')];
  if (!track || !shots.length) return;
  let current = -1;
  let inView = false;
  const playOnly = () => shots.forEach((shot, i) => shot.classList.toggle('is-play', inView && i === current));
  const set = (index) => {
    if (index === current) return;
    current = index;
    const stacked = !pinned();
    items.forEach((item, i) => {
      item.classList.toggle('is-on', i === index);
      item.classList.toggle('is-past', i < index);
      const head = item.querySelector('.op-track__head');
      if (i === index) head.setAttribute('aria-current', 'step');
      else head.removeAttribute('aria-current');
      item.querySelector('.op-track__body').inert = !stacked && i !== index;
    });
    shots.forEach((shot, i) => shot.classList.toggle('is-on', i === index));
    track.style.setProperty('--p', index / (shots.length - 1));
    playOnly();
  };
  const step = () => parseFloat(getComputedStyle(story).getPropertyValue('--op-step')) || 360;
  const pinTop = () => parseFloat(getComputedStyle(pin).top) || 0;
  const pinned = () => getComputedStyle(pin).position === 'sticky';
  let raf = 0;
  const sync = () => {
    raf = 0;
    if (!pinned()) return set(0);
    const scrolled = pinTop() - story.getBoundingClientRect().top;
    set(Math.max(0, Math.min(shots.length - 1, Math.floor((scrolled + step() / 2) / step()))));
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(sync); };
  addEventListener('scroll', queue, { passive: true, capture: true });
  addEventListener('resize', () => { current = -1; queue(); });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    playOnly();
  }).observe(document.querySelector('.op-shots'));
  track.addEventListener('click', (event) => {
    const head = event.target.closest('[data-shot]');
    if (!head) return;
    const i = Number(head.dataset.shot);
    if (!pinned()) return shots[i].scrollIntoView({ block: 'center' });
    scrollTo({ top: story.getBoundingClientRect().top + scrollY - pinTop() + i * step() });
  });
  sync();
})();

// 背景点阵：光标附近的点亮起来，触屏不跟随
(() => {
  const main = document.querySelector('main.mt-home--arc');
  if (!main || !matchMedia('(hover: hover)').matches) return;
  let raf = 0;
  let x = 0;
  let y = 0;
  const paint = () => {
    raf = 0;
    const rect = main.getBoundingClientRect();
    main.style.setProperty('--mx', `${x - rect.left}px`);
    main.style.setProperty('--my', `${y - rect.top}px`);
  };
  main.addEventListener('pointermove', (event) => {
    x = event.clientX;
    y = event.clientY;
    main.toggleAttribute('data-dots-on', true);
    if (!raf) raf = requestAnimationFrame(paint);
  });
  main.addEventListener('pointerleave', () => main.removeAttribute('data-dots-on'));
  main.addEventListener('pointermove', (event) => {
    const card = event.target.closest('.op-offer__item, .op-dir, .op-want, .op-team');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--cx', `${event.clientX - rect.left}px`);
    card.style.setProperty('--cy', `${event.clientY - rect.top}px`);
  });
})();

// 页内目录：滚到哪段亮哪段，高亮块在选项之间滑动
(() => {
  const nav = document.querySelector('.op-nav');
  const links = [...document.querySelectorAll('.op-nav a')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (!nav || !sections.length) return;
  const pill = document.createElement('span');
  pill.className = 'op-nav__pill';
  pill.setAttribute('aria-hidden', 'true');
  nav.prepend(pill);
  nav.dataset.pill = '';
  let raf = 0;
  let placed = false;
  // 点目录跳到靠底的分区时页面滚不到判定线，先锁住点中的那项，用户自己再滚动时解锁
  let picked = null;
  nav.addEventListener('click', (event) => {
    const a = event.target.closest('a');
    if (a) picked = document.querySelector(a.getAttribute('href'));
  });
  const release = () => { picked = null; };
  ['wheel', 'touchstart', 'keydown'].forEach((type) => addEventListener(type, release, { passive: true }));
  const hero = document.querySelector('.op-hero');
  const sync = () => {
    raf = 0;
    nav.classList.toggle('is-solid', !hero || hero.getBoundingClientRect().top < nav.getBoundingClientRect().bottom - 120);
    const line = innerHeight * 0.35;
    let current = null;
    sections.forEach((sec) => { if (sec.getBoundingClientRect().top <= line) current = sec; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) current = sections.at(-1);
    if (picked) current = picked;
    let on = null;
    links.forEach((a) => {
      if (current && a.getAttribute('href') === `#${current.id}`) {
        a.setAttribute('aria-current', 'location');
        on = a;
      } else a.removeAttribute('aria-current');
    });
    if (!on) {
      pill.style.opacity = '0';
      return;
    }
    if (!placed) pill.style.transition = 'none';
    pill.style.transform = `translateX(${on.offsetLeft}px)`;
    pill.style.width = `${on.offsetWidth}px`;
    pill.style.opacity = '1';
    if (!placed) {
      pill.offsetWidth;
      pill.style.transition = '';
      placed = true;
    }
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(sync); };
  addEventListener('scroll', queue, { passive: true, capture: true });
  addEventListener('resize', queue);
  document.fonts?.ready.then(queue);
  sync();
})();

// 爆款案例海报墙：允许动效时复制一份做无缝轮播；悬停 / 聚焦时播放该海报的片段，移开暂停
(() => {
  const rows = [...document.querySelectorAll('.op-wall__row')];
  if (!rows.length) return;
  if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    rows.forEach((row) => {
      [...row.children].forEach((li) => {
        const copy = li.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        copy.inert = true;
        row.append(copy);
      });
      row.dataset.loop = '';
    });
  }
  const play = (card) => {
    const video = card.querySelector('video');
    if (!video) return;
    if (!video.src) video.src = video.dataset.src;
    video.play().then(() => card.classList.add('is-playing')).catch(() => {});
  };
  const stop = (card) => {
    const video = card.querySelector('video');
    if (!video) return;
    video.pause();
    card.classList.remove('is-playing');
  };
  document.querySelectorAll('.op-case').forEach((card) => {
    card.addEventListener('pointerenter', () => play(card));
    card.addEventListener('pointerleave', () => stop(card));
    card.addEventListener('focus', () => play(card));
    card.addEventListener('blur', () => stop(card));
  });
})();

// 合作剧轮播：当前圆点的进度条动画走完就切下一部（悬停 / 聚焦时 CSS 暂停进度条）；减少动态效果时不自动切
(() => {
  const root = document.querySelector('.op-features');
  if (!root) return;
  if (new URLSearchParams(location.search).get('rank') === 'list') root.classList.remove('op-features--acc');
  const accordion = root.classList.contains('op-features--acc');
  const slides = [...root.querySelectorAll('.op-feature')];
  const dots = [...root.querySelectorAll('.op-features__dot')];
  if (slides.length < 2) {
    root.querySelector('.op-features__ctrl')?.remove();
    const rev = slides[0]?.querySelector('[data-rev]');
    if (rev && OP_MOTION) opCount(rev, Number(rev.dataset.rev), { delay: 350, duration: 1600, format: (n) => Number(n).toLocaleString('en-US') });
    return;
  }
  let current = 0;
  const list = !!root.closest('.op-hero');
  const go = (index) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const on = i === current;
      slide.classList.toggle('is-on', on);
      if (!list) slide.inert = !on;
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-on', i === current);
      if (i === current) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    document.querySelectorAll('.op-backdrop img').forEach((img, i) => img.classList.toggle('is-on', i === current));
    const rev = slides[current].querySelector('[data-rev]');
    if (rev && OP_MOTION) opCount(rev, Number(rev.dataset.rev), { delay: 350, duration: 1600, format: (n) => Number(n).toLocaleString('en-US') });
  };
  root.querySelectorAll('[data-rev]').forEach((el) => { el.style.minWidth = `${el.textContent.length}ch`; });
  root.querySelectorAll('[data-step]').forEach((btn) => btn.addEventListener('click', () => go(current + Number(btn.dataset.step))));
  if (list) slides.forEach((slide, i) => slide.addEventListener('click', () => { if (i !== current) go(i); }));
  if (accordion) {
    // 横幅本身可聚焦，圆点只保留给自动切换计时，不进 Tab 顺序；悬停稍作延迟，避免快速划过时来回抖
    root.querySelector('.op-features__ctrl')?.setAttribute('aria-hidden', 'true');
    root.querySelectorAll('.op-features__ctrl button').forEach((btn) => { btn.tabIndex = -1; });
    const hover = matchMedia('(hover: hover) and (pointer: fine)').matches;
    let hoverTimer = 0;
    slides.forEach((slide, i) => {
      slide.tabIndex = 0;
      slide.addEventListener('focus', () => {
        clearTimeout(hoverTimer);
        if (i !== current) go(i);
      });
      if (!hover) return;
      slide.addEventListener('pointerenter', () => {
        clearTimeout(hoverTimer);
        if (i === current) return;
        hoverTimer = setTimeout(() => { if (i !== current) go(i); }, 90);
      });
      slide.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
    });
  }
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => go(i));
    dot.addEventListener('animationend', () => { if (i === current) go(current + 1); });
  });
  go(0);
})();

// 首屏背景：当前这部爆款剧的大图铺满整屏，跟着合作剧轮播一起换（轮播的 go() 切 .is-on）；宽度跟主区域走（--op-mw），光标位置写成 --px / --py 让大图轻微平移
(() => {
  const hero = document.querySelector('.op-hero');
  const op = document.querySelector('.op');
  const main = op?.closest('main');
  if (!hero || !main) return;
  const stage = document.createElement('div');
  stage.className = 'op-backdrop';
  stage.setAttribute('aria-hidden', 'true');
  hero.querySelectorAll('.op-feature').forEach((slide) => {
    const img = document.createElement('img');
    img.src = slide.querySelector('.op-feature__bg').getAttribute('src');
    img.alt = '';
    img.decoding = 'async';
    img.style.setProperty('--pos', slide.style.getPropertyValue('--pos') || '50% 24%');
    img.classList.toggle('is-on', slide.classList.contains('is-on'));
    stage.append(img);
  });
  hero.prepend(stage);
  hero.classList.add('op-hero--stage');

  const fit = () => op.style.setProperty('--op-mw', `${main.clientWidth}px`);
  fit();
  new ResizeObserver(fit).observe(main);

  if (!matchMedia('(prefers-reduced-motion: no-preference) and (pointer: fine)').matches) return;
  let raf = 0;
  hero.addEventListener('pointermove', (event) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const rect = hero.getBoundingClientRect();
      stage.style.setProperty('--px', ((event.clientX - rect.left) / rect.width - 0.5) * 2);
      stage.style.setProperty('--py', ((event.clientY - rect.top) / rect.height - 0.5) * 2);
    });
  });
  hero.addEventListener('pointerleave', () => {
    stage.style.setProperty('--px', 0);
    stage.style.setProperty('--py', 0);
  });
})();
