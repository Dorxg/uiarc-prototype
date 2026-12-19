import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ExpandingSearch, type ExpandingSearchItem } from "@/components/arc/expanding-search/expanding-search";
import { useLocale } from "@/i18n/LocaleProvider";
import { PRIMARY_PAGES } from "@/lib/pages";
import styles from "./FeatureSearch.module.css";

type FeatureItem = {
  id: string;
  title: string;
  blurb: string;
  href: string;
  category: string;
};

const CATEGORY_ORDER_ZH = ["创作", "我的", "发现", "账户"] as const;
const CATEGORY_ORDER_EN = ["Create", "Mine", "Discover", "Account"] as const;

function buildCatalog(lang: "zh" | "en"): FeatureItem[] {
  const pages = PRIMARY_PAGES.filter((page) => page.id !== "redraw" && page.id !== "short" && page.id !== "asset");
  const pageItems: FeatureItem[] = pages.map((page) => {
    const category =
      page.group === "创作" || page.id === "home"
        ? lang === "zh"
          ? "创作"
          : "Create"
        : page.group === "我的"
          ? lang === "zh"
            ? "我的"
            : "Mine"
          : lang === "zh"
            ? "发现"
            : "Discover";
    const titles: Record<string, { zh: string; en: string }> = {
      home: { zh: "创作", en: "Create" },
      film: { zh: "短剧工坊", en: "Film workshop" },
      canvas: { zh: "无限画布", en: "Canvas" },
      script: { zh: "剧本创作", en: "Scripts" },
      space: { zh: "项目资源", en: "Projects" },
      team: { zh: "团队协作", en: "Team" },
      academy: { zh: "学院", en: "Academy" },
      contest: { zh: "赛事", en: "Contests" },
      overseas: { zh: "生态", en: "Ecosystem" },
      orders: { zh: "接单广场", en: "Order plaza" },
    };
    const title = titles[page.id]?.[lang] ?? page.label;
    return {
      id: page.id,
      title,
      blurb: page.job,
      href: page.id === "script" ? "/#feed-order-plaza" : page.path,
      category,
    };
  });

  const extras: FeatureItem[] =
    lang === "zh"
      ? [
          { id: "points", title: "积分超市", blurb: "充值与套餐", href: "/points", category: "账户" },
          { id: "vip", title: "会员", blurb: "开通会员与权益", href: "/vip", category: "账户" },
          { id: "personal", title: "个人中心", blurb: "账号与偏好设置", href: "/personal-center", category: "账户" },
        ]
      : [
          { id: "points", title: "Points store", blurb: "Top up and plans", href: "/points", category: "Account" },
          { id: "vip", title: "Membership", blurb: "Plans and perks", href: "/vip", category: "Account" },
          { id: "personal", title: "Account", blurb: "Profile and preferences", href: "/personal-center", category: "Account" },
        ];

  return [...pageItems, ...extras];
}

/** Top-bar feature search, using the UIArc expanding search. */
export function FeatureSearch() {
  const { locale } = useLocale();
  const lang: "zh" | "en" = locale.startsWith("zh") ? "zh" : "en";
  const navigate = useNavigate();
  const catalog = useMemo(() => buildCatalog(lang), [lang]);
  const items = useMemo<ExpandingSearchItem[]>(
    () =>
      catalog.map((item) => ({
        id: item.id,
        title: item.title,
        meta: item.blurb,
        group: item.category,
        keywords: [item.blurb, item.category],
      })),
    [catalog],
  );
  const order = lang === "zh" ? CATEGORY_ORDER_ZH : CATEGORY_ORDER_EN;
  const suggestions = useMemo(
    () => order.flatMap((group) => items.filter((item) => item.group === group).slice(0, 1)),
    [items, order],
  );

  return (
    <div className={styles.root}>
      <ExpandingSearch
        label={lang === "zh" ? "搜索功能" : "Search features"}
        placeholder={lang === "zh" ? "搜索功能" : "Search features"}
        items={items}
        suggestions={suggestions}
        suggestionsLabel={lang === "zh" ? "常用" : "Frequent"}
        emptyHint={lang === "zh" ? "换个词试试" : "Try a shorter word"}
        anchor="start"
        expandedWidth={320}
        maxResults={8}
        onSelect={(item) => {
          const match = catalog.find((entry) => entry.id === item.id);
          if (match) navigate(match.href);
        }}
      />
    </div>
  );
}
