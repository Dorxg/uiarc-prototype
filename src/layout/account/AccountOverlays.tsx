import { useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Avatar } from "@/components/arc/avatar/avatar";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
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

type Props = {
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
    if (!open) return;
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
  }, [open, onClose]);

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
  open,
  onOpenChange,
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
  const close = () => onOpenChange(null);
  const [orderTab, setOrderTab] = useState<"orders" | "invoices">("orders");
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
      if (!q) return true;
      return row.title.toLowerCase().includes(q) || row.id.toLowerCase().includes(q);
    });
  }, [orderQuery]);

  return (
    <>
      <OverlayShell
        open={open === "settings"}
        onClose={close}
        title={zh ? "账户设置" : "Account settings"}
      >
        <div className={styles.profileBlock}>
          <Avatar name={userName} src={userAvatar} size="xl" />
          <input
            ref={settingsFileRef}
            type="file"
            accept="image/*"
            className={styles.srOnly}
            onChange={(event) => readAvatarFile(event, (url) => onUserAvatarChange?.(url))}
          />
          <button
            type="button"
            className={styles.avatarBtn}
            onClick={() => settingsFileRef.current?.click()}
          >
            {zh ? "更换头像" : "Change avatar"}
          </button>
          <button type="button" className={styles.nameRow} onClick={() => onOpenChange("rename")}>
            <span>{userName}</span>
            <UseAnimIcon name="documents-file-pen-line" size={14} aria-hidden="true" />
          </button>
          <span className={styles.muted}>{(zh ? "手机号 {phone}" : "Phone {phone}").replace("{phone}", userPhone)}</span>
        </div>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>{zh ? "账号换绑" : "Linked accounts"}</h3>
          <div className={styles.card}>
            <div className={styles.row}>
              <div className={styles.rowMain}>
                <span className={styles.rowLabel}>{zh ? "手机" : "Phone"}</span>
                <span className={styles.rowHint}>{(zh ? "手机号 {phone}" : "Phone {phone}").replace("{phone}", userPhone)}</span>
              </div>
              <button type="button" className={styles.ghostBtn}>{zh ? "换绑" : "Change"}</button>
            </div>
            <div className={styles.row}>
              <div className={styles.rowMain}>
                <span className={styles.rowLabel}>{zh ? "微信" : "WeChat"}</span>
                <span className={styles.rowHint}>{zh ? "未绑定微信" : "Not linked"}</span>
              </div>
              <button type="button" className={styles.ghostBtn}>{zh ? "换绑" : "Link"}</button>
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
              <button
                type="button"
                className={styles.ghostBtn}
                onClick={() => {
                  close();
                  onSignOut?.();
                }}
              >
                {t.userMenu.signOut}
              </button>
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
              <button type="button" className={styles.dangerBtn}>{zh ? "注销账号" : "Delete"}</button>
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
        open={open === "orders"}
        onClose={close}
        size="modal"
        badge={zh ? "财务中心" : "Finance"}
        title={t.account.orders}
        subtitle={zh ? "当前为个人身份，仅展示个人账号下的订单和发票记录。" : "Showing personal orders and invoices only."}
        headerExtra={
          <button type="button" className={styles.primaryBtn}>{zh ? "批量申请开票" : "Batch invoice"}</button>
        }
      >
        <div className={styles.summary}>
          <div className={styles.summaryUser}>
            <span className={styles.summaryAvatar}>{userName.slice(0, 1)}</span>
            <div className={styles.summaryMeta}>
              <strong>{userName} · {zh ? "个人财务记录" : "Personal billing"}</strong>
              <span className={styles.muted}>
                {zh
                  ? "团队订单包含团队会员、项目积分和存储扩容等购买记录。"
                  : "Team purchases include membership, credits, and storage."}
              </span>
            </div>
          </div>
          <div className={styles.summaryAmount}>
            <span className={styles.muted}>{zh ? "当前可开票" : "Invoiceable"}</span>
            <span className={styles.amount}>0.01</span>
          </div>
        </div>

        <div className={styles.tabs}>
          <button type="button" className={styles.tab} data-active={orderTab === "orders"} onClick={() => setOrderTab("orders")}>
            {zh ? "订单记录" : "Orders"}
          </button>
          <button type="button" className={styles.tab} data-active={orderTab === "invoices"} onClick={() => setOrderTab("invoices")}>
            {zh ? "发票管理" : "Invoices"}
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
                      <button type="button" className={styles.ghostBtn}>{zh ? "申请开票" : "Invoice"}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : (
          <p className={styles.muted}>{zh ? "暂无发票记录" : "No invoices yet"}</p>
        )}

        <div className={styles.footNote}>
          <span>{zh ? "如有疑问，请" : "Need help?"}</span>
          <button type="button" className={styles.linkBtn} onClick={() => onOpenChange("support")}>
            {t.account.support}
          </button>
        </div>
      </OverlayShell>

      <OverlayShell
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
          <button type="button" className={styles.ghostBtn} onClick={close}>{zh ? "取消" : "Cancel"}</button>
          <button type="button" className={styles.primaryBtn} onClick={close}>{zh ? "保存设置" : "Save"}</button>
        </div>
      </OverlayShell>

      <OverlayShell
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
            <button type="button" className={styles.ghostBtn} onClick={() => void copy(INVITE_LINK, "link")}>
              {copied === "link" ? (zh ? "已复制" : "Copied") : (zh ? "复制链接" : "Copy")}
            </button>
          </div>
        </div>
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>{zh ? "邀请码" : "Invite code"}</h3>
          <div className={styles.inviteCode}>
            <span>{INVITE_CODE}</span>
            <button type="button" className={styles.ghostBtn} onClick={() => void copy(INVITE_CODE, "code")}>
              {copied === "code" ? (zh ? "已复制" : "Copied") : (zh ? "复制邀请码" : "Copy")}
            </button>
          </div>
        </div>
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>{zh ? "我的邀请" : "My invites"}</h3>
          <p className={styles.muted}>{zh ? "暂无邀请数据" : "No invites yet"}</p>
        </div>
      </OverlayShell>

      <OverlayShell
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
            <button type="button" className={styles.primaryBtn} onClick={() => { setFeedbackDone(false); close(); }}>
              {zh ? "知道了" : "Got it"}
            </button>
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
              <button type="button" className={styles.ghostBtn} onClick={close}>{zh ? "取消" : "Cancel"}</button>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={() => setFeedbackDone(true)}
                disabled={!feedbackText.trim()}
              >
                {zh ? "提交" : "Submit"}
              </button>
            </div>
          </>
        )}
      </OverlayShell>

      <OverlayShell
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
          <button type="button" className={styles.primaryBtn} onClick={close}>
            {zh ? "我知道了" : "Got it"}
          </button>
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
          <button type="button" className={styles.primaryBtn} onClick={close}>
            {zh ? "我知道了" : "Got it"}
          </button>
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
          <button type="button" className={styles.primaryBtn} onClick={close}>
            {zh ? "我知道了" : "Got it"}
          </button>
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
              <button
                type="button"
                className={styles.ghostBtn}
                onClick={() => renameFileRef.current?.click()}
              >
                {zh ? "更换头像" : "Change avatar"}
              </button>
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
          <button type="button" className={styles.ghostBtn} onClick={close}>
            {zh ? "取消" : "Cancel"}
          </button>
          <button
            type="button"
            className={styles.primaryBtn}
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
          </button>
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
            <button type="button" className={styles.primaryBtn} onClick={close}>
              {zh ? "知道了" : "Got it"}
            </button>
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
              <button type="button" className={styles.ghostBtn} onClick={() => onOpenChange("identity")}>
                {zh ? "返回" : "Back"}
              </button>
              <button
                type="button"
                className={styles.primaryBtn}
                disabled={!teamName.trim()}
                onClick={() => setTeamCreated(true)}
              >
                {zh ? "创建" : "Create"}
              </button>
            </div>
          </>
        )}
      </OverlayShell>
    </>
  );
}

export default AccountOverlays;
