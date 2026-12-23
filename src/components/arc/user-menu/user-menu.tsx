"use client";

import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties, FocusEvent, KeyboardEvent, MouseEvent, PointerEvent, ReactNode, Ref } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { PanInfo, Transition, Variants } from "motion/react";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { Avatar } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { motionTokens } from "../lib/motion-tokens";
import styles from "./user-menu.module.css";

export type UserStatus = "available" | "busy" | "away";
export type ThemePreference = "light" | "dark" | "system";

export type UserMenuLabels = {
  /** Sheet drawer title (compact / mobile). */
  title?: string;
  /** Close control on the sheet drawer. */
  close?: string;
  status?: string;
  theme?: string;
  available?: string;
  busy?: string;
  away?: string;
  light?: string;
  dark?: string;
  system?: string;
  signOut?: string;
  signingOut?: string;
  menuAria?: string;
  editName?: string;
  copyId?: string;
  copiedId?: string;
  switchIdentity?: string;
  personalAccount?: string;
  createTeam?: string;
  createTeamHint?: string;
  personalTag?: string;
  personalSpace?: string;
  switchTenant?: string;
  teamTag?: string;
  teamSection?: string;
  tenantSection?: string;
  currentTenant?: string;
  personalUuid?: string;
  teamUuid?: string;
};

/** Statuses in menu order. Each one has its own dot shape as well as color: solid, barred, or hollow. */
export const userStatuses: { value: UserStatus; label: string }[] = [
  { value: "available", label: "Available" },
  { value: "busy", label: "Busy" },
  { value: "away", label: "Away" },
];

const themeIcons: Record<ThemePreference, ReactNode> = {
  light: <UseAnimIcon name="nature-sun" size={14} hoverPlay aria-hidden="true" />,
  dark: <UseAnimIcon name="nature-moon" size={14} hoverPlay aria-hidden="true" />,
  system: <UseAnimIcon name="gadgets-laptop" size={14} hoverPlay aria-hidden="true" />,
};

export interface UserMenuUser {
  name: string;
  /** Stable account id shown under the name (truncated in the header). */
  userId: string;
  /** @deprecated Prefer `userId`. Kept for older call sites. */
  email?: string;
  plan?: string;
  avatarSrc?: string;
  avatarSrcSet?: string;
  /** Small badge image overlaid on the avatar corner (e.g. creator rank). */
  badgeSrc?: string;
  badgeAlt?: string;
}
/** A tenant the user can act as: their personal account or a team. Each one has its own UUID. */
export interface UserMenuTenant {
  id: string;
  name: string;
  kind: "personal" | "team" | "tenant";
  /** Shown under the name for teams, e.g. "管理员". */
  role?: string;
}
/** `children` turns the row into a second-level dropdown (a flyout beside the panel, or an inline list in the mobile sheet). */
export interface UserMenuItem {
  label: string;
  icon?: ReactNode;
  keys?: string[];
  group?: string;
  onSelect?: () => void;
  children?: UserMenuItem[];
  /** Second level only: text to read, such as an address, instead of a row to press. */
  note?: boolean;
}
export interface UserMenuPoints {
  title: string;
  icon?: ReactNode;
  total: number;
  used: number;
}
/** Membership summary card under the identity header (plan, upgrade, remaining points, expiry). */
export interface UserMenuMembership {
  /** Paid members show their plan and expiry date; free users see a benefit hint instead. Defaults to paid. */
  paid?: boolean;
  plan: string;
  planIcon?: ReactNode;
  upgradeLabel: string;
  onUpgrade?: () => void;
  /** Points summary: the bar shows what is left, with total and used beside it. */
  points: UserMenuPoints;
  /** e.g. "有效期至" (paid only) */
  expiresKey: string;
  /** Right value, e.g. "2026-12-27" (paid only). */
  expiresValue: string;
  expiresIcon?: ReactNode;
  /** Benefit hint shown in the expiry row for free users, e.g. "开通会员，解锁更多积分与权益". */
  freeHint?: string;
}

/**
 * The account menu behind a person's photo in an app's top bar. It holds a compact identity header, membership card,
 * account destinations, an optional theme switch, and sign out. On screens narrower than 640px it opens as a right drawer.
 * Theme and status choices keep the menu open; everything else closes it and returns focus to the trigger.
 * When `onSignOut` returns a promise, the item shows its progress and the menu closes once it settles.
 */
export interface UserMenuProps {
  user: UserMenuUser;
  /** Presence status. Passing `status` or `onStatusChange` shows the presence dot and an inline status switch. */
  status?: UserStatus;
  defaultStatus?: UserStatus;
  onStatusChange?: (status: UserStatus) => void;
  theme?: ThemePreference;
  defaultTheme?: ThemePreference;
  /** Reports the choice. Applying it to the page is up to the app. */
  onThemeChange?: (theme: ThemePreference) => void;
  /** Shows the inline light, dark, and system switch. */
  showTheme?: boolean;
  /** Account destinations with optional shortcut hints, such as ["⌘", ","]. */
  items?: UserMenuItem[];
  /** Membership card between the header and the item list. */
  membership?: UserMenuMembership;
  onEditName?: () => void;
  onCopyId?: (userId: string) => void;
  /** Opens the identity switcher to the left of the account menu. */
  onSwitchIdentity?: () => void;
  /** Closes the menu on presses outside it. Set to false to keep it open until the trigger is pressed again. Defaults to true. */
  dismissOnOutsidePress?: boolean;
  /** Personal account first, then teams. The header shows the active tenant's UUID. */
  tenants?: UserMenuTenant[];
  activeTenantId?: string;
  /** Fired when a tenant is picked from the identity switcher. */
  onTenantChange?: (tenant: UserMenuTenant) => void;
  /** Fired from the identity panel’s “Create team” action. */
  onCreateTeam?: () => void;
  onSignOut?: () => void | Promise<unknown>;
  signOutKeys?: string[];
  align?: "start" | "center" | "end";
  /** `side` opens the panel beside the nearest `<aside>` (bottom-aligned to the trigger) instead of above or below it. */
  placement?: "auto" | "side";
  /** Shows the name and a chevron beside the avatar from 640px up. */
  showName?: boolean;
  /** With `showName`: also show the account / team id under the name in the trigger. */
  showId?: boolean;
  /** With `showName`: show the trailing chevron (default true). */
  showChevron?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Renders the desktop panel in a portal on the body. Pass false to keep it inside the trigger's wrapper. */
  portal?: boolean;
  /** The trigger button, for returning focus after the menu is swapped out. */
  ref?: Ref<HTMLButtonElement>;
  className?: string;
  labels?: UserMenuLabels;
}

type Highlight = { top: number; height: number; tone?: string; glide: boolean };
type OpenReason = "first" | "last" | "pointer" | null;

/* Match AppShell phone chrome + Duo inner landscape so the account menu becomes a sheet. */
const compactQuery =
  "(max-width: 860px), (hover: none) and (pointer: coarse) and (min-width: 940px) and (max-width: 970px) and (max-height: 720px)";
const subscribeCompact = (change: () => void) => {
  const query = window.matchMedia(compactQuery);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
};
const subscribeNothing = () => () => {};
const enter = [...motionTokens.ease.enter] as [number, number, number, number];
const standard = [...motionTokens.ease.standard] as [number, number, number, number];
const exitEase = [0.4, 0, 1, 1] as [number, number, number, number];

/** The panel grows out of the trigger on a critically damped spring; rows follow a beat later. Closing is a short fade. */
const panelMotion: Variants = {
  closed: { opacity: 0, scale: .94 },
  open: { opacity: 1, scale: 1, transition: { type: "spring", visualDuration: .3, bounce: 0, opacity: { duration: motionTokens.duration.fast, ease: enter }, delayChildren: .03, staggerChildren: .016 } },
  exit: { opacity: 0, scale: .97, transition: { duration: motionTokens.duration.instant, ease: exitEase } },
};
const sheetMotion: Variants = {
  closed: { x: "100%" },
  open: { x: 0, transition: { ...motionTokens.spring.smooth, visualDuration: .36, delayChildren: .06, staggerChildren: .02 } },
  exit: { x: "100%", transition: { duration: motionTokens.duration.standard, ease: exitEase } },
};
const stillMotion: Variants = { closed: { opacity: 0 }, open: { opacity: 1, transition: { duration: motionTokens.duration.instant } }, exit: { opacity: 0, transition: { duration: motionTokens.duration.instant } } };
const rowMotion: Variants = { closed: { opacity: 0, y: 3 }, open: { opacity: 1, y: 0, transition: { duration: motionTokens.duration.standard, ease: enter } } };

/** A presence mark that morphs between statuses: the color crossfades while a hole opens for away and a bar slides in for busy. */
export function PresenceDot({ status, className }: { status: UserStatus | "offline"; className?: string }) {
  return <span className={[styles.dot, className].filter(Boolean).join(" ")} data-status={status} aria-hidden="true" />;
}


function Face({ user, status, size }: { user: UserMenuUser; status?: UserStatus; size: "sm" | "md" | "lg" }) {
  const avatarSize = size === "lg" ? "lg" : "md";
  return <span className={styles.face} data-size={size}>
    <Avatar name={user.name} src={user.avatarSrc} size={avatarSize} className={styles.avatar} />
    {user.badgeSrc && (
      // eslint-disable-next-line @next/next/no-img-element -- badge artwork is an external asset URL from the product.
      <img className={styles.badge} src={user.badgeSrc} alt={user.badgeAlt ?? ""} title={user.badgeAlt} decoding="async" draggable={false} />
    )}
    {status && <PresenceDot status={status} />}
  </span>;
}

/** Changing text rises out of a small blur while the old text lifts away. */
function Rise({ text, reduced }: { text: string; reduced: boolean }) {
  return <AnimatePresence mode="popLayout" initial={false}>
    <motion.span key={text} className={styles.rise} initial={reduced ? { opacity: 0 } : { opacity: 0, y: "0.35em", filter: `blur(${motionTokens.blur.subtle}px)` }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: "-0.35em", filter: `blur(${motionTokens.blur.subtle}px)`, transition: { duration: motionTokens.duration.fast, ease: standard } }}
      transition={reduced ? { duration: 0 } : { duration: motionTokens.duration.standard, ease: enter }}>{text}</motion.span>
  </AnimatePresence>;
}

function Keys({ keys }: { keys: string[] }) {
  return <kbd className={styles.keys} aria-hidden="true">{keys.map((key, index) => <kbd key={`${key}-${index}`} className={styles.key}>{key}</kbd>)}</kbd>;
}

/** A compact inline switch. It is one stop in the menu: up and down pass over it, left and right choose within it. */
function Segmented<T extends string>({ label, icon, value, options, onChange, variants }: { label: string; icon: ReactNode; value: T; options: { value: T; label: string; icon: ReactNode }[]; onChange: (value: T) => void; variants?: Variants }) {
  const index = Math.max(0, options.findIndex(option => option.value === value));
  return <motion.div className={styles.row} data-stop="group" data-label={label} variants={variants}>
    <span className={styles.icon} aria-hidden="true">{icon}</span>
    <span className={styles.rowLabel} aria-hidden="true">{label}</span>
    <div className={styles.segments} role="group" aria-label={label} style={{ "--index": index, "--count": options.length } as CSSProperties}>
      <span className={styles.thumb} aria-hidden="true" />
      {options.map(option => <button key={option.value} type="button" role="menuitemradio" tabIndex={-1} aria-checked={option.value === value} aria-label={option.label} title={option.label}
        className={styles.segment} onClick={() => onChange(option.value)}>{option.icon}</button>)}
    </div>
  </motion.div>;
}

const getStops = (root: HTMLElement | null) => Array.from(root?.querySelectorAll<HTMLElement>("[data-stop]") ?? []);
function focusStop(stop: HTMLElement | undefined) {
  if (!stop) return;
  const target = stop.dataset.stop === "group" ? stop.querySelector<HTMLElement>('[aria-checked="true"]') ?? stop.querySelector<HTMLElement>("button") : stop;
  target?.focus({ preventScroll: true });
}

export function UserMenu({ user, status: statusProp, defaultStatus = "available", onStatusChange, theme: themeProp, defaultTheme = "system", onThemeChange, showTheme = true, items = [], membership, onCopyId, onSwitchIdentity, tenants, activeTenantId, onTenantChange, dismissOnOutsidePress = true, onCreateTeam, onSignOut, signOutKeys, align = "end", placement = "auto", showName = false, showId = false, showChevron = true, open: openProp, defaultOpen = false, onOpenChange, portal = true, ref, className, labels }: UserMenuProps) {
  const L = {
    title: labels?.title ?? "Account",
    close: labels?.close ?? "Close account menu",
    status: labels?.status ?? "Status",
    theme: labels?.theme ?? "Theme",
    available: labels?.available ?? "Available",
    busy: labels?.busy ?? "Busy",
    away: labels?.away ?? "Away",
    light: labels?.light ?? "Light",
    dark: labels?.dark ?? "Dark",
    system: labels?.system ?? "System",
    signOut: labels?.signOut ?? "Sign out",
    signingOut: labels?.signingOut ?? "Signing out",
    menuAria: labels?.menuAria ?? "Account menu, {name}",
    editName: labels?.editName ?? "Edit name",
    copyId: labels?.copyId ?? "Copy ID",
    copiedId: labels?.copiedId ?? "Copied",
    switchIdentity: labels?.switchIdentity ?? "Switch identity",
    personalAccount: labels?.personalAccount ?? "Personal account",
    createTeam: labels?.createTeam ?? "Create team",
    createTeamHint: labels?.createTeamHint ?? "Start a new collaboration space",
    personalTag: labels?.personalTag ?? "Personal",
    personalSpace: labels?.personalSpace ?? "Personal space",
    switchTenant: labels?.switchTenant ?? "Switch tenant",
    teamTag: labels?.teamTag ?? "Team",
    teamSection: labels?.teamSection ?? "Teams",
    tenantSection: labels?.tenantSection ?? "Tenants",
    currentTenant: labels?.currentTenant ?? "Current tenant",
    personalUuid: labels?.personalUuid ?? "Personal UUID",
    teamUuid: labels?.teamUuid ?? "Team UUID",
  };
  // Identity switch shows the personal account. Tenant switch lists personal space and teams.
  const canSwitchIdentity = onSwitchIdentity !== undefined || (tenants?.length ?? 0) > 0;
  const canSwitchTenant = (tenants?.length ?? 0) > 0 && onTenantChange !== undefined;
  const tenantList: UserMenuTenant[] = tenants?.length ? tenants : [{ id: user.userId, name: user.name, kind: "personal" }];
  const activeTenant = tenantList.find((tenant) => tenant.id === activeTenantId) ?? tenantList[0];
  const personalTenants = tenantList.filter((tenant) => tenant.kind === "personal");
  const teamTenants = tenantList.filter((tenant) => tenant.kind === "team");
  const spaceTenants = tenantList.filter((tenant) => tenant.kind === "tenant");
  // With tenants, the UUID follows the active tenant so personal and team IDs stay distinct.
  const accountId = tenants?.length ? activeTenant.id : (user.userId || user.email || "");
  const headerKind = tenants?.length ? activeTenant.kind : "personal";
  // The tenant button always shows one of the tenants listed in its dropdown (default: first tenant).
  // Identity switching (personal / team) only changes the header, not this value.
  const tenantChoice = spaceTenants.find((tenant) => tenant.id === activeTenant.id) ?? spaceTenants[0];
  const activeTenantLabel = tenantChoice?.name ?? L.personalSpace;
  const [copied, setCopied] = useState(false);
  const statusOptions = [
    { value: "available" as const, label: L.available },
    { value: "busy" as const, label: L.busy },
    { value: "away" as const, label: L.away },
  ];
  const themeOptions = [
    { value: "light" as const, label: L.light, icon: themeIcons.light },
    { value: "dark" as const, label: L.dark, icon: themeIcons.dark },
    { value: "system" as const, label: L.system, icon: themeIcons.system },
  ];
  const resolveStatusLabel = (value: UserStatus) =>
    statusOptions.find((option) => option.value === value)?.label ?? value;
  const id = useId();
  const menuId = `${id}-menu`;
  const triggerId = `${id}-trigger`;
  const reduced = !!useReducedMotion();
  const hydrated = useSyncExternalStore(subscribeNothing, () => true, () => false);
  const compact = useSyncExternalStore(subscribeCompact, () => window.matchMedia(compactQuery).matches, () => false);
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const [innerStatus, setInnerStatus] = useState(defaultStatus);
  const [innerTheme, setInnerTheme] = useState(defaultTheme);
  const [signingOut, setSigningOut] = useState(false);
  const [flyoutKind, setFlyoutKind] = useState<"identity" | "tenant" | null>(null);
  /** Label of the row whose second-level dropdown is open, plus where the flyout hangs (distance from the panel bottom). */
  const [sub, setSub] = useState<{ label: string; bottom: number } | null>(null);
  const subRef = useRef<HTMLDivElement>(null);
  const identityOpen = flyoutKind === "identity";
  const tenantOpen = flyoutKind === "tenant";
  const flyoutOpen = flyoutKind !== null;
  const [highlight, setHighlight] = useState<Highlight | null>(null);
  /** Only pointer moves glide the highlight; keyboard moves land instantly. */
  const pointerMove = useRef(false);
  const open = openProp ?? innerOpen;
  const showStatus = statusProp !== undefined || onStatusChange !== undefined;
  const status = statusProp ?? innerStatus;
  const theme = themeProp ?? innerTheme;
  const rootRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const reason = useRef<OpenReason>(null);
  const typed = useRef({ text: "", timer: 0 });
  const mounted = useRef(true);
  const pending = useRef(false);
  const sheet = hydrated && compact;
  const inline = !portal && !sheet;

  useEffect(() => { mounted.current = true; const current = typed.current; return () => { mounted.current = false; window.clearTimeout(current.timer); }; }, []);

  function setTriggerRef(node: HTMLButtonElement | null) {
    triggerRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) (ref as { current: HTMLButtonElement | null }).current = node;
  }

  function setOpen(next: boolean, why: OpenReason = null) {
    reason.current = next ? why : null;
    if (next) setSigningOut(pending.current);
    else { setFlyoutKind(null); setSub(null); }
    setHighlight(null);
    setInnerOpen(next);
    onOpenChange?.(next);
  }
  function close(returnFocus: boolean) {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus({ preventScroll: true });
  }

  // Focus moves in only when a person opened the menu, so a menu that starts open never steals focus or scrolls the page.
  useEffect(() => {
    if (!open) return;
    const why = reason.current;
    reason.current = null;
    if (!why) return;
    const frame = requestAnimationFrame(() => {
      const stops = getStops(listRef.current);
      if (why === "first") focusStop(stops[0]);
      else if (why === "last") focusStop(stops.at(-1));
      else surfaceRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [open, sheet]);

  // The panel is placed against the trigger and scales from the avatar's center, flipping above when there is no room below.
  // When the identity flyout is open, keep enough room on the left so it sits beside the menu.
  useLayoutEffect(() => {
    if (!open || sheet) return;
    const place = () => {
      const panel = surfaceRef.current, trigger = triggerRef.current;
      if (!panel || !trigger) return;
      const rect = trigger.getBoundingClientRect();
      const width = panel.offsetWidth, height = panel.offsetHeight;
      const flyout = flyoutOpen ? panel.querySelector<HTMLElement>(`.${styles.identityFlyout}`) : null;
      const sideGap = flyoutOpen ? (flyout?.offsetWidth ?? 360) + 12 : 0;
      let left: number, top: number;
      if (inline) {
        const root = rootRef.current?.getBoundingClientRect();
        left = (root?.left ?? 0) + panel.offsetLeft;
        top = (root?.top ?? 0) + panel.offsetTop;
      } else {
        if (placement === "side") {
          const edge = trigger.closest("aside")?.getBoundingClientRect().right ?? rect.right;
          left = Math.min(Math.max(12 + sideGap, edge + 8), window.innerWidth - width - 12);
          top = Math.max(12, Math.min(rect.bottom - height, window.innerHeight - height - 12));
          panel.style.left = `${left}px`;
          panel.style.top = `${top}px`;
          panel.style.setProperty("--origin-x", "0px");
          panel.style.setProperty("--origin-y", `${Math.max(0, Math.min(height, rect.top + rect.height / 2 - top))}px`);
          return;
        }
        const wanted = align === "start" ? rect.left : align === "center" ? rect.left + rect.width / 2 - width / 2 : rect.right - width;
        left = Math.min(Math.max(12 + sideGap, wanted), window.innerWidth - width - 12);
        const below = rect.bottom + 8;
        top = below + height > window.innerHeight - 12 && rect.top - 8 - height > 12 ? rect.top - 8 - height : below;
        panel.style.left = `${left}px`;
        panel.style.top = `${top}px`;
      }
      const faceCenter = rect.left + Math.min(rect.width, 40) / 2;
      const originX = align === "end" && rect.width > 40 ? rect.right - 20 - left : faceCenter - left;
      panel.style.setProperty("--origin-x", `${Math.min(Math.max(0, originX), width)}px`);
      panel.style.setProperty("--origin-y", top < rect.top ? `${height}px` : "0px");
    };
    place();
    if (inline) return;
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => { window.removeEventListener("resize", place); window.removeEventListener("scroll", place, true); };
  }, [open, sheet, inline, align, placement, flyoutOpen]);

  // Outside presses close the panel when `dismissOnOutsidePress` is on. The sheet has its own scrim.
  useEffect(() => {
    if (!open || sheet || !dismissOnOutsidePress) return;
    const onPointerDown = (event: globalThis.PointerEvent) => {
      const target = event.target as Node;
      if (surfaceRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      reason.current = null;
      setHighlight(null);
      setFlyoutKind(null);
      setInnerOpen(false);
      onOpenChange?.(false);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [open, sheet, onOpenChange, dismissOnOutsidePress]);

  // The page behind the sheet stays put.
  useEffect(() => {
    if (!open || !sheet) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => { root.style.overflow = previous; };
  }, [open, sheet]);

  function changeStatus(value: UserStatus) { setInnerStatus(value); onStatusChange?.(value); }
  function changeTheme(value: ThemePreference) { setInnerTheme(value); onThemeChange?.(value); }

  function signOut() {
    if (pending.current) return;
    const result = onSignOut?.();
    if (!result || typeof result.then !== "function") { close(true); return; }
    // Async sign out keeps the menu open with its progress on the item, then closes once it settles.
    pending.current = true;
    setSigningOut(true);
    const done = () => { pending.current = false; if (mounted.current) close(false); };
    result.then(done, done);
  }

  function copyId() {
    if (!accountId) return;
    const finish = () => {
      setCopied(true);
      window.setTimeout(() => { if (mounted.current) setCopied(false); }, 1200);
    };
    if (onCopyId) {
      onCopyId(accountId);
      finish();
      return;
    }
    void navigator.clipboard?.writeText(accountId).then(finish, finish);
  }

  function switchIdentity() {
    setFlyoutKind((current) => {
      if (current === "identity") return null;
      onSwitchIdentity?.();
      return "identity";
    });
  }
  function switchTenant() {
    setFlyoutKind((current) => (current === "tenant" ? null : "tenant"));
  }

  function selectTenant(tenant: UserMenuTenant) {
    setFlyoutKind(null);
    onTenantChange?.(tenant);
  }
  function createTeam() {
    setFlyoutKind(null);
    close(true);
    onCreateTeam?.();
  }

  function openSub(item: UserMenuItem, row: HTMLElement, focusFirst = false) {
    const panel = surfaceRef.current;
    if (!panel) return;
    const p = panel.getBoundingClientRect(), r = row.getBoundingClientRect();
    setSub({ label: item.label, bottom: Math.max(0, p.bottom - r.bottom - 1) });
    if (focusFirst) requestAnimationFrame(() => subRef.current?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true }));
  }
  function closeSub(refocus: HTMLElement | null = null) {
    setSub(null);
    refocus?.focus({ preventScroll: true });
  }
  function onSubKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const buttons = Array.from(subRef.current?.querySelectorAll<HTMLElement>("button") ?? []);
    const index = buttons.indexOf(document.activeElement as HTMLElement);
    const go = (to: HTMLElement | undefined) => { event.preventDefault(); event.stopPropagation(); to?.focus({ preventScroll: true }); };
    if (event.key === "ArrowDown") return go(buttons[(index + 1) % buttons.length]);
    if (event.key === "ArrowUp") return go(buttons[index <= 0 ? buttons.length - 1 : index - 1]);
    if (event.key === "ArrowRight" || event.key === "Escape") {
      event.preventDefault(); event.stopPropagation();
      const parent = listRef.current?.querySelector<HTMLElement>(`[data-label="${CSS.escape(sub?.label ?? "")}"]`);
      closeSub(parent ?? null);
    }
  }

  function onListFocus(event: FocusEvent<HTMLDivElement>) {
    const stop = event.target instanceof HTMLElement ? event.target.closest<HTMLElement>("[data-stop]") : null;
    if (!stop) { setHighlight(null); return; }
    setHighlight(current => ({ top: stop.offsetTop, height: stop.offsetHeight, tone: stop.dataset.tone, glide: current !== null && pointerMove.current }));
  }

  // Focus follows a mouse or pen, so the keyboard carries on from wherever the pointer left the highlight.
  function onItemPointerMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "touch") return;
    pointerMove.current = true;
    if (document.activeElement !== event.currentTarget) event.currentTarget.focus({ preventScroll: true });
  }
  // The inline switches are not rows, so the pointer over them releases the highlight instead of dragging it along.
  function onListPointerMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "touch" || !highlight) return;
    const group = event.target instanceof HTMLElement ? event.target.closest<HTMLElement>('[data-stop="group"]') : null;
    if (!group || group.contains(document.activeElement)) return;
    setHighlight(null);
    surfaceRef.current?.focus({ preventScroll: true });
  }
  function onListPointerLeave(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "touch") return;
    setHighlight(null);
    surfaceRef.current?.focus({ preventScroll: true });
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    pointerMove.current = false;
    const stops = getStops(listRef.current);
    const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const current = active?.closest<HTMLElement>("[data-stop]") ?? null;
    const index = current ? stops.indexOf(current) : -1;
    const step = (to: HTMLElement | undefined) => { event.preventDefault(); focusStop(to); };
    switch (event.key) {
      case "ArrowDown": return step(stops[(index + 1) % stops.length]);
      case "ArrowUp": return step(stops[index <= 0 ? stops.length - 1 : index - 1]);
      case "Home": return step(stops[0]);
      case "End": return step(stops.at(-1));
      case "Escape":
        event.preventDefault();
        if (flyoutOpen) { setFlyoutKind(null); return; }
        return close(true);
      case "Tab": event.preventDefault(); return close(true);
      case "ArrowLeft": case "ArrowRight": {
        if (current?.dataset.stop !== "group") return;
        event.preventDefault();
        const segments = Array.from(current.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]'));
        const at = Math.max(0, segments.findIndex(segment => segment.getAttribute("aria-checked") === "true"));
        const next = segments[(at + (event.key === "ArrowRight" ? 1 : -1) + segments.length) % segments.length];
        next?.focus({ preventScroll: true });
        next?.click();
        return;
      }
    }
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey || event.key === " ") return;
    // Typeahead: letters jump to the next row whose label starts with what was typed.
    const memory = typed.current;
    window.clearTimeout(memory.timer);
    memory.text += event.key.toLowerCase();
    memory.timer = window.setTimeout(() => { memory.text = ""; }, 500);
    const ordered = [...stops.slice(index + 1), ...stops.slice(0, index + 1)];
    const search = memory.text.length > 1 && current?.dataset.label?.toLowerCase().startsWith(memory.text) ? [current] : ordered;
    const match = search.find(stop => stop.dataset.label?.toLowerCase().startsWith(memory.text));
    if (match) step(match);
  }

  function onTriggerClick(event: MouseEvent<HTMLButtonElement>) {
    if (open) { close(false); return; }
    setOpen(true, event.detail === 0 ? "first" : "pointer");
  }
  function onTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    setOpen(true, event.key === "ArrowDown" ? "first" : "last");
  }

  function onDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x > 72 || info.velocity.x > 420) close(true);
  }

  const glide: Transition = highlight?.glide && !reduced ? motionTokens.spring.snappy : { duration: 0 };
  const row = reduced ? undefined : rowMotion;
  const menuProps = { id: menuId, role: "menu", "aria-labelledby": triggerId, tabIndex: -1, onKeyDown };

  const pointsTotal = membership?.points.total ?? 0;
  const pointsLeft = Math.max(0, pointsTotal - (membership?.points.used ?? 0));
  const pointsRatio = pointsTotal > 0 ? Math.min(1, pointsLeft / pointsTotal) : 0;
  const formatPoints = (value: number) => value.toLocaleString("en-US");
  /** Below this share of the allowance the bar switches to the warning colour. */
  const LOW_POINTS_RATIO = 0.2;
  const paid = membership?.paid !== false;

  const renderChildren = (children: UserMenuItem[]) => children.map((child, index) => (
    <Fragment key={child.label}>
      {index > 0 && child.group !== children[index - 1].group && <div className={styles.separator} role="separator" />}
      {child.note ? <p className={styles.subNote}>{child.label}</p> : (
        <button type="button" role="menuitem" tabIndex={-1} className={styles.item} data-label={child.label} onClick={() => { close(true); child.onSelect?.(); }}>
          {child.icon && <span className={styles.icon} aria-hidden="true">{child.icon}</span>}
          <span className={styles.itemLabel}>{child.label}</span>
        </button>
      )}
    </Fragment>
  ));

  const content = <>
    {canSwitchTenant && (
      <motion.div className={styles.tenantRow} variants={row}>
      {canSwitchTenant && (
        <button type="button" className={`${styles.switchBtn} ${styles.tenantBtn}`} title={L.switchTenant} aria-label={`${L.switchTenant}：${activeTenantLabel}`} aria-expanded={tenantOpen} tabIndex={-1} data-stop="item" data-label={L.switchTenant} onPointerMove={onItemPointerMove} onClick={switchTenant}>
          <UseAnimIcon name="identity-users" size={14} className={styles.tenantIcon} aria-hidden="true" />
          <span className={styles.tenantKey}>{L.currentTenant}</span>
          <span className={styles.tenantValue}>{activeTenantLabel}</span>
          <span className={styles.switchChevron} aria-hidden="true">
            <UseAnimIcon name="arrows-chevron-down" size={14} aria-hidden="true" />
          </span>
        </button>
      )}
      </motion.div>
    )}
    <motion.div className={styles.header} variants={row}>
      <Face user={user} status={showStatus ? status : undefined} size="lg" />
      <div className={styles.identity}>
        <div className={styles.nameRow}>
          <span className={styles.name}>{user.name}</span>
        </div>
        {accountId && (
          <div className={styles.idRow}>
            <span className={styles.userId} title={accountId}>{headerKind === "personal" ? L.personalUuid : L.teamUuid}</span>
            <button type="button" className={styles.iconBtn} title={copied ? L.copiedId : L.copyId} aria-label={copied ? L.copiedId : L.copyId} tabIndex={-1} data-stop="item" data-label={L.copyId} onPointerMove={onItemPointerMove} onClick={copyId}>
              <UseAnimIcon name={copied ? "indicators-check" : "code-copy"} size={13} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      {canSwitchIdentity && (
        <div className={styles.switchStack}>
          {canSwitchIdentity && (
            <button type="button" className={styles.switchBtn} title={L.switchIdentity} aria-label={L.switchIdentity} aria-expanded={identityOpen} tabIndex={-1} data-stop="item" data-label={L.switchIdentity} onPointerMove={onItemPointerMove} onClick={switchIdentity}>
              <span className={styles.switchLabel}>{L.switchIdentity}</span>
              <span className={styles.switchChevron} aria-hidden="true">
                <UseAnimIcon name="arrows-chevron-down" size={14} aria-hidden="true" />
              </span>
            </button>
          )}
        </div>
      )}
    </motion.div>

    {membership && (
      <motion.div className={styles.memberWrap} variants={row}>
        <div className={styles.memberCard}>
          {paid && (
          <div className={styles.memberSection}>
            <div className={styles.memberStats}>
              <div className={`${styles.memberStat} ${styles.memberStatRow}`}>
                <span className={styles.memberLabel}>{membership.points.icon}{membership.points.title}</span>
                <span className={styles.memberHeroValue}>{formatPoints(pointsLeft)}</span>
              </div>
            </div>
            <div className={styles.memberMeter}>
              <div className={styles.memberTrack} role="progressbar" aria-label={membership.points.title} aria-valuemin={0} aria-valuemax={membership.points.total} aria-valuenow={pointsLeft}>
                <span className={styles.memberFill} data-low={pointsRatio < LOW_POINTS_RATIO || undefined} style={{ width: `${pointsRatio * 100}%` }} />
              </div>
              <span className={styles.memberMeterValue}>{Math.round(pointsRatio * 100)}%</span>
            </div>
          </div>
          )}
          <div className={`${styles.memberSection} ${styles.memberGlow}`}>
            <div className={styles.memberTop}>
              <Badge size="sm" pill tone="neutral" icon={paid ? membership.planIcon : undefined} className={styles.planBadge}>
                {membership.plan}
              </Badge>
              <Button
                type="button"
                size="sm"
                variant="primary"
                tabIndex={-1}
                data-stop="item"
                data-label={membership.upgradeLabel}
                className={styles.upgradeBtn}
                onPointerMove={onItemPointerMove}
                onClick={() => { close(true); membership.onUpgrade?.(); }}
              >
                {membership.upgradeLabel}
              </Button>
            </div>
            {paid ? (
              <div className={styles.memberExpiry}>
                <span className={styles.memberLabel}>{membership.expiresIcon}{membership.expiresKey}</span>
                <span className={styles.memberDate}>{membership.expiresValue}</span>
              </div>
            ) : membership.freeHint ? (
              <div className={styles.memberExpiry}>
                <span className={styles.memberLabel}>{membership.freeHint}</span>
              </div>
            ) : null}
          </div>
        </div>
      </motion.div>
    )}

    <div ref={listRef} className={styles.list} onFocus={onListFocus} onPointerMove={onListPointerMove} onPointerLeave={onListPointerLeave}>
      <motion.span className={styles.highlight} data-tone={highlight?.tone} aria-hidden="true" initial={false}
        animate={highlight ? { y: highlight.top, height: highlight.height, opacity: 1 } : { opacity: 0 }}
        transition={{ default: glide, opacity: { duration: reduced ? 0 : motionTokens.duration.instant } }} />
      {items.length > 0 && items.map((item, idx) => {
        const prevGroup = idx > 0 ? items[idx - 1].group : undefined;
        const showDivider = idx > 0 && item.group !== prevGroup && (item.group !== undefined || prevGroup !== undefined);
        if (item.children?.length) {
          const subOpen = sub?.label === item.label;
          return (
            <Fragment key={item.label}>
              {showDivider && <div className={styles.separator} role="separator" />}
              <motion.button type="button" role="menuitem" tabIndex={-1} className={styles.item} data-stop="item" data-label={item.label} variants={row}
                aria-haspopup="menu" aria-expanded={subOpen} data-open={subOpen || undefined}
                onPointerMove={onItemPointerMove}
                onPointerEnter={(event) => { if (!sheet && event.pointerType !== "touch") openSub(item, event.currentTarget); }}
                onKeyDown={(event) => { if (event.key === "ArrowLeft" && !sheet) { event.preventDefault(); event.stopPropagation(); openSub(item, event.currentTarget, true); } }}
                onClick={(event) => (subOpen && sheet ? closeSub() : openSub(item, event.currentTarget, event.detail === 0))}>
                <span className={styles.icon} aria-hidden="true">{item.icon}</span>
                <span className={styles.itemLabel}>{item.label}</span>
                <UseAnimIcon name="arrows-chevron-left" size={14} className={`${styles.itemArrow} ${styles.subArrow}`} aria-hidden="true" />
              </motion.button>
              {subOpen && sheet && (
                <div className={styles.subInline} role="menu" aria-label={item.label}>
                  {renderChildren(item.children)}
                </div>
              )}
            </Fragment>
          );
        }
        return (
          <Fragment key={item.label}>
            {showDivider && <div className={styles.separator} role="separator" />}
            <motion.button type="button" role="menuitem" tabIndex={-1} className={styles.item} data-stop="item" data-label={item.label} variants={row}
              onPointerMove={onItemPointerMove} onPointerEnter={() => { if (sub) setSub(null); }} onClick={() => { close(true); item.onSelect?.(); }}>
              <span className={styles.icon} aria-hidden="true">{item.icon}</span>
              <span className={styles.itemLabel}>{item.label}</span>
              {item.keys && <Keys keys={item.keys} />}
              <UseAnimIcon name="arrows-chevron-right" size={14} className={styles.itemArrow} aria-hidden="true" />
            </motion.button>
          </Fragment>
        );
      })}
      {(showTheme || showStatus) && <>
        {items.length > 0 && <div className={styles.separator} role="separator" />}
        {showStatus && <Segmented label={L.status} icon={<PresenceDot status={status} />} value={status} onChange={changeStatus}
          options={statusOptions.map(option => ({ ...option, icon: <PresenceDot status={option.value} /> }))} variants={row} />}
        {showTheme && <Segmented label={L.theme} icon={<UseAnimIcon name="metrics-sliders-horizontal" size={15} hoverPlay aria-hidden="true" />} value={theme} onChange={changeTheme} options={themeOptions} variants={row} />}
      </>}
      {(items.length > 0 || showTheme || showStatus) && <div className={styles.separator} role="separator" />}
      <motion.button type="button" role="menuitem" tabIndex={-1} className={`${styles.item} ${styles.signOut}`} data-stop="item" data-tone="danger" data-label={L.signOut} variants={row}
        aria-busy={signingOut || undefined} onPointerMove={onItemPointerMove} onClick={signOut}>
        <span className={styles.icon} aria-hidden="true">{signingOut ? <UseAnimIcon name="schedule-refresh-cw" size={15} loop className={styles.spinner} aria-hidden="true" /> : <UseAnimIcon name="identity-log-out" size={15} hoverPlay aria-hidden="true" />}</span>
        <span className={styles.itemLabel}><Rise text={signingOut ? L.signingOut : L.signOut} reduced={reduced} /></span>
        {signOutKeys && <Keys keys={signOutKeys} />}
      </motion.button>
    </div>
    {!sheet && (() => {
      const parent = items.find((item) => item.label === sub?.label);
      if (!parent?.children?.length || !sub) return null;
      return <div ref={subRef} className={styles.subMenu} role="menu" aria-label={parent.label} style={{ bottom: sub.bottom }} onKeyDown={onSubKeyDown}>
        {renderChildren(parent.children)}
      </div>;
    })()}
  </>;

  // Trigger subtitle: the membership tier (personal) or the role in the team, not the raw account id.
  const triggerSub =
    headerKind === "personal" ? (membership?.plan ?? user.plan ?? accountId) : (activeTenant.role ?? L.teamTag);

  const renderTenantCard = (tenant: UserMenuTenant, selectedId: string = activeTenant.id) => {
    const active = tenant.id === selectedId;
    const isPersonal = tenant.kind === "personal";
    const subtitle = isPersonal ? (membership?.plan ?? user.plan ?? "") : (tenant.role ?? L.teamTag);
    return (
      <button key={tenant.id} type="button" className={styles.identityCard} title={tenant.id} data-active={active || undefined} aria-current={active || undefined}
        onClick={() => selectTenant(tenant)}>
        <Avatar name={tenant.name} src={isPersonal ? user.avatarSrc : undefined} size="md" />
        <span className={styles.identityMeta}>
          <span className={styles.identityTop}>
            <span className={styles.identityName}>{tenant.name}</span>
            {active && <UseAnimIcon name="indicators-check" size={14} className={styles.identityCheck} aria-hidden="true" />}
          </span>
          <span className={styles.identityPlan}>{subtitle}</span>
        </span>
      </button>
    );
  };

  const flyoutMotion = {
    initial: reduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: .97 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: reduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: .97 },
    transition: { duration: reduced ? motionTokens.duration.instant : motionTokens.duration.fast, ease: enter },
  };
  const createTeamFoot = onCreateTeam ? (
    <div className={styles.identityFoot}>
      <button type="button" className={styles.createTeamBtn} onClick={createTeam}>
        <span className={styles.createTeamIcon} aria-hidden="true">
          <UseAnimIcon name="indicators-plus" size={16} />
        </span>
        <span className={styles.identityMeta}>
          <span className={styles.identityName}>{L.createTeam}</span>
          <span className={styles.identityPlan}>{L.createTeamHint}</span>
        </span>
      </button>
    </div>
  ) : null;
  const identityPanel = (
    <AnimatePresence>
    {identityOpen && <motion.div key="identity" className={styles.identityFlyout} role="dialog" aria-label={L.switchIdentity} {...flyoutMotion}>
      <div className={styles.identityScroll}>
        <section className={styles.identitySection}>
          <p className={styles.identitySectionTitle}>{L.personalAccount}</p>
          {personalTenants.length > 0 ? personalTenants.map((tenant) => renderTenantCard(tenant)) : (
            <div className={styles.identityCard} data-active="true">
              <Avatar name={user.name} src={user.avatarSrc} size="md" />
              <span className={styles.identityMeta}>
                <span className={styles.identityTop}>
                  <span className={styles.identityName}>{user.name}</span>
                  <UseAnimIcon name="indicators-check" size={14} className={styles.identityCheck} aria-hidden="true" />
                </span>
                <span className={styles.identityPlan}>{membership?.plan ?? user.plan ?? ""}</span>
              </span>
            </div>
          )}
        </section>
        {teamTenants.length > 0 && (
          <section className={styles.identitySection}>
            <p className={styles.identitySectionTitle}>{L.teamSection}</p>
            {teamTenants.map((tenant) => renderTenantCard(tenant))}
          </section>
        )}
      </div>
      {createTeamFoot}
    </motion.div>}
    {tenantOpen && <motion.div key="tenant" className={styles.identityFlyout} role="dialog" aria-label={L.switchTenant} {...flyoutMotion}>
      <div className={styles.identityScroll}>
        {spaceTenants.length > 0 && (
          <section className={styles.identitySection}>
            <p className={styles.identitySectionTitle}>{L.tenantSection}</p>
            {spaceTenants.map((tenant) => renderTenantCard(tenant, tenantChoice?.id))}
          </section>
        )}
      </div>
    </motion.div>}
    </AnimatePresence>
  );

  const panel = <AnimatePresence>
    {open && !sheet && <motion.div key="panel" ref={surfaceRef} {...menuProps} className={styles.panel} data-inline={inline || undefined} data-align={align} data-identity={flyoutOpen || sub ? true : undefined}
      variants={reduced ? stillMotion : panelMotion} initial="closed" animate="open" exit="exit">
      {identityPanel}
      {content}
    </motion.div>}
  </AnimatePresence>;

  const bottomSheet = <AnimatePresence>
    {open && sheet && <motion.div key="scrim" className={styles.scrim} aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: reduced ? motionTokens.duration.instant : motionTokens.duration.standard, ease: standard }} onClick={() => close(true)} />}
    {open && sheet && <motion.div key="sheet" ref={surfaceRef} {...menuProps} className={`${styles.panel} ${styles.sheet}`} aria-modal="true" data-identity={flyoutOpen || undefined}
      variants={reduced ? stillMotion : sheetMotion} initial="closed" animate="open" exit="exit"
      drag={reduced ? false : "x"}
      dragConstraints={{ left: 0, right: 320 }}
      dragElastic={{ left: 0, right: 0.18 }}
      dragDirectionLock
      dragMomentum={false}
      onDragEnd={onDragEnd}
    >
      <div className={styles.sheetChrome}>
        <h2 className={styles.sheetTitle} id={`${menuId}-title`}>{L.title}</h2>
        <button
          type="button"
          className={styles.sheetClose}
          aria-label={L.close}
          tabIndex={-1}
          data-stop="item"
          data-label={L.close}
          onClick={() => close(true)}
        >
          <UseAnimIcon name="indicators-circle-x" size={18} aria-hidden="true" />
        </button>
      </div>
      {identityPanel}
      {content}
    </motion.div>}
  </AnimatePresence>;

  return <span ref={rootRef} className={styles.root}>
    <button ref={setTriggerRef} id={triggerId} type="button" className={[styles.trigger, className].filter(Boolean).join(" ")} data-state={open ? "open" : "closed"} data-name={showName || undefined}
      aria-haspopup="menu" aria-expanded={open} aria-controls={open ? menuId : undefined} aria-label={`${L.menuAria.replace("{name}", user.name)}${showStatus ? `, ${resolveStatusLabel(status)}` : ""}`}
      onClick={onTriggerClick} onKeyDown={onTriggerKeyDown}>
      <Face user={user} status={showStatus ? status : undefined} size="sm" />
      {showName && <>
        {showId
          ? <span className={styles.triggerText}><span className={styles.triggerName}>{user.name}</span><span className={styles.triggerId} title={triggerSub}>{triggerSub}</span></span>
          : <span className={styles.triggerName}>{user.name}</span>}
        {showChevron && <UseAnimIcon name="arrows-chevron-down" className={styles.chevron} size={16} hoverPlay aria-hidden="true" />}
      </>}
    </button>
    {sheet ? createPortal(bottomSheet, document.body) : inline ? panel : hydrated ? createPortal(panel, document.body) : null}
  </span>;
}

export default UserMenu;
