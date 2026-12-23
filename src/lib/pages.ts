export type PageId =
  | "home"
  | "film"
  | "marketing"
  | "short"
  | "redraw"
  | "canvas"
  | "script"
  | "asset"
  | "space"
  | "team"
  | "academy"
  | "contest"
  | "overseas"
  | "orders";

export type RefactorStatus = "pending" | "yes" | "no";

export type PrimaryPage = {
  id: PageId;
  path: string;
  label: string;
  group: "" | "创作" | "我的" | "学习";
  job: string;
  primaryAction: string;
};

export const PRIMARY_PAGES: PrimaryPage[] = [
  {
    id: "home",
    path: "/",
    label: "首页",
    group: "",
    job: "进入创作入口，浏览推荐内容",
    primaryAction: "开始创作",
  },
  {
    id: "film",
    path: "/film",
    label: "影视",
    group: "创作",
    job: "从剧本一键出片，做短剧或解说剧",
    primaryAction: "新建短剧",
  },
  {
    id: "marketing",
    path: "/marketing",
    label: "营销工坊",
    group: "创作",
    job: "一键生成商品海报、电商主图与带货短片",
    primaryAction: "新建营销物料",
  },
  {
    id: "short",
    path: "/short",
    label: "短视频",
    group: "创作",
    job: "一句话生成短视频，或把已有视频转画风",
    primaryAction: "做短视频",
  },
  {
    id: "redraw",
    path: "/redraw",
    label: "转绘",
    group: "创作",
    job: "把已有视频转成新画风",
    primaryAction: "上传视频",
  },
  {
    id: "canvas",
    path: "/canvas",
    label: "画布",
    group: "创作",
    job: "在无限画布里串联图片和视频",
    primaryAction: "新建画布",
  },
  {
    id: "script",
    path: "/script",
    label: "剧本",
    group: "创作",
    job: "用灵感写剧本，或挑现成剧本开拍",
    primaryAction: "写剧本",
  },
  {
    id: "asset",
    path: "/asset",
    label: "资产",
    group: "我的",
    job: "浏览和管理官方与个人资产",
    primaryAction: "浏览资产",
  },
  {
    id: "space",
    path: "/space",
    label: "空间",
    // Sit with 创作 entries (directly under 剧本创作 in the sidebar).
    group: "创作",
    job: "管理个人创作空间与项目",
    primaryAction: "打开空间",
  },
  {
    id: "team",
    path: "/team",
    label: "团队",
    // Keep under 项目资源 in the same 创作 block (no divider between them).
    group: "创作",
    job: "管理积分、席位、项目与成员协作",
    primaryAction: "邀请成员",
  },
  {
    id: "academy",
    path: "/academy",
    label: "学院",
    group: "学习",
    job: "看视频课、图文和直播，边学边练",
    primaryAction: "进入学院",
  },
  {
    id: "contest",
    path: "/contest",
    label: "赛事",
    group: "学习",
    job: "参与创作赛事，展示作品赢流量扶持",
    primaryAction: "查看赛事",
  },
  {
    id: "orders",
    path: "/orders",
    label: "接单广场",
    group: "学习",
    job: "浏览公开招募的短剧项目，个人和团队都能接单",
    primaryAction: "去接单",
  },
  {
    id: "overseas",
    path: "/overseas",
    label: "短剧出海",
    group: "学习",
    job: "一键跨境出海，把短剧推向海外平台",
    primaryAction: "开始出海",
  },
];

export const STATUS_LABEL: Record<RefactorStatus, string> = {
  pending: "待确认",
  yes: "要重构",
  no: "先不动",
};

const STORAGE_KEY = "uiarc-refactor-status";

export function readStatuses(): Record<PageId, RefactorStatus> {
  const base = Object.fromEntries(
    PRIMARY_PAGES.map((page) => [page.id, "pending" as RefactorStatus]),
  ) as Record<PageId, RefactorStatus>;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    return { ...base, ...JSON.parse(raw) };
  } catch {
    return base;
  }
}

export function writeStatuses(next: Record<PageId, RefactorStatus>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}
