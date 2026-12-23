import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import { CREDIT_PACKS, CREDIT_RECORDS, WALLET_BALANCE } from "@/layout/WalletPoints";
import { Button } from "@/components/arc/button/button";
import styles from "./PointsPage.module.css";

type Tab = "buy" | "usage";

const COPY = {
  zh: {
    title: "积分",
    balance: "剩余积分",
    tabs: { buy: "购买积分", usage: "积分明细" },
    packsHint: "积分按量计费，可与会员叠加，加购积分通常不过期。",
    credits: "积分",
    buy: "立即购买",
    selected: "已选",
    total: "应付",
    usageHint: "最近的积分变动，新的在前。",
    earned: "获得",
    spent: "消耗",
    toVip: "开通会员，每月赠送积分",
    bought: "已选择",
  },
  en: {
    title: "Credits",
    balance: "Credits left",
    tabs: { buy: "Buy credits", usage: "Usage" },
    packsHint: "Pay as you go. Top-ups stack with a plan and usually don't expire.",
    credits: "credits",
    buy: "Buy now",
    selected: "Selected",
    total: "Total",
    usageHint: "Recent credit activity, newest first.",
    earned: "Earned",
    spent: "Spent",
    toVip: "Get a plan for monthly credits",
    bought: "Selected",
  },
} as const;

/** 积分页: 购买积分 (the top-bar balance pill opens it) and 积分明细 (the hover preview's 查看消耗详情 opens it). */
export function PointsPage({ initialTab, onNavigateClose }: { initialTab?: Tab; onNavigateClose?: () => void } = {}) {
  const { locale } = useLocale();
  const lang = locale.startsWith("zh") ? "zh" : "en";
  const copy = COPY[lang];
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const isDrawer = initialTab !== undefined;
  const [localTab, setLocalTab] = useState<Tab>(initialTab ?? "buy");
  const tab: Tab = isDrawer ? localTab : params.get("tab") === "usage" ? "usage" : "buy";
  const format = new Intl.NumberFormat(locale);

  const wanted = Number(params.get("pack"));
  const [packId, setPackId] = useState(CREDIT_PACKS.find((pack) => pack.credits === wanted)?.id ?? CREDIT_PACKS[1].id);
  const pack = CREDIT_PACKS.find((item) => item.id === packId) ?? CREDIT_PACKS[0];

  const setTab = (next: Tab) => {
    if (isDrawer) {
      setLocalTab(next);
      return;
    }
    const nextParams = new URLSearchParams(params);
    if (next === "usage") nextParams.set("tab", "usage");
    else nextParams.delete("tab");
    setParams(nextParams, { replace: true });
  };

  return (
    <div className={styles.page}>
      {!isDrawer ? (
        <div className={styles.pageTop}>
          <h1 className={styles.pageTitle}>{lang === "zh" ? "积分超市" : "Points Store"}</h1>
          <button
            type="button"
            className={styles.closeBtn}
            aria-label={lang === "zh" ? "关闭" : "Close"}
            onClick={() => navigate(-1)}
          >
            <UseAnimIcon name="indicators-x" size={16} aria-hidden="true" />
          </button>
        </div>
      ) : null}
      <header className={styles.head}>
        <div className={styles.balanceCard}>
          <span className={styles.balanceIcon} aria-hidden="true">
            <UseAnimIcon name="money-credits" size={20} />
          </span>
          <div className={styles.balanceText}>
            <span className={styles.balanceLabel}>{copy.balance}</span>
            <strong className={styles.balanceValue}>{WALLET_BALANCE}</strong>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className={styles.vipLink}
            onClick={() => {
              onNavigateClose?.();
              navigate("/vip");
            }}
          >
            {copy.toVip}
          </Button>
        </div>

        <div className={styles.tabs} role="tablist" aria-label={copy.title}>
          {(["buy", "usage"] as const).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              className={styles.tab}
              data-active={tab === key || undefined}
              onClick={() => setTab(key)}
            >
              {copy.tabs[key]}
            </button>
          ))}
        </div>
      </header>

      {tab === "buy" ? (
        <section className={styles.buy} aria-label={copy.tabs.buy}>
          <p className={styles.hint}>{copy.packsHint}</p>
          <div className={styles.packs} role="radiogroup" aria-label={copy.tabs.buy}>
            {CREDIT_PACKS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={item.id === packId}
                className={styles.pack}
                data-active={item.id === packId || undefined}
                onClick={() => setPackId(item.id)}
              >
                <strong className={styles.packCredits}>{format.format(item.credits)}</strong>
                <span className={styles.packUnit}>{copy.credits}</span>
                <span className={styles.packPrice}>{item.price[lang]}</span>
              </button>
            ))}
          </div>
          <div className={styles.checkout}>
            <span className={styles.checkoutText}>
              {copy.selected} {format.format(pack.credits)} {copy.credits} · {copy.total}{" "}
              <strong>{pack.price[lang]}</strong>
            </span>
            <Button type="button" variant="primary">
              {copy.buy}
            </Button>
          </div>
        </section>
      ) : (
        <section className={styles.usage} aria-label={copy.tabs.usage}>
          <p className={styles.hint}>{copy.usageHint}</p>
          <ul className={styles.list}>
            {CREDIT_RECORDS.map((row) => (
              <li key={row.id} className={styles.row}>
                <span className={styles.rowText}>
                  <span className={styles.rowTitle}>{row.title[lang]}</span>
                  <span className={styles.rowWhen}>{row.when[lang]}</span>
                </span>
                <span className={styles.rowDelta} data-sign={row.delta > 0 ? "plus" : "minus"}>
                  {row.delta > 0 ? "+" : "−"}
                  {format.format(Math.abs(row.delta))}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
