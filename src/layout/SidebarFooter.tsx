import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import type { MessageTree } from "@/i18n/messages";
import styles from "./SidebarFooter.module.css";

interface SocialItem {
  id: "wechatOfficial" | "wechatGroup" | "xiaohongshu" | "douyin";
  icon: "messaging-message-circle" | "identity-users" | "tools-star" | "playback-play";
}

const SOCIAL_ITEMS: SocialItem[] = [
  { id: "wechatOfficial", icon: "messaging-message-circle" },
  { id: "wechatGroup", icon: "identity-users" },
  { id: "xiaohongshu", icon: "tools-star" },
  { id: "douyin", icon: "playback-play" },
];

// 社交媒体入口：悬停或点击在按钮右侧弹出渠道列表（portal，避免被侧栏裁切）。
function SocialMenu({ footer, collapsed }: { footer: MessageTree["footer"]; collapsed: boolean }) {
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<{ left: number; bottom: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);

  const place = useCallback(() => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    setAnchor({ left: rect.right + 8, bottom: window.innerHeight - rect.bottom });
  }, []);

  const show = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    place();
    setOpen(true);
  }, [place]);

  const hideSoon = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), 140);
  }, []);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!buttonRef.current?.contains(target) && !menuRef.current?.contains(target)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("resize", place);
    };
  }, [open, place]);

  const menuStyle: CSSProperties | undefined = anchor ? { left: anchor.left, bottom: anchor.bottom } : undefined;

  return (
    <div onMouseEnter={show} onMouseLeave={hideSoon}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.link}
        aria-label={footer.social}
        aria-haspopup="menu"
        aria-expanded={open}
        data-open={open || undefined}
        onClick={show}
      >
        <UseAnimIcon name="messaging-message-square" size={16} aria-hidden="true" />
        {!collapsed ? <span>{footer.social}</span> : null}
      </button>

      {open && anchor
        ? createPortal(
            <div
              ref={menuRef}
              role="menu"
              aria-label={footer.social}
              className={styles.menu}
              style={menuStyle}
              onMouseEnter={show}
              onMouseLeave={hideSoon}
            >
              {SOCIAL_ITEMS.map((item) => (
                <button key={item.id} type="button" role="menuitem" className={styles.menuItem} onClick={() => setOpen(false)}>
                  <UseAnimIcon name={item.icon} size={16} aria-hidden="true" />
                  {footer.socialItems[item.id]}
                </button>
              ))}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

export function SidebarFooter({ footer, collapsed }: { footer: MessageTree["footer"]; collapsed: boolean }) {
  return (
    <div className={styles.root}>
      <SocialMenu footer={footer} collapsed={collapsed} />
    </div>
  );
}
