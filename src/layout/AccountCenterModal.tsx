import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { Avatar } from "@/components/arc/avatar/avatar";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import type { AccountPanelOverlay } from "./account/AccountOverlays";
import { CreditLedgerDialog } from "./CreditLedgerDialog";
import styles from "./AccountCenterModal.module.css";

export type AccountCenterTab = "usage" | AccountPanelOverlay;

type NavItem = {
  label: string;
  icon: string;
} & ({ tab: AccountCenterTab } | { to: string });

export type AccountCenterModalProps = {
  tab: AccountCenterTab | null;
  onTabChange: (next: AccountCenterTab | null) => void;
  /** Receives the element AccountOverlays renders its sections into. */
  onHostChange: (host: HTMLElement | null) => void;
  /** A dialog is open on top of the panel, so Escape belongs to it. */
  covered: boolean;
  points: string;
  user: { name: string; avatar?: string; plan: string };
  onSignOut: () => void;
};

export function AccountCenterModal({
  tab,
  onTabChange,
  onHostChange,
  covered,
  points,
  user,
  onSignOut,
}: AccountCenterModalProps) {
  const { t, locale } = useLocale();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const zh = locale.startsWith("zh");
  const open = tab !== null;
  const navRef = useRef<HTMLElement>(null);

  // On phones the nav is a horizontal strip, so the active item can start off-screen.
  useEffect(() => {
    navRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [tab]);

  useEffect(() => {
    if (!open || covered) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) onTabChange(null);
    };
    // On document, like the dialogs above: a window listener re-added mid-event would catch the same Escape.
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, covered, onTabChange]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  const groups: { title: string; items: NavItem[] }[] = [
    {
      title: zh ? "账号" : "Account",
      items: [
        { tab: "settings", label: t.account.settings, icon: "tools-settings" },
        { tab: "watermark", label: t.account.watermark, icon: "tools-sparkles" },
        { to: "/personal-center", label: t.account.profile, icon: "indicators-circle-user" },
      ],
    },
    {
      title: zh ? "积分与会员" : "Credits & membership",
      items: [
        { tab: "usage", label: zh ? "使用记录" : "Usage history", icon: "metrics-activity" },
        { tab: "orders", label: t.account.orders, icon: "documents-file-text" },
        { tab: "invite", label: t.account.invite, icon: "money-gift" },
        { to: "/points", label: zh ? "积分超市" : "Points Store", icon: "other-shopping-bag" },
        { to: "/vip", label: t.top.vip, icon: "tools-crown" },
      ],
    },
    {
      title: zh ? "帮助" : "Help",
      items: [
        { tab: "feedback", label: t.account.feedback, icon: "messaging-message-square" },
        { tab: "support", label: t.account.support, icon: "messaging-headset" },
      ],
    },
  ];
  const current = groups.flatMap((group) => group.items).find((item) => "tab" in item && item.tab === tab);
  const close = () => onTabChange(null);
  const title = zh ? "账户中心" : "Account center";

  return createPortal(
    <div className={styles.backdrop} onClick={close}>
      <div
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <aside className={styles.sidebar}>
          <div className={styles.profile}>
            <Avatar name={user.name} src={user.avatar} size="md" />
            <span className={styles.profileText}>
              <strong>{user.name}</strong>
              <span>{user.plan}</span>
            </span>
          </div>
          <nav ref={navRef} className={styles.nav} aria-label={title}>
            {groups.map((group) => (
              <div key={group.title} className={styles.navGroup}>
                <div className={styles.navGroupLabel}>{group.title}</div>
                {group.items.map((item) => {
                  const active = "tab" in item && item.tab === tab;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      className={`${styles.navItem} ${active ? styles.navItemActive : ""}`}
                      aria-current={active ? "page" : undefined}
                      onClick={() => {
                        if ("tab" in item) {
                          onTabChange(item.tab);
                          return;
                        }
                        close();
                        navigate(item.to);
                      }}
                    >
                      {active ? (
                        <motion.span
                          layoutId="account-center-active"
                          className={styles.navGlider}
                          transition={reducedMotion ? { duration: 0 } : { type: "spring", duration: 0.35, bounce: 0.12 }}
                          aria-hidden="true"
                        />
                      ) : null}
                      <UseAnimIcon name={item.icon} size={16} hoverPlay={false} aria-hidden="true" />
                      <span className={styles.navItemText}>{item.label}</span>
                      {"to" in item ? (
                        <UseAnimIcon
                          name="arrows-arrow-up-right"
                          size={12}
                          hoverPlay={false}
                          className={styles.navLeave}
                          aria-hidden="true"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>

          <button
            type="button"
            className={styles.signOutBtn}
            onClick={() => {
              close();
              onSignOut();
            }}
          >
            <UseAnimIcon name="identity-log-out" size={15} hoverPlay={false} aria-hidden="true" />
            <span>{t.userMenu.signOut}</span>
          </button>
        </aside>

        <section className={styles.main}>
          <header className={styles.mainHead}>
            <h2 className={styles.mainTitle}>{current?.label}</h2>
            <button type="button" className={styles.closeBtn} aria-label={t.userMenu.close} onClick={close}>
              <UseAnimIcon name="indicators-x" size={15} aria-hidden="true" />
            </button>
          </header>

          <div key={tab} className={styles.mainBody}>
            {tab === "usage" ? (
              <CreditLedgerDialog
                open
                embedded
                points={points}
                onClose={close}
                onOpenVip={() => navigate("/vip")}
              />
            ) : (
              <div ref={onHostChange} className={styles.host} />
            )}
          </div>
        </section>
      </div>
    </div>,
    document.body,
  );
}
