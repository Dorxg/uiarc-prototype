/* 首页 · IP 对话弹窗：首页-IP预览.js 里点哪只 Vimo，就在 document 上派发 vimo:chat（detail: { id, name }），这里弹出对话面板
   打开时右下的 Vimo 收起（首页-IP对话.css 里按 body.is-ipchat 藏），面板贴右边占它们的位置；拖左边 / 上边 / 左上角改大小，尺寸记在本地，双击把手恢复默认；「放大」铺满视口，「缩小」回来；「收起」或 Esc 关掉
   交互按 Figma ❖ Product Components（8969:46184）的 chat / input / input下拉：
   输入框——上传、模型选择（长期记忆 + 基础模型）、快速 / 专家模式、联网开关、语音；
   对话——思考过程（深度思考、调用技能：理解问题 → 调用技能 → 整理回答，按短视频对话的过程折叠）、回答完成后的操作条（悬停出现：重新生成 n/m、复制、引用、赞、踩、更多：对话详情 / 子对话（仅编辑器）/ 删除）和追问推荐；我的提问悬停可复制、编辑重发；
   历史——顶栏「提问记录」列出本次会话的提问，「历史会话」列出全部会话，可搜索、重命名、删除。
   回复是预设文案（首页-IP对话-问答.js），按问题原文对上各自的回答和追问，边出字边排版；语音识别是模拟 */
(() => {
  const base = document.currentScript.src;
  const asset = (path) => new URL(path, base).href;
  const SIZE_KEY = "ty-ipchat-size";
  // 页面内嵌（剧本编辑器）：先写 window.IPCHAT_CONFIG，mount 是停靠的容器，面板常驻、不浮层、不拖尺寸，「收起」派发 ipchat:toggle 交给页面收栏，folded 为真时一进来就收着；
  // caps / routes / links / qa / suggest / ask / placeholder 换成这个页面的技能和问答，title 是当前作品（替掉项目下拉），insert 打开回答的「插入到文档」（派发 ipchat:insert）
  // 切换陪伴：顶栏头像是按钮（右下带切换角标），点开列出可换的 Vimo；欢迎卡片问候下面单独一行「切换陪伴」小胶囊（「Hi，我是 X」是招手时的气泡），点小头像直接换
  // （首页三只都在，页面可用 cast 指定）；选中的记在本地，没选过是狐狸；换了派发 ipchat:who，首页右下露的那只跟着换；
  // 第一次打开（还没换过）时小头像挨个蹦一下，Vimo 提一句还有别的小伙伴，只提这一次
  const CFG = window.IPCHAT_CONFIG || {};
  const DOCK = !!CFG.mount;
  const CAST = CFG.cast?.length > 1 ? CFG.cast : DOCK ? null : ["sprite", "fox", "robot"];
  // 选中的陪伴全站共用一份（首页、编辑器、收起时露出的那只都跟它走）；以前按页面分开记的值，没有共用值时读一次
  const WHO_KEY = "ty-ipchat-who";
  const readWho = () => { try { return localStorage.getItem(WHO_KEY) || localStorage.getItem(`ty-ipchat-who:${CFG.scope || "site"}`); } catch { return null; } };
  const IPS = {
    sprite: {
      name: "Lumi",
      cn: "露米",
      trait: "温暖、灵动",
      lines: ["灵感咻咻咻~", "一起冒个泡~", "想写个什么故事？"],
      ask: "我今天能\u200b帮你什么？",
      suggest: ["给我三个都市悬疑短剧的灵感", "帮我生成一份故事大纲，要有反转", "创作底层精英逆袭破局的励志短剧剧本", "帮我写一个开篇三秒就抓人的剧本钩子", "把这句灵感扩写成人物小传：落魄千金重回豪门", "最近有哪些冷门但好看的题材？"],
    },
    fox: {
      name: "Vimo",
      cn: "维莫",
      trait: "机灵、聪明、有个性",
      lines: ["一起做个爆款吧", "导演就位~", "今天拍点什么？"],
      ask: "今天想做个\u200b什么爆款？",
      suggest: ["现在什么题材的短剧最火？", "帮我做一部重生复仇的短剧", "怎么把小说改成解说剧？", "重生复仇和甜宠，哪个更容易爆？", "帮我把爆款短剧的前三集拆一下", "一部 60 集的短剧大概要做多久？"],
    },
    robot: {
      name: "Tino",
      cn: "提诺",
      trait: "智能、冷静、可靠",
      lines: ["滴滴，算力已就绪", "检测到创作者！", "流程随时可以跑~"],
      ask: "需要我帮你\u200b跑个流程吗？",
      suggest: ["帮我跑一遍短剧一键成片流程", "怎么用无限画布批量出分镜？", "视频转绘支持哪些风格？", "帮我把一部小说做成十集解说剧", "分镜图怎么保持角色一致？", "短视频能自动加字幕吗？"],
    },
  };
  if (CFG.suggest) Object.values(IPS).forEach((ip) => { ip.suggest = CFG.suggest; ip.ask = CFG.ask || ip.ask; });
  // ask 里的 \u200b 是面板拖窄后标题唯一的换行点，配合 word-break: keep-all，不会从词中间断开
  // 欢迎页「我可以帮你」：带 href 的点了进对应板块（首页，跟首页功能卡同一个入口）；带 q 的点一下直接问这句（剧本编辑器的配置）
  const CAPS = CFG.caps || [
    { name: "短剧", icon: "drama-short", href: "../影视/影视首页.html" },
    { name: "解说剧", icon: "drama-explain", href: "../影视/影视首页.html?kind=解说剧" },
    { name: "剧本创作", icon: "book", href: "../剧本/剧本首页.html" },
    { name: "无限画布", icon: "canvas", href: "../画布/画布首页.html" },
    { name: "视频转绘", icon: "redraw", href: "../转绘/转绘首页.html" },
    { name: "短视频", icon: "short", href: "../短视频/短视频-首页.html" },
  ].map((c) => ({ ...c, href: asset(c.href) }));
  // 技能路由：没对上问答文件里的具体问题时，按关键词判断是哪个技能，技能卡和入口链接用这里的
  const ROUTES = CFG.routes || [
    { re: /解说/, skill: "解说剧", step: "一键成片", href: "../影视/影视首页.html?kind=解说剧" },
    { re: /剧本|大纲|故事|灵感|小说|悬疑/, skill: "剧本创作", step: "剧本生成", href: "../剧本/剧本首页.html" },
    { re: /短剧|爆款|一键|成片|复仇|逆袭|题材/, skill: "短剧", step: "一键成片", href: "../影视/影视首页.html" },
    { re: /画布|分镜|出图/, skill: "无限画布", step: "分镜出图", href: "../画布/画布首页.html" },
    { re: /转绘|风格/, skill: "视频转绘", step: "风格转换", href: "../转绘/转绘首页.html" },
    { re: /短视频|拍/, skill: "短视频", step: "脚本生成", href: "../短视频/短视频-首页.html" },
  ].map((r) => ({ ...r, href: asset(r.href) }));
  const QA = CFG.qa || window.IPCHAT_QA;
  // 剧本编辑器（停靠）专有，Figma「编辑器-对外-light」的 AI对话：
  // tabs——会话排成标签（多出来的收进「+N」），关掉的会话进「更多 › 历史会话」归档表，可恢复；提问记录收进顶栏「更多」菜单
  // mentions——输入框「@」引用文档（带 sub 的有二级菜单）；bench——「AI搜索」输入对标剧名，挂一份对标短剧的 AI 文档
  // funcs——输入框「技能」菜单里的平台功能 [{ name, icon, route }]；skills——「Skill」浮层的平台技能，排在「智能识别」（不挂技能）后面；
  // 两个入口共用一个选中位：选了哪个，输入框顶上出它的标签，再问就按它答；mySkills——「我的技能」的初始内容，之后存在本地；
  // skillEditor(opts)——手动创建 / 上传本地 Skill / 编辑的弹窗，返回 Promise<{ name, desc, files } | null>；选中技能后工具栏出技能标签
  // voice: false 不出语音；有 bench 时「AI搜索」收进附件菜单；
  // quickAsk——{ cats, recommend: [{ q, cat }] }：有了对话后输入框右下出「恢复提问」和「我的提问」，后者打开快速提问弹窗（我的提问 / 推荐提问 / 我的收藏）
  // hi——欢迎语，{name} 换成当前陪伴的名字；seed——预置的历史会话 [问题, 几小时前]；web: false 不出联网；project: false 顶栏不出项目（编辑器本身就在项目里）
  const TABS = DOCK && !!CFG.tabs;
  const MENTIONS = CFG.mentions || null;
  const SKILLS = CFG.skills || null;
  const FUNCS = CFG.funcs || null;
  const BENCH = CFG.bench || null;
  const QUICK = CFG.quickAsk || null;
  const HI = (CFG.hi || "Hi，我是 {name}").split("{name}");
  // 没对上技能时回答下面给的入口
  const FALLBACK_LINKS = CFG.links || [ROUTES[2], ROUTES[1], ROUTES[0]];
  const FILES_LINKS = CFG.links || [ROUTES[1], ROUTES[2], ROUTES[0]];
  const MODELS = [
    { name: "DeepSeek", icon: "logo-deepseek" },
    { name: "通义千问", icon: "logo-qwen" },
    { name: "豆包", img: "./assets/model-doubao.png" },
    { name: "长文本", icon: "letter-text" },
    { name: "复杂任务", icon: "file-clock" },
    { name: "性能版", icon: "square-activity" },
  ];
  const MODES = [
    { id: "fast", name: "快速模式", short: "快速", desc: "秒回，适合日常问答", icon: "zap" },
    { id: "balanced", name: "均衡模式", short: "均衡", desc: "想一想再答，兼顾速度和质量", icon: "sparkle" },
    { id: "expert", name: "专家模式", short: "专家", desc: "深度思考，适合复杂创作", icon: "brain" },
  ];
  const NOTE = "本回答由 AI 生成，内容仅供参考，请仔细甄别。";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  const icon = (id) => `<svg class="i"><use href="#i-${id}" /></svg>`;
  // 「@」引用名：输入框和发出去的气泡里都用品牌渐变标出来（只认 CFG.mentions 里有的名字）
  const subOf = (m) => (typeof m.sub === "function" ? m.sub() : m.sub).map((v) => (typeof v === "string" ? { label: v, value: v } : v));
  const mentionValues = () => (MENTIONS || []).flatMap((m) => (m.sub ? subOf(m).map((v) => v.value) : [m.name]));
  const reEsc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const mentionRe = () => {
    const names = mentionValues().sort((x, y) => y.length - x.length).map(reEsc);
    return names.length ? new RegExp(`@(?:${names.join("|")})(?=\\s|$)`, "g") : null;
  };
  const markMentions = (text) => {
    const re = MENTIONS && mentionRe();
    if (!re) return esc(text);
    let out = "", last = 0;
    for (const hit of text.matchAll(re)) {
      out += `${esc(text.slice(last, hit.index))}<span class="ipchat__mention">${esc(hit[0])}</span>`;
      last = hit.index + hit[0].length;
    }
    return out + esc(text.slice(last));
  };
  const hello = () => {
    const h = new Date().getHours();
    if (h >= 5 && h < 11) return "早上好，";
    if (h >= 11 && h < 14) return "中午好，";
    if (h >= 14 && h < 18) return "下午好，";
    if (h >= 18 && h < 23) return "晚上好，";
    return "夜深了，";
  };
  const tool = (act, id, label, tipAlign) => `<button type="button" class="ipchat__tool" data-act="${act}" aria-label="${label}" data-tip="${label}"${tipAlign ? ` data-tip-placement="bottom" data-tip-align="${tipAlign}"` : ""}>${icon(id)}</button>`;
  const ATTACH_TIP = ["-支持文档（30万字、5个）", "-可上传 .doc / .docx / .pdf", "-支持图片（单张≤20MB，10张）"].join("\n");
  const pad = (n) => String(n).padStart(2, "0");
  const stamp = (t) => `${t.getFullYear()}/${t.getMonth() + 1}/${t.getDate()} ${pad(t.getHours())}:${pad(t.getMinutes())}:${pad(t.getSeconds())}`;

  // 切换陪伴：单独一行放在问候下面，悬停头像的提示往下出，不盖问候；「Hi，我是 X~」不写进问候，招手时形象头顶冒气泡说
  const castPill = CAST ? `<span class="ipchat__cast" role="group" aria-label="切换陪伴"><span>切换陪伴</span>${CAST.map((id) => `<button type="button" data-act="pick-who" data-v="${id}" aria-label="${IPS[id].name} ${IPS[id].cn}" aria-pressed="false" data-tip="${IPS[id].name} · ${IPS[id].trait}" data-tip-placement="bottom"><img src="${asset(`./assets/vimo/${id}-head.webp`)}" alt="" /></button>`).join("")}</span>` : "";
  const panel = document.createElement("section");
  panel.className = "ipchat";
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "跳跃AI 对话");
  panel.innerHTML = `
    <span class="ipchat__grip ipchat__grip--x" data-resize="x" aria-hidden="true"></span>
    <span class="ipchat__grip ipchat__grip--y" data-resize="y" aria-hidden="true"></span>
    <span class="ipchat__grip ipchat__grip--xy" data-resize="xy" aria-hidden="true"></span>
    <header class="ipchat__head">
      <div class="ipchat__lead">
        <span class="ipchat__brand">${CAST ? `<button type="button" class="ipchat__logo ipchat__logo--pick" data-act="who" aria-label="切换陪伴" aria-haspopup="menu" aria-expanded="false" data-tip="切换陪伴" data-tip-placement="bottom" data-tip-align="start"><img alt="" /><span class="ipchat__logo-badge" aria-hidden="true">${icon("swap")}</span></button>` : `<span class="ipchat__logo"><img alt="" /></span>`}<span class="ipchat__think" aria-hidden="true"><i></i><i></i><i></i></span><span>跳跃<b>AI</b></span></span>
        ${CFG.project === false ? "" : `<span class="ipchat__line" aria-hidden="true"></span>
        ${CFG.title ? `<span class="ipchat__work" title="${esc(CFG.title)}">${icon("doc")}<span>${esc(CFG.title)}</span></span>` : `<ty-dropdown icon="folder"><select aria-label="切换项目"><option selected>项目名称</option><option>逆袭之路·第一季</option><option>重生千金不好惹</option><option>都市悬疑解说合集</option></select></ty-dropdown>`}`}
      </div>
      <div class="ipchat__tools">
        ${TABS ? "" : `<button type="button" class="ipchat__tool" data-act="qlist" aria-label="提问记录" aria-expanded="false" data-tip="提问记录" data-tip-placement="bottom" data-tip-align="center" hidden>${icon("list")}</button>`}
        ${tool("new", "chat-new", "新增会话", "center")}
        ${TABS ? tool("head-more", "more", "更多", "end") : tool("history", "history", "历史会话", "center")}
        ${tool("zoom", "fullscreen", "放大", "end")}
        ${tool("close", "minimize", DOCK ? "收起对话" : "收起", "end")}
      </div>
    </header>
    ${TABS ? `<nav class="ipchat__tabs" aria-label="会话" hidden></nav>` : ""}
    <div class="ipchat__body">
      <div class="ipchat__col ipchat__welcome">
        <section class="ipchat__hero">
          <div class="ipchat__hero-text">
            <h2 class="ipchat__hello"><span data-hello></span><span data-ask></span></h2>
            ${castPill}
          </div>
          <span class="ipchat__ip" aria-hidden="true">
            <span class="ipchat__ip-rig"><span class="ipchat__ip-parts">${["body", "down", "blink", "arm"].map((p) => `<img data-part="${p}" alt="" />`).join("")}</span></span>
            <span class="ipchat__fx"></span>
            <i class="ipchat__spark"></i><i class="ipchat__spark"></i><i class="ipchat__spark"></i>
          </span>
        </section>
        <section class="ipchat__block" aria-label="我可以帮你">
          <h3 class="ipchat__block-title">我可以帮你</h3>
          <ul class="ipchat__caps">${CAPS.map((c) => `<li>${c.href ? `<a href="${c.href}">` : `<button type="button" data-act="cap" data-q="${c.q}">`}<span class="ipchat__cap-ic">${icon(c.icon)}</span><span>${c.name}</span>${c.href ? "</a>" : "</button>"}</li>`).join("")}</ul>
        </section>
        <section class="ipchat__block" aria-label="猜你想问">
          <div class="ipchat__block-head"><h3 class="ipchat__block-title">猜你想问</h3><button type="button" class="ipchat__swap" data-act="swap">${icon("refresh")}<span>换一换</span></button></div>
          <ul class="ipchat__suggest"></ul>
        </section>
      </div>
      <div class="ipchat__col ipchat__log" aria-live="polite"></div>
    </div>
    <section class="ipchat__hist" hidden aria-label="历史会话">
      <div class="ipchat__col ipchat__hist-in">
        <div class="ipchat__hist-head"><button type="button" class="ipchat__tool" data-act="hist-back" aria-label="返回对话">${icon("chevron-l")}</button><h3>历史会话</h3></div>
        <label class="ipchat__search">${icon("search")}<input type="search" placeholder="搜索会话" aria-label="搜索会话" /></label>
        <div class="ipchat__hist-list"></div>
      </div>
    </section>
    <div class="ipchat__pop ipchat__qpop" hidden role="dialog" aria-label="提问记录">
      <div class="ipchat__qpop-head"><h4>提问记录</h4><button type="button" class="ipchat__tool" data-act="qlist-close" aria-label="收起提问记录">${icon("list-indent")}</button></div>
      <ol class="ipchat__qlist"></ol>
    </div>
    <div class="ipchat__pop ipchat__menu" hidden role="menu"></div>
    <footer class="ipchat__foot">
      <div class="ipchat__jump">
        <button type="button" data-act="jump-top" aria-label="回到开头" hidden>${icon("chevron-u")}</button>
        <button type="button" data-act="jump-end" aria-label="回到最新" hidden>${icon("chevron")}</button>
      </div>
      <form class="ipchat__col ipchat__composer">
        ${SKILLS || FUNCS ? `<div class="ipchat__picked" hidden><span class="ipchat__pickchip"><span></span><button type="button" data-act="skill-clear" aria-label="取消技能">${icon("close")}</button></span></div>` : ""}
        <div class="ipchat__quote" hidden><span class="ipchat__quote-text"></span><button type="button" class="ipchat__unquote" data-act="unquote" aria-label="取消引用">${icon("close")}</button></div>
        <div class="ipchat__files" hidden></div>
        ${MENTIONS ? `<div class="ipchat__field"><div class="ipchat__mirror" aria-hidden="true"></div>` : ""}<textarea rows="3" placeholder="${esc(CFG.placeholder || "请将您遇到的问题告诉我，使用 Shift+Enter 或 Ctrl+Enter 换行...")}" aria-label="输入问题"></textarea>${MENTIONS ? "</div>" : ""}
        <div class="ipchat__bar">
          <div class="ipchat__group">
            <button type="button" class="ipchat__tool ipchat__tool--attach" data-act="attach" aria-label="${BENCH ? "上传文件 / 搜索对标剧" : "上传文件"}" data-tip="${BENCH ? "上传文件 / 搜索对标剧" : ATTACH_TIP}" data-tip-align="start"${BENCH ? ' aria-haspopup="menu" aria-expanded="false"' : ""}>${icon("attach")}</button>
            ${MENTIONS ? tool("at", "at", "引用") : ""}
            <button type="button" class="ipchat__pick" data-act="tune" aria-haspopup="dialog" aria-expanded="false"><span class="ipchat__pick-model"></span><span class="ipchat__pick-mode"></span>${icon("chevron")}</button>
            ${FUNCS ? tool("funcs", QUICK ? "grid-plus" : "grid-add", "技能") : ""}
            ${SKILLS ? tool("skills", "skill-slash", "Skill") : ""}
            ${tool("web", "globe", "联网查询")}
          </div>
          ${BENCH ? `<label class="ipchat__bench" hidden>${icon("search")}<input type="search" placeholder="${esc(BENCH.placeholder || "输入对标剧名")}" aria-label="${esc(BENCH.placeholder || "输入对标剧名")}" maxlength="40" /><button type="button" data-act="bench-close" aria-label="关闭 AI搜索">${icon("close")}</button></label>` : ""}
          <div class="ipchat__group">
            ${QUICK ? `<span class="ipchat__asks">${tool("redo", "redo", "恢复提问")}${tool("quick", "quick-ask", "我的提问")}</span>` : tool("redo", "redo", "恢复上次输入")}
            ${CFG.voice === false ? "" : tool("voice", "mic", "语音输入")}
            <button type="submit" class="ipchat__send" aria-label="发送" disabled>${icon("arrow-up")}</button>
          </div>
          <div class="ipchat__voice" role="status" aria-label="正在录音" hidden>
            ${icon("mic")}<span class="ipchat__timer">00:00</span>
            <button type="button" class="ipchat__voice-x" data-act="voice-cancel" aria-label="取消录音">${icon("close")}</button>
            <button type="button" class="ipchat__voice-ok" data-act="voice-ok" aria-label="完成录音">${icon("check")}</button>
          </div>
        </div>
        <!-- 模型与模式（参考 Codex）：胶囊只写「模型 模式」；浮层中间大字是当前回答方式，下面是模型（点进去换模型），底下一条滑杆选快速 / 均衡 / 专家；
             左上角长期记忆开关，右上角恢复默认 -->
        <div class="ipchat__pop ipchat__tune" hidden role="dialog" aria-label="模型与模式">
          <div class="ipchat__tv ipchat__tv--main">
            <div class="ipchat__lvl-head">
              <button type="button" class="ipchat__lvl-btn" role="switch" aria-checked="true" aria-label="长期记忆" data-act="memory" data-tip="长期记忆：已开启" data-tip-placement="bottom" data-tip-align="start">${icon("history")}</button>
              <div class="ipchat__lvl-title">
                <b class="ipchat__lvl-name"></b>
                <button type="button" class="ipchat__lvl-model" data-act="tune-models" aria-label="选择模型"><span></span>${icon("chevron-r")}</button>
          </div>
              <button type="button" class="ipchat__lvl-btn" data-act="tune-reset" aria-label="恢复默认" data-tip="恢复默认" data-tip-placement="bottom" data-tip-align="end">${icon("rotate-ccw")}</button>
            </div>
            <div class="ipchat__lvl" role="slider" tabindex="0" aria-label="回答方式" aria-valuemin="0" aria-valuemax="${MODES.length - 1}" aria-valuenow="0">
              <span class="ipchat__lvl-fill"></span>
              ${MODES.map((m, k) => `<span class="ipchat__lvl-dot" style="--at: ${k / (MODES.length - 1)}"></span>`).join("")}
              <span class="ipchat__lvl-thumb"></span>
            </div>
            <p class="ipchat__lvl-desc"></p>
          </div>
          <div class="ipchat__tv ipchat__tv--models" aria-hidden="true">
            <button type="button" class="ipchat__tv-back" data-act="tune-back">${icon("chevron-l")}<span>选择模型</span></button>
          <div class="ipchat__opts" role="listbox" aria-label="基础模型">
            ${MODELS.map((m, k) => `<button type="button" class="ipchat__opt" role="option" aria-selected="${k === 0}" data-act="model" data-v="${m.name}">${m.img ? `<img class="ipchat__opt-logo" src="${asset(m.img)}" alt="" />` : icon(m.icon)}<span>${m.name}</span>${icon("check")}</button>`).join("")}
          </div>
          </div>
        </div>
        ${BENCH ? `<div class="ipchat__pop ipchat__menu ipchat__attach" hidden role="menu" aria-label="上传文件 / 搜索对标剧">
          <button type="button" role="menuitem" data-act="attach-file">${icon("file-up")}<span><b>上传文件</b><small>支持 Word、PDF 文档和图片</small></span></button>
          <button type="button" role="menuitem" data-act="bench">${icon("file-search")}<span><b>搜索对标剧</b><small>输入剧名，挂一份对标短剧文档</small></span></button>
        </div>` : ""}
        ${MENTIONS ? `<div class="ipchat__pop ipchat__at" hidden role="dialog" aria-label="选择引用的内容">
          <div class="ipchat__at-head"><button type="button" class="ipchat__at-back" data-act="at-back" aria-label="返回" hidden>${icon("chevron-l")}</button><b>选择引用的内容</b><span class="ipchat__at-count" hidden></span></div>
          <div class="ipchat__at-list" role="listbox" aria-multiselectable="true"></div>
        </div>` : ""}
        ${FUNCS ? `<div class="ipchat__pop ipchat__menu ipchat__funcs" hidden role="menu" aria-label="技能">
          ${FUNCS.map((s, k) => `<button type="button" role="menuitemradio" aria-checked="false" data-act="func-pick" data-k="f${k}">${icon(s.icon)}<span>${esc(s.name)}</span>${icon("check")}</button>`).join("")}
        </div>` : ""}
        ${SKILLS ? `<div class="ipchat__pop ipchat__skills" hidden role="dialog" aria-label="Skill">
          <div class="ipchat__sk-head">
            <div class="seg ipchat__sk-tabs" role="tablist" aria-label="技能分类"><button type="button" class="seg__item" role="tab" aria-selected="true" data-act="sk-tab" data-v="platform">平台技能</button><button type="button" class="seg__item" role="tab" aria-selected="false" data-act="sk-tab" data-v="mine">我的技能</button></div>
            <button type="button" class="ipchat__sk-new" data-act="sk-new" aria-haspopup="menu" aria-expanded="false">${icon("plus")}创建技能</button>
            <div class="ipchat__pop ipchat__menu ipchat__sk-menu" role="menu" hidden>
              <button type="button" role="menuitem" data-act="sk-create">${icon("compose")}<span>手动创建 Skill</span></button>
              <button type="button" role="menuitem" data-act="sk-upload">${icon("upload")}<span>上传本地 Skill</span></button>
        </div>
          </div>
          <div class="ipchat__sk-list" role="menu" aria-label="平台技能"></div>
        </div>` : ""}
        <input class="ipchat__picker" type="file" multiple accept="image/*,.txt,.md,.pdf,.doc,.docx" hidden />
      </form>
    </footer>`;
  if (DOCK) {
    panel.classList.add("ipchat--docked");
    panel.setAttribute("role", "complementary");
    panel.querySelectorAll("[data-resize]").forEach((grip) => grip.remove());
    panel.querySelector('[data-act="zoom"]').hidden = true;
  }
  if (QUICK) panel.classList.add("ipchat--quick");

  const $ = (sel) => panel.querySelector(sel);
  const body = $(".ipchat__body");
  const log = $(".ipchat__log");
  const hist = $(".ipchat__hist");
  const histList = $(".ipchat__hist-list");
  const search = hist.querySelector("input");
  // 带会话标签时没有单独的按钮，提问记录收在顶栏「更多」菜单里
  const qBtn = $('[data-act="qlist"]');
  let hasQs = false;
  const qpop = $(".ipchat__qpop");
  const menu = $(".ipchat__menu");
  const jumpTop = $('[data-act="jump-top"]');
  const jumpEnd = $('[data-act="jump-end"]');
  const form = $(".ipchat__composer");
  const input = form.querySelector("textarea");
  const send = form.querySelector(".ipchat__send");
  const zoomBtn = $('[data-act="zoom"]');
  const quoteRow = form.querySelector(".ipchat__quote");
  const filesRow = form.querySelector(".ipchat__files");
  const picker = form.querySelector(".ipchat__picker");
  const redoBtn = form.querySelector('[data-act="redo"]');
  const tuneBtn = form.querySelector('[data-act="tune"]');
  const webBtn = form.querySelector('[data-act="web"]');
  const voice = form.querySelector(".ipchat__voice");
  const timer = voice.querySelector(".ipchat__timer");
  redoBtn.hidden = true;
  if (CFG.web === false) webBtn.hidden = true;
  const tabsRow = $(".ipchat__tabs");
  const atPop = form.querySelector(".ipchat__at");
  const mirror = form.querySelector(".ipchat__mirror");
  const skillPop = form.querySelector(".ipchat__skills");
  const pickRow = form.querySelector(".ipchat__picked");
  const funcPop = form.querySelector(".ipchat__funcs");
  const bar = form.querySelector(".ipchat__bar");
  const benchBar = form.querySelector(".ipchat__bench");
  const benchInput = benchBar?.querySelector("input");
  let who = IPS[CFG.who] ? CFG.who : "fox";
  if (CAST?.includes(readWho())) who = readWho();
  let opener = null;
  let replyRun = 0;
  const prefs = { model: MODELS[0].name, mode: "fast", web: false, memory: true };

  const hero = $(".ipchat__hero");
  const ipFig = $(".ipchat__ip");
  const rig = ipFig.querySelector(".ipchat__ip-rig");
  const fx = ipFig.querySelector(".ipchat__fx");
  const swapBtn = $(".ipchat__swap");
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
  // 欢迎页上一直没人操作，Vimo 自己找点事做：说句话、招手、敲电脑（精灵和机甲猫没有电脑的切图，改成看书）、想事情，
  // 再冒个问号问人还在不在，还没人理就生闷气，最后打盹；鼠标、键盘一动就从头来，睡着了会被吓醒
  // 姿势切图同 首页-IP预览.js 的 ACT：[宽, 高, 头部中心 x]，按站姿 480 高计，换姿势按头对齐；aspect 是站姿切图的宽高比
  const POSE = {
    robot: { hx: 0.5815, aspect: 325 / 480, doze: [329, 427, 0.4116], startle: [355, 442, 0.5113], read: [331, 461, 0.5695], readdown: [333, 462, 0.5676] },
    sprite: { hx: 0.5022, aspect: 451 / 480, doze: [411, 449, 0.4513], startle: [403, 463, 0.4988], read: [401, 478, 0.48], readdown: [404, 481, 0.479] },
    fox: { hx: 0.5994, aspect: 317 / 480, doze: [404, 376, 0.6], startle: [311, 482, 0.5556], laptop: [367, 415, 0.57], laptoplook: [367, 415, 0.57], laptopdone: [367, 415, 0.57] },
  };
  Object.values(POSE).forEach((p) => { p.daze = p.doze; p.shake = p.doze; });
  const CHAT = ["今天想做点什么？", "我在这儿陪你~", "有灵感了吗？"];
  const MOODS = ["is-typing", "is-reading", "is-talking", "is-tilt", "is-tilt-r", "is-stomp", "is-hop", "is-doze"];
  let idleRun = 0;
  let idleTimer = 0;
  let busy = false;
  let asleep = false;
  let lastPoke = Date.now();
  let plan = [];
  let step = 0;
  const onWelcome = () => !panel.hidden && !chatting() && !panel.classList.contains("is-history") && !document.hidden;
  const alive = (run) => run === idleRun && onWelcome();
  const nap = async (ms, run) => {
    await sleep(ms);
    return alive(run);
  };
  const pose = (name) => {
    const box = name && POSE[who][name];
    ipFig.classList.toggle("is-acting", !!box);
    rig.querySelectorAll(".ipchat__act").forEach((img) => img.classList.toggle("is-on", img.dataset.act === name));
    ipFig.style.setProperty("--fx-top", box ? (1 - box[1] / 480).toFixed(3) : "0");
  };
  const mood = (...on) => {
    ipFig.classList.remove(...MOODS);
    ipFig.classList.add(...on);
  };
  const spawn = (cls, html = "") => {
    const el = document.createElement("span");
    el.className = cls;
    el.innerHTML = html;
    fx.append(el);
    return el;
  };
  const fling = (el, frames, opts) => el.animate(frames, { fill: "both", ...opts }).finished.then(() => el.remove(), () => {});
  const pop = (el) => el.animate([{ opacity: 0, transform: "translateY(4px) scale(0.6)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: "cubic-bezier(0.34, 1.6, 0.64, 1)", fill: "both" });
  const drop = (el) => (el.isConnected ? fling(el, [{ opacity: 1 }, { opacity: 0, transform: "scale(0.9)" }], { duration: 160 }) : Promise.resolve());
  const say = async (text, ms, run) => {
    const el = spawn("ipchat__say");
    el.textContent = text;
    pop(el);
    ipFig.classList.add("is-talking");
    const ok = await nap(ms, run);
    ipFig.classList.remove("is-talking");
    await drop(el);
    return ok;
  };
  const mark = (text, kind) => {
    const el = spawn(`ipchat__mark ipchat__mark--${kind}`);
    el.textContent = text;
    el.animate([{ opacity: 0, transform: "translateY(6px) scale(0.3)" }, { opacity: 1, transform: "translateY(-2px) scale(1.15)", offset: 0.6 }, { opacity: 1, transform: "none" }], { duration: 420, easing: "ease-out", fill: "both" });
    return el;
  };
  // 坐下、躺下这种大换姿势时噗一团烟，盖住换切图的那一下
  const poof = () => {
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * Math.PI * 2 + rand(-0.3, 0.3);
      const d = rand(16, 28);
      const s = rand(0.9, 1.4);
      fling(spawn("ipchat__puff"), [
        { opacity: 1, transform: "translate(0, 0) scale(0.3)" },
        { opacity: 1, transform: `translate(${Math.cos(a) * d * 0.6}px, ${Math.sin(a) * d * 0.6}px) scale(${s})`, offset: 0.35 },
        { opacity: 0, transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) scale(${s * 0.6})` },
      ], { duration: 520, easing: "ease-out" });
    }
  };
  const swapPose = async (name, run) => {
    poof();
    await sleep(130);
    if (!alive(run)) return false;
    pose(name);
    return nap(320, run);
  };
  const steam = () => {
    for (let k = 0; k < 3; k += 1) {
      const x = (k - 1) * 9;
      fling(spawn("ipchat__steam"), [{ opacity: 0, transform: `translate(${x}px, 0) scale(0.4)` }, { opacity: 0.9, offset: 0.3 }, { opacity: 0, transform: `translate(${x * 1.6}px, -18px) scale(1.3)` }], { duration: 900, delay: k * 140, easing: "ease-out" });
    }
  };
  const burst = () => {
    for (let k = 0; k < 6; k += 1) {
      const a = -Math.PI / 2 + (k - 2.5) * 0.5;
      fling(spawn("ipchat__burst"), [{ opacity: 0, transform: "translate(0, 0) scale(0.4)" }, { opacity: 1, offset: 0.3 }, { opacity: 0, transform: `translate(${Math.cos(a) * 34}px, ${Math.sin(a) * 28}px)` }], { duration: 700, easing: "ease-out" });
    }
  };
  const zzz = (run) => {
    if (!asleep || !alive(run)) return;
    const el = spawn("ipchat__z");
    el.textContent = Math.random() < 0.5 ? "z" : "Z";
    el.style.fontSize = `${Math.round(rand(10, 15))}px`;
    fling(el, [{ opacity: 0, transform: "translate(0, 0) scale(0.6)" }, { opacity: 1, offset: 0.25 }, { opacity: 0, transform: `translate(${rand(-24, -12)}px, ${rand(-30, -22)}px) scale(1.2)` }], { duration: 2200, easing: "ease-out" });
    setTimeout(() => zzz(run), rand(900, 1400));
  };
  const IDLE = {
    talk: (run) => say(pick([...IPS[who].lines, ...CHAT]), 2400, run),
    wave: (run) => {
      wave();
      return nap(2900, run);
    },
    work: async (run) => {
      const fox = who === "fox";
      const [down, up] = fox ? ["laptop", "laptoplook"] : ["readdown", "read"];
      const doing = fox ? "is-typing" : "is-reading";
      if (!(await swapPose(down, run))) return;
      mood(doing);
      if (!(await nap(2600, run))) return;
      mood();
      pose(up);
      if (!(await say(fox ? "在写分镜呢~" : "这段剧情好上头~", 1800, run))) return;
      pose(down);
      mood(doing);
      if (!(await nap(1800, run))) return;
      mood();
      if (fox) {
        pose("laptopdone");
        burst();
        if (!(await say(pick(["写完啦！", "成片出炉~"]), 1600, run))) return;
      }
      await swapPose("", run);
    },
    think: async (run) => {
      mood("is-tilt");
      const cloud = spawn("ipchat__cloud", "<i></i><i></i><i></i>");
      pop(cloud);
      const ok = await nap(2600, run);
      await drop(cloud);
      if (!ok) return;
      mood("is-hop");
      const bang = mark("!", "bang");
      await say(pick(["有了！", "想到个好点子~"]), 1600, run);
      drop(bang);
      mood();
    },
    ask: async (run) => {
      mood("is-tilt-r");
      const ask = mark("?", "ask");
      await say(pick(["你还在吗？", "嗯？人呢~"]), 2200, run);
      drop(ask);
      mood();
    },
    sulk: async (run) => {
      if (!(await swapPose("shake", run))) return;
      mood("is-stomp");
      steam();
      if (!(await say("哼！", 1200, run))) return;
      mood();
      pose("daze");
      const angry = spawn("ipchat__angry", "<i></i><i></i><i></i><i></i>");
      pop(angry);
      const ok = await say(pick(["都不理我…", "我生气了哦"]), 2400, run);
      await drop(angry);
      if (ok) await swapPose("", run);
    },
    doze: async (run) => {
      if (!(await swapPose("doze", run))) return;
      if (Date.now() - lastPoke < 1000) return void (await swapPose("", run));
      mood("is-doze");
      asleep = true;
      zzz(run);
    },
  };
  const newPlan = () => {
    plan = [...shuffle(["talk", "wave", "work", "think"]), "ask", "sulk", "doze"];
    step = 0;
  };
  const settle = () => {
    asleep = false;
    fx.replaceChildren();
    pose("");
    mood();
  };
  const idleTick = async () => {
    clearTimeout(idleTimer);
    if (busy || asleep || !onWelcome()) return void (idleTimer = setTimeout(idleTick, 1500));
    const wait = (step ? 3000 : 6000) - (Date.now() - lastPoke);
    if (wait > 0) return void (idleTimer = setTimeout(idleTick, wait + 50));
    const run = idleRun;
    busy = true;
    await IDLE[plan[step++] || "doze"](run).catch(() => {});
    if (run !== idleRun) return;
    busy = false;
    if (!onWelcome()) settle();
    idleTimer = setTimeout(idleTick, rand(1500, 2500));
  };
  const resetIdle = () => {
    idleRun += 1;
    busy = false;
    settle();
    lastPoke = Date.now();
    newPlan();
    clearTimeout(idleTimer);
    if (!calm) idleTimer = setTimeout(idleTick, 1500);
  };
  const wake = async () => {
    const run = ++idleRun;
    asleep = false;
    busy = true;
    fx.replaceChildren();
    pose("startle");
    mood("is-hop");
    const bang = mark("!", "bang");
    const ok = await say(pick(["啊！我没睡着！", "诶？你回来啦~"]), 1500, run);
    if (run !== idleRun) return;
    drop(bang);
    busy = false;
    if (ok) {
      pose("");
      mood();
    } else settle();
    clearTimeout(idleTimer);
    idleTimer = setTimeout(idleTick, 1500);
  };
  const poke = () => {
    lastPoke = Date.now();
    if (step) newPlan();
    if (asleep) wake();
  };
  ["pointermove", "pointerdown", "keydown", "wheel"].forEach((type) => document.addEventListener(type, poke, { passive: true }));
  // 招手：重挂一次 class 让动画从头放；放完摘掉，鼠标移上去可以再招
  const wave = () => {
    if (calm) return;
    ipFig.classList.remove("is-wave");
    void ipFig.offsetWidth;
    ipFig.classList.add("is-wave");
  };
  ipFig.addEventListener("animationend", (event) => { if (event.animationName === "ipchat-ip-wave") ipFig.classList.remove("is-wave"); });
  ipFig.addEventListener("pointerenter", () => { if (!busy && !asleep && !ipFig.classList.contains("is-wave")) wave(); });
  const TIP_KEY = "ty-ipchat-cast-tip";
  const castRow = $(".ipchat__cast");
  const hintCast = async () => {
    if (!castRow || calm) return;
    try { if (localStorage.getItem(TIP_KEY) || readWho()) return; } catch { return; }
    const run = idleRun;
    if (!(await nap(1200, run)) || busy || asleep) return;
    try { localStorage.setItem(TIP_KEY, "1"); } catch {}
    busy = true;
    castRow.classList.add("is-hint");
    await say(`我还有${"一两三四五"[CAST.length - 2]}个小伙伴~`, 2600, run);
    castRow.classList.remove("is-hint");
    if (run === idleRun) busy = false;
  };
  let sugPage = 0;
  const renderSuggest = () => {
    const list = IPS[who].suggest;
    const pages = Math.ceil(list.length / 3);
    sugPage %= pages;
    swapBtn.hidden = pages < 2;
    $(".ipchat__suggest").innerHTML = list.slice(sugPage * 3, sugPage * 3 + 3).map((q, k) => `<li style="animation-delay: ${k * 50}ms"><button type="button" title="${esc(q)}">${icon("chat-bubble")}<span>${esc(q)}</span>${icon("arrow-r")}</button></li>`).join("");
  };
  const sayHi = async () => {
    if (calm || asleep) return;
    const run = idleRun;
    busy = true;
    await say(`${HI[0]}${IPS[who].name}~`, 2400, run);
    if (run === idleRun) busy = false;
  };
  // 顶栏头像（样式见 css「顶栏头像是活的」）：logoMood 是对话里的状态，logoPose 是换上的姿势切图，nudge 是一次性的小动作
  const logo = $(".ipchat__logo");
  const logoImg = logo.querySelector("img");
  let logoMood = "";
  let quietAt = Date.now();
  let logoPose = "";
  let swapT = 0;
  let sceneT = 0;
  // 狐狸没有看书的切图，用敲电脑
  const poseSrc = (p) => asset(`./assets/vimo/${who}-${p === "read" && who === "fox" ? "laptop" : p}.webp`);
  const setPose = (p, force) => {
    if (p === logoPose && !force) return;
    logoPose = p;
    clearTimeout(swapT);
    clearTimeout(sceneT);
    logo.classList.add("is-swap");
    swapT = setTimeout(() => {
      logoImg.src = poseSrc(p);
      if (p === "head") delete logo.dataset.pose;
      else logo.dataset.pose = p;
      logo.classList.remove("is-swap");
    }, calm ? 0 : 140);
  };
  // 演一小段，到点回到头像（中途被对话状态打断就不管了）
  const scene = (p, ms) => {
    setPose(p);
    sceneT = setTimeout(() => { if (logoPose === p) setPose("head"); }, ms);
  };
  const setMood = (m) => {
    logoMood = m;
    quietAt = Date.now();
    if (m) logo.dataset.mood = m;
    else delete logo.dataset.mood;
    setPose("head");
  };
  let nudgeEnd = 0;
  const nudge = (act) => {
    if (calm) return;
    delete logo.dataset.once;
    void logo.offsetWidth;
    logo.dataset.once = act;
    clearTimeout(nudgeEnd);
    // 后台标签页里动画不播、不派发 animationend，到点也清掉
    nudgeEnd = setTimeout(() => delete logo.dataset.once, 1400);
  };
  logo.addEventListener("animationend", (event) => { if (event.target === logo) delete logo.dataset.once; });
  // 停下来以后自己找点事做：隔一会儿打招呼 / 眨眼 / 翻书；45 秒没动静就打盹，一有动静（鼠标、键盘、点到面板）醒过来招个手
  const DOZE_AFTER = 45000;
  const logoWake = () => {
    quietAt = Date.now();
    if (logoPose === "doze") { scene("wave", 1600); nudge("hop"); }
  };
  ["pointermove", "keydown", "focusin"].forEach((type) => panel.addEventListener(type, logoWake, { passive: true }));
  logo.addEventListener("pointerenter", () => { if (!logoMood && logoPose === "head") scene("wave", 1600); });
  const logoTick = () => setTimeout(() => {
    logoTick();
    if (panel.hidden || document.hidden || logoMood || logoPose !== "head") return;
    if (Date.now() - quietAt > DOZE_AFTER) return setPose("doze");
    const act = pick(["wave", "blink", "read", "read"]);
    scene(act, { wave: 2200, blink: 1200, read: 7000 }[act]);
  }, 7000 + Math.random() * 7000);
  if (!calm) logoTick();
  const listen = () => { if (logoMood !== "think" && logoMood !== "talk") setMood(document.activeElement === input && input.value.trim() ? "listen" : ""); };
  input.addEventListener("input", listen);
  input.addEventListener("blur", listen);
  const setWho = (id) => {
    who = IPS[id] ? id : "fox";
    const ip = IPS[who];
    $("[data-hello]").textContent = hello();
    $("[data-ask]").textContent = ip.ask;
    hero.dataset.char = who;
    setPose("head", true);
    nudge("hop");
    ["wave", "blink", "joy", "read", "doze"].forEach((p) => { new Image().src = poseSrc(p); });
    panel.querySelectorAll(".ipchat__cast button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === who)));
    const P = POSE[who];
    ipFig.style.setProperty("--hx", P.hx);
    rig.querySelectorAll(".ipchat__ip-parts img").forEach((img) => { img.src = asset(`./assets/vimo/${who}-stand-${img.dataset.part}.webp`); });
    rig.querySelectorAll(".ipchat__act").forEach((img) => img.remove());
    rig.insertAdjacentHTML("beforeend", Object.keys(P).filter((k) => Array.isArray(P[k])).map((k) => {
      const [w, h, hx] = P[k];
      return `<img class="ipchat__act" data-act="${k}" src="${asset(`./assets/vimo/${who}-${k}.webp`)}" alt="" style="height: calc(var(--ip-h) * ${(h / 480).toFixed(4)}); left: calc(var(--ip-h) * ${(P.hx * P.aspect - (hx * w) / 480).toFixed(4)})" />`;
    }).join(""));
    sugPage = 0;
    renderSuggest();
    resetIdle();
    wave();
    sayHi();
    if (CAST) document.dispatchEvent(new CustomEvent("ipchat:who", { detail: { id: who } }));
  };
  const chatting = () => panel.classList.contains("is-chatting");

  // 尺寸：贴边时可拖，宽 360–760、高 420–视口；存本地，各次打开一致
  const MIN_W = 360, MAX_W = 760, MIN_H = 420, EDGE = 8;
  const clampSize = ({ w, h }) => ({
    w: Math.round(Math.min(MAX_W, innerWidth - EDGE, Math.max(MIN_W, w))),
    h: Math.round(Math.min(innerHeight - EDGE, Math.max(MIN_H, h))),
  });
  const applySize = (size) => {
    if (!size) {
      panel.style.removeProperty("--ipchat-w");
      panel.style.removeProperty("--ipchat-h");
      return;
    }
    panel.style.setProperty("--ipchat-w", `${size.w}px`);
    panel.style.setProperty("--ipchat-h", `${size.h}px`);
  };
  if (!DOCK) try { applySize(JSON.parse(localStorage.getItem(SIZE_KEY))); } catch {}
  panel.querySelectorAll("[data-resize]").forEach((grip) => {
    const axis = grip.dataset.resize;
    grip.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      closePops();
      const rect = panel.getBoundingClientRect();
      const start = { x: event.clientX, y: event.clientY, w: rect.width, h: rect.height };
      let size = { w: rect.width, h: rect.height };
      grip.setPointerCapture(event.pointerId);
      panel.classList.add("is-resizing");
      const move = (e) => {
        size = clampSize({
          w: axis.includes("x") ? start.w + (start.x - e.clientX) : start.w,
          h: axis.includes("y") ? start.h + (start.y - e.clientY) : start.h,
        });
        applySize(size);
      };
      const end = () => {
        panel.classList.remove("is-resizing");
        grip.removeEventListener("pointermove", move);
        try { localStorage.setItem(SIZE_KEY, JSON.stringify(size)); } catch {}
      };
      grip.addEventListener("pointermove", move);
      grip.addEventListener("lostpointercapture", end, { once: true });
    });
    grip.addEventListener("dblclick", () => {
      applySize(null);
      try { localStorage.removeItem(SIZE_KEY); } catch {}
    });
  });

  const setMax = (on) => {
    closePops();
    panel.classList.toggle("is-max", on);
    document.body.classList.toggle("is-ipchat-max", on);
    const label = on ? "缩小" : "放大";
    zoomBtn.setAttribute("aria-label", label);
    zoomBtn.dataset.tip = label;
    zoomBtn.querySelector("use").setAttribute("href", `#i-${on ? "fullscreen-exit" : "fullscreen"}`);
    setTimeout(syncJump, calm ? 0 : 340);
  };

  let picked = who;
  // 别的页面（另一个标签页）换了陪伴，这边跟着换；从往返缓存回来时也对一次
  const followWho = (id) => {
    if (!CAST?.includes(id) || id === picked) return;
    picked = id;
    setWho(id);
  };
  addEventListener("storage", (event) => { if (event.key === WHO_KEY) followWho(event.newValue); });
  addEventListener("pageshow", (event) => { if (event.persisted) followWho(readWho()); });
  const dockToggle = (on) => document.dispatchEvent(new CustomEvent("ipchat:toggle", { detail: { open: on } }));
  const open = (id) => {
    opener = document.activeElement;
    picked = id;
    if (!chatting()) setWho(id);
    if (!panel.hidden) {
      input.focus({ preventScroll: true });
      return;
    }
    panel.hidden = false;
    hintCast();
    if (DOCK) {
      dockToggle(true);
      input.focus({ preventScroll: true });
      return;
    }
    panel.classList.remove("is-out");
    panel.classList.add("is-in");
    document.body.classList.add("is-ipchat");
    setTimeout(() => input.focus({ preventScroll: true }), calm ? 0 : 200);
  };
  const close = async () => {
    if (panel.hidden) return;
    stopVoice(false);
    closePops();
    if (DOCK) {
      panel.hidden = true;
      dockToggle(false);
      return;
    }
    panel.classList.remove("is-in");
    panel.classList.add("is-out");
    document.body.classList.remove("is-ipchat");
    await sleep(calm ? 0 : 180);
    panel.hidden = true;
    panel.classList.remove("is-out");
    setMax(false);
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  };

  // 浮层：模型选择、回答模式、提问记录、更多菜单，同一时间只开一个；点外面或 Esc 关
  let popOwner = null;
  const closePops = () => {
    panel.querySelectorAll(".ipchat__pop:not([hidden])").forEach((p) => { p.hidden = true; });
    panel.querySelectorAll(".is-open[data-act]").forEach((b) => {
      b.classList.remove("is-open");
      b.setAttribute("aria-expanded", "false");
    });
    popOwner = null;
  };
  const openPop = (pop, btn) => {
    const same = popOwner === btn && !pop.hidden;
    closePops();
    if (same) return false;
    pop.hidden = false;
    popOwner = btn;
    btn.classList.add("is-open");
    btn.setAttribute("aria-expanded", "true");
    return true;
  };
  // 输入框里的浮层（Figma input下拉）挂在触发按钮正上方 4px，左边和按钮对齐，盖住文字区；不出输入框左右边
  const placeInComposer = (pop, btn) => {
    const f = form.getBoundingClientRect();
    const b = btn.getBoundingClientRect();
    const left = Math.max(0, Math.min(b.left - f.left, f.width - pop.offsetWidth));
    pop.style.left = `${left}px`;
    pop.style.bottom = `${f.bottom - b.top + 4}px`;
  };
  // 面板级浮层（更多菜单、提问记录）放在按钮下方，底部放不下就翻到上方
  const placeInPanel = (pop, btn, align = "start") => {
    const p = panel.getBoundingClientRect();
    const b = btn.getBoundingClientRect();
    const w = pop.offsetWidth, h = pop.offsetHeight;
    let left = align === "end" ? b.right - p.left - w : b.left - p.left;
    left = Math.max(8, Math.min(left, p.width - w - 8));
    let top = b.bottom - p.top + 4;
    if (top + h > p.height - 8) top = b.top - p.top - h - 4;
    pop.style.left = `${left}px`;
    pop.style.top = `${Math.max(8, top)}px`;
  };
  document.addEventListener("pointerdown", (event) => {
    if (!popOwner) return;
    if (event.target.closest(".ipchat__pop") || event.target.closest("[data-act]") === popOwner) return;
    closePops();
  });

  // 输入框的几种状态（Figma input 组件）：输入中 / 聚焦 / 引用文本 / 上传文件 / 多行 / 语音输入
  let quote = "";
  let files = [];
  let fileSeq = 0;
  let lastSent = "";
  const fmtSize = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(2)}MB` : `${Math.max(0.01, n / 1024).toFixed(2)}KB`);
  const kindOf = (name) => (/\.pdf$/i.test(name) ? "pdf" : /\.docx?$/i.test(name) ? "word" : /\.txt$/i.test(name) ? "txt" : "md");
  const KIND_TAG = { md: "MD", pdf: "PDF", word: "W", txt: "TXT", ai: "AI" };
  const docIcon = (f, small) => `<span class="ipchat__doc${small ? " ipchat__doc--s" : ""}" data-kind="${f.kind}">${KIND_TAG[f.kind] || "MD"}</span>`;
  const unfileBtn = (f) => `<button type="button" class="ipchat__unfile" data-act="unfile" data-id="${f.id}" aria-label="移除 ${esc(f.name)}">${icon("close")}</button>`;
  const fileHTML = (f, removable) => (f.url
    ? `<div class="ipchat__file ipchat__file--img"><img src="${f.url}" alt="${esc(f.name)}" />${removable ? unfileBtn(f) : ""}</div>`
    : `<div class="ipchat__file">${docIcon(f)}<span class="ipchat__meta"><b>${esc(f.name)}</b><small>${f.size}</small></span>${removable ? unfileBtn(f) : ""}</div>`);
  const renderFiles = () => {
    filesRow.hidden = !files.length;
    filesRow.innerHTML = files.map((f) => fileHTML(f, true)).join("");
    sync();
  };
  const setQuote = (text) => {
    quote = text;
    quoteRow.hidden = !text;
    quoteRow.querySelector(".ipchat__quote-text").textContent = text;
  };
  const clearDraft = () => {
    files.forEach((f) => f.url && URL.revokeObjectURL(f.url));
    files = [];
    setQuote("");
    renderFiles();
  };
  picker.addEventListener("change", () => {
    for (const f of picker.files) {
      files.push({ id: ++fileSeq, name: f.name, size: fmtSize(f.size), url: f.type.startsWith("image/") ? URL.createObjectURL(f) : "", kind: kindOf(f.name) });
    }
    picker.value = "";
    renderFiles();
    input.focus({ preventScroll: true });
  });
  const insert = (text) => {
    const { selectionStart: a, selectionEnd: b, value } = input;
    input.value = `${value.slice(0, a)}${text}${value.slice(b)}`;
    input.selectionStart = input.selectionEnd = a + text.length;
    sync();
  };

  // 语音输入：录音条盖住右侧按钮，计时；× 取消，✓ 把识别出的话插到光标处
  const HEARD = ["帮我写一个重生复仇短剧的开头，女主在退婚当天觉醒前世记忆", "给我三个适合做解说剧的悬疑小说题材", "帮我把这段故事改成十集短剧的分集大纲"];
  let rec = 0;
  const startVoice = () => {
    closePops();
    const at = Date.now();
    timer.textContent = "00:00";
    voice.hidden = false;
    form.classList.add("is-recording");
    rec = setInterval(() => {
      const s = Math.floor((Date.now() - at) / 1000);
      timer.textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
    }, 250);
    voice.querySelector(".ipchat__voice-ok").focus({ preventScroll: true });
  };
  const stopVoice = (keep) => {
    if (!rec) return;
    clearInterval(rec);
    rec = 0;
    voice.hidden = true;
    form.classList.remove("is-recording");
    input.focus({ preventScroll: true });
    if (keep) insert(HEARD[Math.floor(Math.random() * HEARD.length)]);
  };

  // 模型选择 / 回答模式 / 联网
  const tunePop = form.querySelector(".ipchat__tune");
  const lvl = tunePop.querySelector(".ipchat__lvl");
  const setMode = (id) => {
    const m = MODES.find((x) => x.id === id) || MODES[0];
    const k = MODES.indexOf(m);
    prefs.mode = m.id;
    const mm = MODELS.find((x) => x.name === prefs.model) || MODELS[0];
    tuneBtn.querySelector(".ipchat__pick-model").innerHTML = mm.img ? `<img src="${asset(mm.img)}" alt="" />` : icon(mm.icon);
    tuneBtn.dataset.tip = `${prefs.model} · ${m.name}`;
    tuneBtn.querySelector(".ipchat__pick-mode").textContent = m.short;
    tuneBtn.setAttribute("aria-label", `模型与模式：${prefs.model} · ${m.name}`);
    tunePop.querySelector(".ipchat__lvl-name").textContent = m.short;
    tunePop.querySelector(".ipchat__lvl-model span").textContent = prefs.model;
    tunePop.querySelector(".ipchat__lvl-desc").textContent = m.desc;
    lvl.style.setProperty("--v", k / (MODES.length - 1));
    lvl.dataset.mode = m.id;
    lvl.setAttribute("aria-valuenow", k);
    lvl.setAttribute("aria-valuetext", m.name);
    lvl.querySelectorAll(".ipchat__lvl-dot").forEach((dot, i) => dot.classList.toggle("is-past", i <= k));
  };
  const setMemory = (on) => {
    prefs.memory = on;
    const btn = tunePop.querySelector('[data-act="memory"]');
    btn.setAttribute("aria-checked", String(on));
    btn.dataset.tip = `长期记忆：${on ? "已开启" : "已关闭"}`;
  };
  // 滑杆：点哪一档跳到哪一档，按住拖跟着走，松手吸到最近一档；左右方向键 / Home / End 也能调
  const lvlAt = (x) => {
    const r = lvl.getBoundingClientRect();
    const pad = r.height / 2;
    const t = Math.min(1, Math.max(0, (x - r.left - pad) / (r.width - pad * 2)));
    return MODES[Math.round(t * (MODES.length - 1))].id;
  };
  lvl.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    lvl.focus({ preventScroll: true });
    lvl.setPointerCapture(event.pointerId);
    lvl.classList.add("is-drag");
    setMode(lvlAt(event.clientX));
    const move = (e) => setMode(lvlAt(e.clientX));
    lvl.addEventListener("pointermove", move);
    lvl.addEventListener("lostpointercapture", () => {
      lvl.removeEventListener("pointermove", move);
      lvl.classList.remove("is-drag");
    }, { once: true });
  });
  lvl.addEventListener("keydown", (event) => {
    const k = MODES.findIndex((m) => m.id === prefs.mode);
    const to = { ArrowLeft: k - 1, ArrowDown: k - 1, ArrowRight: k + 1, ArrowUp: k + 1, Home: 0, End: MODES.length - 1 }[event.key];
    if (to == null) return;
    event.preventDefault();
    setMode(MODES[Math.min(MODES.length - 1, Math.max(0, to))].id);
  });
  // 两页高度不一样：浮层高度跟着当前这页走（底边贴着胶囊，往上长 / 缩）
  const fitTune = () => {
    const view = tunePop.querySelector(tunePop.classList.contains("is-models") ? ".ipchat__tv--models" : ".ipchat__tv--main");
    const cs = getComputedStyle(tunePop);
    tunePop.style.height = `${view.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth)}px`;
  };
  const tuneView = (models) => {
    tunePop.classList.toggle("is-models", models);
    fitTune();
    tunePop.querySelector(".ipchat__tv--main").setAttribute("aria-hidden", String(models));
    tunePop.querySelector(".ipchat__tv--models").setAttribute("aria-hidden", String(!models));
    (models ? tunePop.querySelector('.ipchat__opt[aria-selected="true"]') : lvl).focus({ preventScroll: true });
  };
  const setWeb = (on) => {
    prefs.web = on;
    webBtn.classList.toggle("is-on", on);
    webBtn.setAttribute("aria-pressed", String(on));
    webBtn.dataset.tip = on ? "联网查询：已开启" : "联网查询";
  };
  setWeb(false);

  // 对话：我的提问、回复（技能卡 / 深度思考 / 正文 / 操作条 / 追问推荐）
  const asks = new WeakMap();
  const replies = new WeakMap();
  const route = (text) => ROUTES.find((r) => r.re.test(text));
  // 问答文件里的问题：先按原文整句对（不计标点和空格），对不上再看关键词
  const norm = (s) => String(s).replace(/[\s，。！？、；：,.!?;:"'“”‘’（）()…~]/g, "");
  const topicOf = (text) => {
    const n = norm(text);
    if (!n) return null;
    const t = QA.topics.find((x) => x.q?.some((s) => norm(s) === n));
    if (t) return { t, m: null };
    for (const x of QA.topics) {
      const m = x.re && text.match(x.re);
      if (m) return { t: x, m };
    }
    return null;
  };
  const tagOf = (q) => topicOf(q)?.t.skill || route(q)?.skill || "跳跃AI";
  // 回答排版：一行一段，「1. 」编号、「- 」圆点，**加粗**；limit 是打字机出到第几个字，出到一半的段落也照样排好
  const blocksOf = (src) => src.split("\n").map((line) => line.trim()).filter(Boolean).map((line) => {
    const mark = line.match(/^(\d+\.|-)\s+/);
    const kind = !mark ? "" : mark[1] === "-" ? "ul" : "ol";
    const segs = line.slice(mark ? mark[0].length : 0).split("**").map((text, k) => ({ text, bold: k % 2 === 1 })).filter((s) => s.text);
    return { kind, segs };
  });
  const lenOf = (src) => blocksOf(src).reduce((n, b) => n + b.segs.reduce((m, s) => m + s.text.length, 0), 0);
  const rich = (src, limit = Infinity) => {
    let left = limit;
    let list = "";
    let html = "";
    for (const b of blocksOf(src)) {
      if (left <= 0) break;
      let inner = "";
      for (const s of b.segs) {
        if (left <= 0) break;
        const part = s.text.slice(0, left);
        left -= part.length;
        inner += s.bold ? `<b>${esc(part)}</b>` : esc(part);
      }
      if (b.kind !== list) {
        if (list) html += `</${list}>`;
        if (b.kind) html += `<${b.kind}>`;
        list = b.kind;
      }
      html += list ? `<li>${inner}</li>` : `<p>${inner}</p>`;
    }
    return list ? `${html}</${list}>` : html;
  };
  const plain = (src) => src.split("\n").map((line) => line.trim()).filter(Boolean).join("\n").replace(/\*\*/g, "");
  // 回答可以是文字、拿 { q, m, quote } 现写的函数，或带自己追问的 { text, next }；options 是几版可选的结果（剧本编辑器「结果选项」：版本A / B / C，点选一版再插入）
  const fill = (list, ctx) => list.map((a) => {
    const v = typeof a === "object" ? a : { text: a };
    return { text: typeof v.text === "function" ? v.text(ctx) : v.text, next: v.next, options: typeof v.options === "function" ? v.options(ctx) : v.options };
  });
  const scrollEnd = () => body.scrollTo({ top: body.scrollHeight, behavior: calm ? "auto" : "smooth" });
  const nearEnd = () => body.scrollHeight - body.clientHeight - body.scrollTop < 48;
  const syncJump = () => {
    const room = body.scrollHeight - body.clientHeight;
    jumpTop.hidden = !(chatting() && body.scrollTop > 80);
    jumpEnd.hidden = !(chatting() && room - body.scrollTop > 80);
  };
  body.addEventListener("scroll", () => {
    syncJump();
    if (popOwner && !menu.hidden) closePops();
  }, { passive: true });

  const sentFiles = (list) => {
    const imgs = list.filter((f) => f.url);
    const docs = list.filter((f) => !f.url);
    let html = "";
    if (docs.length) {
      html += `<div class="ipchat__sent-docs">${fileHTML(docs[0], false)}${docs.length > 1 ? `<span class="ipchat__plus"><button type="button" class="ipchat__plus-btn" data-act="docs" aria-expanded="false" aria-label="还有 ${docs.length - 1} 个文件">+${docs.length - 1}</button><span class="ipchat__plus-list" hidden>${docs.slice(1).map((d) => `<span class="ipchat__plus-item">${docIcon(d, true)}<span>${esc(d.name)}</span></span>`).join("")}</span></span>` : ""}</div>`;
    }
    if (imgs.length) html += `<div class="ipchat__sent-imgs">${imgs.map((f) => `<img src="${f.url}" alt="${esc(f.name)}" />`).join("")}</div>`;
    return html;
  };
  const mineHTML = (a) => `
    ${a.files.length ? sentFiles(a.files) : ""}
    ${a.text || a.quote ? `<div class="ipchat__bubble">${a.quote ? `<p class="ipchat__cite">${esc(a.quote)}</p>` : ""}${a.text ? `<p>${markMentions(a.text)}</p>` : ""}</div>` : ""}
    ${a.text ? `<div class="ipchat__mine-acts">${tool("copy-ask", "copy", "复制")}${tool("edit", "pencil", "编辑")}</div>` : ""}`;
  const mineEl = (a) => {
    const el = document.createElement("div");
    el.className = "ipchat__msg ipchat__msg--me";
    el.innerHTML = `<div class="ipchat__mine">${mineHTML(a)}</div>`;
    asks.set(el, a);
    return el;
  };

  const thinkText = (q, hit) => `用户想要的是「${q.slice(0, 36) || "处理上传的文件"}」。先判断这是${hit ? hit.skill : "通用"}类需求，再看题材、篇幅和受众是否给全；没给的部分按平台上同类爆款的常见设定补齐，最后给出能直接上手的下一步。`;
  // 思考过程按短视频对话的过程折叠：一行弱提示 + › + 虚线，进行中展开，完成后收成「已完成…，用时 N 秒」，点开看过程
  // 调用技能分三步，phase 是正在做的那一步（3 = 都做完）；走到哪步才出哪步，做完的打勾、正在做的转圈
  // 剧本编辑器（停靠）里技能卡仍是链接，跳到左侧对应的创作步骤
  const stepsOf = (a, hit) => {
    const asked = a.text || a.quote;
    return [
      ["理解问题", `「${asked.length > 24 ? `${asked.slice(0, 24)}…` : asked}」`],
      ["调用技能", QA.process?.[hit.step] || "找出这个技能里最合适的做法"],
      ["整理回答", "按要点组织成能直接上手的建议"],
    ];
  };
  const foldHTML = (kind, open, text, body) => `<div class="ipchat__fold${open ? " is-open" : ""}" data-fold="${kind}"><button type="button" class="ipchat__fold-head" data-act="fold" aria-expanded="${!!open}"><span>${text}</span>${icon("chevron-r")}<span class="ipchat__fold-rule" aria-hidden="true"></span></button><div class="ipchat__fold-body">${body}</div></div>`;
  const skillHTML = (d, phase) => {
    if (!d.hit) return "";
    if (DOCK) return `<a class="ipchat__skill${phase === 3 ? " is-done" : ""}" href="${d.hit.href}">${icon(phase === 3 ? "check" : "loader")}<span>${d.hit.skill} &gt; ${d.hit.step}</span>${icon("chevron-r")}</a>`;
    const name = `「${d.hit.skill} › ${d.hit.step}」`;
    const steps = d.steps.slice(0, phase + 1).map(([title, desc], k) => {
      const ok = k < phase;
      return `<li class="ipchat__step${ok ? " is-done" : k === phase ? " is-new" : ""}"><span class="ipchat__step-mark">${ok ? icon("check") : '<span class="ipchat__spin" aria-hidden="true"></span>'}</span><span class="ipchat__step-text"><strong>${title}</strong><span>${esc(desc)}</span></span><span class="ipchat__step-state">${ok ? "已完成" : "进行中"}</span></li>`;
    }).join("");
    return foldHTML("skill", d.skillOpen, phase === 3 ? `已完成${name}，用时 ${d.skillSecs} 秒` : `正在调用${name}…`, `<ol class="ipchat__steps">${steps}</ol>`);
  };
  const thinkHTML = (d, done) => (d.mode === "expert"
    ? foldHTML("think", d.thinkOpen, done ? `已深度思考，用时 ${d.thinkSecs} 秒` : "正在深度思考…", `<p>${esc(d.think)}</p>`)
    : "");
  const swapFold = (reply, kind, html) => {
    const node = reply.querySelector(`[data-fold="${kind}"]`);
    if (node) node.outerHTML = html;
  };
  const shownOf = (d) => d.pool.answers[d.picks[d.cur]];
  const answerOf = (d) => shownOf(d).text;
  // 回答出完派发 ipchat:answer、点「插入到文档」派发 ipchat:insert，都带上这份：有结果选项时带上几版和当前选中的那版
  const answerDetail = (d) => ({ text: plain(answerOf(d)), options: shownOf(d).options || null, pick: d.pick, quote: d.quote || "", skill: d.hit?.step || "" });
  const doneHTML = (d) => {
    const links = d.hit ? "" : `<div class="ipchat__links">${d.pool.links.map((r, k) => `<a href="${r.href}" style="animation-delay: ${k * 60}ms">${r.skill}${icon("arrow-up-right")}</a>`).join("")}</div>`;
    const pager = d.picks.length > 1
      ? `<div class="ipchat__pager"><button type="button" data-act="page-prev" aria-label="上一个回答"${d.cur === 0 ? " disabled" : ""}>${icon("chevron-l")}</button><span>${d.cur + 1}/${d.picks.length}</span><button type="button" data-act="page-next" aria-label="下一个回答"${d.cur === d.picks.length - 1 ? " disabled" : ""}>${icon("chevron-r")}</button></div>`
      : "";
    const opts = shownOf(d).options;
    const choices = opts?.length ? `<div class="ipchat__choices" role="radiogroup" aria-label="选择一个版本">${opts.map((o, k) => `<button type="button" class="ipchat__choice" role="radio" data-act="choice" data-k="${k}" aria-checked="${k === d.pick}"><b>${esc(o.title)}</b><span>${esc(o.text)}</span>${icon("check")}</button>`).join("")}</div>` : "";
    return `${thinkHTML(d, true)}${skillHTML(d, 3)}
      <div class="ipchat__answer">${rich(answerOf(d))}${choices}${links}</div>
      <p class="ipchat__note">${NOTE}</p>
      <div class="ipchat__acts">
        <div class="ipchat__group">
          ${CFG.insert ? tool("insert", "insert-doc", "插入到文档") : ""}${tool("regen", "rotate-cw", "重新生成")}${tool("copy", "copy", "复制")}${tool("quote", "text-quote", "引用")}
          ${tool("like", d.vote === "up" ? "thumbs-up-fill" : "thumbs-up", d.vote === "up" ? "取消赞" : "赞")}
          ${tool("dislike", d.vote === "down" ? "thumbs-down-fill" : "thumbs-down", d.vote === "down" ? "取消踩" : "踩")}
          ${tool("more", "more", "更多")}
        </div>
        ${pager}
      </div>`;
  };
  const replyEl = () => {
    const el = document.createElement("div");
    el.className = "ipchat__msg";
    el.innerHTML = `<div class="ipchat__reply"></div>`;
    return el;
  };
  const renderDone = (el, d) => {
    el.querySelector(".ipchat__reply").innerHTML = doneHTML(d);
    el.querySelector('[data-act="like"]').classList.toggle("is-on", d.vote === "up");
    el.querySelector('[data-act="dislike"]').classList.toggle("is-on", d.vote === "down");
  };
  // 追问推荐只跟在最后一条回复下面
  const renderNext = () => {
    log.querySelectorAll(".ipchat__next").forEach((n) => n.remove());
    const last = [...log.children].pop();
    const d = last && replies.get(last);
    if (!d || !d.done) return;
    const next = shownOf(d).next || d.pool.next;
    last.querySelector(".ipchat__reply").insertAdjacentHTML("beforeend", `<div class="ipchat__next">${next.map((q) => `<button type="button" data-act="next" title="${esc(q)}"><span class="ipchat__tag">${tagOf(q)}</span><span>${esc(q)}</span>${icon("arrow-r")}</button>`).join("")}</div>`);
  };
  // 对上问答文件里的问题就用它的技能卡和回答；对不上按关键词归到技能，套这个技能的通用回答
  // 选了技能（skills）就按这个技能答：技能卡用它的名字，没对上具体问题时套它对应技能的通用回答；挂了对标短剧的 AI 文档按 QA.bench 答
  const newReply = (a) => {
    const q = `${a.text} ${a.quote}`.trim();
    const found = a.text ? topicOf(a.text) : null;
    const forced = !found && a.skill ? ROUTES.find((r) => r.skill === a.skill.route) : null;
    const base = found ? ROUTES.find((r) => r.skill === found.t.skill) : forced || route(q);
    const hit = base && { ...base, step: found ? found.t.step : a.skill ? a.skill.name : base.step };
    const bench = !found && QA.bench && a.files.some((f) => f.kind === "ai");
    const src = found ? found.t : bench ? QA.bench : hit ? QA.routes[hit.skill] : a.text ? QA.fallback : QA.files;
    const said = a.text.length > 24 ? `${a.text.slice(0, 24)}…` : a.text;
    const benchName = a.files.find((f) => f.kind === "ai")?.name || "";
    return {
      id: String(1000 + Math.floor(Math.random() * 9000)),
      hit,
      pool: { answers: fill(src.answers, { q: said, m: found?.m, quote: a.quote, bench: benchName }), links: hit ? [hit] : a.text ? FALLBACK_LINKS : FILES_LINKS, next: src.next || [] },
      quote: a.quote,
      pick: 0,
      picks: [0],
      cur: 0,
      vote: "",
      mode: prefs.mode,
      model: prefs.model,
      web: prefs.web,
      think: thinkText(a.text, hit),
      steps: hit ? stepsOf(a, hit) : [],
      thinkSecs: 3,
      skillSecs: 2,
      done: false,
    };
  };

  // 上一条还在出字时又发了一条：上一条直接整句出完，不留半句
  let finish = null;
  const play = async (el, d) => {
    finish?.();
    const run = ++replyRun;
    d.done = false;
    renderNext();
    const reply = el.querySelector(".ipchat__reply");
    const expert = d.mode === "expert";
    const fold = d.hit && !DOCK;
    d.thinkOpen = d.skillOpen = true;
    d.thinkSecs = d.skillSecs = null;
    // 有过程折叠时由它表示进行中，不出「正在输入」的三个点；深度思考在前，想完再调用技能
    const dots = expert || fold ? "" : `<span class="ipchat__dots" aria-label="正在输入"><i></i><i></i><i></i></span>`;
    reply.innerHTML = `${thinkHTML(d, false)}${expert && fold ? "" : skillHTML(d, 0)}<div class="ipchat__answer">${dots}</div>`;
    const t0 = Date.now();
    let t1 = t0;
    const secs = (from) => Math.max(1, Math.round((Date.now() - from) / 1000));
    let shown = false;
    setMood("think");
    nudge("hop");
    const done = () => {
      if (shown) return;
      shown = true;
      if (finish === done) finish = null;
      setMood("");
      listen();
      if (!logoMood) scene("joy", 1800);
      nudge("cheer");
      if (d.thinkSecs == null) { d.thinkSecs = secs(t0); d.thinkOpen = false; }
      if (d.skillSecs == null) { d.skillSecs = secs(t1); d.skillOpen = false; }
      d.done = true;
      const stick = nearEnd();
      renderDone(el, d);
      renderNext();
      syncQuestions();
      if (stick) scrollEnd();
      setTimeout(syncJump, 360);
      document.dispatchEvent(new CustomEvent("ipchat:answer", { detail: answerDetail(d) }));
    };
    finish = done;
    scrollEnd();
    if (expert) {
      if (!calm) {
        const p = reply.querySelector('[data-fold="think"] p');
        p.textContent = "";
        for (const ch of d.think) {
          if (shown || run !== replyRun) return;
          p.textContent += ch;
          await sleep(8 + Math.random() * 10);
        }
      }
      d.thinkSecs = secs(t0);
      d.thinkOpen = false;
      swapFold(reply, "think", thinkHTML(d, true));
      if (fold) {
        reply.querySelector('[data-fold="think"]').insertAdjacentHTML("afterend", skillHTML(d, 0));
        t1 = Date.now();
      }
    }
    if (fold) {
      for (let phase = 1; phase <= 3; phase += 1) {
        await sleep(calm ? 0 : 500);
        if (shown || run !== replyRun) return;
        if (phase === 3) {
          d.skillSecs = secs(t1);
          d.skillOpen = false;
        }
        swapFold(reply, "skill", skillHTML(d, phase));
      }
    }
    await sleep(calm ? 0 : fold ? 200 : 600);
    if (shown || run !== replyRun) return;
    // 一次出两三个字，排版跟着出；贴着底部时跟着往下滚，往上翻了就不拽回来
    setMood("talk");
    if (!calm) {
      const box = reply.querySelector(".ipchat__answer");
      const src = answerOf(d);
      const total = lenOf(src);
      for (let n = 0; n < total; n += 2 + Math.floor(Math.random() * 3)) {
        if (shown || run !== replyRun) return;
        const stick = nearEnd();
        box.innerHTML = rich(src, n);
        if (stick) body.scrollTop = body.scrollHeight;
        await sleep(24 + Math.random() * 24);
      }
    }
    done();
  };
  const answer = (mine) => {
    const el = replyEl();
    const d = newReply(asks.get(mine));
    replies.set(el, d);
    mine.after(el);
    play(el, d);
  };

  // 会话：当前会话第一句发出时建档；切走时把对话节点整个收进会话里，切回来原样放回
  const sessions = [];
  let current = null;
  let sessSeq = 0;
  const stash = () => {
    finish?.();
    if (!current) return;
    if (TABS && !current.open && !current.archived) current.archived = new Date();
    const frag = document.createDocumentFragment();
    frag.append(...log.childNodes);
    current.frag = frag;
    current.who = who;
  };
  const showChat = (on) => {
    panel.classList.toggle("is-chatting", on);
    syncQuestions();
    syncJump();
  };
  const send2 = (a) => {
    a.text = a.text.trim();
    if (!a.text && !a.files.length) return;
    if (a.text) lastSent = a.text;
    if (QUICK) redoBtn.hidden = !lastSent;
    if (!current) {
      current = { id: ++sessSeq, code: 480 + sessSeq * 11, title: a.text || a.files[0].name, at: new Date(), frag: null, who, open: !TABS };
      sessions.unshift(current);
    }
    current.at = new Date();
    closePops();
    showChat(true);
    const mine = mineEl(a);
    log.append(mine);
    answer(mine);
    syncQuestions();
    renderTabs();
  };
  const newChat = () => {
    if (panel.classList.contains("is-history")) setHist(false);
    stash();
    replyRun += 1;
    setMood("");
    finish = null;
    current = null;
    stopVoice(false);
    closePops();
    log.replaceChildren();
    setWho(picked);
    showChat(false);
    input.value = "";
    clearDraft();
    input.focus({ preventScroll: true });
    renderTabs();
  };
  const loadSession = (s) => {
    s.open = true;
    s.archived = null;
    if (s === current) return setHist(false), renderTabs();
    stash();
    replyRun += 1;
    setMood("");
    finish = null;
    current = s;
    if (s.frag) log.replaceChildren(s.frag);
    else log.replaceChildren();
    s.frag = null;
    setWho(s.who || who);
    setHist(false);
    showChat(log.children.length > 0);
    body.scrollTop = body.scrollHeight;
    syncJump();
    renderTabs();
  };
  const dropSession = (s) => {
    sessions.splice(sessions.indexOf(s), 1);
    if (s === current) {
      current = null;
      replyRun += 1;
      setMood("");
      finish = null;
      log.replaceChildren();
      setWho(picked);
      showChat(false);
    }
    renderHist();
    renderTabs();
  };

  // 预置几条历史会话，「历史会话」里有东西可看
  const seed = (text, hoursAgo) => {
    const a = { text, quote: "", files: [] };
    const frag = document.createDocumentFragment();
    const mine = mineEl(a);
    const el = replyEl();
    const d = newReply(a);
    d.done = true;
    replies.set(el, d);
    renderDone(el, d);
    frag.append(mine, el);
    const at = new Date(Date.now() - hoursAgo * 3600e3);
    sessions.push({ id: ++sessSeq, code: 480 + sessSeq * 11, title: text, at, frag, who: "sprite", open: !TABS, archived: TABS ? at : null });
  };
  (CFG.seed || [
    ["帮我写一个重生复仇短剧的开头，女主在退婚当天觉醒前世记忆", 1.2],
    ["怎么用无限画布批量出分镜？", 3.5],
    ["给我三个适合做解说剧的悬疑小说题材", 26],
    ["视频转绘支持哪些风格？", 74],
  ]).forEach(([text, hoursAgo]) => seed(text, hoursAgo));

  // 会话标签（tabs）：新对话默认不开标签，回复「更多 › 子对话」把这一问一答分出去，当前会话和子对话才都开成标签；开着的会话按新到旧排，露两个，当前会话总在露出来的里面；其余收进「+N」。悬停标签出「⋮」：重命名 / 关闭会话
  // 关掉的会话归档，「更多 › 历史会话」的表格里按归档时间列出，可按日期、关键词筛，点「恢复」重新打开成标签
  let tabRenaming = null;
  const openTabs = () => sessions.filter((s) => s.open).sort((a, b) => b.id - a.id);
  const tabHTML = (s, inMenu) => `<div class="${inMenu ? "ipchat__tab ipchat__tab--menu" : "ipchat__tab"}${s === current ? " is-current" : ""}" data-id="${s.id}">
      ${s === tabRenaming && !inMenu
        ? `<input class="ipchat__tab-input" value="${esc(s.title)}" aria-label="会话名称" maxlength="60" />`
        : `<button type="button" class="ipchat__tab-open" data-act="tab-open" title="${esc(s.title)}"${s === current ? ' aria-current="true"' : ""}>${esc(s.title)}</button>`}
      ${tool("tab-menu", "more-v", "更多")}
    </div>`;
  const renderTabs = () => {
    if (!tabsRow) return;
    const list = openTabs();
    tabsRow.hidden = !list.length;
    panel.classList.toggle("has-tabs", list.length > 0);
    let shown = list.slice(0, 2);
    if (current?.open && !shown.includes(current)) shown = [list[0], current];
    const rest = list.length - shown.length;
    tabsRow.innerHTML = shown.map((s) => tabHTML(s)).join("") + (rest > 0 ? `<button type="button" class="ipchat__tab-more" data-act="tab-more" aria-haspopup="menu" aria-expanded="false" aria-label="还有 ${rest} 个会话">+${rest}</button>` : "");
    const field = tabsRow.querySelector(".ipchat__tab-input");
    if (field) { field.focus(); field.select(); }
  };
  const commitTab = (field, keep) => {
    const s = tabRenaming;
    if (!s) return;
    tabRenaming = null;
    const v = field.value.trim();
    if (keep && v) s.title = v;
    renderTabs();
  };
  tabsRow?.addEventListener("keydown", (event) => {
    const field = event.target.closest(".ipchat__tab-input");
    if (!field) return;
    if (event.key === "Enter") { event.preventDefault(); commitTab(field, true); }
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); commitTab(field, false); }
  });
  tabsRow?.addEventListener("focusout", (event) => {
    const field = event.target.closest(".ipchat__tab-input");
    if (field) commitTab(field, true);
  });
  const closeTab = (s) => {
    s.open = false;
    s.archived = new Date();
    if (s === current) {
      const next = openTabs()[0];
      if (next) loadSession(next);
      else newChat();
    }
    renderTabs();
    if (archive && !archive.hidden) renderArchive();
  };
  const sessOf = (btn) => sessions.find((s) => s.id === Number(btn.closest("[data-id]").dataset.id));

  let archive = null;
  let archPage = 0;
  const archTime = (t) => `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())} ${pad(t.getHours())}:${pad(t.getMinutes())}:${pad(t.getSeconds())}`;
  const talks = (s) => (s === current ? log : s.frag)?.querySelectorAll(".ipchat__msg--me").length || 0;
  const renderArchive = () => {
    const $a = (sel) => archive.querySelector(sel);
    const kw = $a('[data-arch="kw"]').value.trim().toLowerCase();
    const from = $a('[data-arch="from"]').value;
    const to = $a('[data-arch="to"]').value;
    const size = Number($a('[data-arch="size"]').value) || 10;
    const day = (t) => `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
    const list = sessions.filter((s) => !s.open && s.archived && s.title.toLowerCase().includes(kw) && (!from || day(s.archived) >= from) && (!to || day(s.archived) <= to)).sort((a, b) => b.archived - a.archived);
    const pages = Math.max(1, Math.ceil(list.length / size));
    archPage = Math.min(archPage, pages - 1);
    const rows = list.slice(archPage * size, archPage * size + size);
    $a(".ipchat-archive__rows").innerHTML = rows.length
      ? rows.map((s) => `<div class="ipchat-archive__row" role="row" data-id="${s.id}"><span role="cell">${s.code}</span><span role="cell" class="ipchat-archive__title" title="${esc(s.title)}">${esc(s.title)}</span><span role="cell">${talks(s)}</span><span role="cell">${archTime(s.archived)}</span><span role="cell"><button type="button" class="ipchat-archive__restore" data-arch="restore">恢复</button></span></div>`).join("")
      : `<ty-empty type="no-history">${kw || from || to ? "没有找到相关会话" : "暂无历史会话"}</ty-empty>`;
    $a(".ipchat-archive__pager").innerHTML = `<button type="button" data-arch="prev" aria-label="上一页"${archPage === 0 ? " disabled" : ""}>${icon("chevron-l")}</button>${Array.from({ length: pages }, (_, k) => `<button type="button" data-arch="page" data-k="${k}"${k === archPage ? ' aria-current="page"' : ""}>${k + 1}</button>`).join("")}<button type="button" data-arch="next" aria-label="下一页"${archPage >= pages - 1 ? " disabled" : ""}>${icon("chevron-r")}</button>`;
  };
  const openArchive = () => {
    closePops();
    if (!archive) {
      archive = document.createElement("div");
      archive.className = "modal-mask ipchat-archive";
      archive.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="ipchat-archive-title" style="--modal-w: 680px">
        <header class="modal__head"><h2 class="modal__title" id="ipchat-archive-title">历史会话</h2><button type="button" class="modal__close" data-arch="close" aria-label="关闭">${icon("close")}</button></header>
        <div class="modal__body">
          <div class="ipchat-archive__filters">
            <div class="ipchat-archive__dates">${icon("calendar")}<input type="text" data-arch="from" placeholder="开始日期" aria-label="开始日期" /><span>至</span><input type="text" data-arch="to" placeholder="结束日期" aria-label="结束日期" /></div>
            <label class="ipchat__search">${icon("search")}<input type="search" data-arch="kw" placeholder="搜索会话" aria-label="搜索会话" /></label>
          </div>
          <div class="ipchat-archive__table" role="table" aria-label="历史会话">
            <div class="ipchat-archive__row ipchat-archive__row--head" role="row"><span role="columnheader">对话ID</span><span role="columnheader">标题</span><span role="columnheader">对话数</span><span role="columnheader">归档时间</span><span role="columnheader">操作</span></div>
            <div class="ipchat-archive__rows" role="rowgroup"></div>
          </div>
          <div class="ipchat-archive__foot">
            <nav class="ipchat-archive__pager" aria-label="翻页"></nav>
            <ty-dropdown align="end"><select data-arch="size" aria-label="每页条数"><option value="10" data-label="10条/页" selected>10条/页</option><option value="20" data-label="20条/页">20条/页</option></select></ty-dropdown>
          </div>
        </div>
      </div>`;
      document.body.append(archive);
      archive.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-arch]");
        if (event.target === archive || btn?.dataset.arch === "close") return closeArchive();
        if (!btn) return;
        const act = btn.dataset.arch;
        if (act === "prev") { archPage -= 1; renderArchive(); }
        if (act === "next") { archPage += 1; renderArchive(); }
        if (act === "page") { archPage = Number(btn.dataset.k); renderArchive(); }
        if (act === "restore") {
          const s = sessOf(btn);
          closeArchive();
          if (panel.hidden) open(who);
          loadSession(s);
          window.TY?.toast?.(`已恢复「${s.title.length > 16 ? `${s.title.slice(0, 16)}…` : s.title}」`);
        }
      });
      archive.addEventListener("input", (event) => { if (event.target.matches('[data-arch="kw"]')) { archPage = 0; renderArchive(); } });
      archive.addEventListener("change", (event) => { if (event.target.matches("[data-arch]")) { archPage = 0; renderArchive(); } });
      // 日期框平时显示「开始日期 / 结束日期」，点进去换成日期选择，没选又换回来
      archive.addEventListener("focusin", (event) => { if (event.target.matches('[data-arch="from"], [data-arch="to"]')) event.target.type = "date"; });
      archive.addEventListener("focusout", (event) => { if (event.target.matches('[data-arch="from"], [data-arch="to"]') && !event.target.value) event.target.type = "text"; });
      archive.addEventListener("keydown", (event) => { if (event.key === "Escape" && !archive.querySelector(".dropdown.is-open")) { event.stopPropagation(); closeArchive(); } });
    }
    archPage = 0;
    archive.hidden = false;
    renderArchive();
    archive.querySelector(".modal__close").focus();
  };
  const closeArchive = () => {
    if (!archive || archive.hidden) return;
    archive.hidden = true;
    (panel.querySelector('[data-act="head-more"]') || input).focus({ preventScroll: true });
  };

  // 快速提问（quickAsk）：我的提问（自己存的常用问法，可新增、删除）/ 推荐提问 / 我的收藏，按分类和关键词筛、分页；点一条填进输入框。我的提问和收藏存在本地
  const QK_KEY = `ty-ipchat-quick:${CFG.scope || "home"}`;
  const QK_TABS = [["mine", "我的提问"], ["rec", "推荐提问"], ["fav", "我的收藏"]];
  let quick = null;
  let qkTab = "mine";
  let qkPage = 0;
  let qkStore = { mine: [], fav: [] };
  if (QUICK) try { const saved = JSON.parse(localStorage.getItem(QK_KEY)); if (Array.isArray(saved?.mine) && Array.isArray(saved?.fav)) qkStore = saved; } catch {}
  const saveQuick = () => { try { localStorage.setItem(QK_KEY, JSON.stringify(qkStore)); } catch {} };
  const qkFind = (q) => qkStore.mine.find((x) => x.q === q) || QUICK.recommend.find((x) => x.q === q) || { q, cat: "" };
  const renderQuick = () => {
    const $k = (sel) => quick.querySelector(sel);
    const kw = $k('[data-qk="kw"]').value.trim().toLowerCase();
    const cat = $k('[data-qk="cat"]').value;
    const size = Number($k('[data-qk="size"]').value) || 20;
    const src = qkTab === "mine" ? qkStore.mine : qkTab === "rec" ? QUICK.recommend : qkStore.fav.map(qkFind);
    const list = src.filter((x) => (!cat || x.cat === cat) && (!kw || x.q.toLowerCase().includes(kw)));
    const pages = Math.max(1, Math.ceil(list.length / size));
    qkPage = Math.max(0, Math.min(qkPage, pages - 1));
    quick.querySelectorAll('[data-qk="tab"]').forEach((b) => b.setAttribute("aria-selected", String(b.dataset.v === qkTab)));
    $k('[data-qk="add"]').hidden = qkTab !== "mine";
    $k(".ipchat-quick__list").innerHTML = list.length
      ? list.slice(qkPage * size, qkPage * size + size).map((x) => `<div class="ipchat-quick__row" role="listitem" data-q="${esc(x.q)}">
          <button type="button" class="ipchat-quick__use" data-qk="use"><span>${esc(x.q)}</span>${x.cat ? `<small>${esc(x.cat)}</small>` : ""}</button>
          <ty-like-button icon-only label="收藏" pressed-label="取消收藏"${qkStore.fav.includes(x.q) ? " pressed" : ""}></ty-like-button>
          ${qkTab === "mine" ? `<button type="button" class="ipchat__tool" data-qk="del" aria-label="删除">${icon("trash")}</button>` : ""}
        </div>`).join("")
      : `<ty-empty type="no-history" fill>${kw || cat ? "没有找到相关提问" : qkTab === "fav" ? "还没有收藏的提问<small>在提问右侧点心形即可收藏</small>" : qkTab === "mine" ? "还没有自己的提问<small>点「新增提问」把常用问法存下来，之后一点就能填进输入框</small>" : "暂无推荐提问"}</ty-empty>`;
    $k(".ipchat-quick__total").textContent = `共 ${list.length} 条`;
    $k(".ipchat-quick__foot").classList.toggle("is-empty", !list.length);
    $k(".ipchat-archive__pager").innerHTML = `<button type="button" data-qk="prev" aria-label="上一页"${qkPage === 0 ? " disabled" : ""}>${icon("chevron-l")}</button>${Array.from({ length: pages }, (_, k) => `<button type="button" data-qk="page" data-k="${k}"${k === qkPage ? ' aria-current="page"' : ""}>${k + 1}</button>`).join("")}<button type="button" data-qk="next" aria-label="下一页"${qkPage >= pages - 1 ? " disabled" : ""}>${icon("chevron-r")}</button>`;
    const go = $k('[data-qk="go"]');
    go.value = qkPage + 1;
    go.max = pages;
  };
  const openQuickAdd = () => {
    const mask = document.createElement("div");
    mask.className = "modal-mask ipchat-quick-add";
    mask.innerHTML = `<form class="modal" role="dialog" aria-modal="true" aria-labelledby="ipchat-quick-add-title" data-validate style="--modal-w: 480px">
      <header class="modal__head"><h2 class="modal__title" id="ipchat-quick-add-title">新增提问</h2><button type="button" class="modal__close" data-qa="close" aria-label="关闭">${icon("close")}</button></header>
      <div class="modal__body">
        <div class="field">
          <span class="field__label">分类<span class="modal__req">*</span></span>
          <ty-select class="control control--select" aria-label="分类"><select class="control__input" required data-error="请选择分类"><option value="" selected disabled>请选择</option>${QUICK.cats.map((c) => `<option>${esc(c)}</option>`).join("")}</select><svg class="i control__chevron"><use href="#i-chevron" /></svg></ty-select>
        </div>
        <div class="field">
          <span class="field__label">提问内容<span class="modal__req">*</span></span>
          <span class="control control--area"><textarea class="control__input" rows="4" maxlength="200" required data-error="请填写提问内容" placeholder="写下常用的问法，之后一点就能填进输入框"></textarea><span class="modal__count">0 / 200</span></span>
        </div>
      </div>
      <div class="modal__foot"><button type="button" class="modal__btn" data-qa="close">取消</button><button type="submit" class="modal__btn modal__btn--strong">确认</button></div>
    </form>`;
    const f = mask.querySelector("form");
    const area = f.querySelector("textarea");
    const done = () => { mask.remove(); quick.querySelector('[data-qk="add"]').focus(); };
    area.addEventListener("input", () => { f.querySelector(".modal__count").textContent = `${area.value.length} / 200`; });
    f.addEventListener("submit", (event) => {
      event.preventDefault();
      const q = area.value.trim();
      if (!q) { area.value = ""; area.dispatchEvent(new Event("input", { bubbles: true })); f.requestSubmit(); return; }
      if (qkStore.mine.some((x) => x.q === q)) { window.TY?.toast?.("已经有这条提问了"); return; }
      qkStore.mine.unshift({ q, cat: f.querySelector("select").value });
      saveQuick();
      qkTab = "mine";
      qkPage = 0;
      renderQuick();
      done();
      window.TY?.toast?.("已新增提问");
    });
    mask.addEventListener("click", (event) => { if (event.target.closest('[data-qa="close"]')) done(); });
    mask.addEventListener("keydown", (event) => {
      event.stopPropagation();
      if (event.key === "Escape" && !mask.querySelector(".is-open")) done();
    });
    document.body.append(mask);
    window.TY?.validate?.(f);
    area.focus();
  };
  const openQuick = () => {
    closePops();
    if (!quick) {
      quick = document.createElement("div");
      quick.className = "modal-mask ipchat-quick";
      quick.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="ipchat-quick-title" style="--modal-w: 800px">
        <header class="modal__head"><h2 class="modal__title" id="ipchat-quick-title">快速提问</h2><button type="button" class="modal__close" data-qk="close" aria-label="关闭">${icon("close")}</button></header>
        <div class="modal__body">
          <div class="ipchat-quick__tabs" role="tablist" aria-label="提问来源">${QK_TABS.map(([v, label]) => `<button type="button" role="tab" data-qk="tab" data-v="${v}" aria-selected="false">${label}</button>`).join("")}</div>
          <div class="ipchat-quick__filters">
            <ty-select class="control control--select" aria-label="分类"><select class="control__input" data-qk="cat"><option value="" selected>全部分类</option>${QUICK.cats.map((c) => `<option>${esc(c)}</option>`).join("")}</select><svg class="i control__chevron"><use href="#i-chevron" /></svg></ty-select>
            <label class="ipchat__search">${icon("search")}<input type="search" data-qk="kw" placeholder="请输入提问描述" aria-label="搜索提问" maxlength="40" /></label>
            <button type="button" class="btn btn--primary ipchat-quick__add" data-qk="add">${icon("plus")}新增提问</button>
          </div>
          <div class="ipchat-quick__list" role="list" aria-label="提问"></div>
          <div class="ipchat-quick__foot">
            <span class="ipchat-quick__total"></span>
            <nav class="ipchat-archive__pager" aria-label="翻页"></nav>
            <ty-dropdown align="end"><select data-qk="size" aria-label="每页条数"><option value="10" data-label="10条/页">10条/页</option><option value="20" data-label="20条/页" selected>20条/页</option><option value="50" data-label="50条/页">50条/页</option></select></ty-dropdown>
            <label class="ipchat-quick__go">前往<input type="number" data-qk="go" min="1" value="1" aria-label="跳到第几页" />页</label>
          </div>
        </div>
      </div>`;
      document.body.append(quick);
      quick.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-qk]");
        if (event.target === quick || btn?.dataset.qk === "close") return closeQuick();
        if (!btn) return;
        const act = btn.dataset.qk;
        const q = btn.closest(".ipchat-quick__row")?.dataset.q;
        if (act === "tab") { qkTab = btn.dataset.v; qkPage = 0; renderQuick(); }
        if (act === "prev") { qkPage -= 1; renderQuick(); }
        if (act === "next") { qkPage += 1; renderQuick(); }
        if (act === "page") { qkPage = Number(btn.dataset.k); renderQuick(); }
        if (act === "add") openQuickAdd();
        if (act === "del") {
          qkStore.mine = qkStore.mine.filter((x) => x.q !== q);
          qkStore.fav = qkStore.fav.filter((x) => x !== q);
          saveQuick();
          renderQuick();
          window.TY?.toast?.("已删除");
        }
        if (act === "use") {
          closeQuick(false);
          input.value = q;
          sync();
          input.focus({ preventScroll: true });
          input.setSelectionRange(q.length, q.length);
        }
      });
      quick.addEventListener("like-change", (event) => {
        const q = event.target.closest(".ipchat-quick__row").dataset.q;
        qkStore.fav = qkStore.fav.filter((x) => x !== q);
        if (event.detail.pressed) qkStore.fav.unshift(q);
        saveQuick();
        if (qkTab === "fav") renderQuick();
      });
      quick.addEventListener("input", (event) => { if (event.target.matches('[data-qk="kw"]')) { qkPage = 0; renderQuick(); } });
      quick.addEventListener("change", (event) => {
        const el = event.target;
        if (el.matches('[data-qk="go"]')) qkPage = (Number(el.value) || 1) - 1;
        else if (el.matches('[data-qk="cat"], [data-qk="size"]')) qkPage = 0;
        else return;
        renderQuick();
      });
      quick.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && event.target.matches('[data-qk="go"]')) event.target.dispatchEvent(new Event("change", { bubbles: true }));
        if (event.key === "Escape" && !quick.querySelector(".is-open")) { event.stopPropagation(); closeQuick(); }
      });
    }
    quick.hidden = false;
    qkPage = 0;
    renderQuick();
    quick.querySelector(".modal__close").focus();
  };
  const closeQuick = (refocus = true) => {
    if (!quick || quick.hidden) return;
    quick.hidden = true;
    if (refocus) form.querySelector('[data-act="quick"]').focus({ preventScroll: true });
  };

  // 历史会话：按今天 / 昨天 / 更早分组，可搜索；悬停「…」重命名、删除
  const dayKey = (t) => {
    const d0 = new Date(); d0.setHours(0, 0, 0, 0);
    const diff = (d0 - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5;
    return diff <= 0 ? "今天" : diff === 1 ? "昨天" : "更早";
  };
  let renaming = null;
  const renderHist = () => {
    const kw = search.value.trim().toLowerCase();
    const list = sessions.filter((s) => (s !== current || log.children.length) && s.title.toLowerCase().includes(kw)).sort((a, b) => b.at - a.at);
    if (!list.length) {
      histList.innerHTML = `<p class="ipchat__hist-empty">${kw ? "没有找到相关会话" : "还没有会话记录"}</p>`;
      return;
    }
    let html = "";
    let group = "";
    for (const s of list) {
      const g = dayKey(s.at);
      if (g !== group) html += `<p class="ipchat__hist-group">${(group = g)}</p>`;
      html += `<div class="ipchat__sess${s === current ? " is-current" : ""}" data-id="${s.id}">
        ${s === renaming
          ? `<input class="ipchat__rename" value="${esc(s.title)}" aria-label="会话名称" maxlength="60" />`
          : `<button type="button" class="ipchat__sess-open" data-act="sess-open"><b>${esc(s.title)}</b><small>${stamp(s.at)}</small></button>`}
        ${tool("sess-more", "more", "更多")}
      </div>`;
    }
    histList.innerHTML = html;
    const field = histList.querySelector(".ipchat__rename");
    if (field) {
      field.focus();
      field.select();
    }
  };
  const commitRename = (field, keep) => {
    const s = renaming;
    if (!s) return;
    renaming = null;
    const v = field.value.trim();
    if (keep && v) s.title = v;
    renderHist();
  };
  histList.addEventListener("keydown", (event) => {
    const field = event.target.closest(".ipchat__rename");
    if (!field) return;
    if (event.key === "Enter") { event.preventDefault(); commitRename(field, true); }
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); commitRename(field, false); }
  });
  histList.addEventListener("focusout", (event) => {
    const field = event.target.closest(".ipchat__rename");
    if (field) commitRename(field, true);
  });
  search.addEventListener("input", renderHist);
  const setHist = (on) => {
    closePops();
    panel.classList.toggle("is-history", on);
    hist.hidden = !on;
    body.hidden = on;
    $(".ipchat__foot").hidden = on;
    if (on) {
      search.value = "";
      renaming = null;
      renderHist();
      search.focus({ preventScroll: true });
    } else {
      input.focus({ preventScroll: true });
    }
    syncQuestions();
  };

  // 提问记录：本次会话里我问过的话，点一条滚到那里并闪一下，右侧按钮把原话填回输入框
  const syncQuestions = () => {
    const mine = [...log.querySelectorAll(".ipchat__msg--me")].filter((m) => asks.get(m)?.text);
    hasQs = !!(chatting() && mine.length && !panel.classList.contains("is-history"));
    if (qBtn) qBtn.hidden = !hasQs;
    if (!hasQs && !qpop.hidden) closePops();
    $(".ipchat__qlist").innerHTML = mine.map((m, k) => `<li><button type="button" class="ipchat__q" data-act="q-go" data-k="${k}">${k + 1}.${esc(asks.get(m).text)}</button><button type="button" class="ipchat__tool" data-act="q-fill" data-k="${k}" aria-label="填入输入框" data-tip="填入输入框" data-tip-align="end">${icon("redo")}</button></li>`).join("");
  };
  const askAt = (k) => [...log.querySelectorAll(".ipchat__msg--me")].filter((m) => asks.get(m)?.text)[k];

  // 编辑我的提问：原地换成输入框，× 取消，↑ 改完重发，后面的对话重新生成
  const startEdit = (mine) => {
    const a = asks.get(mine);
    mine.classList.add("is-editing");
    mine.querySelector(".ipchat__mine").innerHTML = `<div class="ipchat__edit">
      ${tool("edit-cancel", "close", "取消编辑")}
      <textarea rows="3" aria-label="编辑提问">${esc(a.text)}</textarea>
      <button type="button" class="ipchat__send" data-act="edit-send" aria-label="重新发送">${icon("arrow-up")}</button>
    </div>`;
    const field = mine.querySelector("textarea");
    field.focus();
    field.setSelectionRange(field.value.length, field.value.length);
    field.addEventListener("input", () => { mine.querySelector('[data-act="edit-send"]').disabled = !field.value.trim(); });
    field.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey && !event.isComposing) { event.preventDefault(); resend(mine); }
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); endEdit(mine); }
    });
  };
  const endEdit = (mine) => {
    mine.classList.remove("is-editing");
    mine.querySelector(".ipchat__mine").innerHTML = mineHTML(asks.get(mine));
  };
  const resend = (mine) => {
    const text = mine.querySelector(".ipchat__edit textarea").value.trim();
    if (!text) return;
    finish?.();
    const a = asks.get(mine);
    a.text = text;
    lastSent = text;
    endEdit(mine);
    while (mine.nextElementSibling) mine.nextElementSibling.remove();
    answer(mine);
    syncQuestions();
  };

  // 更多菜单：回复的「对话详情 / 子对话 / 删除」（子对话只在带会话标签的编辑器里有），会话的「重命名 / 删除」
  // 「对话详情」的卡片悬停（或键盘聚焦）才出，所以只有键盘打开时才把焦点放进菜单
  let menuFor = null;
  const openMenu = (btn, items, align, event) => {
    menu.innerHTML = items;
    menu.classList.toggle("ipchat__menu--who", btn.dataset.act === "who");
    menu.classList.toggle("ipchat__menu--tabs", btn.dataset.act === "tab-more");
    if (!openPop(menu, btn)) return;
    placeInPanel(menu, btn, align);
    if (event?.detail === 0) menu.querySelector("button")?.focus({ preventScroll: true });
  };
  const replyMenu = (d) => `
    <div class="ipchat__menu-item ipchat__menu-info">
      <button type="button" role="menuitem" data-act="m-info">${icon("info")}<span>对话详情</span></button>
      <dl class="ipchat__detail">
        <dt>对话 ID</dt><dd>${d.id}</dd>
        <dt>技能</dt><dd>${d.hit ? d.hit.skill : "通用对话"}</dd>
        <dt>模型</dt><dd>${esc(d.model)}</dd>
        <dt>选择模式</dt><dd>${MODES.find((m) => m.id === d.mode).name}</dd>
        <dt>联网</dt><dd>${d.web ? "已开启" : "未开启"}</dd>
      </dl>
    </div>
    ${TABS ? `<button type="button" role="menuitem" class="ipchat__menu-item" data-act="m-sub">${icon("pen-line")}<span>子对话</span></button>` : ""}
    <button type="button" role="menuitem" class="ipchat__menu-item" data-act="m-del">${icon("trash")}<span>删除</span></button>`;
  const sessMenu = `
    <button type="button" role="menuitem" class="ipchat__menu-item" data-act="s-rename">${icon("pencil")}<span>重命名</span></button>
    <button type="button" role="menuitem" class="ipchat__menu-item" data-act="s-del">${icon("trash")}<span>删除</span></button>`;

  // 文字区 60 高起，多行时往上长到 200 再滚动；多行时右侧多出「恢复上次输入」
  const sync = () => {
    send.disabled = !(input.value.trim() || files.length);
    input.style.height = "";
    const full = input.scrollHeight;
    input.style.height = `${Math.min(200, Math.max(60, full))}px`;
    redoBtn.hidden = !(QUICK ? lastSent : full > 60 && lastSent);
    paintMentions();
  };
  input.addEventListener("input", sync);
  input.addEventListener("keydown", (event) => {
    if (MENTIONS && atKey(event)) return;
    if (event.key !== "Enter" || event.isComposing) return;
    if (event.shiftKey) return;
    event.preventDefault();
    if (event.ctrlKey || event.metaKey) return insert("\n");
    form.requestSubmit();
  });

  // 「@」引用（Figma AI对话-@）：点 @ 按钮或在输入框里打「@」，输入框正上方弹出「选择引用的内容」，可以连选几份，选中的打勾、标题旁计数，再点一下取消；
  // 人物小传、分集大纲点进去是二级列表。选中的在输入框里写成「@名称 」并用品牌渐变标出来，手动删掉文字也就取消了
  const mentioned = () => {
    const re = mentionRe();
    return re ? new Set([...input.value.matchAll(re)].map((hit) => hit[0].slice(1))) : new Set();
  };
  // 文字盖在同样排版的镜像层上：textarea 只留光标和选区，颜色由镜像层画
  const paintMentions = () => {
    if (!mirror) return;
    mirror.innerHTML = `${markMentions(input.value)}\u200b`;
    mirror.style.width = `${input.clientWidth}px`;
    mirror.style.height = `${input.clientHeight}px`;
    mirror.scrollTop = input.scrollTop;
    if (!atPop.hidden) renderAt();
  };
  input.addEventListener("scroll", () => { if (mirror) mirror.scrollTop = input.scrollTop; });

  let atTyped = -1;
  let atView = null;
  let atActive = 0;
  const atRows = () => (atView ? subOf(atView).map((v) => ({ label: v.label, value: v.value })) : MENTIONS.map((m, k) => (m.sub ? { label: m.name, k } : { label: m.name, value: m.name })));
  const renderAt = () => {
    const on = mentioned();
    const rows = atRows();
    atActive = Math.max(0, Math.min(atActive, rows.length - 1));
    const back = atPop.querySelector(".ipchat__at-back");
    back.hidden = !atView;
    atPop.querySelector(".ipchat__at-head b").textContent = atView ? atView.subTitle || atView.name : "选择引用的内容";
    const count = atPop.querySelector(".ipchat__at-count");
    count.hidden = !on.size;
    count.textContent = on.size;
    atPop.querySelector(".ipchat__at-list").innerHTML = rows.map((r, i) => {
      const inner = r.value == null ? [...on].filter((v) => v === r.label || v.startsWith(`${r.label}·`)).length : 0;
      const sel = r.value != null && on.has(r.value);
      return `<button type="button" class="ipchat__at-row${r.value == null ? " ipchat__at-row--sub" : ""}${i === atActive ? " is-active" : ""}" role="option" aria-selected="${sel || inner > 0}" data-act="at-pick" data-i="${i}"><span>${esc(r.label)}</span>${r.value == null ? `${inner ? `<small>${inner}</small>` : ""}${icon("chevron-r")}` : icon("check")}</button>`;
    }).join("");
  };
  const openAt = (btn) => {
    atView = null;
    atActive = 0;
    if (!openPop(atPop, btn)) return;
    renderAt();
  };
  const closeAt = () => {
    if (!atPop.hidden) closePops();
    atTyped = -1;
  };
  const toggleMention = (value) => {
    input.focus({ preventScroll: true });
    if (mentioned().has(value)) {
      const re = new RegExp(`@${reEsc(value)}(?=\\s|$) ?`, "g");
      const cut = input.value.slice(0, input.selectionStart).replace(re, "").length;
      input.value = input.value.replace(re, "");
      input.selectionStart = input.selectionEnd = cut;
      return sync();
    }
    if (atTyped >= 0 && input.value[atTyped] === "@") {
      input.value = `${input.value.slice(0, atTyped)}${input.value.slice(atTyped + 1)}`;
      input.selectionStart = input.selectionEnd = atTyped;
    }
    atTyped = -1;
    const before = input.value.slice(0, input.selectionStart);
    insert(`${before && !/\s$/.test(before) ? " " : ""}@${value} `);
  };
  const pickAt = (i) => {
    const r = atRows()[i];
    if (!r) return;
    atActive = i;
    if (r.value != null) return toggleMention(r.value);
    atView = MENTIONS[r.k];
    atActive = 0;
    renderAt();
    input.focus({ preventScroll: true });
  };
  const atBack = () => {
    if (!atView) return false;
    atActive = MENTIONS.indexOf(atView);
    atView = null;
    renderAt();
    input.focus({ preventScroll: true });
    return true;
  };
  // 浮层开着时，输入框里 ↑↓ 选行、回车勾选或进二级、← 回上一级、Esc 关掉
  const atKey = (event) => {
    if (atPop.hidden || event.isComposing) return false;
    const n = atRows().length;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      atActive = (atActive + (event.key === "ArrowDown" ? 1 : n - 1)) % n;
      renderAt();
      atPop.querySelector(".is-active")?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter" && !event.shiftKey) pickAt(atActive);
    else if (event.key === "ArrowLeft" && atView) atBack();
    else if (event.key === "Escape") closeAt();
    else return false;
    event.preventDefault();
    event.stopPropagation();
    return true;
  };
  if (MENTIONS) input.addEventListener("input", (event) => {
    if (event.inputType === "insertText" && event.data === "@") {
      atTyped = input.selectionStart - 1;
      if (atPop.hidden) openAt(form.querySelector('[data-act="at"]'));
      return;
    }
    if (atTyped >= 0 && input.value[atTyped] !== "@") closeAt();
  });

  // AI搜索（Figma input · 对标短剧）：工具栏换成「输入对标剧名」搜索条，回车挂一份对标短剧的 AI 文档，发问时按它答
  const setBench = (on) => {
    closePops();
    benchBar.hidden = !on;
    bar.classList.toggle("is-bench", on);
    if (on) return benchInput.focus({ preventScroll: true });
    benchInput.value = "";
    input.focus({ preventScroll: true });
  };
  benchInput?.addEventListener("keydown", (event) => {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); return setBench(false); }
    if (event.key !== "Enter" || event.isComposing) return;
    event.preventDefault();
    const name = benchInput.value.trim().replace(/^《|》$/g, "");
    if (!name) return;
    files = files.filter((f) => f.kind !== "ai");
    files.push({ id: ++fileSeq, name: `《${name}》`, size: BENCH.label || "AI文档 · 对标短剧", url: "", kind: "ai" });
    renderFiles();
    setBench(false);
  });

  // 「技能」菜单（平台功能）和「Skill」浮层（平台技能 / 我的技能，「智能识别」就是不挂）共用一个选中位：
  // 选中后输入框顶上出标签（同短视频输入框的 Skill 标签），再问就按它答；× 取消。我的技能能手动创建、上传本地 Skill 包、编辑、删除（删除要再点一次确认），存在本地
  let skill = null;
  let skTab = "platform";
  const SK_AUTO = { name: "智能识别", icon: "sparkle", desc: "不挂技能，AI 自主判断怎么答" };
  const mineIcon = (s) => (s.origin === "上传验证" ? "package" : "notebook-pen");
  const SK_KEY = `ty-ipchat-skills:${CFG.scope || "home"}`;
  let mySkills = null;
  if (SKILLS) try { mySkills = JSON.parse(localStorage.getItem(SK_KEY)); } catch {}
  if (!Array.isArray(mySkills)) mySkills = (CFG.mySkills || []).map((s) => ({ ...s }));
  const saveMine = () => { try { localStorage.setItem(SK_KEY, JSON.stringify(mySkills)); } catch {} };
  const skList = skillPop?.querySelector(".ipchat__sk-list");
  const skMenu = skillPop?.querySelector(".ipchat__sk-menu");
  const skNew = skillPop?.querySelector('[data-act="sk-new"]');
  const skillOf = (k) => (k === "auto" ? null : ({ m: mySkills, f: FUNCS, p: SKILLS })[k[0]][Number(k.slice(1))]);
  const skRow = (s, k, on) => `<div class="ipchat__sk-row"><button type="button" class="ipchat__sk-item" role="menuitemradio" aria-checked="${on}" data-act="skill-pick" data-k="${k}"><span class="ipchat__sk-ic">${icon(k[0] === "m" ? mineIcon(s) : s.icon)}</span><span class="ipchat__sk-txt"><b><span>${esc(s.name)}</span>${s.origin ? `<span class="ipchat__sk-origin">${esc(s.origin)}</span>` : ""}</b><small title="${esc(s.desc || "")}">${esc(s.desc || "")}</small></span>${icon("check")}</button>${k[0] === "m" ? `<span class="ipchat__sk-acts"><button type="button" data-act="sk-edit" data-k="${k}" aria-label="编辑「${esc(s.name)}」" data-tip="编辑" data-tip-placement="bottom">${icon("pencil")}</button><button type="button" data-act="sk-del" data-k="${k}" aria-label="删除「${esc(s.name)}」" data-tip="删除" data-tip-placement="bottom">${icon("trash")}</button></span>` : ""}</div>`;
  const renderSkills = () => {
    if (!skillPop) return;
    skillPop.querySelectorAll('[data-act="sk-tab"]').forEach((b) => b.setAttribute("aria-selected", String(b.dataset.v === skTab)));
    skList.setAttribute("aria-label", skTab === "mine" ? "我的技能" : "平台技能");
    skList.innerHTML = skTab === "mine"
      ? mySkills.length ? mySkills.map((s, k) => skRow(s, `m${k}`, skill === s)).join("") : `<ty-empty type="skill" fill>暂无技能</ty-empty>`
      : [skRow(SK_AUTO, "auto", !skill), ...SKILLS.map((s, k) => skRow(s, `p${k}`, skill === s))].join("");
  };
  const setSkMenu = (on) => {
    skMenu.hidden = !on;
    skNew.classList.toggle("is-open", on);
    skNew.setAttribute("aria-expanded", String(on));
  };
  const setSkill = (s) => {
    skill = s;
    pickRow.hidden = !s;
    if (s) {
      pickRow.querySelector("span > span").textContent = s.name;
      pickRow.querySelector("button").setAttribute("aria-label", `取消「${s.name}」`);
    }
    renderSkills();
    funcPop?.querySelectorAll('[data-act="func-pick"]').forEach((b) => b.setAttribute("aria-checked", String(skillOf(b.dataset.k) === s)));
    const isFunc = !!s && !!FUNCS?.includes(s);
    form.querySelector('[data-act="funcs"]')?.classList.toggle("is-on", isFunc);
    form.querySelector('[data-act="skills"]')?.classList.toggle("is-on", !!s && !isFunc);
  };
  // 创建 / 上传 / 编辑都交给页面给的 skillEditor 弹窗；保存后进「我的技能」并选中。新技能先按名字、再按介绍归到最接近的创作步骤，编辑不改归属
  const editSkill = async (mode, old = null) => {
    closePops();
    const res = await CFG.skillEditor?.({ mode, skill: old, taken: (name) => [...SKILLS, ...mySkills].some((s) => s !== old && s.name === name) });
    if (!res) return form.querySelector('[data-act="skills"]').focus({ preventScroll: true });
    const to = old?.route || (route(res.name) || route(res.desc) || ROUTES[ROUTES.length - 1]).skill;
    const s = { name: res.name, desc: res.desc || "自建技能", origin: old?.origin || (mode === "upload" ? "上传验证" : "手动创建"), route: to, files: res.files };
    if (old) mySkills[mySkills.indexOf(old)] = s;
    else mySkills.unshift(s);
    saveMine();
    skTab = "mine";
    if (!old || skill === old) setSkill(s);
    else renderSkills();
    window.TY?.toast?.(old ? `已保存「${s.name}」` : `已创建并选用「${s.name}」`);
    input.focus({ preventScroll: true });
  };
  skillPop?.addEventListener("pointerdown", (event) => {
    if (!skMenu.hidden && !event.target.closest(".ipchat__sk-menu, [data-act='sk-new']")) setSkMenu(false);
  });
  skillPop?.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || skMenu.hidden) return;
    event.preventDefault();
    event.stopPropagation();
    setSkMenu(false);
    skNew.focus({ preventScroll: true });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (send.disabled) return;
    const a = { text: input.value, quote, files, skill };
    input.value = "";
    files = [];
    setQuote("");
    renderFiles();
    send2(a);
  });

  const replyOf = (btn) => btn.closest(".ipchat__msg");
  const copyText = (btn, text, label) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    btn.dataset.tip = "已复制";
    setTimeout(() => { btn.dataset.tip = label; }, 1200);
  };
  const vote = (btn, dir) => {
    const el = replyOf(btn);
    const d = replies.get(el);
    d.vote = d.vote === dir ? "" : dir;
    renderDone(el, d);
    renderNext();
  };
  const ACTS = {
    who: (btn, event) => openMenu(btn, `<p class="ipchat__menu-title">切换陪伴</p>${CAST.map((id) => `<button type="button" role="menuitemradio" aria-checked="${id === who}" class="ipchat__menu-item ipchat__who" data-act="pick-who" data-v="${id}"><img src="${asset(`./assets/vimo/${id}-head.webp`)}" alt="" /><span>${IPS[id].name}<small>${IPS[id].trait}</small></span>${icon("check")}</button>`).join("")}`, "start", event),
    // 点的是当前这只就招招手；换人时噗一团烟盖住换切图，之后新建会话也用这只
    "pick-who": (btn) => {
      closePops();
      if (btn.dataset.v === who) return void wave();
      picked = btn.dataset.v;
      setWho(picked);
      if (onWelcome() && !calm) poof();
      try { localStorage.setItem(WHO_KEY, who); } catch {}
    },
    close: () => close(),
    zoom: () => setMax(!panel.classList.contains("is-max")),
    new: () => newChat(),
    history: () => setHist(!panel.classList.contains("is-history")),
    "hist-back": () => setHist(false),
    attach: (btn) => {
      if (!BENCH) { closePops(); picker.click(); return; }
      const pop = form.querySelector(".ipchat__attach");
      if (openPop(pop, btn)) placeInComposer(pop, btn);
    },
    "attach-file": () => { closePops(); picker.click(); },
    quick: () => openQuick(),
    tune: (btn) => {
      tunePop.classList.remove("is-models");
      if (!openPop(tunePop, btn)) return;
      tunePop.style.transition = "none";
      fitTune();
      void tunePop.offsetHeight;
      tunePop.style.transition = "";
      placeInComposer(tunePop, btn);
    },
    "tune-models": () => tuneView(true),
    "tune-back": () => tuneView(false),
    // 换了模型回到主页，看得到换上的是哪个
    model: (btn) => {
      prefs.model = btn.dataset.v;
      form.querySelectorAll(".ipchat__opt").forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
      setMode(prefs.mode);
      tuneView(false);
    },
    memory: () => setMemory(!prefs.memory),
    "tune-reset": () => {
      prefs.model = MODELS[0].name;
      form.querySelectorAll(".ipchat__opt").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.v === prefs.model)));
      setMode(MODES[0].id);
      setMemory(true);
    },
    web: () => { closePops(); setWeb(!prefs.web); },
    cap: (btn) => send2({ text: btn.dataset.q, quote: "", files: [] }),
    swap: (btn) => {
      sugPage += 1;
      renderSuggest();
      btn.classList.remove("is-spin");
      void btn.offsetWidth;
      btn.classList.add("is-spin");
    },
    voice: () => startVoice(),
    "voice-cancel": () => stopVoice(false),
    "voice-ok": () => stopVoice(true),
    unquote: () => { setQuote(""); input.focus({ preventScroll: true }); },
    unfile: (btn) => {
      const f = files.find((x) => x.id === Number(btn.dataset.id));
      if (f?.url) URL.revokeObjectURL(f.url);
      files = files.filter((x) => x !== f);
      renderFiles();
    },
    redo: () => {
      input.value = lastSent;
      sync();
      input.focus({ preventScroll: true });
    },
    docs: (btn) => {
      const list = btn.nextElementSibling;
      list.hidden = !list.hidden;
      btn.setAttribute("aria-expanded", String(!list.hidden));
    },
    "copy-ask": (btn) => copyText(btn, asks.get(btn.closest(".ipchat__msg")).text, "复制"),
    edit: (btn) => startEdit(btn.closest(".ipchat__msg")),
    "edit-cancel": (btn) => endEdit(btn.closest(".ipchat__msg")),
    "edit-send": (btn) => resend(btn.closest(".ipchat__msg")),
    fold: (btn) => {
      const box = btn.closest(".ipchat__fold");
      const on = box.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(on));
      const d = replies.get(replyOf(btn));
      if (d) d[`${box.dataset.fold}Open`] = on;
    },
    regen: (btn) => {
      const el = replyOf(btn);
      const d = replies.get(el);
      d.picks.push((d.picks[d.picks.length - 1] + 1) % d.pool.answers.length);
      d.cur = d.picks.length - 1;
      d.mode = prefs.mode;
      d.model = prefs.model;
      d.web = prefs.web;
      play(el, d);
    },
    "page-prev": (btn) => { const el = replyOf(btn); const d = replies.get(el); d.cur = Math.max(0, d.cur - 1); renderDone(el, d); renderNext(); },
    "page-next": (btn) => { const el = replyOf(btn); const d = replies.get(el); d.cur = Math.min(d.picks.length - 1, d.cur + 1); renderDone(el, d); renderNext(); },
    copy: (btn) => copyText(btn, plain(answerOf(replies.get(replyOf(btn)))), "复制"),
    insert: (btn) => {
      document.dispatchEvent(new CustomEvent("ipchat:insert", { detail: answerDetail(replies.get(replyOf(btn))) }));
      btn.dataset.tip = "已插入";
      setTimeout(() => { btn.dataset.tip = "插入到文档"; }, 1200);
    },
    quote: (btn) => {
      setQuote(plain(answerOf(replies.get(replyOf(btn)))));
      input.focus({ preventScroll: true });
    },
    like: (btn) => vote(btn, "up"),
    dislike: (btn) => vote(btn, "down"),
    more: (btn, event) => {
      menuFor = replyOf(btn);
      openMenu(btn, replyMenu(replies.get(menuFor)), "start", event);
    },
    "m-info": () => {},
    "m-sub": () => {
      const el = menuFor;
      closePops();
      const mine = el?.previousElementSibling;
      if (!el?.isConnected || !asks.has(mine)) return;
      const a = { ...asks.get(mine) };
      const d = { ...replies.get(el), id: String(1000 + Math.floor(Math.random() * 9000)) };
      if (current) { current.open = true; current.archived = null; }
      stash();
      replyRun += 1;
      setMood("");
      finish = null;
      const m2 = mineEl(a);
      const r2 = replyEl();
      replies.set(r2, d);
      renderDone(r2, d);
      log.replaceChildren(m2, r2);
      current = { id: ++sessSeq, code: 480 + sessSeq * 11, title: a.text || a.files[0]?.name || "子对话", at: new Date(), frag: null, who, open: true };
      sessions.unshift(current);
      showChat(true);
      renderNext();
      body.scrollTop = body.scrollHeight;
      renderHist();
      renderTabs();
    },
    "m-del": () => {
      const el = menuFor;
      closePops();
      if (!el?.isConnected) return;
      const prev = el.previousElementSibling;
      if (prev?.classList.contains("ipchat__msg--me")) prev.remove();
      el.remove();
      renderNext();
      if (!log.children.length) {
        if (current) dropSession(current);
        else showChat(false);
      }
      syncQuestions();
      syncJump();
    },
    next: (btn) => send2({ text: btn.querySelector("span:not(.ipchat__tag)").textContent, quote: "", files: [] }),
    "jump-top": () => body.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }),
    "jump-end": () => scrollEnd(),
    qlist: (btn) => { if (openPop(qpop, btn)) placeInPanel(qpop, btn); },
    "h-qlist": () => {
      const more = $('[data-act="head-more"]');
      closePops();
      if (openPop(qpop, more)) placeInPanel(qpop, more, "end");
    },
    "qlist-close": () => closePops(),
    "q-go": (btn) => {
      const m = askAt(Number(btn.dataset.k));
      closePops();
      if (!m) return;
      m.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
      m.classList.remove("is-flash");
      void m.offsetWidth;
      m.classList.add("is-flash");
    },
    "q-fill": (btn) => {
      const m = askAt(Number(btn.dataset.k));
      closePops();
      if (!m) return;
      input.value = asks.get(m).text;
      sync();
      input.focus({ preventScroll: true });
    },
    "sess-open": (btn) => loadSession(sessions.find((s) => s.id === Number(btn.closest(".ipchat__sess").dataset.id))),
    "sess-more": (btn, event) => {
      menuFor = sessions.find((s) => s.id === Number(btn.closest(".ipchat__sess").dataset.id));
      openMenu(btn, sessMenu, "end", event);
    },
    "s-rename": () => {
      renaming = menuFor;
      closePops();
      renderHist();
    },
    "s-del": () => {
      const s = menuFor;
      closePops();
      if (s) dropSession(s);
    },
    "head-more": (btn, event) => openMenu(btn, `
      ${hasQs ? `<button type="button" role="menuitem" class="ipchat__menu-item" data-act="h-qlist">${icon("list")}<span>提问记录</span></button>` : ""}
      <button type="button" role="menuitem" class="ipchat__menu-item" data-act="h-archive">${icon("history")}<span>历史会话</span></button>
      ${current?.open ? `<button type="button" role="menuitem" class="ipchat__menu-item" data-act="h-close">${icon("close")}<span>关闭当前会话</span></button>` : ""}`, "end", event),
    "h-archive": () => openArchive(),
    "h-close": () => { closePops(); if (current) closeTab(current); },
    "tab-open": (btn) => { closePops(); loadSession(sessOf(btn)); },
    "tab-menu": (btn, event) => {
      menuFor = sessOf(btn);
      // 「+N」列表里的 ⋮：菜单换掉列表内容，挂回「+N」按钮下面
      const anchor = btn.closest(".ipchat__menu") ? tabsRow.querySelector(".ipchat__tab-more") || btn : btn;
      if (anchor !== btn) closePops();
      openMenu(anchor, `
        <button type="button" role="menuitem" class="ipchat__menu-item" data-act="t-rename">${icon("pencil")}<span>重命名</span></button>
        <button type="button" role="menuitem" class="ipchat__menu-item" data-act="t-close">${icon("close")}<span>关闭会话</span></button>`, "end", event);
    },
    "tab-more": (btn, event) => openMenu(btn, openTabs().map((s) => tabHTML(s, true)).join(""), "end", event),
    "t-rename": () => {
      const s = menuFor;
      closePops();
      if (!s) return;
      // 收在「+N」里的会话先换到露出来的位置再改名
      if (s !== current) loadSession(s);
      tabRenaming = s;
      renderTabs();
    },
    "t-close": () => {
      const s = menuFor;
      closePops();
      if (s) closeTab(s);
    },
    at: (btn) => {
      input.focus({ preventScroll: true });
      if (!atPop.hidden) return closeAt();
      const before = input.value.slice(0, input.selectionStart);
      insert(before && !/\s$/.test(before) ? " @" : "@");
      atTyped = input.selectionStart - 1;
      openAt(btn);
    },
    "at-pick": (btn) => pickAt(Number(btn.dataset.i)),
    "at-back": () => atBack(),
    bench: () => setBench(true),
    "bench-close": () => setBench(false),
    skills: (btn) => {
      skTab = mySkills.includes(skill) ? "mine" : "platform";
      setSkMenu(false);
      renderSkills();
      if (openPop(skillPop, btn)) placeInComposer(skillPop, btn);
    },
    funcs: (btn) => { if (openPop(funcPop, btn)) placeInComposer(funcPop, btn); },
    "func-pick": (btn) => {
      const s = skillOf(btn.dataset.k);
      closePops();
      setSkill(skill === s ? null : s);
      input.focus({ preventScroll: true });
    },
    "sk-tab": (btn) => { skTab = btn.dataset.v; setSkMenu(false); renderSkills(); },
    "sk-new": () => setSkMenu(skMenu.hidden),
    "sk-create": () => editSkill("create"),
    "sk-upload": () => editSkill("upload"),
    "sk-edit": (btn) => editSkill("edit", skillOf(btn.dataset.k)),
    "sk-del": (btn) => {
      if (!btn.classList.contains("is-confirm")) {
        btn.classList.add("is-confirm");
        btn.setAttribute("aria-label", "再点一次删除");
        btn.dataset.tip = "再点一次删除";
        return;
      }
      const s = skillOf(btn.dataset.k);
      mySkills = mySkills.filter((x) => x !== s);
      saveMine();
      if (skill === s) setSkill(null);
      else renderSkills();
      window.TY?.toast?.(`已删除「${s.name}」`);
    },
    "skill-pick": (btn) => {
      const s = skillOf(btn.dataset.k);
      closePops();
      setSkill(s);
      input.focus({ preventScroll: true });
    },
    "skill-clear": () => { setSkill(null); input.focus({ preventScroll: true }); },
    choice: (btn) => {
      const el = replyOf(btn);
      const d = replies.get(el);
      d.pick = Number(btn.dataset.k);
      el.querySelectorAll(".ipchat__choice").forEach((b) => b.setAttribute("aria-checked", String(b === btn)));
      document.dispatchEvent(new CustomEvent("ipchat:pick", { detail: answerDetail(d) }));
    },
  };
  panel.addEventListener("click", (event) => {
    const q = event.target.closest(".ipchat__suggest button");
    if (q) return send2({ text: q.querySelector("span").textContent, quote: "", files: [] });
    const btn = event.target.closest("[data-act]");
    if (btn && !btn.disabled && ACTS[btn.dataset.act]) ACTS[btn.dataset.act](btn, event);
  });
  // 面板浮在首页上：滚轮只滚面板里能滚的区域，滚到头或没有可滚区域时不把滚动传给首页
  panel.addEventListener("wheel", (event) => {
    if (event.ctrlKey) return;
    for (let el = event.target; el && el !== panel; el = el.parentElement) {
      if (el.scrollHeight <= el.clientHeight + 1 || !/(auto|scroll)/.test(getComputedStyle(el).overflowY)) continue;
      const up = event.deltaY < 0;
      if (up ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1) return;
    }
    event.preventDefault();
  }, { passive: false });
  panel.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || panel.querySelector(".dropdown.is-open")) return;
    event.preventDefault();
    if (popOwner) {
      const owner = popOwner;
      closePops();
      if (owner.isConnected) owner.focus({ preventScroll: true });
    } else if (rec) stopVoice(false);
    else if (panel.classList.contains("is-history")) setHist(false);
    else if (panel.classList.contains("is-max")) setMax(false);
    else close();
  });
  addEventListener("resize", () => {
    closePops();
    const w = parseFloat(panel.style.getPropertyValue("--ipchat-w"));
    const h = parseFloat(panel.style.getPropertyValue("--ipchat-h"));
    if (w && h) applySize(clampSize({ w, h }));
  });

  document.addEventListener("vimo:chat", (event) => open(event.detail?.id));
  // 页面把选中的文字引用进来（ipchat:quote），或直接替用户问一句（ipchat:ask）
  document.addEventListener("ipchat:quote", (event) => {
    open(who);
    setQuote(event.detail?.text || "");
    input.focus({ preventScroll: true });
  });
  document.addEventListener("ipchat:ask", (event) => {
    open(who);
    send2({ text: event.detail?.text || "", quote: event.detail?.quote || "", files: [] });
  });
  const mount = () => {
    const host = DOCK && document.querySelector(CFG.mount);
    if (!host) return document.body.append(panel);
    panel.hidden = !!CFG.folded;
    host.append(panel);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
  setWho(who);
  setMode("fast");
  if (DOCK) hintCast();
})();
