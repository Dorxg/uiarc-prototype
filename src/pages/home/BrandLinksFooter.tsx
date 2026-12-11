import { Link } from "react-router-dom";
import { Icon } from "@/components/Icon";
import { useLocale } from "@/i18n/LocaleProvider";
import styles from "./BrandLinksFooter.module.css";

function BrandMark() {
  return (
    <span className={styles.mark} aria-hidden="true">
      <Icon name="tools-sparkles" size={16} />
    </span>
  );
}

export function BrandLinksFooter() {
  const { t } = useLocale();
  const s = t.home.site;

  const product = [
    { label: s.workbench, to: "/" },
    { label: s.help, to: "/academy" },
  ] as const;

  const social = [
    { label: "X / Twitter", href: "#" },
    { label: "Discord", href: "#" },
  ] as const;

  const legal = [
    { label: s.terms, href: "#" },
    { label: s.privacy, href: "#" },
  ] as const;

  return (
    <footer className={styles.footer} aria-label={s.footerAria}>
      <div className={styles.accent} aria-hidden="true" />

      <div className={styles.inner}>
        <div className={styles.brand}>
          <div className={styles.brandRow}>
            <BrandMark />
            <span className={styles.wordmark}>{t.brand}</span>
          </div>
          <p className={styles.tagline}>{s.tagline}</p>
        </div>

        <nav className={styles.columns} aria-label={s.navAria}>
          <div className={styles.column}>
            <p className={styles.heading}>{s.product}</p>
            <ul className={styles.list}>
              {product.map((item) => (
                <li key={item.label}>
                  <Link className={styles.link} to={item.to}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.column}>
            <p className={styles.heading}>{s.community}</p>
            <ul className={styles.list}>
              {social.map((item) => (
                <li key={item.label}>
                  <a className={styles.link} href={item.href}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.column}>
            <p className={styles.heading}>{s.legal}</p>
            <ul className={styles.list}>
              {legal.map((item) => (
                <li key={item.label}>
                  <a className={styles.link} href={item.href}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>

      <div className={styles.legal}>
        <nav className={styles.legalLinks} aria-label={s.legalAria}>
          <a href="#">User agreement</a>
          <a href="#">Cookie settings</a>
          <a href="#">Privacy policy</a>
        </nav>
        <p className={styles.legalMeta}>
          <span>Prototype Innovation Pte. Ltd.</span>
          <span>UEN: 02644871E</span>
          <span>60 Paya Lebar Road #11-25, Paya Lebar Square Singapore 409051</span>
          <a href="mailto:support@vistap.com">support@vistap.com</a>
        </p>
      </div>

      <p className={styles.watermark} aria-hidden="true">
        jump
      </p>
    </footer>
  );
}
