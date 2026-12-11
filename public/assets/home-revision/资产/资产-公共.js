// 资产板块公共：素材数据、卡片模板、资产加入至弹层、资产使用须知（首次加入时弹出，同意后记住）
(() => {
  const { icon, toast } = window.TY;
  const DIR = new URL("./", document.currentScript.src);
  const own = (name) => new URL(`assets/资产-${name}.jpg`, DIR).href;
  const home = (n) => new URL(`../基座/assets/首页tab/asset-${n}.jpg`, DIR).href;
  const AVATAR = new URL("../基座/assets/首页tab/avatar.jpg", DIR).href;
  const OWNER = "江门9402";

  const POOL = {
    woman: { title: "暗夜贵族·薇拉", kind: "人物", src: own("woman"), shape: "wide" },
    hall: { title: "宴会大厅", kind: "场景", src: own("hall"), shape: "wide" },
    potion: { title: "魔法药剂", kind: "道具", src: own("potion"), shape: "wide" },
    office: { title: "城市办公室", kind: "场景", src: own("office"), shape: "wide" },
    elf: { title: "暗影精灵", kind: "人物", src: own("elf"), shape: "tall" },
    flower: { title: "花嫁·月光湖", kind: "人物", src: own("flower"), shape: "tall" },
    sorceress: { title: "星辰法师", kind: "特效", src: own("sorceress"), shape: "wide" },
    trio: { title: "暗夜三人组", kind: "人物", src: own("trio"), shape: "wide" },
    jade: { title: "翡翠龙纹珠", kind: "道具", src: own("jade"), shape: "square" },
    ranger: { title: "精灵游侠", kind: "人物", src: home(1), shape: "tall" },
    hanfu: { title: "金缕汉服", kind: "服装", src: home(2), shape: "tall" },
    ruqun: { title: "粉纱襦裙", kind: "服装", src: home(3), shape: "tall" },
    gongzhuang: { title: "少女宫装", kind: "人物", src: home(4), shape: "tall" },
    xianzi: { title: "白衣仙子", kind: "人物", src: home(5), shape: "tall" },
    alien: { title: "银面异族", kind: "生物", src: home(6), shape: "tall" },
    hunter: { title: "机械猎手", kind: "人物", src: home(7), shape: "tall" },
    mecha: { title: "机甲战士", kind: "服装", src: home(8), shape: "tall" },
    astronaut: { title: "宇航员", kind: "服装", src: home(9), shape: "tall" },
  };

  const PROJECTS = [
    { name: "追寻光明的英雄故事", count: 12 },
    { name: "以为我是废柴，其实是隐藏大佬", count: 0 },
    { name: "霸总，老婆身份瞒不住了", count: 38 },
    { name: "智能家居的未来探秘", count: 8 },
    { name: "环保科技改变世界", count: 15 },
    { name: "以为我是废柴，其实是天选之子", count: 0 },
    { name: "虚拟现实的新边界", count: 5 },
    { name: "以为我是废柴，其实是隐世高手", count: 0 },
    { name: "传统艺术的现代复兴", count: 7 },
  ];

  const LIKE_KEY = "ty-asset-liked";
  const SEED_LIKES = ["ranger", "hanfu", "woman", "elf", "hunter", "flower", "office", "mecha"];
  const likedSet = () => {
    try {
      const raw = localStorage.getItem(LIKE_KEY);
      if (raw == null) {
        localStorage.setItem(LIKE_KEY, JSON.stringify(SEED_LIKES));
        return new Set(SEED_LIKES);
      }
      return new Set(JSON.parse(raw));
    } catch { return new Set(SEED_LIKES); }
  };
  const persistLike = (asset) => {
    const set = likedSet();
    const id = asset.likeId || asset.key;
    if (asset.liked) set.add(id); else set.delete(id);
    try { localStorage.setItem(LIKE_KEY, JSON.stringify([...set])); } catch {}
  };

  let seq = 0;
  const assetsById = new Map();
  const make = (key, extra = {}) => {
    const asset = { id: extra.id || `a${++seq}`, key, likeId: extra.likeId || key, ...POOL[key], type: "图片", liked: likedSet().has(extra.likeId || key), ...extra };
    assetsById.set(asset.id, asset);
    return asset;
  };

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  const LOGO = new URL("../基座/assets/logo-mark.png", DIR).href;
  const KIND_NAME = { person: "人物", cloth: "服装", scene: "场景", prop: "道具" };
  const officialSrc = (f) => {
    if (!f) return "";
    if (/^(?:https?:|data:|blob:|\/)/.test(f)) return f;
    return new URL(`assets/官方/${f}`, DIR).href;
  };

  const ownerHtml = (a) => a.owner
    ? `<span class="hcard__owner">${esc(a.owner)}</span>`
    : `<span class="hcard__owner"><img src="${AVATAR}" alt="" />${OWNER}</span>`;
  const check = `<span class="check check--float acard__check" aria-hidden="true">${icon("i-check")}</span>`;
  // 多图卡片在类型后标「当前 / 总数」，左右切图时跟着变
  const kindTag = (name, total = 0) => `<span class="hcard__kind">${esc(name)}${total ? `<span class="lcard__n" data-shot-n>1/${total}</span>` : ""}</span>`;
  const likeCountOf = (a) => {
    const n = Number(a.likes);
    if (Number.isFinite(n) && n >= 0) return n;
    const id = String(a.likeId || a.id || a.key || "");
    return 18 + [...id].reduce((s, c) => s + c.charCodeAt(0), 0) % 80;
  };
  const likeBtn = (a) => `<ty-like-button class="hcard__like" count="${likeCountOf(a)}"${a.liked ? " pressed" : ""}></ty-like-button>`;

  // 卡片画面：人物 / 服装 / 道具是「主视图 ⇄ 三视图」，场景是多张场景图，两张以上出左右切换
  const KIND_KEY = { 人物: "person", 服装: "cloth", 场景: "scene", 道具: "prop" };
  const shotSrc = (im) => officialSrc(im.thumb || im.src);
  const shotMedia = (a, name) => {
    const imgs = a.imgs || [];
    const src = imgs.length ? shotSrc(imgs[0]) : officialSrc(a.src);
    const nav = imgs.length > 1 ? `<button type="button" class="hcard__nav hcard__nav--prev" data-act="prev" aria-label="上一张">${icon("i-chevron-l")}</button>
        <button type="button" class="hcard__nav hcard__nav--next" data-act="next" aria-label="下一张">${icon("i-chevron-r")}</button>` : "";
    if (imgs.length < 2) return `<img src="${src}" alt="${esc(imgs[0] ? `${name} · ${imgs[0].n}` : name)}" loading="lazy" />`;
    // 多图排成一条横向轨道，切换时整条平移；后面几张先放 data-src，鼠标进卡片时再加载
    const slides = imgs.map((im, n) => n
      ? `<img data-src="${shotSrc(im)}" alt="${esc(`${name} · ${im.n}`)}" draggable="false" />`
      : `<img src="${src}" alt="${esc(`${name} · ${im.n}`)}" loading="lazy" draggable="false" />`).join("");
    return `<div class="hcard__track" data-track>${slides}</div>${nav}`;
  };
  const warmTrack = (card) => card?.querySelectorAll("[data-track] img[data-src]").forEach((img) => {
    img.src = img.dataset.src;
    img.removeAttribute("data-src");
  });
  ["pointerover", "focusin"].forEach((t) => document.addEventListener(t, (e) => warmTrack(e.target.closest?.(".hcard")), { passive: true }));

  // 切图滑动：旧图留一份副本向外滑走，原 <img> 换成新图从另一侧滑入；新图解码完再动，避免空白
  const slideShot = async (img, src, dir) => {
    img._slide?.forEach((a) => a.finish());
    const token = (img._token = {});
    if (!img.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) { img.src = src; return; }
    const pre = new Image();
    pre.src = src;
    await pre.decode().catch(() => {});
    if (img._token !== token) return;
    const ghost = img.cloneNode();
    ghost.removeAttribute("data-shot");
    ghost.removeAttribute("data-stage-img");
    ghost.className = "shot-ghost";
    Object.assign(ghost.style, { left: `${img.offsetLeft}px`, top: `${img.offsetTop}px`, width: `${img.offsetWidth}px`, height: `${img.offsetHeight}px` });
    img.after(ghost);
    img.src = src;
    const d = `${dir * img.parentElement.clientWidth}px`;
    const opt = { duration: 450, easing: "cubic-bezier(0.25, 0.8, 0.25, 1)" };
    img._slide = [
      img.animate({ translate: [`${d} 0`, "0 0"] }, opt),
      ghost.animate({ translate: ["0 0", `calc(${d} * -1) 0`] }, opt),
    ];
    img._slide[1].onfinish = () => ghost.remove();
  };

  const libCard = (it) => {
    const name = it.name || it.title;
    const kind = KIND_NAME[it.kind] || it.kind || "";
    const brand = it.org ? esc(it.org) : it.type ? `跳跃视界 · ${esc(it.type)}` : "跳跃视界";
    return `<article class="hcard hcard--asset lcard lcard--${it.kind || ""}" data-id="${it.id}" data-i="0" tabindex="0" aria-label="${esc(name)}">
      <div class="hcard__media">
        ${shotMedia(it, name)}
        ${kindTag(kind, it.imgs?.length)}
        ${likeBtn(it)}
      </div>
      <div class="hcard__body">
        <p class="hcard__title">${esc(name)}</p>
        <span class="hcard__owner">${it.org ? "" : `<img src="${LOGO}" alt="" />`}${brand}</span>
        <button type="button" class="acard__add" aria-label="加入项目" data-act="join">${icon("i-plus")}</button>
      </div>
    </article>`;
  };

  const officialCard = (a) => libCard({ ...a, name: a.name || a.title, kind: a.kind });

  // 项目资产 · 公共资产卡片：人物 / 服装 / 场景 / 道具与官方资产库同规格，其余横版 / 竖版混排
  const fileCover = (a) => `<span class="acard__file" role="img" aria-label="${esc(a.title)}">${icon(a.type === "音频" ? "i-music" : "i-play")}<em>${a.type}</em></span>`;

  const projectCard = (a) => {
    const key = KIND_KEY[a.kind];
    const shape = key ? ` lcard--${key}` : a.shape === "tall" ? "" : " hcard--wide";
    return `<article class="hcard hcard--asset hcard--proj${shape}" data-id="${a.id}" data-i="0" data-origin="${esc(a.origin || "")}">
      <div class="hcard__media">${a.src || a.imgs?.length ? shotMedia(a, a.title) : fileCover(a)}
        ${kindTag(a.kind, a.imgs?.length)}${check}${likeBtn(a)}
        <button type="button" class="acard__corner" aria-label="删除" data-act="delete">${icon("i-trash")}</button>
      </div>
      <div class="hcard__body"><p class="hcard__title">${esc(a.title)}</p>${ownerHtml(a)}</div>
      <button type="button" class="acard__add" aria-label="加入其他项目" data-act="join">${icon("i-plus")}</button>
    </article>`;
  };

  // 项目资产 · 生成记录卡片：方形
  const historyCard = (a) => `<article class="hcard hcard--asset hcard--square hcard--proj" data-id="${a.id}">
      <div class="hcard__media"><img src="${a.src}" alt="${esc(a.title)}" loading="lazy" />
        ${kindTag(a.time)}${check}
        <button type="button" class="acard__corner" aria-label="删除" data-act="delete">${icon("i-trash")}</button>
      </div>
      <div class="hcard__body"><p class="hcard__title">${esc(a.title)}</p></div>
      <button type="button" class="acard__add" aria-label="存入公共资产" data-act="publish">${icon("i-folder-plus")}</button>
    </article>`;

  /* 资产使用须知 */

  const NOTICE_KEY = "ty-asset-notice-agreed";
  let noticeEl;
  const noticeHTML = `<div class="modal notice" role="dialog" aria-modal="true" aria-labelledby="asset-notice-title" style="--modal-w: 720px">
      <header class="modal__head">
        <h2 class="modal__title" id="asset-notice-title">资产使用须知</h2>
        <button type="button" class="modal__close" aria-label="关闭" data-notice="cancel">${icon("i-close")}</button>
      </header>
      <div class="modal__body">
        <p class="notice__intro">用户您好！为保障各方权益，使用各类素材需遵守以下规范：</p>
        <ol class="notice__list">
          <li><span class="notice__num" aria-hidden="true">1</span><p>当您使用自行上传的素材（含各类文件及已获授权的肖像、声音等）时，须承诺并保证对其享有合法、完整的知识产权、肖像权授权及其他相关权益；您将其用于模型服务及后续生成内容的行为，绝不会侵犯任何第三方的合法权益。上传权属不明或涉嫌侵权的素材将被视为违约及滥用行为，跳跃视界有权要求您承担违约责任；若因此导致平台遭受第三方追责，您需全额赔偿平台由此产生的一切损失。</p></li>
          <li><span class="notice__num" aria-hidden="true">2</span><p>跳跃视界产品内提供的预置素材均为模型生成内容，仅供您在平台内进行效果体验与内部使用。我们保留对素材进行动态调整的权利，且不作任何明示或暗示的保证。未经书面许可，您不得脱离本平台环境使用、复制或分发这些素材，亦不得将其用于开发同类素材库或开展与跳跃视界存在竞争关系的业务。</p></li>
        </ol>
        <p class="notice__note">您的所有素材调用及内容生成行为均受跳跃视界相关协议的约束。若因您违反相关规则导致功能受限或不可用，跳跃视界对此不承担任何责任。</p>
      </div>
      <label class="notice__agree"><input type="checkbox" data-notice-check /><span class="check" aria-hidden="true">${icon("i-check")}</span>我已阅读并同意上述素材使用规则</label>
      <footer class="modal__foot">
        <button type="button" class="modal__btn modal__btn--line" data-notice="cancel">取消</button>
        <button type="button" class="modal__btn modal__btn--primary" data-notice="ok" disabled>同意并添加</button>
      </footer>
    </div>`;

  const ensureNotice = (force = false) => {
    if (!force && localStorage.getItem(NOTICE_KEY) === "1") return Promise.resolve(true);
    return new Promise((resolve) => {
      if (!noticeEl) {
        noticeEl = document.createElement("div");
        noticeEl.className = "modal-mask";
        noticeEl.hidden = true;
        noticeEl.innerHTML = noticeHTML;
        document.body.append(noticeEl);
      }
      const box = noticeEl.querySelector("[data-notice-check]");
      const ok = noticeEl.querySelector('[data-notice="ok"]');
      const mark = noticeEl.querySelector(".notice__agree .check");
      box.checked = false;
      ok.disabled = true;
      mark.classList.remove("is-on");
      box.onchange = () => { ok.disabled = !box.checked; mark.classList.toggle("is-on", box.checked); };
      const done = (agreed) => {
        noticeEl.hidden = true;
        document.removeEventListener("keydown", onKey);
        if (agreed) localStorage.setItem(NOTICE_KEY, "1");
        resolve(agreed);
      };
      const onKey = (e) => { if (e.key === "Escape") done(false); };
      noticeEl.onclick = (e) => {
        if (e.target === noticeEl) return done(false);
        const act = e.target.closest("[data-notice]")?.dataset.notice;
        if (act === "cancel") done(false);
        if (act === "ok" && !ok.disabled) done(true);
      };
      document.addEventListener("keydown", onKey);
      noticeEl.hidden = false;
      box.focus();
    });
  };

  /* 资产加入至 */

  let mask, pop, popState;
  const closePop = () => {
    if (!mask || mask.hidden) return;
    mask.hidden = true;
    popState?.anchor?.setAttribute("aria-expanded", "false");
    popState = null;
  };

  const currentShot = (card) => {
    if (!card) return null;
    const asset = assetsById.get(card.dataset.id);
    if (!asset) return null;
    const i = Number(card.dataset.i || 0);
    return { asset, i, img: asset.imgs?.[i] };
  };

  const renderPopList = () => {
    const q = pop.querySelector("[data-pop-search]").value.trim();
    const list = pop.querySelector("[data-pop-list]");
    const items = PROJECTS.map((p, i) => ({ ...p, i })).filter((p) => !q || p.name.includes(q));
    list.innerHTML = items.length
      ? items.map((p) => {
          const self = p.i === popState.exclude;
          return `<button type="button" class="join-pop__opt" role="menuitemradio" aria-checked="${popState.pick === p.i}" data-pick="${p.i}"${self ? " disabled title=\"当前项目\"" : ""}><span>${esc(p.name)}</span>${icon("i-check")}</button>`;
        }).join("")
      : `<p class="join-pop__none">暂无相关项目</p>`;
    pop.querySelector("[data-pop-ok]").disabled = popState.pick == null;
  };

  const place = (anchor) => {
    const r = anchor.getBoundingClientRect();
    const gap = 8;
    const w = pop.offsetWidth;
    const h = pop.offsetHeight;
    let left = Math.min(Math.max(gap, r.right - w), window.innerWidth - w - gap);
    let top = r.bottom + gap;
    if (top + h > window.innerHeight - gap) top = Math.max(gap, r.top - h - gap);
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
  };

  const ensurePop = () => {
    if (mask) return;
    mask = document.createElement("div");
    mask.className = "join-mask";
    mask.hidden = true;
    mask.innerHTML = `<div class="join-pop" role="dialog" aria-modal="true" aria-label="资产加入至">
        <div class="join-pop__body">
          <div class="join-pop__head"><span>资产加入至</span><button type="button" class="join-pop__close" aria-label="关闭" data-pop-close>${icon("i-close")}</button></div>
          <label class="htabs__search asset-search--fill">${icon("i-search")}<input type="search" placeholder="搜索项目" aria-label="搜索项目" autocomplete="off" data-pop-search /></label>
          <div class="join-pop__list" role="menu" data-pop-list></div>
        </div>
        <div class="join-pop__foot"><button type="button" class="modal__btn modal__btn--primary" data-pop-ok disabled>确认</button></div>
      </div>`;
    document.body.append(mask);
    pop = mask.querySelector(".join-pop");
    mask.addEventListener("click", (e) => {
      if (e.target === mask || e.target.closest("[data-pop-close]")) return closePop();
      const opt = e.target.closest("[data-pick]");
      if (opt && !opt.disabled) {
        popState.pick = Number(opt.dataset.pick);
        renderPopList();
      }
      if (e.target.closest("[data-pop-ok]") && popState.pick != null) {
        const { pick, onConfirm } = popState;
        closePop();
        onConfirm?.(pick, PROJECTS[pick]);
      }
    });
    pop.querySelector("[data-pop-search]").addEventListener("input", renderPopList);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePop(); });
  };

  // 打开「资产加入至」：先过须知，再居中弹出选项目
  const join = async (anchor, { exclude = null, onConfirm } = {}) => {
    if (mask && !mask.hidden && popState?.anchor === anchor) return closePop();
    closePop();
    const agreed = await ensureNotice();
    if (!agreed) return;
    ensurePop();
    popState = { anchor, exclude, pick: null, onConfirm };
    pop.querySelector("[data-pop-search]").value = "";
    renderPopList();
    mask.hidden = false;
    anchor?.setAttribute("aria-expanded", "true");
  };

  // 收藏只用 <ty-like-button>：它自己切换 pressed、播动效；这里只同步数据、提示和通知
  const toggleLike = (host, asset) => {
    const on = host?.tagName === "TY-LIKE-BUTTON" ? host.hasAttribute("pressed") : !asset.liked;
    asset.liked = on;
    persistLike(asset);
    host?.toggleAttribute?.("pressed", on);
    toast(on ? "已加入我的收藏" : "已取消收藏");
    document.dispatchEvent(new CustomEvent("asset-like", { detail: { asset, card: host?.closest?.(".hcard") } }));
    return on;
  };

  document.addEventListener("click", (e) => {
    const act = e.target.closest("[data-act]");
    if (!act) return;
    const card = act.closest(".hcard");
    if (!card) return;
    const asset = assetsById.get(card.dataset.id);
    if (act.dataset.act !== "prev" && act.dataset.act !== "next") return;
    e.preventDefault();
    e.stopPropagation();
    const imgs = asset?.imgs;
    if (!imgs?.length) return;
    const i = (Number(card.dataset.i || 0) + (act.dataset.act === "next" ? 1 : -1) + imgs.length) % imgs.length;
    card.dataset.i = String(i);
    const n = card.querySelector("[data-shot-n]");
    if (n) n.textContent = `${i + 1}/${imgs.length}`;
    warmTrack(card);
    const track = card.querySelector("[data-track]");
    if (track) track.style.transform = `translateX(${-i * 100}%)`;
  }, true);

  document.addEventListener("like-change", (e) => {
    const host = e.target;
    if (!(host instanceof HTMLElement) || host.tagName !== "TY-LIKE-BUTTON") return;
    const card = host.closest(".hcard");
    if (!card) return;
    const asset = assetsById.get(card.dataset.id);
    if (!asset) return;
    toggleLike(host, asset);
  });

  // 卡片删除：先收起动画再移除
  const removeCard = (card) => new Promise((resolve) => {
    if (!card || matchMedia("(prefers-reduced-motion: reduce)").matches) { card?.remove(); return resolve(); }
    card.classList.add("is-removing");
    card.addEventListener("animationend", () => { card.remove(); resolve(); }, { once: true });
  });

  document.querySelectorAll(".asset-tabs [data-soon]").forEach((b) => b.addEventListener("click", () => toast(`${b.textContent.trim()}即将上线`)));
  document.querySelectorAll("[data-notice-open], [data-rights]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); ensureNotice(true); }));

  const register = (asset) => { assetsById.set(asset.id, asset); return asset; };
  const isLiked = (id) => likedSet().has(id);

  window.AssetKit = { KIND_KEY, KIND_NAME, slideShot, POOL, PROJECTS, make, esc, officialCard, projectCard, historyCard, libCard, join, closePop, toggleLike, removeCard, toast, icon, persistLike, register, isLiked, currentShot, officialSrc };
})();
