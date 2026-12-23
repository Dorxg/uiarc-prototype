import {
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
  type ReactNode,
  type SVGProps,
} from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { Icon } from "@/components/Icon";
import { GlassLayer, type GlassOptics } from "@/components/liquid-glass/glass-layer";
import styles from "./SidebarNav.module.css";

/*
 * Sidebar Nav: an app sidebar that collapses to an icon rail. The active
 * pill slides between items, groups open and close, badges show counts, and
 * the rail shows each name as a tooltip. CSS modules stand in for Tailwind.
 */

export type SidebarNavTheme = "dark" | "light" | "system";

type LucideLike = ComponentType<SVGProps<SVGSVGElement> & { size?: number | string }>;

export type SidebarNavIcon = LucideLike | ReactElement;

export type SidebarNavItem = {
  id: string;
  label: string;
  icon?: SidebarNavIcon;
  badge?: number | string;
  /** `accent` follows the sidebar accent; `muted` is a quiet tag; `live` is a status chip with a pulse dot. */
  badgeTone?: "accent" | "warning" | "muted" | "info" | "live";
  /** Gentle breathing animation on the badge (e.g. live contest). */
  badgePulse?: boolean;
  children?: SidebarNavItem[];
  /** App-specific payload (e.g. route path); forwarded via onSelect. */
  href?: string;
  end?: boolean;
};

export type SidebarNavSection = {
  title?: string;
  /** Draws a thin divider above the group instead of a text title. */
  divider?: boolean;
  /** Pushes this section to the bottom of the nav column with breathing room. */
  pinBottom?: boolean;
  items: SidebarNavItem[];
};

export type SidebarNavBrand = {
  name?: string;
  logo?: string | null;
  /** Full lockup image (replaces mark + name when set). */
  lockupSrc?: string | null;
  /** Standalone symbol shown when the sidebar is collapsed (falls back to cropping the lockup). */
  markSrc?: string | null;
  subtitle?: string;
};

export type SidebarNavUser = {
  name: string;
  email?: string;
  avatar?: string | null;
};

export type SidebarNavProps = {
  sections?: SidebarNavSection[];
  brand?: SidebarNavBrand;
  /** Replaces the default brand mark/name (collapse control stays). */
  brandSlot?: ReactNode;
  onBrandClick?: () => void;
  user?: SidebarNavUser | null;
  /** Extra footer above the profile (e.g. version switcher). */
  footer?: ReactNode;
  defaultActive?: string;
  active?: string;
  defaultCollapsed?: boolean;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  autoCollapse?: boolean;
  accentColor?: string;
  theme?: SidebarNavTheme;
  onSelect?: (item: SidebarNavItem) => void;
  className?: string;
  style?: CSSProperties;
  /** Override collapse control icon (e.g. UseAnimations). */
  collapseIcon?: ReactNode;
  /** Paint the panel as liquid glass (frost, tint and rim light) instead of a flat fill. */
  glass?: boolean;
  "aria-label"?: string;
};

type TipState = { label: string; top: number } | null;

// Panel glass: it holds still (no swell or pull), frosts what lies behind it and keeps a thin rim.
const PANEL_GLASS: GlassOptics = {
  borderColor: "#ffffff",
  borderAlpha: 0.14,
  borderWidth: 1,
  refraction: 0.35,
  dispersion: 0,
  light: 0.6,
  rim: 0.8,
  fresnel: 0.6,
  caustic: 0,
  bevel: 0.7,
  mirror: 0,
  cursorLight: false,
  shadow: 0,
  dark: { borderAlpha: 0.14 },
};

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function renderIcon(icon: SidebarNavIcon, active: boolean, accentColor: string): ReactNode {
  if (isValidElement(icon)) return icon;
  const Icon = icon;
  return <Icon aria-hidden style={active ? { color: accentColor } : undefined} />;
}

function itemHasActiveChild(item: SidebarNavItem, active: string): boolean {
  return Boolean(item.children?.some((child) => child.id === active || itemHasActiveChild(child, active)));
}

function collectOpenDefaults(sections: SidebarNavSection[], active: string): Set<string> {
  const open = new Set<string>();
  const walk = (items: SidebarNavItem[]) => {
    for (const item of items) {
      if (item.children?.length) {
        if (item.id === active || itemHasActiveChild(item, active)) open.add(item.id);
        walk(item.children);
      }
    }
  };
  for (const section of sections) walk(section.items);
  return open;
}

const DEFAULT_SECTIONS: SidebarNavSection[] = [
  {
    title: "Main",
    items: [
      { id: "home", label: "Dashboard" },
      { id: "inbox", label: "Inbox", badge: 4 },
      { id: "analytics", label: "Analytics" },
    ],
  },
];

export function SidebarNav({
  sections = DEFAULT_SECTIONS,
  brand = { name: "Apex", logo: null },
  brandSlot,
  onBrandClick,
  user = null,
  footer,
  defaultActive = "home",
  active: activeProp,
  defaultCollapsed = false,
  collapsed: collapsedProp,
  onCollapsedChange,
  autoCollapse = true,
  accentColor = "var(--accent)",
  theme = "dark",
  onSelect,
  className = "",
  style,
  collapseIcon,
  glass = false,
  "aria-label": ariaLabel = "Sidebar",
}: SidebarNavProps) {
  const reduced = useReducedMotion();
  const pillId = useId();
  const asideRef = useRef<HTMLElement>(null);
  const userToggled = useRef(false);

  const [collapsedUncontrolled, setCollapsedUncontrolled] = useState(defaultCollapsed);
  const collapsed = collapsedProp ?? collapsedUncontrolled;

  const setCollapsed = (next: boolean | ((prev: boolean) => boolean)) => {
    const value = typeof next === "function" ? next(collapsed) : next;
    if (collapsedProp === undefined) setCollapsedUncontrolled(value);
    onCollapsedChange?.(value);
  };

  const [activeUncontrolled, setActiveUncontrolled] = useState(defaultActive);
  const active = activeProp ?? activeUncontrolled;

  const [open, setOpen] = useState(() => collectOpenDefaults(sections, defaultActive));
  const [tip, setTip] = useState<TipState>(null);

  // Landing on a child row (e.g. via a link) opens its group so the active row is visible.
  useEffect(() => {
    setOpen((prev) => {
      const next = new Set(prev);
      const walk = (items: SidebarNavItem[]) => {
        for (const item of items) {
          if (item.children?.length) {
            if (itemHasActiveChild(item, active)) next.add(item.id);
            walk(item.children);
          }
        }
      };
      for (const section of sections) walk(section.items);
      return next.size === prev.size ? prev : next;
    });
  }, [active, sections]);

  useEffect(() => {
    const host = asideRef.current?.parentElement;
    if (!autoCollapse || !host) return undefined;
    let narrow: boolean | null = null;
    const ro = new ResizeObserver(([entry]) => {
      const now = entry.contentRect.width < 560;
      if (now !== narrow) {
        if (!userToggled.current && (now || narrow !== null)) {
          setCollapsed(now || defaultCollapsed);
        }
        narrow = now;
      }
    });
    ro.observe(host);
    return () => ro.disconnect();
  }, [autoCollapse, defaultCollapsed]); // eslint-disable-line react-hooks/exhaustive-deps -- kit parity

  const select = (item: SidebarNavItem) => {
    if (activeProp === undefined) setActiveUncontrolled(item.id);
    onSelect?.(item);
  };

  const toggleGroup = (id: string) => {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const showTip = (label: string, event: ReactMouseEvent<HTMLElement>) => {
    if (!collapsed || !asideRef.current) return;
    const row = event.currentTarget.getBoundingClientRect();
    const aside = asideRef.current.getBoundingClientRect();
    setTip({ label, top: row.top + row.height / 2 - aside.top });
  };

  const widthTransition = reduced
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 380, damping: 30 };
  // Selected highlight moves with a short ease — no spring overshoot on hover/active.
  const pillTransition = reduced
    ? { duration: 0 }
    : { type: "tween" as const, duration: 0.16, ease: [0.22, 1, 0.36, 1] as const };
  const groupTransition = reduced
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 420, damping: 32 };

  const renderRow = (item: SidebarNavItem, depth = 0): ReactNode => {
    const hasChildren = Boolean(item.children?.length);
    const isOpen = open.has(item.id);
    const isActive =
      active === item.id || (hasChildren && collapsed && itemHasActiveChild(item, active));

    return (
      <li key={item.id}>
        <button
          type="button"
          onClick={() =>
            hasChildren && !collapsed
              ? toggleGroup(item.id)
              : select(hasChildren ? item.children![0]! : item)
          }
          onMouseEnter={(event) => showTip(item.label, event)}
          onMouseLeave={() => setTip(null)}
          aria-label={item.label}
          aria-current={isActive ? "page" : undefined}
          aria-expanded={hasChildren && !collapsed ? isOpen : undefined}
          className={cx(styles.row, collapsed && styles.rowCollapsed, isActive && styles.rowActive)}
          style={{ paddingLeft: !collapsed && depth ? "2.6rem" : undefined }}
          /* Kubai icons use trigger="parent" — hovering the whole row plays the glyph. */
          data-kubai-trigger=""
        >
          {isActive ? (
            <motion.span
              layoutId={`${pillId}-pill`}
              className={styles.pill}
              transition={pillTransition}
              aria-hidden
            />
          ) : null}

          {item.icon ? (
            <span className={styles.icon} style={isActive ? { color: accentColor } : undefined}>
              {renderIcon(item.icon, isActive, accentColor)}
            </span>
          ) : null}

          {!collapsed ? <span className={styles.label}>{item.label}</span> : null}

          {!collapsed && item.badge != null ? (
            <span
              className={cx(
                item.badgeTone === "live"
                  ? styles.badgeLive
                  : item.badgeTone === "info"
                  ? styles.badgeInfo
                  : item.badgeTone === "muted" || item.badgeTone === "warning"
                    ? styles.badgeMuted
                    : styles.badge,
                item.badgePulse && (item.badgeTone === "live" ? styles.badgeLivePulse : styles.badgePulse),
              )}
              style={
                item.badgeTone === "live" || item.badgeTone === "info" || item.badgeTone === "muted" || item.badgeTone === "warning"
                  ? undefined
                  : { background: accentColor }
              }
            >
              {item.badgeTone === "live" ? <span className={styles.badgeLiveDot} aria-hidden="true" /> : null}
              {item.badge}
            </span>
          ) : null}

          {collapsed && item.badge != null ? (
            <span
              className={cx(
                styles.badgeDot,
                item.badgePulse && styles.badgeDotPulse,
                item.badgeTone === "live" && styles.badgeDotLive,
              )}
              style={{
                background:
                  item.badgeTone === "live"
                    ? "var(--sn-badge-live)"
                    : item.badgeTone === "info"
                    ? "var(--sn-badge-info)"
                    : item.badgeTone === "muted" || item.badgeTone === "warning"
                      ? "var(--text-muted)"
                      : accentColor,
              }}
              aria-hidden
            />
          ) : null}

          {!collapsed && hasChildren ? (
            <Icon
              name="arrows-chevron-down"
              className={cx(styles.chevron, isOpen && styles.chevronOpen)}
              size={16}
              aria-hidden
            />
          ) : null}
        </button>

        <AnimatePresence initial={false}>
          {hasChildren && isOpen && !collapsed ? (
            <motion.ul
              initial={reduced ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={groupTransition}
              className={styles.childList}
            >
              <span className={styles.childRail} aria-hidden />
              {item.children!.map((child) => renderRow(child, depth + 1))}
            </motion.ul>
          ) : null}
        </AnimatePresence>
      </li>
    );
  };

  // When the mark is the leading “V”, pair it with the rest of the wordmark (“istap”).
  const wordmark =
    brand.logo && brand.name && /^v/i.test(brand.name) ? brand.name.slice(1) : brand.name;

  const defaultBrand = brand.lockupSrc ? (
    <img
      className={cx(styles.brandLockup, collapsed && styles.brandLockupCollapsed)}
      src={collapsed && brand.markSrc ? brand.markSrc : brand.lockupSrc}
      alt=""
      width={124}
      height={36}
      draggable={false}
    />
  ) : (
    <>
      <span
        className={styles.brandMark}
        style={brand.logo ? undefined : { background: accentColor }}
      >
        {brand.logo ? (
          <img className={styles.brandMarkImg} src={brand.logo} alt="" width={24} height={24} draggable={false} />
        ) : (
          brand.name?.[0] ?? "A"
        )}
      </span>
      {!collapsed ? (
        brand.subtitle ? (
          <span className={styles.brandText}>
            <span className={styles.brandName}>{wordmark}</span>
            <span className={styles.brandSub}>{brand.subtitle}</span>
          </span>
        ) : (
          <span className={styles.brandName}>{wordmark}</span>
        )
      ) : null}
    </>
  );

  const brandInner = brandSlot ?? defaultBrand;

  return (
    <motion.aside
      ref={asideRef}
      aria-label={ariaLabel}
      animate={{ width: collapsed ? "4.25rem" : "15.5rem" }}
      transition={widthTransition}
      className={cx(styles.root, className)}
      data-theme={theme}
      data-collapsed={collapsed ? "true" : "false"}
      data-glass-host={glass ? "" : undefined}
      style={{ ["--sn-accent" as string]: accentColor, ...style } as CSSProperties}
    >
      {/* The glass layer must be the host's first child. */}
      {glass ? <GlassLayer material="clear" tint={0.5} blur={14} swell={false} pull={false} optics={PANEL_GLASS} /> : null}
      <div className={cx(styles.header, collapsed && styles.headerCollapsed)}>
        {onBrandClick ? (
          <button
            type="button"
            className={styles.brandBtn}
            aria-label={brand.name || "Home"}
            onClick={onBrandClick}
          >
            {brandInner}
          </button>
        ) : (
          <div className={styles.brandWrap}>{brandInner}</div>
        )}

        <button
          type="button"
          className={styles.collapseBtn}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          onClick={() => {
            userToggled.current = true;
            setCollapsed((prev) => !prev);
            setTip(null);
          }}
        >
          {collapseIcon ??
            (collapsed ? (
              <Icon name="layouts-panel-left" size={16} aria-hidden />
            ) : (
              <Icon name="layouts-panel-left-close" size={16} aria-hidden />
            ))}
        </button>
      </div>

      <LayoutGroup id={pillId}>
        <nav className={styles.nav}>
          {sections.map((section, index) => {
            const key = section.title || `section-${index}`;
            return (
              <div className={cx(styles.section, section.pinBottom && styles.sectionBottom)} key={key}>
                {section.divider ? <span className={styles.sectionDivider} aria-hidden /> : null}
                {section.title ? (
                  collapsed ? (
                    <span className={styles.sectionRule} aria-hidden />
                  ) : (
                    <p className={styles.sectionTitle}>{section.title}</p>
                  )
                ) : null}
                <ul className={styles.list}>{section.items.map((item) => renderRow(item))}</ul>
              </div>
            );
          })}
        </nav>
      </LayoutGroup>

      <AnimatePresence>
        {collapsed && tip ? (
          <motion.span
            key={tip.label}
            role="tooltip"
            initial={reduced ? false : { opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            transition={reduced ? { duration: 0 } : { duration: 0.12 }}
            className={styles.tooltip}
            style={{ top: tip.top }}
          >
            {tip.label}
          </motion.span>
        ) : null}
      </AnimatePresence>

      {footer ? (
        <div className={cx(styles.footerSlot, collapsed && styles.footerSlotCollapsed)}>{footer}</div>
      ) : null}

      {user ? (
        <div className={cx(styles.profile, collapsed && styles.profileCollapsed)}>
          {user.avatar ? (
            <img className={styles.avatar} src={user.avatar} alt="" />
          ) : (
            <span className={styles.avatarFallback} aria-hidden>
              {user.name?.[0] ?? "?"}
            </span>
          )}
          {!collapsed ? (
            <div className={styles.profileCopy}>
              <p className={styles.profileName}>{user.name}</p>
              {user.email ? <p className={styles.profileEmail}>{user.email}</p> : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </motion.aside>
  );
}

export default SidebarNav;
