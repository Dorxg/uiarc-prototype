/* 首页 · IP 形象预览（Vimo）：贴在视口右下（让开回到顶部按钮），只露当前陪伴的那一只；创作精灵、狐狸、机甲猫三只都挂着，
   跟着对话面板（首页-IP对话.js）的「切换陪伴」换，没选过是狐狸；面板里换了人，收起面板时新的那只噗一团烟探出来
   出场：切图全部下载、解码完才露面（不会半截半截地画出来），在探头的位置噗一团烟，探出头笑着蹦一下
   每只各自的小脾气：一直有不规则的呼吸微晃；随机眨眼（偶尔连眨两下）；隔几秒随机做一件事——
   招手 / 换个表情 / 歪头好奇 / 躲回去再犹豫着探出来
   招手：抬手带一点过冲 → 手领着左右摆、越摆越小 → 停一拍放下；身子慢半拍跟着手晃，每摆一下颠一下（两头抻长、过中间压扁）
   气泡不多：三只共用一个冷却，有一只说完要隔 8–14s 才会有下一句；按时段问候；鼠标靠近时探出来看你
   小剧场：隔一阵有一只出来演一段，同一时间只演一只；说过几句话的会犯困，优先打盹——
   打盹：呼吸变慢、飘 z，鼻涕泡跟着呼吸一大一小越吹越大，啪地破了——懵懵地睁眼、头顶冒个「?」，慢慢眨一下，甩甩头，嘟囔一句（狐狸窝在懒人沙发上睡）
   精灵、机甲猫——
   吹泡泡：坐着对泡泡棒吹，泡泡晃晃悠悠往左上飘，飘一会儿自己破掉
   看书：低头看书，时不时抬头瞄你一眼，鼠标靠近就一直看着你；看到好玩的身子一颠一颠
   换装：走出来站好，噗一团烟换上新造型（导演 / 魔法师），蹦一下闪几下，摆两个 pose
   狐狸（导演造型）——
   导演指挥：坐在导演椅上，喇叭搁腿上看着你；隔一会儿举起喇叭喊一嗓子，身子往前一探，喇叭口的声波一圈圈往外扩
   敲电脑：低头噼里啪啦打字，肩膀一颠一颠、键盘上蹦小火星、盖子上的星标跟着亮；时不时抬头看你一眼，鼠标靠近就一直看着你；
   打完举起双手欢呼「完成啦」
   进出场不硬切：除了换装，每一段都是噗一团烟（带几颗星星）摆好姿势冒出来，演完噗地消失，探头再从边后慢慢探回来；
   同一段里换姿势是新图淡入盖在旧图上，不闪
   悬停 / 聚焦时站出来，其余动作暂停（正在演的小剧场噗地收掉，打盹被叫醒会吓一跳、先说「啊！我没睡着！」）：
   放着手滑出来（不过冲）→ 边说边抬手招呼，身子只往手那边微微一侧、不左右摇 → 放下手，之后只呼吸、眨眼；
   对话气泡逐字打出「Hi，我是 Vimo」，停一下再打第二句（按时段、按性格随机），最后冒出三个快捷入口；
   再次悬停换开场白（「又见面啦~」等），减少动态效果时整句直接出现、举着手不动，也不演小剧场 */
(() => {
  const CHARS = [
    { id: "sprite", name: "Lumi",
      lines: ["灵感咻咻咻~", "一起冒个泡~", "今天也要开心呀", "嘿嘿，看到你啦"],
      asks: ["我带你去找点灵感？", "今天想写个什么故事？"], outfit: "变身！魔法师~", scenes: ["bubble", "read", "outfit"] },
    { id: "fox", name: "Vimo",
      lines: ["嗷呜~", "被你发现啦", "导演就位~", "一起做个爆款吧"],
      asks: ["要不要一起做个爆款？", "今天想拍点什么呀？"], scenes: ["direct", "laptop"] },
    { id: "robot", name: "Tino",
      lines: ["滴滴，Tino 上线", "检测到创作者！", "算力已就绪", "要来点灵感吗？"],
      asks: ["需要我帮你跑个流程吗？", "指令已就绪，想做点什么？"], outfit: "导演上线，Action！", scenes: ["bubble", "read", "outfit"] },
  ];
  // 底部让开 <ty-back-top>（距底 24 + 40 高）
  const BOTTOM = "calc(var(--spacing-spacing-l) + 40px + var(--spacing-spacing-base))";
  // 露哪一只：对话面板每次换人（一加载也报一次）都派发 ipchat:who；
  // ?vimo=段名[.谁] 预览小剧场时露能演这一段的那只（狐狸优先），不跟面板换
  const [want, actor] = (new URLSearchParams(location.search).get("vimo") || "").split(".");
  const PIN = CHARS.filter((c) => (!actor || c.id === actor) && (want === "doze" || c.scenes.includes(want)))
    .sort((a, b) => (b.id === "fox") - (a.id === "fox"))[0]?.id;
  let companion = PIN || "fox";
  let onWho = () => {};
  document.addEventListener("ipchat:who", (event) => {
    const id = event.detail?.id;
    if (PIN || id === companion || !CHARS.some((c) => c.id === id)) return;
    companion = id;
    onWho();
  });
  // 小剧场姿势，切图和站姿同一像素比例（站姿 480 高）：[宽, 高, 头部中心 x]；hx 是站姿的头部中心，换姿势按头对齐不左右跳
  // （狐狸的懒人沙发、导演椅、电脑比身子宽，对齐点往左挪，免得右边贴出屏幕）
  // 锚点是对应切图里的比例坐标：nose 鼻涕泡、zzz 飘 z、ask 刚醒头顶的「?」、wand 泡泡棒的圈、bang 吓一跳的「!」、prop 换装道具、
  // horn 喇叭口、keys 敲键盘的爪子、lid 电脑盖上的星标、cheerL / cheerR 欢呼举起的两只手；bag 是沙发在打盹图里的框 [中心 x, 中心 y, 宽, 高]
  const ACT = {
    robot: {
      hx: 0.5815, doze: [329, 427, 0.4116], startle: [355, 442, 0.5113], bubble: [308, 449, 0.6071],
      read: [331, 461, 0.5695], readdown: [333, 462, 0.5676], outfit: [334, 475, 0.6213],
      nose: [0.5, 0.453], zzz: [0.3, 0.105], ask: [0.47, 0.06], wand: [0.345, 0.445], bang: [0.3, 0.03], prop: [0.1, 0.38],
    },
    sprite: {
      hx: 0.5022, doze: [411, 449, 0.4513], startle: [403, 463, 0.4988], bubble: [421, 481, 0.4721],
      read: [401, 478, 0.48], readdown: [404, 481, 0.479], outfit: [418, 527, 0.5401],
      nose: [0.41, 0.436], zzz: [0.3, 0.183], ask: [0.72, 0.1], wand: [0.285, 0.47], bang: [0.25, 0.08], prop: [0.08, 0.38],
    },
    fox: {
      hx: 0.5994, doze: [404, 376, 0.6], startle: [311, 482, 0.5556],
      direct: [353, 531, 0.56], directrest: [353, 531, 0.56], laptop: [367, 415, 0.57], laptoplook: [367, 415, 0.57], laptopdone: [367, 415, 0.57],
      nose: [0.395, 0.465], zzz: [0.26, 0.16], ask: [0.6, 0.12], bang: [0.22, 0.08], bag: [0.5, 0.7, 0.95, 0.6],
      horn: [0.04, 0.3], keys: [0.52, 0.74], lid: [0.19, 0.7], cheerL: [0.23, 0.37], cheerR: [0.88, 0.38],
    },
  };
  // 懵（daze）、甩头（shake）和打盹是同一个裁切框，三帧对齐着切换身子不跳；导演椅、电脑那几帧也各自共用一个框
  Object.values(ACT).forEach((A) => { A.daze = A.doze; A.shake = A.doze; });
  const SHOUTS = ["Action！", "开拍！", "灯光、摄像，准备~", "卡！很好！", "再来一条~"];
  const DONE = ["完成啦！", "成片出炉~", "剪好啦！"];
  const WOKE = ["啊！我没睡着！", "嗯…？我、我在思考！", "诶？你什么时候来的~"];
  const DAZED = ["嗯…我刚刚睡着了？", "没睡没睡~", "刚刚…发生了什么？"];
  const DRESSED = ["好看吗？", "新造型~"];
  const HELLO_AGAIN = ["又见面啦~", "嘿，又是你~", "我还在这儿哦~"];
  const ASKS = ["有什么可以帮你的吗？", "今天想做点什么呢？", "想从哪儿开始？我带你去~"];
  const ASK_BY_TIME = () => {
    const h = new Date().getHours();
    if (h >= 5 && h < 11) return "早上好，今天想创作点什么？";
    if (h >= 11 && h < 14) return "吃完饭，来做个短剧？";
    if (h >= 14 && h < 18) return "下午好，来点灵感吗？";
    if (h >= 18 && h < 23) return "晚上好，今天想做点什么？";
    return "这么晚还在创作，辛苦啦~";
  };
  // 气泡里的快捷入口；别的页面（剧本编辑器）可在 window.VIMO_CONFIG.chips 换成自己的
  // 默认入口按本脚本的位置解析，任何目录层级的页面引入都能跳对
  const CHIPS = window.VIMO_CONFIG?.chips || [
    ["做短剧", "../影视/影视首页.html"],
    ["做解说剧", "../影视/影视首页.html?kind=解说剧"],
    ["写剧本", "../剧本/剧本首页.html"],
    ["找灵感", "../剧本/剧本-创意灵感.html"],
    ["开画布", "../画布/画布首页.html"],
    ["视频转绘", "../转绘/转绘首页.html"],
    ["拍短视频", "../短视频/短视频-首页.html"],
  ].map(([label, href]) => [label, new URL(href, document.currentScript.src).href]);
  const PUNCT = /[，。！？~、,.!?]/;
  const COMMON = ["Hi~", "今天想做点什么？", "有灵感了吗？", "我在这儿陪你~", "需要帮忙随时叫我", "嘿嘿"];
  const NEAR = ["嗯？", "看我干嘛~", "嘿~", "你好呀"];
  const PEEKABOO = ["嘿！", "猜猜我在哪~", "在这儿呢"];
  const NEAR_PX = 200;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const base = document.currentScript.src;
  const src = (id, frame) => new URL(`./assets/vimo/${id}-${frame}.webp`, base).href;
  const rand = (a, b) => a + Math.random() * (b - a);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const pick = (list, last) => {
    const pool = list.length > 1 ? list.filter((t) => t !== last) : list;
    return pool[Math.floor(Math.random() * pool.length)];
  };
  const shuffle = (list) => {
    const out = [...list];
    for (let k = out.length - 1; k > 0; k -= 1) {
      const j = Math.floor(Math.random() * (k + 1));
      [out[k], out[j]] = [out[j], out[k]];
    }
    return out;
  };
  const greeting = () => {
    const h = new Date().getHours();
    if (h >= 5 && h < 11) return "早上好呀~";
    if (h >= 11 && h < 14) return "吃饭了吗？";
    if (h >= 14 && h < 18) return "下午茶时间~";
    if (h >= 18 && h < 23) return "晚上好~";
    return "还在忙呀，早点休息";
  };
  let talkingUntil = 0;

  const mount = (c) => {
    const vimo = document.createElement("div");
    vimo.className = "vimo";
    vimo.dataset.char = c.id;
    vimo.dataset.pose = "peek";
    vimo.hidden = c.id !== companion;
    vimo.style.setProperty("--vimo-bottom", BOTTOM);
    const frames = ["peek", "wave", "blink", "joy", "arm"]
      .map((f) => `<img class="vimo__img" data-frame="${f}" src="${src(c.id, f)}" alt="" />`).join("");
    const parts = ["body", "down", "blink", "arm"]
      .map((f) => `<img class="vimo__part" data-part="${f}" src="${src(c.id, `stand-${f}`)}" alt="" />`).join("");
    const A = ACT[c.id];
    vimo.style.setProperty("--stand-hx", A.hx);
    const acts = calm ? "" : Object.keys(A).filter((a) => A[a].length === 3).map((a) => {
      const [w, h, hx] = A[a];
      const size = `height: calc(var(--stand-h) * ${(h / 480).toFixed(4)}); left: calc(${A.hx} * var(--stand-w) - ${(hx * w / 480).toFixed(4)} * var(--stand-h))`;
      return `<img class="vimo__act" data-act="${a}" data-src="${src(c.id, a)}" alt="" style="${size}" />`;
    }).join("");
    vimo.innerHTML = `<span class="vimo__stage" aria-hidden="true">
        <span class="vimo__peek"><span class="vimo__hop"><span class="vimo__sway">${frames}</span></span></span>
        <span class="vimo__stand">
          <span class="vimo__shadow"></span>
          <span class="vimo__rig"><span class="vimo__parts">${parts}</span>${acts}<span class="vimo__snot"></span></span>
          <span class="vimo__fx"></span>
        </span>
        <span class="vimo__fx vimo__fx--peek"></span>
      </span>
      <button type="button" class="vimo__body" aria-label="和 ${c.name} 聊聊" aria-haspopup="dialog"></button>
      <span class="vimo__say vimo__say--hi" aria-hidden="true"></span>
      <div class="vimo__chat" id="vimo-chat-${c.id}" role="group">
        <p class="vimo__line vimo__line--hi" aria-hidden="true"></p>
        <p class="vimo__line vimo__line--ask" aria-hidden="true"></p>
        <div class="vimo__more"><div class="vimo__chips"></div></div>
      </div>`;
    document.body.append(vimo);

    const say = vimo.querySelector(".vimo__say--hi");
    const hopEl = vimo.querySelector(".vimo__hop");
    const sway = vimo.querySelector(".vimo__sway");
    const arm = vimo.querySelector('[data-frame="arm"]');
    const stand = vimo.querySelector(".vimo__stand");
    const rig = vimo.querySelector(".vimo__rig");
    const standArm = rig.querySelector('[data-part="arm"]');
    const standDown = rig.querySelector('[data-part="down"]');
    const standBlink = rig.querySelector('[data-part="blink"]');
    const btn = vimo.querySelector(".vimo__body");
    const chat = vimo.querySelector(".vimo__chat");
    const hiLine = chat.querySelector(".vimo__line--hi");
    const askLine = chat.querySelector(".vimo__line--ask");
    const more = chat.querySelector(".vimo__more");
    const chips = chat.querySelector(".vimo__chips");
    const fx = stand.querySelector(".vimo__fx");
    const peekFx = vimo.querySelector(".vimo__fx--peek");
    const stageEl = vimo.querySelector(".vimo__stage");
    const peekImg = vimo.querySelector('[data-frame="peek"]');
    const shadow = stand.querySelector(".vimo__shadow");
    const snotEl = rig.querySelector(".vimo__snot");
    const actImgs = [...rig.querySelectorAll(".vimo__act")];
    let busy = false;
    let near = false;
    let lastLine = "";
    let lastAsk = "";
    let nearAt = 0;
    let talkTimer = 0;
    let met = false;
    let chatRun = 0;
    let closeTimer = 0;
    let scene = "";
    let sceneRun = 0;
    let curAct = "";
    let talks = 0;
    let snot = null;
    let entered = false;
    const standing = () => vimo.classList.contains("is-open");
    const staged = () => standing() || vimo.classList.contains("is-scene");
    const idle = () => entered && !busy && !staged() && !document.hidden && !vimo.hidden;
    const lean = (v) => { vimo.dataset.lean = v || (near ? "near" : ""); };
    const face = (v) => { vimo.dataset.face = v || ""; };
    const pose = (v) => { vimo.dataset.pose = v; };
    const hop = () => {
      vimo.classList.remove("is-hop");
      void vimo.offsetWidth;
      vimo.classList.add("is-hop");
      setTimeout(() => vimo.classList.remove("is-hop"), 560);
    };
    // 冒气泡：三只共用冷却，说完一句隔 8–14s 才轮到下一句；小剧场里的台词（force）不受冷却限制，也不算犯困；返回这句挂多久
    const talk = (text, force) => {
      if (!force && Date.now() < talkingUntil) return 0;
      if (!force) talks += 1;
      lastLine = text;
      say.textContent = text;
      const ms = 1500 + text.length * 120;
      talkingUntil = Date.now() + ms + rand(8000, 14000);
      vimo.classList.add("is-talking");
      clearTimeout(talkTimer);
      talkTimer = setTimeout(() => vimo.classList.remove("is-talking"), ms);
      return ms;
    };
    const line = () => {
      const r = Math.random();
      if (r < 0.15) return greeting();
      return pick(r < 0.55 ? c.lines : [...COMMON, `嗨，我是 ${c.name}`], lastLine);
    };
    // 动作槽：peek 探头招手，stand 站姿招手 / 歪头；cancel 时也要 resolve，等着它的动作才会继续
    const motion = { peek: null, stand: null };
    const play = (slot, m) => new Promise((done) => {
      if (motion[slot]) motion[slot].done();
      motion[slot] = { ...m, at: performance.now(), done };
    });
    const stop = (slot) => {
      if (!motion[slot]) return;
      motion[slot].done();
      motion[slot] = null;
    };
    const clearPeekArm = () => {
      arm.style.rotate = "";
      arm.style.opacity = "";
      hopEl.style.scale = "";
    };
    const reset = () => {
      stop("peek");
      clearPeekArm();
      pose("peek");
      face("");
      lean("");
      vimo.classList.remove("is-hop", "is-talking");
    };

    const easeOutBack = (u) => 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
    const smooth = (a, b, x) => {
      const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return u * u * (3 - 2 * u);
    };
    const waveMotion = (kind) => {
      const f = rand(2.1, 2.7);
      const cycles = [2, 2.5, 3][Math.floor(Math.random() * 3)];
      return {
        kind: "wave", f, down: kind === "stand" ? -45 : -50,
        raise: 340, wag: (cycles / f) * 1000, hold: rand(140, 260), lower: 280,
        amp: kind === "stand" ? rand(15, 19) : rand(13, 17), lag: rand(0.5, 0.75),
      };
    };
    // 某一刻的招手：arm 手臂角度、op 手臂不透明度、env 摆动包络、ph 相位、pop 抬手那一下身子往上提
    const waveAt = (m, now) => {
      const t = now - m.at;
      const out = { arm: 0, op: 1, env: 0, ph: 0, pop: 0, end: false };
      if (t < m.raise) {
        const u = t / m.raise;
        out.arm = (1 - easeOutBack(u)) * m.down;
        out.op = Math.min(1, u * 3);
        out.pop = Math.sin(Math.PI * u);
      } else if (t < m.raise + m.wag) {
        const u = (t - m.raise) / m.wag;
        out.env = Math.min(1, u / 0.18) * (1 - smooth(0.55, 1, u));
        out.ph = 2 * Math.PI * m.f * (t - m.raise) / 1000;
        out.arm = m.amp * out.env * (Math.sin(out.ph) + 0.2);
      } else if (t >= m.raise + m.wag + m.hold) {
        const u = (t - m.raise - m.wag - m.hold) / m.lower;
        out.arm = Math.min(1, u) ** 2 * m.down;
        out.op = 1 - smooth(0.3, 1, u);
        out.end = u >= 1;
      }
      return out;
    };
    // 站姿上的一次性动作（u 从 0 到 1），返回叠在呼吸上的旋转 / 位移 / 缩放
    const spring = (u, n, d) => Math.exp(-d * u) * Math.cos(n * Math.PI * u);
    const SHAPES = {
      tilt: (u, m) => {
        const k = Math.sin(Math.PI * u) ** 2;
        return { r: m.deg * k, y: -1.2 * k };
      },
      // 站起来：先往上一提、抻长再回来
      rise: (u) => {
        const q = spring(u, 3, 5);
        return { y: -3 * Math.sin(Math.PI * Math.min(1, u * 2.5)), sx: -0.04 * q, sy: 0.07 * q };
      },
      // 蹦一下：蹲 → 起跳抻长 → 落地压扁弹两下
      jump: (u, m) => {
        const crouch = u < 0.12 ? Math.sin(Math.PI * u / 0.12) : 0;
        const a = (u - 0.12) / 0.45;
        const inAir = a > 0 && a < 1;
        const air = inAir ? Math.sin(Math.PI * a) : 0;
        const st = inAir ? Math.abs(Math.cos(Math.PI * a)) * Math.min(1, a * 8, (1 - a) * 8) : 0;
        const l = (u - 0.57) / 0.43;
        const land = l >= 0 ? spring(l, 3, 4) : 0;
        return {
          y: -m.h * air,
          sx: 0.06 * crouch - 0.035 * st + 0.07 * land,
          sy: -0.09 * crouch + 0.07 * st - 0.1 * land,
        };
      },
      // 鼻涕泡一破，身子一激灵
      flinch: (u) => {
        const q = spring(u, 2, 6);
        return { y: -2 * Math.max(0, q), sx: -0.03 * q, sy: 0.05 * q };
      },
      // 甩甩头：脚不动，上半身左右甩三下、越甩越小
      shake: (u) => {
        const w = Math.sin(6 * Math.PI * u) * Math.min(1, u * 6) * (1 - u) ** 1.3;
        return { r: 3.5 * w, kx: 2.5 * w, y: -0.8 * Math.abs(w) };
      },
      // 吹泡泡：腮帮子鼓一下
      puff: (u) => {
        const k = Math.sin(Math.PI * u);
        return { sx: 0.035 * k, sy: -0.015 * k };
      },
      // 打盹：慢慢歪下去，猛地回正
      nod: (u) => {
        const k = u < 0.75 ? smooth(0, 0.75, u) : spring((u - 0.75) / 0.25, 1.5, 5);
        return { r: 4 * k, y: 1.2 * k };
      },
      // 看书看到好玩的，身子一颠一颠
      bob: (u) => ({ y: -1.6 * Math.abs(Math.sin(2 * Math.PI * u)), r: 1.2 * Math.sin(2 * Math.PI * u) }),
      // 举喇叭喊一嗓子：身子往喇叭那边一探，「Ac—tion」两拍各一顿
      shout: (u) => {
        const k = Math.sin(Math.PI * u) ** 2;
        const beat = Math.max(0, Math.sin(4 * Math.PI * u)) * (1 - u);
        return { r: -2.2 * k, y: -1.2 * beat, sx: 0.02 * beat, sy: -0.015 * beat };
      },
      // 打字：肩膀跟着敲键盘一颠一颠，一秒七下
      type: (u, m) => {
        const k = Math.abs(Math.sin(Math.PI * 7 * (m.dur / 1000) * u)) * Math.min(1, u * 8, (1 - u) * 8);
        return { y: -0.6 * k, sy: 0.008 * k };
      },
    };
    // f 呼吸快慢、a 起伏深浅、r 身子微晃的幅度；站出来跟你说话时（open）不晃
    const BREATH = {
      calm: { f: 1.7, a: 0.012, r: 0.5 }, open: { f: 1.7, a: 0.01, r: 0 },
      doze: { f: 1.5, a: 0.032, r: 0.3 }, daze: { f: 1.2, a: 0.016, r: 0 }, read: { f: 1.5, a: 0.012, r: 0.4 },
    };
    const breath = { ph: rand(0, 6), ...BREATH.calm, to: BREATH.calm };
    const breathTo = (name) => { breath.to = BREATH[name]; };

    // 呼吸 + 不规则微晃：几条周期互不整除的正弦叠加；探头时旋转只取负值（往外歪）、位移只往右，切口不会离开屏幕边
    if (!calm) {
      const p = [rand(0, 6), rand(0, 6), rand(0, 6)];
      const tick = (now) => {
        const t = now / 1000;
        let r = Math.min(0, -(0.55 + 0.35 * Math.sin(t * 0.83 + p[0]) + 0.2 * Math.sin(t * 2.1 + p[1])));
        let x = 0;
        let y = 0.7 * Math.sin(t * 0.61 + p[2]);
        const s = 1 + 0.012 * (0.5 + 0.5 * Math.sin(t * 1.75 + p[1]));
        const m = motion.peek;
        if (m) {
          const w = waveAt(m, now);
          const b = w.ph - m.lag;
          const swing = w.env * Math.sin(b);
          const squash = w.env * Math.cos(2 * b);
          // 手往外甩时身子跟着往外歪、往外探；手往回时身子收回一点；两头身子往上提
          r += -1.8 * (w.env * 0.5 - swing * 0.5);
          x = 3 * (w.env * 0.5 + swing * 0.5);
          y += -1.4 * (w.env - squash) / 2 - 1.2 * w.pop;
          hopEl.style.scale = `${(1 + 0.012 * squash - 0.01 * w.pop).toFixed(4)} ${(1 - 0.022 * squash + 0.025 * w.pop).toFixed(4)}`;
          arm.style.rotate = `${w.arm.toFixed(2)}deg`;
          arm.style.opacity = w.op.toFixed(3);
          if (w.end) {
            m.done();
            motion.peek = null;
            clearPeekArm();
          }
        }
        sway.style.setProperty("--idle-r", `${Math.min(0, r).toFixed(3)}deg`);
        sway.style.setProperty("--idle-x", `${Math.max(0, x).toFixed(2)}%`);
        sway.style.setProperty("--idle-y", `${y.toFixed(2)}px`);
        sway.style.setProperty("--idle-s", s.toFixed(4));
        if (staged()) tickStand(now, t);
        else lastStand = 0;
        requestAnimationFrame(tick);
      };
      // 站姿 / 小剧场：脚底为轴；呼吸按相位累加，打盹时慢慢变深变慢不会跳；招手时身子只往手那边侧一点、抬手那下往上提，其余动作见 SHAPES
      let lastStand = 0;
      const tickStand = (now, t) => {
        const dt = lastStand ? Math.min(0.05, (now - lastStand) / 1000) : 0;
        lastStand = now;
        const k = Math.min(1, dt * 2.5);
        breath.f += (breath.to.f - breath.f) * k;
        breath.a += (breath.to.a - breath.a) * k;
        breath.r += (breath.to.r - breath.r) * k;
        breath.ph += breath.f * dt;
        const bp = Math.sin(breath.ph);
        let r = breath.r * (0.7 * Math.sin(t * 0.9 + p[0]) + 0.3 * Math.sin(t * 2.3 + p[2]));
        let y = 0;
        let kx = 0;
        let sx = 1 - breath.a * 0.5 * bp;
        let sy = 1 + breath.a * bp;
        const m = motion.stand;
        if (m && m.kind === "wave") {
          const w = waveAt(m, now);
          r += -0.8 * w.env - 0.5 * w.pop;
          y += -2 * w.pop;
          sx += -0.01 * w.pop;
          sy += 0.022 * w.pop;
          standArm.style.rotate = `${w.arm.toFixed(2)}deg`;
          standArm.style.opacity = w.op.toFixed(3);
          standDown.style.opacity = (1 - w.op).toFixed(3);
          if (w.end) {
            m.done();
            motion.stand = null;
          }
        } else if (m) {
          const u = Math.min(1, (now - m.at) / m.dur);
          const d = SHAPES[m.kind](u, m);
          r += d.r || 0;
          y += d.y || 0;
          kx += d.kx || 0;
          sx += d.sx || 0;
          sy += d.sy || 0;
          if (u >= 1) {
            m.done();
            motion.stand = null;
          }
        }
        rig.style.rotate = `${r.toFixed(3)}deg`;
        rig.style.translate = `0 ${y.toFixed(2)}px`;
        rig.style.scale = `${sx.toFixed(4)} ${sy.toFixed(4)}`;
        rig.style.transform = kx ? `skewX(${kx.toFixed(2)}deg)` : "";
        // 跳起来时脚下的影子变小变淡
        shadow.style.scale = Math.max(0.5, 1 + y / 36).toFixed(3);
        // 鼻涕泡：呼气变大、吸气变小，越睡越大；最后鼓起来抖两下
        if (snot) {
          let size = 0.3 + 0.7 * Math.min(1, Math.max(0, (now - snot.at) / snot.dur));
          let breathe = 0.72 - 0.28 * bp;
          let wob = 0;
          if (snot.swell) {
            const u = Math.min(1, (now - snot.swell) / 720);
            size += 0.7 * smooth(0, 1, u);
            breathe += (1 - breathe) * u;
            wob = 0.08 * u * Math.sin(now / 26);
          }
          const s = size * breathe;
          snot.s = s;
          snotEl.style.scale = `${(s * (1 + wob)).toFixed(3)} ${(s * (1 - wob)).toFixed(3)}`;
        }
      };
      requestAnimationFrame(tick);
    }

    const blinkOnce = async (on, off) => {
      on();
      await sleep(rand(90, 140));
      off();
      if (Math.random() < 0.25) {
        await sleep(rand(120, 180));
        on();
        await sleep(rand(80, 120));
        off();
      }
    };
    const standBlinkOnce = () => blinkOnce(() => { standBlink.style.opacity = "1"; }, () => { standBlink.style.opacity = ""; });
    const blink = () => {
      if (curAct) return;
      if (staged()) {
        standBlinkOnce();
        return;
      }
      if (!idle() || vimo.dataset.face) return;
      blinkOnce(() => face("blink"), () => face(""));
    };

    const actions = {
      async wave() {
        lean("wave");
        await sleep(rand(120, 220));
        if (Math.random() < 0.45) talk(line());
        pose("wave");
        if (calm) {
          arm.style.opacity = "1";
          await sleep(1600);
          arm.style.opacity = "";
        } else {
          await play("peek", waveMotion("peek"));
        }
        if (standing()) return;
        pose("peek");
        await sleep(rand(160, 260));
        if (Math.random() < 0.45) {
          face("joy");
          await sleep(rand(700, 1100));
          face("");
        }
        await sleep(rand(200, 400));
        lean("");
      },
      async joy() {
        face("joy");
        hop();
        if (Math.random() < 0.25) talk(line());
        await sleep(rand(1300, 2200));
        face("");
      },
      async curious() {
        lean("out");
        await sleep(rand(600, 900));
        if (Math.random() < 0.5) face("joy");
        else blink();
        if (Math.random() < 0.15) talk(line());
        await sleep(rand(900, 1500));
        face("");
        lean("");
      },
      async peekaboo() {
        lean("duck");
        await sleep(rand(800, 1400));
        lean("half");
        await sleep(rand(700, 1000));
        blink();
        await sleep(rand(250, 450));
        lean("out");
        hop();
        face("joy");
        if (Math.random() < 0.4) talk(pick(PEEKABOO, lastLine));
        await sleep(rand(900, 1300));
        face("");
        lean("");
      },
    };
    const WEIGHTS = [["wave", 0.4], ["joy", 0.22], ["curious", 0.22], ["peekaboo", 0.16]];
    const act = async () => {
      if (!idle()) return;
      let r = Math.random();
      const [name] = WEIGHTS.find(([, w]) => (r -= w) < 0) || WEIGHTS[0];
      busy = true;
      await actions[name]();
      busy = false;
      if (standing()) reset();
    };

    const loopBlink = () => setTimeout(() => { blink(); loopBlink(); }, rand(2200, 5500));
    const loopAct = (delay) => setTimeout(async () => { await act(); loopAct(rand(6000, 11000)); }, delay);

    // 小剧场：姿势切图按头部中心对齐站姿，锚点换算成相对 .vimo__stand 左上角的 px
    let H = 0;
    let W = 0;
    const measure = () => {
      if (H) return;
      const cs = getComputedStyle(vimo);
      H = parseFloat(cs.getPropertyValue("--stand-h"));
      W = parseFloat(cs.getPropertyValue("--stand-w"));
    };
    const at = (act, [ax, ay]) => {
      measure();
      const [w, h, hx] = A[act];
      const aw = (w / 480) * H;
      const ah = (h / 480) * H;
      return [A.hx * W - hx * aw + ax * aw, H - (1 - ay) * ah];
    };
    const setAct = (v) => {
      curAct = v;
      vimo.classList.toggle("is-acting", !!v);
      actImgs.forEach((img) => img.classList.toggle("is-on", img.dataset.act === v));
    };
    const particle = (cls, x, y, size, into = fx) => {
      const el = document.createElement("span");
      el.className = cls;
      el.style.left = `${(x - size / 2).toFixed(1)}px`;
      el.style.top = `${(y - size / 2).toFixed(1)}px`;
      if (size) {
        el.style.width = `${size.toFixed(1)}px`;
        el.style.height = el.style.width;
      }
      into.append(el);
      return el;
    };
    const fly = (el, frames, opts) => el.animate(frames, { fill: "both", ...opts }).finished.then(() => el.remove(), () => {});
    // z 一个个往左上飘
    const zzz = () => {
      const [x, y] = at("doze", A.zzz);
      const el = particle("vimo__z", x, y - 10, 0);
      el.textContent = Math.random() < 0.5 ? "z" : "Z";
      el.style.fontSize = `${rand(11, 15).toFixed(1)}px`;
      const dx = -rand(10, 20);
      const dy = -rand(22, 32);
      fly(el, [
        { opacity: 0, translate: "0 0", scale: 0.5, rotate: "0deg" },
        { offset: 0.2, opacity: 1 },
        { offset: 0.6, opacity: 1, translate: `${(dx * 0.5).toFixed(1)}px ${(dy * 0.62).toFixed(1)}px`, rotate: "-14deg" },
        { opacity: 0, translate: `${dx.toFixed(1)}px ${dy.toFixed(1)}px`, scale: 1.15, rotate: "8deg" },
      ], { duration: rand(2000, 2600), easing: "ease-out" });
    };
    // 泡泡破了往外溅小水珠
    const splash = (x, y, n, spread) => {
      for (let k = 0; k < n; k += 1) {
        const ang = (k / n) * Math.PI * 2 + rand(-0.3, 0.3);
        const d = spread * rand(0.7, 1.2);
        const el = particle("vimo__drop", x, y, rand(2, 3.2));
        fly(el, [
          { opacity: 1, translate: "0 0", scale: 1 },
          { opacity: 0, translate: `${(Math.cos(ang) * d).toFixed(1)}px ${(Math.sin(ang) * d + 3).toFixed(1)}px`, scale: 0.4 },
        ], { duration: rand(260, 380), easing: "cubic-bezier(0.2, 0.8, 0.4, 1)" });
      }
    };
    // 吹一个泡泡：在圈上慢慢鼓起来，离开后晃晃悠悠往左上飘，飘到头自己破掉
    const blow = (big) => {
      const [x, y] = at("bubble", A.wand);
      const el = particle("vimo__bubble", x, y, big ? rand(13, 16) : rand(5, 10));
      const dx = -rand(20, 56);
      const dy = -rand(26, 58);
      const grow = big ? 0.3 : 0.12;
      const seed = rand(0, 6);
      const wob = rand(2, 5);
      const frames = [];
      for (let k = 0; k <= 12; k += 1) {
        const u = k / 12;
        const m = Math.max(0, (u - grow) / (1 - grow));
        frames.push({
          offset: u * 0.94,
          translate: `${(dx * m + wob * Math.sin(m * 6 + seed) * m).toFixed(1)}px ${(dy * (1 - (1 - m) ** 1.5)).toFixed(1)}px`,
          scale: (0.2 + 0.8 * Math.min(1, u / grow)).toFixed(3),
          opacity: 1,
        });
      }
      frames.push({ offset: 1, translate: frames[12].translate, scale: 1.4, opacity: 0 });
      fly(el, frames, { duration: rand(2600, 3800) * (big ? 1.35 : 1) });
    };
    // 吓一跳：头顶蹦出一个「!」，旁边炸开三道短线
    const bang = () => {
      const [x, y] = at("startle", A.bang);
      const el = particle("vimo__bang", x - 4, y - 20, 0);
      el.textContent = "!";
      fly(el, [
        { opacity: 0, scale: 0.2, translate: "0 6px", easing: "ease-out" },
        { offset: 0.12, opacity: 1, scale: 1.35, translate: "0 -4px" },
        { offset: 0.24, scale: 1, translate: "0 -2px" },
        { offset: 0.78, opacity: 1, scale: 1, translate: "0 -3px", easing: "ease-in" },
        { opacity: 0, scale: 0.9, translate: "0 -7px" },
      ], { duration: 1300 });
      [-150, -115, -80].forEach((deg, k) => {
        const a = (deg * Math.PI) / 180;
        const dash = particle("vimo__dash", x + 10 + Math.cos(a) * 12 - 1, y + Math.sin(a) * 12 - 3.5, 0);
        dash.style.rotate = `${deg + 90}deg`;
        fly(dash, [
          { opacity: 0, translate: "0 0", scale: "1 0.2" },
          { offset: 0.3, opacity: 1, scale: "1 1" },
          { opacity: 0, translate: `${(Math.cos(a) * 6).toFixed(1)}px ${(Math.sin(a) * 6).toFixed(1)}px`, scale: "1 0.4" },
        ], { duration: 520, delay: 60 + k * 30, easing: "ease-out" });
      });
    };
    // 刚醒还懵着：头顶慢慢冒出一个「?」，左右歪两下再淡掉
    const ask = () => {
      const [x, y] = at("daze", A.ask);
      const el = particle("vimo__ask", x - 4, y - 16, 0);
      el.textContent = "?";
      fly(el, [
        { opacity: 0, scale: 0.3, translate: "0 6px", rotate: "-12deg", easing: "cubic-bezier(0.3, 1.5, 0.6, 1)" },
        { offset: 0.16, opacity: 1, scale: 1, translate: "0 0", rotate: "8deg", easing: "ease-in-out" },
        { offset: 0.45, rotate: "-6deg", translate: "0 -2px", easing: "ease-in-out" },
        { offset: 0.8, opacity: 1, scale: 1, rotate: "4deg", translate: "0 -3px", easing: "ease-in" },
        { opacity: 0, scale: 0.9, rotate: "0deg", translate: "0 -7px" },
      ], { duration: 2000 });
    };
    // 某个姿势在 .vimo__stand 里的框：[中心 x, 中心 y, 宽, 高]；空串是站姿
    const box = (act) => {
      measure();
      if (!act) return [W / 2, H / 2, W, H];
      const [w, h, hx] = A[act];
      const aw = (w / 480) * H;
      const ah = (h / 480) * H;
      return [A.hx * W - hx * aw + aw / 2, H - ah / 2, aw, ah];
    };
    // 某个姿势里的一块（[中心 x, 中心 y, 宽, 高]，切图比例）在 .vimo__stand 里的框
    const part = (act, [fx, fy, fw, fh]) => {
      const [cx, cy, w, h] = box(act);
      return [cx + (fx - 0.5) * w, cy + (fy - 0.5) * h, fw * w, fh * h];
    };
    // 噗：一团白烟从中间炸开把整个身子罩住，200–350ms 最浓（这时候换衣服 / 出现 / 消失）；
    // 散的时候每一朵远近不一地往外、往上飘，边飘边缩成小白团再没，不会半透明地糊成一圈灰；边上再蹦出几颗星星
    const poof = ([cx, cy, w, h], into = fx) => {
      const n = 14;
      const s = (w + h) / 2;
      for (let k = 0; k <= n; k += 1) {
        const ang = (k / n) * Math.PI * 2 + rand(-0.4, 0.4);
        const f = k < n ? rand(0.35, 1) : 0;
        const rx = Math.cos(ang) * w * 0.36 * f;
        const ry = Math.sin(ang) * h * 0.4 * f;
        const el = particle("vimo__puff", cx + rx, cy + ry, s * (k < n ? rand(0.32, 0.48) : 0.58), into);
        const drift = rand(1.1, 1.6);
        const up = rand(6, 18);
        const side = rand(-7, 7);
        const go = (q, dy, dx = 0) => `${(rx * q + dx).toFixed(1)}px ${(ry * q - dy).toFixed(1)}px`;
        fly(el, [
          { opacity: 1, scale: 0.25, translate: go(-0.85, 0), easing: "cubic-bezier(0.2, 0.9, 0.3, 1.15)" },
          { offset: 0.28, opacity: 1, scale: 1.08, translate: go(0.15, 0) },
          { offset: 0.46, opacity: 1, scale: 1, translate: go(0.3, 2), easing: "ease-out" },
          { offset: rand(0.7, 0.88), opacity: 0.9, scale: 0.4, translate: go(drift * 0.8, up * 0.7, side * 0.7), easing: "ease-in" },
          { opacity: 0, scale: 0.08, translate: go(drift, up, side) },
        ], { duration: rand(720, 950), delay: rand(0, 110) });
      }
      for (let k = 0; k < 6; k += 1) {
        const ang = (k / 6) * Math.PI * 2 + rand(-0.4, 0.4);
        const [ux, uy] = [Math.cos(ang), Math.sin(ang)];
        const d = rand(6, 12);
        const el = particle(`vimo__spark${k % 2 ? " is-tint" : ""}`, cx + ux * w * 0.44, cy + uy * h * 0.4, rand(4, 7), into);
        fly(el, [
          { opacity: 0, scale: 0, rotate: "0deg", translate: "0 0", easing: "ease-out" },
          { offset: 0.35, opacity: 1, scale: 1, rotate: "60deg", translate: `${(ux * d * 0.6).toFixed(1)}px ${(uy * d * 0.6).toFixed(1)}px`, easing: "ease-in" },
          { opacity: 0, scale: 0, rotate: "140deg", translate: `${(ux * d).toFixed(1)}px ${(uy * d).toFixed(1)}px` },
        ], { duration: rand(600, 800), delay: rand(180, 320) });
      }
    };
    // 道具旁边、欢呼的手边一闪一闪
    const sparkle = (n, [x, y]) => {
      for (let k = 0; k < n; k += 1) {
        const el = particle(`vimo__spark${k % 2 ? " is-tint" : ""}`, x + rand(-14, 14), y + rand(-14, 10), rand(4, 7));
        fly(el, [
          { opacity: 0, scale: 0, rotate: "45deg" },
          { offset: 0.4, opacity: 1, scale: 1, rotate: "90deg" },
          { opacity: 0, scale: 0, rotate: "180deg" },
        ], { duration: rand(600, 900), delay: k * rand(60, 120), easing: "ease-out" });
      }
    };
    // 喇叭口往外一圈圈扩的声波：一道弧，顺着喇叭口朝左上边扩边飘、边淡掉
    const horn = () => {
      const [x, y] = at("direct", A.horn);
      const el = particle("vimo__wave", x, y, 14);
      fly(el, [
        { opacity: 0, translate: "0 0", scale: 0.5 },
        { offset: 0.2, opacity: 1 },
        { opacity: 0, translate: "-18px -5px", scale: 1.9 },
      ], { duration: 720, easing: "ease-out" });
    };
    // 敲键盘：爪子底下蹦一颗小火星，紫的压在白爪子上、白的飘到黑外套前面，都看得见
    const tap = () => {
      const [x, y] = at("laptop", A.keys);
      const el = particle(`vimo__spark${Math.random() < 0.6 ? " is-tint" : ""}`, x + rand(-9, 9), y + rand(-2, 2), rand(3.5, 5.5));
      fly(el, [
        { opacity: 0, scale: 0.3, translate: "0 0" },
        { offset: 0.3, opacity: 1, scale: 1 },
        { opacity: 0, scale: 0.4, translate: `${rand(-6, 6).toFixed(1)}px ${(-rand(9, 15)).toFixed(1)}px` },
      ], { duration: rand(420, 560), easing: "ease-out" });
    };
    // 电脑盖上的星标：打字那一阵跟着亮，忽明忽暗
    const glow = (ms) => {
      const [x, y] = at("laptop", A.lid);
      const el = particle("vimo__glow", x, y, 16);
      const frames = [{ opacity: 0, scale: 0.6 }];
      for (let k = 1; k < 6; k += 1) frames.push({ offset: k / 6, opacity: k % 2 ? 0.95 : 0.55, scale: k % 2 ? 1.05 : 0.9 });
      frames.push({ opacity: 0, scale: 0.7 });
      fly(el, frames, { duration: ms, easing: "ease-in-out" });
    };

    const live = (run) => run === sceneRun;
    const wait = async (ms, run) => {
      await sleep(ms);
      return live(run);
    };
    const clearFx = () => {
      snot = null;
      snotEl.getAnimations().forEach((a) => a.cancel());
      snotEl.removeAttribute("style");
      fx.replaceChildren();
    };
    const endScene = () => {
      sceneRun += 1;
      scene = "";
      vimo.dataset.scene = "";
      stop("stand");
      clearFx();
      setAct("");
      breathTo("calm");
      vimo.classList.remove("is-scene", "is-vanish");
    };
    const ready = () => {
      reset();
      standBlink.style.opacity = "";
      standArm.style.opacity = "0";
      standDown.style.opacity = "1";
      breathTo("calm");
    };
    // 出场两种：换装是放着手从右边滑出来站好；其余是探头先缩回边后，站位上噗一团烟，烟最浓时已经摆好姿势，烟散开露出来
    const enter = (run) => {
      ready();
      vimo.classList.add("is-scene");
      return wait(rand(700, 900), run);
    };
    const appear = async (act, run) => {
      ready();
      setAct(act);
      vimo.classList.add("is-scene", "is-vanish");
      if (!(await wait(200, run))) return false;
      poof(box(act));
      if (!(await wait(220, run))) return false;
      vimo.classList.remove("is-vanish");
      return wait(rand(700, 900), run);
    };
    // 退场：烟罩住身子，最浓时人没了，烟散开只剩几颗星星；没说完的气泡跟着收掉
    const vanish = async (run) => {
      poof(box(curAct));
      clearTimeout(talkTimer);
      vimo.classList.remove("is-talking");
      if (!(await wait(220, run))) return false;
      vimo.classList.add("is-vanish");
      stop("stand");
      return wait(560, run);
    };
    const SCENES = {
      // 打盹：呼吸变深变慢、飘 z，鼻涕泡越吹越大 → 啪 → 一激灵，懵懵地睁眼、头顶冒「?」→ 慢慢眨一下 → 甩甩头 → 还懵着，嘟囔一句
      async doze(run) {
        talks = 0;
        if (!(await appear("doze", run))) return;
        breathTo("doze");
        const len = rand(7000, 9500);
        const [nx, ny] = at("doze", A.nose);
        snotEl.style.left = `${nx.toFixed(1)}px`;
        snotEl.style.top = `${ny.toFixed(1)}px`;
        snotEl.style.opacity = "1";
        snot = { at: performance.now() + 500, dur: len, swell: 0, s: 0 };
        const t0 = Date.now();
        let nodded = false;
        while (Date.now() - t0 < len) {
          zzz();
          if (!(await wait(rand(1100, 1600), run))) return;
          if (!nodded && Date.now() - t0 > len * 0.45) {
            nodded = true;
            play("stand", { kind: "nod", dur: 2200 });
          }
        }
        snot.swell = performance.now();
        if (!(await wait(760, run))) return;
        const s = snot.s;
        snot = null;
        snotEl.animate([{ opacity: 1 }, { opacity: 0, scale: `${(s * 1.35).toFixed(3)}` }], { duration: 110, fill: "forwards" });
        splash(nx - 3.92 * s, ny + 5.32 * s, 8, 12);
        play("stand", { kind: "flinch", dur: 420 });
        if (!(await wait(160, run))) return;
        breathTo("daze");
        setAct("daze");
        ask();
        play("stand", { kind: "tilt", dur: 1600, deg: 2 });
        if (!(await wait(rand(1100, 1400), run))) return;
        setAct("doze");
        if (!(await wait(rand(240, 320), run))) return;
        setAct("daze");
        if (!(await wait(rand(450, 650), run))) return;
        setAct("shake");
        await play("stand", { kind: "shake", dur: 760 });
        if (!live(run)) return;
        setAct("daze");
        const said = Math.random() < 0.6 ? talk(pick(DAZED), true) : 0;
        const hold = Math.max(rand(1200, 1600), said - 500);
        if (!(await wait(hold / 2, run))) return;
        setAct("doze");
        if (!(await wait(200, run))) return;
        setAct("daze");
        if (!(await wait(hold / 2 - 200, run))) return;
        await vanish(run);
      },
      // 吹泡泡：一口一到三个，偶尔憋一口大的
      async bubble(run) {
        if (!(await appear("bubble", run))) return;
        const t0 = Date.now();
        const len = rand(7000, 10000);
        while (Date.now() - t0 < len) {
          if (!(await wait(rand(500, 1200), run))) return;
          const big = Math.random() < 0.22;
          play("stand", { kind: "puff", dur: big ? 900 : 420 });
          const n = big ? 1 : 1 + Math.floor(Math.random() * 3);
          for (let k = 0; k < n; k += 1) {
            blow(big);
            if (!(await wait(rand(110, 220), run))) return;
          }
        }
        if (!(await wait(900, run))) return;
        await vanish(run);
      },
      // 看书：低头看，时不时抬头瞄一眼；鼠标靠近就抬头一直看着你（setNear 里切）
      async read(run) {
        if (!(await appear(near ? "read" : "readdown", run))) return;
        breathTo("read");
        const t0 = Date.now();
        const len = rand(9000, 13000);
        while (Date.now() - t0 < len) {
          if (!(await wait(rand(1600, 2800), run))) return;
          if (near) continue;
          const r = Math.random();
          if (r < 0.35) {
            setAct("read");
            if (!(await wait(rand(900, 1500), run))) return;
            if (!near) setAct("readdown");
          } else if (r < 0.65) {
            play("stand", { kind: "bob", dur: 800 });
          } else {
            play("stand", { kind: "tilt", dur: 1000, deg: (Math.random() < 0.5 ? -1 : 1) * rand(1.5, 2.5) });
          }
        }
        if (!(await wait(rand(400, 700), run))) return;
        await vanish(run);
      },
      // 换装：噗 → 新造型蹦一下、道具闪一闪 → 摆两个 pose → 噗地消失
      async outfit(run) {
        if (!(await enter(run))) return;
        poof(box(""));
        if (!(await wait(230, run))) return;
        setAct("outfit");
        play("stand", { kind: "jump", dur: 600, h: 8 });
        sparkle(6, at("outfit", A.prop));
        if (Math.random() < 0.6) talk(Math.random() < 0.6 ? c.outfit : pick(DRESSED), true);
        const t0 = Date.now();
        const len = rand(3800, 5200);
        while (Date.now() - t0 < len) {
          if (!(await wait(rand(1200, 1800), run))) return;
          play("stand", { kind: "tilt", dur: 1200, deg: (Math.random() < 0.5 ? -1 : 1) * rand(2.5, 4) });
          if (Math.random() < 0.5) sparkle(3, at("outfit", A.prop));
        }
        if (!(await wait(500, run))) return;
        await vanish(run);
      },
      // 导演指挥：坐在导演椅上看着你 → 举起喇叭喊一嗓子（身子一探，声波一圈圈往外扩）→ 放下歇一会儿，再喊一两回
      async direct(run) {
        if (!(await appear("directrest", run))) return;
        const t0 = Date.now();
        const len = rand(8000, 10500);
        let gap = rand(500, 800);
        while (Date.now() - t0 < len) {
          if (!(await wait(gap, run))) return;
          gap = rand(1600, 2400);
          setAct("direct");
          if (!(await wait(160, run))) return;
          play("stand", { kind: "shout", dur: 900 });
          talk(pick(SHOUTS, lastLine), true);
          for (let k = 0; k < 3; k += 1) {
            horn();
            if (!(await wait(rand(240, 320), run))) return;
          }
          if (!(await wait(rand(500, 800), run))) return;
          setAct("directrest");
          if (Math.random() < 0.5) play("stand", { kind: "tilt", dur: 1100, deg: rand(1.5, 2.5) });
        }
        if (!(await wait(600, run))) return;
        await vanish(run);
      },
      // 敲电脑：一阵一阵地打字（肩膀颠、键盘上蹦火星、盖子上的星标亮），停下来抬头看你一眼或者歪头想想；
      // 鼠标靠近就一直看着你（setNear 里切）；最后举起双手欢呼
      async laptop(run) {
        if (!(await appear(near ? "laptoplook" : "laptop", run))) return;
        const t0 = Date.now();
        const len = rand(8000, 11000);
        while (Date.now() - t0 < len) {
          if (near) {
            if (!(await wait(400, run))) return;
            continue;
          }
          const burst = rand(1400, 2400);
          play("stand", { kind: "type", dur: burst });
          glow(burst);
          const b0 = Date.now();
          while (Date.now() - b0 < burst && !near) {
            tap();
            if (!(await wait(rand(110, 200), run))) return;
          }
          if (near) {
            stop("stand");
            continue;
          }
          const r = Math.random();
          if (r < 0.4) {
            setAct("laptoplook");
            if (!(await wait(rand(900, 1400), run))) return;
            if (!near) setAct("laptop");
          } else if (r < 0.7) {
            play("stand", { kind: "tilt", dur: 1000, deg: (Math.random() < 0.5 ? -1 : 1) * rand(1.5, 2.5) });
            if (!(await wait(1000, run))) return;
          } else if (!(await wait(rand(400, 700), run))) return;
        }
        setAct("laptopdone");
        play("stand", { kind: "jump", dur: 600, h: 5 });
        sparkle(4, at("laptopdone", A.cheerL));
        sparkle(4, at("laptopdone", A.cheerR));
        const said = talk(pick(DONE), true);
        if (!(await wait(Math.max(1500, said - 300), run))) return;
        await vanish(run);
      },
    };
    const runScene = async (name) => {
      if (calm || !idle()) return;
      busy = true;
      actImgs.forEach((img) => {
        if (!img.dataset.src) return;
        img.src = img.dataset.src;
        img.removeAttribute("data-src");
      });
      await Promise.all(actImgs.map((img) => img.decode().catch(() => {})));
      if (staged() || document.hidden) {
        busy = false;
        return;
      }
      scene = name;
      vimo.dataset.scene = name;
      const run = ++sceneRun;
      await SCENES[name](run);
      if (live(run)) {
        // 人已经噗没了：站位直接收回边后，探头再从边后慢慢探回来
        vimo.classList.add("is-vanish");
        vimo.classList.remove("is-scene");
        await sleep(450);
        if (live(run)) endScene();
      }
      busy = false;
    };

    // 逐字打出来：每个字 38–70ms，标点后多停一下
    const type = async (el, text, run) => {
      el.textContent = "";
      if (calm) {
        el.textContent = text;
        return run === chatRun;
      }
      el.classList.add("is-typing");
      for (let k = 0; k < text.length; k += 1) {
        if (run !== chatRun) return false;
        el.textContent += text[k];
        await sleep(rand(38, 70) + (PUNCT.test(text[k]) ? rand(120, 200) : 0));
      }
      el.classList.remove("is-typing");
      return run === chatRun;
    };
    const converse = async (woke) => {
      const run = ++chatRun;
      const hello = woke ? pick(WOKE) : met ? pick(HELLO_AGAIN) : `Hi，我是 ${c.name}`;
      const r = Math.random();
      const ask = lastAsk = r < 0.3 ? ASK_BY_TIME() : pick(r < 0.65 ? c.asks : ASKS, lastAsk);
      const links = [pick(CHIPS.slice(0, 2)), ...shuffle(CHIPS.slice(2)).slice(0, 2)];
      met = true;
      more.classList.remove("is-on");
      chips.innerHTML = links.map(([label, href], k) => `<a class="vimo__chip" href="${href}" style="--chip-delay: ${0.1 + k * 0.07}s">${label}</a>`).join("");
      chat.setAttribute("aria-label", `${hello} ${ask}`);
      hiLine.textContent = hello;
      askLine.textContent = ask;
      chat.style.width = "";
      chat.style.width = `${chat.offsetWidth + 1}px`;
      hiLine.textContent = "";
      askLine.textContent = "";
      await sleep(calm ? 0 : 420);
      if (!(await type(hiLine, hello, run))) return;
      await sleep(calm ? 0 : rand(250, 380));
      if (!(await type(askLine, ask, run))) return;
      await sleep(calm ? 0 : 160);
      if (run === chatRun) more.classList.add("is-on");
    };
    // 站出来：放着手滑出来 → 边说边抬手招呼 → 放下手，之后只呼吸、眨眼；打盹时被叫醒先吓一跳蹦起来
    const greet = async (run, woke) => {
      standBlink.style.opacity = "";
      if (calm) {
        standArm.style.opacity = "1";
        standDown.style.opacity = "0";
        return;
      }
      standArm.style.opacity = "0";
      standDown.style.opacity = "1";
      if (woke) {
        // 狐狸是窝在懒人沙发上睡的：蹦起来的同时沙发噗地收掉
        if (A.bag) poof(part("doze", A.bag));
        setAct("startle");
        bang();
        play("stand", { kind: "jump", dur: 640, h: 12 });
        await sleep(660);
        if (run !== chatRun) return;
        setAct("");
        play("stand", { kind: "rise", dur: 480 });
        await sleep(420);
      } else {
        await sleep(380);
      }
      if (run !== chatRun) return;
      await play("stand", waveMotion("stand"));
    };
    const open = () => {
      clearTimeout(closeTimer);
      if (!entered || standing()) return;
      const woke = curAct === "doze";
      const was = vimo.classList.contains("is-vanish") ? "" : curAct;
      if (scene) endScene();
      reset();
      breathTo("open");
      vimo.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
      // 正在演的姿势噗地收掉，烟散开已经站好；打盹被叫醒的照常吓一跳
      if (was && !woke) poof(box(was));
      converse(woke);
      greet(chatRun, woke);
    };
    const close = () => {
      chatRun += 1;
      stop("stand");
      setAct("");
      fx.replaceChildren();
      vimo.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
      hiLine.classList.remove("is-typing");
      askLine.classList.remove("is-typing");
    };
    const closeSoon = () => {
      clearTimeout(closeTimer);
      closeTimer = setTimeout(close, 280);
    };
    vimo.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") open(); });
    vimo.addEventListener("pointerleave", (event) => { if (event.pointerType === "mouse") closeSoon(); });
    // 点一下弹出对话面板（首页-IP对话.js），气泡先收起
    btn.addEventListener("click", () => {
      close();
      document.dispatchEvent(new CustomEvent("vimo:chat", { detail: { id: c.id, name: c.name } }));
    });
    let refocus = false;
    btn.addEventListener("focus", () => { if (!refocus && btn.matches(":focus-visible")) open(); });
    vimo.addEventListener("focusout", (event) => { if (!vimo.contains(event.relatedTarget) && !vimo.matches(":hover")) closeSoon(); });
    vimo.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !standing()) return;
      close();
      refocus = true;
      btn.focus({ preventScroll: true });
      refocus = false;
    });

    // 进场：探头和站姿的切图都下载、解码完才露面，不会半截半截地画出来；
    // 探头的位置噗一团烟（一半藏在屏幕边后），烟最浓时探出头、笑着蹦一下，之后才开始眨眼、做小动作、能被鼠标叫出来
    const decoded = Promise.all([...vimo.querySelectorAll(".vimo__img, .vimo__part")].map((img) => img.decode().catch(() => {})));
    const peekBox = () => {
      const s = stageEl.getBoundingClientRect();
      const r = peekImg.getBoundingClientRect();
      return [r.left - s.left + r.width / 2, r.top - s.top + r.height / 2, r.width, r.height];
    };
    const popOut = async () => {
      poof(peekBox(), peekFx);
      await sleep(220);
      vimo.classList.add("is-in");
      face("joy");
      setTimeout(hop, 120);
      setTimeout(() => { if (!busy) face(""); }, 1000);
    };
    // 藏着的两只也悄悄出场（不噗烟），换到它们时不用再等
    const arrive = async () => {
      if (!calm && !vimo.hidden) await popOut();
      entered = true;
      vimo.classList.add("is-in");
      loopBlink();
      loopAct(1600);
    };
    // 换人：换下去的把正在演的、站出来的都收掉再藏；换上来的先不露，等它真露出来（面板收起）再噗地探头
    let pending = false;
    const reveal = () => {
      if (!pending || getComputedStyle(vimo).visibility !== "visible") return;
      pending = false;
      popOut();
    };
    const show = () => {
      vimo.hidden = false;
      if (!entered || calm) return;
      vimo.classList.remove("is-in");
      pending = true;
      setTimeout(reveal, 200);
    };
    const hide = () => {
      if (scene) endScene();
      close();
      reset();
      pending = false;
      vimo.hidden = true;
    };

    return {
      decoded,
      arrive,
      show,
      hide,
      reveal,
      setNear(v) {
        if (v === near) return;
        near = v;
        if (scene === "read" && curAct.startsWith("read")) setAct(v ? "read" : "readdown");
        if (scene === "laptop" && curAct.startsWith("laptop") && curAct !== "laptopdone") setAct(v ? "laptoplook" : "laptop");
        if (!entered || busy || standing()) return;
        lean("");
        if (v && Date.now() - nearAt > 8000) {
          nearAt = Date.now();
          face("joy");
          if (Math.random() < 0.35) talk(pick(NEAR, lastLine));
          setTimeout(() => { if (!busy) face(""); }, 900);
        }
      },
      el: vimo,
      id: c.id,
      scenes: c.scenes,
      talks: () => talks,
      canScene: () => idle() && !near && !vimo.matches(":hover") && vimo.getClientRects().length > 0,
      scene: runScene,
    };
  };

  const start = () => {
    const pets = CHARS.map(mount);
    onWho = () => pets.forEach((p) => (p.id === companion ? p.show() : p.hide()));
    // 面板收起（body 上的类一变）后等它的退场动画走完，换上来的那只再噗地探头
    new MutationObserver(() => setTimeout(() => pets.forEach((p) => p.reveal()), 200)).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    // 切图都好了（最多等 5s）、首屏忙完了（最多再等 0.8s；主线程卡着的话烟散了人才出来）再出场
    const settle = () => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 800 }) : setTimeout(r, 0)));
    Promise.all([sleep(400), Promise.race([Promise.all(pets.map((p) => p.decoded)), sleep(5000)])]).then(settle).then(() => pets.forEach((p) => p.arrive()));
    let frame = 0;
    document.addEventListener("pointermove", (event) => {
      if (frame || event.pointerType !== "mouse") return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        pets.forEach((p) => {
          if (p.el.hidden) return;
          const r = p.el.getBoundingClientRect();
          const dx = Math.max(r.left - event.clientX, 0, event.clientX - r.right);
          const dy = Math.max(r.top - event.clientY, 0, event.clientY - r.bottom);
          p.setNear(Math.hypot(dx, dy) < NEAR_PX && !p.el.matches(":hover"));
        });
      });
    }, { passive: true });
    if (calm) return;
    // 露着的那只的小剧场切图等页面加载完再拉，不占首屏；换上来的那只第一次演时自己拉
    const loadActs = () => setTimeout(() => {
      document.querySelectorAll(".vimo:not([hidden]) .vimo__act[data-src]").forEach((img) => {
        img.src = img.dataset.src;
        img.removeAttribute("data-src");
      });
    }, 1200);
    if (document.readyState === "complete") loadActs();
    else addEventListener("load", loadActs, { once: true });
    // 排期：演完隔 12–22s 再来；第一场是打盹，之后说过两句以上的先犯困，其余在会演的几段里随机、不连着重复
    // 预览某一段：?vimo=doze / bubble / read / outfit / direct / laptop，后面可跟 .fox / .robot / .sprite 指定谁演（不跟就找会演这段的），打开 2.5s 就开演
    const cast = (p) => p.id === PIN;
    const demo = !!PIN;
    let next = Date.now() + (demo ? 2500 : rand(11000, 15000));
    let last = "";
    let lastPet = null;
    let playing = false;
    setInterval(async () => {
      if (playing || document.hidden || Date.now() < next) return;
      const free = pets.filter((p) => p.canScene());
      if (!free.length) return;
      const byTalks = shuffle(free).sort((a, b) => b.talks() - a.talks());
      const others = free.length > 1 ? free.filter((p) => p !== lastPet) : free;
      let pet = others[Math.floor(Math.random() * others.length)];
      let name = pick(pet.scenes, last);
      if (demo && !last) {
        const asked = free.find(cast);
        if (!asked) return;
        pet = asked;
        name = want;
      } else if (!last || (byTalks[0].talks() >= 2 && last !== "doze")) {
        pet = byTalks[0];
        name = "doze";
      }
      playing = true;
      last = name;
      lastPet = pet;
      await pet.scene(name);
      playing = false;
      next = Date.now() + rand(12000, 22000);
    }, 1000);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
