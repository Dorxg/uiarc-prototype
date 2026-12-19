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

const cosmosPoster = (id: string) => `https://cdn.cosmos.so/${id}?format=jpeg&w=800`;

export const ORDER_ITEMS: OrderItem[] = [
  { id: "order-01", title: "绿帽侠", audience: "男频", genres: ["都市", "悬疑"], region: "国内", episodes: 60, status: "招募中", publisher: "官方合作", poster: cosmosPoster("07f7b7c6-1f60-41d3-9a5d-6da42ca5f290") },
  { id: "order-02", title: "我给死对头当女仆", audience: "女频", genres: ["都市", "甜宠"], region: "国内", episodes: 40, status: "招募中", publisher: "官方合作", poster: cosmosPoster("0bf9dbb4-35ef-4a47-8658-c100605b8151") },
  { id: "order-03", title: "掉进地狱的感恩节愿望", audience: "通用", genres: ["奇幻", "惊悚"], region: "北美", episodes: 12, status: "招募中", publisher: "官方合作", poster: cosmosPoster("137f2454-5127-450e-8d12-3c4bd600aace") },
  { id: "order-04", title: "穷新娘死前三天", audience: "女频", genres: ["悬疑", "复仇"], region: "国内", episodes: 36, status: "已约满", publisher: "官方合作", poster: cosmosPoster("1887c986-67f4-4db6-8db4-a36f708e08d0") },
  { id: "order-05", title: "宙斯归来", audience: "男频", genres: ["神话", "动作"], region: "北美", episodes: 40, status: "招募中", publisher: "官方合作", poster: cosmosPoster("1c95fc41-2556-4df1-b9da-75bcbe63adcf") },
  { id: "order-06", title: "狼人拒婚", audience: "女频", genres: ["古风", "甜宠"], region: "国内", episodes: 50, status: "招募中", publisher: "官方合作", poster: cosmosPoster("1cb6871a-e0ee-4f97-babb-bfc46df852f5") },
  { id: "order-07", title: "黑道继承人的甜心妈咪", audience: "女频", genres: ["都市", "甜宠"], region: "东南亚", episodes: 30, status: "招募中", publisher: "官方合作", poster: cosmosPoster("1f278d9b-d066-455e-bff3-80acb3678a87") },
  { id: "order-08", title: "女儿婚礼上，教父爸爸杀疯了", audience: "男频", genres: ["黑帮", "悬疑"], region: "北美", episodes: 24, status: "已约满", publisher: "官方合作", poster: cosmosPoster("20ce908f-6ac5-42ab-9a16-5ee2a4ad48f2") },
  { id: "order-09", title: "【急-外】大佬甘愿被我引诱", audience: "女频", genres: ["都市", "甜宠"], region: "国内", episodes: 20, status: "招募中", publisher: "官方合作", poster: cosmosPoster("25ab071e-3804-473b-9b26-7031852a5874") },
  { id: "order-10", title: "隐匿于阴影的继承人", audience: "男频", genres: ["悬疑", "商战"], region: "国内", episodes: 45, status: "招募中", publisher: "官方合作", poster: cosmosPoster("267ea2cc-b3a2-403c-9148-b49806fc3bd2") },
  { id: "order-11", title: "他失去的那颗星", audience: "通用", genres: ["科幻", "治愈"], region: "东南亚", episodes: 18, status: "招募中", publisher: "官方合作", poster: cosmosPoster("28dccaf1-5a6c-43bf-b6e1-d2a5e2e4843d") },
  { id: "order-12", title: "死无对证 Dead Woman Tells No Tales", audience: "通用", genres: ["悬疑", "剧情"], region: "北美", episodes: 16, status: "已约满", publisher: "官方合作", poster: cosmosPoster("2a05a2d5-cf3c-4dff-bc50-25abf5656380") },
];
