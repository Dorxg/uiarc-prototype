/** Chinese source keys → display copy for home / promo / site footer. */
export type HomeMessages = {
  createKindsAria: string;
  canvasCta: { title: string; sub: string };
  newsAria: string;
  newsTag: string;
  toolsAria: string;
  activitiesTitle: string;
  feedSectionsAria: string;
  feedFiltersAria: string;
  verified: string;
  featured: string;
  remake: string;
  shootSame: string;
  like: string;
  unlike: string;
  detailClose: string;
  detailBack: string;
  detailShare: string;
  detailLikes: string;
  detailSource: string;
  detailRemakeHint: string;
  storiesAria: string;
  storiesToggle: string;
  storiesToggleShow: string;
  storiesToggleHide: string;
  swipeHint: string;
  badge: Record<"sprout" | "verified" | "chief" | "mentor", string>;
  kind: Record<"script" | "film" | "canvas" | "video" | "marketing", { label: string; headline: string; title: string; highlight?: string }>;
  /** Film tab dual CTAs: drama + commentary. */
  filmCta: {
    dramaTitle: string;
    dramaSub: string;
    commentaryTitle: string;
    commentarySub: string;
  };
  tool: Record<string, string>;
  modelKind: Record<string, string>;
  activity: Record<string, { title: string; tag: string; badge?: string; sub?: string }>;
  feedPrimary: Record<string, string>;
  filter: Record<string, string>;
  chip: Record<string, string>;
  promo: {
    region: string;
    copy: string;
    aria: string;
    cta: string;
    close: string;
  };
  site: {
    footerAria: string;
    navAria: string;
    legalAria: string;
    tagline: string;
    product: string;
    community: string;
    legal: string;
    workbench: string;
    help: string;
    terms: string;
    privacy: string;
    userAgreement: string;
    cookieSettings: string;
  };
  shellFooter: {
    product: string;
    help: string;
    company: string;
    createEntry: string;
    assets: string;
    team: string;
    handbook: string;
    academy: string;
    feedback: string;
    about: string;
    business: string;
    privacy: string;
    contact: string;
    site: string;
    community: string;
    mail: string;
    copy: string;
    companyLegal: string;
    uen: string;
    address: string;
    supportEmail: string;
    accent: string;
    mark: string;
  };
};

export const HOME_ZH: HomeMessages = {
  createKindsAria: "创作类型",
  canvasCta: { title: "新建画布", sub: "图片、视频、音频，一张画布串起来" },
  newsAria: "新上线模型",
  newsTag: "新上线",
  toolsAria: "当前类型下的更多功能",
  activitiesTitle: "近期活动",
  feedSectionsAria: "内容广场分区",
  feedFiltersAria: "二级分类",
  verified: "已认证",
  featured: "精选作品",
  remake: "做同款",
  shootSame: "拍同款",
  like: "点赞",
  unlike: "取消点赞",
  detailClose: "关闭",
  detailBack: "返回",
  detailShare: "分享",
  detailLikes: "点赞",
  detailSource: "原帖",
  detailRemakeHint: "打开创作工具，按这个作品做同款",
  storiesAria: "创作者",
  storiesToggle: "创作者",
  storiesToggleShow: "显示创作者",
  storiesToggleHide: "隐藏创作者",
  swipeHint: "上下滑动切换作品",
  badge: {
    sprout: "新芽创作者",
    verified: "认证创作者",
    chief: "首席创作者",
    mentor: "领航导师",
  },
  kind: {
    script: {
      label: "剧本",
      headline: "一句灵感，AI 写出完整剧本",
      title: "AI 写剧本",
    },
    film: {
      label: "短剧",
      headline: "上传剧本，AI 拆好角色、场景和分镜，每一步都能改",
      highlight: "每一步都能改",
      title: "一键出片",
    },
    canvas: {
      label: "画布",
      headline: "无限画布，和团队一起创作",
      highlight: "和团队一起创作",
      title: "新建画布创作",
    },
    marketing: {
      label: "营销",
      headline: "上传商品素材，让卖点变成海报、主图或带货短片",
      highlight: "卖点",
      title: "营销智能工坊",
    },
    video: {
      label: "创作",
      headline: "一句话，生成一条短视频",
      highlight: "短视频",
      title: "一句话做短视频",
    },
  },
  filmCta: {
    dramaTitle: "短剧/影视剧",
    dramaSub: "让故事变成好剧",
    commentaryTitle: "解说剧",
    commentarySub: "小说一键变解说剧",
  },
  tool: {
    "剧本分析": "剧本分析",
    "视频转剧本": "视频转剧本",
    "小说改剧本": "小说改剧本",
    "灵感对话": "灵感对话",
    "解说剧一键流": "解说剧一键流",
    "短剧一键流": "短剧一键流",
    "导演级分镜": "导演级分镜",
    "成本硬控": "成本硬控",
    "3D 导演台": "3D 导演台",
    "音频生成": "音频生成",
    "全能参考": "全能参考",
    "720°全景图": "720°全景图",
    "热门 Skill": "热门 Skill",
    "图片生成": "图片生成",
    "视频生成": "视频生成",
    "爆款复刻": "爆款复刻",
  },
  modelKind: {
    "视频生成": "视频生成",
    "视频生成 · 带音效": "视频生成 · 带音效",
    "图片编辑": "图片编辑",
  },
  activity: {
    modelSeedance: { title: "Seedance 2.0 上线", tag: "新模型", badge: "新品", sub: "画质更稳，口型与运镜一起升级" },
    modelKling: { title: "Kling 2.5 Turbo", tag: "新模型", badge: "新品", sub: "更快出片，适合短视频节奏" },
    featureStoryboard: { title: "分镜批量出图", tag: "新功能", badge: "新功能", sub: "一键铺开整场戏的镜头草图" },
    freeFirst: { title: "首次生成免费", tag: "新人专享", sub: "新账号第一次成片不扣积分" },
    modelHappyWan: { title: "HappyWan 专属模型", tag: "新模型", badge: "新品", sub: "赛事联动模型，入围即送积分" },
    featureHandover: { title: "文件可移交成员", tag: "新功能", badge: "新功能", sub: "项目文件一键转给团队同事" },
    creatorSupport: { title: "创作者扶持计划", tag: "招募中", badge: "热招", sub: "流量与积分双扶持，长期开放" },
    double11: { title: "双 11 季度会员 7.3 折", tag: "限时", badge: "特惠", sub: "季度会员限时折扣，随时可开" },
    contest: { title: "官方赛事", tag: "进行中", sub: "入驻即赛，跑通创作闭环" },
    trialVip: { title: "16.8 元体验 7 天会员", tag: "限时", sub: "低门槛试会员权益与并发" },
  },
  feedPrimary: {
    film: "爆款AI剧",
    canvas: "跳跃精选",
    video: "热门 Skill",
    academy: "学院课程",
    contest: "官方赛事",
    "script-plaza": "剧本广场",
    "ip-plaza": "IP广场",
    "order-plaza": "接单广场",
  },
  filter: {
    全部: "全部",
    热门剧本: "热门剧本",
    短剧剧本: "短剧剧本",
    解说脚本: "解说脚本",
    小说改编: "小说改编",
    灵感对话: "灵感对话",
    "爆款 AI 剧": "爆款 AI 剧",
    专业影视: "专业影视",
    解说剧: "解说剧",
    短剧成片: "短剧成片",
    分镜精选: "分镜精选",
    精选画布: "精选画布",
    Skill: "Skill",
    全景场景: "全景场景",
    图生视频: "图生视频",
    野生创作者: "野生创作者",
    短视频: "短视频",
    爆款复刻: "爆款复刻",
    声漫剧场: "声漫剧场",
    "热门 Skill": "热门 Skill",
    图片成片: "图片成片",
    热门IP: "热门IP",
    可改编: "可改编",
    新入库: "新入库",
    热门改编: "热门改编",
    大师精选课: "大师精选课",
    大师公开课: "大师公开课",
    大师进阶课: "大师进阶课",
    进行中: "进行中",
    即将开始: "即将开始",
    已结束: "已结束",
  },
  chip: {
    热门剧本: "热门剧本",
    短剧剧本: "短剧剧本",
    解说脚本: "解说脚本",
    小说改编: "小说改编",
    灵感对话: "灵感对话",
    "爆款 AI 剧": "爆款 AI 剧",
    专业影视: "专业影视",
    解说剧: "解说剧",
    短剧成片: "短剧成片",
    分镜精选: "分镜精选",
    精选画布: "精选画布",
    Skill: "Skill",
    全景场景: "全景场景",
    图生视频: "图生视频",
    野生创作者: "野生创作者",
    短视频: "短视频",
    爆款复刻: "爆款复刻",
    声漫剧场: "声漫剧场",
    "热门 Skill": "热门 Skill",
    图片成片: "图片成片",
  },
  promo: {
    region: "会员限时优惠",
    copy: "会员限时，年卡低至 7.3 折，再送积分",
    aria: "会员限时 {clock}，年卡低至 7.3 折，再送积分",
    cta: "限时抢购",
    close: "关闭",
  },
  site: {
    footerAria: "站点页脚",
    navAria: "页脚导航",
    legalAria: "协议",
    tagline: "一站完成 AI 短剧、漫剧与短视频——从灵感到成片，创作全程可控。",
    product: "产品",
    community: "社区",
    legal: "法律",
    workbench: "创作工作台",
    help: "帮助与支持",
    terms: "服务条款",
    privacy: "隐私政策",
    userAgreement: "用户协议",
    cookieSettings: "Cookie 政策",
  },
  shellFooter: {
    product: "产品",
    help: "帮助",
    company: "公司",
    createEntry: "创作入口",
    assets: "素材库",
    team: "团队协作",
    handbook: "使用手册",
    academy: "学院",
    feedback: "反馈",
    about: "关于我们",
    business: "商务合作",
    privacy: "隐私与条款",
    contact: "联系我们",
    site: "官网",
    community: "社群",
    mail: "邮件",
    copy: "© 2026 Prototype Innovation Pte. Ltd. 保留所有权利。",
    companyLegal: "Prototype Innovation Pte. Ltd.",
    uen: "UEN: 02644871E",
    address: "60 Paya Lebar Road #11-25, Paya Lebar Square Singapore 409051",
    supportEmail: "support@vistap.com",
    accent: "一句话生成你的分镜和短剧",
    mark: "跃",
  },
};

export const HOME_EN: HomeMessages = {
  createKindsAria: "Creation modes",
  canvasCta: { title: "New canvas", sub: "Images, video and audio on a single canvas" },
  newsAria: "New models",
  newsTag: "New",
  toolsAria: "More tools for this mode",
  activitiesTitle: "This week",
  feedSectionsAria: "Feed sections",
  feedFiltersAria: "Filters",
  verified: "Verified",
  featured: "Featured",
  remake: "Remake",
  shootSame: "Shoot same",
  like: "Like",
  unlike: "Unlike",
  detailClose: "Close",
  detailBack: "Back",
  detailShare: "Share",
  detailLikes: "Likes",
  detailSource: "Source",
  detailRemakeHint: "Open the create tool and remake this work",
  storiesAria: "Creators",
  storiesToggle: "Creators",
  storiesToggleShow: "Show creators",
  storiesToggleHide: "Hide creators",
  swipeHint: "Swipe up or down to browse",
  badge: {
    sprout: "New creator",
    verified: "Verified creator",
    chief: "Lead creator",
    mentor: "Mentor",
  },
  kind: {
    script: {
      label: "Script",
      headline: "One idea — AI writes the full script",
      title: "AI scriptwriting",
    },
    film: {
      label: "Drama",
      headline: "Upload a script — AI splits roles, scenes and shots, every step editable",
      highlight: "every step editable",
      title: "One-click drama",
    },
    canvas: {
      label: "Canvas",
      headline: "Infinite canvas — create together with your team",
      highlight: "together with your team",
      title: "New canvas",
    },
    marketing: {
      label: "Marketing",
      headline: "Upload product shots — turn selling points into posters, hero images or a promo clip",
      highlight: "selling points",
      title: "Marketing studio",
    },
    video: {
      label: "Create",
      headline: "One line — generate a short video",
      highlight: "short video",
      title: "One-line short",
    },
  },
  filmCta: {
    dramaTitle: "Short drama / Series",
    dramaSub: "Turn stories into great shows",
    commentaryTitle: "Recap drama",
    commentarySub: "Novel to recap drama in one click",
  },
  tool: {
    "剧本分析": "Script analysis",
    "视频转剧本": "Video to script",
    "小说改剧本": "Novel to script",
    "灵感对话": "Idea chat",
    "解说剧一键流": "Narration flow",
    "短剧一键流": "Drama flow",
    "导演级分镜": "Director boards",
    "成本硬控": "Cost control",
    "3D 导演台": "3D director desk",
    "音频生成": "Audio gen",
    "全能参考": "All-in reference",
    "720°全景图": "720° panorama",
    "热门 Skill": "Top Skills",
    "图片生成": "Image gen",
    "视频生成": "Video gen",
    "爆款复刻": "Hit remake",
  },
  modelKind: {
    "视频生成": "Video",
    "视频生成 · 带音效": "Video · with audio",
    "图片编辑": "Image edit",
  },
  activity: {
    modelSeedance: { title: "Seedance 2.0 live", tag: "New model", badge: "New", sub: "Steadier frames, better lip sync and camera moves" },
    modelKling: { title: "Kling 2.5 Turbo", tag: "New model", badge: "New", sub: "Faster renders for short-form pacing" },
    featureStoryboard: { title: "Batch storyboards", tag: "New feature", badge: "Feature", sub: "Sketch a whole scene’s shots in one pass" },
    freeFirst: { title: "First generation free", tag: "New creators", sub: "Your first finished piece costs no credits" },
    modelHappyWan: { title: "HappyWan exclusive", tag: "New model", badge: "New", sub: "Contest model with bonus credits for finalists" },
    featureHandover: { title: "Hand over files", tag: "New feature", badge: "Feature", sub: "Pass project files to teammates in one tap" },
    creatorSupport: { title: "Creator support program", tag: "Hiring", badge: "Hot", sub: "Reach and credit boosts, open year-round" },
    double11: { title: "Q membership 27% off", tag: "Limited", badge: "Deal", sub: "Limited-time quarterly membership discount" },
    contest: { title: "Official contest", tag: "Live", sub: "Join on day one and close the creative loop" },
    trialVip: { title: "$2.30 for 7-day VIP", tag: "Limited", sub: "Low-cost trial of member perks and concurrency" },
  },
  feedPrimary: {
    film: "Hit dramas",
    canvas: "Jump picks",
    video: "Top Skills",
    academy: "Courses",
    contest: "Official contests",
    "script-plaza": "Script plaza",
    "ip-plaza": "IP plaza",
    "order-plaza": "Order board",
  },
  filter: {
    全部: "All",
    热门剧本: "Hot scripts",
    短剧剧本: "Drama scripts",
    解说脚本: "Narration",
    小说改编: "Novel adapt",
    灵感对话: "Idea chat",
    "爆款 AI 剧": "Hit AI drama",
    专业影视: "Pro film",
    解说剧: "Narration shows",
    短剧成片: "Finished dramas",
    分镜精选: "Storyboards",
    精选画布: "Featured canvas",
    Skill: "Skill",
    全景场景: "Panoramas",
    图生视频: "Image to video",
    野生创作者: "Wild creators",
    短视频: "Shorts",
    爆款复刻: "Hit remake",
    声漫剧场: "Audio comics",
    "热门 Skill": "Top Skills",
    图片成片: "Image films",
    热门IP: "Hot IP",
    可改编: "Adaptable",
    新入库: "New",
    热门改编: "Hot adapts",
    大师精选课: "Featured",
    大师公开课: "Open classes",
    大师进阶课: "Advanced",
    进行中: "Live",
    即将开始: "Upcoming",
    已结束: "Ended",
  },
  chip: {
    热门剧本: "Hot scripts",
    短剧剧本: "Drama scripts",
    解说脚本: "Narration",
    小说改编: "Novel adapt",
    灵感对话: "Idea chat",
    "爆款 AI 剧": "Hit AI drama",
    专业影视: "Pro film",
    解说剧: "Narration",
    短剧成片: "Finished",
    分镜精选: "Boards",
    精选画布: "Featured",
    Skill: "Skill",
    全景场景: "Panorama",
    图生视频: "Img→video",
    野生创作者: "Wild creators",
    短视频: "Shorts",
    爆款复刻: "Remake",
    声漫剧场: "Audio comic",
    "热门 Skill": "Top Skill",
    图片成片: "Image film",
  },
  promo: {
    region: "Limited membership offer",
    copy: "Limited offer — annual plan from 27% off, plus credits",
    aria: "Limited offer {clock} — annual plan from 27% off, plus credits",
    cta: "Claim now",
    close: "Close",
  },
  site: {
    footerAria: "Site footer",
    navAria: "Footer",
    legalAria: "Legal",
    tagline: "AI short dramas, comics, and clips — from idea to cut, in one place.",
    product: "Product",
    community: "Community",
    legal: "Legal",
    workbench: "Workbench",
    help: "Help & support",
    terms: "Terms of Use",
    privacy: "Privacy policy",
    userAgreement: "User agreement",
    cookieSettings: "Cookie policy",
  },
  shellFooter: {
    product: "Product",
    help: "Help",
    company: "Company",
    createEntry: "Create",
    assets: "Asset library",
    team: "Team",
    handbook: "Guide",
    academy: "Academy",
    feedback: "Feedback",
    about: "About",
    business: "Business",
    privacy: "Privacy & terms",
    contact: "Contact",
    site: "Website",
    community: "Community",
    mail: "Email",
    copy: "© 2026 Prototype Innovation Pte. Ltd. All rights reserved.",
    companyLegal: "Prototype Innovation Pte. Ltd.",
    uen: "UEN: 02644871E",
    address: "60 Paya Lebar Road #11-25, Paya Lebar Square Singapore 409051",
    supportEmail: "support@vistap.com",
    accent: "Generate storyboards and short dramas in one line",
    mark: "V",
  },
};
