/** 接单广场: short-drama projects that are open for creators to take on. */
export const ORDER_FILTERS = ["全部", "女频", "男频", "通用"] as const;
export const ORDER_REGIONS = ["全部", "国内", "北美", "东南亚"] as const;
export const ORDER_STATUSES = ["全部", "招募中", "已约满"] as const;

export type OrderAudience = Exclude<(typeof ORDER_FILTERS)[number], "全部">;
export type OrderStatus = "招募中" | "已约满";

export type OrderItem = {
  id: string;
  title: string;
  audience: OrderAudience;
  genres: readonly string[];
  region: string;
  episodes: number;
  status: OrderStatus;
  publisher: string;
  /** Poster copied from the online order board (local webp under /public/order-plaza). */
  poster: string;
};

const poster = (index: number) => `/order-plaza/order-${String(index).padStart(2, "0")}.webp`;

export const ORDER_ITEMS: OrderItem[] = [
  { id: "order-01", title: "绿帽侠", audience: "男频", genres: ["都市", "悬疑"], region: "国内", episodes: 60, status: "招募中", publisher: "官方合作", poster: poster(1) },
  { id: "order-02", title: "我给死对头当女仆", audience: "女频", genres: ["都市", "甜宠"], region: "国内", episodes: 40, status: "招募中", publisher: "官方合作", poster: poster(2) },
  { id: "order-03", title: "掉进地狱的感恩节愿望", audience: "通用", genres: ["奇幻", "惊悚"], region: "北美", episodes: 12, status: "招募中", publisher: "官方合作", poster: poster(3) },
  { id: "order-04", title: "穷新娘死前三天", audience: "女频", genres: ["悬疑", "复仇"], region: "国内", episodes: 36, status: "已约满", publisher: "官方合作", poster: poster(4) },
  { id: "order-05", title: "宙斯归来", audience: "男频", genres: ["神话", "动作"], region: "北美", episodes: 40, status: "招募中", publisher: "官方合作", poster: poster(5) },
  { id: "order-06", title: "狼人拒婚", audience: "女频", genres: ["古风", "甜宠"], region: "国内", episodes: 50, status: "招募中", publisher: "官方合作", poster: poster(6) },
  { id: "order-07", title: "黑道继承人的甜心妈咪", audience: "女频", genres: ["都市", "甜宠"], region: "东南亚", episodes: 30, status: "招募中", publisher: "官方合作", poster: poster(7) },
  { id: "order-08", title: "女儿婚礼上，教父爸爸杀疯了", audience: "男频", genres: ["黑帮", "悬疑"], region: "北美", episodes: 24, status: "已约满", publisher: "官方合作", poster: poster(8) },
  { id: "order-09", title: "【急-外】大佬甘愿被我引诱", audience: "女频", genres: ["都市", "甜宠"], region: "国内", episodes: 20, status: "招募中", publisher: "官方合作", poster: poster(9) },
  { id: "order-10", title: "隐匿于阴影的继承人", audience: "男频", genres: ["悬疑", "商战"], region: "国内", episodes: 45, status: "招募中", publisher: "官方合作", poster: poster(10) },
  { id: "order-11", title: "他失去的那颗星", audience: "通用", genres: ["科幻", "治愈"], region: "东南亚", episodes: 18, status: "招募中", publisher: "官方合作", poster: poster(11) },
  { id: "order-12", title: "死无对证 Dead Woman Tells No Tales", audience: "通用", genres: ["悬疑", "剧情"], region: "北美", episodes: 16, status: "已约满", publisher: "官方合作", poster: poster(12) },
];
