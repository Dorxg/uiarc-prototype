import { useEffect, useId } from "react";
import { Button } from "@/components/arc/button/button";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import styles from "./ContactDialog.module.css";

type ContactDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Whether the user already has a session. */
  signedIn?: boolean;
  /**
   * Only for guests: close this dialog and open login.
   * After login succeeds, the shell should reopen this dialog so they can scan the QR.
   */
  onClaimLogin?: () => void;
};

/**
 * Welcome-pack contact dialog.
 *
 * Primary path: scan WeCom QR to claim.
 * Guests may sign in first; signed-in users only need the QR (no login CTA).
 */
export function ContactDialog({
  open,
  onOpenChange,
  signedIn = false,
  onClaimLogin,
}: ContactDialogProps) {
  const { t } = useLocale();
  const C = t.top;
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div
      className={styles.backdrop}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onOpenChange(false);
      }}
    >
      <div className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <button
          type="button"
          className={styles.close}
          aria-label={C.contactClose}
          onClick={() => onOpenChange(false)}
        >
          <UseAnimIcon name="indicators-circle-x" size={16} aria-hidden="true" />
        </button>

        <header className={styles.head}>
          <p className={styles.eyebrow}>{C.contactBadge}</p>
          <h2 id={titleId} className={styles.title}>
            {C.contactLead}
            <span className={styles.titleAccent}>{C.contactLeadAccent}</span>
            {C.contactLeadSuffix}
          </h2>
          <p className={styles.tagline}>{C.contactTagline}</p>
        </header>

        <aside className={styles.action} aria-label={C.contactQrHint}>
          <div className={styles.qrCard}>
            <img
              src={`${import.meta.env.BASE_URL}brand/contact-qr.png`}
              alt={C.contactQrHint}
              width={180}
              height={180}
              draggable={false}
            />
          </div>
          <p className={styles.hint}>
            <svg
              className={styles.hintIcon}
              viewBox="0 0 16 16"
              width="14"
              height="14"
              aria-hidden="true"
              focusable="false"
            >
              <path
                fill="currentColor"
                d="M6.2 2C3.3 2 1 3.9 1 6.3c0 1.3.7 2.5 1.8 3.3L2.3 11l1.6-.8c.7.2 1.4.3 2.3.3.2 0 .4 0 .6 0-.1-.3-.2-.6-.2-1 0-2.3 2.3-4.1 5.1-4.1.2 0 .4 0 .6 0C11.6 3.4 9.2 2 6.2 2Zm-1.9 2.9a.7.7 0 1 1 0 1.4.7.7 0 0 1 0-1.4Zm3.8 0a.7.7 0 1 1 0 1.4.7.7 0 0 1 0-1.4Zm1.2 2.4c-2.3 0-4.2 1.5-4.2 3.4 0 1.9 1.9 3.4 4.2 3.4.5 0 1-.1 1.4-.2l1.3.7-.4-1.2c1-.6 1.7-1.6 1.7-2.7 0-1.9-1.9-3.4-4-3.4Zm-1.6 2.5a.6.6 0 1 1 0 1.2.6.6 0 0 1 0-1.2Zm3.2 0a.6.6 0 1 1 0 1.2.6.6 0 0 1 0-1.2Z"
              />
            </svg>
            <span>
              <strong className={styles.hintMain}>{C.contactQrHint}</strong>
              <span className={styles.hintSub}> {C.contactQrSub}</span>
            </span>
          </p>
          <div className={styles.actionButtons}>
            {signedIn ? (
              <Button
                type="button"
                variant="primary"
                size="md"
                className={styles.claim}
                onClick={() => onOpenChange(false)}
              >
                {C.contactDone}
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  className={styles.claim}
                  onClick={() => {
                    onOpenChange(false);
                    onClaimLogin?.();
                  }}
                >
                  {C.contactClaim}
                </Button>
                <button type="button" className={styles.dismiss} onClick={() => onOpenChange(false)}>
                  {C.contactDismiss}
                </button>
              </>
            )}
          </div>
        </aside>

        <section className={styles.perksSection} aria-label={C.contactPerksLabel}>
          <h3 className={styles.perksLabel}>{C.contactPerksLabel}</h3>
          <ol className={styles.perks}>
            {C.contactPerks.map((perk, index) => (
              <li key={perk.title} className={styles.perk}>
                <span className={styles.perkIndex} aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className={styles.perkCopy}>
                  <strong className={styles.perkTitle}>{perk.title}</strong>
                  <span className={styles.perkDesc}>{perk.desc}</span>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
