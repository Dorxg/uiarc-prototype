import { Link } from "react-router-dom";
import { useLocale } from "@/i18n/LocaleProvider";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { PoliceBadge, legalGroups, type LegalEntry } from "./siteLegal";
import styles from "./SiteFooter.module.css";

type SiteFooterProps = {
  home?: boolean;
  /** Signed-in visitors find these under About us in the account menu; without that menu they stay here. */
  showLegal?: boolean;
};

/** Overseas community channels + email. Brand glyphs are inline so they follow currentColor. */
function SocialGlyph({ kind }: { kind: "x" | "discord" | "mail" }) {
  if (kind === "x") {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
      </svg>
    );
  }
  if (kind === "discord") {
    return (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.292a.074.074 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .079.009c.12.1.246.198.373.293a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.891.076.076 0 0 0-.04.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03ZM8.02 15.331c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.419 0 1.333-.956 2.419-2.157 2.419Zm7.975 0c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.419 0 1.333-.946 2.419-2.157 2.419Z" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4 7.5 8 6 8-6" />
    </svg>
  );
}

function MetaRow({
  items,
  ariaLabel,
  sep = "/",
}: {
  items: readonly LegalEntry[];
  ariaLabel?: string;
  sep?: string;
}) {
  return (
    <nav className={styles.metaRow} aria-label={ariaLabel}>
      {items.map((item, index) => {
        const key = typeof item === "string" ? item : `${item.label}-${index}`;
        return (
          <span key={key} className={styles.legalItem}>
            {index > 0 && sep ? (
              <span className={styles.sep} aria-hidden="true">
                {sep}
              </span>
            ) : null}
            {typeof item === "string" ? (
              <span className={styles.metaText}>{item}</span>
            ) : (
              <a
                className={styles.legalLink}
                href={item.href}
                {...(item.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
              >
                {item.badge === "police" ? <PoliceBadge className={styles.policeBadge} /> : null}
                {item.label}
              </a>
            )}
          </span>
        );
      })}
    </nav>
  );
}

/** Slim Runway-style bar: brand · legal/company · social. */
export function SiteFooter({ home = false, showLegal = false }: SiteFooterProps) {
  const { t, locale } = useLocale();
  const domestic = locale === "zh-CN";
  const f = t.home.shellFooter;
  const s = t.home.site;

  const social = ([
    { label: "X / Twitter", kind: "x" as const, href: "#" },
    { label: "Discord", kind: "discord" as const, href: "#" },
    { label: f.mail, kind: "mail" as const, href: `mailto:${f.supportEmail}` },
  ] as const).filter((item) => !domestic || item.kind === "mail");

  return (
    <footer
      className={`${styles.footer}${home ? ` ${styles.footerHome}` : ""}`}
      aria-label={s.footerAria}
    >
      <div className={styles.bar}>
        <div className={styles.brandMeta}>
          <Link className={styles.brand} to="/" aria-label={t.brand}>
            <img
              className={styles.brandMark}
              src={`${import.meta.env.BASE_URL}brand/uiarc-mark.svg`}
              alt=""
              aria-hidden="true"
            />
            <span className={styles.brandName}>{t.brand}</span>
          </Link>

          {showLegal ? (
            <div className={styles.meta}>
              {legalGroups(t.home, domestic).map((items, index) => (
                <MetaRow key={index} items={items} ariaLabel={index ? "备案信息" : s.legalAria} sep={domestic ? "|" : "/"} />
              ))}
            </div>
          ) : null}
        </div>

        <div className={styles.social}>
          <LanguageSwitcher placement="up" className={styles.lang} />
          {social.map((item) => (
            <a
              key={item.label}
              className={styles.socialBtn}
              href={item.href}
              aria-label={item.label}
            >
              <SocialGlyph kind={item.kind} />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
