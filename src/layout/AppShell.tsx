import { PERSONAL, SEED_TEAM_ID, setActiveIdentity, useTeamIdentity } from "@/pages/team/teamStore";
import { ChristmasAtmosphere, ChristmasToggle, useChristmasTheme } from "./ChristmasTheme";
import { ThemeSwitch } from "./ThemeSwitch";
import { GlassLayer, type GlassOptics } from "@/components/liquid-glass/glass-layer";
import { AccountCenterModal, type AccountCenterTab } from "./AccountCenterModal";
import "@/styles/christmas.css";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import * as Popover from "@radix-ui/react-popover";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  SidebarNav,
  type SidebarNavItem,
  type SidebarNavSection,
} from "@/ApexUI-Kit/SidebarNav/SidebarNav";
import DotWaveBackground from "@/ApexUI-Kit/DotWaveBackground/DotWaveBackground";
import EdgeBlur from "@/ApexUI-Kit/EdgeBlur/EdgeBlur";
import { BorderBeam } from "border-beam";
import { PageSkeleton } from "@/components/arc/skeleton/skeleton";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { NotificationCenter, type NotificationItem } from "@/components/arc/notification-center/notification-center";
import { runThemeTransition } from "@/ApexUI-Kit/ThemeToggle/runThemeTransition";
import { DockHelpMenu } from "./DockHelpMenu";
import { useWorkspace } from "@/pages/space/useWorkspace";
import { allProjectFiles, useExtraFiles } from "@/pages/space/spaceFileStore";
import { FILE_KIND_ICON } from "@/pages/space/spaceData";
import { UserMenu, type ThemePreference, type UserMenuTenant } from "@/components/arc/user-menu/user-menu";
import { useLocale } from "@/i18n/LocaleProvider";
import type { MessageTree } from "@/i18n/messages";
import { PRIMARY_PAGES, type PageId } from "@/lib/pages";
import { PageIcon } from "./icons";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { BusinessPopover } from "./BusinessPopover";
import { McpCliPopover } from "./McpCliPopover";
import { ScrollArea } from "@/components/arc/scroll-area/scroll-area";
import { ModelNews } from "./ModelNews";
import { WALLET_BALANCE, WalletPoints } from "./WalletPoints";
import { LoginDialog } from "./LoginDialog";
import { ContactDialog } from "./ContactDialog";
import { CONTEST_ARTICLES } from "@/pages/contest/contestArticles";
import { AccountOverlays, isAccountPanelOverlay, type AccountOverlay } from "./account/AccountOverlays";
import { PromoStrip, PROMO_STRIP_HEIGHT } from "./PromoStrip";
import { SiteFooter } from "./SiteFooter";
import { PoliceBadge, legalGroups } from "./siteLegal";
import { TrialOfferDialog } from "./TrialOfferDialog";
import { Button } from "@/components/arc/button/button";
import styles from "./AppShell.module.css";

const GROUP_KEYS = ["", "create", "mine", "learn"] as const;
const WALLET_POINTS = WALLET_BALANCE;
const MEMBER_EXPIRES = "2026-12-27";
const MEMBER_POINTS_TOTAL = 19000;
const MEMBER_POINTS_USED = 0;
const CREATOR_BADGE_SRC =
  "https://new-drama-test-cq-1307901228.cos.ap-chongqing.myqcloud.com/manual/upload/2099328919464132610/creator_badge/01a2119c5aeb7efca1e3611274e1dea8.png";
const SIDEBAR_COLLAPSED_KEY = "uiarc-sidebar-collapsed";
/** Phone / Duo outer & split / Duo inner portrait — sidebar drawer +「更多」top bar.
 *  Matches AppShell.module.css. Do not raise this for tablets; Duo inner landscape is separate. */
const NARROW_NAV_QUERY = "(max-width: 860px)";
/**
 * iPhone Duo inner display, landscape (device open) — Safari 27.1 / WebKit table: 951×585–620.
 * Touch-only so desktop and iPad widths are unchanged. See:
 * https://developer.apple.com/cn/iphone-duo/prepare/
 * https://webkit.org/blog/18486/webkit-features-for-safari-27-1/
 */
const DUO_INNER_LANDSCAPE_QUERY =
  "(hover: none) and (pointer: coarse) and (min-width: 940px) and (max-width: 970px) and (max-height: 720px)";

function subscribeMedia(query: string, listener: () => void) {
  const mql = window.matchMedia(query);
  mql.addEventListener("change", listener);
  return () => mql.removeEventListener("change", listener);
}

/** Phone portrait/landscape ≤860 — off-canvas drawer. */
function usePhoneNav(): boolean {
  return useSyncExternalStore(
    (listener) => subscribeMedia(NARROW_NAV_QUERY, listener),
    () => window.matchMedia(NARROW_NAV_QUERY).matches,
    () => false,
  );
}

/** iPhone Duo inner landscape — always-visible right icon rail (not a drawer). */
function useDuoLandscape(): boolean {
  return useSyncExternalStore(
    (listener) => subscribeMedia(DUO_INNER_LANDSCAPE_QUERY, listener),
    () => window.matchMedia(DUO_INNER_LANDSCAPE_QUERY).matches,
    () => false,
  );
}
const AUTH_SIGNED_IN_KEY = "uiarc-signed-in";

function readSignedIn(): boolean {
  try {
    return localStorage.getItem(AUTH_SIGNED_IN_KEY) === "1";
  } catch {
    return false;
  }
}

function writeSignedIn(next: boolean) {
  try {
    localStorage.setItem(AUTH_SIGNED_IN_KEY, next ? "1" : "0");
  } catch {
    /* ignore */
  }
}

const PAGE_LABEL_KEY: Record<PageId, keyof MessageTree["nav"]> = {
  home: "home",
  film: "film",
  marketing: "marketing",
  short: "short",
  redraw: "redraw",
  canvas: "canvas",
  script: "script",
  asset: "asset",
  space: "space",
  team: "team",
  academy: "academy",
  contest: "contest",
  overseas: "overseas",
  orders: "orders",
};

const sidebarCollapsedListeners = new Set<() => void>();

function readSidebarCollapsed(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1";
  } catch {
    return false;
  }
}

function writeSidebarCollapsed(next: boolean) {
  try {
    localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? "1" : "0");
  } catch {
    /* ignore */
  }
  sidebarCollapsedListeners.forEach((listener) => listener());
}

function subscribeSidebarCollapsed(listener: () => void) {
  sidebarCollapsedListeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === SIDEBAR_COLLAPSED_KEY || event.key === null) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    sidebarCollapsedListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function useSidebarCollapsed() {
  const collapsed = useSyncExternalStore(
    subscribeSidebarCollapsed,
    readSidebarCollapsed,
    () => false,
  );

  const setCollapsed = useCallback((next: boolean | ((prev: boolean) => boolean)) => {
    const value = typeof next === "function" ? next(readSidebarCollapsed()) : next;
    writeSidebarCollapsed(value);
  }, []);

  return [collapsed, setCollapsed] as const;
}

function buildNotifications(t: MessageTree): NotificationItem[] {
  return [
    {
      id: "n1",
      title: t.notify.n1Title,
      description: t.notify.n1Desc,
      time: t.notify.n1Time,
      tone: "warning",
    },
    {
      id: "n2",
      title: t.notify.n2Title,
      description: t.notify.n2Desc,
      time: t.notify.n2Time,
      tone: "info",
    },
    {
      id: "n3",
      title: t.notify.n3Title,
      description: t.notify.n3Desc,
      time: t.notify.n3Time,
      tone: "success",
      read: true,
    },
  ];
}

function applyTheme(theme: ThemePreference) {
  const dark =
    theme === "dark" ||
    (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

function readDocumentTheme(): "dark" | "light" {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function buildSections(activeId: string, t: MessageTree, showScript: boolean): SidebarNavSection[] {
  const groupTitle: Record<(typeof GROUP_KEYS)[number], string | undefined> = {
    "": undefined,
    // 首页 is merged into this group: its row (创作) acts as the group header.
    create: undefined,
    // 我的 has no title (plain list under 创作).
    mine: undefined,
    // 发现 shows a text section label above 学院 / 赛事 / 生态.
    learn: t.group.learn,
  };
  const groupSource = {
    "": "",
    create: "创作",
    mine: "我的",
    learn: "学习",
  } as const;

  // Promo tags on the 发现 group rows (only these pages carry one).
  const navTag: Record<string, string | undefined> = t.navTag;

  const sections: SidebarNavSection[] = [];
  for (const key of GROUP_KEYS) {
    const rows = PRIMARY_PAGES.filter((page) => {
      const mergedHome = key === "create" && page.id === "home";
      if (page.group !== groupSource[key] && !mergedHome) return false;
      if (key === "") return false;
      // Overseas (non-zh) product has no Script / 剧本 entry.
      if (!showScript && page.id === "script") return false;
      // 转绘 is hidden from the sidebar for now; the /redraw route stays reachable.
      if (page.id === "redraw") return false;
      // 视频生成 (/short) is no longer a sidebar entry (the 创作 tab on the home page covers it), and the
      // 素材库 merged into 项目资源, so neither row is listed; both routes stay reachable.
      if (page.id === "short" || page.id === "asset") return false;
      // 团队协作与项目资源并列常显（线上仅团队身份可见；原型始终放出便于走查）。
      return true;
    });
    if (!rows.length) continue;
    const toItem = (page: (typeof rows)[number]): SidebarNavItem => ({
      id: page.id,
      label: t.nav[PAGE_LABEL_KEY[page.id]],
      badge: navTag[page.id],
      badgeTone: page.id === "contest" ? "live" : navTag[page.id] ? "info" : undefined,
      badgePulse: page.id === "contest",
      href: page.path,
      end: page.path === "/",
      icon: <PageIcon id={page.id} active={activeId === page.id} />,
    });
    // Keep 创作 alone, then tools, then a divider before 项目资源 / 团队协作.
    if (key === "create") {
      const home = rows.find((page) => page.id === "home");
      const rest = rows.filter((page) => page.id !== "home");
      const tools = rest.filter((page) => page.id !== "space" && page.id !== "team");
      const resources = rest.filter((page) => page.id === "space" || page.id === "team");
      if (home) sections.push({ title: undefined, items: [toItem(home)] });
      if (tools.length) sections.push({ title: undefined, divider: true, items: tools.map(toItem) });
      if (resources.length) sections.push({ title: undefined, divider: true, items: resources.map(toItem) });
      continue;
    }
    sections.push({
      title: groupTitle[key],
      divider: key === "mine" && sections.length > 0 ? true : undefined,
      items: rows.map(toItem),
    });
  }
  // 接单广场 is the content of 剧本创作: one row, no separate 接单广场 entry (it opens the order plaza).
  if (showScript) {
    for (const section of sections) {
      const at = section.items.findIndex((item) => item.id === "orders");
      if (at >= 0) section.items.splice(at, 1);
    }
    for (const section of sections) {
      const script = section.items.find((item) => item.id === "script");
      // Land on the home feed hash directly (avoid /orders → redirect bounce).
      if (script) script.href = "/#feed-order-plaza";
    }
  }
  return sections.filter((section) => section.items.length > 0);
}

/** Exact match first, then the page that owns the sub-path (e.g. /team/projects/x belongs to /team). */
function pageForPath(pathname: string) {
  const exact = PRIMARY_PAGES.find((entry) => entry.path === pathname);
  if (exact) return exact;
  return PRIMARY_PAGES.filter((entry) => entry.path !== "/" && pathname.startsWith(`${entry.path}/`)).sort(
    (a, b) => b.path.length - a.path.length,
  )[0];
}

function resolveActiveId(pathname: string, hash = "", showScript = true): string {
  if (pathname === "/" && hash === "#feed-order-plaza") return showScript ? "script" : "orders";
  return pageForPath(pathname)?.id ?? "home";
}

/** Demo tenants for the 切换租户 list. Each one has its own UUID. */
const TENANT_SPACES: UserMenuTenant[] = [
  { id: "5b8d2f10-7c3a-4e6b-9d1f-0a2c8e4b6f73", name: "跳跃租户", kind: "tenant", role: "管理员" },
  { id: "e7a1c4d9-3f5b-4a8e-b2d6-9c0f1e7a5b34", name: "麦芽租户", kind: "tenant", role: "成员" },
  { id: "9f2b6d3e-1a8c-4f7e-8d5b-4c3a2e1f0b96", name: "公共租户", kind: "tenant", role: "成员" },
];

/** Demo teams. Each one has its own UUID, separate from the personal account. */
const TEAM_TENANTS: UserMenuTenant[] = [
  { id: "3c9e5a71-0d2b-4f8e-a6c1-7b4e2d9f1a58", name: "跳跃创作团队", kind: "team", role: "管理员" },
  { id: "a41d7f06-8e3b-4c2a-9f5d-1e6b0c7a3d92", name: "短剧出海组", kind: "team", role: "成员" },
];

export function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, locale } = useLocale();
  const { christmas, toggleChristmas } = useChristmasTheme();
  const [collapsed, setCollapsed] = useSidebarCollapsed();
  const phoneNav = usePhoneNav();
  const duoLandscape = useDuoLandscape();
  /* Compact top chrome on phone + Duo; only the phone uses a drawer. */
  const narrowNav = phoneNav || duoLandscape;
  const [navOpen, setNavOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [aura, setAura] = useState({ x: 58, y: 28 });
  const [promoDismissed, setPromoDismissed] = useState(false);
  const [trialOfferOpen, setTrialOfferOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  /** After guest taps「先登录再领取」, reopen the contact dialog once login succeeds. */
  const [reopenContactAfterLogin, setReopenContactAfterLogin] = useState(false);
  const [accountOverlay, setAccountOverlay] = useState<AccountOverlay>(null);
  const [accountCenterTab, setAccountCenterTab] = useState<AccountCenterTab | null>(null);
  const [accountPanelHost, setAccountPanelHost] = useState<HTMLElement | null>(null);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [notifyUnread, setNotifyUnread] = useState(0);
  const [displayName, setDisplayName] = useState(t.account.name);
  const [avatarSrc, setAvatarSrc] = useState<string | undefined>(undefined);
  const { teams: joinedTeams, active: activeIdentity } = useTeamIdentity();
  /** Which demo team or tenant is active. They all share the seed team's data in teamStore. */
  const [demoTenantId, setDemoTenantId] = useState(TEAM_TENANTS[0].id);
  const [signedIn, setSignedIn] = useState(() =>
    typeof window === "undefined" ? false : readSignedIn(),
  );

  const commitSignedIn = useCallback((next: boolean) => {
    writeSignedIn(next);
    setSignedIn(next);
  }, []);
  const [shellTheme, setShellTheme] = useState<"dark" | "light">(() =>
    typeof document === "undefined" ? "dark" : readDocumentTheme(),
  );

  // Where the last press landed: the theme reveal grows out of it (the account menu has no toggle button of its own).
  const lastPointer = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const remember = (event: PointerEvent) => {
      lastPointer.current = { x: event.clientX, y: event.clientY };
    };
    window.addEventListener("pointerdown", remember, true);
    return () => window.removeEventListener("pointerdown", remember, true);
  }, []);

  const commitTheme = useCallback((theme: ThemePreference) => {
    const apply = () => {
      document.documentElement.dataset.themePreference = theme;
      applyTheme(theme);
      setShellTheme(readDocumentTheme());
    };
    const dark =
      theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    // Only a real light/dark flip gets the circle reveal; picking the already-active look just updates the setting.
    if ((dark ? "dark" : "light") === readDocumentTheme()) apply();
    else runThemeTransition(apply, { origin: lastPointer.current });
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      if (document.documentElement.dataset.themePreference === "system") applyTheme("system");
      setShellTheme(readDocumentTheme());
    };
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  // 剧本创作 sits right under 无限画布 in the 创作 group (set to false to hide it again); /script is always reachable.
  const showScript = true;
  const activeId = resolveActiveId(location.pathname, location.hash, showScript);
  const sections = useMemo(
    () => buildSections(activeId, t, showScript),
    [activeId, t, showScript],
  );
  // 最近项目: the five most recently edited projects of the active space, each opening into its files.
  const workspace = useWorkspace();
  const extraFiles = useExtraFiles();
  const navSections = useMemo<SidebarNavSection[]>(() => {
    const lang = locale.startsWith("zh") ? "zh" : "en";
    const recent = [...workspace.projects].sort((a, b) => a.editedMin - b.editedMin).slice(0, 5);
    if (!recent.length) {
      return [
        ...sections,
        {
          divider: true,
          pinBottom: true,
          items: [
            {
              id: "sidebar-community",
              label: t.footer.joinGroup,
              icon: <UseAnimIcon name="messaging-message-square" size={18} trigger="parent" hoverPlay aria-hidden="true" />,
            },
            {
              id: "sidebar-business",
              label: t.footer.business,
              icon: <UseAnimIcon name="tools-briefcase" size={18} trigger="parent" hoverPlay aria-hidden="true" />,
            },
          ],
        },
      ];
    }
    const items: SidebarNavItem[] = recent.map((project) => ({
      id: `recent-${project.id}`,
      label: project.name[lang],
      icon: <UseAnimIcon name="documents-folder" size={18} trigger="parent" hoverPlay aria-hidden="true" />,
      children: [
        ...allProjectFiles(project, extraFiles)
          .slice(0, 4)
          .map((file) => ({
            id: `recent-${project.id}-${file.id}`,
            label: file.name[lang],
            icon: <UseAnimIcon name={FILE_KIND_ICON[file.kind]} size={18} trigger="parent" hoverPlay aria-hidden="true" />,
            href: `/space/${project.id}/files/${file.id}`,
          })),
        {
          id: `recent-${project.id}-open`,
          label: lang === "zh" ? "打开项目" : "Open project",
          icon: <UseAnimIcon name="arrows-arrow-up-right" size={18} trigger="parent" hoverPlay aria-hidden="true" />,
          href: `/space/${project.id}`,
        },
      ],
    }));
    const bottomSection: SidebarNavSection = {
      divider: true,
      pinBottom: true,
      items: [
        {
          id: "sidebar-community",
          label: t.footer.joinGroup,
          icon: <UseAnimIcon name="messaging-message-square" size={18} trigger="parent" hoverPlay aria-hidden="true" />,
        },
        {
          id: "sidebar-business",
          label: t.footer.business,
          icon: <UseAnimIcon name="tools-briefcase" size={18} trigger="parent" hoverPlay aria-hidden="true" />,
        },
      ],
    };
    const withRecent = recent.length
      ? [...sections, { title: lang === "zh" ? "最近项目" : "Recent projects", items }]
      : sections;
    return [...withRecent, bottomSection];
  }, [sections, workspace.projects, extraFiles, locale, t.footer.joinGroup, t.footer.business]);
  const notifications = useMemo(() => buildNotifications(t), [t]);
  useEffect(() => {
    setDisplayName(t.account.name);
  }, [t.account.name]);

  useEffect(() => {
    const onOverlay = (event: Event) => {
      const detail = (event as CustomEvent<AccountOverlay>).detail;
      if (isAccountPanelOverlay(detail)) setAccountCenterTab(detail);
      else if (detail) setAccountOverlay(detail);
    };
    const onLogin = () => setLoginOpen(true);
    window.addEventListener("vistap:account-overlay", onOverlay);
    window.addEventListener("vistap:login", onLogin);
    return () => {
      window.removeEventListener("vistap:account-overlay", onOverlay);
      window.removeEventListener("vistap:login", onLogin);
    };
  }, []);

  // Each tenant has its own UUID: the personal account uses the user id, teams use their own.
  const tenants = useMemo<UserMenuTenant[]>(
    () => [
      { id: t.account.userId, name: displayName, kind: "personal" },
      ...TEAM_TENANTS,
      ...joinedTeams
        .filter((team) => !team.seed)
        .map((team): UserMenuTenant => ({ id: team.id, name: team.name, kind: "team", role: "管理员" })),
      ...TENANT_SPACES,
    ],
    [displayName, t.account.userId, joinedTeams],
  );
  const activeTenantId =
    activeIdentity === PERSONAL
      ? t.account.userId
      : activeIdentity === SEED_TEAM_ID
        ? demoTenantId
        : activeIdentity;
  const switchTenant = (tenant: UserMenuTenant) => {
    if (tenant.kind === "personal") {
      setActiveIdentity(PERSONAL);
    } else if (joinedTeams.some((team) => team.id === tenant.id)) {
      setActiveIdentity(tenant.id);
    } else {
      setDemoTenantId(tenant.id);
      setActiveIdentity(SEED_TEAM_ID);
    }
  };

  // Membership follows the active identity: the personal account is free, team identities are paid.
  const activeKind = tenants.find((tenant) => tenant.id === activeTenantId)?.kind ?? "personal";
  const memberPaid = activeKind !== "personal";

  const account = useMemo(
    () => ({
      name: displayName,
      userId: t.account.userId,
      avatarSrc,
      badgeSrc: CREATOR_BADGE_SRC,
      badgeAlt: "首席创作者",
    }),
    [avatarSrc, displayName, t.account.userId],
  );
  const accountMenuItems = useMemo(
    () => [
      {
        label: notifyUnread > 0 ? `${t.top.notify} · ${notifyUnread}` : t.top.notify,
        group: "notify",
        icon: <UseAnimIcon name="glass-bell-2-2" size={15} aria-hidden="true" />,
        onSelect: () => {
          window.setTimeout(() => setNotifyOpen(true), 160);
        },
      },
      {
        label: t.account.profile,
        group: "account",
        icon: <UseAnimIcon name="indicators-circle-user" size={15} aria-hidden="true" />,
        onSelect: () => navigate("/personal-center"),
      },
      {
        label: t.account.settings,
        group: "account",
        icon: <UseAnimIcon name="tools-settings" size={15} aria-hidden="true" />,
        onSelect: () => setAccountCenterTab("settings"),
      },
      {
        label: t.account.orders,
        group: "account",
        icon: <UseAnimIcon name="documents-file-text" size={15} aria-hidden="true" />,
        onSelect: () => setAccountCenterTab("orders"),
      },
      {
        label: t.account.watermark,
        group: "preferences",
        icon: <UseAnimIcon name="tools-sparkles" size={15} aria-hidden="true" />,
        onSelect: () => setAccountCenterTab("watermark"),
      },
      {
        label: t.account.invite,
        group: "preferences",
        icon: <UseAnimIcon name="money-gift" size={15} aria-hidden="true" />,
        onSelect: () => setAccountCenterTab("invite"),
      },
      {
        label: t.top.helpCenter,
        group: "help",
        icon: <UseAnimIcon name="messaging-headset" size={15} aria-hidden="true" />,
        children: [
          {
            label: t.footer.joinGroup,
            icon: <UseAnimIcon name="messaging-message-square" size={15} aria-hidden="true" />,
            onSelect: () => setAccountOverlay("community"),
          },
          {
            label: t.footer.business,
            icon: <UseAnimIcon name="tools-briefcase" size={15} aria-hidden="true" />,
            onSelect: () => setAccountOverlay("business"),
          },
          {
            label: t.top.claimPoints,
            icon: <UseAnimIcon name="money-gift" size={15} aria-hidden="true" />,
            onSelect: () => navigate("/asset"),
          },
          {
            label: t.top.handbook,
            icon: <UseAnimIcon name="documents-book-open" size={15} aria-hidden="true" />,
            onSelect: () => navigate("/academy"),
          },
        ],
      },
      {
        label: t.account.feedback,
        group: "support",
        icon: <UseAnimIcon name="messaging-message-square" size={15} aria-hidden="true" />,
        onSelect: () => setAccountCenterTab("feedback"),
      },
      {
        label: t.account.support,
        group: "support",
        icon: <UseAnimIcon name="messaging-message-circle" size={15} aria-hidden="true" />,
        onSelect: () => setAccountCenterTab("support"),
      },
      {
        label: t.footer.about,
        group: "support",
        icon: <UseAnimIcon name="identity-shield-check" size={15} aria-hidden="true" />,
        children: legalGroups(t.home, locale === "zh-CN").flatMap((entries, index) =>
          entries.map((entry) =>
            typeof entry === "string"
              ? { label: entry, group: `legal-${index}`, note: true }
              : {
                  label: entry.label,
                  group: `legal-${index}`,
                  icon: entry.badge === "police" ? <PoliceBadge /> : undefined,
                  onSelect: () => {
                    if (entry.href.startsWith("http")) window.open(entry.href, "_blank", "noopener,noreferrer");
                    else window.location.hash = entry.href;
                  },
                },
          ),
        ),
      },
    ].filter((item) => narrowNav || item.group !== "notify"),
    [locale, navigate, narrowNav, notifyUnread, t],
  );

  const helpItems = useMemo(
    () =>
      accountMenuItems
        .find((item) => item.group === "help" && item.children)
        ?.children?.map((child) => ({ label: child.label, icon: child.icon, onSelect: () => child.onSelect?.() })),
    [accountMenuItems],
  );
  const sidebarMovedHelpLabels = useMemo(
    () => new Set([t.footer.joinGroup, t.footer.business]),
    [t],
  );
  const leadHelpLabels = useMemo(
    () => new Set([t.top.claimPoints]),
    [t],
  );
  const leadHelpItems = helpItems?.filter((item) => leadHelpLabels.has(item.label));
  const dockHelpItems = helpItems?.filter(
    (item) => !leadHelpLabels.has(item.label) && !sidebarMovedHelpLabels.has(item.label),
  );

  /* Account menu sits at the far right of the top bar. Narrow screens keep a compact
     trigger cluster; wider screens show help + bell, then the avatar dock last. */
  const accountCluster = signedIn ? (
    <div className={narrowNav ? styles.accountCluster : styles.accountDock}>
      {narrowNav ? (
        <>
          <NotificationCenter
            notifications={notifications}
            label={t.top.notify}
            hideTrigger={narrowNav}
            badge="dot"
            open={notifyOpen}
            onOpenChange={setNotifyOpen}
            onUnreadCountChange={setNotifyUnread}
            viewLabels={{
              all: t.notify.all,
              unread: t.notify.unread,
              filterAria: t.notify.filterAria,
            }}
          />

          <UserMenu
            user={account}
            align="end"
            showName={false}
            showId={false}
            showChevron={false}
            labels={t.userMenu}
            showTheme={false}
            membership={{
              paid: memberPaid,
              plan: memberPaid ? t.account.plan : t.account.planFree,
              planIcon: <UseAnimIcon name="tools-crown" size={16} type="duotone" aria-hidden="true" />,
              upgradeLabel: memberPaid ? t.account.vip : t.account.joinVip,
              freeHint: t.account.freeHint,
              onUpgrade: () => setTrialOfferOpen(true),
              points: {
                title: t.account.pointsTitle,
                icon: <UseAnimIcon name="money-credits" size={13} aria-hidden="true" />,
                total: MEMBER_POINTS_TOTAL,
                used: MEMBER_POINTS_USED,
              },
              expiresKey: t.account.expiresKey,
              expiresValue: MEMBER_EXPIRES,
              expiresIcon: <UseAnimIcon name="schedule-calendar" size={13} aria-hidden="true" />,
            }}
            items={accountMenuItems}
            onEditName={() => setAccountOverlay("rename")}
            tenants={tenants}
            activeTenantId={activeTenantId}
            onTenantChange={switchTenant}
            dismissOnOutsidePress={false}
            onCreateTeam={() => setAccountOverlay("createTeam")}
            onSignOut={() => commitSignedIn(false)}
          />
        </>
      ) : (
        <>
          {helpItems && dockHelpItems?.length ? (
            <DockHelpMenu
              label={t.top.helpCenter}
              items={helpItems}
              inlineItems={dockHelpItems}
              className={styles.dockHelp}
            />
          ) : null}
          <NotificationCenter
            notifications={notifications}
            label={t.top.notify}
            badge="dot"
            variant="drawer"
            triggerClassName={styles.dockBell}
            open={notifyOpen}
            onOpenChange={setNotifyOpen}
            onUnreadCountChange={setNotifyUnread}
            viewLabels={{
              all: t.notify.all,
              unread: t.notify.unread,
              filterAria: t.notify.filterAria,
            }}
          />
          <div className={styles.dockUser}>
            <UserMenu
              user={account}
              align="end"
              showName
              showId
              showChevron={false}
              className={styles.dockTrigger}
              labels={t.userMenu}
              showTheme={false}
              membership={{
                paid: memberPaid,
                plan: memberPaid ? t.account.plan : t.account.planFree,
                planIcon: <UseAnimIcon name="tools-crown" size={16} type="duotone" aria-hidden="true" />,
                upgradeLabel: memberPaid ? t.account.vip : t.account.joinVip,
                freeHint: t.account.freeHint,
                onUpgrade: () => setTrialOfferOpen(true),
                points: {
                  title: t.account.pointsTitle,
                  icon: <UseAnimIcon name="money-credits" size={13} aria-hidden="true" />,
                  total: MEMBER_POINTS_TOTAL,
                  used: MEMBER_POINTS_USED,
                },
                expiresKey: t.account.expiresKey,
                expiresValue: MEMBER_EXPIRES,
                expiresIcon: <UseAnimIcon name="schedule-calendar" size={13} aria-hidden="true" />,
              }}
              items={accountMenuItems}
              onEditName={() => setAccountOverlay("rename")}
              tenants={tenants}
              activeTenantId={activeTenantId}
              onTenantChange={switchTenant}
              dismissOnOutsidePress={false}
              onCreateTeam={() => setAccountOverlay("createTeam")}
              onSignOut={() => commitSignedIn(false)}
            />
          </div>
        </>
      )}
    </div>
  ) : null;

  const current = pageForPath(location.pathname) ?? PRIMARY_PAGES[0];

  const onVipPage = location.pathname === "/vip";
  const onContestPage = location.pathname === "/contest";
  const contestRulesMatch = /^\/contest\/([^/]+)\/rules$/.exec(location.pathname);
  // 配置了图文详情的赛事规则页沿用学院课程详情的外壳（常规内容区），其余规则页铺满深色底。
  const onContestArticle = Boolean(contestRulesMatch && contestRulesMatch[1] in CONTEST_ARTICLES);
  const onContestRulesPage = Boolean(contestRulesMatch) && !onContestArticle;
  const onEcosystemPage = location.pathname === "/overseas";
  const onContestChrome = onContestPage || onContestRulesPage || onEcosystemPage;
  const onAcademyL1 = location.pathname === "/academy";
  const onCoursePage = location.pathname === "/academy/course" || onContestArticle;
  const onPersonalCenter = location.pathname === "/personal-center";
  const onContestListPage = location.pathname === "/contest/all";
  const onCanvasPage = /^\/canvas\/.+/.test(location.pathname);
  /* Secondary pages (contest list / rules / article, course detail, personal center, canvas editor) run full-width without the sidebar. */
  const hideSidebar = onContestListPage || onContestRulesPage || onCoursePage || onPersonalCenter || onCanvasPage;
  const onPointsPage = location.pathname === "/points";
  const hideFooter = signedIn;
  const pageTitle = onVipPage
    ? t.top.vip
    : onPersonalCenter
      ? t.account.profile
      : onPointsPage
        ? (locale.startsWith("zh") ? "积分" : "Credits")
        : t.nav[PAGE_LABEL_KEY[current.id]];
  const isHomeChrome = location.pathname === "/";
  /* The promo strip tops every first-level menu page (and their sub-pages), not just the home. */
  const onPrimaryPage = pageForPath(location.pathname) !== undefined;
  const showPromoStrip = onPrimaryPage && !promoDismissed;
  const promoH = showPromoStrip ? `${PROMO_STRIP_HEIGHT}px` : "0px";
  /* 学院 / 个人中心 open on a dark hero in both themes, so the overlaid top bar keeps its dark palette there.
     Once the hero scrolls away the bar follows the theme again. */
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    setPastHero(false);
    const main = mainRef.current;
    if (!main || !(onPersonalCenter || onAcademyL1)) return undefined;
    const onScroll = (event: Event) => {
      const el = event.target as HTMLElement;
      if (el.scrollHeight - el.clientHeight > 0 && el.clientHeight > main.clientHeight * 0.6) setPastHero(el.scrollTop > 200);
    };
    main.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => main.removeEventListener("scroll", onScroll, { capture: true });
  }, [onPersonalCenter, onAcademyL1]);
  /* Full lockup: sidebar header on wide screens, top-bar logo on narrow screens. */
  const overDark = (onPersonalCenter || onAcademyL1) && !pastHero;
  const topbarLockupSrc =
    overDark && locale.startsWith("zh") ? `${import.meta.env.BASE_URL}brand/uiarc-lockup.svg?v=5` : undefined;
  const brandLockupSrc = locale.startsWith("zh")
    ? shellTheme === "light"
      ? `${import.meta.env.BASE_URL}brand/uiarc-lockup-light.svg?v=5`
      : `${import.meta.env.BASE_URL}brand/uiarc-lockup.svg?v=5`
    : `${import.meta.env.BASE_URL}brand/vistap-lockup.svg?v=4`;

  useEffect(() => {
    if (isHomeChrome) {
      document.title = t.brand;
      return;
    }
    document.title = `${pageTitle} · ${t.brand}`;
  }, [isHomeChrome, pageTitle, t.brand, locale]);

  const onMainPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / Math.max(1, box.width)) * 100;
    const y = ((event.clientY - box.top) / Math.max(1, box.height)) * 100;
    setAura({ x, y });
  };

  const onNavSelect = (item: SidebarNavItem) => {
    if (item.id === "sidebar-community") {
      setAccountOverlay("community");
      return;
    }
    if (item.id === "sidebar-business") {
      setAccountOverlay("business");
      return;
    }
    if (!item.href) return;
    // 创作 and 剧本创作 share "/"; clear the order-plaza hash when returning to 创作.
    if (item.id === "home") {
      navigate({ pathname: "/", hash: "" });
      return;
    }
    navigate(item.href);
  };

  const [routeLoading, setRouteLoading] = useState(false);
  const firstRouteRef = useRef(true);
  const mainRef = useRef<HTMLDivElement>(null);
  const topbarRef = useRef<HTMLElement>(null);
  const [topbarSpace, setTopbarSpace] = useState(72);

  /* Home content starts under the overlay nav. Match that offset to the real bar height so the stuck feed bar meets it. */
  useLayoutEffect(() => {
    const main = mainRef.current;
    const header = topbarRef.current;
    if (!main || !header) return;
    const sync = () => {
      const height = header.getBoundingClientRect().height;
      if (height <= 0) return;
      main.style.setProperty("--topbar-space", `${height}px`);
      setTopbarSpace((prev) => (Math.abs(prev - height) < 0.5 ? prev : height));
    };
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(header);
    return () => observer.disconnect();
  }, [narrowNav, isHomeChrome, signedIn]);

  // Route lands first; skeleton covers the page body (content stays mounted but hidden) then clears.
  useEffect(() => {
    setNavOpen(false);
    if (firstRouteRef.current) {
      firstRouteRef.current = false;
      return;
    }
    setRouteLoading(true);
    const hideId = window.setTimeout(() => setRouteLoading(false), 320);
    return () => window.clearTimeout(hideId);
  }, [location.pathname]);

  useEffect(() => {
    if (!navOpen) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setNavOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navOpen]);

  // The desktop collapsed preference is only written at desktop widths, so resizing never flips it.
  const setDesktopCollapsed = (next: boolean | ((prev: boolean) => boolean)) => {
    if (phoneNav || duoLandscape) return;
    setCollapsed(next);
  };

  useEffect(() => {
    if (duoLandscape) setNavOpen(false);
  }, [duoLandscape]);

  return (
    <div
      className={styles.shell}
      style={{ "--promo-h": promoH } as CSSProperties}
    >
      {showPromoStrip ? (
        <PromoStrip
          onDismiss={() => setPromoDismissed(true)}
          onOpenOffer={() => setTrialOfferOpen(true)}
        />
      ) : null}

      <div className={`${styles.shellBody}${hideSidebar ? ` ${styles.shellNoSidebar}` : ""}`}>
        {phoneNav && navOpen ? (
          <button
            type="button"
            className={styles.navScrim}
            aria-label="关闭导航"
            onClick={() => setNavOpen(false)}
          />
        ) : null}
        <SidebarNav
          className={`${styles.sidebar}${phoneNav && navOpen ? ` ${styles.sidebarOpen}` : ""}${duoLandscape ? ` ${styles.sidebarDuoRail}` : ""}`}
          aria-label={t.navAria}
          sections={navSections}
          brand={{
            name: t.brand,
            // EN: full Vistap lockup (mark + wordmark). ZH: 跳跃视界 lockup; light theme uses the dark-wordmark variant.
            lockupSrc: brandLockupSrc,
            logo: locale.startsWith("zh")
              ? null
              : `${import.meta.env.BASE_URL}brand/vistap-wave.svg?v=1`,
            // Collapsed sidebar shows the mark only, never the wordmark.
            markSrc: locale.startsWith("zh")
              ? `${import.meta.env.BASE_URL}brand/uiarc-mark.svg?v=5`
              : `${import.meta.env.BASE_URL}brand/vistap-wave.svg?v=1`,
          }}
          onBrandClick={() => navigate("/")}
          active={activeId}
          defaultActive={activeId}
          collapsed={phoneNav ? false : duoLandscape ? true : collapsed}
          onCollapsedChange={setDesktopCollapsed}
          defaultCollapsed={collapsed}
          autoCollapse={!duoLandscape}
          accentColor="var(--accent)"
          theme={shellTheme}
          onSelect={onNavSelect}
          footer={
            phoneNav ? (
              <div className={styles.drawerTools}>
                <LanguageSwitcher />
              </div>
            ) : null
          }
          collapseIcon={
            <UseAnimIcon
              name="layouts-panel-left"
              size={16}
              expandHitArea
              aria-hidden="true"
            />
          }
        />

        <div
          ref={mainRef}
          className={styles.main}
          onPointerMove={onMainPointerMove}
          style={
            {
              "--aura-x": `${aura.x}%`,
              "--aura-y": `${aura.y}%`,
            } as CSSProperties
          }
        >
          <div className={styles.mainAura} aria-hidden="true" />
          <ChristmasAtmosphere active={christmas} />
          {/* Edge blur sits at the top of the main pane, over the nav bar. */}
          <div className={styles.edgeBlur}>
            <EdgeBlur edge="top" size={topbarSpace} blur={14} />
          </div>

          <header
            ref={topbarRef}
            data-theme={overDark ? "dark" : undefined}
            className={[
              overDark ? "dark" : "",
              styles.topbar,
              styles.topbarGlass,
              isHomeChrome ? styles.topbarHome : "",
              styles.topbarOverlay,
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {phoneNav ? (
              <button
                type="button"
                className={styles.navToggle}
                aria-label="打开导航"
                aria-expanded={navOpen}
                onClick={() => {
                  setMoreOpen(false);
                  setNavOpen((open) => !open);
                }}
              >
                <UseAnimIcon name="layouts-panel-left" size={16} aria-hidden="true" />
              </button>
            ) : null}
            {narrowNav || hideSidebar ? (
              <Link className={styles.mobileBrand} to="/" aria-label={t.brand}>
                <img src={topbarLockupSrc ?? brandLockupSrc} alt="" height={26} draggable={false} />
              </Link>
            ) : null}
            {isHomeChrome && !narrowNav ? <ModelNews /> : null}
            <span className={styles.topSpacer} aria-hidden="true" />

            <div className={styles.topActions}>
              <ThemeSwitch value={shellTheme} onChange={commitTheme} />
              <ChristmasToggle
                active={christmas}
                onToggle={toggleChristmas}
                locale={locale}
                compact={narrowNav}
              />
              {!narrowNav ? (
                <>
                  {signedIn && leadHelpItems?.length ? (
                    <DockHelpMenu
                      label={t.top.helpCenter}
                      items={leadHelpItems}
                      className={styles.dockHelp}
                      compact={false}
                    />
                  ) : null}
                  <McpCliPopover />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => navigate("/points")}
                  >
                    {locale.startsWith("zh") ? "积分超市" : "Points Store"}
                  </Button>
                </>
              ) : null}

              {signedIn ? (
                <div className={styles.wallet} data-glass-host="">
                  <GlassLayer
                    material="clear"
                    tint={0.35}
                    blur={3}
                    pull={false}
                    optics={{ saturation: 1.4, light: 0.8, rim: 1, fresnel: 0.9, borderAlpha: 0.3 } satisfies GlassOptics}
                  />
                  <WalletPoints
                    points={WALLET_POINTS}
                    ariaLabel={t.top.pointsAria.replace("{points}", WALLET_POINTS)}
                  />
                  <button
                    type="button"
                    className={styles.walletVip}
                    aria-label={t.top.vip}
                    onClick={() => navigate("/vip")}
                  >
                    <UseAnimIcon name="tools-crown" size={16} type="duotone" aria-hidden="true" />
                    <span>{t.top.vip}</span>
                  </button>
                  <span className={styles.walletTag} aria-hidden="true">
                    {t.top.vipTag}
                  </span>
                </div>
              ) : null}

              {!signedIn ? (
                <BorderBeam
                  size="sm"
                  colorVariant="ocean"
                  theme="dark"
                  duration={2.4}
                  className={styles.loginBeam}
                >
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => setLoginOpen(true)}
                  >
                    <UseAnimIcon name="identity-log-in" size={16} aria-hidden="true" />
                    <span>{t.top.login}</span>
                  </Button>
                </BorderBeam>
              ) : null}

              {accountCluster}
            </div>
          </header>

          <main
            className={`${styles.content}${isHomeChrome ? ` ${styles.contentHome}` : ""}${onContestChrome ? ` ${styles.contentContest}` : ""}${onAcademyL1 ? ` ${styles.contentAcademy}` : ""}${onPersonalCenter ? ` ${styles.contentPersonal}` : ""}${onCanvasPage ? ` ${styles.contentCanvas}` : ""}`}
          >
            <ScrollArea className={styles.contentScroll} viewportClassName={styles.contentViewport} fade={0}>
            {isHomeChrome ? (
              <DotWaveBackground
                background="transparent"
                dotColor={shellTheme === "light" ? "#94a3b8" : "#52525b"}
                colors={
                  shellTheme === "light"
                    ? ["#7dd3fc", "#c4b5fd"]
                    : ["#334155", "#3f3f46"]
                }
                gap={20}
                dotSize={shellTheme === "light" ? 0.7 : 0.75}
                waveStrength={shellTheme === "light" ? 0.4 : 0.45}
                speed={1}
                interactive
                fade
                coverHeight="min(36rem, 68vh)"
                containerClassName={styles.homeOrbs}
                className={styles.homeOrbsContent}
              >
                <div className={styles.page} data-page-column="" data-loading={routeLoading || undefined}>
                  {routeLoading ? <PageSkeleton /> : null}
                  <div className={styles.pageBody} aria-hidden={routeLoading || undefined}>
                    <Outlet />
                  </div>
                </div>
                {!hideFooter && <SiteFooter home={isHomeChrome} showLegal={!signedIn} />}
              </DotWaveBackground>
            ) : (
              <>
                <div
                  className={`${styles.page}${onVipPage ? ` ${styles.pageWide}` : ""}${onContestChrome ? ` ${styles.pageContest}` : ""}${onAcademyL1 ? ` ${styles.pageAcademy}` : ""}${onCoursePage ? ` ${styles.pageCourse}` : ""}${onPersonalCenter ? ` ${styles.pagePersonal}` : ""}${onCanvasPage ? ` ${styles.pageCanvas}` : ""}`}
                  data-page-column=""
                  data-loading={routeLoading || undefined}
                >
                  {routeLoading ? <PageSkeleton /> : null}
                  <div className={styles.pageBody} aria-hidden={routeLoading || undefined}>
                    <Outlet />
                  </div>
                </div>
                {!hideFooter && <SiteFooter home={isHomeChrome} showLegal={!signedIn} />}
              </>
            )}
            </ScrollArea>
          </main>
        </div>
      </div>

      {narrowNav ? (
        <Popover.Root
          open={moreOpen}
          onOpenChange={(open) => {
            if (open) setNavOpen(false);
            setMoreOpen(open);
          }}
        >
          <Popover.Trigger asChild>
            <button
              type="button"
              className={styles.supportFab}
              aria-label={t.top.more}
              hidden={loginOpen || contactOpen || trialOfferOpen || Boolean(accountOverlay || accountCenterTab) || navOpen}
            >
              <UseAnimIcon name="messaging-headset" size={22} aria-hidden="true" />
            </button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              className={styles.moreMenu}
              side="top"
              align="end"
              sideOffset={12}
              collisionPadding={12}
              aria-label={t.top.more}
            >
              <button
                type="button"
                className={styles.moreItem}
                onClick={() => {
                  setMoreOpen(false);
                  setAccountOverlay("support");
                }}
              >
                <UseAnimIcon name="messaging-headset" size={16} aria-hidden="true" />
                <span>{t.account.support}</span>
              </button>
              <button
                type="button"
                className={styles.moreItem}
                onClick={() => {
                  setMoreOpen(false);
                  setContactOpen(true);
                }}
              >
                <UseAnimIcon name="messaging-message-square" size={16} aria-hidden="true" />
                <span>{t.top.contact}</span>
              </button>
              <button
                type="button"
                className={styles.moreItem}
                onClick={() => setMoreOpen(false)}
              >
                <UseAnimIcon name="messaging-message-square" size={16} aria-hidden="true" />
                <span>{t.footer.joinGroup}</span>
              </button>
              <BusinessPopover triggerClassName={styles.moreItem}>
                <UseAnimIcon name="tools-briefcase" size={16} aria-hidden="true" />
                <span>{t.footer.business}</span>
              </BusinessPopover>
              <Link
                className={styles.moreItem}
                to="/asset"
                onClick={() => setMoreOpen(false)}
              >
                <UseAnimIcon name="money-gift" size={16} aria-hidden="true" />
                <span>{t.top.claimPoints}</span>
              </Link>
              <Link
                className={styles.moreItem}
                to="/academy"
                onClick={() => setMoreOpen(false)}
              >
                <UseAnimIcon name="documents-book-open" size={16} aria-hidden="true" />
                <span>{t.top.handbook}</span>
              </Link>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      ) : (
        <button
          type="button"
          className={styles.supportFab}
          aria-label={t.account.support}
          hidden={loginOpen || contactOpen || trialOfferOpen || Boolean(accountOverlay || accountCenterTab) || navOpen}
          onClick={() => setAccountOverlay("support")}
        >
          <UseAnimIcon name="messaging-headset" size={22} aria-hidden="true" />
        </button>
      )}

      <TrialOfferDialog
        open={trialOfferOpen}
        onOpenChange={setTrialOfferOpen}
        onViewPlans={() => navigate("/vip")}
        onActivate={() => navigate("/vip")}
      />

      <LoginDialog
        open={loginOpen}
        onOpenChange={(open) => {
          setLoginOpen(open);
          if (!open) setReopenContactAfterLogin(false);
        }}
        onSignedIn={() => {
          const shouldReopenContact = reopenContactAfterLogin;
          commitSignedIn(true);
          setReopenContactAfterLogin(false);
          setLoginOpen(false);
          if (shouldReopenContact) setContactOpen(true);
        }}
      />

      <ContactDialog
        open={contactOpen}
        onOpenChange={setContactOpen}
        signedIn={signedIn}
        onClaimLogin={() => {
          setReopenContactAfterLogin(true);
          setLoginOpen(true);
        }}
      />

      <AccountCenterModal
        tab={accountCenterTab}
        onTabChange={setAccountCenterTab}
        onHostChange={setAccountPanelHost}
        covered={accountOverlay !== null}
        user={{
          name: account.name,
          avatar: avatarSrc,
          plan: memberPaid ? t.account.plan : t.account.planFree,
        }}
        points={WALLET_POINTS}
        onSignOut={() => commitSignedIn(false)}
      />

      <AccountOverlays
        panel={{ tab: accountCenterTab, host: accountPanelHost, onTabChange: setAccountCenterTab }}
        open={accountOverlay}
        onOpenChange={setAccountOverlay}
        onSignOut={() => commitSignedIn(false)}
        userName={account.name}
        userAvatar={avatarSrc}
        userPlan={t.account.plan}
        onUserNameChange={setDisplayName}
        onUserAvatarChange={setAvatarSrc}
      />
    </div>
  );
}
