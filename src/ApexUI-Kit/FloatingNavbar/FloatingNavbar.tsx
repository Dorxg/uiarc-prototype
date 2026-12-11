import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type RefObject,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Icon } from "@/components/Icon";
import styles from "./FloatingNavbar.module.css";

/*
 * Floating Navbar: glassy pill, pointer-follow highlight, active dot,
 * hide-on-scroll, hamburger at narrow widths. CSS-modules port of ApexUI.
 */

export type FloatingNavbarLink = {
  label: string;
  href: string;
  id?: string;
};

export type FloatingNavbarCta = {
  label: string;
  href: string;
};

export type FloatingNavbarProps = {
  brand?: string | null;
  links?: FloatingNavbarLink[];
  cta?: FloatingNavbarCta | null;
  active?: string;
  onNavigate?: (link: FloatingNavbarLink, event: ReactMouseEvent) => void;
  hideOnScroll?: boolean;
  scrollRoot?: RefObject<HTMLElement | null>;
  accentColor?: string;
  theme?: "dark" | "light";
  className?: string;
  style?: CSSProperties;
  /** Inline / embedded (feed tabs) vs sticky floating shell. */
  embedded?: boolean;
  "aria-label"?: string;
};

const DEFAULT_LINKS: FloatingNavbarLink[] = [
  { label: "Home", href: "#home" },
  { label: "Components", href: "#components" },
  { label: "Templates", href: "#templates" },
  { label: "Pricing", href: "#pricing" },
  { label: "Blog", href: "#blog" },
];

function Burger({ open, reduce }: { open: boolean; reduce: boolean }) {
  const spring = reduce
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 500, damping: 32 };
  return (
    <span className={styles.burgerIcon} aria-hidden="true">
      <motion.span
        className={styles.burgerLine}
        initial={false}
        animate={{ y: open ? 0 : -6, rotate: open ? 45 : 0 }}
        transition={spring}
      />
      <motion.span
        className={styles.burgerLine}
        initial={false}
        animate={{ opacity: open ? 0 : 1, scaleX: open ? 0.3 : 1 }}
        transition={reduce ? { duration: 0 } : { duration: 0.15 }}
      />
      <motion.span
        className={styles.burgerLine}
        initial={false}
        animate={{ y: open ? 0 : 6, rotate: open ? -45 : 0 }}
        transition={spring}
      />
    </span>
  );
}

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export default function FloatingNavbar({
  brand = "Apex",
  links = DEFAULT_LINKS,
  cta = { label: "Get started", href: "#start" },
  active: activeProp,
  onNavigate,
  hideOnScroll = true,
  scrollRoot,
  accentColor = "var(--accent)",
  theme = "dark",
  className = "",
  style,
  embedded = false,
  "aria-label": ariaLabel = "Main",
}: FloatingNavbarProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [active, setActive] = useState(activeProp ?? links[0]?.label);
  const [hover, setHover] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [compact, setCompact] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeProp != null) setActive(activeProp);
  }, [activeProp]);

  useEffect(() => {
    if (embedded || !hideOnScroll) return undefined;
    const root = scrollRoot?.current ?? window;
    const read = () => (root === window ? window.scrollY : (root as HTMLElement).scrollTop);
    let last = read();
    const onScroll = () => {
      const y = read();
      setCompact(y > 24);
      if (hideOnScroll && Math.abs(y - last) > 6) setHidden(y > last && y > 80);
      last = y;
    };
    root.addEventListener("scroll", onScroll, { passive: true });
    return () => root.removeEventListener("scroll", onScroll);
  }, [embedded, hideOnScroll, scrollRoot]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const go = (link: FloatingNavbarLink, e: ReactMouseEvent) => {
    setActive(link.label);
    setOpen(false);
    onNavigate?.(link, e);
  };

  const showBrand = Boolean(brand && brand.length > 0);
  const springNav = reduce
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 380, damping: 34 };
  /* Embedded feed tabs: tween avoids long spring layout projection jank (e.g. → IP广场). */
  const springPill = reduce
    ? { duration: 0 }
    : embedded
      ? { type: "tween" as const, duration: 0.2, ease: [0.22, 1, 0.36, 1] as const }
      : { type: "spring" as const, stiffness: 500, damping: 38 };

  return (
    <div
      ref={wrap}
      className={cx(styles.wrap, className)}
      data-theme={theme}
      data-embedded={embedded ? "true" : "false"}
      style={style}
    >
      <motion.nav
        aria-label={ariaLabel}
        initial={false}
        animate={{
          y: hidden && !open ? "-140%" : "0%",
          opacity: hidden && !open ? 0 : 1,
        }}
        transition={springNav}
        className={styles.nav}
        data-compact={compact ? "true" : "false"}
      >
        <div className={styles.row}>
          {showBrand ? (
            <a
              href={links[0]?.href ?? "#"}
              className={styles.brand}
              onClick={(e) => {
                if (links[0]) go(links[0], e);
              }}
            >
              <motion.span
                className={styles.brandMark}
                whileHover={reduce ? undefined : { rotate: -12, scale: 1.08 }}
                style={{ background: accentColor }}
              >
                {brand![0]}
              </motion.span>
              {brand}
            </a>
          ) : null}

          <ul className={styles.links} onPointerLeave={() => setHover(null)}>
            {links.map((link) => {
              const on = active === link.label;
              return (
                <li key={link.id ?? link.label} className={styles.linkItem}>
                  <a
                    href={link.href}
                    className={styles.link}
                    aria-current={on ? "page" : undefined}
                    onClick={(e) => go(link, e)}
                    onPointerEnter={() => setHover(link.label)}
                  >
                    {!embedded && hover === link.label ? (
                      <motion.span
                        layoutId={reduce ? undefined : `${id}-hover`}
                        className={styles.hoverPill}
                        transition={springPill}
                      />
                    ) : null}
                    <span className={styles.linkLabel}>{link.label}</span>
                    {!embedded && on ? (
                      <motion.span
                        layoutId={reduce ? undefined : `${id}-dot`}
                        className={styles.dot}
                        style={{ background: accentColor }}
                        transition={springPill}
                      />
                    ) : null}
                  </a>
                </li>
              );
            })}
          </ul>

          {embedded ? null : (
          <div className={styles.actions}>
            {cta ? (
              <motion.a
                href={cta.href}
                className={styles.cta}
                style={{ background: accentColor }}
                whileHover={reduce ? undefined : { scale: 1.04 }}
                whileTap={reduce ? undefined : { scale: 0.96 }}
              >
                {cta.label}
                <Icon name="arrows-arrow-up-right" className={styles.ctaIcon} size={16} aria-hidden="true" />
              </motion.a>
            ) : null}
            <button
              type="button"
              className={styles.burger}
              aria-label={open ? "关闭菜单" : "打开菜单"}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
            >
              <Burger open={open} reduce={Boolean(reduce)} />
            </button>
          </div>
          )}
        </div>

        <AnimatePresence initial={false}>
          {!embedded && open ? (
            <motion.div
              className={styles.menu}
              initial={reduce ? false : { opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, y: -8, scale: 0.98 }}
              transition={
                reduce ? { duration: 0 } : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
              }
            >
              <ul className={styles.menuList}>
                {links.map((link, i) => (
                  <motion.li
                    key={link.id ?? link.label}
                    initial={reduce ? false : { x: -10, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={
                      reduce
                        ? { duration: 0 }
                        : { delay: 0.03 * i + 0.04, duration: 0.25 }
                    }
                  >
                    <a
                      href={link.href}
                      className={styles.menuLink}
                      data-active={active === link.label ? "true" : "false"}
                      onClick={(e) => go(link, e)}
                    >
                      {link.label}
                      {active === link.label ? (
                        <span className={styles.menuDot} style={{ background: accentColor }} />
                      ) : null}
                    </a>
                  </motion.li>
                ))}
                {cta ? (
                  <motion.li
                    initial={reduce ? false : { y: 8, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={
                      reduce
                        ? { duration: 0 }
                        : { delay: 0.03 * links.length + 0.06, duration: 0.25 }
                    }
                  >
                    <a
                      href={cta.href}
                      className={styles.menuCta}
                      style={{ background: accentColor }}
                    >
                      {cta.label}
                      <Icon name="arrows-arrow-up-right" className={styles.ctaIcon} size={16} aria-hidden="true" />
                    </a>
                  </motion.li>
                ) : null}
              </ul>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.nav>
    </div>
  );
}
