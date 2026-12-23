import { FEED_FILTERS_BY_KIND, type CreateKind } from "./home-data";
import { ORDER_FILTERS } from "./order-plaza-data";

export type FeedPrimaryId =
  | "order-plaza"
  | "academy"
  | "contest"
  | "canvas"
  | "film"
  | "video";

export type FeedPrimary = {
  id: FeedPrimaryId;
  title: string;
  createKind: CreateKind;
  filters: readonly string[];
  filterByChip: boolean;
  /** When set, the tab navigates to this route instead of switching the feed. */
  route?: string;
};

/*
 * 剧本广场 / IP广场 were folded into 爆款AI剧: the film tab now also serves the
 * script items (see JumpTvFeed `feedItems`), so those two tabs are no longer listed.
 */
const FILM_SCRIPT_FILTERS = FEED_FILTERS_BY_KIND.script.slice(1);

export const ACADEMY_FILTERS = ["全部", "大师精选课", "大师公开课", "大师进阶课"] as const;
export const CONTEST_FILTERS = ["全部", "进行中", "即将开始", "已结束"] as const;

/** Order: 接单广场 → 跳跃学院 → 官方赛事 → 创作工坊 → 其余现有项. */
export const FEED_PRIMARIES: FeedPrimary[] = [
  {
    id: "order-plaza",
    title: "接单广场",
    createKind: "script",
    filters: ORDER_FILTERS,
    filterByChip: true,
  },
  {
    id: "academy",
    title: "跳跃学院",
    createKind: "canvas",
    filters: ACADEMY_FILTERS,
    filterByChip: true,
  },
  {
    id: "contest",
    title: "官方赛事",
    createKind: "canvas",
    filters: CONTEST_FILTERS,
    filterByChip: true,
  },
  {
    id: "canvas",
    title: "创作工坊",
    createKind: "canvas",
    filters: FEED_FILTERS_BY_KIND.canvas,
    filterByChip: true,
  },
  {
    id: "film",
    title: "爆款AI剧",
    createKind: "film",
    filters: [...FEED_FILTERS_BY_KIND.film, ...FILM_SCRIPT_FILTERS],
    filterByChip: true,
  },
  {
    id: "video",
    title: "热门 Skill",
    createKind: "video",
    filters: FEED_FILTERS_BY_KIND.video,
    filterByChip: true,
  },
];

export function initialPrimaryFromKind(kind: CreateKind): FeedPrimaryId {
  /* The feed only lists 跳跃精选 + 学院课程 now, so every create kind lands on 跳跃精选. */
  void kind;
  return "canvas";
}

/** Tabs that keep content inside the home feed board (no route hop). */
export function isFeedBoardPrimary(id: FeedPrimaryId): boolean {
  return (
    id === "film" ||
    id === "canvas" ||
    id === "video" ||
    id === "order-plaza" ||
    id === "academy" ||
    id === "contest"
  );
}

/** Only these sync the create-head tabs when selected. */
export function syncsCreateKind(id: FeedPrimaryId): boolean {
  return id === "order-plaza";
}

/** Top layer above the feed tabs: 跳跃TV (content boards) and 跳跃学院 (courses + contests). */
export type FeedGroupId = "tv" | "academy";
export const FEED_GROUPS: { id: FeedGroupId; ids: readonly FeedPrimaryId[] }[] = [
  { id: "tv", ids: ["canvas", "film", "video", "order-plaza"] },
  { id: "academy", ids: ["academy", "contest"] },
];

export function groupOfPrimary(id: FeedPrimaryId): FeedGroupId {
  return FEED_GROUPS.find((group) => group.ids.includes(id))?.id ?? "tv";
}
