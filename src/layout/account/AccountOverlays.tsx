import { useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { toast } from "@/components/arc/toast/toast";
import { Avatar } from "@/components/arc/avatar/avatar";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import { Button } from "@/components/arc/button/button";
import styles from "./accountOverlays.module.css";

export type AccountOverlay =
  | "settings"
  | "orders"
  | "watermark"
  | "invite"
  | "feedback"
  | "support"
  | "identity"
  | "rename"
  | "createTeam"
  | "community"
  | "business"
  | null;

/** Overlays that live inside the account center panel instead of their own dialog. */
export const ACCOUNT_PANEL_OVERLAYS = ["settings", "watermark", "orders", "invite", "feedback", "support"] as const;
export type AccountPanelOverlay = (typeof ACCOUNT_PANEL_OVERLAYS)[number];

export function isAccountPanelOverlay(value: string | null): value is AccountPanelOverlay {
  return (ACCOUNT_PANEL_OVERLAYS as readonly string[]).includes(value ?? "");
}

type Props = {
  /** The section shown in the account center panel, and the element to render it into. */
  panel?: {
    tab: string | null;
    host: HTMLElement | null;
    onTabChange: (next: AccountPanelOverlay | null) => void;
  };
  open: AccountOverlay;
  onOpenChange: (next: AccountOverlay) => void;
  onSignOut?: () => void;
  userName: string;
  userAvatar?: string;
  userPlan?: string;
  userPhone?: string;
  onUserNameChange?: (name: string) => void;
  onUserAvatarChange?: (avatar: string | undefined) => void;
};

const ORDER_ROWS = [
  {
    kind: "membership",
    title: "会员购买-月度体验版",
    id: "01a21c44a91f7d51b363eee49f40bed8",
    amount: "¥0.01",
    status: "已支付",
    createdAt: "2026-11-27 17:09:51",
    invoice: "可开票",
  },
];

const INVITE_LINK = "https://jump.tv/i/demo0123";
const INVITE_CODE = "TYUE0123";

function OverlayShell({
  host,
  open,
  onClose,
  title,
  subtitle,
  badge,
  size = "drawer",
  hideHeader = false,
  children,
  headerExtra,
}: {
  /** Render only the content, into this element (the account center supplies the frame and title). */
  host?: HTMLElement | null;
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  badge?: string;
  size?: "drawer" | "modal" | "modalSm" | "identity";
  hideHeader?: boolean;
  children: ReactNode;
  headerExtra?: ReactNode;
}) {
  const titleId = useId();
  useEffect(() => {
    if (!open || host) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose, host]);

  if (host) return createPortal(<div className={`${styles.body} ${styles.bodyInline}`}>{children}</div>, host);
  if (!open) return null;

  const panelClass =
    size === "drawer"
      ? styles.drawer
      : size === "modalSm"
        ? `${styles.modal} ${styles.modalSm}`
        : size === "identity"
          ? `${styles.modal} ${styles.identityModal}`
          : styles.modal;

  return createPortal(
    <>
      <button type="button" className={styles.scrim} aria-label="关闭" onClick={onClose} />
      <div
        className={panelClass}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        {hideHeader ? (
          <h2 id={titleId} className={styles.srOnly}>{title}</h2>
        ) : (
          <div className={styles.head}>
            <div className={styles.headMain}>
              {badge ? <span className={styles.badge}>{badge}</span> : null}
              <h2 id={titleId} className={styles.title}>{title}</h2>
              {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
            </div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              {headerExtra}
              <button type="button" className={styles.close} aria-label="关闭" onClick={onClose}>
                <UseAnimIcon name="indicators-circle-x" size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
        <div className={hideHeader ? styles.identityBody : styles.body}>{children}</div>
      </div>
    </>,
    document.body,
  );
}

export function AccountOverlays({
  panel,
  open,
  onOpenChange: setOpen,
  onSignOut,
  userName,
  userAvatar,
  userPlan,
  userPhone = "170****0123",
  onUserNameChange,
  onUserAvatarChange,
}: Props) {
  const { t, locale } = useLocale();
  const zh = locale.startsWith("zh");
  const planLabel = userPlan ?? t.account.plan;
  const panelTab = panel?.tab ?? null;
  // A dialog opened from the panel (rename) sits on top of it, so it closes first.
  const close = () => (open === null && panelTab ? panel?.onTabChange(null) : setOpen(null));
  const onOpenChange = (next: AccountOverlay) => {
    if (panelTab && isAccountPanelOverlay(next)) panel?.onTabChange(next);
    else setOpen(next);
  };
  /* Panel sections have no dialog of their own to dismiss, so they drop Cancel / Got it. */
  const inPanel = open === null && panelTab !== null;
  const hostFor = (id: AccountPanelOverlay) => (panelTab === id ? panel?.host : undefined);
  const [orderTab, setOrderTab] = useState<"orders" | "invoices" | "titles">("orders");
  const [invoiceTitles, setInvoiceTitles] = useState<
    Array<{ id: string; kind: "company" | "personal"; name: string; taxId?: string; email?: string; isDefault?: boolean }>
  >([
    {
      id: "t-1",
      kind: "company",
      name: "北京跳跃视界智能科技有限公司",
      taxId: "91110108MA01XXXX8K",
      email: "finance@jump.tv",
      isDefault: true,
    },
    {
      id: "t-2",
      kind: "personal",
      name: userName,
      email: "user0123@jump.tv",
    },
  ]);
  const [addingTitle, setAddingTitle] = useState(false);
  const [titleKind, setTitleKind] = useState<"company" | "personal">("company");
  const [titleName, setTitleName] = useState("");
  const [titleTaxId, setTitleTaxId] = useState("");
  const [titleEmail, setTitleEmail] = useState("");
  const [orderFilter, setOrderFilter] = useState("all");
  const [orderQuery, setOrderQuery] = useState("");
  const [watermarkOn, setWatermarkOn] = useState(false);
  const [feedbackType, setFeedbackType] = useState<"feature" | "content" | "rights">("feature");
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackEmail, setFeedbackEmail] = useState("");
  const [feedbackDone, setFeedbackDone] = useState(false);
  const [copied, setCopied] = useState<"link" | "code" | null>(null);
  const [renameValue, setRenameValue] = useState(userName);
  const [avatarDraft, setAvatarDraft] = useState<string | undefined>(userAvatar);
  const [teamName, setTeamName] = useState("");
  const [teamCreated, setTeamCreated] = useState(false);
  const renameFileRef = useRef<HTMLInputElement>(null);
  const settingsFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open === "rename") {
      setRenameValue(userName);
      setAvatarDraft(userAvatar);
    }
  }, [open, userName, userAvatar]);

  useEffect(() => setFeedbackDone(false), [panelTab]);

  const readAvatarFile = (event: ChangeEvent<HTMLInputElement>, onDone: (dataUrl: string) => void) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") onDone(reader.result);
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    if (open === "createTeam") {
      setTeamName("");
      setTeamCreated(false);
    }
  }, [open]);

  const copy = async (value: string, kind: "link" | "code") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      window.setTimeout(() => setCopied(null), 1200);
    } catch {
      setCopied(null);
    }
  };

  const filteredOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase();
    return ORDER_ROWS.filter((row) => {
      if (orderFilter !== "all" && row.kind !== orderFilter) return false;
      if (!q) return true;
      return row.title.toLowerCase().includes(q) || row.id.toLowerCase().includes(q);
    });
  }, [orderQuery, orderFilter]);

  return (
    <>
      <OverlayShell
        host={hostFor("settings")}
        open={open === "settings"}
        onClose={close}
        title={zh ? "账户设置" : "Account settings"}
      >
        <div className={styles.profileBlock}>
          <Avatar name={userName} src={userAvatar} size="lg" />
          <div className={styles.profileMeta}>
            <button type="button" className={styles.nameRow} onClick={() => onOpenChange("rename")}>
              <span>{userName}</span>
              <UseAnimIcon name="documents-file-pen-line" size={14} aria-hidden="true" />
            </button>
            <span className={styles.muted}>{(zh ? "手机号 {phone}" : "Phone {phone}").replace("{phone}", userPhone)}</span>
          </div>
          <input
            ref={settingsFileRef}
            type="file"
            accept="image/*"
            className={styles.srOnly}
            onChange={(event) => readAvatarFile(event, (url) => onUserAvatarChange?.(url))}
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => settingsFileRef.current?.click()}
          >
            {zh ? "更换头像" : "Change avatar"}
          </Button>
        </div>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>{zh ? "账号换绑" : "Linked accounts"}</h3>
          <div className={styles.card}>
            <div className={styles.row}>
              <div className={styles.rowMain}>
                <span className={styles.rowLabel}>{zh ? "手机" : "Phone"}</span>
                <span className={styles.rowHint}>{(zh ? "手机号 {phone}" : "Phone {phone}").replace("{phone}", userPhone)}</span>
              </div>
              <Button type="button" variant="secondary" size="sm">{zh ? "换绑" : "Change"}</Button>
            </div>
            <div className={styles.row}>
              <div className={styles.rowMain}>
                <span className={styles.rowLabel}>{zh ? "微信" : "WeChat"}</span>
                <span className={styles.rowHint}>{zh ? "未绑定微信" : "Not linked"}</span>
              </div>
              <Button type="button" variant="secondary" size="sm">{zh ? "换绑" : "Link"}</Button>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>{zh ? "系统" : "System"}</h3>
          <div className={styles.card}>
            <div className={styles.row}>
              <div className={styles.rowMain}>
                <span className={styles.rowLabel}>{zh ? "退出登录" : "Sign out"}</span>
                <span className={styles.rowHint}>{(zh ? "当前登录账号：{name}" : "Signed in as {name}").replace("{name}", userName)}</span>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  close();
                  onSignOut?.();
                }}
              >
                {t.userMenu.signOut}
              </Button>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>{zh ? "账号注销" : "Delete account"}</h3>
          <div className={styles.card}>
            <div className={styles.row}>
              <div className={styles.rowMain}>
                <span className={styles.rowLabel}>{zh ? "注销账号" : "Delete account"}</span>
                <span className={styles.rowHint}>
                  {zh
                    ? "注销将永久删除账户、订阅权益与积分数据，且不可恢复。请在确认后操作。"
                    : "This permanently deletes your account, membership, and credits."}
                </span>
              </div>
              <Button type="button" variant="danger" size="sm">{zh ? "注销账号" : "Delete"}</Button>
            </div>
          </div>
        </section>

        <div className={styles.footNote}>
          <span>{zh ? "如有疑问，请" : "Need help?"}</span>
          <button type="button" className={styles.linkBtn} onClick={() => onOpenChange("support")}>
            {t.account.support}
          </button>
        </div>
      </OverlayShell>

      <OverlayShell
        host={hostFor("orders")}
        open={open === "orders"}
        onClose={close}
        size="modal"
        badge={zh ? "财务中心" : "Finance"}
        title={t.account.orders}
      >
        <div className={styles.billingSummary}>
          <div className={styles.billingMain}>
            <span className={styles.muted}>{zh ? "可开票金额" : "Invoiceable"}</span>
            <strong className={styles.amount}>¥0.01</strong>
            <span className={styles.billingMeta}>
              {zh ? `${ORDER_ROWS.length} 笔订单可开票` : `${ORDER_ROWS.length} invoiceable order${ORDER_ROWS.length === 1 ? "" : "s"}`}
              <span aria-hidden="true">·</span>
              {zh ? `个人账号 ${userName}` : `Personal account ${userName}`}
            </span>
          </div>
          <Button type="button" variant="primary">{zh ? "批量申请开票" : "Batch invoice"}</Button>
        </div>

        <div className={styles.tabs}>
          <button type="button" className={styles.tab} data-active={orderTab === "orders"} onClick={() => setOrderTab("orders")}>
            {zh ? "订单记录" : "Orders"}
          </button>
          <button type="button" className={styles.tab} data-active={orderTab === "invoices"} onClick={() => setOrderTab("invoices")}>
            {zh ? "发票管理" : "Invoices"}
          </button>
          <button type="button" className={styles.tab} data-active={orderTab === "titles"} onClick={() => setOrderTab("titles")}>
            {zh ? "抬头管理" : "Invoice titles"}
          </button>
        </div>

        {orderTab === "orders" ? (
          <>
            <div className={styles.filters}>
              {[
                { id: "all", label: zh ? "全部" : "All" },
                { id: "membership", label: zh ? "会员" : "Membership" },
                { id: "points", label: zh ? "积分" : "Credits" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={styles.chip}
                  data-active={orderFilter === item.id}
                  onClick={() => setOrderFilter(item.id)}
                >
                  {item.label}
                </button>
              ))}
              <label className={styles.search}>
                <UseAnimIcon name="tools-search" size={14} aria-hidden="true" />
                <input
                  value={orderQuery}
                  onChange={(event) => setOrderQuery(event.target.value)}
                  placeholder={zh ? "搜索订单号、商品" : "Search order or product"}
                />
              </label>
            </div>

            {filteredOrders.length === 0 ? (
              <p className={styles.empty}>{zh ? "没有符合条件的订单" : "No matching orders"}</p>
            ) : (
            <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{zh ? "订单信息" : "Order"}</th>
                  <th>{zh ? "订单编号" : "Order no."}</th>
                  <th>{zh ? "金额" : "Amount"}</th>
                  <th>{zh ? "状态" : "Status"}</th>
                  <th>{zh ? "创建时间" : "Created"}</th>
                  <th>{zh ? "发票" : "Invoice"}</th>
                  <th>{zh ? "操作" : "Actions"}</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((row) => (
                  <tr key={row.id}>
                    <td>{row.title}</td>
                    <td title={row.id}>{row.id.slice(0, 16)}…</td>
                    <td>{row.amount}</td>
                    <td><span className={styles.status}>{zh ? row.status : "Paid"}</span></td>
                    <td>{row.createdAt}</td>
                    <td><span className={styles.invoice}>{zh ? row.invoice : "Available"}</span></td>
                    <td>
                      <Button type="button" variant="secondary" size="sm">{zh ? "申请开票" : "Invoice"}</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
            )}
          </>
        ) : orderTab === "invoices" ? (
          <p className={styles.empty}>{zh ? "暂无发票记录" : "No invoices yet"}</p>
        ) : (
          <div className={styles.titlesBlock}>
            <div className={styles.titlesBar}>
              <span className={styles.muted}>
                {zh ? "保存常用开票抬头，申请开票时自动带入" : "Save invoice titles for faster billing"}
              </span>
              {!addingTitle ? (
                <Button type="button" variant="primary" size="sm" onClick={() => setAddingTitle(true)}>
                  {zh ? "新增抬头" : "Add title"}
                </Button>
              ) : null}
            </div>

            {addingTitle ? (
              <form
                className={styles.titleForm}
                onSubmit={(event) => {
                  event.preventDefault();
                  const name = titleName.trim();
                  const taxId = titleTaxId.trim();
                  if (!name || (titleKind === "company" && !taxId)) return;
                  setInvoiceTitles((prev) => [
                    {
                      id: `t-${Date.now()}`,
                      kind: titleKind,
                      name,
                      taxId: titleKind === "company" ? taxId : undefined,
                      email: titleEmail.trim() || undefined,
                      isDefault: prev.length === 0,
                    },
                    ...prev,
                  ]);
                  setTitleName("");
                  setTitleTaxId("");
                  setTitleEmail("");
                  setAddingTitle(false);
                  toast.success(zh ? "已保存发票抬头" : "Invoice title saved");
                }}
              >
                <div className={styles.filters}>
                  {(["company", "personal"] as const).map((kind) => (
                    <button
                      key={kind}
                      type="button"
                      className={styles.chip}
                      data-active={titleKind === kind}
                      onClick={() => setTitleKind(kind)}
                    >
                      {kind === "company" ? (zh ? "企业单位" : "Company") : zh ? "个人" : "Personal"}
                    </button>
                  ))}
                </div>
                <div className={styles.titleFields}>
                  <input
                    className={styles.titleInput}
                    value={titleName}
                    onChange={(event) => setTitleName(event.target.value)}
                    placeholder={titleKind === "company" ? (zh ? "企业名称（必填）" : "Company name (required)") : zh ? "抬头名称（必填）" : "Full name (required)"}
                    required
                  />
                  {titleKind === "company" ? (
                    <input
                      className={styles.titleInput}
                      value={titleTaxId}
                      onChange={(event) => setTitleTaxId(event.target.value)}
                      placeholder={zh ? "纳税人识别号（必填）" : "Tax ID (required)"}
                      required
                    />
                  ) : null}
                  <input
                    className={styles.titleInput}
                    type="email"
                    value={titleEmail}
                    onChange={(event) => setTitleEmail(event.target.value)}
                    placeholder={zh ? "接收电子发票的邮箱（选填）" : "Email for e-invoice (optional)"}
                  />
                </div>
                <div className={styles.titleFormActions}>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setAddingTitle(false);
                      setTitleName("");
                      setTitleTaxId("");
                      setTitleEmail("");
                    }}
                  >
                    {zh ? "取消" : "Cancel"}
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={!titleName.trim() || (titleKind === "company" && !titleTaxId.trim())}
                  >
                    {zh ? "保存抬头" : "Save"}
                  </Button>
                </div>
              </form>
            ) : null}

            {invoiceTitles.length === 0 ? (
              <p className={styles.empty}>{zh ? "暂无发票抬头" : "No invoice titles yet"}</p>
            ) : (
              <div className={styles.card}>
                {invoiceTitles.map((item) => (
                  <div key={item.id} className={styles.row}>
                    <div className={styles.rowMain}>
                      <span className={styles.titleHeading}>
                        <strong>{item.name}</strong>
                        <span className={styles.titleBadge}>
                          {item.kind === "company" ? (zh ? "企业" : "Company") : zh ? "个人" : "Personal"}
                        </span>
                        {item.isDefault ? (
                          <span className={styles.titleDefault}>{zh ? "默认" : "Default"}</span>
                        ) : null}
                      </span>
                      <span className={styles.muted}>
                        {[item.taxId ? `${zh ? "税号" : "Tax ID"} ${item.taxId}` : null, item.email]
                          .filter(Boolean)
                          .join(" · ") || (zh ? "未填写邮箱" : "No email")}
                      </span>
                    </div>
                    <div className={styles.titleRowActions}>
                      {!item.isDefault ? (
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setInvoiceTitles((prev) =>
                              prev.map((row) => ({ ...row, isDefault: row.id === item.id })),
                            );
                            toast.success(zh ? "已设为默认抬头" : "Default title updated");
                          }}
                        >
                          {zh ? "设为默认" : "Set default"}
                        </Button>
                      ) : null}
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          setInvoiceTitles((prev) => prev.filter((row) => row.id !== item.id));
                          toast.success(zh ? "已删除抬头" : "Title deleted");
                        }}
                      >
                        {zh ? "删除" : "Delete"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className={styles.footNote}>
          <span>{zh ? "如有疑问，请" : "Need help?"}</span>
          <button type="button" className={styles.linkBtn} onClick={() => onOpenChange("support")}>
            {t.account.support}
          </button>
        </div>
      </OverlayShell>

      <OverlayShell
        host={hostFor("watermark")}
        open={open === "watermark"}
        onClose={close}
        size="modalSm"
        title={t.account.watermark}
      >
        <p className={styles.subtitle}>
          {zh
            ? "依据相关法律法规要求，平台会对生成的 AI 合成内容添加“AI生成”显式水印及法定隐式溯源标识。"
            : "By law, generated content includes a visible “AI-generated” mark and an implicit provenance tag."}
        </p>
        <p className={styles.muted}>
          {zh
            ? "经您主动申请并确认合规承诺后，平台可为您移除显式水印；隐式溯源标识仍会保留。"
            : "You may request removal of the visible mark after confirming compliance. Implicit tags remain."}
        </p>
        <div className={styles.switchRow}>
          <div className={styles.rowMain}>
            <span className={styles.rowLabel}>{zh ? "去除水印" : "Remove watermark"}</span>
            <span className={styles.rowHint}>
              {zh
                ? "打开并保存后，账号下新生成内容将不再显示“AI生成”文字水印。"
                : "When on and saved, new generations omit the visible AI mark."}
            </span>
          </div>
          <button
            type="button"
            className={styles.switch}
            data-on={watermarkOn}
            aria-pressed={watermarkOn}
            aria-label={zh ? "去除水印" : "Remove watermark"}
            onClick={() => setWatermarkOn((value) => !value)}
          >
            <span className={styles.switchKnob} />
          </button>
        </div>
        <div className={styles.actions}>
          {inPanel ? null : <Button type="button" variant="secondary" size="sm" onClick={close}>{zh ? "取消" : "Cancel"}</Button>}
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => {
              toast.success(zh ? "水印设置已保存" : "Watermark settings saved");
              if (!inPanel) close();
            }}
          >
            {zh ? "保存设置" : "Save"}
          </Button>
        </div>
      </OverlayShell>

      <OverlayShell
        host={hostFor("invite")}
        open={open === "invite"}
        onClose={close}
        size="modalSm"
        title={t.account.invite}
      >
        <div className={styles.inviteCard}>
          <span className={styles.badge}>{zh ? "用户邀请" : "Referral"}</span>
          <strong>{zh ? "分享链接，好友注册即得奖励" : "Share your link and earn rewards"}</strong>
          <span className={styles.muted}>
            {zh
              ? "好友完成注册后双方可获积分；充值返利规则以活动页为准。"
              : "Both sides earn credits after signup. Rebate rules follow the campaign."}
          </span>
        </div>
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>{zh ? "邀请链接" : "Invite link"}</h3>
          <div className={styles.inviteCode}>
            <span>{INVITE_LINK}</span>
            <Button type="button" variant="secondary" size="sm" onClick={() => void copy(INVITE_LINK, "link")}>
              {copied === "link" ? (zh ? "已复制" : "Copied") : (zh ? "复制链接" : "Copy")}
            </Button>
          </div>
        </div>
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>{zh ? "邀请码" : "Invite code"}</h3>
          <div className={styles.inviteCode}>
            <span>{INVITE_CODE}</span>
            <Button type="button" variant="secondary" size="sm" onClick={() => void copy(INVITE_CODE, "code")}>
              {copied === "code" ? (zh ? "已复制" : "Copied") : (zh ? "复制邀请码" : "Copy")}
            </Button>
          </div>
        </div>
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>{zh ? "我的邀请" : "My invites"}</h3>
          <p className={styles.empty}>{zh ? "暂无邀请数据" : "No invites yet"}</p>
        </div>
      </OverlayShell>

      <OverlayShell
        host={hostFor("feedback")}
        open={open === "feedback"}
        onClose={() => {
          setFeedbackDone(false);
          close();
        }}
        size="modalSm"
        title={zh ? "问题反馈" : "Feedback"}
      >
        {feedbackDone ? (
          <div className={styles.supportBody}>
            <UseAnimIcon name="indicators-check" size={28} aria-hidden="true" />
            <strong>{zh ? "反馈已提交，感谢您的反馈" : "Thanks, feedback submitted"}</strong>
            <Button type="button" variant="primary" size="sm" onClick={() => { setFeedbackDone(false); setFeedbackText(""); if (!inPanel) close(); }}>
              {zh ? "知道了" : "Got it"}
            </Button>
          </div>
        ) : (
          <>
            <div className={styles.field}>
              <label>{zh ? "反馈类型" : "Type"}</label>
              <div className={styles.typeGrid}>
                {[
                  { id: "feature" as const, label: zh ? "功能与服务反馈" : "Product & service" },
                  { id: "content" as const, label: zh ? "内容举报" : "Content report" },
                  { id: "rights" as const, label: zh ? "侵权举报" : "Rights report" },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={styles.typeBtn}
                    data-active={feedbackType === item.id}
                    onClick={() => setFeedbackType(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <div className={styles.field}>
              <label htmlFor="feedback-desc">{zh ? "详细描述" : "Details"}</label>
              <textarea
                id="feedback-desc"
                value={feedbackText}
                onChange={(event) => setFeedbackText(event.target.value)}
                placeholder={zh ? "请详细描述您的反馈或需求" : "Describe your feedback or request"}
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="feedback-email">{zh ? "联系方式" : "Contact"}</label>
              <input
                id="feedback-email"
                type="email"
                value={feedbackEmail}
                onChange={(event) => setFeedbackEmail(event.target.value)}
                placeholder={zh ? "请留下您的邮箱便于联系" : "Email for follow-up"}
              />
            </div>
            <div className={styles.actions}>
              {inPanel ? null : <Button type="button" variant="secondary" size="sm" onClick={close}>{zh ? "取消" : "Cancel"}</Button>}
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setFeedbackDone(true)}
                disabled={!feedbackText.trim()}
              >
                {zh ? "提交" : "Submit"}
              </Button>
            </div>
          </>
        )}
      </OverlayShell>

      <OverlayShell
        host={hostFor("support")}
        open={open === "support"}
        onClose={close}
        size="modalSm"
        title={t.account.support}
      >
        <div className={styles.supportBody}>
          <div className={styles.qr} aria-hidden="true">{zh ? "客服二维码" : "Support QR"}</div>
          <strong>{zh ? "扫码联系专属客服" : "Scan to reach support"}</strong>
          <p className={styles.muted}>
            {zh
              ? "工作时间 10:00–22:00，也可从右下角联系客服入口继续对话。"
              : "Available 10:00–22:00. You can also use the floating support entry."}
          </p>
          {inPanel ? null : (
            <Button type="button" variant="primary" size="sm" onClick={close}>
              {zh ? "我知道了" : "Got it"}
            </Button>
          )}
        </div>
      </OverlayShell>

      <OverlayShell
        open={open === "community"}
        onClose={close}
        size="modalSm"
        title={t.footer.joinGroup}
      >
        <div className={styles.supportBody}>
          <img className={styles.qrImg} src={`${import.meta.env.BASE_URL}brand/contact-qr.png`} alt={zh ? "官方群二维码" : "Official group QR code"} width={180} height={180} />
          <strong>{zh ? "扫码加入官方交流群" : "Scan to join the official group"}</strong>
          <Button type="button" variant="primary" size="sm" onClick={close}>
            {zh ? "我知道了" : "Got it"}
          </Button>
        </div>
      </OverlayShell>

      <OverlayShell
        open={open === "business"}
        onClose={close}
        size="modalSm"
        title={t.footer.business}
      >
        <div className={styles.supportBody}>
          <div className={styles.qrPair}>
            <figure className={styles.qrFigure}>
              <img className={styles.qrImg} src={`${import.meta.env.BASE_URL}assets/business/business-qr.png`} alt={zh ? "商务群二维码" : "Business group QR code"} width={140} height={140} />
              <figcaption>{zh ? "提交信息加入商务群" : "Submit details to join the business group"}</figcaption>
            </figure>
            <figure className={styles.qrFigure}>
              <img className={styles.qrImg} src={`${import.meta.env.BASE_URL}assets/business/wechat-qr.png`} alt={zh ? "微信咨询二维码" : "WeChat contact QR code"} width={140} height={140} />
              <figcaption>{zh ? "模型与品牌合作咨询" : "Model & brand partnerships"}</figcaption>
            </figure>
          </div>
          <Button type="button" variant="primary" size="sm" onClick={close}>
            {zh ? "我知道了" : "Got it"}
          </Button>
        </div>
      </OverlayShell>

      <OverlayShell
        open={open === "identity"}
        onClose={close}
        size="identity"
        hideHeader
        title={t.userMenu.switchIdentity}
      >
        <div className={styles.identityPanel}>
          <section className={styles.identitySection}>
            <p className={styles.identitySectionTitle}>{zh ? "个人账号" : "Personal account"}</p>
            <button type="button" className={styles.identityCard} data-active="true" disabled>
              <span className={styles.identityAvatar} aria-hidden="true">{userName.slice(0, 1)}</span>
              <span className={styles.identityMeta}>
                <span className={styles.identityName}>{userName}</span>
                <span className={styles.identityPlan}>{planLabel}</span>
              </span>
              <UseAnimIcon name="indicators-check" size={16} className={styles.identityCheck} aria-hidden="true" />
            </button>
          </section>
          <div className={styles.identityFoot}>
            <button
              type="button"
              className={styles.createTeamBtn}
              onClick={() => onOpenChange("createTeam")}
            >
              <span className={styles.createTeamIcon} aria-hidden="true">
                <UseAnimIcon name="indicators-plus" size={18} />
              </span>
              <span className={styles.identityMeta}>
                <span className={styles.identityName}>{zh ? "创建团队" : "Create team"}</span>
                <span className={styles.identityPlan}>
                  {zh ? "开启新的团队协作空间" : "Start a new collaboration space"}
                </span>
              </span>
            </button>
          </div>
        </div>
      </OverlayShell>

      <OverlayShell
        open={open === "rename"}
        onClose={close}
        size="modalSm"
        title={t.userMenu.editName}
      >
        <div className={styles.renameAvatarRow}>
          <button
            type="button"
            className={styles.renameAvatarTrigger}
            onClick={() => renameFileRef.current?.click()}
            aria-label={zh ? "更换头像" : "Change avatar"}
          >
            <Avatar name={renameValue.trim() || userName} src={avatarDraft} size="xl" />
            <span className={styles.renameAvatarMask} aria-hidden="true">
              <UseAnimIcon name="documents-file-pen-line" size={16} />
            </span>
          </button>
          <input
            ref={renameFileRef}
            type="file"
            accept="image/*"
            className={styles.srOnly}
            onChange={(event) => readAvatarFile(event, (url) => setAvatarDraft(url))}
          />
          <div className={styles.renameAvatarMeta}>
            <span className={styles.renameAvatarLabel}>{zh ? "头像" : "Avatar"}</span>
            <span className={styles.muted}>
              {zh ? "支持 JPG、PNG、WebP，建议正方形图片" : "JPG, PNG, or WebP. Square image works best."}
            </span>
            <div className={styles.renameAvatarActions}>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => renameFileRef.current?.click()}
              >
                {zh ? "更换头像" : "Change avatar"}
              </Button>
              {avatarDraft ? (
                <button
                  type="button"
                  className={styles.linkBtn}
                  onClick={() => setAvatarDraft(undefined)}
                >
                  {zh ? "恢复默认" : "Reset"}
                </button>
              ) : null}
            </div>
          </div>
        </div>
        <div className={styles.field}>
          <label htmlFor="rename-username">{zh ? "用户名" : "Username"}</label>
          <input
            id="rename-username"
            value={renameValue}
            onChange={(event) => setRenameValue(event.target.value)}
            maxLength={32}
            autoFocus
          />
        </div>
        <div className={styles.actions}>
          <Button type="button" variant="secondary" size="sm" onClick={close}>
            {zh ? "取消" : "Cancel"}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={
              !renameValue.trim() ||
              (renameValue.trim() === userName && avatarDraft === userAvatar)
            }
            onClick={() => {
              onUserNameChange?.(renameValue.trim());
              onUserAvatarChange?.(avatarDraft);
              close();
            }}
          >
            {zh ? "确定" : "Confirm"}
          </Button>
        </div>
      </OverlayShell>

      <OverlayShell
        open={open === "createTeam"}
        onClose={close}
        size="modalSm"
        title={zh ? "创建团队" : "Create team"}
      >
        {teamCreated ? (
          <div className={styles.supportBody}>
            <UseAnimIcon name="indicators-check" size={28} aria-hidden="true" />
            <strong>{zh ? "团队创建成功" : "Team created"}</strong>
            <p className={styles.muted}>
              {(zh ? "「{name}」已就绪，可在切换身份中查看。" : "“{name}” is ready in Switch identity.").replace(
                "{name}",
                teamName.trim() || (zh ? "新团队" : "New team"),
              )}
            </p>
            <Button type="button" variant="primary" size="sm" onClick={close}>
              {zh ? "知道了" : "Got it"}
            </Button>
          </div>
        ) : (
          <>
            <div className={styles.field}>
              <label htmlFor="team-name">{zh ? "团队名称" : "Team name"}</label>
              <input
                id="team-name"
                value={teamName}
                onChange={(event) => setTeamName(event.target.value)}
                placeholder={zh ? "请输入团队名称" : "Enter team name"}
                maxLength={40}
                autoFocus
              />
            </div>
            <p className={styles.muted}>
              {zh
                ? "创建后可邀请成员协作，团队积分与权限独立管理。"
                : "Invite members after creation. Credits and permissions stay separate."}
            </p>
            <div className={styles.actions}>
              <Button type="button" variant="secondary" size="sm" onClick={() => onOpenChange("identity")}>
                {zh ? "返回" : "Back"}
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={!teamName.trim()}
                onClick={() => setTeamCreated(true)}
              >
                {zh ? "创建" : "Create"}
              </Button>
            </div>
          </>
        )}
      </OverlayShell>
    </>
  );
}

export default AccountOverlays;
