import { useEffect, useRef, useState, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/Icon";
import { DialogHeader } from "@/components/DialogHeader";
import { useLocale } from "@/i18n/LocaleProvider";
import { Button } from "@/components/arc/button/button";
import styles from "./CheckoutDialog.module.css";

export type CheckoutPlan = {
  id: string;
  name: string;
  price: string;
  original?: string;
  unit?: string;
  subtitle?: string;
  renew?: string;
  monthlyCredits?: number;
  tone?: "popular" | "featured" | "elite";
  credits: string;
  ribbon?: string;
  highlights?: string[];
};

type PayMethod = "wechat" | "alipay";

const COPY = {
  zh: {
    title: "收银台",
    close: "关闭",
    order: "订单信息",
    account: "购买账号",
    accountTag: "个人账号",
    orderNo: "订单编号",
    credits: "积分权益",
    perMonth: "积分 / 月",
    member: "会员",
    renew: "计费方式",
    effective: "生效时间",
    effectiveValue: "付款后立即生效",
    expired: "已过期，点击刷新",
    refresh: "刷新二维码",
    invoice: "付款后可在「账户中心 - 订单与发票」申请电子发票",
    discount: "套餐优惠",
    total: "应付金额",
    method: "支付方式",
    wechat: "微信支付",
    alipay: "支付宝",
    qr: "示意二维码",
    simulate: "模拟支付成功",
    scan: (app: string) => `打开${app}扫一扫完成付款`,
    apps: { wechat: "微信", alipay: "支付宝" },
    countdown: (time: string) => `请在 ${time} 内完成支付`,
    agreement: "付款即表示同意《会员服务协议》与《自动续费规则》",
    note: "原型演示，不会扣款。点击二维码模拟支付",
    paid: "支付成功",
    paidBody: (name: string) => `${name}的付款流程已走完。这是原型演示，会员状态与积分不会变化。`,
    done: "完成",
  },
  en: {
    title: "Checkout",
    close: "Close",
    order: "Order",
    account: "Account",
    accountTag: "Personal",
    orderNo: "Order no.",
    credits: "Credits",
    perMonth: "credits / mo",
    member: "Member",
    renew: "Billing",
    effective: "Activation",
    effectiveValue: "Right after payment",
    expired: "Expired, click to refresh",
    refresh: "Refresh QR code",
    invoice: "Invoices available under Account center → Orders & invoices",
    discount: "Discount",
    total: "Total due",
    method: "Payment method",
    wechat: "WeChat Pay",
    alipay: "Alipay",
    qr: "Sample QR code",
    simulate: "Simulate a successful payment",
    scan: (app: string) => `Scan with ${app} to pay`,
    apps: { wechat: "WeChat", alipay: "Alipay" },
    countdown: (time: string) => `Complete payment within ${time}`,
    agreement: "By paying, you agree to the Membership Terms and Auto-Renewal Policy",
    note: "Prototype only, no real charge. Click the QR code to simulate payment.",
    paid: "Payment complete",
    paidBody: (name: string) => `Checkout for ${name} is done. This is a prototype, so your plan and credits stay the same.`,
    done: "Done",
  },
};

const toNumber = (price: string) => Number(price.replace(/[^\d.]/g, ""));

function formatTimer(seconds: number) {
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

/** 收银台: order summary on the left, scan-to-pay on the right. */
export function CheckoutDialog({ plan, onClose }: { plan: CheckoutPlan | null; onClose: () => void }) {
  const { locale, t } = useLocale();
  const copy = locale.startsWith("zh") ? COPY.zh : COPY.en;
  const [method, setMethod] = useState<PayMethod>("wechat");
  const [paid, setPaid] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [orderNo, setOrderNo] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!plan) return;
    setMethod("wechat");
    setPaid(false);
    setSecondsLeft(15 * 60);
    setOrderNo(`VP${Date.now()}`);
    const trigger = document.activeElement as HTMLElement | null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    const timer = window.setInterval(() => {
      setSecondsLeft((prevSeconds) => (prevSeconds > 0 ? prevSeconds - 1 : 0));
    }, 1000);
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      trigger?.focus();
    };
  }, [plan]);

  if (!plan) return null;

  const expired = secondsLeft === 0;
  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    const card = event.currentTarget.firstElementChild as HTMLElement;
    card.style.setProperty("--rx", `${(0.5 - y) * 8}deg`);
    card.style.setProperty("--ry", `${(x - 0.5) * 10}deg`);
    card.style.setProperty("--mx", `${x * 100}%`);
    card.style.setProperty("--my", `${y * 100}%`);
  };
  const untilt = (event: PointerEvent<HTMLDivElement>) => {
    (event.currentTarget.firstElementChild as HTMLElement).removeAttribute("style");
  };

  const saved = plan.original ? toNumber(plan.original) - toNumber(plan.price) : 0;

  return createPortal(
    <div className={styles.backdrop} onClick={onClose}>
      <div
        ref={panelRef}
        className={styles.panel}
        data-tone={plan.tone}
        data-paid={paid || undefined}
        role="dialog"
        aria-modal="true"
        aria-label={copy.title}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        {!paid ? <DialogHeader title={copy.title} onClose={onClose} closeLabel={copy.close} /> : null}

        {paid ? (
          <div className={styles.done} role="status">
            <div className={styles.confetti} aria-hidden="true">
              {Array.from({ length: 28 }, (_, i) => {
                const angle = (i / 28) * Math.PI * 2 + (i % 3) * 0.14;
                const dist = 70 + (i % 5) * 28;
                const dx = Math.round(Math.cos(angle) * dist);
                const dy = Math.round(Math.sin(angle) * dist - 36);
                const colors = ["#fbff00", "#c8f531", "#38bdf8", "#f472b6", "#a78bfa", "#34d399", "#fb923c"];
                return (
                  <span
                    key={i}
                    className={styles.confettiPiece}
                    style={
                      {
                        "--dx": `${dx}px`,
                        "--dy": `${dy}px`,
                        "--rot": `${(i * 67) % 360}deg`,
                        "--delay": `${(i % 7) * 35}ms`,
                        "--color": colors[i % colors.length],
                      } as React.CSSProperties
                    }
                  />
                );
              })}
            </div>
            <span className={styles.doneIcon} aria-hidden="true">
              <Icon name="indicators-check" size={26} />
            </span>
            <strong>{copy.paid}</strong>
            <p>{copy.paidBody(plan.name)}</p>
            <Button type="button" variant="primary" className={styles.primary} onClick={onClose}>
              {copy.done}
            </Button>
          </div>
        ) : (
          <div className={styles.body}>
            <section className={styles.summary} aria-label={copy.order}>
              <div className={styles.cardStage} onPointerMove={tilt} onPointerLeave={untilt}>
                <div className={styles.card}>
                  <div className={styles.cardTop}>
                    <img src={`${import.meta.env.BASE_URL}brand/vistap-mark.svg`} alt="" height={20} />
                    <span>{plan.ribbon ?? copy.member}</span>
                  </div>
                  <div>
                    <h3 className={styles.planName}>{plan.name}</h3>
                    <p className={styles.planSub}>{plan.subtitle}</p>
                  </div>
                  <div className={styles.cardFoot}>
                    <p className={styles.cardCredits}>
                      <strong>{plan.monthlyCredits?.toLocaleString("en-US")}</strong>
                      {copy.perMonth}
                    </p>
                    <span>{t.account.name}</span>
                  </div>
                </div>
              </div>

              {plan.highlights?.length ? (
                <ul className={styles.highlightList}>
                  {plan.highlights.map((item) => (
                    <li key={item}>
                      <Icon name="indicators-check" size={13} aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : null}

              <dl className={styles.lines}>
                <div>
                  <dt>{copy.account}</dt>
                  <dd>
                    {t.account.name} · {copy.accountTag}
                  </dd>
                </div>
                <div>
                  <dt>{copy.credits}</dt>
                  <dd>{plan.credits}</dd>
                </div>
                <div>
                  <dt>{copy.renew}</dt>
                  <dd>{plan.renew}</dd>
                </div>
                <div>
                  <dt>{copy.effective}</dt>
                  <dd>{copy.effectiveValue}</dd>
                </div>
                <div>
                  <dt>{copy.orderNo}</dt>
                  <dd>{orderNo}</dd>
                </div>
              </dl>
              <p className={styles.note}>{copy.invoice}</p>
            </section>

            <section className={styles.pay} data-method={method} aria-label={copy.method}>
              <div className={styles.amount}>
                <span className={styles.amountLabel}>{copy.total}</span>
                <p className={styles.amountValue}>
                  <span>¥</span>
                  {plan.price.replace("¥", "")}
                  <small>{plan.unit}</small>
                </p>
                {saved > 0 ? (
                  <p className={styles.saved}>
                    <s>{plan.original}</s>
                    <span>
                      {copy.discount} −¥{saved.toLocaleString("en-US")}
                    </span>
                  </p>
                ) : null}
              </div>

              <div className={styles.methods} role="radiogroup" aria-label={copy.method}>
                {(["wechat", "alipay"] as const).map((id) => (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={method === id}
                    className={styles.method}
                    onClick={() => setMethod(id)}
                  >
                    <span className={styles.methodDot} data-method={id} aria-hidden="true" />
                    {copy[id]}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className={styles.qr}
                data-expired={expired || undefined}
                aria-label={expired ? copy.refresh : copy.simulate}
                onClick={() => (expired ? setSecondsLeft(15 * 60) : setPaid(true))}
              >
                <span className={styles.qrCode}>
                  <span className={styles.qrLabel}>{expired ? copy.expired : copy.qr}</span>
                </span>
              </button>

              <div className={styles.payCopy}>
                <p className={styles.scan}>{copy.scan(copy.apps[method])}</p>
                <p className={styles.note}>{copy.countdown(formatTimer(secondsLeft))}</p>
              </div>
              <p className={styles.note}>
                {copy.agreement}
                <br />
                {copy.note}
              </p>
            </section>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
