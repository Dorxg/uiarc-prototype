// 首页「免费资产」（版本1 Tab、版本2 板块）：卡片、切图、收藏、加入项目都用资产库那一套（../资产/资产-公共.js），数据取官方资产库，点卡片进资产库的资产详情
(() => {
  const K = window.AssetKit;
  const D = window.OFFICIAL_ASSETS;
  const tab = window.TY?.HOME_TABS?.asset;
  if (!K || !D || !tab) return;

  const LIB = new URL('../资产/资产-官方资产库.html', document.currentScript.src);
  const detail = (id) => {
    const url = new URL(LIB);
    url.searchParams.set('asset', id);
    return url.href;
  };

  // 大类同资产库，服装排第一（板块默认出服装）；每类取 18 个可加入项目的资产，跳过借用别的图凑数的 fill_ 条目，国内风格在前。注册进 AssetKit，收藏状态和资产库共用
  const KINDS = { cloth: '服装', person: '人物', scene: '场景', prop: '道具' };
  const items = Object.entries(KINDS).flatMap(([kind, chip]) => {
    const list = D.items[kind].filter((it) => it.match && !it.id.startsWith('fill_'));
    const local = list.filter((it) => it.type.startsWith('国内'));
    return [...local, ...list.filter((it) => !local.includes(it))].slice(0, 18)
      .map((it) => K.register(Object.assign(it, { kind, chip, likeId: it.id, liked: K.isLiked(it.id) })));
  });

  Object.assign(tab, {
    chips: Object.values(KINDS),
    items,
    render: K.libCard,
    open: (it) => { location.href = detail(it.id); },
  });

  // 加入项目：同资产库，先过资产使用须知再选项目，提示里带上当前这张图
  document.addEventListener('click', (event) => {
    const add = event.target.closest('.lcard [data-act="join"]');
    const shot = add && K.currentShot(add.closest('.lcard'));
    if (!shot) return;
    const label = shot.img ? `${shot.asset.name} · ${shot.img.n}` : shot.asset.name;
    K.join(add, { onConfirm: (_, proj) => K.toast(`已将「${label}」加入「${proj.name}」`) });
  });

  document.addEventListener('keydown', (event) => {
    if ((event.key !== 'Enter' && event.key !== ' ') || !event.target.classList?.contains('lcard')) return;
    event.preventDefault();
    location.href = detail(event.target.dataset.id);
  });
})();
