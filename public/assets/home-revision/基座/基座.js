// 基座通用组件：<ty-header> <ty-sidebar> <ty-select> <ty-dropdown> <ty-model-select> <ty-tag> <ty-empty> <ty-ending-effect> <ty-back-top> <ty-home-tabs>、图标 sprite、[data-group] 单选切换、.radio-group 单选框、form[data-validate] 必填校验、滚动时显示滚动条
// 页面在 <head> 里引入；板块组件通过 window.TY 复用 icon / AppElement
// 双击用 file:// 打开时浏览器会拦截 type="module" 脚本，页面会空白；本地预览服务在跑就自动转到 http 版
if (location.protocol === "file:") {
  const path = decodeURI(location.pathname);
  const at = path.indexOf("/国内/");
  const preview = "http://127.0.0.1:8791";
  if (at >= 0) {
    const probe = new Image();
    probe.onload = () => location.replace(preview + encodeURI(path.slice(at)) + location.search + location.hash);
    probe.src = `${preview}${encodeURI("/国内/基座/assets/logo.png")}?t=${Date.now()}`;
  }
}

(() => {
  const BASE = new URL(".", document.currentScript.src);
  // 仍用 转绘/资产库/基座 的页面加 data-shell-only 引入本文件：只注册 <ty-header> <ty-sidebar>，其余组件由那套基座提供
  const SHELL_ONLY = document.currentScript.hasAttribute("data-shell-only");
  const escText = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const HOME = new URL("../首页/首页-版本4-ArcUI.html", BASE).href;
  const LOGO = new URL("assets/logo.png", BASE).href;
  const LOGO_MARK = new URL("assets/logo-mark.png", BASE).href;
  const COURSE_BOOK = new URL("assets/sidebar/course-book.png", BASE).href;
  const COURSE_QR = new URL("assets/sidebar/course-qr.png?v=2", BASE).href;
  const VIP = new URL("../会员/会员-个人创作会员.html", BASE).href;
  const POINTS = new URL("../会员/会员-积分明细.html", BASE).href;
  // 独立的 Shadow DOM 组件仅集中注册，不覆盖已有页面样式。
  if (!SHELL_ONLY) import(new URL("组件/feature-card.js?v=22", BASE).href);
  import(new URL("组件/like-button.js?v=5-one", BASE).href);
  // 灵感只在打开对应 Tab 或页面直接引用时加载，避免所有页面请求整组依赖。
  let inspirationModule;
  const loadInspiration = () => inspirationModule ||= import(new URL("组件/inspiration.js?v=57-ph", BASE).href);
  let artistLibModule;
  const loadArtistLib = () => artistLibModule ||= import(new URL("组件/artist-lib.js?v=1", BASE).href);
  if (!SHELL_ONLY) import(new URL("组件/generation-dots.js?v=10-label-ellipsis", BASE).href);

  // <icons> 由 基座/图标/build.py 按 icons.json 生成，勿手改。来源：Lucide (ISC)、Remix Icon (Apache-2.0)
  const SPRITE = `
    <symbol id="i-home" viewBox="0 0 24 24" data-src="lucide:house"><path vector-effect="non-scaling-stroke" d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /> <path vector-effect="non-scaling-stroke" d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></symbol>
    <symbol id="i-film" viewBox="0 0 24 24" data-src="lucide:video"><path vector-effect="non-scaling-stroke" d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" /> <rect vector-effect="non-scaling-stroke" x="2" y="6" width="14" height="12" rx="2" /></symbol>
    <symbol id="i-clip" viewBox="0 0 24 24" data-src="lucide:film"><rect vector-effect="non-scaling-stroke" width="18" height="18" x="3" y="3" rx="2" /> <path vector-effect="non-scaling-stroke" d="M7 3v18" /> <path vector-effect="non-scaling-stroke" d="M3 7.5h4" /> <path vector-effect="non-scaling-stroke" d="M3 12h18" /> <path vector-effect="non-scaling-stroke" d="M3 16.5h4" /> <path vector-effect="non-scaling-stroke" d="M17 3v18" /> <path vector-effect="non-scaling-stroke" d="M17 7.5h4" /> <path vector-effect="non-scaling-stroke" d="M17 16.5h4" /></symbol>
    <symbol id="i-idea" viewBox="0 0 24 24" data-src="lucide:clapperboard"><path vector-effect="non-scaling-stroke" d="m12.296 3.464 3.02 3.956" /> <path vector-effect="non-scaling-stroke" d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z" /> <path vector-effect="non-scaling-stroke" d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /> <path vector-effect="non-scaling-stroke" d="m6.18 5.276 3.1 3.899" /></symbol>
    <symbol id="i-short" viewBox="0 0 24 24" data-src="lucide:square-play"><rect vector-effect="non-scaling-stroke" x="3" y="3" width="18" height="18" rx="2" /> <path vector-effect="non-scaling-stroke" d="M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z" /></symbol>
    <symbol id="i-redraw" viewBox="0 0 24 24" data-src="lucide:brush"><path vector-effect="non-scaling-stroke" d="m11 10 3 3" /> <path vector-effect="non-scaling-stroke" d="M6.5 21A3.5 3.5 0 1 0 3 17.5a2.62 2.62 0 0 1-.708 1.792A1 1 0 0 0 3 21z" /> <path vector-effect="non-scaling-stroke" d="M9.969 17.031 21.378 5.624a1 1 0 0 0-3.002-3.002L6.967 14.031" /></symbol>
    <symbol id="i-canvas" viewBox="0 0 24 24" data-src="lucide:workflow"><rect vector-effect="non-scaling-stroke" width="8" height="8" x="3" y="3" rx="2" /> <path vector-effect="non-scaling-stroke" d="M7 11v4a2 2 0 0 0 2 2h4" /> <rect vector-effect="non-scaling-stroke" width="8" height="8" x="13" y="13" rx="2" /></symbol>
    <symbol id="i-folder" viewBox="0 0 24 24" data-src="lucide:folder"><path vector-effect="non-scaling-stroke" d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" /></symbol>
    <symbol id="i-book" viewBox="0 0 24 24" data-src="lucide:book-open-text"><path vector-effect="non-scaling-stroke" d="M12 5v16" /> <path vector-effect="non-scaling-stroke" d="M16 13h2" /> <path vector-effect="non-scaling-stroke" d="M16 9h2" /> <path vector-effect="non-scaling-stroke" d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z" /> <path vector-effect="non-scaling-stroke" d="M6 13h2" /> <path vector-effect="non-scaling-stroke" d="M6 9h2" /></symbol>
    <symbol id="i-cube" viewBox="0 0 24 24" data-src="lucide:box"><path vector-effect="non-scaling-stroke" d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" /> <path vector-effect="non-scaling-stroke" d="m3.3 7 8.7 5 8.7-5" /> <path vector-effect="non-scaling-stroke" d="M12 22V12" /></symbol>
    <symbol id="i-team" viewBox="0 0 24 24" data-src="lucide:users"><path vector-effect="non-scaling-stroke" d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /> <path vector-effect="non-scaling-stroke" d="M16 3.128a4 4 0 0 1 0 7.744" /> <path vector-effect="non-scaling-stroke" d="M22 21v-2a4 4 0 0 0-3-3.87" /> <circle vector-effect="non-scaling-stroke" cx="9" cy="7" r="4" /></symbol>
    <symbol id="i-gift" viewBox="0 0 24 24" data-src="lucide:gift"><path vector-effect="non-scaling-stroke" d="M12 7v14" /> <path vector-effect="non-scaling-stroke" d="M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8" /> <path vector-effect="non-scaling-stroke" d="M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5" /> <rect vector-effect="non-scaling-stroke" x="3" y="7" width="18" height="4" rx="1" /></symbol>
    <symbol id="i-bell" viewBox="0 0 24 24" data-src="lucide:bell"><path vector-effect="non-scaling-stroke" d="M10.268 21a2 2 0 0 0 3.464 0" /> <path vector-effect="non-scaling-stroke" d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" /></symbol>
    <symbol id="i-user" viewBox="0 0 24 24" data-src="lucide:user"><path vector-effect="non-scaling-stroke" d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /> <circle vector-effect="non-scaling-stroke" cx="12" cy="7" r="4" /></symbol>
    <symbol id="i-shirt" viewBox="0 0 24 24" data-src="lucide:shirt"><path vector-effect="non-scaling-stroke" d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" /></symbol>
    <symbol id="i-package" viewBox="0 0 24 24" data-src="lucide:package"><path vector-effect="non-scaling-stroke" d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" /> <path vector-effect="non-scaling-stroke" d="M12 22V12" /> <polyline vector-effect="non-scaling-stroke" points="3.29 7 12 12 20.71 7" /> <path vector-effect="non-scaling-stroke" d="m7.5 4.27 9 5.15" /></symbol>
    <symbol id="i-arrow-left" viewBox="0 0 24 24" data-src="lucide:arrow-left"><path vector-effect="non-scaling-stroke" d="m12 19-7-7 7-7" /> <path vector-effect="non-scaling-stroke" d="M19 12H5" /></symbol>
    <symbol id="i-lock" viewBox="0 0 24 24" data-src="lucide:lock"><rect vector-effect="non-scaling-stroke" width="18" height="11" x="3" y="11" rx="2" ry="2" /> <path vector-effect="non-scaling-stroke" d="M7 11V7a5 5 0 0 1 10 0v4" /></symbol>
    <symbol id="i-receipt" viewBox="0 0 24 24" data-src="lucide:receipt-text"><path vector-effect="non-scaling-stroke" d="M13 16H8" /> <path vector-effect="non-scaling-stroke" d="M14 8H8" /> <path vector-effect="non-scaling-stroke" d="M16 12H8" /> <path vector-effect="non-scaling-stroke" d="M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z" /></symbol>
    <symbol id="i-heart" viewBox="0 0 24 24" data-src="lucide:heart"><path vector-effect="non-scaling-stroke" d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" /></symbol>
    <symbol id="i-star" viewBox="0 0 24 24" data-src="lucide:star"><path vector-effect="non-scaling-stroke" d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" /></symbol>
    <symbol id="i-star-fill" viewBox="0 0 24 24" data-src="remix:star-fill"><path fill="currentColor" stroke="none" d="M12.0006 18.26L4.94715 22.2082L6.52248 14.2799L0.587891 8.7918L8.61493 7.84006L12.0006 0.5L15.3862 7.84006L23.4132 8.7918L17.4787 14.2799L19.054 22.2082L12.0006 18.26Z"/></symbol>
    <symbol id="i-upload" viewBox="0 0 24 24" data-src="lucide:upload"><path vector-effect="non-scaling-stroke" d="M12 3v12" /> <path vector-effect="non-scaling-stroke" d="m17 8-5-5-5 5" /> <path vector-effect="non-scaling-stroke" d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /></symbol>
    <symbol id="i-paste" viewBox="0 0 24 24" data-src="lucide:clipboard-paste"><path vector-effect="non-scaling-stroke" d="M11 14h10" /> <path vector-effect="non-scaling-stroke" d="M16 4h2a2 2 0 0 1 2 2v1.344" /> <path vector-effect="non-scaling-stroke" d="m17 18 4-4-4-4" /> <path vector-effect="non-scaling-stroke" d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 1.793-1.113" /> <rect vector-effect="non-scaling-stroke" x="8" y="2" width="8" height="4" rx="1" /></symbol>
    <symbol id="i-trash" viewBox="0 0 24 24" data-src="lucide:trash-2"><path vector-effect="non-scaling-stroke" d="M10 11v6" /> <path vector-effect="non-scaling-stroke" d="M14 11v6" /> <path vector-effect="non-scaling-stroke" d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /> <path vector-effect="non-scaling-stroke" d="M3 6h18" /> <path vector-effect="non-scaling-stroke" d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></symbol>
    <symbol id="i-chevron" viewBox="0 0 24 24" data-src="lucide:chevron-down"><path vector-effect="non-scaling-stroke" d="m6 9 6 6 6-6" /></symbol>
    <symbol id="i-chevron-r" viewBox="0 0 24 24" data-src="lucide:chevron-right"><path vector-effect="non-scaling-stroke" d="m9 18 6-6-6-6" /></symbol>
    <symbol id="i-portrait" viewBox="0 0 24 24" data-src="lucide:rectangle-vertical"><rect vector-effect="non-scaling-stroke" width="12" height="20" x="6" y="2" rx="2" /></symbol>
    <symbol id="i-landscape" viewBox="0 0 24 24" data-src="lucide:rectangle-horizontal"><rect vector-effect="non-scaling-stroke" width="20" height="12" x="2" y="6" rx="2" /></symbol>
    <symbol id="i-spark" viewBox="0 0 24 24" data-src="figma:积分"><path fill="currentColor" stroke="none" d="M20.651 14.657L17.855 15.186Q15.610 15.610 15.186 17.855L14.657 20.651A0.822 0.822 0 0 1 13.043 20.651L12.514 17.855Q12.090 15.610 9.845 15.186L7.049 14.657A0.822 0.822 0 0 1 7.049 13.043L9.845 12.514Q12.090 12.090 12.514 9.845L13.043 7.049A0.822 0.822 0 0 1 14.657 7.049L15.186 9.845Q15.610 12.090 17.855 12.514L20.651 13.043A0.822 0.822 0 0 1 20.651 14.657ZM9.787 6.802L8.394 7.065Q7.276 7.276 7.065 8.394L6.802 9.787A0.409 0.409 0 0 1 5.998 9.787L5.735 8.394Q5.524 7.276 4.406 7.065L3.013 6.802A0.409 0.409 0 0 1 3.013 5.998L4.406 5.735Q5.524 5.524 5.735 4.406L5.998 3.013A0.409 0.409 0 0 1 6.802 3.013L7.065 4.406Q7.276 5.524 8.394 5.735L9.787 5.998A0.409 0.409 0 0 1 9.787 6.802Z"/></symbol>
    <symbol id="i-sparkles" viewBox="0 0 24 24" data-src="remix:sparkling-fill"><path fill="currentColor" stroke="none" d="M14 4.4375C15.3462 4.4375 16.4375 3.34619 16.4375 2H17.5625C17.5625 3.34619 18.6538 4.4375 20 4.4375V5.5625C18.6538 5.5625 17.5625 6.65381 17.5625 8H16.4375C16.4375 6.65381 15.3462 5.5625 14 5.5625V4.4375ZM1 11C4.31371 11 7 8.31371 7 5H9C9 8.31371 11.6863 11 15 11V13C11.6863 13 9 15.6863 9 19H7C7 15.6863 4.31371 13 1 13V11ZM17.25 14C17.25 15.7949 15.7949 17.25 14 17.25V18.75C15.7949 18.75 17.25 20.2051 17.25 22H18.75C18.75 20.2051 20.2051 18.75 22 18.75V17.25C20.2051 17.25 18.75 15.7949 18.75 14H17.25Z"/></symbol>
    <symbol id="i-fire" viewBox="0 0 24 24" data-src="remix:fire-fill"><path fill="currentColor" stroke="none" d="M12 23C7.85786 23 4.5 19.6421 4.5 15.5C4.5 13.3462 5.40786 11.4045 6.86179 10.0366C8.20403 8.77375 11.5 6.49951 11 1.5C17 5.5 20 9.5 14 15.5C15 15.5 16.5 15.5 19 13.0296C19.2697 13.8032 19.5 14.6345 19.5 15.5C19.5 19.6421 16.1421 23 12 23Z"/></symbol>
    <symbol id="i-heat" viewBox="0 0 24 24" data-src="product:heat"><path vector-effect="non-scaling-stroke" d="M12 3.5v3M4.2 7.7l1.6 1.6M19.8 7.7l-1.6 1.6M5 17a7 7 0 0 1 14 0M2.5 19h19"/></symbol>
    <symbol id="i-vip" viewBox="0 0 24 24" data-src="remix:vip-diamond-fill"><path fill="currentColor" stroke="none" d="M4.87759 3.00275H19.1319C19.4518 3.00275 19.7524 3.15583 19.9406 3.41457L23.7634 8.67097C23.9037 8.86385 23.8882 9.12895 23.7265 9.30419L12.3721 21.6047C12.1848 21.8076 11.8685 21.8203 11.6656 21.633C11.6558 21.6239 11.6464 21.6145 11.6373 21.6047L0.282992 9.30419C0.121226 9.12895 0.10575 8.86385 0.246026 8.67097L4.06886 3.41457C4.25704 3.15583 4.55766 3.00275 4.87759 3.00275Z"/></symbol>
    <symbol id="i-crown" viewBox="0 0 24 24" data-src="remix:vip-crown-fill"><path fill="currentColor" stroke="none" d="M2.00488 19H22.0049V21H2.00488V19ZM2.00488 5L7.00488 8L12.0049 2L17.0049 8L22.0049 5V17H2.00488V5Z"/></symbol>
    <symbol id="i-search" viewBox="0 0 24 24" data-src="lucide:search"><path vector-effect="non-scaling-stroke" d="m21 21-4.34-4.34" /> <circle vector-effect="non-scaling-stroke" cx="11" cy="11" r="8" /></symbol>
    <symbol id="i-folder-plus" viewBox="0 0 24 24" data-src="lucide:folder-plus"><path vector-effect="non-scaling-stroke" d="M12 10v6" /> <path vector-effect="non-scaling-stroke" d="M9 13h6" /> <path vector-effect="non-scaling-stroke" d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" /></symbol>
    <symbol id="i-folder-up" viewBox="0 0 24 24" data-src="lucide:folder-up"><path vector-effect="non-scaling-stroke" d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" /> <path vector-effect="non-scaling-stroke" d="M12 10v6" /> <path vector-effect="non-scaling-stroke" d="m9 13 3-3 3 3" /></symbol>
    <symbol id="i-file-up" viewBox="0 0 24 24" data-src="lucide:file-up"><path vector-effect="non-scaling-stroke" d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /> <path vector-effect="non-scaling-stroke" d="M14 2v5a1 1 0 0 0 1 1h5" /> <path vector-effect="non-scaling-stroke" d="M12 12v6" /> <path vector-effect="non-scaling-stroke" d="m15 15-3-3-3 3" /></symbol>
    <symbol id="i-chevron-l" viewBox="0 0 24 24" data-src="lucide:chevron-left"><path vector-effect="non-scaling-stroke" d="m15 18-6-6 6-6" /></symbol>
    <symbol id="i-chevron-u" viewBox="0 0 24 24" data-src="lucide:chevron-up"><path vector-effect="non-scaling-stroke" d="m18 15-6-6-6 6" /></symbol>
    <symbol id="i-chat-new" viewBox="0 0 24 24" data-src="lucide:message-square-plus"><path vector-effect="non-scaling-stroke" d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" /> <path vector-effect="non-scaling-stroke" d="M12 8v6" /> <path vector-effect="non-scaling-stroke" d="M9 11h6" /></symbol>
    <symbol id="i-more-v" viewBox="0 0 24 24" data-src="lucide:ellipsis-vertical"><circle vector-effect="non-scaling-stroke" cx="12" cy="12" r="1" /> <circle vector-effect="non-scaling-stroke" cx="12" cy="5" r="1" /> <circle vector-effect="non-scaling-stroke" cx="12" cy="19" r="1" /></symbol>
    <symbol id="i-more" viewBox="0 0 24 24" data-src="lucide:ellipsis"><circle vector-effect="non-scaling-stroke" cx="12" cy="12" r="1" /> <circle vector-effect="non-scaling-stroke" cx="19" cy="12" r="1" /> <circle vector-effect="non-scaling-stroke" cx="5" cy="12" r="1" /></symbol>
    <symbol id="i-attach" viewBox="0 0 24 24" data-src="lucide:paperclip"><path vector-effect="non-scaling-stroke" d="m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551" /></symbol>
    <symbol id="i-at" viewBox="0 0 24 24" data-src="lucide:at-sign"><circle vector-effect="non-scaling-stroke" cx="12" cy="12" r="4" /> <path vector-effect="non-scaling-stroke" d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" /></symbol>
    <symbol id="i-tune" viewBox="0 0 24 24" data-src="lucide:settings-2"><path vector-effect="non-scaling-stroke" d="M14 17H5" /> <path vector-effect="non-scaling-stroke" d="M19 7h-9" /> <circle vector-effect="non-scaling-stroke" cx="17" cy="17" r="3" /> <circle vector-effect="non-scaling-stroke" cx="7" cy="7" r="3" /></symbol>
    <symbol id="i-zap" viewBox="0 0 24 24" data-src="lucide:zap"><path vector-effect="non-scaling-stroke" d="M15.914 4a1.5 1.5 0 00-2.474-1.561l-9 9A1.5 1.5 0 005.5 14h4.002a.5.5 0 01.471.666L8.086 20a1.5 1.5 0 002.475 1.56l9-9A1.5 1.5 0 0018.5 10h-3.997a.5.5 0 01-.472-.667z" /></symbol>
    <symbol id="i-arrow-up" viewBox="0 0 24 24" data-src="lucide:arrow-up"><path vector-effect="non-scaling-stroke" d="m5 12 7-7 7 7" /> <path vector-effect="non-scaling-stroke" d="M12 19V5" /></symbol>
    <symbol id="i-arrow-up-to-line" viewBox="0 0 24 24" data-src="lucide:arrow-up-to-line"><path vector-effect="non-scaling-stroke" d="M5 3h14" /> <path vector-effect="non-scaling-stroke" d="m18 13-6-6-6 6" /> <path vector-effect="non-scaling-stroke" d="M12 7v14" /></symbol>
    <symbol id="i-check" viewBox="0 0 24 24" data-src="lucide:check"><path vector-effect="non-scaling-stroke" d="M20 6 9 17l-5-5" /></symbol>
    <symbol id="i-fold" viewBox="0 0 24 24" data-src="lucide:panel-left-close"><rect vector-effect="non-scaling-stroke" width="18" height="18" x="3" y="3" rx="2" /> <path vector-effect="non-scaling-stroke" d="M9 3v18" /> <path vector-effect="non-scaling-stroke" d="m16 15-3-3 3-3" /></symbol>
    <symbol id="i-unfold" viewBox="0 0 24 24" data-src="lucide:panel-left-open"><rect vector-effect="non-scaling-stroke" width="18" height="18" x="3" y="3" rx="2" /> <path vector-effect="non-scaling-stroke" d="M9 3v18" /> <path vector-effect="non-scaling-stroke" d="m14 9 3 3-3 3" /></symbol>
    <symbol id="i-chat-text" viewBox="0 0 24 24" data-src="lucide:message-square-text"><path vector-effect="non-scaling-stroke" d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" /> <path vector-effect="non-scaling-stroke" d="M7 11h10" /> <path vector-effect="non-scaling-stroke" d="M7 15h6" /> <path vector-effect="non-scaling-stroke" d="M7 7h8" /></symbol>
    <symbol id="i-chat-more" viewBox="0 0 24 24" data-src="lucide:message-circle-more"><path vector-effect="non-scaling-stroke" d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" /> <path vector-effect="non-scaling-stroke" d="M8 12h.01" /> <path vector-effect="non-scaling-stroke" d="M12 12h.01" /> <path vector-effect="non-scaling-stroke" d="M16 12h.01" /></symbol>
    <symbol id="i-search-ai" viewBox="0 0 24 24" data-src="remix:search-ai-line"><path fill="currentColor" stroke="none" d="M11 1.99964C11.2639 1.99964 11.525 2.01348 11.7832 2.03578C11.4424 2.63427 11.202 3.29716 11.084 4.0016C11.056 4.00127 11.028 3.99965 11 3.99965C7.13263 3.99965 4.00021 7.13233 4 10.9997C4 14.8672 7.1325 17.9997 11 17.9997C12.8956 17.9997 14.6148 17.2468 15.875 16.0241L16.0244 15.8747C17.247 14.6145 18 12.8951 18 10.9997C18 10.9714 17.9974 10.9429 17.9971 10.9147C18.7018 10.7968 19.3642 10.5563 19.9629 10.2155C19.9852 10.4739 20 10.7355 20 10.9997C20 13.1235 19.2632 15.077 18.0312 16.6169L22.3135 20.8991L20.8994 22.3132L16.6172 18.0309C15.0773 19.263 13.124 19.9997 11 19.9997C6.032 19.9997 2 15.9677 2 10.9997C2.00021 6.03182 6.03213 1.99964 11 1.99964ZM16.5293 1.31898C16.7059 0.893192 17.2942 0.89318 17.4707 1.31898L17.7236 1.93031C18.1556 2.9731 18.9616 3.80582 19.9746 4.25648L20.6924 4.57582C21.1026 4.75864 21.1026 5.35584 20.6924 5.53871L19.9326 5.8766C18.9449 6.31588 18.1534 7.11911 17.7139 8.12758L17.4668 8.69302C17.2864 9.10715 16.7137 9.10715 16.5332 8.69302L16.2871 8.12758C15.8476 7.11895 15.0552 6.31593 14.0674 5.8766L13.3076 5.53871C12.8974 5.35585 12.8974 4.75863 13.3076 4.57582L14.0254 4.25648C15.0385 3.80582 15.8445 2.97312 16.2764 1.93031L16.5293 1.31898Z"/></symbol>
    <symbol id="i-grid-add" viewBox="0 0 24 24" data-src="remix:function-add-line"><path fill="currentColor" stroke="none" d="M4 3C3.44772 3 3 3.44772 3 4V10C3 10.5523 3.44772 11 4 11H10C10.5523 11 11 10.5523 11 10V4C11 3.44772 10.5523 3 10 3H4ZM4 13C3.44772 13 3 13.4477 3 14V20C3 20.5523 3.44772 21 4 21H10C10.5523 21 11 20.5523 11 20V14C11 13.4477 10.5523 13 10 13H4ZM14 13C13.4477 13 13 13.4477 13 14V20C13 20.5523 13.4477 21 14 21H20C20.5523 21 21 20.5523 21 20V14C21 13.4477 20.5523 13 20 13H14ZM15 19V15H19V19H15ZM5 9V5H9V9H5ZM5 19V15H9V19H5ZM16 11V8H13V6H16V3H18V6H21V8H18V11H16Z"/></symbol>
    <symbol id="i-bookmark" viewBox="0 0 24 24" data-src="lucide:bookmark"><path vector-effect="non-scaling-stroke" d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z" /></symbol>
    <symbol id="i-flag" viewBox="0 0 24 24" data-src="lucide:flag"><path vector-effect="non-scaling-stroke" d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528" /></symbol>
    <symbol id="i-close" viewBox="0 0 24 24" data-src="lucide:x"><path vector-effect="non-scaling-stroke" d="M18 6 6 18" /> <path vector-effect="non-scaling-stroke" d="m6 6 12 12" /></symbol>
    <symbol id="i-plus" viewBox="0 0 24 24" data-src="lucide:plus"><path vector-effect="non-scaling-stroke" d="M5 12h14" /> <path vector-effect="non-scaling-stroke" d="M12 5v14" /></symbol>
    <symbol id="i-list-check" viewBox="0 0 24 24" data-src="lucide:list-checks"><path vector-effect="non-scaling-stroke" d="M13 5h8" /> <path vector-effect="non-scaling-stroke" d="M13 12h8" /> <path vector-effect="non-scaling-stroke" d="M13 19h8" /> <path vector-effect="non-scaling-stroke" d="m3 17 2 2 4-4" /> <path vector-effect="non-scaling-stroke" d="m3 7 2 2 4-4" /></symbol>
    <symbol id="i-user-x" viewBox="0 0 24 24" data-src="lucide:user-x"><path vector-effect="non-scaling-stroke" d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /> <circle vector-effect="non-scaling-stroke" cx="9" cy="7" r="4" /> <line vector-effect="non-scaling-stroke" x1="17" x2="22" y1="8" y2="13" /> <line vector-effect="non-scaling-stroke" x1="22" x2="17" y1="8" y2="13" /></symbol>
    <symbol id="i-info" viewBox="0 0 24 24" data-src="lucide:info"><circle vector-effect="non-scaling-stroke" cx="12" cy="12" r="10" /> <path vector-effect="non-scaling-stroke" d="M12 16v-4" /> <path vector-effect="non-scaling-stroke" d="M12 8h.01" /></symbol>
    <symbol id="i-arrow-r" viewBox="0 0 24 24" data-src="lucide:arrow-right"><path vector-effect="non-scaling-stroke" d="M5 12h14" /> <path vector-effect="non-scaling-stroke" d="m12 5 7 7-7 7" /></symbol>
    <symbol id="i-arrow-up-right" viewBox="0 0 24 24" data-src="lucide:arrow-up-right"><path vector-effect="non-scaling-stroke" d="M7 7h10v10" /> <path vector-effect="non-scaling-stroke" d="M7 17 17 7" /></symbol>
    <symbol id="i-captions" viewBox="0 0 24 24" data-src="lucide:captions"><rect vector-effect="non-scaling-stroke" width="18" height="14" x="3" y="5" rx="2" ry="2" /> <path vector-effect="non-scaling-stroke" d="M7 15h4M15 15h2M7 11h2M13 11h4" /></symbol>
    <symbol id="i-captions-off" viewBox="0 0 24 24" data-src="lucide:captions-off"><path vector-effect="non-scaling-stroke" d="M10.5 5H19a2 2 0 0 1 2 2v8.5" /> <path vector-effect="non-scaling-stroke" d="M17 11h-.5" /> <path vector-effect="non-scaling-stroke" d="M19 19H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2" /> <path vector-effect="non-scaling-stroke" d="m2 2 20 20" /> <path vector-effect="non-scaling-stroke" d="M7 11h4" /> <path vector-effect="non-scaling-stroke" d="M7 15h2.5" /></symbol>
    <symbol id="i-scan-text" viewBox="0 0 24 24" data-src="lucide:scan-text"><path vector-effect="non-scaling-stroke" d="M3 7V5a2 2 0 0 1 2-2h2" /> <path vector-effect="non-scaling-stroke" d="M17 3h2a2 2 0 0 1 2 2v2" /> <path vector-effect="non-scaling-stroke" d="M21 17v2a2 2 0 0 1-2 2h-2" /> <path vector-effect="non-scaling-stroke" d="M7 21H5a2 2 0 0 1-2-2v-2" /> <path vector-effect="non-scaling-stroke" d="M7 8h8" /> <path vector-effect="non-scaling-stroke" d="M7 12h10" /> <path vector-effect="non-scaling-stroke" d="M7 16h6" /></symbol>
    <symbol id="i-languages" viewBox="0 0 24 24" data-src="lucide:languages"><path vector-effect="non-scaling-stroke" d="m5 8 6 6" /> <path vector-effect="non-scaling-stroke" d="m4 14 6-6 2-3" /> <path vector-effect="non-scaling-stroke" d="M2 5h12" /> <path vector-effect="non-scaling-stroke" d="M7 2h1" /> <path vector-effect="non-scaling-stroke" d="m22 22-5-10-5 10" /> <path vector-effect="non-scaling-stroke" d="M14 18h6" /></symbol>
    <symbol id="i-loader" viewBox="0 0 24 24" data-src="lucide:loader-circle"><path vector-effect="non-scaling-stroke" d="M21 12a9 9 0 1 1-6.219-8.56" /></symbol>
    <symbol id="i-layers" viewBox="0 0 24 24" data-src="lucide:layers-2"><path vector-effect="non-scaling-stroke" d="M13 13.74a2 2 0 0 1-2 0L2.5 8.87a1 1 0 0 1 0-1.74L11 2.26a2 2 0 0 1 2 0l8.5 4.87a1 1 0 0 1 0 1.74z" /> <path vector-effect="non-scaling-stroke" d="m20 14.285 1.5.845a1 1 0 0 1 0 1.74L13 21.74a2 2 0 0 1-2 0l-8.5-4.87a1 1 0 0 1 0-1.74l1.5-.845" /></symbol>
    <symbol id="i-play-circle" viewBox="0 0 24 24" data-src="lucide:circle-play"><path vector-effect="non-scaling-stroke" d="M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z" /> <circle vector-effect="non-scaling-stroke" cx="12" cy="12" r="10" /></symbol>
    <symbol id="i-play" viewBox="0 0 24 24" data-src="lucide:play"><path vector-effect="non-scaling-stroke" d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" /></symbol>
    <symbol id="i-pencil" viewBox="0 0 24 24" data-src="lucide:pencil-line"><path vector-effect="non-scaling-stroke" d="M13 21h8" /> <path vector-effect="non-scaling-stroke" d="m15 5 4 4" /> <path vector-effect="non-scaling-stroke" d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /></symbol>
    <symbol id="i-share" viewBox="0 0 24 24" data-src="lucide:share"><path vector-effect="non-scaling-stroke" d="M12 2v13" /> <path vector-effect="non-scaling-stroke" d="m16 6-4-4-4 4" /> <path vector-effect="non-scaling-stroke" d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /></symbol>
    <symbol id="i-share-out" viewBox="0 0 24 24" data-src="lucide:square-arrow-out-up-right"><path vector-effect="non-scaling-stroke" d="M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6" /> <path vector-effect="non-scaling-stroke" d="m21 3-9 9" /> <path vector-effect="non-scaling-stroke" d="M15 3h6v6" /></symbol>
    <symbol id="i-wand" viewBox="0 0 24 24" data-src="lucide:wand-sparkles"><path vector-effect="non-scaling-stroke" d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72" /> <path vector-effect="non-scaling-stroke" d="m14 7 3 3" /> <path vector-effect="non-scaling-stroke" d="M5 6v4" /> <path vector-effect="non-scaling-stroke" d="M19 14v4" /> <path vector-effect="non-scaling-stroke" d="M10 2v2" /> <path vector-effect="non-scaling-stroke" d="M7 8H3" /> <path vector-effect="non-scaling-stroke" d="M21 16h-4" /> <path vector-effect="non-scaling-stroke" d="M11 3H9" /></symbol>
    <symbol id="i-cursor" viewBox="0 0 24 24" data-src="remix:cursor-fill"><path fill="currentColor" stroke="none" d="M13.9093 12.3603L17.0007 20.8537L14.1816 21.8798L11.0902 13.3864L6.91797 16.5422L8.4087 1.63318L19.134 12.0959L13.9093 12.3603Z"/></symbol>
    <symbol id="i-alert" viewBox="0 0 24 24" data-src="remix:error-warning-fill"><path fill="currentColor" stroke="none" d="M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22ZM11 15V17H13V15H11ZM11 7V13H13V7H11Z"/></symbol>
    <symbol id="i-ok-fill" viewBox="0 0 24 24" data-src="remix:checkbox-circle-fill"><path fill="currentColor" stroke="none" d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22ZM17.4571 9.45711L11 15.9142L6.79289 11.7071L8.20711 10.2929L11 13.0858L16.0429 8.04289L17.4571 9.45711Z"/></symbol>
    <symbol id="i-error-fill" viewBox="0 0 24 24" data-src="remix:close-circle-fill"><path fill="currentColor" stroke="none" d="M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22ZM12 10.5858L9.17157 7.75736L7.75736 9.17157L10.5858 12L7.75736 14.8284L9.17157 16.2426L12 13.4142L14.8284 16.2426L16.2426 14.8284L13.4142 12L16.2426 9.17157L14.8284 7.75736L12 10.5858Z"/></symbol>
    <symbol id="i-history" viewBox="0 0 24 24" data-src="lucide:history"><path vector-effect="non-scaling-stroke" d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /> <path vector-effect="non-scaling-stroke" d="M3 3v5h5" /> <path vector-effect="non-scaling-stroke" d="M12 7v5l4 2" /></symbol>
    <symbol id="i-rotate-ccw" viewBox="0 0 24 24" data-src="lucide:rotate-ccw"><path vector-effect="non-scaling-stroke" d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /> <path vector-effect="non-scaling-stroke" d="M3 3v5h5" /></symbol>
    <symbol id="i-maximize" viewBox="0 0 24 24" data-src="lucide:maximize-2"><path vector-effect="non-scaling-stroke" d="M15 3h6v6" /> <path vector-effect="non-scaling-stroke" d="m21 3-7 7" /> <path vector-effect="non-scaling-stroke" d="m3 21 7-7" /> <path vector-effect="non-scaling-stroke" d="M9 21H3v-6" /></symbol>
    <symbol id="i-clock" viewBox="0 0 24 24" data-src="lucide:clock"><circle vector-effect="non-scaling-stroke" cx="12" cy="12" r="10" /> <path vector-effect="non-scaling-stroke" d="M12 6v6l4 2" /></symbol>
    <symbol id="i-coins" viewBox="0 0 24 24" data-src="lucide:coins"><path vector-effect="non-scaling-stroke" d="M13.744 17.736a6 6 0 1 1-7.48-7.48" /> <path vector-effect="non-scaling-stroke" d="M15 6h1v4" /> <path vector-effect="non-scaling-stroke" d="m6.134 14.768.866-.5 2 3.464" /> <circle vector-effect="non-scaling-stroke" cx="16" cy="8" r="6" /></symbol>
    <symbol id="i-alarm" viewBox="0 0 24 24" data-src="lucide:alarm-clock"><circle vector-effect="non-scaling-stroke" cx="12" cy="13" r="8" /> <path vector-effect="non-scaling-stroke" d="M12 9v4l2 2" /> <path vector-effect="non-scaling-stroke" d="M5 3 2 6" /> <path vector-effect="non-scaling-stroke" d="m22 6-3-3" /> <path vector-effect="non-scaling-stroke" d="M6.38 18.7 4 21" /> <path vector-effect="non-scaling-stroke" d="M17.64 18.67 20 21" /></symbol>
    <symbol id="i-image" viewBox="0 0 24 24" data-src="lucide:image"><rect vector-effect="non-scaling-stroke" width="18" height="18" x="3" y="3" rx="2" ry="2" /> <circle vector-effect="non-scaling-stroke" cx="9" cy="9" r="2" /> <path vector-effect="non-scaling-stroke" d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></symbol>
    <symbol id="i-copy" viewBox="0 0 24 24" data-src="lucide:copy"><rect vector-effect="non-scaling-stroke" width="14" height="14" x="8" y="8" rx="2" ry="2" /> <path vector-effect="non-scaling-stroke" d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></symbol>
    <symbol id="i-forward" viewBox="0 0 24 24" data-src="lucide:forward"><path vector-effect="non-scaling-stroke" d="m15 17 5-5-5-5" /> <path vector-effect="non-scaling-stroke" d="M4 18v-2a4 4 0 0 1 4-4h12" /></symbol>
    <symbol id="i-thumbs-up" viewBox="0 0 24 24" data-src="lucide:thumbs-up"><path vector-effect="non-scaling-stroke" d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" /> <path vector-effect="non-scaling-stroke" d="M7 10v12" /></symbol>
    <symbol id="i-thumbs-up-fill" viewBox="0 0 24 24" data-src="remix:thumb-up-fill"><path fill="currentColor" stroke="none" d="M2 8.99997H5V21H2C1.44772 21 1 20.5523 1 20V9.99997C1 9.44769 1.44772 8.99997 2 8.99997ZM7.29289 7.70708L13.6934 1.30661C13.8693 1.13066 14.1479 1.11087 14.3469 1.26016L15.1995 1.8996C15.6842 2.26312 15.9026 2.88253 15.7531 3.46966L14.5998 7.99997H21C22.1046 7.99997 23 8.8954 23 9.99997V12.1043C23 12.3656 22.9488 12.6243 22.8494 12.8658L19.755 20.3807C19.6007 20.7554 19.2355 21 18.8303 21H8C7.44772 21 7 20.5523 7 20V8.41419C7 8.14897 7.10536 7.89462 7.29289 7.70708Z"/></symbol>
    <symbol id="i-refresh" viewBox="0 0 24 24" data-src="lucide:refresh-cw"><path vector-effect="non-scaling-stroke" d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" /> <path vector-effect="non-scaling-stroke" d="M21 3v5h-5" /> <path vector-effect="non-scaling-stroke" d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" /> <path vector-effect="non-scaling-stroke" d="M8 16H3v5" /></symbol>
    <symbol id="i-monitor" viewBox="0 0 24 24" data-src="lucide:monitor"><rect vector-effect="non-scaling-stroke" width="20" height="14" x="2" y="3" rx="2" /> <line vector-effect="non-scaling-stroke" x1="8" x2="16" y1="21" y2="21" /> <line vector-effect="non-scaling-stroke" x1="12" x2="12" y1="17" y2="21" /></symbol>
    <symbol id="i-grip" viewBox="0 0 24 24" data-src="lucide:grip-vertical"><circle vector-effect="non-scaling-stroke" cx="9" cy="12" r="1" /> <circle vector-effect="non-scaling-stroke" cx="9" cy="5" r="1" /> <circle vector-effect="non-scaling-stroke" cx="9" cy="19" r="1" /> <circle vector-effect="non-scaling-stroke" cx="15" cy="12" r="1" /> <circle vector-effect="non-scaling-stroke" cx="15" cy="5" r="1" /> <circle vector-effect="non-scaling-stroke" cx="15" cy="19" r="1" /></symbol>
    <symbol id="i-download" viewBox="0 0 24 24" data-src="lucide:download"><path vector-effect="non-scaling-stroke" d="M12 15V3" /> <path vector-effect="non-scaling-stroke" d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /> <path vector-effect="non-scaling-stroke" d="m7 10 5 5 5-5" /></symbol>
    <symbol id="i-post" viewBox="0 0 24 24" data-src="lucide:redo-2"><path vector-effect="non-scaling-stroke" d="m15 14 5-5-5-5" /> <path vector-effect="non-scaling-stroke" d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13" /></symbol>
    <symbol id="i-step-outline" viewBox="0 0 24 24" data-src="lucide:book-open"><path vector-effect="non-scaling-stroke" d="M12 5v16" /> <path vector-effect="non-scaling-stroke" d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z" /></symbol>
    <symbol id="i-step-library" viewBox="0 0 24 24" data-src="lucide:folder-minus"><path vector-effect="non-scaling-stroke" d="M9 13h6" /> <path vector-effect="non-scaling-stroke" d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" /></symbol>
    <symbol id="i-step-video" viewBox="0 0 24 24" data-src="lucide:square-play"><rect vector-effect="non-scaling-stroke" x="3" y="3" width="18" height="18" rx="2" /> <path vector-effect="non-scaling-stroke" d="M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z" /></symbol>
    <symbol id="i-doc" viewBox="0 0 24 24" data-src="lucide:file-text"><path vector-effect="non-scaling-stroke" d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /> <path vector-effect="non-scaling-stroke" d="M14 2v5a1 1 0 0 0 1 1h5" /> <path vector-effect="non-scaling-stroke" d="M10 9H8" /> <path vector-effect="non-scaling-stroke" d="M16 13H8" /> <path vector-effect="non-scaling-stroke" d="M16 17H8" /></symbol>
    <symbol id="i-grid" viewBox="0 0 24 24" data-src="lucide:layout-grid"><rect vector-effect="non-scaling-stroke" width="7" height="7" x="3" y="3" rx="1" /> <rect vector-effect="non-scaling-stroke" width="7" height="7" x="14" y="3" rx="1" /> <rect vector-effect="non-scaling-stroke" width="7" height="7" x="14" y="14" rx="1" /> <rect vector-effect="non-scaling-stroke" width="7" height="7" x="3" y="14" rx="1" /></symbol>
    <symbol id="i-tree" viewBox="0 0 24 24" data-src="lucide:list-tree"><path vector-effect="non-scaling-stroke" d="M8 5h13" /> <path vector-effect="non-scaling-stroke" d="M13 12h8" /> <path vector-effect="non-scaling-stroke" d="M13 19h8" /> <path vector-effect="non-scaling-stroke" d="M3 10a2 2 0 0 0 2 2h3" /> <path vector-effect="non-scaling-stroke" d="M3 5v12a2 2 0 0 0 2 2h3" /></symbol>
    <symbol id="i-voice" viewBox="0 0 24 24" data-src="lucide:audio-lines"><path vector-effect="non-scaling-stroke" d="M2 10v3" /> <path vector-effect="non-scaling-stroke" d="M6 6v11" /> <path vector-effect="non-scaling-stroke" d="M10 3v18" /> <path vector-effect="non-scaling-stroke" d="M14 8v7" /> <path vector-effect="non-scaling-stroke" d="M18 5v13" /> <path vector-effect="non-scaling-stroke" d="M22 10v3" /></symbol>
    <symbol id="i-model" viewBox="0 0 24 24" data-src="lucide:chart-no-axes-column"><path vector-effect="non-scaling-stroke" d="M5 21v-6" /> <path vector-effect="non-scaling-stroke" d="M12 21V3" /> <path vector-effect="non-scaling-stroke" d="M19 21V9" /></symbol>
    <symbol id="i-logo-deepseek" viewBox="0 0 24 24" data-src="remix:deepseek-fill"><path fill="currentColor" stroke="none" d="M23.7493 4.92674C23.5053 4.80721 23.4103 5.0349 23.2676 5.15064C23.2193 5.18858 23.1777 5.23791 23.137 5.28155C22.7804 5.66482 22.3643 5.91527 21.8215 5.88492C21.0261 5.84128 20.348 6.09173 19.7484 6.7027C19.6207 5.94942 19.197 5.49975 18.553 5.21135C18.2154 5.06146 17.8739 4.91156 17.6385 4.58522C17.473 4.35374 17.4285 4.0957 17.3452 3.84145C17.2932 3.68777 17.2403 3.53028 17.0644 3.50372C16.8733 3.47337 16.7986 3.63464 16.7239 3.76935C16.4232 4.31959 16.3077 4.92674 16.3182 5.54149C16.3446 6.92274 16.9263 8.0232 18.0801 8.80687C18.2116 8.89605 18.2456 8.98707 18.204 9.11802C18.1255 9.38741 18.0319 9.64931 17.9487 9.9187C17.8967 10.0914 17.8181 10.1293 17.6347 10.0534C17.0011 9.78784 16.4534 9.39508 15.9701 8.91878C15.1493 8.1219 14.4069 7.24157 13.481 6.55281C13.2634 6.39151 13.0469 6.24162 12.8217 6.09932C11.8769 5.1772 12.9457 4.42015 13.1925 4.33097C13.4516 4.23801 13.2823 3.91544 12.4463 3.91924C11.6112 3.92304 10.8461 4.20385 9.87196 4.57763C9.72921 4.63455 9.54598 4.73128 9.4256 4.70855C8.54132 4.54158 7.62304 4.50363 6.66308 4.61178C4.8567 4.8148 3.4135 5.67241 2.35237 7.13714C1.07845 8.89605 0.778651 10.8959 1.1456 12.9829C1.53147 15.1801 2.64839 17.0016 4.36587 18.4246C6.14576 19.8989 8.19617 20.6218 10.535 20.4832C11.9555 20.4016 13.5377 20.2101 15.3214 18.694C15.7715 18.9179 16.2434 19.0071 17.0275 19.0754C17.6309 19.1323 18.2116 19.0451 18.6617 18.952C19.3663 18.8022 19.3172 18.1476 19.0628 18.0261C16.9973 17.0604 17.4502 17.4532 17.0379 17.1363C18.0876 15.8879 19.6699 14.592 20.2884 10.395C20.3367 10.061 20.295 9.85235 20.2884 9.58102C20.2847 9.41782 20.3216 9.35331 20.5088 9.33437C21.0261 9.2755 21.5283 9.13318 21.9898 8.8771C23.3281 8.14278 23.8571 6.93799 23.9848 5.49216C24.0037 5.27207 23.981 5.04248 23.7493 4.92674ZM12.0983 17.937C10.0962 16.3565 9.12577 15.8366 8.72484 15.8594C8.35024 15.8802 8.41745 16.3109 8.49968 16.5918C8.58577 16.8688 8.6983 17.0604 8.85626 17.3033C8.96501 17.4645 9.03978 17.7055 8.7475 17.8838C8.10252 18.2861 6.98184 17.7492 6.92886 17.7226C5.62465 16.9523 4.5342 15.9333 3.76532 14.5407C3.02385 13.1993 2.59259 11.7611 2.52166 10.2261C2.50275 9.85419 2.61151 9.72324 2.97846 9.65689C3.46173 9.56771 3.96109 9.54877 4.44436 9.61891C6.48717 9.9187 8.22638 10.837 9.68379 12.2886C10.5161 13.1177 11.1459 14.1062 11.7947 15.072C12.4841 16.0985 13.2265 17.0756 14.1714 17.8762C14.5042 18.1571 14.7709 18.3715 15.0253 18.529C14.2575 18.6144 12.9749 18.6333 12.0983 17.937ZM13.0573 11.7383C13.0573 11.5732 13.1887 11.4423 13.3542 11.4423C13.3911 11.4423 13.4252 11.4499 13.4554 11.4613C13.4961 11.4764 13.5339 11.4992 13.5633 11.5333C13.6162 11.5846 13.6465 11.6605 13.6465 11.7383C13.6465 11.9034 13.515 12.0343 13.3504 12.0343C13.1849 12.0343 13.0573 11.9034 13.0573 11.7383ZM16.0373 13.2752C15.8463 13.353 15.6552 13.4213 15.4718 13.4288C15.1871 13.4421 14.8759 13.3264 14.7066 13.1841C14.4447 12.964 14.2575 12.8406 14.1779 12.4536C14.1448 12.2886 14.1638 12.0343 14.1931 11.8882C14.2612 11.5732 14.1855 11.3721 13.9652 11.1881C13.7846 11.0382 13.5566 10.9984 13.3051 10.9984C13.2114 10.9984 13.1253 10.9566 13.061 10.9224C12.9561 10.8693 12.87 10.7384 12.9523 10.5771C12.9787 10.5259 13.1065 10.3988 13.1367 10.376C13.4772 10.1806 13.8706 10.2451 14.2347 10.3912C14.5723 10.5296 14.8267 10.7839 15.1936 11.1425C15.5691 11.5771 15.6363 11.6985 15.8501 12.0229C16.0184 12.279 16.1726 12.5408 16.2775 12.8406C16.3409 13.0266 16.2586 13.1802 16.0373 13.2752Z"/></symbol>
    <symbol id="i-logo-qwen" viewBox="0 0 24 24" data-src="remix:qwen-ai-fill"><path fill="currentColor" stroke="none" d="M11.7104 1.99902C11.889 1.99902 12.0547 2.09436 12.144 2.24902L13.4428 4.49902H18.9281C19.1066 4.49916 19.2715 4.59453 19.3608 4.74902L20.5151 6.74902C20.6044 6.90373 20.6044 7.09432 20.5151 7.24902L19.2162 9.49902L21.9584 14.249C22.0477 14.4037 22.0477 14.5943 21.9584 14.749L20.8041 16.749C20.7148 16.9037 20.5491 16.999 20.3705 16.999H17.7729L15.0307 21.749C14.9414 21.9035 14.7765 21.9989 14.5981 21.999H12.2885C12.1099 21.999 11.9442 21.9037 11.8549 21.749L10.5561 19.499H5.07172C4.89315 19.499 4.72742 19.4037 4.63813 19.249L3.48383 17.249C3.39457 17.0944 3.39457 16.9037 3.48383 16.749L4.78266 14.499L2.04047 9.75C1.95141 9.5954 1.95129 9.40455 2.04047 9.25L3.19575 7.25C3.28501 7.09552 3.44996 7.00016 3.62836 7H6.22699L8.9682 2.24902C9.05748 2.09433 9.22319 1.99908 9.40179 1.99902H11.7104ZM6.58734 7.625L4.42133 7.62402L9.47308 16.374H6.58734L5.14399 18.874H10.9164L12.0004 20.75L17.0522 12L18.4946 14.5L21.3813 14.499L18.4946 9.49902L19.5776 7.625H9.47406L10.9174 5.12402L9.47406 2.625L6.58734 7.625ZM15.4643 10L12.0004 16L8.53558 10H15.4643Z"/></symbol>
    <symbol id="i-letter-text" viewBox="0 0 24 24" data-src="lucide:letter-text"><path vector-effect="non-scaling-stroke" d="M15 5h6" /> <path vector-effect="non-scaling-stroke" d="M15 12h6" /> <path vector-effect="non-scaling-stroke" d="M3 19h18" /> <path vector-effect="non-scaling-stroke" d="m3 12 3.553-7.724a.5.5 0 0 1 .894 0L11 12" /> <path vector-effect="non-scaling-stroke" d="M3.92 10h6.16" /></symbol>
    <symbol id="i-file-clock" viewBox="0 0 24 24" data-src="lucide:file-clock"><path vector-effect="non-scaling-stroke" d="M16 22h2a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v2.85" /> <path vector-effect="non-scaling-stroke" d="M14 2v5a1 1 0 0 0 1 1h5" /> <path vector-effect="non-scaling-stroke" d="M8 14v2.2l1.6 1" /> <circle vector-effect="non-scaling-stroke" cx="8" cy="16" r="6" /></symbol>
    <symbol id="i-square-activity" viewBox="0 0 24 24" data-src="lucide:square-activity"><rect vector-effect="non-scaling-stroke" width="18" height="18" x="3" y="3" rx="2" /> <path vector-effect="non-scaling-stroke" d="M17 12h-2l-2 5-2-10-2 5H7" /></symbol>
    <symbol id="i-ratio" viewBox="0 0 24 24" data-src="lucide:scan"><path vector-effect="non-scaling-stroke" d="M3 7V5a2 2 0 0 1 2-2h2" /> <path vector-effect="non-scaling-stroke" d="M17 3h2a2 2 0 0 1 2 2v2" /> <path vector-effect="non-scaling-stroke" d="M21 17v2a2 2 0 0 1-2 2h-2" /> <path vector-effect="non-scaling-stroke" d="M7 21H5a2 2 0 0 1-2-2v-2" /></symbol>
    <symbol id="i-music" viewBox="0 0 24 24" data-src="lucide:music-2"><circle vector-effect="non-scaling-stroke" cx="8" cy="18" r="4" /> <path vector-effect="non-scaling-stroke" d="M12 18V2l7 4" /></symbol>
    <symbol id="i-audio-split" viewBox="0 0 24 24" data-src="lucide:audio-waveform"><path vector-effect="non-scaling-stroke" d="M2 13a2 2 0 0 0 2-2V7a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0V4a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0v-4a2 2 0 0 1 2-2" /></symbol>
    <symbol id="i-pause" viewBox="0 0 24 24" data-src="lucide:pause"><rect vector-effect="non-scaling-stroke" x="14" y="3" width="5" height="18" rx="1" /> <rect vector-effect="non-scaling-stroke" x="5" y="3" width="5" height="18" rx="1" /></symbol>
    <symbol id="i-minimize" viewBox="0 0 24 24" data-src="lucide:minimize-2"><path vector-effect="non-scaling-stroke" d="m14 10 7-7" /> <path vector-effect="non-scaling-stroke" d="M20 10h-6V4" /> <path vector-effect="non-scaling-stroke" d="m3 21 7-7" /> <path vector-effect="non-scaling-stroke" d="M4 14h6v6" /></symbol>
    <symbol id="i-undo" viewBox="0 0 24 24" data-src="lucide:undo-2"><path vector-effect="non-scaling-stroke" d="M9 14 4 9l5-5" /> <path vector-effect="non-scaling-stroke" d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" /></symbol>
    <symbol id="i-resolution" viewBox="0 0 24 24" data-src="figma:分辨率"><path fill="currentColor" stroke="none" d="M4.5 4.5H9.5V9.5H4.5ZM14.5 4.5H19.5V9.5H14.5ZM9.5 9.5H14.5V14.5H9.5ZM4.5 14.5H9.5V19.5H4.5ZM14.5 14.5H19.5V19.5H14.5Z"/></symbol>
    <symbol id="i-hd" viewBox="0 0 24 24" data-src="lucide:hd"><path vector-effect="non-scaling-stroke" d="M10 12H6" /> <path vector-effect="non-scaling-stroke" d="M10 15V9" /> <path vector-effect="non-scaling-stroke" d="M14 14.5a.5.5 0 0 0 .5.5h1a2.5 2.5 0 0 0 2.5-2.5v-1A2.5 2.5 0 0 0 15.5 9h-1a.5.5 0 0 0-.5.5z" /> <path vector-effect="non-scaling-stroke" d="M6 15V9" /> <rect vector-effect="non-scaling-stroke" x="2" y="5" width="20" height="14" rx="2" /></symbol>
    <symbol id="i-drama-short" viewBox="0 0 24 24" data-src="product:drama-short"><g transform="scale(.75)" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M23 6.5h1.2a3.6 3.6 0 0 1 3.6 3.6v13a3.6 3.6 0 0 1-3.6 3.6H23"/><rect x="4" y="3.2" width="17.2" height="24.2" rx="3.6"/><path d="m10.7 11.7 5.7 3.5-5.7 3.5z" fill="currentColor" stroke="none"/></g></symbol>
    <symbol id="i-drama-explain" viewBox="0 0 24 24" data-src="product:drama-explain"><g transform="scale(.75)" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13 9.7V5.8a2.6 2.6 0 0 0-2.6-2.6h-7A2.6 2.6 0 0 0 .8 5.8v19a2.6 2.6 0 0 0 2.6 2.6h7a2.6 2.6 0 0 0 2.6-2.6v-4.1M19 9.7V5.8a2.6 2.6 0 0 1 2.6-2.6h7a2.6 2.6 0 0 1 2.6 2.6v19a2.6 2.6 0 0 1-2.6 2.6h-7a2.6 2.6 0 0 1-2.6-2.6v-4.1M2.6 11.2h6.2M2.6 15.2h6.2M2.6 19.2h4M14.15 15.3h2.7M15.7 13.15l2.45 2.15-2.45 2.15"/><path d="m23.2 12.6 4.2 2.7-4.2 2.7z" fill="currentColor" stroke="none"/></g></symbol>
    <symbol id="i-calendar" viewBox="0 0 24 24" data-src="lucide:calendar"><path vector-effect="non-scaling-stroke" d="M8 2v3" /> <path vector-effect="non-scaling-stroke" d="M16 2v3" /> <rect vector-effect="non-scaling-stroke" x="3" y="3" width="18" height="18" rx="2" /> <path vector-effect="non-scaling-stroke" d="M3 9h18" /></symbol>
    <symbol id="i-help" viewBox="0 0 24 24" data-src="lucide:circle-help"><circle vector-effect="non-scaling-stroke" cx="12" cy="12" r="10" /> <path vector-effect="non-scaling-stroke" d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /> <path vector-effect="non-scaling-stroke" d="M12 17h.01" /></symbol>
    <symbol id="i-building" viewBox="0 0 24 24" data-src="lucide:building-2"><path vector-effect="non-scaling-stroke" d="M10 12h4" /> <path vector-effect="non-scaling-stroke" d="M10 8h4" /> <path vector-effect="non-scaling-stroke" d="M14 21v-3a2 2 0 0 0-4 0v3" /> <path vector-effect="non-scaling-stroke" d="M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2" /> <path vector-effect="non-scaling-stroke" d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" /></symbol>
    <symbol id="i-qr" viewBox="0 0 24 24" data-src="lucide:qr-code"><rect vector-effect="non-scaling-stroke" width="5" height="5" x="3" y="3" rx="1" /> <rect vector-effect="non-scaling-stroke" width="5" height="5" x="16" y="3" rx="1" /> <rect vector-effect="non-scaling-stroke" width="5" height="5" x="3" y="16" rx="1" /> <path vector-effect="non-scaling-stroke" d="M21 16h-3a2 2 0 0 0-2 2v3" /> <path vector-effect="non-scaling-stroke" d="M21 21v.01" /> <path vector-effect="non-scaling-stroke" d="M12 7v3a2 2 0 0 1-2 2H7" /> <path vector-effect="non-scaling-stroke" d="M3 12h.01" /> <path vector-effect="non-scaling-stroke" d="M12 3h.01" /> <path vector-effect="non-scaling-stroke" d="M12 16v.01" /> <path vector-effect="non-scaling-stroke" d="M16 12h1" /> <path vector-effect="non-scaling-stroke" d="M21 12v.01" /> <path vector-effect="non-scaling-stroke" d="M12 21v-1" /></symbol>
    <symbol id="i-alipay" viewBox="0 0 24 24" data-src="remix:alipay-fill"><path fill="currentColor" stroke="none" d="M21.4224 15.3576C17.5929 14.2048 15.3667 13.5176 14.744 13.296C15.312 12.32 15.768 11.2 16.064 9.976H12.8V8.872H16.8V8.192H12.8V6.344H11.264C10.984 6.344 10.952 6.592 10.952 6.592V8.184H7.2V8.864H10.952V9.968H7.88V10.584H14.104C13.88 11.36 13.576 12.096 13.216 12.76C11.808 12.296 11.024 11.976 9.304 11.816C6.048 11.504 5.296 13.296 5.176 14.392C5 16.064 6.48 17.424 8.688 17.424C10.896 17.424 12.368 16.4 13.768 14.704C14.9346 15.2619 17.1059 16.2293 20.2819 17.6062C18.4835 20.2577 15.4452 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 13.1778 21.7964 14.3081 21.4224 15.3576ZM8.432 16.368C6.096 16.368 5.728 14.888 5.848 14.272C5.968 13.656 6.648 12.856 7.952 12.856C9.448 12.856 10.784 13.24 12.392 14.016C11.256 15.496 9.872 16.368 8.432 16.368Z"/></symbol>
    <symbol id="i-messages" viewBox="0 0 24 24" data-src="lucide:messages-square"><path vector-effect="non-scaling-stroke" d="M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /> <path vector-effect="non-scaling-stroke" d="M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1" /></symbol>
    <symbol id="i-agent" viewBox="0 0 24 24" data-src="lucide:sparkles"><path vector-effect="non-scaling-stroke" d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" /> <path vector-effect="non-scaling-stroke" d="M20 2v4" /> <path vector-effect="non-scaling-stroke" d="M22 4h-4" /> <circle vector-effect="non-scaling-stroke" cx="4" cy="20" r="2" /></symbol>
    <symbol id="i-image-plus" viewBox="0 0 24 24" data-src="lucide:image-plus"><path vector-effect="non-scaling-stroke" d="M16 5h6" /> <path vector-effect="non-scaling-stroke" d="M19 2v6" /> <path vector-effect="non-scaling-stroke" d="M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5" /> <path vector-effect="non-scaling-stroke" d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /> <circle vector-effect="non-scaling-stroke" cx="9" cy="9" r="2" /></symbol>
    <symbol id="i-hand" viewBox="0 0 24 24" data-src="lucide:hand"><path vector-effect="non-scaling-stroke" d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2" /> <path vector-effect="non-scaling-stroke" d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2" /> <path vector-effect="non-scaling-stroke" d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8" /> <path vector-effect="non-scaling-stroke" d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" /></symbol>
    <symbol id="i-scan-qr" viewBox="0 0 24 24" data-src="lucide:scan-qr-code"><path vector-effect="non-scaling-stroke" d="M17 12v4a1 1 0 0 1-1 1h-4" /> <path vector-effect="non-scaling-stroke" d="M17 3h2a2 2 0 0 1 2 2v2" /> <path vector-effect="non-scaling-stroke" d="M17 8V7" /> <path vector-effect="non-scaling-stroke" d="M21 17v2a2 2 0 0 1-2 2h-2" /> <path vector-effect="non-scaling-stroke" d="M3 7V5a2 2 0 0 1 2-2h2" /> <path vector-effect="non-scaling-stroke" d="M7 17h.01" /> <path vector-effect="non-scaling-stroke" d="M7 21H5a2 2 0 0 1-2-2v-2" /> <rect vector-effect="non-scaling-stroke" x="7" y="7" width="5" height="5" rx="1" /></symbol>
    <symbol id="i-frames" viewBox="0 0 24 24" data-src="lucide:square-split-horizontal"><path vector-effect="non-scaling-stroke" d="M12 2v20" /> <path vector-effect="non-scaling-stroke" d="M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3" /> <path vector-effect="non-scaling-stroke" d="M8 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3" /></symbol>
    <symbol id="i-multi-frame" viewBox="0 0 24 24" data-src="lucide:gallery-horizontal"><path vector-effect="non-scaling-stroke" d="M2 3v18" /> <rect vector-effect="non-scaling-stroke" width="12" height="18" x="6" y="3" rx="2" /> <path vector-effect="non-scaling-stroke" d="M22 3v18" /></symbol>
    <symbol id="i-omni" viewBox="0 0 24 24" data-src="lucide:atom"><circle vector-effect="non-scaling-stroke" cx="12" cy="12" r="1" /> <path vector-effect="non-scaling-stroke" d="M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z" /> <path vector-effect="non-scaling-stroke" d="M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z" /></symbol>
    <symbol id="i-swap" viewBox="0 0 24 24" data-src="lucide:arrow-left-right"><path vector-effect="non-scaling-stroke" d="M8 3 4 7l4 4" /> <path vector-effect="non-scaling-stroke" d="M4 7h16" /> <path vector-effect="non-scaling-stroke" d="m16 21 4-4-4-4" /> <path vector-effect="non-scaling-stroke" d="M20 17H4" /></symbol>
    <symbol id="i-auto" viewBox="0 0 24 24" data-src="lucide:circle-gauge"><path vector-effect="non-scaling-stroke" d="M15.6 2.7a10 10 0 1 0 5.7 5.7" /> <circle vector-effect="non-scaling-stroke" cx="12" cy="12" r="2" /> <path vector-effect="non-scaling-stroke" d="M13.4 10.6 19 5" /></symbol>
    <symbol id="i-text-file" viewBox="0 0 24 24" data-src="lucide:file-type"><path vector-effect="non-scaling-stroke" d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /> <path vector-effect="non-scaling-stroke" d="M14 2v5a1 1 0 0 0 1 1h5" /> <path vector-effect="non-scaling-stroke" d="M11 18h2" /> <path vector-effect="non-scaling-stroke" d="M12 12v6" /> <path vector-effect="non-scaling-stroke" d="M9 13v-.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 .5.5v.5" /></symbol>
    <symbol id="i-link" viewBox="0 0 24 24" data-src="lucide:link"><path vector-effect="non-scaling-stroke" d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /> <path vector-effect="non-scaling-stroke" d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></symbol>
    <symbol id="i-users" viewBox="0 0 24 24" data-src="lucide:users"><path vector-effect="non-scaling-stroke" d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /> <path vector-effect="non-scaling-stroke" d="M16 3.128a4 4 0 0 1 0 7.744" /> <path vector-effect="non-scaling-stroke" d="M22 21v-2a4 4 0 0 0-3-3.87" /> <circle vector-effect="non-scaling-stroke" cx="9" cy="7" r="4" /></symbol>
    <symbol id="i-eye" viewBox="0 0 24 24" data-src="lucide:eye"><path vector-effect="non-scaling-stroke" d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /> <circle vector-effect="non-scaling-stroke" cx="12" cy="12" r="3" /></symbol>
    <symbol id="i-heart-outline" viewBox="0 0 24 24" data-src="lucide:heart"><path vector-effect="non-scaling-stroke" d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" /></symbol>
    <symbol id="i-volume" viewBox="0 0 24 24" data-src="lucide:volume-2"><path vector-effect="non-scaling-stroke" d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" /> <path vector-effect="non-scaling-stroke" d="M16 9a5 5 0 0 1 0 6" /> <path vector-effect="non-scaling-stroke" d="M19.364 18.364a9 9 0 0 0 0-12.728" /></symbol>
    <symbol id="i-volume-off" viewBox="0 0 24 24" data-src="lucide:volume-x"><path vector-effect="non-scaling-stroke" d="M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z" /> <path vector-effect="non-scaling-stroke" d="m16.5 14.5 5-5" /> <path vector-effect="non-scaling-stroke" d="m16.5 9.5 5 5" /></symbol>
    <symbol id="i-fullscreen" viewBox="0 0 24 24" data-src="lucide:maximize"><path vector-effect="non-scaling-stroke" d="M8 3H5a2 2 0 0 0-2 2v3" /> <path vector-effect="non-scaling-stroke" d="M21 8V5a2 2 0 0 0-2-2h-3" /> <path vector-effect="non-scaling-stroke" d="M3 16v3a2 2 0 0 0 2 2h3" /> <path vector-effect="non-scaling-stroke" d="M16 21h3a2 2 0 0 0 2-2v-3" /></symbol>
    <symbol id="i-arrow-right" viewBox="0 0 24 24" data-src="lucide:arrow-right"><path vector-effect="non-scaling-stroke" d="M5 12h14" /> <path vector-effect="non-scaling-stroke" d="m12 5 7 7-7 7" /></symbol>
    <symbol id="i-add-ref" viewBox="0 0 24 24" data-src="product:add-ref"><path vector-effect="non-scaling-stroke" d="M4.25 12h15.5M12 4.25v15.5"/></symbol>
    <symbol id="i-skill" viewBox="0 0 24 24" data-src="product:skill"><path vector-effect="non-scaling-stroke" d="M13.2 3.75H8.17a4.5 4.5 0 0 0-4.5 4.5v7.5a4.5 4.5 0 0 0 4.5 4.5h7.66a4.5 4.5 0 0 0 4.5-4.5V10.3M7.83 11.83H12M7.83 15.17h7.5"/><path d="M18 3q.4 2.6 3 3-2.6.4-3 3-.4-2.6-3-3 2.6-.4 3-3z" fill="currentColor" stroke="none"/></symbol>
    <symbol id="i-skill-slash" viewBox="0 0 24 24" data-src="product:skill-slash"><path vector-effect="non-scaling-stroke" d="M10.5 3.75H8A4.25 4.25 0 0 0 3.75 8v8A4.25 4.25 0 0 0 8 20.25h1.25M13.5 20.25H16A4.25 4.25 0 0 0 20.25 16V8A4.25 4.25 0 0 0 16 3.75h-1.25M14.75 7.5l-5.5 9"/></symbol>
    <symbol id="i-agent-auto" viewBox="0 0 24 24" data-src="product:agent-auto"><path vector-effect="non-scaling-stroke" d="M4.16 16A8.8 8.8 0 0 1 17.42 5.07l-2.1 1.1M19.84 8A8.8 8.8 0 0 1 6.58 18.93l2.1-1.1M9.5 15.3 12 8.7l2.5 6.6M10.4 13h3.2"/></symbol>
    <symbol id="i-compose" viewBox="0 0 24 24" data-src="lucide:square-pen"><path vector-effect="non-scaling-stroke" d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /> <path vector-effect="non-scaling-stroke" d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z" /></symbol>
    <symbol id="i-chat-bubble" viewBox="0 0 24 24" data-src="lucide:message-circle"><path vector-effect="non-scaling-stroke" d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" /></symbol>
    <symbol id="i-book-open" viewBox="0 0 24 24" data-src="lucide:book-open"><path vector-effect="non-scaling-stroke" d="M12 5v16" /> <path vector-effect="non-scaling-stroke" d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z" /></symbol>
    <symbol id="i-graduation-cap" viewBox="0 0 24 24" data-src="lucide:graduation-cap"><path vector-effect="non-scaling-stroke" d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" /> <path vector-effect="non-scaling-stroke" d="M22 10v6" /> <path vector-effect="non-scaling-stroke" d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" /></symbol>
    <symbol id="i-badge-percent" viewBox="0 0 24 24" data-src="lucide:badge-percent"><path vector-effect="non-scaling-stroke" d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" /> <path vector-effect="non-scaling-stroke" d="m15 9-6 6" /> <path vector-effect="non-scaling-stroke" d="M9 9h.01" /> <path vector-effect="non-scaling-stroke" d="M15 15h.01" /></symbol>
    <symbol id="i-play-fill" viewBox="0 0 24 24" data-src="remix:play-fill"><path fill="currentColor" stroke="none" d="M19.376 12.4161L8.77735 19.4818C8.54759 19.635 8.23715 19.5729 8.08397 19.3432C8.02922 19.261 8 19.1645 8 19.0658V4.93433C8 4.65818 8.22386 4.43433 8.5 4.43433C8.59871 4.43433 8.69522 4.46355 8.77735 4.5183L19.376 11.584C19.6057 11.7372 19.6678 12.0477 19.5146 12.2774C19.478 12.3323 19.4309 12.3795 19.376 12.4161Z"/></symbol>
    <symbol id="i-trophy" viewBox="0 0 24 24" data-src="remix:trophy-fill"><path fill="currentColor" stroke="none" d="M13.0049 16.9409V19.0027H18.0049V21.0027H6.00488V19.0027H11.0049V16.9409C7.05857 16.4488 4.00488 13.0824 4.00488 9.00275V3.00275H20.0049V9.00275C20.0049 13.0824 16.9512 16.4488 13.0049 16.9409ZM1.00488 5.00275H3.00488V9.00275H1.00488V5.00275ZM21.0049 5.00275H23.0049V9.00275H21.0049V5.00275Z"/></symbol>
    <symbol id="i-coupon" viewBox="0 0 24 24" data-src="remix:coupon-3-fill"><path fill="currentColor" stroke="none" d="M11.0049 20.9997C11.0049 20.1712 10.3333 19.4997 9.50488 19.4997C8.67646 19.4997 8.00488 20.1712 8.00488 20.9997H3.00488C2.4526 20.9997 2.00488 20.5519 2.00488 19.9997V3.99966C2.00488 3.44738 2.4526 2.99966 3.00488 2.99966H8.00488C8.00488 3.82809 8.67646 4.49966 9.50488 4.49966C10.3333 4.49966 11.0049 3.82809 11.0049 2.99966H21.0049C21.5572 2.99966 22.0049 3.44738 22.0049 3.99966V9.49966C20.6242 9.49966 19.5049 10.619 19.5049 11.9997C19.5049 13.3804 20.6242 14.4997 22.0049 14.4997V19.9997C22.0049 20.5519 21.5572 20.9997 21.0049 20.9997H11.0049ZM9.50488 10.4997C10.3333 10.4997 11.0049 9.82809 11.0049 8.99966C11.0049 8.17124 10.3333 7.49966 9.50488 7.49966C8.67646 7.49966 8.00488 8.17124 8.00488 8.99966C8.00488 9.82809 8.67646 10.4997 9.50488 10.4997ZM9.50488 16.4997C10.3333 16.4997 11.0049 15.8281 11.0049 14.9997C11.0049 14.1712 10.3333 13.4997 9.50488 13.4997C8.67646 13.4997 8.00488 14.1712 8.00488 14.9997C8.00488 15.8281 8.67646 16.4997 9.50488 16.4997Z"/></symbol>
    <symbol id="i-book-open-fill" viewBox="0 0 24 24" data-src="remix:book-open-fill"><path fill="currentColor" stroke="none" d="M21 21H13V6C13 4.34315 14.3431 3 16 3H21C21.5523 3 22 3.44772 22 4V20C22 20.5523 21.5523 21 21 21ZM11 21H3C2.44772 21 2 20.5523 2 20V4C2 3.44772 2.44772 3 3 3H8C9.65685 3 11 4.34315 11 6V21ZM11 21H13V23H11V21Z"/></symbol>
    <symbol id="i-graduation-cap-fill" viewBox="0 0 24 24" data-src="remix:graduation-cap-fill"><path fill="currentColor" stroke="none" d="M12 2 0 9 12 16 22 10.1667V17.5H24V9L12 2ZM3.99902 13.4905V18.0001C5.82344 20.429 8.72812 22.0001 11.9998 22.0001 15.2714 22.0001 18.1761 20.429 20.0005 18.0001L20.0001 13.4913 12.0003 18.1579 3.99902 13.4905Z"/></symbol>
    <symbol id="i-gift-fill" viewBox="0 0 24 24" data-src="remix:gift-fill"><path fill="currentColor" stroke="none" d="M15.0049 2.00281C17.214 2.00281 19.0049 3.79367 19.0049 6.00281C19.0049 6.73184 18.8098 7.41532 18.4691 8.00392L23.0049 8.00281V10.0028H21.0049V20.0028C21.0049 20.5551 20.5572 21.0028 20.0049 21.0028H4.00488C3.4526 21.0028 3.00488 20.5551 3.00488 20.0028V10.0028H1.00488V8.00281L5.54065 8.00392C5.19992 7.41532 5.00488 6.73184 5.00488 6.00281C5.00488 3.79367 6.79574 2.00281 9.00488 2.00281C10.2001 2.00281 11.2729 2.52702 12.0058 3.35807C12.7369 2.52702 13.8097 2.00281 15.0049 2.00281ZM13.0049 10.0028H11.0049V20.0028H13.0049V10.0028ZM9.00488 4.00281C7.90031 4.00281 7.00488 4.89824 7.00488 6.00281C7.00488 7.05717 7.82076 7.92097 8.85562 7.99732L9.00488 8.00281H11.0049V6.00281C11.0049 5.00116 10.2686 4.1715 9.30766 4.02558L9.15415 4.00829L9.00488 4.00281ZM15.0049 4.00281C13.9505 4.00281 13.0867 4.81869 13.0104 5.85355L13.0049 6.00281V8.00281H15.0049C16.0592 8.00281 16.923 7.18693 16.9994 6.15207L17.0049 6.00281C17.0049 4.89824 16.1095 4.00281 15.0049 4.00281Z"/></symbol>
    <symbol id="i-discount-percent-fill" viewBox="0 0 24 24" data-src="remix:discount-percent-fill"><path fill="currentColor" stroke="none" d="M13.9461 2.09411C12.8248 1.13855 11.1756 1.13856 10.0544 2.0941L8.70636 3.24286C8.54619 3.37935 8.34705 3.46183 8.13728 3.47857L6.3718 3.61946C4.90327 3.73665 3.73714 4.90278 3.61995 6.3713L3.47907 8.13678C3.46234 8.34654 3.37983 8.54573 3.24334 8.70589L2.09458 10.0539C1.13904 11.1752 1.13905 12.8243 2.0946 13.9455L3.24336 15.2936C3.37983 15.4538 3.46232 15.6529 3.47906 15.8627L3.61997 17.6281C3.73716 19.0966 4.9033 20.2627 6.37184 20.3799L8.13729 20.5209C8.34705 20.5376 8.54615 20.6201 8.70631 20.7566L10.0543 21.9053C11.1756 22.8608 12.8248 22.8609 13.9461 21.9053L15.2941 20.7566C15.4542 20.6201 15.6533 20.5376 15.8631 20.5208L17.6286 20.3799C19.0971 20.2628 20.2632 19.0967 20.3805 17.6281L20.5213 15.8627C20.538 15.6529 20.6206 15.4537 20.757 15.2935L21.9058 13.9456C22.8614 12.8243 22.8614 11.1751 21.9058 10.0539L20.757 8.70585C20.6205 8.54568 20.5381 8.34654 20.5214 8.13679L20.3805 6.37131C20.2633 4.9028 19.0971 3.73663 17.6286 3.61945L15.8631 3.47856C15.6533 3.46182 15.4542 3.37935 15.2941 3.24286L13.9461 2.09411ZM14.8284 7.75718L16.2426 9.1714L9.17151 16.2425L7.7573 14.8282L14.8284 7.75718ZM10.2322 10.232C9.64638 10.8178 8.69664 10.8178 8.11085 10.232C7.52506 9.6463 7.52506 8.69652 8.11085 8.11073C8.69664 7.52494 9.64638 7.52494 10.2322 8.11073C10.818 8.69652 10.818 9.6463 10.2322 10.232ZM13.7677 15.8889C13.1819 15.3031 13.1819 14.3534 13.7677 13.7676C14.3535 13.1818 15.3032 13.1818 15.889 13.7676C16.4748 14.3534 16.4748 15.3031 15.889 15.8889C15.3032 16.4747 14.3535 16.4747 13.7677 15.8889Z"/></symbol>
    <symbol id="i-speed" viewBox="0 0 24 24" data-src="lucide:gauge"><path vector-effect="non-scaling-stroke" d="m12 14 4-4" /> <path vector-effect="non-scaling-stroke" d="M3.34 19a10 10 0 1 1 17.32 0" /></symbol>
    <symbol id="i-pip" viewBox="0 0 24 24" data-src="lucide:picture-in-picture-2"><path vector-effect="non-scaling-stroke" d="M21 9V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2h4" /> <rect vector-effect="non-scaling-stroke" width="10" height="7" x="12" y="13" rx="2" /></symbol>
    <symbol id="i-wechat" viewBox="0 0 24 24" data-src="remix:wechat-fill"><path fill="currentColor" stroke="none" d="M18.5753 13.7114C19.0742 13.7114 19.4733 13.2873 19.4733 12.8134C19.4733 12.3145 19.0742 11.9155 18.5753 11.9155C18.0765 11.9155 17.6774 12.3145 17.6774 12.8134C17.6774 13.3123 18.0765 13.7114 18.5753 13.7114ZM14.1497 13.7114C14.6485 13.7114 15.0476 13.2873 15.0476 12.8134C15.0476 12.3145 14.6485 11.9155 14.1497 11.9155C13.6508 11.9155 13.2517 12.3145 13.2517 12.8134C13.2517 13.3123 13.6508 13.7114 14.1497 13.7114ZM20.717 18.7516C20.5942 18.8253 20.5205 18.9482 20.5451 19.1202C20.5451 19.1693 20.5451 19.2185 20.5696 19.2676C20.6679 19.6854 20.8643 20.349 20.8643 20.3736C20.8643 20.4473 20.8889 20.4964 20.8889 20.5456C20.8889 20.6685 20.7907 20.7668 20.6679 20.7668C20.6187 20.7668 20.5942 20.7422 20.5451 20.7176L19.0961 19.882C18.9978 19.8329 18.875 19.7837 18.7522 19.7837C18.6786 19.7837 18.6049 19.7837 18.5558 19.8083C17.8681 20.0049 17.1559 20.1032 16.3946 20.1032C12.7352 20.1032 9.78815 17.6456 9.78815 14.5983C9.78815 11.5509 12.7352 9.09329 16.3946 9.09329C20.0539 9.09329 23.001 11.5509 23.001 14.5983C23.001 16.2448 22.1168 17.7439 20.717 18.7516ZM16.6737 8.09757C16.581 8.09473 16.488 8.09329 16.3946 8.09329C12.2199 8.09329 8.78815 10.9536 8.78815 14.5983C8.78815 15.1519 8.86733 15.6874 9.01626 16.1975H8.92711C8.04096 16.1975 7.15481 16.0503 6.3425 15.8296C6.26866 15.805 6.19481 15.805 6.12097 15.805C5.97327 15.805 5.82558 15.8541 5.7025 15.9277L3.95482 16.9334C3.90559 16.958 3.85635 16.9825 3.80712 16.9825C3.65943 16.9825 3.53636 16.8599 3.53636 16.7127C3.53636 16.6391 3.56097 16.59 3.58559 16.5164C3.6102 16.4919 3.83174 15.6824 3.95482 15.1918C3.95482 15.1427 3.97943 15.0691 3.97943 15.0201C3.97943 14.8238 3.88097 14.6766 3.75789 14.5785C2.05944 13.3765 1.00098 11.5858 1.00098 9.59876C1.00098 5.94369 4.5702 3 8.95173 3C12.7157 3 15.8802 5.16856 16.6737 8.09757ZM11.5199 8.51604C12.0927 8.51604 12.5462 8.03871 12.5462 7.4898C12.5462 6.91701 12.0927 6.46356 11.5199 6.46356C10.9471 6.46356 10.4937 6.91701 10.4937 7.4898C10.4937 8.06258 10.9471 8.51604 11.5199 8.51604ZM6.26045 8.51604C6.83324 8.51604 7.28669 8.03871 7.28669 7.4898C7.28669 6.91701 6.83324 6.46356 6.26045 6.46356C5.68767 6.46356 5.23421 6.91701 5.23421 7.4898C5.23421 8.06258 5.68767 8.51604 6.26045 8.51604Z"/></symbol>
    <symbol id="i-log-in" viewBox="0 0 24 24" data-src="lucide:log-in"><path vector-effect="non-scaling-stroke" d="m10 17 5-5-5-5" /> <path vector-effect="non-scaling-stroke" d="M15 12H3" /> <path vector-effect="non-scaling-stroke" d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /></symbol>
    <symbol id="i-log-out" viewBox="0 0 24 24" data-src="lucide:log-out"><path vector-effect="non-scaling-stroke" d="m16 17 5-5-5-5" /> <path vector-effect="non-scaling-stroke" d="M21 12H9" /> <path vector-effect="non-scaling-stroke" d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /></symbol>
    <symbol id="i-menu" viewBox="0 0 24 24" data-src="lucide:menu"><path vector-effect="non-scaling-stroke" d="M4 5h16" /> <path vector-effect="non-scaling-stroke" d="M4 12h16" /> <path vector-effect="non-scaling-stroke" d="M4 19h16" /></symbol>
    <symbol id="i-handshake" viewBox="0 0 24 24" data-src="lucide:handshake"><path vector-effect="non-scaling-stroke" d="m11 17 2 2a1 1 0 1 0 3-3" /> <path vector-effect="non-scaling-stroke" d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" /> <path vector-effect="non-scaling-stroke" d="m21 3 1 11h-2" /> <path vector-effect="non-scaling-stroke" d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" /> <path vector-effect="non-scaling-stroke" d="M3 4h8" /></symbol>
    <symbol id="i-palette" viewBox="0 0 24 24" data-src="lucide:palette"><path vector-effect="non-scaling-stroke" d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" /> <circle vector-effect="non-scaling-stroke" cx="13.5" cy="6.5" r=".5" fill="currentColor" /> <circle vector-effect="non-scaling-stroke" cx="17.5" cy="10.5" r=".5" fill="currentColor" /> <circle vector-effect="non-scaling-stroke" cx="6.5" cy="12.5" r=".5" fill="currentColor" /> <circle vector-effect="non-scaling-stroke" cx="8.5" cy="7.5" r=".5" fill="currentColor" /></symbol>
    <symbol id="i-redo" viewBox="0 0 24 24" data-src="lucide:redo-2"><path vector-effect="non-scaling-stroke" d="m15 14 5-5-5-5" /> <path vector-effect="non-scaling-stroke" d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13" /></symbol>
    <symbol id="i-split" viewBox="0 0 24 24" data-src="lucide:scissors"><circle vector-effect="non-scaling-stroke" cx="6" cy="6" r="3" /> <path vector-effect="non-scaling-stroke" d="M8.12 8.12 12 12" /> <path vector-effect="non-scaling-stroke" d="M20 4 8.12 15.88" /> <circle vector-effect="non-scaling-stroke" cx="6" cy="18" r="3" /> <path vector-effect="non-scaling-stroke" d="M14.8 14.8 20 20" /></symbol>
    <symbol id="i-merge" viewBox="0 0 24 24" data-src="lucide:merge"><path vector-effect="non-scaling-stroke" d="m8 6 4-4 4 4" /> <path vector-effect="non-scaling-stroke" d="M12 2v10.3a4 4 0 0 1-1.172 2.872L4 22" /> <path vector-effect="non-scaling-stroke" d="m20 22-5-5" /></symbol>
    <symbol id="i-transition" viewBox="0 0 24 24" data-src="lucide:blend"><circle vector-effect="non-scaling-stroke" cx="15" cy="9" r="7" /> <circle vector-effect="non-scaling-stroke" cx="9" cy="15" r="7" /></symbol>
    <symbol id="i-transition-mark" viewBox="0 0 24 24" data-src="remix:contract-left-right-fill"><path fill="currentColor" stroke="none" d="M5 18 11 12 5 6V18ZM19 6 13 12 19 18V6Z"/></symbol>
    <symbol id="i-magnet" viewBox="0 0 24 24" data-src="lucide:magnet"><path vector-effect="non-scaling-stroke" d="m12 15 4 4" /> <path vector-effect="non-scaling-stroke" d="M2.352 10.648a1.205 1.205 0 0 0 0 1.704l2.296 2.296a1.205 1.205 0 0 0 1.704 0l6.029-6.029a1 1 0 1 1 3 3l-6.029 6.029a1.205 1.205 0 0 0 0 1.704l2.296 2.296a1.205 1.205 0 0 0 1.704 0l6.365-6.367A1 1 0 0 0 8.716 4.282z" /> <path vector-effect="non-scaling-stroke" d="m5 8 4 4" /></symbol>
    <symbol id="i-save" viewBox="0 0 24 24" data-src="lucide:save"><path vector-effect="non-scaling-stroke" d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" /> <path vector-effect="non-scaling-stroke" d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7" /> <path vector-effect="non-scaling-stroke" d="M7 3v4a1 1 0 0 0 1 1h7" /></symbol>
    <symbol id="i-list" viewBox="0 0 24 24" data-src="lucide:list"><path vector-effect="non-scaling-stroke" d="M3 5h.01" /> <path vector-effect="non-scaling-stroke" d="M3 12h.01" /> <path vector-effect="non-scaling-stroke" d="M3 19h.01" /> <path vector-effect="non-scaling-stroke" d="M8 5h13" /> <path vector-effect="non-scaling-stroke" d="M8 12h13" /> <path vector-effect="non-scaling-stroke" d="M8 19h13" /></symbol>
    <symbol id="i-smart-cut" viewBox="0 0 24 24" data-src="lucide:scissors-line-dashed"><path vector-effect="non-scaling-stroke" d="M5.42 9.42 8 12" /> <circle vector-effect="non-scaling-stroke" cx="4" cy="8" r="2" /> <path vector-effect="non-scaling-stroke" d="m14 6-8.58 8.58" /> <circle vector-effect="non-scaling-stroke" cx="4" cy="16" r="2" /> <path vector-effect="non-scaling-stroke" d="M10.8 14.8 14 18" /> <path vector-effect="non-scaling-stroke" d="M16 12h-2" /> <path vector-effect="non-scaling-stroke" d="M22 12h-2" /></symbol>
    <symbol id="i-duplicate" viewBox="0 0 24 24" data-src="lucide:copy-plus"><line vector-effect="non-scaling-stroke" x1="15" x2="15" y1="12" y2="18" /> <line vector-effect="non-scaling-stroke" x1="12" x2="18" y1="15" y2="15" /> <rect vector-effect="non-scaling-stroke" width="14" height="14" x="8" y="8" rx="2" ry="2" /> <path vector-effect="non-scaling-stroke" d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></symbol>
    <symbol id="i-mic" viewBox="0 0 24 24" data-src="lucide:mic"><path vector-effect="non-scaling-stroke" d="M12 19v3" /> <path vector-effect="non-scaling-stroke" d="M19 10v2a7 7 0 0 1-14 0v-2" /> <rect vector-effect="non-scaling-stroke" x="9" y="2" width="6" height="13" rx="3" /></symbol>
    <symbol id="i-file-code" viewBox="0 0 24 24" data-src="lucide:file-code"><path vector-effect="non-scaling-stroke" d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /> <path vector-effect="non-scaling-stroke" d="M14 2v5a1 1 0 0 0 1 1h5" /> <path vector-effect="non-scaling-stroke" d="M10 12.5 8 15l2 2.5" /> <path vector-effect="non-scaling-stroke" d="m14 12.5 2 2.5-2 2.5" /></symbol>
    <symbol id="i-globe" viewBox="0 0 24 24" data-src="lucide:globe"><circle vector-effect="non-scaling-stroke" cx="12" cy="12" r="10" /> <path vector-effect="non-scaling-stroke" d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /> <path vector-effect="non-scaling-stroke" d="M2 12h20" /></symbol>
    <symbol id="i-shield-check" viewBox="0 0 24 24" data-src="lucide:shield-check"><path vector-effect="non-scaling-stroke" d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /> <path vector-effect="non-scaling-stroke" d="m9 12 2 2 4-4" /></symbol>
    <symbol id="i-unlock" viewBox="0 0 24 24" data-src="lucide:lock-open"><rect vector-effect="non-scaling-stroke" width="18" height="11" x="3" y="11" rx="2" ry="2" /> <path vector-effect="non-scaling-stroke" d="M7 11V7a5 5 0 0 1 9.9-1" /></symbol>
    <symbol id="i-eye-off" viewBox="0 0 24 24" data-src="lucide:eye-off"><path vector-effect="non-scaling-stroke" d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" /> <path vector-effect="non-scaling-stroke" d="M14.084 14.158a3 3 0 0 1-4.242-4.242" /> <path vector-effect="non-scaling-stroke" d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" /> <path vector-effect="non-scaling-stroke" d="m2 2 20 20" /></symbol>
    <symbol id="i-minus" viewBox="0 0 24 24" data-src="lucide:minus"><path vector-effect="non-scaling-stroke" d="M5 12h14" /></symbol>
    <symbol id="i-fit-width" viewBox="0 0 24 24" data-src="lucide:move-horizontal"><path vector-effect="non-scaling-stroke" d="m18 8 4 4-4 4" /> <path vector-effect="non-scaling-stroke" d="M2 12h20" /> <path vector-effect="non-scaling-stroke" d="m6 8-4 4 4 4" /></symbol>
    <symbol id="i-type" viewBox="0 0 24 24" data-src="lucide:type"><path vector-effect="non-scaling-stroke" d="M12 4v16" /> <path vector-effect="non-scaling-stroke" d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2" /> <path vector-effect="non-scaling-stroke" d="M9 20h6" /></symbol>
    <symbol id="i-fullscreen-exit" viewBox="0 0 24 24" data-src="lucide:minimize"><path vector-effect="non-scaling-stroke" d="M8 3v3a2 2 0 0 1-2 2H3" /> <path vector-effect="non-scaling-stroke" d="M21 8h-3a2 2 0 0 1-2-2V3" /> <path vector-effect="non-scaling-stroke" d="M3 16h3a2 2 0 0 1 2 2v3" /> <path vector-effect="non-scaling-stroke" d="M16 21v-3a2 2 0 0 1 2-2h3" /></symbol>
    <symbol id="i-combine" viewBox="0 0 24 24" data-src="lucide:combine"><path vector-effect="non-scaling-stroke" d="M14 3a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1" /> <path vector-effect="non-scaling-stroke" d="M19 3a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1" /> <path vector-effect="non-scaling-stroke" d="m7 15 3 3" /> <path vector-effect="non-scaling-stroke" d="m7 21 3-3H5a2 2 0 0 1-2-2v-2" /> <rect vector-effect="non-scaling-stroke" x="14" y="14" width="7" height="7" rx="1" /> <rect vector-effect="non-scaling-stroke" x="3" y="3" width="7" height="7" rx="1" /></symbol>
    <symbol id="i-zoom-in" viewBox="0 0 24 24" data-src="lucide:zoom-in"><circle vector-effect="non-scaling-stroke" cx="11" cy="11" r="8" /> <line vector-effect="non-scaling-stroke" x1="21" x2="16.65" y1="21" y2="16.65" /> <line vector-effect="non-scaling-stroke" x1="11" x2="11" y1="8" y2="14" /> <line vector-effect="non-scaling-stroke" x1="8" x2="14" y1="11" y2="11" /></symbol>
    <symbol id="i-zoom-out" viewBox="0 0 24 24" data-src="lucide:zoom-out"><circle vector-effect="non-scaling-stroke" cx="11" cy="11" r="8" /> <line vector-effect="non-scaling-stroke" x1="21" x2="16.65" y1="21" y2="16.65" /> <line vector-effect="non-scaling-stroke" x1="8" x2="14" y1="11" y2="11" /></symbol>
    <symbol id="i-fit-h" viewBox="0 0 24 24" data-src="lucide:unfold-horizontal"><path vector-effect="non-scaling-stroke" d="M16 12h6" /> <path vector-effect="non-scaling-stroke" d="M8 12H2" /> <path vector-effect="non-scaling-stroke" d="M12 2v2" /> <path vector-effect="non-scaling-stroke" d="M12 8v2" /> <path vector-effect="non-scaling-stroke" d="M12 14v2" /> <path vector-effect="non-scaling-stroke" d="M12 20v2" /> <path vector-effect="non-scaling-stroke" d="m19 15 3-3-3-3" /> <path vector-effect="non-scaling-stroke" d="m5 9-3 3 3 3" /></symbol>
    <symbol id="i-panel-bottom-close" viewBox="0 0 24 24" data-src="lucide:panel-bottom-close"><rect vector-effect="non-scaling-stroke" width="18" height="18" x="3" y="3" rx="2" /> <path vector-effect="non-scaling-stroke" d="M3 15h18" /> <path vector-effect="non-scaling-stroke" d="m15 8-3 3-3-3" /></symbol>
    <symbol id="i-panel-bottom-open" viewBox="0 0 24 24" data-src="lucide:panel-bottom-open"><rect vector-effect="non-scaling-stroke" width="18" height="18" x="3" y="3" rx="2" /> <path vector-effect="non-scaling-stroke" d="M3 15h18" /> <path vector-effect="non-scaling-stroke" d="m9 10 3-3 3 3" /></symbol>
    <symbol id="i-panel-left" viewBox="0 0 24 24" data-src="lucide:panel-left"><rect vector-effect="non-scaling-stroke" width="18" height="18" x="3" y="3" rx="2" /> <path vector-effect="non-scaling-stroke" d="M9 3v18" /></symbol>
    <symbol id="i-pin" viewBox="0 0 24 24" data-src="lucide:pin"><path vector-effect="non-scaling-stroke" d="M12 17v5" /> <path vector-effect="non-scaling-stroke" d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" /></symbol>
    <symbol id="i-pin-off" viewBox="0 0 24 24" data-src="lucide:pin-off"><path vector-effect="non-scaling-stroke" d="M12 17v5" /> <path vector-effect="non-scaling-stroke" d="M15 9.34V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H7.89" /> <path vector-effect="non-scaling-stroke" d="m2 2 20 20" /> <path vector-effect="non-scaling-stroke" d="M9 9v1.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h11" /></symbol>
    <symbol id="i-clapperboard-fill" viewBox="0 0 24 24" data-src="remix:clapperboard-fill"><path fill="currentColor" stroke="none" d="M17.9981 7L20.3075 3H21.0082C21.556 3 22 3.44495 22 3.9934V20.0066C22 20.5552 21.5447 21 21.0082 21H2.9918C2.44405 21 2 20.5551 2 20.0066V3.9934C2 3.44476 2.45531 3 2.9918 3H5.99807L3.68867 7H5.99807L8.30747 3H11.9981L9.68867 7H11.9981L14.3075 3H17.9981L15.6887 7H17.9981Z"/></symbol>
    <symbol id="i-vidicon-fill" viewBox="0 0 24 24" data-src="remix:vidicon-fill"><path fill="currentColor" stroke="none" d="M17 9.2L22.2133 5.55071C22.4395 5.39235 22.7513 5.44737 22.9096 5.6736C22.9684 5.75764 23 5.85774 23 5.96033V18.0397C23 18.3158 22.7761 18.5397 22.5 18.5397C22.3974 18.5397 22.2973 18.5081 22.2133 18.4493L17 14.8V19C17 19.5523 16.5523 20 16 20H2C1.44772 20 1 19.5523 1 19V5C1 4.44772 1.44772 4 2 4H16C16.5523 4 17 4.44772 17 5V9.2ZM5 8V10H7V8H5Z"/></symbol>
    <symbol id="i-user-voice-fill" viewBox="0 0 24 24" data-src="remix:user-voice-fill"><path fill="currentColor" stroke="none" d="M1 22C1 17.5817 4.58172 14 9 14C13.4183 14 17 17.5817 17 22H1ZM9 13C5.685 13 3 10.315 3 7.00002C3 3.68502 5.685 1.00002 9 1.00002C12.315 1.00002 15 3.68502 15 7.00002C15 10.315 12.315 13 9 13ZM18.2463 3.18451C18.732 4.36026 19 5.64884 19 7.00002C19 8.35119 18.732 9.63977 18.2463 10.8155L16.5694 9.59595C16.8485 8.78194 17 7.90867 17 7.00002C17 6.09136 16.8485 5.21809 16.5694 4.40408L18.2463 3.18451ZM21.5476 0.783569C22.4773 2.65651 23 4.76723 23 7.00002C23 9.23281 22.4773 11.3435 21.5476 13.2165L19.9027 12.0201C20.6071 10.4928 21 8.79231 21 7.00002C21 5.20772 20.6071 3.5072 19.9027 1.9799L21.5476 0.783569Z"/></symbol>
    <symbol id="i-magic-fill" viewBox="0 0 24 24" data-src="remix:magic-fill"><path fill="currentColor" stroke="none" d="M15.2238 15.5079L13.0111 20.1581C12.8687 20.4573 12.5107 20.5844 12.2115 20.442C12.1448 20.4103 12.0845 20.3665 12.0337 20.3129L8.49229 16.5741C8.39749 16.474 8.27113 16.4096 8.13445 16.3918L3.02816 15.7243C2.69958 15.6814 2.46804 15.3802 2.51099 15.0516C2.52056 14.9784 2.54359 14.9075 2.5789 14.8426L5.04031 10.3192C5.1062 10.1981 5.12839 10.058 5.10314 9.92253L4.16 4.85991C4.09931 4.53414 4.3142 4.22086 4.63997 4.16017C4.7126 4.14664 4.78711 4.14664 4.85974 4.16017L9.92237 5.10331C10.0579 5.12855 10.198 5.10637 10.319 5.04048L14.8424 2.57907C15.1335 2.42068 15.4979 2.52825 15.6562 2.81931C15.6916 2.88421 15.7146 2.95507 15.7241 3.02833L16.3916 8.13462C16.4095 8.2713 16.4739 8.39766 16.5739 8.49245L20.3127 12.0338C20.5533 12.2617 20.5636 12.6415 20.3357 12.8821C20.2849 12.9357 20.2246 12.9795 20.1579 13.0112L15.5078 15.224C15.3833 15.2832 15.283 15.3835 15.2238 15.5079ZM16.0206 17.435L17.4348 16.0208L21.6775 20.2634L20.2633 21.6776L16.0206 17.435Z"/></symbol>
    <symbol id="i-box-3-fill" viewBox="0 0 24 24" data-src="remix:box-3-fill"><path fill="currentColor" stroke="none" d="M20.5021 5.92225 12 1 3.49793 5.92225 12 10.8445 20.5021 5.92225ZM2.5 7.6555V17.5L11 22.4211V12.5765L2.5 7.6555ZM13 22.4211 21.5 17.5V7.6555L13 12.5765V22.4211Z"/></symbol>
    <symbol id="i-lightbulb-flash-fill" viewBox="0 0 24 24" data-src="remix:lightbulb-flash-fill"><path fill="currentColor" stroke="none" d="M7.94101 18C7.64391 16.7274 6.30412 15.6857 5.75395 14.9992C4.65645 13.6297 4 11.8915 4 10C4 5.58172 7.58172 2 12 2C16.4183 2 20 5.58172 20 10C20 11.8925 19.3428 13.6315 18.2443 15.0014C17.6944 15.687 16.3558 16.7276 16.059 18H7.94101ZM16 20V21C16 22.1046 15.1046 23 14 23H10C8.89543 23 8 22.1046 8 21V20H16ZM13 10.0048V6L8.5 12.0048H11V16.0048L15.5 10.0048H13Z"/></symbol>
    <symbol id="i-quill-pen-fill" viewBox="0 0 24 24" data-src="remix:quill-pen-fill"><path fill="currentColor" stroke="none" d="M21 1.99669C6 1.99669 4 15.9967 3 21.9967C3.66667 21.9967 4.33275 21.9967 4.99824 21.9967C5.66421 18.6636 7.33146 16.8303 10 16.4967C14 15.9967 17 12.4967 18 9.49669L16.5 8.49669C16.8333 8.16336 17.1667 7.83002 17.5 7.49669C18.5 6.49669 19.5042 4.99669 21 1.99669Z"/></symbol>
    <symbol id="i-user-star-fill" viewBox="0 0 24 24" data-src="remix:user-star-fill"><path fill="currentColor" stroke="none" d="M12 14V22H4C4 17.5817 7.58172 14 12 14ZM18 21.5L15.0611 23.0451L15.6224 19.7725L13.2447 17.4549L16.5305 16.9775L18 14L19.4695 16.9775L22.7553 17.4549L20.3776 19.7725L20.9389 23.0451L18 21.5ZM12 13C8.685 13 6 10.315 6 7C6 3.685 8.685 1 12 1C15.315 1 18 3.685 18 7C18 10.315 15.315 13 12 13Z"/></symbol>
    <symbol id="i-sliders" viewBox="0 0 24 24" data-src="lucide:sliders-horizontal"><path vector-effect="non-scaling-stroke" d="M10 5H3" /> <path vector-effect="non-scaling-stroke" d="M12 19H3" /> <path vector-effect="non-scaling-stroke" d="M14 3v4" /> <path vector-effect="non-scaling-stroke" d="M16 17v4" /> <path vector-effect="non-scaling-stroke" d="M21 12h-9" /> <path vector-effect="non-scaling-stroke" d="M21 19h-5" /> <path vector-effect="non-scaling-stroke" d="M21 5h-7" /> <path vector-effect="non-scaling-stroke" d="M8 10v4" /> <path vector-effect="non-scaling-stroke" d="M8 12H3" /></symbol>
    <symbol id="i-quote" viewBox="0 0 24 24" data-src="lucide:quote"><path vector-effect="non-scaling-stroke" d="M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z" /> <path vector-effect="non-scaling-stroke" d="M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z" /></symbol>
    <symbol id="i-text-quote" viewBox="0 0 24 24" data-src="lucide:text-quote"><path vector-effect="non-scaling-stroke" d="M17 5H3" /> <path vector-effect="non-scaling-stroke" d="M21 12H8" /> <path vector-effect="non-scaling-stroke" d="M21 19H8" /> <path vector-effect="non-scaling-stroke" d="M3 12v7" /></symbol>
    <symbol id="i-rotate-cw" viewBox="0 0 24 24" data-src="lucide:rotate-cw"><path vector-effect="non-scaling-stroke" d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" /> <path vector-effect="non-scaling-stroke" d="M21 3v5h-5" /></symbol>
    <symbol id="i-brain" viewBox="0 0 24 24" data-src="lucide:brain-circuit"><path vector-effect="non-scaling-stroke" d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" /> <path vector-effect="non-scaling-stroke" d="M9 13a4.5 4.5 0 0 0 3-4" /> <path vector-effect="non-scaling-stroke" d="M6.003 5.125A3 3 0 0 0 6.401 6.5" /> <path vector-effect="non-scaling-stroke" d="M3.477 10.896a4 4 0 0 1 .585-.396" /> <path vector-effect="non-scaling-stroke" d="M6 18a4 4 0 0 1-1.967-.516" /> <path vector-effect="non-scaling-stroke" d="M12 13h4" /> <path vector-effect="non-scaling-stroke" d="M12 18h6a2 2 0 0 1 2 2v1" /> <path vector-effect="non-scaling-stroke" d="M12 8h8" /> <path vector-effect="non-scaling-stroke" d="M16 8V5a2 2 0 0 1 2-2" /> <circle vector-effect="non-scaling-stroke" cx="16" cy="13" r=".5" /> <circle vector-effect="non-scaling-stroke" cx="18" cy="3" r=".5" /> <circle vector-effect="non-scaling-stroke" cx="20" cy="21" r=".5" /> <circle vector-effect="non-scaling-stroke" cx="20" cy="8" r=".5" /></symbol>
    <symbol id="i-thumbs-down" viewBox="0 0 24 24" data-src="lucide:thumbs-down"><path vector-effect="non-scaling-stroke" d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" /> <path vector-effect="non-scaling-stroke" d="M17 14V2" /></symbol>
    <symbol id="i-thumbs-down-fill" viewBox="0 0 24 24" data-src="remix:thumb-down-fill"><path fill="currentColor" stroke="none" d="M22 15H19V3H22C22.5523 3 23 3.44772 23 4V14C23 14.5523 22.5523 15 22 15ZM16.7071 16.2929L10.3066 22.6934C10.1307 22.8693 9.85214 22.8891 9.65308 22.7398L8.8005 22.1004C8.3158 21.7369 8.09739 21.1174 8.24686 20.5303L9.40017 16H3C1.89543 16 1 15.1046 1 14V11.8957C1 11.6344 1.05118 11.3757 1.15064 11.1342L4.24501 3.61925C4.3993 3.24455 4.76447 3 5.16969 3H16C16.5523 3 17 3.44772 17 4V15.5858C17 15.851 16.8946 16.1054 16.7071 16.2929Z"/></symbol>
    <symbol id="i-list-indent" viewBox="0 0 24 24" data-src="lucide:list-indent-decrease"><path vector-effect="non-scaling-stroke" d="M21 5H11" /> <path vector-effect="non-scaling-stroke" d="M21 12H11" /> <path vector-effect="non-scaling-stroke" d="M21 19H11" /> <path vector-effect="non-scaling-stroke" d="m7 8-4 4 4 4" /></symbol>
    <symbol id="i-insert-doc" viewBox="0 0 24 24" data-src="lucide:file-input"><path vector-effect="non-scaling-stroke" d="M4 11V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1" /> <path vector-effect="non-scaling-stroke" d="M14 2v5a1 1 0 0 0 1 1h5" /> <path vector-effect="non-scaling-stroke" d="M2 15h10" /> <path vector-effect="non-scaling-stroke" d="m9 18 3-3-3-3" /></symbol>
    <symbol id="i-file-search" viewBox="0 0 24 24" data-src="lucide:file-search"><path vector-effect="non-scaling-stroke" d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /> <path vector-effect="non-scaling-stroke" d="M14 2v5a1 1 0 0 0 1 1h5" /> <circle vector-effect="non-scaling-stroke" cx="11.5" cy="14.5" r="2.5" /> <path vector-effect="non-scaling-stroke" d="M13.3 16.3 15 18" /></symbol>
    <symbol id="i-file-pen" viewBox="0 0 24 24" data-src="lucide:file-pen-line"><path vector-effect="non-scaling-stroke" d="M14.364 13.634a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506l4.013-4.009a1 1 0 0 0-3.004-3.004z" /> <path vector-effect="non-scaling-stroke" d="M14.487 7.858A1 1 0 0 1 14 7V2" /> <path vector-effect="non-scaling-stroke" d="M20 19.645V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l2.516 2.516" /> <path vector-effect="non-scaling-stroke" d="M8 18h1" /></symbol>
    <symbol id="i-user-pen" viewBox="0 0 24 24" data-src="lucide:user-pen"><path vector-effect="non-scaling-stroke" d="M11.5 15H7a4 4 0 0 0-4 4v2" /> <path vector-effect="non-scaling-stroke" d="M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" /> <circle vector-effect="non-scaling-stroke" cx="10" cy="7" r="4" /></symbol>
    <symbol id="i-list-tree" viewBox="0 0 24 24" data-src="lucide:list-tree"><path vector-effect="non-scaling-stroke" d="M8 5h13" /> <path vector-effect="non-scaling-stroke" d="M13 12h8" /> <path vector-effect="non-scaling-stroke" d="M13 19h8" /> <path vector-effect="non-scaling-stroke" d="M3 10a2 2 0 0 0 2 2h3" /> <path vector-effect="non-scaling-stroke" d="M3 5v12a2 2 0 0 0 2 2h3" /></symbol>
    <symbol id="i-chat-open" viewBox="0 0 24 24" data-src="lucide:panel-right-open"><rect vector-effect="non-scaling-stroke" width="18" height="18" x="3" y="3" rx="2" /> <path vector-effect="non-scaling-stroke" d="M15 3v18" /> <path vector-effect="non-scaling-stroke" d="m10 15-3-3 3-3" /></symbol>
    <symbol id="i-share-nodes" viewBox="0 0 24 24" data-src="lucide:share-2"><circle vector-effect="non-scaling-stroke" cx="18" cy="5" r="3" /> <circle vector-effect="non-scaling-stroke" cx="6" cy="12" r="3" /> <circle vector-effect="non-scaling-stroke" cx="18" cy="19" r="3" /> <line vector-effect="non-scaling-stroke" x1="8.59" x2="15.42" y1="13.51" y2="17.49" /> <line vector-effect="non-scaling-stroke" x1="15.41" x2="8.59" y1="6.51" y2="10.49" /></symbol>
    <symbol id="i-reply" viewBox="0 0 24 24" data-src="lucide:reply"><path vector-effect="non-scaling-stroke" d="M20 18v-2a4 4 0 0 0-4-4H4" /> <path vector-effect="non-scaling-stroke" d="m9 17-5-5 5-5" /></symbol>
    <symbol id="i-replace" viewBox="0 0 24 24" data-src="lucide:replace"><path vector-effect="non-scaling-stroke" d="M14 4a1 1 0 0 1 1-1" /> <path vector-effect="non-scaling-stroke" d="M15 10a1 1 0 0 1-1-1" /> <path vector-effect="non-scaling-stroke" d="M21 4a1 1 0 0 0-1-1" /> <path vector-effect="non-scaling-stroke" d="M21 9a1 1 0 0 1-1 1" /> <path vector-effect="non-scaling-stroke" d="m3 7 3 3 3-3" /> <path vector-effect="non-scaling-stroke" d="M6 10V5a2 2 0 0 1 2-2h2" /> <rect vector-effect="non-scaling-stroke" x="3" y="14" width="7" height="7" rx="1" /></symbol>
    <symbol id="i-circle-check" viewBox="0 0 24 24" data-src="lucide:circle-check"><circle vector-effect="non-scaling-stroke" cx="12" cy="12" r="10" /> <path vector-effect="non-scaling-stroke" d="m16 9-5.5 5.5L8 12" /></symbol>
    <symbol id="i-user-plus" viewBox="0 0 24 24" data-src="lucide:user-plus"><path vector-effect="non-scaling-stroke" d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /> <circle vector-effect="non-scaling-stroke" cx="9" cy="7" r="4" /> <line vector-effect="non-scaling-stroke" x1="19" x2="19" y1="8" y2="14" /> <line vector-effect="non-scaling-stroke" x1="22" x2="16" y1="11" y2="11" /></symbol>
    <symbol id="i-revise" viewBox="0 0 24 24" data-src="lucide:file-pen-line"><path vector-effect="non-scaling-stroke" d="M14.364 13.634a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506l4.013-4.009a1 1 0 0 0-3.004-3.004z" /> <path vector-effect="non-scaling-stroke" d="M14.487 7.858A1 1 0 0 1 14 7V2" /> <path vector-effect="non-scaling-stroke" d="M20 19.645V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l2.516 2.516" /> <path vector-effect="non-scaling-stroke" d="M8 18h1" /></symbol>
    <symbol id="i-note-add" viewBox="0 0 24 24" data-src="lucide:message-square-plus"><path vector-effect="non-scaling-stroke" d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" /> <path vector-effect="non-scaling-stroke" d="M12 8v6" /> <path vector-effect="non-scaling-stroke" d="M9 11h6" /></symbol>
    <symbol id="i-sparkles-line" viewBox="0 0 24 24" data-src="lucide:sparkles"><path vector-effect="non-scaling-stroke" d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" /> <path vector-effect="non-scaling-stroke" d="M20 2v4" /> <path vector-effect="non-scaling-stroke" d="M22 4h-4" /> <circle vector-effect="non-scaling-stroke" cx="4" cy="20" r="2" /></symbol>
    <symbol id="i-diamond" viewBox="0 0 24 24" data-src="lucide:diamond"><path vector-effect="non-scaling-stroke" d="M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41l-7.59-7.59a2.41 2.41 0 0 0-3.41 0Z" /></symbol>
    <symbol id="i-file" viewBox="0 0 24 24" data-src="lucide:file"><path vector-effect="non-scaling-stroke" d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /> <path vector-effect="non-scaling-stroke" d="M14 2v5a1 1 0 0 0 1 1h5" /></symbol>
    <symbol id="i-file-plus" viewBox="0 0 24 24" data-src="lucide:file-plus"><path vector-effect="non-scaling-stroke" d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /> <path vector-effect="non-scaling-stroke" d="M14 2v5a1 1 0 0 0 1 1h5" /> <path vector-effect="non-scaling-stroke" d="M9 15h6" /> <path vector-effect="non-scaling-stroke" d="M12 18v-6" /></symbol>
    <symbol id="i-folder-open" viewBox="0 0 24 24" data-src="lucide:folder-open"><path vector-effect="non-scaling-stroke" d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2" /></symbol>
    <symbol id="i-sparkle" viewBox="0 0 24 24" data-src="lucide:sparkle"><path vector-effect="non-scaling-stroke" d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" /></symbol>
    <symbol id="i-clipboard-list" viewBox="0 0 24 24" data-src="lucide:clipboard-list"><rect vector-effect="non-scaling-stroke" width="8" height="4" x="8" y="2" rx="1" ry="1" /> <path vector-effect="non-scaling-stroke" d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /> <path vector-effect="non-scaling-stroke" d="M12 11h4" /> <path vector-effect="non-scaling-stroke" d="M12 16h4" /> <path vector-effect="non-scaling-stroke" d="M8 11h.01" /> <path vector-effect="non-scaling-stroke" d="M8 16h.01" /></symbol>
    <symbol id="i-feather" viewBox="0 0 24 24" data-src="lucide:feather"><path vector-effect="non-scaling-stroke" d="M14.086 18.412A2 2 0 0112.67 19H5v-7.672a2 2 0 01.586-1.414L11.75 3.75a6 6 0 118.49 8.49z" /> <path vector-effect="non-scaling-stroke" d="M16 8 2 22" /> <path vector-effect="non-scaling-stroke" d="M17.488 15H9" /></symbol>
    <symbol id="i-file-user" viewBox="0 0 24 24" data-src="lucide:file-user"><path vector-effect="non-scaling-stroke" d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /> <path vector-effect="non-scaling-stroke" d="M14 2v5a1 1 0 0 0 1 1h5" /> <path vector-effect="non-scaling-stroke" d="M16 22a4 4 0 0 0-8 0" /> <circle vector-effect="non-scaling-stroke" cx="12" cy="15" r="3" /></symbol>
    <symbol id="i-network" viewBox="0 0 24 24" data-src="lucide:network"><rect vector-effect="non-scaling-stroke" x="16" y="16" width="6" height="6" rx="1" /> <rect vector-effect="non-scaling-stroke" x="2" y="16" width="6" height="6" rx="1" /> <rect vector-effect="non-scaling-stroke" x="9" y="2" width="6" height="6" rx="1" /> <path vector-effect="non-scaling-stroke" d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3" /> <path vector-effect="non-scaling-stroke" d="M12 12V8" /></symbol>
    <symbol id="i-list-plus" viewBox="0 0 24 24" data-src="lucide:list-plus"><path vector-effect="non-scaling-stroke" d="M16 5H3" /> <path vector-effect="non-scaling-stroke" d="M11 12H3" /> <path vector-effect="non-scaling-stroke" d="M16 19H3" /> <path vector-effect="non-scaling-stroke" d="M18 9v6" /> <path vector-effect="non-scaling-stroke" d="M21 12h-6" /></symbol>
    <symbol id="i-pen-line" viewBox="0 0 24 24" data-src="lucide:pen-line"><path vector-effect="non-scaling-stroke" d="M13 21h8" /> <path vector-effect="non-scaling-stroke" d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /></symbol>
    <symbol id="i-badge-plus" viewBox="0 0 24 24" data-src="lucide:badge-plus"><path vector-effect="non-scaling-stroke" d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" /> <line vector-effect="non-scaling-stroke" x1="12" x2="12" y1="8" y2="16" /> <line vector-effect="non-scaling-stroke" x1="8" x2="16" y1="12" y2="12" /></symbol>
    <symbol id="i-lightbulb" viewBox="0 0 24 24" data-src="lucide:lightbulb"><path vector-effect="non-scaling-stroke" d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" /> <path vector-effect="non-scaling-stroke" d="M9 18h6" /> <path vector-effect="non-scaling-stroke" d="M10 22h4" /></symbol>
    <symbol id="i-notebook-pen" viewBox="0 0 24 24" data-src="lucide:notebook-pen"><path vector-effect="non-scaling-stroke" d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4" /> <path vector-effect="non-scaling-stroke" d="M2 6h4" /> <path vector-effect="non-scaling-stroke" d="M2 10h4" /> <path vector-effect="non-scaling-stroke" d="M2 14h4" /> <path vector-effect="non-scaling-stroke" d="M2 18h4" /> <path vector-effect="non-scaling-stroke" d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" /></symbol>
    <symbol id="i-quick-ask" viewBox="0 0 24 24" data-src="lucide:bookmark"><path vector-effect="non-scaling-stroke" d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z" /></symbol>
    <symbol id="i-grid-plus" viewBox="0 0 24 24" data-src="lucide:grid-2x2-plus"><path vector-effect="non-scaling-stroke" d="M12 3v17a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1H3" /> <path vector-effect="non-scaling-stroke" d="M16 19h6" /> <path vector-effect="non-scaling-stroke" d="M19 22v-6" /></symbol>
    <symbol id="i-eraser" viewBox="0 0 24 24" data-src="lucide:eraser"><path vector-effect="non-scaling-stroke" d="M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21" /> <path vector-effect="non-scaling-stroke" d="m5.082 11.09 8.828 8.828" /></symbol>
    <symbol id="i-shape-square" viewBox="0 0 24 24" data-src="lucide:square"><rect vector-effect="non-scaling-stroke" width="18" height="18" x="3" y="3" rx="2" /></symbol>
    <symbol id="i-sun" viewBox="0 0 24 24" data-src="lucide:sun"><circle vector-effect="non-scaling-stroke" cx="12" cy="12" r="4" /> <path vector-effect="non-scaling-stroke" d="M12 2v2" /> <path vector-effect="non-scaling-stroke" d="M12 20v2" /> <path vector-effect="non-scaling-stroke" d="m4.93 4.93 1.41 1.41" /> <path vector-effect="non-scaling-stroke" d="m17.66 17.66 1.41 1.41" /> <path vector-effect="non-scaling-stroke" d="M2 12h2" /> <path vector-effect="non-scaling-stroke" d="M20 12h2" /> <path vector-effect="non-scaling-stroke" d="m6.34 17.66-1.41 1.41" /> <path vector-effect="non-scaling-stroke" d="m19.07 4.93-1.41 1.41" /></symbol>
    <symbol id="i-crop" viewBox="0 0 24 24" data-src="lucide:crop"><path vector-effect="non-scaling-stroke" d="M6 2v14a2 2 0 0 0 2 2h14" /> <path vector-effect="non-scaling-stroke" d="M18 22V8a2 2 0 0 0-2-2H2" /></symbol>
    <symbol id="i-flip-h" viewBox="0 0 24 24" data-src="lucide:flip-horizontal-2"><path vector-effect="non-scaling-stroke" d="M10 12H8" /> <path vector-effect="non-scaling-stroke" d="M16 12h-2" /> <path vector-effect="non-scaling-stroke" d="M22 12h-2" /> <path vector-effect="non-scaling-stroke" d="M4 12H2" /> <path vector-effect="non-scaling-stroke" d="M7.298 20.288A1 1 0 008 22h8a1 1 0 00.703-1.712l-3.991-3.99a1 1 0 00-1.424-.001z" /> <path vector-effect="non-scaling-stroke" d="M7.298 3.712A1 1 0 018 2h8a1 1 0 01.703 1.712l-3.991 3.99a1 1 0 01-1.424.001z" /></symbol>
    <symbol id="i-flip-v" viewBox="0 0 24 24" data-src="lucide:flip-vertical-2"><path vector-effect="non-scaling-stroke" d="M12 14v2" /> <path vector-effect="non-scaling-stroke" d="M12 20v2" /> <path vector-effect="non-scaling-stroke" d="M12 2v2" /> <path vector-effect="non-scaling-stroke" d="M12 8v2" /> <path vector-effect="non-scaling-stroke" d="M20.288 16.703A1 1 0 0022 16V8a1 1 0 00-1.712-.703l-3.99 3.991a1 1 0 00-.001 1.424z" /> <path vector-effect="non-scaling-stroke" d="M3.712 16.703A1 1 0 012 16V8a1 1 0 011.712-.703l3.99 3.991a1 1 0 01.001 1.424z" /></symbol>
    <symbol id="i-marker-num" viewBox="0 0 24 24" data-src="lucide:circle-dot"><circle vector-effect="non-scaling-stroke" cx="12" cy="12" r="1" /> <circle vector-effect="non-scaling-stroke" cx="12" cy="12" r="10" /></symbol>
    <symbol id="i-orbit" viewBox="0 0 24 24" data-src="lucide:orbit"><path vector-effect="non-scaling-stroke" d="M20.341 6.484A10 10 0 0 1 10.266 21.85" /> <path vector-effect="non-scaling-stroke" d="M3.659 17.516A10 10 0 0 1 13.74 2.152" /> <circle vector-effect="non-scaling-stroke" cx="12" cy="12" r="3" /> <circle vector-effect="non-scaling-stroke" cx="19" cy="5" r="2" /> <circle vector-effect="non-scaling-stroke" cx="5" cy="19" r="2" /></symbol>
    <symbol id="i-chat-quote" viewBox="0 0 24 24" data-src="remix:chat-quote-line"><path fill="currentColor" stroke="none" d="M21 3C21.5523 3 22 3.44772 22 4V18C22 18.5523 21.5523 19 21 19H6.455L2 22.5V4C2 3.44772 2.44772 3 3 3H21ZM20 5H4V18.385L5.76333 17H20V5ZM10.5153 7.4116L10.9616 8.1004C9.29402 9.0027 9.32317 10.4519 9.32317 10.7645C9.47827 10.7431 9.64107 10.7403 9.80236 10.7553C10.7045 10.8389 11.4156 11.5795 11.4156 12.5C11.4156 13.4665 10.6321 14.25 9.66558 14.25C9.12905 14.25 8.61598 14.0048 8.29171 13.6605C7.77658 13.1137 7.5 12.5 7.5 11.5052C7.5 9.75543 8.72825 8.18684 10.5153 7.4116ZM15.5153 7.4116L15.9616 8.1004C14.294 9.0027 14.3232 10.4519 14.3232 10.7645C14.4783 10.7431 14.6411 10.7403 14.8024 10.7553C15.7045 10.8389 16.4156 11.5795 16.4156 12.5C16.4156 13.4665 15.6321 14.25 14.6656 14.25C14.1291 14.25 13.616 14.0048 13.2917 13.6605C12.7766 13.1137 12.5 12.5 12.5 11.5052C12.5 9.75543 13.7283 8.18684 15.5153 7.4116Z"/></symbol>
    <symbol id="i-sparkling-line" viewBox="0 0 24 24" data-src="remix:sparkling-line"><path fill="currentColor" stroke="none" d="M14 4.4375C15.3462 4.4375 16.4375 3.34619 16.4375 2H17.5625C17.5625 3.34619 18.6538 4.4375 20 4.4375V5.5625C18.6538 5.5625 17.5625 6.65381 17.5625 8H16.4375C16.4375 6.65381 15.3462 5.5625 14 5.5625V4.4375ZM1 11C4.31371 11 7 8.31371 7 5H9C9 8.31371 11.6863 11 15 11V13C11.6863 13 9 15.6863 9 19H7C7 15.6863 4.31371 13 1 13V11ZM4.87601 12C6.18717 12.7276 7.27243 13.8128 8 15.124 8.72757 13.8128 9.81283 12.7276 11.124 12 9.81283 11.2724 8.72757 10.1872 8 8.87601 7.27243 10.1872 6.18717 11.2724 4.87601 12ZM17.25 14C17.25 15.7949 15.7949 17.25 14 17.25V18.75C15.7949 18.75 17.25 20.2051 17.25 22H18.75C18.75 20.2051 20.2051 18.75 22 18.75V17.25C20.2051 17.25 18.75 15.7949 18.75 14H17.25Z"/></symbol>
    <symbol id="i-chat-new-line" viewBox="0 0 24 24" data-src="remix:chat-new-line"><path fill="currentColor" stroke="none" d="M14 3V5H4V18.3851L5.76282 17H20V10H22V18C22 18.5523 21.5523 19 21 19H6.45455L2 22.5V4C2 3.44772 2.44772 3 3 3H14ZM19 3V0H21V3H24V5H21V8H19V5H16V3H19Z"/></symbol>
  `;
  // </icons>

  const icon = (id, size) => `<svg class="i"${size ? ` width="${size}" height="${size}"` : ""}><use href="#${id}" /></svg>`;

  const ensureSprite = () => {
    if (document.getElementById("app-sprite")) return;
    const holder = document.createElement("div");
    holder.innerHTML = `<svg id="app-sprite" width="0" height="0" style="position:absolute" aria-hidden="true">${SPRITE}</svg>`;
    document.body.prepend(holder.firstElementChild);
  };

  class AppElement extends HTMLElement {
    connectedCallback() {
      if (this.dataset.ready) return;
      this.dataset.ready = "1";
      ensureSprite();
      this.render();
    }
  }

  // 顶栏的活动 / 联系入口与钱包：<ty-header> 和手机菜单 <ty-mobile-nav> 共用一份；group 是手机菜单里的分区
  // qr 对应 HEADER_QR：顶栏里领免费积分、加入官方群悬停出二维码浮层，商务合作点开弹窗；手机菜单里三项都在下方展开二维码
  // tail 排在钱包后面；compact 是顶栏变窄时收成只剩图标的先后，1 先收
  const HEADER_LINKS = [
    { label: "赛事", icon: "i-trophy", tone: "event", badge: "进行中", group: "福利", compact: 2 },
    { label: "领免费积分", icon: "i-gift", tone: "gift", qr: "points", group: "福利", compact: 2 },
    { label: "加入官方群", icon: "i-messages", qr: "group", group: "联系我们", compact: 1 },
    { label: "商务合作", icon: "i-handshake", qr: "biz", group: "联系我们", compact: 1 },
    { label: "使用手册", icon: "i-book-open", tail: true, group: "联系我们", compact: 1 },
  ];
  const HEADER_QR = {
    points: { src: "assets/header/领积分二维码.png", alt: "跳跃视界公众号二维码", text: "请使用此账号已绑定的微信扫码关注公众号，每日登录领取免费积分。", account: true },
    group: { src: "assets/header/官方群二维码.png", alt: "官方交流群二维码", text: "扫码领爆款教程、商单资源与平台限时福利，加入交流群，一起跳跃视界～！" },
    biz: { src: "assets/header/商务合作二维码.png", alt: "商务合作二维码", title: "商务合作", text: "扫码或打开链接提交表单后联系客服", link: "提交您的信息，加入官方商务群" },
  };
  const ACCOUNT = "188****3062";
  const WALLET = { points: "19000", vip: "升级会员", tag: "限时赠积分" };

  const qrCode = (key) => `<img class="hqr__code" src="${new URL(HEADER_QR[key].src, BASE).href}" alt="${HEADER_QR[key].alt}" draggable="false" />`;
  // 商务表单还没有地址，链接先不跳转
  const qrLink = (key) => `<a class="hqr__link" href="#" data-hqr-form>${HEADER_QR[key].link}${icon("i-arrow-right", 16)}</a>`;
  // 二维码卡片：顶栏浮层和手机菜单共用；领免费积分在已登录时多一行当前账号
  const qrCard = (key) => {
    const qr = HEADER_QR[key];
    return `${qr.account ? `<p class="hqr__account" data-hqr-account>当前账号：${ACCOUNT}</p>` : ""}${qrCode(key)}<p class="hqr__text">${qr.text}</p>${qr.link ? qrLink(key) : ""}`;
  };
  const syncQrAccount = (root) => root.querySelectorAll("[data-hqr-account]").forEach((el) => { el.hidden = !window.TyLogin?.loggedIn(); });
  document.addEventListener("click", (event) => { if (event.target.closest("[data-hqr-form]")) event.preventDefault(); });

  let hqrSeq = 0;
  const headerLink = (link) => {
    const cls = `hbtn hbtn--link${link.tone ? ` hbtn--${link.tone}` : ""}${link.compact ? ` hbtn--compact-${link.compact}` : ""}`;
    const body = `${icon(link.icon, 16)}<span class="hbtn__label">${link.label}</span>${link.badge ? `<span class="hbtn__badge" aria-hidden="true">${link.badge}</span>` : ""}`;
    const button = (attrs = "") => `<button type="button" class="${cls}" aria-label="${link.badge ? `${link.label}，${link.badge}` : link.label}"${attrs}>${body}</button>`;
    if (link.qr === "biz") return button(' aria-haspopup="dialog" data-hqr-modal');
    if (!link.qr) return button();
    const id = `hqr-${link.qr}-${++hqrSeq}`;
    return `<div class="hqr" data-hqr>${button(` aria-expanded="false" aria-controls="${id}"`)}<div class="hqr__panel" id="${id}" role="dialog" aria-label="${link.label}">${qrCard(link.qr)}</div></div>`;
  };

  // 钱包：顶栏右侧和中控台顶栏共用
  const headerWallet = () => `<div class="hbtn hbtn--wallet">
            <a class="wallet__part wallet__points" href="${POINTS}" aria-label="积分 ${WALLET.points}，查看积分明细"><svg class="i wallet__icon--spark" width="16" height="16"><use href="#i-spark" /></svg>${WALLET.points}</a>
            <span class="wallet__sep" aria-hidden="true"></span>
            <a class="wallet__part wallet__vip" href="${VIP}"><svg class="i wallet__icon--vip" width="16" height="16"><use href="#i-crown" /></svg>${WALLET.vip}</a>
            <span class="wallet__tag"><span>${WALLET.tag}</span></span>
          </div>`;

  // 顶栏右侧：一级页、二级页（variant="workspace"）共用这一份，改这里两边一起变
  const headerActions = () => `<div class="header__actions">
          ${HEADER_LINKS.filter((link) => !link.tail).map(headerLink).join("")}
          <span class="header__sep" aria-hidden="true"></span>
          ${headerWallet()}
          ${HEADER_LINKS.filter((link) => link.tail).map(headerLink).join("")}
          <button type="button" class="hbtn hbtn--icon hbtn--dot" aria-label="通知，有未读消息">${icon("i-bell", 16)}</button>
          <span class="avatar" aria-label="我的">${icon("i-user", 16)}</span>
        </div>`;

  // 放不下时按 compact 先后把入口收成只剩图标，还放不下（窄屏二级页）就只留钱包、通知、头像；lead 是左侧的 logo 或返回 + 页签，按内容宽度算，
  // 窗口、侧栏宽度变化和登录状态切换（TyLogin.sync）后重新算
  const fitHeader = (header, lead) => {
    const actions = header.querySelector(".header__actions");
    header.fit = () => {
      const style = getComputedStyle(header);
      const room = header.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - (lead.offsetWidth ? lead.scrollWidth + 16 : 0);
      for (let level = 0; level <= 3; level++) {
        header.dataset.compact = level;
        if (actions.scrollWidth <= room) break;
      }
    };
    new ResizeObserver(() => header.fit()).observe(header);
    document.fonts?.ready.then(() => header.fit());
  };

  // 商务合作弹窗：第一次点开时建好挂到 body 下；点遮罩、×、Esc 关闭，焦点回到入口
  let bizModal;
  const closeBizModal = () => {
    if (!bizModal || bizModal.hidden) return;
    bizModal.hidden = true;
    bizModal.returnTo?.focus({ preventScroll: true });
  };
  const openBizModal = (returnTo) => {
    if (!bizModal) {
      const qr = HEADER_QR.biz;
      bizModal = document.createElement("div");
      bizModal.className = "modal-mask";
      bizModal.hidden = true;
      bizModal.innerHTML = `<div class="modal modal--qr" role="dialog" aria-modal="true" aria-labelledby="hqr-biz-title" aria-describedby="hqr-biz-desc">
          <header class="modal__head">
            <div class="modal__heading"><h2 class="modal__title" id="hqr-biz-title">${qr.title}</h2><p class="modal__sub" id="hqr-biz-desc">${qr.text}</p></div>
            <button type="button" class="modal__close" aria-label="关闭" data-hqr-close>${icon("i-close")}</button>
          </header>
          <div class="modal__body"><div class="hqr__frame">${qrCode("biz")}</div>${qrLink("biz")}</div>
        </div>`;
      bizModal.addEventListener("click", (event) => { if (event.target === bizModal || event.target.closest("[data-hqr-close]")) closeBizModal(); });
      document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeBizModal(); });
      document.body.append(bizModal);
    }
    bizModal.returnTo = returnTo;
    bizModal.hidden = false;
    bizModal.querySelector("[data-hqr-close]").focus({ preventScroll: true });
  };

  // 二维码浮层：鼠标移入、点击打开；移出、点别处、焦点离开、Esc 收起，和侧栏训练营二维码同一套
  const setupHeaderQr = (root) => {
    root.querySelectorAll("[data-hqr]").forEach((wrap) => {
      const btn = wrap.querySelector("button");
      const set = (open) => {
        if (open) syncQrAccount(wrap);
        wrap.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", String(open));
      };
      btn.addEventListener("click", () => set(true));
      wrap.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") set(true); });
      wrap.addEventListener("pointerleave", (event) => { if (event.pointerType === "mouse") set(false); });
      wrap.addEventListener("focusout", (event) => { if (!wrap.contains(event.relatedTarget)) set(false); });
      wrap.addEventListener("keydown", (event) => { if (event.key === "Escape") { set(false); btn.focus(); } });
      document.addEventListener("pointerdown", (event) => { if (!wrap.contains(event.target)) set(false); });
    });
    root.querySelectorAll("[data-hqr-modal]").forEach((btn) => btn.addEventListener("click", () => openBizModal(btn)));
  };

  customElements.define("ty-header", class extends AppElement {
    syncProjectTab(tab) {
      this.querySelectorAll('[data-project-tab]').forEach(link => {
        if (link.dataset.projectTab === tab) link.setAttribute('aria-current','page'); else link.removeAttribute('aria-current');
      });
    }
    render() {
      this.classList.add("header");
      this.setAttribute("role", "banner");
      if (this.getAttribute("variant") === "workspace") {
        this.classList.add("header--workspace");
        const records = this.getAttribute("active") === "records";
        const back = this.getAttribute("back-href") || HOME;
        // 分镜设计（tabs="console"）：左边通用返回 + 页面名，中间 中控台 / 分镜列表，右边钱包、画面比例、导出（白底强按钮，和多轨编辑器同款）；
        // 没给地址的视图、导出、切换比例都派发 header-action（detail.action 为 console / list / export / ratio，ratio 带 detail.value），由页面处理
        if (this.getAttribute("tabs") === "console") {
          this.classList.add("header--console");
          const view = this.getAttribute("active") === "list" ? "list" : "console";
          const views = [["console", "中控台", this.getAttribute("console-href")], ["list", "分镜列表", this.getAttribute("list-href")]];
          const ratio = this.getAttribute("ratio") === "16:9" ? "16:9" : "9:16";
          const ratios = [["9:16", "9:16（竖屏）"], ["16:9", "16:9（横屏）"]];
          this.innerHTML = `<div class="header__workspace-left"><a class="btn btn--back" href="${escText(back)}" aria-label="${escText(this.getAttribute("back-label") || "返回")}">${icon("i-chevron-l", 16)}</a><strong class="header__title">${escText(this.getAttribute("page-title") || "分镜设计")}</strong></div>
          <nav class="header__views" aria-label="分镜视图">${views.map(([key, label, href]) => key === view ? `<a href="${escText(location.href)}" aria-current="page">${label}</a>` : `<a href="${escText(href || "#")}"${href ? "" : ` data-header-action="${key}"`}>${label}</a>`).join("")}</nav>
          <div class="header__tools">
            ${headerWallet()}
            <ty-dropdown class="header__ratio"><select aria-label="画面比例" data-header-ratio>${ratios.map(([value, label]) => `<option value="${value}" data-label="${value}"${value === ratio ? " selected" : ""}>${label}</option>`).join("")}</select></ty-dropdown>
            <button type="button" class="btn btn--compact btn--strong" data-header-action="export">导出</button>
          </div>`;
          const emit = (action, value) => this.dispatchEvent(new CustomEvent("header-action", { bubbles: true, detail: { action, value } }));
          this.addEventListener("click", (event) => {
            const action = event.target.closest("[data-header-action]");
            if (!action) return;
            event.preventDefault();
            emit(action.dataset.headerAction);
          });
          this.addEventListener("change", (event) => { if (event.target.matches("[data-header-ratio]")) emit("ratio", event.target.value); });
          return;
        }
        const upload = this.getAttribute("upload-href") || "#";
        const history = this.getAttribute("records-href") || "#";
        const inspirationTabs = this.getAttribute("tabs") === "inspiration";
        const projectTabs = this.getAttribute("tabs") === "projects";
        const activeProjectTab = new URLSearchParams(location.search).get('tab') === 'shared' ? 'shared' : 'mine';
        const inspirationKinds = ["短剧", "漫剧", "小说"];
        const requestedKind = new URLSearchParams(location.search).get("kind");
        const activeKind = inspirationKinds.includes(requestedKind) ? requestedKind : "短剧";
        const pageTitle = this.getAttribute("page-title");
        const navigation = pageTitle ? `<a href="${escText(location.href)}" aria-current="page"><span class="header__page-tab-label">${escText(pageTitle)}</span></a>` : projectTabs ? [['mine','我的剧本'],['shared','分享的剧本']].map(([key,label]) => {
          const target = new URL(location.href); target.searchParams.set('tab',key);
          return `<a href="${escText(target.href)}" data-project-tab="${key}"${activeProjectTab === key ? ' aria-current="page"' : ''}><span class="header__page-tab-label">${label}</span></a>`;
        }).join('') : inspirationTabs ? inspirationKinds.map(label => {
          const target = new URL(location.href); target.searchParams.set("kind", label);
          return `<a href="${escText(target.href)}"${activeKind === label ? ' aria-current="page"' : ""}><span class="header__page-tab-label">${label}</span></a>`;
        }).join("") : `<a href="${upload}"${records ? "" : ' aria-current="page"'}><span class="header__page-tab-label">拉片</span></a><a href="${history}"${records ? ' aria-current="page"' : ""}><span class="header__page-tab-label">我的记录</span></a>`;
        this.innerHTML = `<div class="header__workspace-left"><a class="btn btn--back" href="${back}" aria-label="${escText(this.getAttribute("back-label") || "返回剧本首页")}">${icon("i-chevron-l",16)}</a><nav class="header__page-tabs" aria-label="${pageTitle ? escText(pageTitle) : projectTabs ? '剧本列表' : inspirationTabs ? '灵感类型' : '拉片页面'}">${navigation}</nav></div>
          ${headerActions()}`;
        setupHeaderQr(this);
        fitHeader(this, this.querySelector(".header__workspace-left"));
        return;
      }
      this.innerHTML = `
        <a class="header__home" href="${HOME}" aria-label="跳跃视界首页"><img class="header__logo" src="${LOGO}" alt="跳跃视界" /></a>
        ${headerActions()}`;
      setupHeaderQr(this);
      fitHeader(this, this.querySelector(".header__home"));
      // 手机宽度由 <ty-mobile-header> 代替顶栏和侧栏：补在顶栏前面，页面不用手写；页面自己写了手机顶栏（首页备份）时不补
      if (!SHELL_ONLY && this.parentElement === document.body && !document.querySelector("body > :is(.mobile-header, ty-mobile-header)")) this.before(document.createElement("ty-mobile-header"));
      const sync = () => this.classList.toggle("is-scrolled", window.scrollY > 4);
      window.addEventListener("scroll", sync, { passive: true });
      sync();
    }
  });

  const page = (rel) => new URL(rel, BASE).href;
  // 侧边栏：竖排面板，可收起；图标内联，选中用 -on 实心版。旧版胶囊侧栏存档在 组件/sidebar-旧版备份.*
  // 分区：首页单独在上，其余按灰色小字分区名分组；收起后分区名换成短分隔线
  const NAV = [
    ["", [["首页", "home", HOME]]],
    ["创作", [
      ["影视", "film", page("../影视/影视首页.html")],
      ["短视频", "short", page("../短视频/短视频-首页.html")],
      ["转绘", "redraw", page("../转绘/转绘首页.html")],
      ["画布", "canvas", page("../画布/画布首页.html")],
      ["剧本", "script", page("../剧本/剧本首页.html")],
    ]],
    ["我的", [
      ["资产", "asset", page("../资产/资产-官方资产库.html")],
      ["空间", "space", ""],
      ["团队", "team", ""],
    ]],
    ["学习", [
      ["学院", "academy", page("../学院/学院首页.html")],
    ]],
  ];
  const FOLD_KEY = "ty-sidebar-folded";
  const readFolded = () => { try { return localStorage.getItem(FOLD_KEY) === "1"; } catch { return false; } };
  // 一级页在脚本执行时就占好侧栏位置，避免侧栏插入后内容区再跳一次
  if (document.documentElement.dataset.pageLevel === "primary") {
    document.documentElement.classList.add("has-sidebar");
    document.documentElement.classList.toggle("is-sidebar-folded", readFolded());
  }
  const NAV_ICONS = {
    "academy-on": "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\"><path d=\"M12 3 1.5 9 12 15l8.75-5v6.5h1.75V9L12 3Z\" fill=\"currentColor\"/><path d=\"M5 12.6v4.1C6.6 18.8 9.15 20.2 12 20.2s5.4-1.4 7-3.5v-4.1l-7 4-7-4Z\" fill=\"currentColor\"/></svg>",
    academy: "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\"><path d=\"M21.42 10.92a1 1 0 0 0-.02-1.84L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.83l8.57 3.91a2 2 0 0 0 1.66 0l8.59-3.9Z\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M22 10v6M6 12.5V16a6 3 0 0 0 12 0v-3.5\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
    "asset-on": "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\"><svg x=\"3.25\" y=\"3.25\" width=\"17.5\" height=\"17.5\" viewBox=\"0 0 17.5 17.5\" preserveAspectRatio=\"none\" overflow=\"visible\"><path d=\"M5.6875 0C6.99988 1.48789e-05 7.28841 0.384869 7.78711 1.0498L9.09961 2.7998C9.43211 3.2373 9.625 3.5 10.5 3.5H13.125C16.6249 3.50001 17.5 4.37503 17.5 7.875V13.125C17.5 16.6247 16.6248 17.5 13.125 17.5H4.375C0.875101 17.5 5.03971e-05 16.6247 0 13.125V4.375C0 0.875 0.875 0 4.375 0H5.6875ZM10.1504 12.127C9.73618 12.127 9.40039 12.4627 9.40039 12.877C9.40041 13.2911 9.73619 13.627 10.1504 13.627H14.6504C15.0644 13.6267 15.4004 13.291 15.4004 12.877C15.4004 12.4629 15.0644 12.1272 14.6504 12.127H10.1504Z\" fill=\"currentColor\"/></svg></svg>",
    asset: "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\"><svg x=\"1.5\" y=\"1.5\" width=\"21\" height=\"21\" viewBox=\"0 0 21 21\" preserveAspectRatio=\"none\" overflow=\"visible\"><g><path d=\"M19.25 9.62469V14.8747C19.25 18.3747 18.375 19.2497 14.875 19.2497H6.125C2.625 19.2497 1.75 18.3747 1.75 14.8747V6.12469C1.75 2.62469 2.625 1.74969 6.125 1.74969H7.4375C8.75 1.74969 9.03875 2.13469 9.5375 2.79969L10.85 4.54969C11.1825 4.98719 11.375 5.24969 12.25 5.24969H14.875C18.375 5.24969 19.25 6.12469 19.25 9.62469Z\" stroke-width=\"1.5\" stroke-miterlimit=\"10\" stroke=\"currentColor\"/><g opacity=\"0\"></g></g></svg><svg x=\"12.65\" y=\"15.378\" width=\"6\" height=\"1.5\" viewBox=\"0 0 6 1.5\" preserveAspectRatio=\"none\" overflow=\"visible\"><path d=\"M5.25 0.75H0.75\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg></svg>",
    "canvas-on": "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\"><svg x=\"1\" y=\"1\" width=\"22\" height=\"22\" viewBox=\"0 0 22 22\" preserveAspectRatio=\"none\" overflow=\"visible\"><g><g opacity=\"0\"></g><path d=\"M14.8408 1.83318H7.15917C3.8225 1.83318 1.83333 3.82234 1.83333 7.15901V14.8315C1.83333 18.1773 3.8225 20.1665 7.15917 20.1665H14.8317C18.1683 20.1665 20.1575 18.1773 20.1575 14.8407V7.15901C20.1667 3.82234 18.1775 1.83318 14.8408 1.83318ZM14.85 16.729C13.8142 16.729 12.9708 15.8857 12.9708 14.8498C12.9708 14.2448 13.2642 13.7132 13.7133 13.3648C13.3283 12.3565 12.3658 11.6598 11.2842 11.6965L9.39583 11.7057H9.38667C8.8275 11.7057 8.29583 11.5407 7.84667 11.2565V13.1082C8.54333 13.3832 9.03833 14.0615 9.03833 14.8498C9.03833 15.8857 8.195 16.729 7.15917 16.729C6.12333 16.729 5.28 15.8857 5.28 14.8498C5.28 14.0523 5.775 13.3832 6.47167 13.1082V9.12068C5.775 8.79984 5.28 8.10318 5.28 7.28734C5.28 6.17818 6.1875 5.27068 7.29667 5.27068C8.40583 5.27068 9.31333 6.17818 9.31333 7.28734C9.31333 8.18568 8.7175 8.93734 7.90167 9.20318C8.085 9.87234 8.69 10.3398 9.38667 10.3398C9.38667 10.3398 9.38667 10.3398 9.39583 10.3398L11.2842 10.3307C11.2933 10.3307 11.2933 10.3307 11.3025 10.3307C12.9892 10.3307 14.5017 11.4032 15.0517 12.9982C15.9958 13.099 16.7383 13.8873 16.7383 14.859C16.7292 15.8857 15.8858 16.729 14.85 16.729Z\" fill=\"currentColor\"/></g></svg></svg>",
    canvas: "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\"><svg x=\"1\" y=\"1\" width=\"22\" height=\"22\" viewBox=\"0 0 22 22\" preserveAspectRatio=\"none\" overflow=\"visible\"><g><path d=\"M7.14999 9.35018V13.2002\" stroke-width=\"1.46\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M9.07502 7.28751C9.07502 8.27472 8.27472 9.07499 7.28751 9.07499C6.3003 9.07499 5.5 8.27472 5.5 7.28751C5.5 6.3003 6.3003 5.5 7.28751 5.5C8.27472 5.5 9.07502 6.3003 9.07502 7.28751Z\" stroke-width=\"1.46\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M8.79998 14.8499C8.79998 15.7612 8.06126 16.4999 7.14999 16.4999C6.23872 16.4999 5.5 15.7612 5.5 14.8499C5.5 13.9387 6.23872 13.1999 7.14999 13.1999C8.06126 13.1999 8.79998 13.9387 8.79998 14.8499Z\" stroke-width=\"1.46\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M16.5 14.8499C16.5 15.7612 15.7613 16.4999 14.85 16.4999C13.9387 16.4999 13.2 15.7612 13.2 14.8499C13.2 13.9387 13.9387 13.1999 14.85 13.1999C15.7613 13.1999 16.5 13.9387 16.5 14.8499Z\" stroke-width=\"1.46\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M7.22334 9.35018C7.47084 10.3127 8.35082 11.0277 9.38666 11.0185L11.275 11.0093C12.7142 11.0002 13.9425 11.926 14.3917 13.2185\" stroke-width=\"1.46\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M8.25 20.1667H13.75C18.3333 20.1667 20.1667 18.3333 20.1667 13.75V8.25C20.1667 3.66667 18.3333 1.83333 13.75 1.83333H8.25C3.66667 1.83333 1.83333 3.66667 1.83333 8.25V13.75C1.83333 18.3333 3.66667 20.1667 8.25 20.1667Z\" stroke-width=\"1.46\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><g opacity=\"0\"></g></g></svg></svg>",
    "film-on": "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\"><svg x=\"0.923\" y=\"0.923\" width=\"22.1538\" height=\"22.1538\" viewBox=\"0 0 22.1538 22.1538\" preserveAspectRatio=\"none\" overflow=\"visible\"><g><path d=\"M18.5674 6.2078L14.2 9.01541V11.8154L18.535 14.9118C19.0645 15.2901 19.8 14.9116 19.8 14.2609V6.88075C19.8 6.24781 19.0998 5.86554 18.5674 6.2078Z\" fill=\"currentColor\"/><path d=\"M12.6003 4.61538C13.4837 4.61554 14.1997 5.33161 14.1999 6.21499V15.0158C14.1997 15.8992 13.4837 16.6152 12.6003 16.6154H3.80048C2.91696 16.6154 2.20011 15.8993 2.19989 15.0158V6.21499C2.20011 5.33152 2.91696 4.61538 3.80048 4.61538H12.6003ZM6.19989 11.4152C5.53716 11.4152 4.99972 11.9527 4.9997 12.6154C4.9997 13.2781 5.53715 13.8156 6.19989 13.8156C6.86258 13.8155 7.40009 13.2781 7.40009 12.6154C7.40007 11.9527 6.86257 11.4153 6.19989 11.4152Z\" fill=\"currentColor\"/></g></svg></svg>",
    film: "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\"><svg x=\"0.923\" y=\"0.923\" width=\"22.1538\" height=\"22.1538\" viewBox=\"0 0 22.1538 22.1538\" preserveAspectRatio=\"none\" overflow=\"visible\"><g><path d=\"M14.5674 8.77923L18.5674 6.2078C19.0998 5.86554 19.8 6.24781 19.8 6.88075V14.2609C19.8 14.9116 19.0645 15.2901 18.535 14.9118L14.535 12.0547C14.3248 11.9045 14.2 11.6621 14.2 11.4037V9.45217C14.2 9.17996 14.3384 8.92643 14.5674 8.77923Z\" stroke-width=\"1.38462\" stroke=\"currentColor\"/><rect x=\"2.2\" y=\"4.61538\" width=\"12\" height=\"12\" rx=\"1.6\" stroke=\"currentColor\" stroke-width=\"1.38462\"/><path d=\"M7 12.6154C7 13.0572 6.64183 13.4154 6.2 13.4154C5.75817 13.4154 5.4 13.0572 5.4 12.6154C5.4 12.1736 5.75817 11.8154 6.2 11.8154C6.64183 11.8154 7 12.1736 7 12.6154Z\" fill=\"currentColor\" stroke-width=\"0.8\" stroke=\"currentColor\"/></g></svg></svg>",
    "home-on": "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\"><svg x=\"1\" y=\"1\" width=\"22\" height=\"22\" viewBox=\"0 0 22 22\" preserveAspectRatio=\"none\" overflow=\"visible\"><g><path d=\"M18.37 6.25178L13.09 2.55761C11.6508 1.54927 9.44167 1.60428 8.0575 2.67678L3.465 6.26094C2.54833 6.97594 1.82417 8.44261 1.82417 9.59761V15.9226C1.82417 18.2601 3.72167 20.1668 6.05917 20.1668H15.9408C18.2783 20.1668 20.1758 18.2693 20.1758 15.9318V9.71678C20.1758 8.47928 19.3783 6.95761 18.37 6.25178ZM11.6875 16.5001C11.6875 16.8759 11.3758 17.1876 11 17.1876C10.6242 17.1876 10.3125 16.8759 10.3125 16.5001V13.7501C10.3125 13.3743 10.6242 13.0626 11 13.0626C11.3758 13.0626 11.6875 13.3743 11.6875 13.7501V16.5001Z\" fill=\"currentColor\"/><g opacity=\"0\"></g></g></svg></svg>",
    home: "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\"><svg x=\"1\" y=\"1\" width=\"22\" height=\"22\" viewBox=\"0 0 22 22\" preserveAspectRatio=\"none\" overflow=\"visible\"><g><path d=\"M8.26833 2.60356L3.3275 6.45356C2.5025 7.09523 1.83333 8.46106 1.83333 9.49689V16.2894C1.83333 18.4161 3.56583 20.1577 5.6925 20.1577H16.3075C18.4342 20.1577 20.1667 18.4161 20.1667 16.2986V9.62523C20.1667 8.51606 19.4242 7.09523 18.5167 6.46273L12.8517 2.49356C11.5683 1.59523 9.50583 1.64106 8.26833 2.60356Z\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M11 16.4911V13.7411\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><g opacity=\"0\"></g></g></svg></svg>",
    "redraw-on": "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\"><svg x=\"1\" y=\"1\" width=\"22\" height=\"22\" viewBox=\"0 0 22 22\" preserveAspectRatio=\"none\" overflow=\"visible\"><g><g opacity=\"0\"></g><path d=\"M19.6768 11.6006C19.4261 11.3725 19.134 11.2049 18.8779 11.0928C18.5944 10.9688 18.2606 10.8706 17.9873 10.873C17.8061 10.8747 17.633 10.9521 17.5049 11.0869L12.9697 15.8594C12.346 16.5162 12.0728 17.4436 11.9453 18.1143C11.879 18.4635 11.8466 18.7772 11.8301 19.0029C11.8218 19.116 11.8176 19.2094 11.8154 19.2754C11.8144 19.3076 11.8138 19.3336 11.8135 19.3525V19.3877C11.8136 19.7893 12.1246 20.1149 12.5059 20.1152H12.5371C12.5551 20.1149 12.5805 20.1154 12.6113 20.1143C12.674 20.112 12.7627 20.1064 12.8701 20.0977C13.0844 20.0803 13.3814 20.0454 13.7129 19.9756C14.3501 19.8414 15.2321 19.5536 15.8564 18.8965L19.6758 14.875C19.6729 18.2306 17.7301 20.2305 14.4717 20.2305H6.97363C3.71303 20.2303 1.76953 18.2275 1.76953 14.8584V7.50879H19.6768V11.6006ZM17.7314 14.8652L14.8789 17.8682C14.5482 18.216 13.998 18.4327 13.4424 18.5498C13.3849 18.5619 13.3272 18.5685 13.2725 18.5781C13.2816 18.5206 13.2893 18.4608 13.3008 18.4004C13.412 17.8149 13.6169 17.2345 13.9473 16.8867L16.7998 13.8848L17.7314 14.8652ZM9.38184 9.71973C9.19264 9.70646 9.00312 9.7492 8.83496 9.84277C8.66673 9.93649 8.52501 10.0785 8.42676 10.252C8.32869 10.4253 8.27702 10.6246 8.27734 10.8271V15.0283C8.27725 15.2308 8.32954 15.4293 8.42773 15.6025C8.52601 15.7758 8.66683 15.9171 8.83496 16.0107C9.00318 16.1043 9.1926 16.1471 9.38184 16.1338C9.57093 16.1204 9.75302 16.0518 9.9082 15.9355L12.7148 13.833C12.8514 13.7314 12.9623 13.5953 13.0391 13.4375C13.1158 13.2797 13.1558 13.1046 13.1553 12.9268C13.1559 12.7488 13.1159 12.5729 13.0391 12.415C12.9622 12.2573 12.8514 12.1211 12.7148 12.0195L9.9082 9.91797C9.75304 9.80179 9.57088 9.73307 9.38184 9.71973ZM18.3486 12.4365C18.5436 12.5219 18.7143 12.6338 18.8174 12.7422C18.9205 12.8507 19.0272 13.0309 19.1084 13.2363C19.1263 13.2817 19.139 13.3275 19.1523 13.3691L18.709 13.8369L17.7764 12.8555L18.2207 12.3887C18.2607 12.4029 18.3049 12.4174 18.3486 12.4365ZM14.4814 1.76953C17.4012 1.76967 19.2639 3.37568 19.6152 6.12402H14.2402V1.76953H14.4814ZM7.19531 6.12402H1.83398C2.19176 3.37573 4.05389 1.76967 6.97363 1.76953H7.19531V6.12402ZM12.8555 6.12402H8.58008V1.76953H12.8555V6.12402Z\" fill=\"currentColor\"/><g></g></g></svg></svg>",
    redraw: "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\"><svg x=\"1.846\" y=\"2.7675\" width=\"20.3077\" height=\"19.3846\" viewBox=\"0 0 20.3077 19.3846\" preserveAspectRatio=\"none\" overflow=\"visible\"><g><path d=\"M12.3085 0.000451326C14.415 0.000514225 16.0657 0.440976 17.1678 1.60104C18.2614 2.75246 18.6746 4.46691 18.6747 6.66549V6.98776H17.3251V6.66549C17.325 6.34786 17.3142 6.04847 17.2958 5.76705H2.44224C2.42379 6.04847 2.41393 6.34786 2.41392 6.66549V11.8003C2.41398 13.8799 2.81438 15.162 3.54967 15.936C4.23742 16.6595 5.34465 17.0694 7.119 17.1118V18.4624C5.16103 18.42 3.61843 17.9675 2.57115 16.8657C1.4773 15.7143 1.06437 13.9991 1.06432 11.8003V6.66549C1.06436 4.46662 1.47727 2.75247 2.57115 1.60104C3.67337 0.440917 5.32379 0.000456652 7.43053 0.000451326H12.3085ZM17.1415 9.10397C17.4147 9.10167 17.7487 9.19974 18.0321 9.32369C18.3291 9.45371 18.6752 9.65764 18.9481 9.94479C19.221 10.232 19.4154 10.596 19.5389 10.9087C19.6568 11.207 19.7491 11.5594 19.7469 11.8471C19.7453 12.0377 19.6729 12.2201 19.5448 12.3549L15.0106 17.1274C14.3863 17.7844 13.5043 18.0722 12.867 18.2065C12.5355 18.2763 12.2376 18.3102 12.0233 18.3276C11.9163 18.3363 11.828 18.3419 11.7655 18.3442C11.7347 18.3453 11.7093 18.3449 11.6913 18.3452H11.659C11.2779 18.3447 10.9668 18.02 10.9667 17.6186V17.5835C10.967 17.5645 10.9685 17.5377 10.9696 17.5053C10.9718 17.4395 10.976 17.3466 10.9842 17.2338C11.0007 17.0082 11.0332 16.6943 11.0995 16.3452C11.227 15.6745 11.5 14.7461 12.1239 14.0893L16.659 9.31686C16.7871 9.18221 16.9605 9.10568 17.1415 9.10397ZM13.1014 15.1176C12.7711 15.4653 12.5662 16.045 12.4549 16.6303C12.4435 16.6908 12.4348 16.7514 12.4256 16.809C12.4805 16.7994 12.5389 16.7919 12.5965 16.7797C13.1521 16.6626 13.7024 16.4469 14.0331 16.0991L16.8846 13.0952L15.954 12.1147L13.1014 15.1176ZM8.53502 7.95065C8.72423 7.96393 8.90708 8.0326 9.06236 8.14889L11.868 10.2505C12.0046 10.3521 12.1164 10.4882 12.1932 10.646C12.2699 10.8036 12.3099 10.979 12.3094 11.1567C12.31 11.3346 12.27 11.5106 12.1932 11.6684C12.1164 11.8263 12.0047 11.9623 11.868 12.0639L9.06236 14.1655C8.90708 14.2819 8.72427 14.3514 8.53502 14.3647C8.34608 14.3779 8.1571 14.335 7.98912 14.2417C7.82103 14.1481 7.67918 14.0067 7.58092 13.8335C7.48273 13.6602 7.43134 13.4608 7.4315 13.2583V9.05709C7.43126 8.85447 7.48273 8.65524 7.58092 8.4819C7.67912 8.30863 7.82008 8.16737 7.98814 8.07369C8.15631 7.98003 8.34579 7.93743 8.53502 7.95065ZM16.9305 11.0854L17.8631 12.0678L18.3055 11.6001C18.2922 11.5585 18.2795 11.5126 18.2616 11.4672C18.1804 11.262 18.0745 11.0816 17.9715 10.9731C17.8684 10.8647 17.6968 10.7529 17.5018 10.6674C17.4583 10.6484 17.4146 10.6337 17.3749 10.6196L16.9305 11.0854ZM6.32213 1.40182C5.0026 1.53477 4.1281 1.9219 3.54967 2.53072C3.14327 2.95851 2.83903 3.54081 2.6483 4.3276H6.32213V1.40182ZM7.76158 4.3276H11.9823V1.35006H7.76158V4.3276ZM13.4217 4.3276H17.0897C16.899 3.5411 16.5955 2.95846 16.1893 2.53072C15.6117 1.92278 14.738 1.53629 13.4217 1.4028V4.3276Z\" fill=\"currentColor\"/></g></svg></svg>",
    "script-on": "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\"><svg x=\"2.7264\" y=\"3.5904\" width=\"18.5469\" height=\"16.8182\" viewBox=\"0 0 18.5469 16.8182\" preserveAspectRatio=\"none\" overflow=\"visible\"><g><path d=\"M9.99414 0.648437C12.3001 -0.216822 14.8708 -0.216851 17.1768 0.648437C17.9838 0.951382 18.5466 1.70182 18.5469 2.57129V14.5156C18.5467 15.8244 17.1792 16.6 16.0254 16.167C14.4595 15.5795 12.7104 15.5794 11.1445 16.167L9.51367 16.7793C9.43773 16.8078 9.3558 16.8193 9.27344 16.8174C9.19115 16.8193 9.10906 16.8078 9.0332 16.7793L7.40234 16.167C5.83644 15.5795 4.08737 15.5794 2.52148 16.167C1.36764 16.6 0.000205783 15.8244 0 14.5156V2.57129C0.000283839 1.70175 0.563938 0.951336 1.37109 0.648437C3.67697 -0.216763 6.24785 -0.216831 8.55371 0.648437L9.27344 0.918945L9.99414 0.648437ZM4.53516 8.83301C4.25918 8.82939 4.03217 9.05025 4.02832 9.32617C4.0247 9.60224 4.24544 9.8293 4.52148 9.83301L7.34668 9.87012C7.62228 9.87327 7.84773 9.6526 7.85156 9.37695C7.85507 9.10093 7.63445 8.87374 7.3584 8.87012L4.53516 8.83301ZM11.3213 8.83301C11.0457 8.83578 10.8251 9.06128 10.8271 9.33691C10.8296 9.61305 11.0549 9.83544 11.3311 9.83301L14.1553 9.80859C14.4312 9.806 14.6527 9.57965 14.6504 9.30371C14.6478 9.02781 14.4224 8.80628 14.1465 8.80859L11.3213 8.83301ZM3.46973 5.90332C3.19373 5.90069 2.9677 6.1225 2.96484 6.39844C2.96221 6.67451 3.1839 6.9006 3.45996 6.90332L7.34766 6.94043C7.62378 6.94305 7.84991 6.72144 7.85254 6.44531C7.8551 6.16933 7.63339 5.9432 7.35742 5.94043L3.46973 5.90332ZM11.3291 5.90332C11.053 5.90208 10.8275 6.12528 10.8262 6.40137C10.8249 6.67739 11.0482 6.90192 11.3242 6.90332L15.2119 6.92187C15.4878 6.92299 15.7124 6.7007 15.7139 6.4248C15.7152 6.14883 15.4927 5.92345 15.2168 5.92187L11.3291 5.90332Z\" fill=\"currentColor\"/></g></svg></svg>",
    script: "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\"><svg x=\"2.601\" y=\"3.475\" width=\"18.8\" height=\"17.0476\" viewBox=\"0 0 18.8 17.0476\" preserveAspectRatio=\"none\" overflow=\"visible\"><g><path d=\"M9.4 1.62777V16.3918M9.4 1.62777L10.3626 1.26653C12.5532 0.44449 14.9968 0.44449 17.1874 1.26653C17.7688 1.48471 18.15 2.01298 18.15 2.60044V14.7198C18.15 15.5264 17.2816 16.078 16.4833 15.7784C14.7447 15.126 12.8053 15.126 11.0667 15.7784L9.412 16.3994C9.40625 16.4016 9.4 16.3976 9.4 16.3918M9.4 1.62777L8.43738 1.26653C6.24683 0.44449 3.80317 0.44449 1.61262 1.26653C1.03123 1.48471 0.65 2.01298 0.65 2.60044V14.7198C0.65 15.5264 1.51841 16.078 2.31674 15.7784C4.05528 15.126 5.99471 15.126 7.73326 15.7784L9.388 16.3994C9.39375 16.4016 9.4 16.3976 9.4 16.3918\" stroke-width=\"1.3\" stroke=\"currentColor\"/><path d=\"M7.45727 8.99926C7.73315 9.00302 7.95386 9.22925 7.95043 9.50512C7.94667 9.78112 7.71963 10.0029 7.4436 9.99926L4.57738 9.96117C4.30157 9.95721 4.08061 9.73024 4.08422 9.45434C4.08793 9.17838 4.3151 8.95769 4.59106 8.96117L7.45727 8.99926ZM14.345 8.93578C14.6208 8.93364 14.8464 9.15593 14.8489 9.43188C14.851 9.70778 14.6287 9.93335 14.3528 9.93578L11.4866 9.96117C11.2107 9.96323 10.9851 9.74098 10.9827 9.46508C10.9804 9.18912 11.2027 8.96361 11.4788 8.96117L14.345 8.93578ZM7.45531 6.02563C7.73134 6.02826 7.95387 6.25452 7.95141 6.53051C7.94878 6.80653 7.7225 7.02808 7.44653 7.02563L3.50121 6.98852C3.22508 6.98589 3.00346 6.75977 3.0061 6.48364C3.00875 6.20752 3.23486 5.98589 3.51098 5.98852L7.45531 6.02563ZM15.4299 6.00707C15.7061 6.00839 15.9293 6.23386 15.928 6.51C15.9265 6.78598 15.7011 7.00839 15.425 7.00707L11.4807 6.98852C11.2047 6.98709 10.9823 6.76166 10.9836 6.48559C10.9852 6.2097 11.2097 5.98726 11.4856 5.98852L15.4299 6.00707Z\" fill=\"currentColor\"/></g></svg></svg>",
    "short-on": "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\"><svg x=\"3.57585\" y=\"3.57585\" width=\"17.8603\" height=\"17.4473\" viewBox=\"0 0 17.8603 17.4473\" preserveAspectRatio=\"none\" overflow=\"visible\"><g><path d=\"M16.8549 2.79617C17.5229 2.92086 17.9637 3.56369 17.8392 4.23172L15.8011 15.1507C15.6873 15.7601 15.1424 16.1783 14.5404 16.1526V2.36356L16.8549 2.79617Z\" fill=\"currentColor\"/><path d=\"M12.3398 0C13.0195 0 13.5711 0.550872 13.5713 1.23047V16.2168C13.5711 16.8964 13.0195 17.4473 12.3398 17.4473H1.23047C0.550964 17.4471 0.000149905 16.8963 0 16.2168V1.23047C0.000163533 0.550973 0.550973 0.000162257 1.23047 0H12.3398ZM5.85449 6.23926C5.68162 6.22775 5.50911 6.26542 5.35547 6.34668C5.20179 6.42797 5.07314 6.5507 4.9834 6.70117C4.89381 6.85147 4.84647 7.02356 4.84668 7.19922V10.8438C4.84655 11.0195 4.89362 11.1924 4.9834 11.3428C5.07317 11.4929 5.20198 11.6152 5.35547 11.6963C5.50904 11.7774 5.68173 11.8142 5.85449 11.8027C6.02734 11.7912 6.19411 11.7318 6.33594 11.6309L8.89844 9.80762C9.02315 9.7195 9.12514 9.60164 9.19531 9.46484C9.26549 9.32789 9.3023 9.17488 9.30176 9.02051C9.30224 8.86625 9.26544 8.714 9.19531 8.57715C9.12514 8.44025 9.02323 8.32254 8.89844 8.23438L6.33594 6.41211C6.19406 6.31111 6.02741 6.25079 5.85449 6.23926Z\" fill=\"currentColor\"/></g></svg></svg>",
    short: "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\"><svg x=\"3.57585\" y=\"3.57585\" width=\"17.8603\" height=\"17.4473\" viewBox=\"0 0 17.8603 17.4473\" preserveAspectRatio=\"none\" overflow=\"visible\"><g><mask id=\"stroke0_0_642\" fill=\"white\"><path d=\"M5.00679e-06 1.23077C5.00679e-06 0.551036 0.551039 0 1.23077 0H12.3401C13.0198 0 13.5708 0.551034 13.5708 1.23077V16.2165C13.5708 16.8963 13.0198 17.4473 12.3401 17.4473H1.23077C0.551039 17.4473 5.00679e-06 16.8963 5.00679e-06 16.2165V1.23077Z\"/></mask><path d=\"M1.23077 17.4473H12.3401C13.0198 17.4473 13.5708 16.8963 13.5708 16.2165V1.23077C13.5708 0.551034 13.0198 0 12.3401 0H1.23077C0.551039 0 5.00679e-06 0.551036 5.00679e-06 1.23077V16.2165C5.00679e-06 16.8963 0.551039 17.4473 1.23077 17.4473Z\" stroke-width=\"2.69538\" stroke=\"currentColor\" mask=\"url(#stroke0_0_642)\"/><path d=\"M16.8549 2.79621C17.5229 2.92089 17.9637 3.56372 17.8392 4.23176L15.8012 15.1507C15.6873 15.7602 15.1424 16.1783 14.5404 16.1527V2.36359L16.8549 2.79621Z\" fill=\"currentColor\"/><g><use href=\"#stroke1_0_642\" fill=\"currentColor\"/><mask id=\"stroke2_0_642\" fill=\"white\"><use href=\"#stroke1_0_642\"/></mask><path d=\"M9.3013 9.02088C9.30184 9.17525 9.26546 9.32744 9.19529 9.4644C9.12511 9.60135 9.02324 9.71898 8.89841 9.80717L6.33585 11.6308C6.19402 11.7317 6.02761 11.7912 5.85476 11.8028C5.68191 11.8144 5.50924 11.7775 5.35559 11.6964C5.20194 11.6152 5.0732 11.4927 4.9834 11.3424C4.8936 11.192 4.84619 11.0195 4.84634 10.8437V7.19969C4.84604 7.0238 4.89335 6.8512 4.98309 6.70073C5.07283 6.55026 5.20156 6.42769 5.35524 6.3464C5.50892 6.26511 5.68164 6.22821 5.85456 6.23974C6.02748 6.25127 6.19397 6.31078 6.33585 6.41178L8.89841 8.23459C9.02324 8.32278 9.12511 8.4404 9.19529 8.57736C9.26546 8.71431 9.30184 8.86651 9.3013 9.02088Z\" stroke-width=\"0.240385\" stroke=\"currentColor\" mask=\"url(#stroke2_0_642)\"/></g></g><defs><path id=\"stroke1_0_642\" d=\"M9.3013 9.02088C9.30184 9.17525 9.26546 9.32744 9.19529 9.4644C9.12511 9.60135 9.02323 9.71898 8.89841 9.80717L6.33585 11.6308C6.19402 11.7317 6.02761 11.7912 5.85476 11.8028C5.68191 11.8144 5.50924 11.7775 5.35559 11.6964C5.20194 11.6152 5.0732 11.4927 4.9834 11.3424C4.8936 11.192 4.84619 11.0195 4.84634 10.8437V7.19969C4.84604 7.0238 4.89335 6.8512 4.98309 6.70073C5.07283 6.55026 5.20156 6.42769 5.35524 6.3464C5.50892 6.26511 5.68164 6.22821 5.85456 6.23974C6.02748 6.25127 6.19397 6.31078 6.33585 6.41178L8.89841 8.23459C9.02323 8.32278 9.12511 8.4404 9.19529 8.57736C9.26546 8.71431 9.30184 8.86651 9.3013 9.02088Z\"/></defs></svg></svg>",
    "space-on": "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\"><svg x=\"0\" y=\"0\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" preserveAspectRatio=\"none\" overflow=\"visible\"><g><path d=\"M20.7222 7.85704C20.8981 8.29087 20.9936 8.76043 20.9936 9.24376V14.8092C20.9936 16.1283 20.2894 17.3479 19.147 18.0074L14.3276 20.7897C13.1852 21.4492 11.7776 21.4492 10.6352 20.7897L5.81493 18.0074C4.67253 17.3479 3.96923 16.1283 3.96923 14.8092V9.24376C3.96925 8.76261 4.06337 8.2951 4.23779 7.8629L11.8286 11.9V16.6588C11.8289 17.0154 12.1184 17.3043 12.4751 17.3043C12.8316 17.3041 13.1213 17.0153 13.1216 16.6588V11.9L20.7222 7.85704ZM10.6352 3.26329C11.7776 2.60388 13.1853 2.60377 14.3276 3.26329L19.147 6.04649C19.4821 6.23997 19.7788 6.48221 20.0317 6.76036L12.4751 10.7799L4.92529 6.76524C5.1792 6.48491 5.47777 6.24118 5.81493 6.04649L10.6352 3.26329Z\" fill=\"currentColor\"/></g></svg></svg>",
    space: "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\"><svg x=\"0\" y=\"0\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" preserveAspectRatio=\"none\" overflow=\"visible\"><g><path d=\"M11.1015 2.67857C11.9582 2.18402 13.0133 2.18404 13.87 2.67857L19.8945 6.15611C20.7512 6.65076 21.2792 7.56526 21.2792 8.55455V15.5106C21.2792 16.4999 20.7512 17.4144 19.8945 17.909L13.87 21.3876L13.7079 21.4745C12.9377 21.8533 12.0338 21.8533 11.2636 21.4745L11.1015 21.3876L5.07707 17.909C4.22032 17.4144 3.69231 16.4999 3.69231 15.5106V8.55455C3.69236 7.62716 4.15602 6.76541 4.91985 6.25377L5.07707 6.15611L11.1015 2.67857ZM19.9482 8.22838C19.8906 8.31751 19.8131 8.39558 19.7128 8.44908L13.1318 11.9588V16.6483C13.1316 17.005 12.8421 17.2938 12.4853 17.2938C12.1287 17.2935 11.8389 17.0049 11.8388 16.6483V11.9579L5.25871 8.44908C5.15834 8.39547 5.08002 8.3177 5.02239 8.22838C4.99831 8.3343 4.98431 8.44337 4.9843 8.55455V15.5106C4.9843 16.0382 5.26664 16.5261 5.72356 16.7899L11.747 20.2674C12.204 20.5313 12.7676 20.5313 13.2245 20.2674L19.2489 16.7899C19.7057 16.526 19.9872 16.0381 19.9872 15.5106V8.55455C19.9872 8.4433 19.9722 8.33437 19.9482 8.22838ZM13.2245 3.79772C12.7676 3.53395 12.2039 3.53394 11.747 3.79772L5.74895 7.25963C5.78882 7.27165 5.82797 7.28816 5.86614 7.30846L12.4853 10.8378L19.1044 7.30846C19.1425 7.28817 19.1818 7.27168 19.2216 7.25963L13.2245 3.79772Z\" fill=\"currentColor\"/></g></svg></svg>",
    "team-on": "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\"><svg x=\"1\" y=\"1\" width=\"22\" height=\"22\" viewBox=\"0 0 22 22\" preserveAspectRatio=\"none\" overflow=\"visible\"><g><path d=\"M8.25 1.83318C5.84833 1.83318 3.89583 3.78568 3.89583 6.18734C3.89583 8.54318 5.73833 10.4498 8.14 10.5323C8.21333 10.5232 8.28667 10.5232 8.34167 10.5323C8.36 10.5323 8.36917 10.5323 8.3875 10.5323C8.39667 10.5323 8.39667 10.5323 8.40583 10.5323C10.7525 10.4498 12.595 8.54318 12.6042 6.18734C12.6042 3.78568 10.6517 1.83318 8.25 1.83318Z\" fill=\"currentColor\"/><path d=\"M12.9067 12.9709C10.3492 11.2659 6.17833 11.2659 3.6025 12.9709C2.43833 13.7501 1.79667 14.8043 1.79667 15.9318C1.79667 17.0593 2.43833 18.1043 3.59333 18.8743C4.87667 19.7359 6.56333 20.1668 8.25 20.1668C9.93667 20.1668 11.6233 19.7359 12.9067 18.8743C14.0617 18.0951 14.7033 17.0501 14.7033 15.9134C14.6942 14.7859 14.0617 13.7409 12.9067 12.9709Z\" fill=\"currentColor\"/><path d=\"M18.3242 6.7285C18.4708 8.50684 17.2058 10.0652 15.455 10.276C15.4458 10.276 15.4458 10.276 15.4367 10.276H15.4092C15.3542 10.276 15.2992 10.276 15.2533 10.2943C14.3642 10.3402 13.5483 10.056 12.9342 9.5335C13.8783 8.69017 14.4192 7.42517 14.3092 6.05017C14.245 5.30767 13.9883 4.62934 13.6033 4.05184C13.9517 3.87767 14.355 3.76767 14.7675 3.731C16.5642 3.57517 18.1683 4.9135 18.3242 6.7285Z\" fill=\"currentColor\"/><path d=\"M20.1575 15.2072C20.0842 16.0964 19.5158 16.8664 18.5625 17.3889C17.6458 17.8931 16.4908 18.1314 15.345 18.1039C16.005 17.5081 16.39 16.7656 16.4633 15.9772C16.555 14.8406 16.0142 13.7497 14.9325 12.8789C14.3183 12.3931 13.6033 12.0081 12.8242 11.7239C14.85 11.1372 17.3983 11.5314 18.9658 12.7964C19.8092 13.4747 20.24 14.3272 20.1575 15.2072Z\" fill=\"currentColor\"/><g opacity=\"0\"></g></g></svg></svg>",
    team: "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\"><svg x=\"1\" y=\"1\" width=\"22\" height=\"22\" viewBox=\"0 0 22 22\" preserveAspectRatio=\"none\" overflow=\"visible\"><g><path d=\"M8.39667 9.96401C8.305 9.95484 8.195 9.95484 8.09417 9.96401C5.9125 9.89068 4.18 8.10318 4.18 5.90318C4.18 3.65734 5.995 1.83318 8.25 1.83318C10.4958 1.83318 12.32 3.65734 12.32 5.90318C12.3108 8.10318 10.5783 9.89068 8.39667 9.96401Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M15.0425 3.66682C16.8208 3.66682 18.2508 5.10599 18.2508 6.87516C18.2508 8.60766 16.8758 10.0193 15.1617 10.0835C15.0883 10.0743 15.0058 10.0743 14.9233 10.0835\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M3.81333 13.3468C1.595 14.8318 1.595 17.2518 3.81333 18.7277C6.33417 20.4143 10.4683 20.4143 12.9892 18.7277C15.2075 17.2427 15.2075 14.8227 12.9892 13.3468C10.4775 11.6693 6.34333 11.6693 3.81333 13.3468Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M16.8117 18.3332C17.4717 18.1957 18.095 17.9298 18.6083 17.5357C20.0383 16.4632 20.0383 14.694 18.6083 13.6215C18.1042 13.2365 17.49 12.9798 16.8392 12.8332\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><g opacity=\"0\"></g></g></svg></svg>",
  };

  const sectionOf = (path) => {
    const p = decodeURI(path);
    if (p.includes("/首页/")) return "首页";
    if (p.includes("/剧本/")) return "剧本";
    if (p.includes("/影视/")) return "影视";
    if (p.includes("/短视频/")) return "短视频";
    if (p.includes("/转绘/")) return "转绘";
    if (p.includes("/画布/")) return "画布";
    if (p.includes("/资产/")) return "资产";
    if (p.includes("/学院/")) return "学院";
    return "";
  };

  // 侧栏分区、菜单项、「AIGC 训练营」卡：<ty-sidebar> 与手机菜单 <ty-mobile-nav> 共用
  // NAV_ICONS 里有 mask / defs 的 id，同一页渲染第二份时要带 idSuffix，否则引用会落到隐藏的侧栏那份上
  const navGroup = (title, rows) => `<div class="sidebar__group" role="group"${title ? ` aria-label="${title}"` : ""}>${title ? `<p class="sidebar__group-title" aria-hidden="true">${title}</p>` : ""}${rows}</div>`;
  const navGroups = (active, { tip = true, idSuffix = "" } = {}) => {
    const svg = (key) => (idSuffix ? NAV_ICONS[key].replace(/(id="|href="#|url\(#)([^")]+)/g, `$1$2-${idSuffix}`) : NAV_ICONS[key]);
    const item = ([label, name, href]) => {
      const on = label === active;
      const attrs = `class="nav${on ? " is-on" : ""}"${on ? ' aria-current="page"' : ""}${tip ? ` data-tip="${label}"` : ""}`;
      const inner = `<i class="nav__icon" aria-hidden="true">${svg(name)}${svg(`${name}-on`)}</i><span class="nav__label">${label}</span>`;
      return href
        ? `<a ${attrs} href="${href}">${inner}</a>`
        : `<button type="button" ${attrs}>${inner}</button>`;
    };
    return NAV.map(([title, list]) => navGroup(title, list.map(item).join(""))).join("");
  };
  const courseCard = (id, role = "dialog") => `<button type="button" class="course" aria-label="AIGC 训练营，从入门到变现" aria-expanded="false" aria-controls="${id}">
            <span class="course__icon" aria-hidden="true"><img src="${COURSE_BOOK}" alt="" /><span class="course__go">${icon("i-chevron-r")}</span><span class="course__live">直播</span></span>
            <span class="course__text" aria-hidden="true"><b>AIGC 训练营</b><small>从入门到变现</small></span>
            <span class="course__new" aria-hidden="true">NEW</span>
          </button>
          <div class="course-qr" id="${id}" role="${role}" aria-label="扫码加入公开课学习群">
            <img class="course-qr__code" src="${COURSE_QR}" alt="扫码加入公开课学习群" />
            <p class="course-qr__text"><span>${icon("i-wechat")}扫码加入公开课学习群</span><span>听课赢积分</span></p>
          </div>`;

  let navTip;
  const showNavTip = (btn) => {
    const folded = document.documentElement.classList.contains("is-sidebar-folded");
    if (!btn.dataset.tip || (btn.classList.contains("nav") && !folded)) return hideNavTip();
    if (!navTip) {
      navTip = document.createElement("div");
      navTip.className = "nav-tip";
      navTip.setAttribute("role", "tooltip");
      navTip.id = "nav-tip";
      document.body.append(navTip);
    }
    const r = btn.getBoundingClientRect();
    navTip.textContent = btn.dataset.tip;
    navTip.style.left = `${r.right + 7}px`;
    navTip.style.top = `${r.top + r.height / 2}px`;
    navTip.classList.add("is-on");
    btn.setAttribute("aria-describedby", navTip.id);
  };
  const hideNavTip = () => navTip?.classList.remove("is-on");

  // 顶部活动条（原首页活动条）：有侧栏的一级页由 <ty-sidebar> 补到顶栏上方，换页不消失
  const ANN_CLOSED = "ty-announce-closed", ANN_SEEN = "ty-announce-seen", ANN_END = "ty-announce-deadline";
  const ANN_SPAN = ((2 * 24 + 5) * 3600 + 53 * 60 + 14) * 1000;
  const session = (k, v) => { try { return v === undefined ? sessionStorage.getItem(k) : sessionStorage.setItem(k, v); } catch { return null; } };
  customElements.define("ty-announcement", class extends AppElement {
    render() {
      if (session(ANN_CLOSED) === "1") return this.remove();
      this.classList.add("announcement-slot");
      if (session(ANN_SEEN) !== "1") { this.classList.add("is-intro"); session(ANN_SEEN, "1"); }
      // 光晕飘动、体验券晃动按当前时间接着上一页的进度播，换页不从头开始
      const now = Date.now();
      this.style.setProperty("--announce-flow-delay", `${-(now % 24000)}ms`);
      this.style.setProperty("--announce-sweep-delay", `${-(now % 6000)}ms`);
      const unit = (k) => `<div class="announcement__unit" data-key="${k}"><span>00</span></div>`;
      const colon = `<span class="announcement__colon" aria-hidden="true">:</span>`;
      this.innerHTML = `<aside class="announcement" aria-label="体验版限时试用活动">
        <span class="announcement__art" aria-hidden="true">${icon("i-coupon")}</span>
        <p class="announcement__copy"><span class="announcement__title">体验版限时试用</span><span class="announcement__divider" aria-hidden="true"></span><span class="announcement__body">专属特权即将失效，<span class="announcement__price">16.8</span> 元享 7 天会员特权，<strong>仅限本次</strong>！</span></p>
        <div class="announcement__countdown" role="timer" aria-label="剩余时间"><span class="announcement__label">仅剩</span>${unit("d")}<span class="announcement__day">天</span>${["h", "m", "s"].map(unit).join(colon)}</div>
        <button class="announcement__go" type="button">立即开通${icon("i-arrow-right", 14)}</button>
        <button class="announcement__close" type="button" aria-label="关闭">${icon("i-close")}</button>
      </aside>`;
      this.querySelector(".announcement__close").addEventListener("click", () => { this.classList.add("is-closed"); session(ANN_CLOSED, "1"); });
      this.querySelector(".announcement").addEventListener("click", (event) => { if (!event.target.closest(".announcement__close")) location.href = VIP; });
      let end = 0;
      try { end = Number(localStorage.getItem(ANN_END)) || 0; } catch {}
      if (end <= Date.now()) { end = Date.now() + ANN_SPAN; try { localStorage.setItem(ANN_END, String(end)); } catch {} }
      const units = Object.fromEntries([...this.querySelectorAll(".announcement__unit")].map((el) => [el.dataset.key, el]));
      const last = {};
      const set = (k, v, flip) => {
        if (last[k] === v) return;
        last[k] = v;
        units[k].firstElementChild.textContent = v;
        if (!flip) return;
        units[k].classList.remove("is-flipping");
        void units[k].offsetWidth;
        units[k].classList.add("is-flipping");
      };
      const pad = (n) => String(n).padStart(2, "0");
      const tick = (flip = true) => {
        const left = Math.max(0, end - Date.now()), t = Math.floor(left / 1000);
        set("d", pad(Math.floor(t / 86400)), flip); set("h", pad(Math.floor(t / 3600) % 24), flip); set("m", pad(Math.floor(t / 60) % 60), flip); set("s", pad(t % 60), flip);
        if (left > 0) this.timer = setTimeout(tick, 1000 - (left % 1000));
      };
      tick(false);
    }
    disconnectedCallback() { clearTimeout(this.timer); }
  });
  const ensureAnnouncement = () => {
    if (decodeURI(location.pathname).includes("/基座/") || document.querySelector("ty-announcement, .announcement-slot")) return;
    const header = document.querySelector("body > ty-header");
    if (header) header.before(document.createElement("ty-announcement"));
  };

  customElements.define("ty-sidebar", class extends AppElement {
    // 顶栏上方有公告条时，侧栏从公告条下沿开始；按公告条自身高度算，不随页面滚动变化，公告收起后贴顶
    connectedCallback() {
      super.connectedCallback();
      if (!this.isConnected || this.topObserver) return;
      // 顶栏已解析时当场插入公告条，首帧就带着它，内容区和侧栏不会在首帧后再往下跳
      if (document.querySelector("body > ty-header") || document.readyState !== "loading") ensureAnnouncement();
      else document.addEventListener("DOMContentLoaded", ensureAnnouncement, { once: true });
      // 顶栏上方的公告条等区块插入、收起都会改变 body 高度，据此重算侧栏起点
      const place = () => {
        const header = document.querySelector("body > ty-header, body > ty-oc-top");
        let top = 0;
        for (let el = header?.previousElementSibling; el; el = el.previousElementSibling) {
          if (el !== this && !["fixed", "absolute"].includes(getComputedStyle(el).position)) top += el.getBoundingClientRect().height;
        }
        this.style.setProperty("--sidebar-top", `${top}px`);
      };
      this.topObserver = new ResizeObserver(place);
      this.topObserver.observe(document.body);
      place();
    }
    disconnectedCallback() {
      this.topObserver?.disconnect();
      this.topObserver = null;
    }
    render() {
      // 业务二级页不展示全局导航；组件库未标记层级，仍可展示示例。
      if (document.documentElement.dataset.pageLevel === "secondary") {
        this.remove();
        return;
      }
      const active = this.getAttribute("active") || sectionOf(location.pathname);
      const root = document.documentElement;
      root.classList.add("has-sidebar");
      root.classList.toggle("is-sidebar-folded", readFolded());
      this.classList.add("sidebar");
      if (this.hasAttribute("solo")) this.classList.add("is-solo");
      this.setAttribute("role", "navigation");
      this.setAttribute("aria-label", "主导航");
      const groups = navGroups(active);
      // 顶部：展开时左 logo 右收起钮；收起后只剩 logo 标，悬停变成展开图标。底部固定「AIGC 训练营」入口，悬停出学习群二维码
      this.innerHTML = `<div class="sidebar__head">
          <a class="sidebar__logo" href="${HOME}" aria-label="跳跃视界首页"><img src="${LOGO}" alt="跳跃视界" /></a>
          <button type="button" class="sidebar__fold" data-tip="收起侧边栏" aria-label="收起侧边栏" aria-expanded="true" data-sidebar-toggle>${icon("i-fold", 18)}</button>
          <button type="button" class="sidebar__mark" data-tip="展开侧边栏" aria-label="展开侧边栏" aria-expanded="false" data-sidebar-toggle><img src="${LOGO_MARK}" alt="" />${icon("i-unfold", 18)}</button>
        </div>
        <div class="sidebar__nav">${groups}</div>
        <div class="sidebar__course">
          ${courseCard("sidebar-course-qr")}
        </div>`;
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("sidebar-ready")));
      // 悬停菜单项时预取目标页，点下去少等一次网络
      if (HTMLScriptElement.supports?.("speculationrules") && !document.getElementById("sidebar-prefetch")) {
        const rules = document.createElement("script");
        rules.type = "speculationrules";
        rules.id = "sidebar-prefetch";
        rules.textContent = JSON.stringify({ prefetch: [{ where: { selector_matches: ".sidebar a.nav" }, eagerness: "moderate" }] });
        document.head.append(rules);
      }
      const setFolded = (folded, byKey) => {
        root.classList.toggle("is-sidebar-folded", folded);
        try { localStorage.setItem(FOLD_KEY, folded ? "1" : "0"); } catch {}
        hideNavTip();
        // 键盘操作时焦点跟到另一个切换钮上，鼠标点击不抢焦点
        if (byKey) requestAnimationFrame(() => this.querySelector(folded ? ".sidebar__mark" : ".sidebar__fold")?.focus({ preventScroll: true }));
      };
      const course = this.querySelector(".sidebar__course");
      const courseBtn = course.querySelector(".course");
      const setCourse = (open) => {
        course.classList.toggle("is-open", open);
        courseBtn.setAttribute("aria-expanded", String(open));
      };
      courseBtn.addEventListener("click", () => setCourse(!course.classList.contains("is-open")));
      document.addEventListener("pointerdown", (event) => { if (!course.contains(event.target)) setCourse(false); });
      course.addEventListener("focusout", (event) => { if (!course.contains(event.relatedTarget)) setCourse(false); });
      course.addEventListener("keydown", (event) => { if (event.key === "Escape") { setCourse(false); courseBtn.focus(); } });
      this.addEventListener("click", (event) => {
        if (event.target.closest("[data-sidebar-toggle]")) return setFolded(!root.classList.contains("is-sidebar-folded"), event.detail === 0);
        const btn = event.target.closest(".nav");
        if (!btn) return;
        hideNavTip();
        if (btn.tagName === "A") {
          if (btn.classList.contains("is-on")) event.preventDefault();
          return;
        }
        this.querySelectorAll(".nav").forEach((b) => {
          b.classList.toggle("is-on", b === btn);
          b.toggleAttribute("aria-current", b === btn);
        });
      });
      this.addEventListener("pointerover", (event) => {
        const btn = event.target.closest("[data-tip]");
        if (btn) showNavTip(btn); else hideNavTip();
      });
      this.addEventListener("pointerleave", hideNavTip);
      this.addEventListener("focusin", (event) => {
        const btn = event.target.closest("[data-tip]");
        if (btn?.matches(":focus-visible")) showNavTip(btn);
      });
      this.addEventListener("focusout", hideNavTip);
      this.querySelector(".sidebar__nav").addEventListener("scroll", hideNavTip, { passive: true });
    }
  });

  // 顶栏演示登录：每次新打开网站（新的标签页会话）都先回到已登录，不管上次是什么状态；点头像可退出登录，退出后本次会话里各页都显示「登录」按钮；
  // 各页顶栏共用 localStorage ty-login，?login=0 / ?login=1 切换
  if (!window.TyLogin) {
    const loginParam = new URLSearchParams(location.search).get("login");
    try {
      if (!sessionStorage.getItem("ty-login-session")) {
        sessionStorage.setItem("ty-login-session", "1");
        localStorage.setItem("ty-login", "1");
      }
    } catch {}
    if (loginParam === "0" || loginParam === "1") localStorage.setItem("ty-login", loginParam);
    const loggedIn = () => localStorage.getItem("ty-login") !== "0";
    const sync = () => {
      document.querySelectorAll('.avatar[aria-label="我的"]').forEach((avatar) => {
        let button = avatar.nextElementSibling?.matches("[data-header-login]") ? avatar.nextElementSibling : null;
        if (!button) {
          avatar.insertAdjacentHTML("afterend", '<button type="button" class="btn btn--primary header__login" data-header-login>登录</button>');
          button = avatar.nextElementSibling;
        }
        avatar.style.display = loggedIn() ? "" : "none";
        button.style.display = loggedIn() ? "none" : "";
      });
      document.querySelectorAll("ty-header").forEach((header) => header.fit?.());
    };
    const switchLogin = (state) => {
      localStorage.setItem("ty-login", state);
      sessionStorage.removeItem("ty-popup-shown");
      const url = new URL(location.href);
      url.searchParams.delete("login");
      location.replace(url);
    };
    let menu;
    const openMenu = (avatar) => {
      if (!menu) {
        menu = document.createElement("div");
        menu.className = "dropdown__menu dropdown__menu--actions";
        menu.popover = "auto";
        menu.setAttribute("role", "menu");
        menu.innerHTML = `<button type="button" role="menuitem" class="dropdown__option" data-logout><svg class="i dropdown__icon"><use href="#i-log-out" /></svg>退出登录</button>`;
        menu.querySelector("[data-logout]").addEventListener("click", () => switchLogin("0"));
        document.body.append(menu);
      }
      menu.showPopover();
      const box = avatar.getBoundingClientRect();
      menu.style.top = `${box.bottom + 8}px`;
      menu.style.left = `${box.right - menu.getBoundingClientRect().width}px`;
    };
    document.addEventListener("click", (event) => {
      if (event.target.closest("[data-header-login]")) return switchLogin("1");
      const avatar = event.target.closest('.avatar[aria-label="我的"]');
      if (avatar) openMenu(avatar);
    });
    const later = () => requestAnimationFrame(sync);
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", later, { once: true }); else later();
    ["ty-header", "ty-oc-top"].forEach((tag) => customElements.whenDefined(tag).then(later));
    window.TyLogin = { loggedIn, sync, login: () => { localStorage.setItem("ty-login", "1"); sync(); }, logout: () => switchLogin("0") };
    // 手机底部登录抽屉（ty-benefit-dialog）提交成功也记为已登录
    document.addEventListener("mobile-login", () => window.TyLogin.login());
  }

  // 手机菜单 <ty-mobile-nav>：放进页面的手机顶栏，渲染「菜单」按钮 + 左侧抽屉
  // 抽屉内容全部取自网页版：顶栏（头像、积分、开通会员、通知、HEADER_LINKS）+ 侧栏（NAV 分区、AIGC 训练营）
  // 抽屉挂到 body 下，页面顶栏的样式不会带进来；移到桌面宽度、按钮被隐藏时自动收起
  let mnavSeq = 0;
  customElements.define("ty-mobile-nav", class extends AppElement {
    render() {
      const id = `mnav-${++mnavSeq}`;
      const active = this.getAttribute("active") || sectionOf(location.pathname);
      const extra = {};
      HEADER_LINKS.forEach((link) => {
        const qrId = `${id}-qr-${link.qr}`;
        const row = `<button type="button" class="nav${link.tone ? ` nav--${link.tone}` : ""}"${link.qr ? ` aria-expanded="false" aria-controls="${qrId}"` : ""}><i class="nav__icon" aria-hidden="true">${icon(link.icon, 20)}</i><span class="nav__label">${link.label}</span>${link.badge ? `<span class="nav__badge">${link.badge}</span>` : ""}</button>`;
        (extra[link.group] ||= []).push(link.qr ? `<div class="mnav__qr">${row}<div class="hqr__card" id="${qrId}" role="region" aria-label="${link.label}二维码">${qrCard(link.qr)}</div></div>` : row);
      });
      (extra["福利"] ||= []).push(`<div class="mnav__course">${courseCard(`${id}-course`, "region")}</div>`);
      this.innerHTML = `<button type="button" class="mnav__trigger" aria-label="打开菜单" aria-haspopup="dialog" aria-expanded="false" aria-controls="${id}">${icon("i-menu", 22)}</button>`;
      this.trigger = this.firstElementChild;
      this.dialog = document.createElement("dialog");
      this.dialog.className = "mnav";
      this.dialog.id = id;
      this.dialog.setAttribute("aria-label", "菜单");
      this.dialog.innerHTML = `<div class="mnav__panel">
          <div class="mnav__head">
            <button type="button" class="mnav__icon-btn" aria-label="关闭菜单" data-mnav-close>${icon("i-close", 22)}</button>
            <a class="mnav__logo" href="${HOME}" aria-label="跳跃视界首页"><img src="${LOGO}" alt="跳跃视界" /></a>
            <button type="button" class="mnav__icon-btn" aria-label="通知">${icon("i-bell", 20)}</button>
          </div>
          <div class="mnav__body">
            <section class="mnav__account" aria-label="账号与权益"></section>
            <nav class="mnav__nav" aria-label="主导航">${navGroups(active, { tip: false, idSuffix: id })}${Object.entries(extra).map(([title, rows]) => navGroup(title, rows.join(""))).join("")}</nav>
          </div>
        </div>`;
      document.body.append(this.dialog);
      this.account = this.dialog.querySelector(".mnav__account");
      this.renderAccount();

      this.trigger.addEventListener("click", () => this.open());
      this.dialog.addEventListener("cancel", (event) => { event.preventDefault(); this.close(); });
      this.dialog.addEventListener("click", (event) => {
        const target = event.target;
        if (target === this.dialog || target.closest("[data-mnav-close]")) return this.close();
        if (target.closest("[data-mnav-logout]")) return window.TyLogin?.logout();
        const qrRow = target.closest(".mnav__qr > .nav");
        if (qrRow) {
          const open = qrRow.getAttribute("aria-expanded") !== "true";
          if (open) syncQrAccount(qrRow.parentElement);
          qrRow.setAttribute("aria-expanded", String(open));
          qrRow.parentElement.classList.toggle("is-open", open);
          return;
        }
        const course = target.closest(".mnav__course .course");
        if (course) {
          const open = course.getAttribute("aria-expanded") !== "true";
          course.setAttribute("aria-expanded", String(open));
          course.parentElement.classList.toggle("is-open", open);
          return;
        }
        // 点当前页只收起抽屉；其余链接正常跳转，抽屉随页面离开（pagehide 时收起，返回时不会还开着）
        if (target.closest("a.nav.is-on")) { event.preventDefault(); this.close(); }
      });
      window.addEventListener("resize", () => { if (this.dialog.open && !this.trigger.getClientRects().length) this.close(true); });
      window.addEventListener("pagehide", () => this.close(true));
    }
    // 登录 / 注册走手机顶栏的「免费使用」，菜单里不放；已登录才显示头像和退出登录
    renderAccount() {
      const user = window.TyLogin?.loggedIn()
        ? `<div class="mnav__user"><span class="mnav__avatar">${icon("i-user", 20)}</span><span class="mnav__user-text">我的</span><button type="button" class="mnav__logout" data-mnav-logout>${icon("i-log-out", 14)}退出登录</button></div>`
        : "";
      this.account.innerHTML = `${user}
        <div class="mnav__wallet">
          <a class="mnav__wallet-part" href="${POINTS}"><span class="mnav__wallet-label"><svg class="i wallet__icon--spark" width="16" height="16"><use href="#i-spark" /></svg>积分</span><b class="mnav__wallet-value">${WALLET.points}</b></a>
          <a class="mnav__wallet-part" href="${VIP}"><span class="mnav__wallet-label mnav__wallet-label--vip"><svg class="i wallet__icon--vip" width="16" height="16"><use href="#i-crown" /></svg>${WALLET.vip}</span><span class="wallet__tag"><span>${WALLET.tag}</span></span></a>
        </div>`;
    }
    open() {
      this.token = (this.token || 0) + 1;
      if (!this.dialog.open) {
        // 每次从顶部、二维码收起的状态打开
        this.renderAccount();
        const course = this.dialog.querySelector(".mnav__course");
        course.classList.remove("is-open");
        course.querySelector(".course").setAttribute("aria-expanded", "false");
        this.dialog.querySelectorAll(".mnav__qr").forEach((qr) => {
          qr.classList.remove("is-open");
          qr.firstElementChild.setAttribute("aria-expanded", "false");
        });
        this.previousOverflow = document.documentElement.style.overflow;
        document.documentElement.style.overflow = "hidden";
        this.dialog.showModal();
        this.dialog.querySelector(".mnav__body").scrollTop = 0;
        void this.dialog.offsetWidth;
      }
      this.dialog.classList.add("is-open");
      this.trigger.setAttribute("aria-expanded", "true");
    }
    async close(instant = false) {
      if (!this.dialog.open) return;
      const token = (this.token = (this.token || 0) + 1);
      this.dialog.classList.remove("is-open");
      this.trigger.setAttribute("aria-expanded", "false");
      // 只等遮罩和抽屉自身的过渡；训练营头像的呼吸动画是无限循环，不能一起等
      if (!instant) await Promise.all([this.dialog, this.dialog.firstElementChild].flatMap((el) => el.getAnimations()).map((animation) => animation.finished.catch(() => {})));
      if (token !== this.token || !this.dialog.open) return;
      this.dialog.close();
      document.documentElement.style.overflow = this.previousOverflow;
      if (!instant) this.trigger.focus({ preventScroll: true });
    }
  });

  // 手机顶栏 <ty-mobile-header>：左菜单 + logo，右「领取权益」「免费使用」；两个按钮打开手机底部抽屉 <ty-benefit-dialog>
  // 页面没放抽屉就补一个，组件第一次用到时才加载
  const openBenefit = async (view) => {
    if (!matchMedia("(max-width: 767px)").matches) return;
    let dialog = document.querySelector("ty-benefit-dialog");
    if (!dialog) {
      dialog = document.createElement("ty-benefit-dialog");
      dialog.setAttribute("wechat-id", "123456");
      document.body.append(dialog);
    }
    if (!customElements.get("ty-benefit-dialog")) import(new URL("组件/benefit-dialog.js?v=34", BASE).href);
    await customElements.whenDefined("ty-benefit-dialog");
    dialog[view]();
  };
  customElements.define("ty-mobile-header", class extends AppElement {
    render() {
      const active = this.getAttribute("active");
      this.classList.add("mobile-header");
      this.setAttribute("role", "banner");
      this.setAttribute("aria-label", "手机导航");
      this.innerHTML = `<div><ty-mobile-nav${active ? ` active="${escText(active)}"` : ""}></ty-mobile-nav><a href="${HOME}" aria-label="跳跃视界首页"><img src="${LOGO}" width="102" height="27" alt="跳跃视界" /></a></div>
        <div><button type="button" class="hbtn" data-benefit="open">领取权益</button><button type="button" class="btn btn--primary" data-benefit="openLogin">免费使用</button></div>`;
      this.addEventListener("click", (event) => {
        const button = event.target.closest("[data-benefit]");
        if (button) openBenefit(button.dataset.benefit);
      });
    }
  });

  // 右下角 Vimo（三只 IP）+ 点开的跳跃AI 对话面板：全站页面都挂（含只用外壳的旧基座页面），交互跟首页一样
  // 自己引了的页面（首页、剧本编辑器）不重复挂；中控台、多轨编辑器这类工作台不挂；?vimo=0 / 1 开关跟首页共用
  const loadVimo = () => {
    const path = decodeURI(location.pathname);
    if (window.top !== window) return;
    if (/剧本-编辑器|中控台|多轨编辑器/.test(path) || path.includes("/基座/")) return;
    if (document.querySelector('script[src*="IP预览.js"], script[src*="IP%E9%A2%84%E8%A7%88.js"]') || window.IPCHAT_CONFIG) return;
    try {
      const flag = new URLSearchParams(location.search).get("vimo");
      if (flag === "1" || flag === "0") localStorage.setItem("ty-vimo", flag);
      if (localStorage.getItem("ty-vimo") === "0") return;
    } catch {}
    // 对话面板的下拉要 <ty-dropdown>：只用外壳、又没引旧基座脚本的页面（画布、视频详情）没有它；旧基座注册过的（原片）不能重复注册
    if (SHELL_ONLY && !customElements.get("ty-dropdown")) defineDropdown();
    const at = (file) => new URL(`../首页/${file}`, BASE).href;
    for (const href of ["首页-IP预览.css?v=24-one", "首页-IP对话.css?v=78-box"]) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = at(href);
      document.head.append(link);
    }
    for (const src of ["首页-IP预览.js?v=28-site", "首页-IP对话-问答.js?v=2", "首页-IP对话.js?v=64-lvl"]) {
      const script = document.createElement("script");
      script.src = at(src);
      script.async = false;
      document.head.append(script);
    }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", loadVimo, { once: true });
  else loadVimo();

  // 本图标集包含旧基座的全部图标，先注入，<ty-projects> 等共享组件在旧基座页面也能取到图标
  if (SHELL_ONLY) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ensureSprite, { once: true });
    else ensureSprite();
    return;
  }

  let selectSeq = 0;

  customElements.define("ty-select", class extends HTMLElement {
    connectedCallback() {
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => this.connectedCallback(), { once: true });
        return;
      }
      if (this.select) return;
      this.select = this.querySelector("select");
      if (!this.select) return;
      const id = `ty-select-${++selectSeq}`;

      this.select.hidden = true;
      this.select.tabIndex = -1;
      this.classList.add("select");
      this.tabIndex = 0;
      this.setAttribute("role", "combobox");
      this.setAttribute("aria-haspopup", "listbox");
      this.setAttribute("aria-expanded", "false");
      this.setAttribute("aria-controls", `${id}-menu`);

      this.valueEl = document.createElement("span");
      this.valueEl.className = "select__value";
      this.select.after(this.valueEl);

      this.menu = document.createElement("div");
      this.menu.className = "select__menu";
      this.menu.id = `${id}-menu`;
      this.menu.setAttribute("role", "listbox");
      this.append(this.menu);

      this.sync();
      this.select.addEventListener("change", () => this.sync());
      new MutationObserver(() => this.sync()).observe(this.select, { attributes: true, attributeFilter: ["disabled"] });

      this.addEventListener("click", (event) => {
        const option = event.target.closest(".select__option");
        if (option) return option.getAttribute("aria-disabled") === "true" ? undefined : this.choose(Number(option.dataset.index));
        if (!this.menu.contains(event.target)) this.toggle();
      });
      this.addEventListener("keydown", (event) => this.onKey(event));
      this.onOutside = (event) => { if (!event.composedPath().includes(this)) this.close(); };
      document.addEventListener("pointerdown", this.onOutside);
    }

    disconnectedCallback() {
      document.removeEventListener("pointerdown", this.onOutside);
    }

    get options() {
      return [...this.select.options];
    }

    sync() {
      const current = this.select.selectedOptions[0];
      const empty = !current || current.disabled;
      const disabled = this.select.disabled;
      this.valueEl.textContent = current ? current.textContent : "";
      this.classList.toggle("is-placeholder", empty);
      this.classList.toggle("is-disabled", disabled);
      this.tabIndex = disabled ? -1 : 0;
      if (disabled) {
        this.setAttribute("aria-disabled", "true");
        this.close();
      } else this.removeAttribute("aria-disabled");
      this.menu.innerHTML = this.options.map((o, i) => o.disabled && !o.getAttribute("value") ? "" : `
        <div class="select__option" role="option" id="${this.menu.id}-${i}" data-index="${i}" aria-selected="${o.selected && !empty}"${o.disabled ? ' aria-disabled="true"' : ""}>${o.dataset.icon ? icon(`i-${o.dataset.icon}`) : ""}${o.textContent}</div>`).join("");
    }

    get items() {
      return [...this.menu.querySelectorAll(".select__option:not([aria-disabled='true'])")];
    }

    place() {
      this.classList.remove("is-up");
      let el = this.parentElement || this.getRootNode().host;
      while (el && !/(auto|scroll|hidden|clip)/.test(getComputedStyle(el).overflowY)) el = el.parentElement || el.getRootNode().host;
      const area = el ? el.getBoundingClientRect() : { top: 0, bottom: innerHeight };
      const box = this.getBoundingClientRect();
      const need = this.menu.offsetHeight + 4;
      const below = Math.min(area.bottom, innerHeight) - box.bottom;
      const above = box.top - Math.max(area.top, 0);
      if (below < need && above > below) this.classList.add("is-up");
    }

    choose(index) {
      if (this.select.selectedIndex !== index) {
        this.select.selectedIndex = index;
        this.select.dispatchEvent(new Event("change", { bubbles: true }));
      }
      this.close();
      this.focus();
    }

    open() {
      if (this.select.disabled) return;
      document.querySelectorAll("ty-select.is-open").forEach((el) => el !== this && el.close());
      this.classList.add("is-open");
      this.setAttribute("aria-expanded", "true");
      this.place();
      this.highlight(this.select.selectedIndex);
    }

    close() {
      this.classList.remove("is-open");
      this.setAttribute("aria-expanded", "false");
      this.removeAttribute("aria-activedescendant");
    }

    toggle() {
      this.classList.contains("is-open") ? this.close() : this.open();
    }

    highlight(index) {
      const items = this.items;
      const target = items.find((el) => Number(el.dataset.index) === index) || items[0];
      items.forEach((el) => el.classList.toggle("is-active", el === target));
      if (!target) return;
      this.setAttribute("aria-activedescendant", target.id);
      // 只滚菜单自身：scrollIntoView 会连带滚动弹窗等外层容器
      const menu = this.menu;
      const top = target.offsetTop;
      if (top < menu.scrollTop) menu.scrollTop = top;
      else if (top + target.offsetHeight > menu.scrollTop + menu.clientHeight) menu.scrollTop = top + target.offsetHeight - menu.clientHeight;
    }

    onKey(event) {
      const isOpen = this.classList.contains("is-open");
      const items = this.items;
      const active = items.findIndex((el) => el.classList.contains("is-active"));
      if (event.key === "Escape") return this.close();
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (!isOpen) return this.open();
        const next = Math.min(items.length - 1, Math.max(0, active + (event.key === "ArrowDown" ? 1 : -1)));
        return this.highlight(Number(items[next].dataset.index));
      }
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (isOpen && items[active]) return this.choose(Number(items[active].dataset.index));
        return this.open();
      }
      if (event.key === "Tab") this.close();
    }
  });

  // 轻量下拉：<ty-dropdown label="分组标题" icon="选项图标 id" trigger-icon="触发器图标 id">里放原生 select；选中后在 select 上派发 change
  // 写成函数声明：只用外壳的页面执行不到这里，loadVimo 要提前调用
  function defineDropdown() {
    let dropdownSeq = 0;

    customElements.define("ty-dropdown", class extends HTMLElement {
      connectedCallback() {
        if (document.readyState === "loading") {
          document.addEventListener("DOMContentLoaded", () => this.connectedCallback(), { once: true });
          return;
        }
        if (this.select) return;
        this.select = this.querySelector("select");
        if (!this.select) return;
        ensureSprite();
        const id = `ty-dropdown-${++dropdownSeq}`;
        const label = this.getAttribute("label");
        const name = this.select.getAttribute("aria-label") || label || "";
        const triggerIcon = this.getAttribute("trigger-icon");

        this.select.hidden = true;
        this.select.tabIndex = -1;
        this.classList.add("dropdown");
        this.insertAdjacentHTML("beforeend", `
          <button type="button" class="dropdown__trigger" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}">
            ${triggerIcon ? `<svg class="i dropdown__lead"><use href="#i-${triggerIcon}" /></svg>` : ""}<span class="dropdown__value"></span><svg class="i dropdown__arrow"><use href="#i-chevron" /></svg>
          </button>
          <div class="dropdown__menu" id="${id}">
            ${label ? `<p class="dropdown__label">${label}</p>` : ""}
            <ul class="dropdown__list" role="listbox"${name ? ` aria-label="${name}"` : ""}></ul>
          </div>`);
        this.trigger = this.querySelector(".dropdown__trigger");
        this.valueEl = this.querySelector(".dropdown__value");
        this.list = this.querySelector(".dropdown__list");

        this.sync();
        this.select.addEventListener("change", () => this.sync());
        this.trigger.addEventListener("click", () => this.toggle(!this.classList.contains("is-open")));
        this.list.addEventListener("click", (event) => {
          const option = event.target.closest(".dropdown__option");
          if (option) this.choose(Number(option.dataset.index));
        });
        this.addEventListener("keydown", (event) => this.onKey(event));
        this.onOutside = (event) => { if (!this.contains(event.target)) this.toggle(false); };
        document.addEventListener("pointerdown", this.onOutside);
      }

      disconnectedCallback() {
        document.removeEventListener("pointerdown", this.onOutside);
      }

      get options() {
        return [...this.list.querySelectorAll(".dropdown__option")];
      }

      sync() {
        const itemIcon = this.getAttribute("icon");
        const lead = (id) => id ? `<svg class="i dropdown__icon"><use href="#i-${id}" /></svg>` : "";
        this.list.innerHTML = [...this.select.options].map((o, i) => o.disabled ? "" : `
          <li><button type="button" class="dropdown__option" role="option" data-index="${i}" aria-selected="${o.selected}">
            ${lead(o.dataset.icon || itemIcon)}<span>${o.textContent}</span><svg class="i dropdown__check"><use href="#i-check" /></svg>
          </button></li>`).join("");
        const picked = this.select.selectedOptions[0];
        this.valueEl.textContent = picked?.dataset.label || picked?.textContent || "";
        if (this.getAttribute("trigger-icon") === "selected") this.querySelector(".dropdown__lead use")?.setAttribute("href", `#i-${picked?.dataset.icon || itemIcon}`);
      }

      choose(index) {
        if (this.select.selectedIndex !== index) {
          this.select.selectedIndex = index;
          this.select.dispatchEvent(new Event("change", { bubbles: true }));
        }
        this.toggle(false);
        this.trigger.focus();
      }

      toggle(open) {
        // 画布的帮助菜单也套了 <ty-dropdown>，但里面不放 select、没有 trigger，跳过
        if (open) document.querySelectorAll("ty-dropdown.is-open").forEach((el) => el !== this && el.trigger && el.toggle(false));
        this.classList.toggle("is-open", open);
        this.trigger.setAttribute("aria-expanded", String(open));
        if (open) (this.list.querySelector('[aria-selected="true"]') || this.options[0])?.focus();
      }

      onKey(event) {
        const open = this.classList.contains("is-open");
        if (event.key === "Escape" && open) {
          this.toggle(false);
          this.trigger.focus();
          return;
        }
        if (event.key === "Tab") return this.toggle(false);
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        if (!open) return this.toggle(true);
        const all = this.options;
        const i = all.indexOf(document.activeElement);
        all[(i + (event.key === "ArrowDown" ? 1 : -1) + all.length) % all.length].focus();
      }
    });
  }
  defineDropdown();

  // 紫色小标签：<ty-tag>New</ty-tag>，样式在 组件/tag.css
  customElements.define("ty-tag", class extends HTMLElement {});

  // 空状态：<ty-empty type="favorite">暂无收藏</ty-empty>，样式在 组件/empty.css
  customElements.define("ty-empty", class extends HTMLElement {});

  // 回到顶部：<ty-back-top></ty-back-top> 放在页面任意位置，滚过一屏才出现，点了滚回首屏（减少动态效果时直接跳）。样式在 组件/back-top.css
  customElements.define("ty-back-top", class extends HTMLElement {
    connectedCallback() {
      if (!this.btn) {
        this.innerHTML = `<button type="button" class="back-top" aria-label="回到顶部" title="回到顶部"><svg class="i" aria-hidden="true"><use href="#i-arrow-up-to-line" /></svg></button>`;
        this.btn = this.firstElementChild;
        this.sync = () => this.btn.classList.toggle("is-on", window.scrollY > window.innerHeight);
        this.btn.addEventListener("click", () => {
          const instant = matchMedia("(prefers-reduced-motion: reduce)").matches;
          window.scrollTo({ top: 0, behavior: instant ? "auto" : "smooth" });
        });
      }
      window.addEventListener("scroll", this.sync, { passive: true });
      window.addEventListener("resize", this.sync);
      this.sync();
    }
    disconnectedCallback() {
      window.removeEventListener("scroll", this.sync);
      window.removeEventListener("resize", this.sync);
    }
  });

  // 结尾特效：<ty-ending-effect checked>，勾选「添加结尾特效」+ 悬停「预览效果」播放演示视频（src / poster 可覆盖默认演示）。
  // 勾选变化在自身派发 change，读 checked；disabled 只禁用勾选。样式在 组件/ending-effect.css
  const ENDING_DEMO = new URL("assets/ending-effect/demo.mp4", BASE).href;
  const ENDING_POSTER = new URL("assets/ending-effect/demo.jpg", BASE).href;
  let endingSeq = 0;

  customElements.define("ty-ending-effect", class extends HTMLElement {
    static observedAttributes = ["checked", "disabled"];

    get checked() { return this.hasAttribute("checked"); }
    set checked(on) { this.toggleAttribute("checked", Boolean(on)); }
    get disabled() { return this.hasAttribute("disabled"); }
    set disabled(on) { this.toggleAttribute("disabled", Boolean(on)); }

    connectedCallback() {
      if (!this.box) this.render();
      this.sync();
    }

    disconnectedCallback() { this.hide(); }

    attributeChangedCallback() { if (this.box) this.sync(); }

    render() {
      const id = `ending-pop-${++endingSeq}`;
      this.innerHTML = `
        <button type="button" class="ending__check" role="checkbox"><span class="check" aria-hidden="true">${icon("i-check")}</span>添加结尾特效</button>
        <button type="button" class="ending__preview" aria-expanded="false" aria-controls="${id}">${icon("i-play")}预览效果</button>
        <div class="ending__pop" id="${id}" popover="manual">
          <video class="ending__video" src="${escText(this.getAttribute("src") || ENDING_DEMO)}" poster="${escText(this.getAttribute("poster") || ENDING_POSTER)}" muted loop playsinline preload="none" aria-label="结尾特效演示"></video>
          <ty-tag variant="overlay">效果预览</ty-tag>
        </div>`;
      this.box = this.querySelector(".ending__check");
      this.trigger = this.querySelector(".ending__preview");
      this.pop = this.querySelector(".ending__pop");
      this.video = this.querySelector("video");
      this.place = this.place.bind(this);
      this.outside = (e) => { if (!this.trigger.contains(e.target) && !this.pop.contains(e.target)) this.hide(); };
      // Esc 先收浮层；焦点在「预览效果」上时不再往外传，免得连弹窗一起关掉
      this.onKey = (e) => {
        if (e.key !== "Escape") return;
        if (document.activeElement === this.trigger) e.stopPropagation();
        this.hide();
      };
      // 触屏抬手也会触发 pointerleave，触屏改为点外面收起
      const later = (e) => {
        if (e.pointerType === "touch") return;
        clearTimeout(this.timer);
        this.timer = setTimeout(() => this.hide(), 120);
      };
      const keep = () => clearTimeout(this.timer);

      this.box.addEventListener("click", () => {
        this.checked = !this.checked;
        this.dispatchEvent(new Event("change", { bubbles: true }));
      });
      this.trigger.addEventListener("pointerenter", () => this.show());
      this.trigger.addEventListener("pointerleave", later);
      this.trigger.addEventListener("focus", () => this.show());
      this.trigger.addEventListener("blur", () => this.hide());
      this.trigger.addEventListener("click", () => this.show());
      this.pop.addEventListener("pointerenter", keep);
      this.pop.addEventListener("pointerleave", later);
    }

    sync() {
      this.box.setAttribute("aria-checked", String(this.checked));
      this.box.disabled = this.disabled;
    }

    show() {
      clearTimeout(this.timer);
      if (this.pop.matches(":popover-open")) return;
      this.pop.showPopover();
      this.trigger.setAttribute("aria-expanded", "true");
      this.place();
      this.video.currentTime = 0;
      this.video.play().catch(() => {});
      addEventListener("scroll", this.place, { capture: true, passive: true });
      addEventListener("resize", this.place);
      document.addEventListener("pointerdown", this.outside);
      document.addEventListener("keydown", this.onKey, true);
    }

    hide() {
      clearTimeout(this.timer);
      if (!this.pop) return;
      removeEventListener("scroll", this.place, { capture: true });
      removeEventListener("resize", this.place);
      document.removeEventListener("pointerdown", this.outside);
      document.removeEventListener("keydown", this.onKey, true);
      this.trigger.setAttribute("aria-expanded", "false");
      this.video.pause();
      if (this.pop.isConnected && this.pop.matches(":popover-open")) this.pop.hidePopover();
    }

    // 默认在「预览效果」上方居中，上方放不下改到下方；左右贴视口留边，箭头始终指向入口中点
    place() {
      const r = this.trigger.getBoundingClientRect();
      const { width, height } = this.pop.getBoundingClientRect();
      const css = getComputedStyle(this);
      const gap = parseFloat(css.getPropertyValue("--spacing-spacing-m")) || 12;
      const edge = parseFloat(css.getPropertyValue("--spacing-spacing-s")) || 8;
      const center = r.left + r.width / 2;
      const left = Math.min(Math.max(center - width / 2, edge), innerWidth - width - edge);
      const above = r.top - gap - height >= edge;
      this.pop.dataset.side = above ? "top" : "bottom";
      this.pop.style.left = `${left}px`;
      this.pop.style.top = `${above ? r.top - gap - height : r.bottom + gap}px`;
      this.pop.style.setProperty("--ending-arrow", `${center - left}px`);
    }
  });

  // 模型下拉：<ty-model-select drop="up"> 里放原生 select。
  // option：data-logo 图标地址（或 data-icon 图标 id），data-desc 悬停描述，data-tag 紫色小标签文案。选中后在 select 上派发 change。
  let modelSeq = 0;

  customElements.define("ty-model-select", class extends HTMLElement {
    connectedCallback() {
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => this.connectedCallback(), { once: true });
        return;
      }
      if (this.select) return;
      this.select = this.querySelector("select");
      if (!this.select) return;
      ensureSprite();
      const id = `ty-model-${++modelSeq}`;
      const name = this.select.getAttribute("aria-label") || "模型";

      this.select.hidden = true;
      this.select.tabIndex = -1;
      this.classList.add("mselect");
      if (this.getAttribute("drop") !== "down") this.classList.add("mselect--up");
      this.insertAdjacentHTML("beforeend", `
        <button type="button" class="mselect__trigger" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}">
          <img class="mselect__logo" alt="" hidden />
          <svg class="i mselect__lead" aria-hidden="true" hidden><use href="" /></svg>
          <span class="mselect__value"></span>
          <svg class="i mselect__chevron" aria-hidden="true"><use href="#i-chevron" /></svg>
        </button>
        <div class="mselect__menu" id="${id}" role="listbox" aria-label="${escText(name)}"></div>`);
      this.trigger = this.querySelector(".mselect__trigger");
      this.logo = this.querySelector(".mselect__logo");
      this.valueEl = this.querySelector(".mselect__value");
      this.menu = this.querySelector(".mselect__menu");

      this.sync();
      this.attributeChangedCallback();
      this.select.addEventListener("change", () => this.sync());
      this.trigger.addEventListener("click", () => this.toggle(!this.classList.contains("is-open")));
      this.menu.addEventListener("click", (event) => {
        const option = event.target.closest(".mselect__opt");
        if (option) this.choose(Number(option.dataset.index));
      });
      this.addEventListener("keydown", (event) => this.onKey(event));
      this.onOutside = (event) => { if (!this.contains(event.target)) this.close(); };
      document.addEventListener("pointerdown", this.onOutside);
    }

    disconnectedCallback() {
      document.removeEventListener("pointerdown", this.onOutside);
    }

    static get observedAttributes() { return ["disabled"]; }

    attributeChangedCallback() {
      if (!this.trigger) return;
      const off = this.hasAttribute("disabled");
      this.trigger.setAttribute("aria-disabled", String(off));
      if (off) this.close();
    }

    get options() {
      return [...this.menu.querySelectorAll(".mselect__opt")];
    }

    sync() {
      this.menu.innerHTML = [...this.select.options].map((o, i) => o.disabled ? "" : `
        <button type="button" class="mselect__opt${o.selected ? " is-on" : ""}" role="option" data-index="${i}" aria-selected="${o.selected}">
          ${o.dataset.logo ? `<span class="mselect__icon"><img src="${escText(o.dataset.logo)}" alt="" /></span>` : o.dataset.icon ? `<span class="mselect__icon">${icon(`i-${escText(o.dataset.icon)}`)}</span>` : ""}
          <span class="mselect__text"><span class="mselect__title"><span class="mselect__name">${escText(o.textContent)}</span>${o.dataset.tag ? `<ty-tag>${escText(o.dataset.tag)}</ty-tag>` : ""}</span>${o.dataset.desc ? `<span class="mselect__desc">${escText(o.dataset.desc)}</span>` : ""}</span>
          <span class="mselect__check">${o.selected ? icon("i-check") : ""}</span>
        </button>`).join("");
      const current = this.select.selectedOptions[0];
      this.valueEl.textContent = current ? current.textContent : "";
      if (this.hasAttribute("compact")) {
        this.trigger.setAttribute("aria-label", `${this.select.getAttribute("aria-label") || "模型"}：${current?.textContent || ""}`);
        this.trigger.title = current?.textContent || "";
      }
      this.logo.hidden = !current?.dataset.logo;
      if (current?.dataset.logo) this.logo.src = current.dataset.logo;
      const lead = this.querySelector(".mselect__lead");
      const showLead = !current?.dataset.logo && Boolean(current?.dataset.icon);
      lead.toggleAttribute("hidden", !showLead);
      if (showLead) lead.querySelector("use").setAttribute("href", `#i-${current.dataset.icon}`);
    }

    choose(index) {
      if (this.select.selectedIndex !== index) {
        this.select.selectedIndex = index;
        this.select.dispatchEvent(new Event("change", { bubbles: true }));
      }
      this.close();
      this.trigger.focus();
    }

    close() {
      this.toggle(false);
    }

    toggle(open) {
      if (open && this.hasAttribute("disabled")) return;
      if (open) {
        document.querySelectorAll("ty-model-select.is-open").forEach((el) => el !== this && el.close());
        document.querySelectorAll("[data-pop].is-open").forEach((pop) => {
          pop.classList.remove("is-open");
          pop.querySelector("[data-pop-toggle]")?.setAttribute("aria-expanded", "false");
        });
      }
      this.classList.toggle("is-open", open);
      this.trigger.setAttribute("aria-expanded", String(open));
      if (open) (this.menu.querySelector('[aria-selected="true"]') || this.options[0])?.focus();
    }

    onKey(event) {
      const open = this.classList.contains("is-open");
      if (event.key === "Escape" && open) {
        event.stopPropagation();
        this.close();
        this.trigger.focus();
        return;
      }
      if (event.key === "Tab") return this.close();
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      if (!open) return this.toggle(true);
      const all = this.options;
      const i = all.indexOf(document.activeElement);
      all[(i + (event.key === "ArrowDown" ? 1 : -1) + all.length) % all.length].focus();
    }
  });

  // 首页 Tab：tabs="video,mcn,work,drama,asset,script,ip,artist" 选哪些、几个；active 默认选中；soon 敬请期待的 Tab（soon="" 不显示）
  const tabImg = (name) => new URL(`assets/首页tab/${name}.jpg`, BASE).href;
  const mcnImg = (name) => new URL(`assets/首页tab/mcn/${name}.jpg?v=2`, BASE).href;
  const AVATAR = tabImg("avatar");
  const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));

  const FILTERS = {
    市场: ["全部", "国内", "海外"],
    受众: ["全部", "男频", "女频"],
    背景标签: ["全部", "古代", "现代", "未来", "架空"],
    主题标签: ["全部", "逆袭", "复仇", "甜宠", "悬疑", "权谋"],
    设定标签: ["全部", "穿越", "重生", "系统", "修仙"],
    状态: ["全部", "连载中", "已完结"],
    全部赛道: ["短剧", "漫剧", "广告", "MV", "电商"],
  };

  const DRAMA = [
    [1, "TikTok播放破300万"], [2, "海外热播"], [3, "播放 128 万"], [4, "本周新晋"], [5, "TikTok播放破300万"],
    [4, "完播率42%"], [5, "海外热播"], [1, "TikTok播放破300万"], [3, "本周新晋"], [2, "TikTok播放破300万"],
  ];
  const ASSET_KINDS = ["服装", "服装", "服装", "服装", "服装", "生物", "生物", "服装", "服装", "服装"];
  const SCRIPT_TAGS = ["男频", "玄幻", "脑洞", "重生", "穿越时空"];
  const MCN_CHIPS = ["全部", "生活日常", "搞笑体验", "美食生活", "旅行记录", "田园生活", "萌宠日常"];
  const CHIP_META = {
    video: {
      跃享百万AI创作者大赛: { tag: "大赛入围", desc: "创作者大赛 · 精选作品" },
      vlog: { tag: "生活记录", desc: "vlog · 真实日常" },
      剧情演绎: { tag: "剧情反转", desc: "剧情演绎 · 热门推荐" },
      影视综艺: { tag: "综艺切片", desc: "影视综艺 · 高能片段" },
      剧情搞笑: { tag: "搞笑精选", desc: "剧情搞笑 · 热门推荐" },
      影视娱乐: { tag: "娱乐热点", desc: "影视娱乐 · 话题精选" },
    },
    work: {
      精选画布: { desc: "精选画布 · 可复用模板" },
      教育生活: { desc: "教育生活 · 课堂场景" },
      专业影视: { desc: "专业影视 · 分镜成片" },
      声漫剧场: { desc: "声漫剧场 · 有声漫剧" },
      创作工具箱: { desc: "创作工具箱 · 效率模板" },
    },
    drama: {
      国内精选: { tag: "国内热播", desc: "国内精选 · 仿真人剧", title: "假千金马甲掉了" },
      国外精选: { tag: "海外热播", desc: "国外精选 · 仿真人剧", title: "血契继承者" },
      逆袭爽剧: { tag: "本周新晋", desc: "逆袭爽剧 · 热血翻盘", title: "重生后我成了集团董事" },
      都市豪门: { tag: "完播率42%", desc: "都市豪门 · 甜宠对峙", title: "霸总的隐秘爱人" },
      虐恋情仇: { tag: "播放 128 万", desc: "虐恋情仇 · 爱恨纠缠", title: "替嫁后他悔不当初" },
      古装古风: { tag: "海外热播", desc: "古装古风 · 权谋世家", title: "锦绣荣华" },
      重生复仇: { tag: "TikTok播放破300万", desc: "重生复仇 · 女王归来", title: "重生之她不奉陪了" },
    },
    asset: {
      服装: { kind: "服装", title: "金缕汉服" },
      人脸: { kind: "人脸", title: "暗夜贵族·薇拉" },
      场景: { kind: "场景", title: "宴会大厅" },
      道具: { kind: "道具", title: "翡翠龙纹珠" },
      生物: { kind: "生物", title: "银面异族" },
      特效: { kind: "特效", title: "星辰法师" },
    },
    ip: {
      长篇小说: { tag: "长篇连载", title: "血契继承者", badges: ["已完结", "180章"], desc: "长篇权谋：以破案为线索，逐步走朝堂之路" },
      短篇小说: { tag: "短篇精选", title: "今夜星河入梦来", badges: ["已完结", "16章"], desc: "短篇甜宠：一夜遇见，把错过的十年补回来" },
    },
  };

  // 条目自带 chip 时按胶囊筛；第一个胶囊不是「全部」时（各分类互斥，如免费资产按大类）它也筛
  const itemsForChip = (key, conf, chip) => {
    const all = conf.items || [];
    const first = conf.chips?.[0] || "全部";
    const on = !!(chip && chip !== first);
    if (all.some((it) => it.chip)) return on || first !== "全部" ? all.filter((it) => it.chip === chip) : all;
    const shift = Math.max(0, (conf.chips || []).indexOf(chip));
    const meta = CHIP_META[key]?.[chip] || {};
    return all.map((it, i) => {
      const src = on ? all[(i + shift) % all.length] : it;
      return { ...src, ...meta, chip: on ? chip : "", like: (src.like || 20) + (on ? shift * 6 : 0) };
    });
  };

  const HOME_TABS = {
    video: {
      label: "爆款短视频", card: "video", cols: 4, fluid: true,
      chips: ["全部", "跃享百万AI创作者大赛", "vlog", "剧情演绎", "影视综艺", "剧情搞笑", "影视娱乐"],
      items: times(12, (i) => ({ img: tabImg(`video-${(i % 8) + 1}`), tag: "品牌种草", like: 22 + i * 7 })),
    },
    inspiration: { label: "创意灵感" },
    artist: { label: "艺人库" },
    work: {
      label: "创作工坊", card: "work", cols: 4,
      chips: ["全部", "精选画布", "教育生活", "专业影视", "声漫剧场", "创作工具箱"],
      end: ["search:请输入视频名称"],
      items: [1, 2, 1, 2, 3, 1, 3, 1].map((n, i) => ({ img: tabImg(`work-${n}`), like: 22 + i * 5 })),
    },
    drama: {
      label: "爆款AI剧", card: "drama",
      chips: ["全部", "国内精选", "国外精选", "逆袭爽剧", "都市豪门", "虐恋情仇", "古装古风", "重生复仇"],
      items: DRAMA.map(([n, tag], i) => ({ img: tabImg(`drama-${n}`), tag, like: 22 + i * 31 })),
    },
    asset: {
      label: "免费资产", card: "asset",
      chips: ["全部", "服装", "人脸", "场景", "道具", "生物", "特效"],
      end: ["filter:全部赛道", "more"],
      items: times(10, (i) => ({ img: tabImg(`asset-${i === 8 ? 1 : i < 8 ? i + 1 : 9}`), kind: ASSET_KINDS[i], like: 22 + i * 9 })),
    },
    script: {
      label: "剧本广场", card: "script",
      start: ["filter:市场", "filter:受众", "filter:背景标签", "filter:主题标签", "filter:设定标签"],
      end: ["search:请输入剧本名称", "fav"],
      items: times(10, (i) => ({ img: tabImg(`script-${i + 1}`), tag: "TikTok播放破300万", like: 22 + i * 13 })),
    },
    ip: {
      label: "IP广场", card: "ip",
      chips: ["全部", "长篇小说", "短篇小说"],
      end: ["filter:状态", "filter:受众", "filter:背景标签", "filter:主题标签", "search:请输入剧本名称", "fav"],
      items: times(10, (i) => ({ img: tabImg(`script-${i + 1}`), tag: "TikTok播放破300万", like: 22 + i * 13 })),
    },
    /* MCN 账号模版：各页面首页 Tab 共用同一份账号，封面、头像在 assets/首页tab/mcn/。顺序与 短视频/短视频-公共-data.js 的 MCN_ACCOUNTS 一致（index 对应去复刻模版） */
    mcn: {
      label: "MCN创作", card: "mcn", cols: 4, fluid: true,
      chips: MCN_CHIPS,
      items: [
        ["田田小阿姨", "生活日常", "12,860人使用", "596万", "1.32亿", "鲜明角色设定搭配生活反差，把穿搭、社交和日常互动演成轻喜剧。", "00"],
        ["弋优", "旅行记录", "9,642人使用", "685万", "9233万", "城市逛吃串联在地体验，以随性交流和现场反应带出旅途中的人情味。", "01"],
        ["刘大炮", "搞笑体验", "18,520人使用", "820万", "2.05亿", "夸张反应、即兴接梗与抽象表达，把普通出游变成密集的笑点现场。", "02"],
        ["井越", "生活日常", "6,820人使用", "218万", "1680万", "把个人观察融入城市日常，以随性叙事和生活细节建立鲜明的个人视角。", "03"],
        ["你好竹子", "生活日常", "8,356人使用", "350万", "2860万", "从一周生活切入，呈现工作、关系与自我成长，兼具生活质感和个人思考。", "04"],
        ["记录生活的蛋黄派", "美食生活", "15,360人使用", "756万", "1.08亿", "夸张表情、魔性口头禅和趣味剪辑，让美食体验自带辨识度与喜剧节奏。", "05"],
        ["拉宏桑", "搞笑体验", "11,480人使用", "628万", "9650万", "以体验不同人生为选题，把任务过程、现场反应和意外状况变成观看亮点。", "06"],
        ["李子柒", "田园生活", "21,860人使用", "2800万", "1.86亿", "顺着四季呈现食材与手作，以田园风景、传统工艺和完整过程营造沉浸感。", "07"],
        ["滇西小哥", "田园生活", "16,940人使用", "920万", "6580万", "云南地方食材、乡村劳作与家人三餐相互串联，突出地域风味和家庭烟火气。", "08"],
        ["日食记", "美食生活", "14,280人使用", "1320万", "1.12亿", "用料理特写、生活细节与情绪叙事，把一顿饭拍成温暖、有陪伴感的故事。", "09"],
        ["绵羊料理", "美食生活", "12,680人使用", "1180万", "8760万", "有挑战感的料理选题、细致制作过程与幽默讲述，让做饭兼具知识与趣味。", "10"],
        ["食贫道", "美食生活", "9,560人使用", "780万", "6350万", "从食物进入人物与社会现场，用实地探访和交流呈现饮食背后的生活。", "11"],
        ["盗月社食遇记", "美食生活", "13,420人使用", "1020万", "9560万", "地方小店、市井聊天与结伴探店相互配合，突出人与食物之间的烟火故事。", "12"],
        ["阿星探店", "美食生活", "7,180人使用", "460万", "3280万", "深入地方餐馆与街巷，完整呈现点单、制作和品尝，让当地风味成为主角。", "13"],
        ["徐云流浪中国", "旅行记录", "8,640人使用", "286万", "2180万", "单人骑行串联赶路、做饭与落脚，以连续旅程和沿途见闻形成追更感。", "14"],
        ["侣行", "旅行记录", "5,920人使用", "568万", "4260万", "用远行任务串联目的地与人文探访，让旅途行动和在地生活共同推进叙事。", "15"],
        ["Linksphotograph", "旅行记录", "10,380人使用", "325万", "1860万", "以电影感风光、户外行程和摄影视角，把一次出行拍出探索感与现场感。", "16"],
        ["雨哥到处跑", "旅行记录", "6,240人使用", "386万", "2980万", "以同行互动和旅途小插曲制造趣味，把目的地体验拍成轻松的朋友式记录。", "17"],
        ["房琪kiki", "旅行记录", "17,620人使用", "2100万", "3.10亿", "风景叙事配合有记忆点的情感文案，将旅行见闻连接到个人成长与情感共鸣。", "18"],
        ["花花与三猫CatLive", "萌宠日常", "11,860人使用", "468万", "3560万", "观察多猫生活中的性格差异与相处细节，用陪伴和日常小事件建立情感连接。", "19"],
      ].map(([title, chip, tag, fans, likes, desc, n], index) => ({ img: mcnImg(`cover-${n}`), avatar: mcnImg(`avatar-${n}`), title, chip, tag, fans, likes, desc, index })),
    },
  };

  const PARTS = {
    filter: (name) => `
      <ty-select class="htabs__filter"><select aria-label="${name}"><option disabled selected>${name}</option>${FILTERS[name].map((o) => `<option>${o}</option>`).join("")}</select>${icon("i-chevron")}</ty-select>`,
    search: (placeholder) => `<label class="htabs__search">${icon("i-search")}<input type="search" placeholder="${placeholder}" aria-label="${placeholder}" /></label>`,
    fav: () => `<button type="button" class="htabs__fav" aria-pressed="false">${icon("i-heart")}我的收藏</button>`,
    more: () => `<button type="button" class="htabs__more">更多资源${icon("i-chevron-r")}</button>`,
  };
  const part = (spec) => { const [type, arg] = spec.split(":"); return PARTS[type](arg); };
  const chips = (list, on) => `<div class="htabs__chips" data-group>${list.map((c, i) => `<button type="button"${c === (on || list[0]) || (!on && !i) ? ' class="is-on"' : ""}>${c}</button>`).join("")}</div>`;

  const like = (n) => `<ty-like-button class="hcard__like" count="${n}"></ty-like-button>`;
  const tag = (it) => it.tag ? `<span class="hcard__tag">${it.tag}</span>` : "";
  const media = (it, extra = "") => `<div class="hcard__media"><img src="${it.img}" alt="" loading="lazy" />${extra}</div>`;
  const author = (it) => `<span class="hcard__author"><img src="${it.avatar || AVATAR}" alt="" />${it.author || "江门9402"}</span>`;

  const CARDS = {
    video: (it) => `
      <article class="hcard hcard--video" data-chip="${it.chip || ""}">${media(it, tag(it) + like(it.like))}
        <div class="hcard__body">${author(it)}<p class="hcard__desc">${it.desc || "剧情搞笑 · 热门推荐"}</p></div>
      </article>`,
    mcn: (it) => `
      <article class="hcard hcard--video hcard--mcn" data-mcn="${it.index ?? ""}" data-chip="${it.chip || ""}">${media(it, tag(it) + like(it.likes || 0))}
        <div class="hcard__body">
          <span class="hcard__author"><img src="${it.avatar || it.img}" alt="" />${it.title || "MCN 账号"}</span>
          <p class="hcard__desc">${it.desc || ""}</p>
          <div class="hcard__foot">
            <span class="hcard__metrics"><span title="粉丝数">${icon("i-users")}${it.fans || "-"}</span></span>
            <button type="button" class="btn btn--soft hcard__go" data-mcn-go>去复刻${icon("i-arrow-up-right")}</button>
          </div>
        </div>
      </article>`,
    work: (it) => `
      <article class="hcard hcard--work" data-chip="${it.chip || ""}">${media(it, like(it.like))}
        <div class="hcard__body">${author(it)}<p class="hcard__desc">${it.desc || "春日新品开箱"}</p></div>
      </article>`,
    drama: (it) => `
      <article class="hcard hcard--drama" data-chip="${it.chip || ""}">${media(it, tag(it) + like(it.like))}
        <div class="hcard__body"><p class="hcard__desc">${it.desc || "海外仿真人剧 · 花火漫剧"}</p><p class="hcard__title">${it.title || "血契继承者"}</p></div>
      </article>`,
    script: (it) => `
      <article class="hcard hcard--script" data-chip="${it.chip || ""}">${media(it, tag(it) + like(it.like))}
        <div class="hcard__body">
          <div class="hcard__head"><p class="hcard__title">${it.title || "血契继承者"}</p><span class="hcard__badges">${(it.badges || ["已完结", "80章"]).map((t) => `<span>${t}</span>`).join("")}</span></div>
          <div class="hcard__tags">${(it.tags || SCRIPT_TAGS).map((t) => `<span>${t}</span>`).join("")}</div>
          <p class="hcard__desc">${it.desc || "穿越+推理+权谋三重题材，以破案为线索，逐步走朝堂权谋之路"}</p>
        </div>
      </article>`,
    asset: (it) => `
      <article class="hcard hcard--asset" data-chip="${it.chip || it.kind || ""}">${media(it, `<span class="hcard__kind">${it.kind}</span>${like(it.like)}
          <span class="hcard__actions"><button type="button" aria-label="加入项目">${icon("i-folder-plus")}</button></span>`)}
        <div class="hcard__body"><p class="hcard__title">${it.title || "春日新品开箱"}</p><span class="hcard__owner"><img src="${AVATAR}" alt="" />江门9402</span></div>
      </article>`,
  };
  CARDS.ip = (it) => CARDS.script(it).replace("hcard--script", "hcard--script hcard--ip");

  /* 首页 Tab 作品详情（Figma「爆款剧播放合集」9083:88718）：点任一 Tab 的卡片打开，底部作品条是同一 Tab 当前可见的全部卡片 */
  const playAsset = (name) => new URL(`assets/首页tab/play/${name}`, BASE).href;
  const boardUrl = (path) => new URL(`../${path}`, BASE).href;
  const WORK_VIDEOS = [1, 3, 5, 7].map((n) => playAsset(`work-${n}.mp4`));
  const MCN_VIDEOS = [playAsset("drama.mp4"), WORK_VIDEOS[0], WORK_VIDEOS[1], playAsset("drama.mp4"), WORK_VIDEOS[2], WORK_VIDEOS[3]];
  const DRAMA_DESC = "狼人女王 Luna 被挚友背叛、家园尽毁，十八年后以人类之身重生归来复仇。她潜入仇敌 Alpha 首领 Leon（当年的背叛者）领地，主动献身成为他的宠妾，暗中布局复仇。然而，Leon 的儿子——年轻冷峻的少主 Valerius，却对她一见倾心、誓死守护。而最致命的真相是——Valerius 正是 Luna 前世的亲生儿子。\n一边是滔天血仇，一边是跨越生死的禁忌之爱，Luna 在爱与恨的悬崖边，迎来她的审判日。";
  const CAST = ["Valerius", "Vladimir", "Mihailu", "Florinus", "Ezekiel", "Jullian"].map((name, i) => ({ name, img: tabImg(`asset-${i + 1}`) }));
  const VIEW = {
    video: (it, i) => ({ title: it.desc || "剧情搞笑 · 热门推荐", tags: [it.tag, it.chip || "剧情搞笑"].filter(Boolean), desc: it.intro || "江门9402 的爆款短视频：生活化开场、两次反转和一句收尾金句，节奏紧凑，适合直接复用结构做同款。", video: it.video || WORK_VIDEOS[i % 4], cta: "去创作", href: "短视频/短视频-首页.html" }),
    mcn: (it) => ({ title: it.title, tags: [it.chip].filter(Boolean), desc: it.desc, video: it.video || MCN_VIDEOS[it.index], cta: "去复刻", mcn: it.index }),
    work: (it, i) => ({ title: it.desc || "春日新品开箱", tags: it.tags || [it.chip || "精选画布", "品牌种草"], desc: it.intro || "在无限画布里完成脚本、分镜和成片的创作工坊作品，可以查看完整创作过程，并复用同一套画布节点。", video: it.video || WORK_VIDEOS[i % 4], cta: "去创作", href: "画布/画布.html" }),
    drama: (it) => ({ title: it.title || "血契继承者", tags: it.tags || [it.tag, it.chip || "海外热播", "东方奇幻"].filter(Boolean), desc: it.intro || DRAMA_DESC, cast: "cast" in it ? it.cast : CAST, video: it.video || playAsset("drama.mp4"), cta: "去创作", href: "影视/影视首页.html" }),
    asset: (it) => ({ title: "春日新品开箱", tags: [it.kind, "免费资产"], desc: `可直接加入项目复用的${it.kind}资产，支持在影视、短视频和画布中调用。`, cta: "去创作", href: "影视/影视首页.html" }),
    script: (it) => ({ title: it.title || "血契继承者", tags: [...(it.badges || ["已完结", "80章"]), ...(it.tags || (it.chip ? [it.chip] : SCRIPT_TAGS))], desc: it.desc || "穿越+推理+权谋三重题材，以破案为线索，逐步走朝堂权谋之路。", cta: "去创作", href: "剧本/剧本首页.html" }),
  };
  VIEW.ip = VIEW.script;

  const fmtTime = (s) => (Number.isFinite(s) ? `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "00:00");
  let viewer;
  let toastEl, toastTimer;

  function toast(text) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "ty-toast";
      toastEl.setAttribute("role", "status");
      toastEl.innerHTML = `<span class="ty-toast__icon">${icon("i-check")}</span><span></span>`;
      document.body.append(toastEl);
    }
    toastEl.lastElementChild.textContent = text;
    toastEl.hidden = false;
    toastEl.style.animation = "none";
    void toastEl.offsetWidth;
    toastEl.style.animation = "";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2400);
  }

  function playViewer() {
    if (viewer) return viewer;
    const el = document.createElement("div");
    el.className = "pv";
    el.hidden = true;
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", "作品详情");
    el.innerHTML = `
      <button type="button" class="btn btn--back btn--back-detail pv__back" aria-label="返回" data-pv-back>${icon("i-arrow-left")}</button>
      <div class="pv__wrap">
        <div class="pv__main">
          <section class="pv__stage" aria-label="作品预览">
            <div class="pv__screen rail">
              <img class="pv__media" data-pv-img alt="" />
              <video class="pv__media" data-pv-video playsinline loop hidden></video>
              <span class="pv__ai">AI生成</span>
              <button type="button" class="rail-nav rail-nav--prev" aria-label="上一个" data-pv-step="-1">${icon("i-chevron-l")}</button>
              <button type="button" class="rail-nav rail-nav--next" aria-label="下一个" data-pv-step="1">${icon("i-chevron-r")}</button>
            </div>
            <div class="pv__player" data-pv-player>
              <button type="button" class="pv__ctrl" aria-label="暂停" data-pv-play>${icon("i-pause")}</button>
              <span data-pv-now>00:00</span>
              <input type="range" class="pv__seek" min="0" max="1" step="any" value="0" aria-label="播放进度" data-pv-seek />
              <span data-pv-total>00:00</span>
              <button type="button" class="pv__ctrl" aria-label="静音" aria-pressed="false" data-pv-mute>${icon("i-volume")}</button>
              <button type="button" class="pv__ctrl" aria-label="全屏" data-pv-full>${icon("i-fullscreen")}</button>
            </div>
          </section>
          <aside class="pv__info">
            <div class="pv__scroll">
              <h2 class="pv__title" data-pv-title></h2>
              <div class="pv__tags" data-pv-tags></div>
              <p class="pv__desc" data-pv-desc></p>
              <div data-pv-cast></div>
            </div>
            <div class="pv__actions">
              <button type="button" class="btn btn--primary pv__cta" data-pv-cta><span>去创作</span></button>
              <button type="button" class="btn btn--soft pv__guide" aria-disabled="true">${icon("i-book")}教程分享<span class="htabs__soon">敬请期待</span></button>
              <ty-like-button class="pv__like" icon-only data-pv-like></ty-like-button>
              <button type="button" class="pv__icon" aria-label="分享" data-pv-share>${icon("i-share-out")}</button>
            </div>
          </aside>
        </div>
        <div class="pv__timeline" role="listbox" aria-label="同类作品" data-pv-timeline></div>
      </div>`;
    document.body.append(el);

    const $ = (s) => el.querySelector(s);
    const video = $("[data-pv-video]");
    const seek = $("[data-pv-seek]");
    const play = $("[data-pv-play]");
    const state = { list: [], index: 0, key: "", host: null, back: null };

    const setPlaying = () => {
      play.innerHTML = icon(video.paused ? "i-play" : "i-pause");
      play.setAttribute("aria-label", video.paused ? "播放" : "暂停");
    };
    video.addEventListener("play", setPlaying);
    video.addEventListener("pause", setPlaying);
    video.addEventListener("loadedmetadata", () => { $("[data-pv-total]").textContent = fmtTime(video.duration); });
    video.addEventListener("timeupdate", () => {
      $("[data-pv-now]").textContent = fmtTime(video.currentTime);
      if (video.duration) seek.value = String(video.currentTime / video.duration);
    });
    seek.addEventListener("input", () => { if (video.duration) video.currentTime = Number(seek.value) * video.duration; });
    play.addEventListener("click", () => (video.paused ? video.play() : video.pause()));
    $("[data-pv-mute]").addEventListener("click", (e) => {
      video.muted = !video.muted;
      e.currentTarget.setAttribute("aria-pressed", String(video.muted));
      e.currentTarget.innerHTML = icon(video.muted ? "i-volume-off" : "i-volume");
    });
    $("[data-pv-full]").addEventListener("click", () => $(".pv__stage").requestFullscreen?.());

    const render = () => {
      const { item, data } = state.list[state.index];
      const img = $("[data-pv-img]");
      $("[data-pv-title]").textContent = data.title;
      $("[data-pv-tags]").innerHTML = data.tags.length ? `<span>${data.tags.join("、")}</span>` : "";
      $("[data-pv-desc]").textContent = data.desc;
      $("[data-pv-cast]").innerHTML = data.cast
        ? `<p class="pv__label">出镜演员</p><div class="pv__cast">${data.cast.map((a) => `<span class="pv__actor"><img src="${a.img}" alt="" /><span>${a.name}</span></span>`).join("")}</div>`
        : "";
      $("[data-pv-cta] span").textContent = data.cta;
      $(".pv__scroll").scrollTop = 0;
      const like = $("[data-pv-like]");
      like.toggleAttribute("pressed", !!item.liked);
      if (data.video) {
        img.hidden = true;
        video.hidden = false;
        video.poster = item.img;
        video.src = data.video;
        video.play().catch(() => setPlaying());
      } else {
        video.pause();
        video.removeAttribute("src");
        video.load();
        video.hidden = true;
        img.hidden = false;
        img.src = item.img;
      }
      $("[data-pv-player]").style.visibility = data.video ? "" : "hidden";
      el.querySelectorAll(".pv__thumb").forEach((t, i) => {
        const on = i === state.index;
        t.toggleAttribute("aria-current", on);
        t.setAttribute("aria-selected", String(on));
        if (on) t.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
      });
    };
    const step = (d) => { state.index = (state.index + d + state.list.length) % state.list.length; render(); };

    el.addEventListener("click", (e) => {
      const stepBtn = e.target.closest("[data-pv-step]");
      if (stepBtn) return step(Number(stepBtn.dataset.pvStep));
      const thumb = e.target.closest(".pv__thumb");
      if (thumb) { state.index = Number(thumb.dataset.index); return render(); }
      if (e.target.closest("[data-pv-back]")) return close();
      const like = e.target.closest("[data-pv-like]");
      if (like) {
        const item = state.list[state.index].item;
        item.liked = like.hasAttribute("pressed");
        return toast(item.liked ? "已收藏" : "已取消收藏");
      }
      if (e.target.closest("[data-pv-share]")) {
        navigator.clipboard?.writeText(location.href).catch(() => {});
        toast("链接已复制");
        return;
      }
      if (e.target.closest("[data-pv-cta]")) {
        const data = state.list[state.index].data;
        if (data.mcn !== undefined) {
          const open = new CustomEvent("mcn-open", { bubbles: true, cancelable: true, detail: { index: data.mcn } });
          close();
          if (state.host.dispatchEvent(open)) location.href = boardUrl(`短视频/短视频-账号创作.html?mode=replica&account=${data.mcn}`);
          return;
        }
        location.href = boardUrl(data.href);
      }
    });

    const onKey = (e) => {
      if (el.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft" && !e.target.closest?.("input")) step(-1);
      else if (e.key === "ArrowRight" && !e.target.closest?.("input")) step(1);
    };
    document.addEventListener("keydown", onKey);

    function close() {
      video.pause();
      el.hidden = true;
      document.documentElement.classList.remove("is-pv-open");
      state.back?.focus?.({ preventScroll: true });
    }

    viewer = {
      open({ key, items, index, host }) {
        state.key = key;
        state.host = host;
        state.back = document.activeElement;
        state.list = items.map((item, i) => ({ item, data: VIEW[key](item, i) }));
        state.index = Math.max(0, index);
        $("[data-pv-timeline]").innerHTML = state.list.map(({ item, data }, i) =>
          `<button type="button" class="pv__thumb" role="option" data-index="${i}" aria-label="${data.title}"><img src="${item.img}" alt="" loading="lazy" /></button>`).join("");
        el.hidden = false;
        document.documentElement.classList.add("is-pv-open");
        render();
        $("[data-pv-back]").focus({ preventScroll: true });
      },
    };
    return viewer;
  }

  let tabsSeq = 0;

  customElements.define("ty-home-tabs", class extends AppElement {
    connectedCallback() {
      const ready = this.dataset.ready;
      super.connectedCallback();
      if (ready && this.getAttribute("scroll-mode") === "workspace") this.observeWorkspace();
    }
    render() {
      const keys = (this.getAttribute("tabs") || "video,mcn,work,drama,asset,script,ip,artist")
        .split(",").map((k) => k.trim()).filter((k) => HOME_TABS[k]);
      const soon = (this.getAttribute("soon") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
      const uid = `htabs-${++tabsSeq}`;
      this.classList.add("htabs");
      this.innerHTML = `
        <div class="htabs__tabs" role="tablist">
          ${keys.map((k) => `<button type="button" role="tab" class="htabs__tab" id="${uid}-${k}" data-key="${k}" aria-controls="${uid}-panel">${HOME_TABS[k].label}</button>`).join("")}
          ${soon.map((s) => `<button type="button" class="htabs__tab" aria-disabled="true" tabindex="-1">${s}<span class="htabs__soon">敬请期待</span></button>`).join("")}
        </div>
        <div class="htabs__panel" role="tabpanel" id="${uid}-panel"></div>`;
      this.tabs = [...this.querySelectorAll("[data-key]")];
      this.panel = this.querySelector(".htabs__panel");

      this.querySelector(".htabs__tabs").addEventListener("click", (event) => {
        const tab = event.target.closest("[data-key]");
        if (tab && tab.getAttribute("aria-selected") !== "true") this.show(tab.dataset.key);
      });
      this.querySelector(".htabs__tabs").addEventListener("keydown", (event) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        const index = this.tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
        const next = this.tabs[(index + (event.key === "ArrowRight" ? 1 : -1) + this.tabs.length) % this.tabs.length];
        this.show(next.dataset.key);
        next.focus();
      });
      this.panel.addEventListener("click", (event) => this.onPanelClick(event));
      this.panel.addEventListener("pointerover", (event) => {
        if (event.pointerType === "mouse") this.preview(event.target.closest(".hcard"));
      });
      this.panel.addEventListener("pointerleave", () => this.preview(null));

      // 当前 Tab 和筛选按页面、第几个 Tab 组件记在会话里，只在返回（back_forward）重新加载时恢复，新打开的页面仍从 active 开始
      const active = this.getAttribute("active");
      const memo = `ty-home-tabs:${location.pathname}:${[...document.querySelectorAll("ty-home-tabs")].indexOf(this)}`;
      const nav = performance.getEntriesByType("navigation")[0];
      let saved = null;
      try { saved = nav?.type === "back_forward" && JSON.parse(sessionStorage.getItem(memo)); } catch {}
      this.addEventListener("tab-change", (event) => {
        if (event.target !== this) return;
        try { sessionStorage.setItem(memo, JSON.stringify({ key: event.detail.key, chip: event.detail.chip || "" })); } catch {}
      });
      this.show(keys.includes(active) ? active : keys[0], false);
      // 免费资产等 Tab 的数据由页面的 defer 脚本补进 HOME_TABS，等 DOMContentLoaded 之后再切回去
      if (saved && keys.includes(saved.key)) {
        const restore = () => { this.dataset.active = saved.key; this.dataset.chip = saved.chip || ""; this.show(saved.key, false); };
        nav.domContentLoadedEventStart ? restore() : document.addEventListener("DOMContentLoaded", restore, { once: true });
      }
      if (this.getAttribute("scroll-mode") === "workspace") this.observeWorkspace();
    }

    disconnectedCallback() { this.workspaceAbort?.abort(); this.workspaceResize?.disconnect(); cancelAnimationFrame(this.workspaceFrame); }

    observeWorkspace() {
      this.workspaceAbort?.abort(); this.workspaceResize?.disconnect();
      this.workspaceAbort = new AbortController();
      const update = () => { cancelAnimationFrame(this.workspaceFrame); this.workspaceFrame = requestAnimationFrame(() => this.syncWorkspace()); };
      window.addEventListener("scroll", update, {passive:true,signal:this.workspaceAbort.signal});
      window.addEventListener("resize", () => {
        if (this.hasAttribute("data-pinned")) {
          const top = Math.max(0, document.querySelector("ty-header")?.getBoundingClientRect().bottom || 0);
          const delta = this.getBoundingClientRect().top - top;
          if (delta > 1) window.scrollBy({top:delta,behavior:"instant"});
        }
        update();
      }, {passive:true,signal:this.workspaceAbort.signal});
      this.workspaceResize = new ResizeObserver(update);
      this.workspaceResize.observe(this);
      const header = document.querySelector("ty-header"); if (header) this.workspaceResize.observe(header);
      const notice = document.querySelector(".announcement-slot"); if (notice) this.workspaceResize.observe(notice);
      this.syncWorkspace();
    }

    syncWorkspace() {
      if (!this.isConnected || this.getAttribute("scroll-mode") !== "workspace") return;
      const top = Math.max(0, document.querySelector("ty-header")?.getBoundingClientRect().bottom || 0);
      const offset = `${top}px`;
      if (this.style.getPropertyValue("--home-tabs-top") !== offset) this.style.setProperty("--home-tabs-top", offset);
      const pinned = this.getBoundingClientRect().top <= top + 1;
      this.toggleAttribute("data-pinned", pinned);
      this.panel.querySelector("ty-inspiration")?.toggleAttribute("pinned", pinned);
    }

    show(key, animate = true) {
      const conf = HOME_TABS[key];
      if (this.dataset.active !== key) this.dataset.chip = "";
      this.dataset.active = key;
      this.tabs.forEach((t) => {
        const on = t.dataset.key === key;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
      });
      this.panel.setAttribute("aria-labelledby", this.tabs.find((t) => t.dataset.key === key).id);
      if (key === "inspiration") {
        loadInspiration();
        const inspiration = document.createElement("ty-inspiration");
        const detailHref = this.getAttribute("inspiration-href");
        if (detailHref) inspiration.setAttribute("detail-href", detailHref);
        if (this.getAttribute("inspiration-ranking") === "off") inspiration.setAttribute("no-ranking", "");
        if (this.getAttribute("scroll-mode") === "workspace") {
          inspiration.setAttribute("scroll-mode", "workspace");
          inspiration.toggleAttribute("pinned", this.hasAttribute("data-pinned"));
        }
        this.panel.replaceChildren(inspiration);
        this.dispatchEvent(new CustomEvent("tab-change", { bubbles: true, detail: { key, label: conf.label } }));
        return;
      }
      if (key === "artist") {
        loadArtistLib();
        this.panel.replaceChildren(document.createElement("ty-artist-lib"));
        this.dispatchEvent(new CustomEvent("tab-change", { bubbles: true, detail: { key, label: conf.label } }));
        return;
      }
      const chip = this.dataset.chip && (conf.chips || []).includes(this.dataset.chip) ? this.dataset.chip : (conf.chips?.[0] || "");
      this.dataset.chip = chip;
      this._items = itemsForChip(key, conf, chip);
      const start = conf.start ? conf.start.map(part).join("") : conf.chips ? chips(conf.chips, chip) : "";
      const end = (conf.end || []).map(part).join("");
      this.panel.innerHTML = `
        <div class="htabs__bar">
          <div class="htabs__side">${start}</div>
          ${end ? `<div class="htabs__side htabs__side--end">${end}</div>` : ""}
        </div>
        <div class="htabs__grid htabs__grid--${conf.cols || 5}${conf.fluid ? " htabs__grid--fluid" : ""}">${this._items.map(conf.render || CARDS[conf.card]).join("")}</div>`;
      if (animate) this.panel.querySelector(".htabs__grid").classList.add("is-enter");
      this.dispatchEvent(new CustomEvent("tab-change", { bubbles: true, detail: { key, label: conf.label, chip } }));
    }

    /* 悬停有视频的卡片：封面上叠一层静音循环视频，移开即停 */
    preview(card) {
      if (card === this.hovered) return;
      const prev = this.hovered?.querySelector(".hcard__video");
      if (prev) {
        prev.pause();
        prev.currentTime = 0;
        prev.classList.remove("is-on");
      }
      this.hovered = card;
      const key = this.dataset.active;
      if (!card || !VIEW[key] || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const cards = [...this.panel.querySelectorAll(".htabs__grid > .hcard")];
      const i = cards.indexOf(card);
      const src = VIEW[key]((this._items || HOME_TABS[key].items)[i], i).video;
      if (!src) return;
      let video = card.querySelector(".hcard__video");
      if (!video) {
        video = Object.assign(document.createElement("video"), { src, muted: true, loop: true, playsInline: true, preload: "auto" });
        video.className = "hcard__video";
        video.setAttribute("aria-hidden", "true");
        video.addEventListener("playing", () => { if (this.hovered === card) video.classList.add("is-on"); });
        card.querySelector(".hcard__media img").after(video);
      }
      video.play().catch(() => {});
    }

    openCard(card) {
      const key = this.dataset.active;
      const { open } = HOME_TABS[key];
      if (!card || !(open || VIEW[key])) return;
      const cards = [...this.panel.querySelectorAll(".htabs__grid > .hcard")];
      const items = this._items || HOME_TABS[key].items;
      if (open) return open(items[cards.indexOf(card)], card);
      const visible = cards.map((c, i) => (c.hidden ? null : items[i])).filter(Boolean);
      playViewer().open({ key, items: visible, index: visible.indexOf(items[cards.indexOf(card)]), host: this });
    }

    onPanelClick(event) {
      if (event.target.closest("ty-artist-lib")) return;
      const chip = event.target.closest(".htabs__chips > button");
      if (chip) {
        const value = chip.textContent.trim();
        if (this.dataset.chip === value) return;
        this.dataset.chip = value;
        this.show(this.dataset.active, true);
        return;
      }

      // MCN 去复刻：派发 mcn-open（短视频首页拦下来直接打开模版），没人处理就去短视频首页打开对应模版
      const mcn = event.target.closest("[data-mcn-go]")?.closest(".hcard--mcn");
      if (mcn && mcn.dataset.mcn !== "") {
        const index = Number(mcn.dataset.mcn);
        const open = new CustomEvent("mcn-open", { bubbles: true, cancelable: true, detail: { index } });
        if (this.dispatchEvent(open)) location.href = new URL(`../短视频/短视频-账号创作.html?mode=replica&account=${index}`, BASE).href;
        return;
      }

      const fav = event.target.closest(".htabs__fav");
      if (fav) return fav.setAttribute("aria-pressed", String(fav.getAttribute("aria-pressed") !== "true"));

      if (event.target.closest("ty-like-button")) return;
      return event.target.closest("button, select, input, a, label") ? undefined : this.openCard(event.target.closest(".hcard"));
    }
  });

  document.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-group] > button");
    if (!btn) return;
    btn.parentElement.querySelectorAll(":scope > button").forEach((b) => b.classList.toggle("is-on", b === btn));
  });

  // 单选：.radio-group 里点击或方向键切换 .radio，更新 aria-checked / tabindex，并在组上派发 change（detail.value）
  const pickRadio = (radio) => {
    if (radio.disabled || radio.getAttribute("aria-checked") === "true") return;
    const group = radio.closest(".radio-group");
    group.querySelectorAll(".radio").forEach((r) => {
      r.setAttribute("aria-checked", String(r === radio));
      r.tabIndex = r === radio ? 0 : -1;
    });
    group.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: { value: radio.value } }));
  };
  document.addEventListener("click", (event) => {
    const radio = event.target.closest(".radio-group .radio");
    if (radio) pickRadio(radio);
  });
  document.addEventListener("keydown", (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    const radio = step && event.target.closest?.(".radio-group .radio");
    if (!radio) return;
    event.preventDefault();
    const radios = [...radio.closest(".radio-group").querySelectorAll(".radio:not(:disabled)")];
    const next = radios[(radios.indexOf(radio) + step + radios.length) % radios.length];
    pickRadio(next);
    next.focus();
  });

  // 表单校验：<form data-validate> 里有 required 未填时，提交按钮 aria-disabled（仍可点）；
  // 点提交时未填项所在 .control 变红抖动，.field 下显示提示（文案取 data-error，默认按标签生成）
  function validate(form) {
    if (form.dataset.validateReady) return;
    form.dataset.validateReady = "1";
    form.noValidate = true;
    const submit = form.querySelector('[type="submit"]');
    const fields = [...form.querySelectorAll("[required]")];
    const box = (el) => el.closest(".control") || el;
    const tip = (el) => {
      const field = el.closest(".field");
      if (!field) return null;
      let t = field.querySelector(".field__error");
      if (!t) {
        t = document.createElement("p");
        t.className = "field__error";
        t.setAttribute("role", "alert");
        t.hidden = true;
        field.append(t);
      }
      return t;
    };
    const message = (el) => {
      if (el.dataset.error) return el.dataset.error;
      const label = el.closest(".field")?.querySelector(".field__label")?.textContent.trim() || "";
      return el.tagName === "SELECT" ? `请先${label.startsWith("选择") ? label : "选择" + label}` : `请填写${label}`;
    };
    const update = () => {
      const ok = form.checkValidity();
      submit?.setAttribute("aria-disabled", String(!ok));
      return ok;
    };
    const clear = (event) => {
      update();
      const el = event.target;
      if (!fields.includes(el) || !el.checkValidity()) return;
      box(el).classList.remove("is-error");
      const t = tip(el);
      if (t) t.hidden = true;
    };
    form.addEventListener("input", clear);
    form.addEventListener("change", clear);
    form.addEventListener("submit", (event) => {
      if (update()) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      fields.filter((el) => !el.checkValidity()).forEach((el) => {
        const b = box(el);
        b.classList.add("is-error");
        b.classList.remove("is-shake");
        void b.offsetWidth;
        b.classList.add("is-shake");
        b.addEventListener("animationend", () => b.classList.remove("is-shake"), { once: true });
        const t = tip(el);
        if (t) { t.textContent = message(el); t.hidden = false; }
      });
    }, true);
    update();
  }

  const boot = () => {
    ensureSprite();
    queueMicrotask(() => { initCursorTrail(); initCardTone(); });
    if (document.querySelector("ty-inspiration")) loadInspiration();
    if (document.querySelector("ty-artist-lib")) loadArtistLib();
    document.querySelectorAll("form[data-validate]").forEach(validate);
    if (document.documentElement.dataset.pageLevel === "primary" && !document.querySelector("ty-sidebar")) {
      const bar = document.createElement("ty-sidebar");
      const section = sectionOf(location.pathname);
      if (section) bar.setAttribute("active", section);
      if (!document.querySelector("ty-header, ty-oc-top")) bar.setAttribute("solo", "");
      document.body.prepend(bar);
    }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();

  /* 首页 Tab 卡片按分类单独渲染（首页-版本2 分类板块）：html 出整组卡片，video 取悬停预览，open 打开同一个作品详情 */
  // 页面可接管某个 Tab 的卡片：HOME_TABS[key].render(item) 出卡片、open(item, card) 处理点击（首页免费资产接资产库卡片和资产详情）；分类互斥的 Tab 板块里只出第一个分类；html / openItems 可传页面自己的条目，条目带 video、intro 时预览和详情用它们
  const homeItems = (key) => {
    const conf = HOME_TABS[key];
    return conf.chips?.[0] && conf.chips[0] !== "全部" ? itemsForChip(key, conf, conf.chips[0]) : conf.items;
  };
  const homeCards = {
    html: (key, items = homeItems(key)) => items.map(HOME_TABS[key].render || CARDS[HOME_TABS[key].card]).join(""),
    video: (key, index) => (VIEW[key] ? VIEW[key](homeItems(key)[index], index).video || "" : ""),
    open: (key, index, host) => (HOME_TABS[key].open ? HOME_TABS[key].open(homeItems(key)[index]) : VIEW[key] && playViewer().open({ key, items: homeItems(key), index, host })),
    openItems: (key, items, index, host) => VIEW[key] && playViewer().open({ key, items, index, host }),
  };

  /* 竖版海报卡（爆款AI剧 / 剧本广场 / IP广场）底色取封面里最深的颜色：封面缩到 32×32，看下半部分（渐隐进卡片底的那段），
     按亮度取最深的 25% 像素求平均，颜色原样使用、不加饱和度；只有比较亮的图会整体压暗到亮度 0.3 以内（保证白字可读），
     接近纯黑的整体抬到亮度 0.13（不比页面底还黑），色调不变。
     写进卡片的 --hcard-tone（样式见 home-tabs.css）。同一张图只算一次；之后渲染或复制出来的卡片由 MutationObserver 补上 */
  const initCardTone = () => {
    const SEL = ".hcard--drama .hcard__media img, .hcard--script .hcard__media img";
    const SIZE = 32;
    const cache = new Map();
    const canvas = Object.assign(document.createElement("canvas"), { width: SIZE, height: SIZE });
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const toneOf = (img) => {
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.drawImage(img, 0, 0, SIZE, SIZE);
      const data = ctx.getImageData(0, SIZE / 2, SIZE, SIZE / 2).data;
      const px = [];
      for (let i = 0; i < data.length; i += 4) px.push([data[i], data[i + 1], data[i + 2], data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114]);
      px.sort((x, y) => x[3] - y[3]);
      const dark = px.slice(0, Math.max(1, Math.round(px.length * 0.25)));
      const [r, g, b, lum] = [0, 1, 2, 3].map((k) => dark.reduce((s, p) => s + p[k], 0) / dark.length);
      const k = Math.min(1, (0.3 * 255) / Math.max(lum, 1));
      const lift = Math.max(0, 0.13 * 255 - lum * k);
      return `rgb(${[r, g, b].map((c) => Math.round(Math.min(255, c * k + lift))).join(" ")})`;
    };
    const apply = (img) => {
      const card = img.closest(".hcard");
      if (!card) return;
      const set = () => {
        const src = img.currentSrc || img.src;
        if (!cache.has(src)) {
          try { cache.set(src, toneOf(img)); } catch { return; }
        }
        card.style.setProperty("--hcard-tone", cache.get(src));
      };
      if (img.complete && img.naturalWidth) set();
      else img.addEventListener("load", set, { once: true });
    };
    const scan = (root) => {
      if (root.matches?.(SEL)) apply(root);
      root.querySelectorAll?.(SEL).forEach(apply);
    };
    scan(document);
    new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach((node) => { if (node.nodeType === 1) scan(node); }))).observe(document.body, { childList: true, subtree: true });
  };

  /* 鼠标流星（基座/组件/cursor-trail.css）：系统光标不变，鼠标滑过时在画布上拖出一道流星尾巴——头部白亮、尾部渐细渐淡，约 0.22 秒消失。
     颜色取 --reference-primary-strong / --text-text-static-white；只在移动时逐帧绘制，停下即停止；触屏、减少动态效果、<html data-cursor-trail="off"> 不启用 */
  const initCursorTrail = () => {
    const root = document.documentElement;
    if (root.dataset.cursorTrail === "off" || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const cv = document.createElement("canvas");
    cv.className = "ty-cursor-trail";
    cv.setAttribute("aria-hidden", "true");
    const ctx = cv.getContext("2d");
    const topLayer = "showPopover" in cv;
    if (topLayer) cv.popover = "manual";
    document.body.append(cv);
    const raise = () => {
      if (!topLayer) return;
      if (cv.matches(":popover-open")) cv.hidePopover();
      cv.showPopover();
    };
    raise();
    let w = 0, h = 0;
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    addEventListener("resize", size, { passive: true });
    const rgb = (name) => {
      ctx.fillStyle = "#000";
      ctx.fillStyle = getComputedStyle(root).getPropertyValue(name).trim() || "#000";
      const v = ctx.fillStyle;
      return v.startsWith("#") ? [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)) : v.match(/[\d.]+/g).slice(0, 3).map(Number);
    };
    let tint, white, light;
    const palette = () => { tint = rgb("--reference-primary-strong"); white = rgb("--text-text-static-white"); light = root.dataset.theme === "light"; };
    palette();
    new MutationObserver(palette).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    const mix = (k) => tint.map((c, i) => Math.round(c + (white[i] - c) * k));
    const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;

    const LIFE = 200, REACH = 90;
    const pts = [];
    let frame = 0, box = null, dialog = null;
    const draw = (now) => {
      frame = 0;
      while (pts.length && now - pts[0].t > LIFE) pts.shift();
      let span = 0;
      for (let i = pts.length - 1; i > 0; i--) {
        const a = pts[i], b = pts[i - 1], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (span + d > REACH) {
          const r = (REACH - span) / d;
          b.x = a.x + (b.x - a.x) * r;
          b.y = a.y + (b.y - a.y) * r;
          pts.splice(0, i - 1);
          span = REACH;
          break;
        }
        span += d;
      }
      if (box) ctx.clearRect(box[0], box[1], box[2] - box[0], box[3] - box[1]);
      box = null;
      if (pts.length < 2) { if (pts.length) frame = requestAnimationFrame(draw); return; }
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const p of pts) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
      box = [x0 - 24, y0 - 24, x1 + 24, y1 + 24];
      ctx.globalCompositeOperation = light ? "source-over" : "lighter";
      const life = (p) => Math.max(0, 1 - (now - p.t) / LIFE);
      const tail = pts[0], tip = pts[pts.length - 1], fade = Math.min(1, life(tip) * 1.6);
      const ribbon = (width, stops) => {
        const n = pts.length, left = [], right = [];
        for (let i = 0, run = 0; i < n; i++) {
          const p = pts[i], a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, n - 1)];
          if (i) run += Math.hypot(p.x - a.x, p.y - a.y);
          const k = life(p) * (span ? run / span : 1);
          const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, hw = width(k) / 2;
          left.push([p.x - (dy / len) * hw, p.y + (dx / len) * hw]);
          right.push([p.x + (dy / len) * hw, p.y - (dx / len) * hw]);
        }
        ctx.beginPath();
        ctx.moveTo(left[0][0], left[0][1]);
        for (let i = 1; i < n; i++) ctx.lineTo(left[i][0], left[i][1]);
        for (let i = n - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
        ctx.closePath();
        const g = ctx.createLinearGradient(tail.x, tail.y, tip.x, tip.y);
        stops.forEach(([at, c, alpha]) => g.addColorStop(at, rgba(c, alpha * fade)));
        ctx.fillStyle = g;
        ctx.fill();
      };
      ribbon((k) => 1 + k * 9, [[0, tint, 0], [1, tint, light ? 0.12 : 0.18]]);
      ribbon((k) => 0.3 + k * 2.4, [[0, tint, 0], [0.6, tint, 0.5], [1, light ? tint : white, 0.65]]);
      const head = pts[pts.length - 1], hk = life(head);
      if (hk > 0) {
        const g = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 9);
        g.addColorStop(0, rgba(light ? tint : white, 0.55 * hk));
        g.addColorStop(0.25, rgba(tint, 0.28 * hk));
        g.addColorStop(1, rgba(tint, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(head.x, head.y, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };
    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || reduce.matches) return;
      const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      const now = performance.now();
      for (const c of list.length ? list : [e]) {
        const last = pts[pts.length - 1];
        if (!last || Math.abs(c.clientX - last.x) + Math.abs(c.clientY - last.y) > 1) pts.push({ x: c.clientX, y: c.clientY, t: Math.min(c.timeStamp || now, now) });
      }
      if (pts.length > 64) pts.splice(0, pts.length - 64);
      if (!frame) frame = requestAnimationFrame(draw);
    }, { passive: true });
    addEventListener("pointerover", (e) => {
      const open = e.target instanceof Element ? e.target.closest("dialog[open], [popover]:popover-open") : null;
      if (open !== dialog) { dialog = open; if (open) raise(); }
    }, { passive: true });
    const stop = () => { pts.length = 0; };
    document.addEventListener("mouseleave", stop);
    addEventListener("blur", stop);
  };

  window.TY = { icon, AppElement, HOME_TABS, validate, toast, homeCards };
})();
