import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BrandMark } from "@/components/BrandMark";
import { Button } from "@/components/arc/button/button";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import { LoginBannerMotion } from "./LoginBannerMotion";
import { isRegisteredAccount, registerAccount } from "./betaAccounts";
import styles from "./LoginDialog.module.css";

type LoginDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSignedIn?: (email: string) => void;
};

const AUTO_MS = 4200;
const CODE_PATTERN = /^[A-Z0-9-]{6,16}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^1[3-9]\d{9}$/;
const SMS_PATTERN = /^\d{6}$/;
const SMS_RESEND_SECONDS = 60;
const INVITE_EMAIL = "vistap@gmail.com";
const NARROW_QUERY = "(max-width: 760px)";

function subscribeNarrow(listener: () => void) {
  const mql = window.matchMedia(NARROW_QUERY);
  mql.addEventListener("change", listener);
  return () => mql.removeEventListener("change", listener);
}

function LoginShell({
  reduce,
  narrow,
  titleId,
  descId,
  busy,
  closeLabel,
  onClose,
  aside,
  children,
}: {
  reduce: boolean | null;
  narrow: boolean;
  titleId: string;
  descId: string;
  busy: boolean;
  closeLabel: string;
  onClose: () => void;
  aside: ReactNode;
  children: ReactNode;
}) {
  /* transform/opacity only — keeps open/close cheap on the compositor. */
  const sheet = Boolean(narrow);
  return (
    <motion.div
      className={styles.backdrop}
      role="presentation"
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduce ? undefined : { opacity: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        initial={
          reduce ? false : sheet ? { y: "100%" } : { opacity: 0, y: 16 }
        }
        animate={sheet ? { y: 0 } : { opacity: 1, y: 0 }}
        exit={
          reduce ? undefined : sheet ? { y: "100%" } : { opacity: 0, y: 12 }
        }
        transition={
          reduce
            ? { duration: 0 }
            : sheet
              ? { type: "spring", stiffness: 420, damping: 38, mass: 0.8 }
              : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
        }
      >
        <button
          type="button"
          className={styles.close}
          aria-label={closeLabel}
          onClick={onClose}
          disabled={busy}
        >
          <UseAnimIcon name="indicators-circle-x" size={16} aria-hidden="true" />
        </button>
        {aside}
        {children}
      </motion.div>
    </motion.div>
  );
}

export function LoginDialog({ open, onOpenChange, onSignedIn }: LoginDialogProps) {
  const { t, locale } = useLocale();
  const zh = locale.startsWith("zh");
  const L = t.login;
  const reduce = useReducedMotion();
  const narrow = useSyncExternalStore(
    subscribeNarrow,
    () => window.matchMedia(NARROW_QUERY).matches,
    () => false,
  );
  const titleId = useId();
  const descId = useId();
  const bannersId = useId();
  const emailRef = useRef<HTMLInputElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const theme =
    typeof document !== "undefined"
      ? (document.documentElement.dataset.theme as string | undefined)
      : undefined;
  const brandLogoSrc = zh
    ? theme === "light"
      ? `${import.meta.env.BASE_URL}brand/uiarc-lockup-light.png?v=1`
      : `${import.meta.env.BASE_URL}brand/uiarc-lockup.png?v=2`
    : `${import.meta.env.BASE_URL}brand/vistap-lockup.svg?v=4`;
  const brandLogo = (
    <img className={styles.brandLogo} src={brandLogoSrc} alt={t.brand} height={22} draggable={false} />
  );
  const [email, setEmail] = useState("");
  // Identity (email or social) that is not registered yet and must pass a beta code first.
  const [pending, setPending] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState(0);
  const [paused, setPaused] = useState(false);
  // Mainland (zh) phone sign-in state.
  const [phone, setPhone] = useState("");
  const [sms, setSms] = useState("");
  const [referral, setReferral] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [zhError, setZhError] = useState<string | null>(null);
  const [zhMode, setZhMode] = useState<"wechat" | "phone">("wechat");

  const banners = L.banners;
  const active = banners[banner] ?? banners[0];

  const sso = [
    { id: "google", label: L.google, brand: "google" as const },
    { id: "apple", label: L.apple, brand: "apple" as const },
  ];

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => emailRef.current?.focus(), 40);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(id);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) {
      setBanner(0);
      setPending(null);
      setCode("");
      setPhone("");
      setSms("");
      setReferral("");
      setZhError(null);
      setCountdown(0);
      setZhMode("wechat");
    }
  }, [open]);

  useEffect(() => {
    if (pending) codeRef.current?.focus();
  }, [pending]);

  useEffect(() => {
    if (countdown <= 0) return undefined;
    const id = window.setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(id);
  }, [countdown]);

  useEffect(() => {
    if (!open || reduce || paused || banners.length < 2) return;
    const id = window.setInterval(() => {
      setBanner((i) => (i + 1) % banners.length);
    }, AUTO_MS);
    return () => window.clearInterval(id);
  }, [open, reduce, paused, banners.length]);

  const close = () => {
    if (busy) return;
    onOpenChange(false);
  };

  const finish = async (nextEmail: string) => {
    setBusy(true);
    setError(null);
    await new Promise((resolve) => window.setTimeout(resolve, 650));
    setBusy(false);
    onSignedIn?.(nextEmail);
    onOpenChange(false);
    setEmail("");
    setCode("");
    setPending(null);
  };

  // Step 1: look the identity up. Registered accounts sign straight in; new ones get the beta code step.
  const identify = async (identity: string) => {
    setBusy(true);
    setError(null);
    const known = await isRegisteredAccount(identity);
    setBusy(false);
    if (known) {
      void finish(identity);
      return;
    }
    setPending(identity);
  };

  // Step 2: only new accounts reach here. The beta code must be valid before registering.
  const completeNewAccount = (identity: string) => {
    if (!CODE_PATTERN.test(code)) {
      setError(L.invalidCode);
      codeRef.current?.focus();
      return;
    }
    registerAccount(identity);
    void finish(identity);
  };

  const onSocial = (id: string) => {
    const identity = `${id}@vistap.local`;
    // Prototype WeChat QR: click signs in immediately (no beta-code gate).
    if (id === "wechat") {
      registerAccount(identity);
      void finish(identity);
      return;
    }
    if (pending === identity) {
      completeNewAccount(identity);
      return;
    }
    void identify(identity);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const value = email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(value)) {
      setError(L.invalidEmail);
      return;
    }
    if (pending === value) {
      completeNewAccount(value);
      return;
    }
    void identify(value);
  };

  // Mainland (zh): send a mock SMS code. There is no SMS gateway in the prototype.
  const sendZhCode = () => {
    if (!PHONE_PATTERN.test(phone.trim())) {
      setZhError(L.invalidPhone);
      return;
    }
    setZhError(null);
    setCountdown(SMS_RESEND_SECONDS);
  };

  // Mainland (zh): phone + code sign-in. New numbers are registered automatically, no beta code.
  const onZhSubmit = (event: FormEvent) => {
    event.preventDefault();
    const value = phone.trim();
    if (!PHONE_PATTERN.test(value)) {
      setZhError(L.invalidPhone);
      return;
    }
    if (!SMS_PATTERN.test(sms.trim())) {
      setZhError(L.invalidSms);
      return;
    }
    setZhError(null);
    setBusy(true);
    void (async () => {
      const known = await isRegisteredAccount(value);
      if (!known) registerAccount(value);
      setBusy(false);
      void finish(value);
    })();
  };

  // Hero carousel: shared by both locales. The zh variant adds a tag pill and top-centred dots.
  const aside = (
    <aside
      className={styles.aside}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div className={styles.bannerFrame}>
        <div className={styles.bannerViewport} aria-roledescription="carousel" aria-label={L.bannersAria}>
          {banners.map((item, index) => {
            const on = index === banner;
            return (
              <figure
                key={item.id}
                className={styles.bannerSlide}
                data-active={on || undefined}
                aria-hidden={on ? undefined : true}
              >
                <LoginBannerMotion id={item.id} />
              </figure>
            );
          })}
        </div>

        <div className={styles.asideScrim} aria-hidden="true" />

        <div className={styles.asideCaption}>
          <p className={styles.asideKicker}>{zh && active.tag ? active.tag : t.brand}</p>
          <p className={styles.asideTitle} aria-live="polite">
            {active.title}
          </p>
          <p className={styles.asideLead}>{active.lead}</p>
        </div>

        <div
          className={styles.bannerDots}
          role="tablist"
          aria-label={L.bannersAria}
          id={bannersId}
        >
          {banners.map((item, index) => {
            const on = index === banner;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                className={styles.bannerDot}
                aria-selected={on}
                aria-label={item.title}
                tabIndex={on ? 0 : -1}
                onClick={() => setBanner(index)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                    event.preventDefault();
                    setBanner((i) => (i + 1) % banners.length);
                  } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                    event.preventDefault();
                    setBanner((i) => (i - 1 + banners.length) % banners.length);
                  }
                }}
              />
            );
          })}
        </div>
      </div>
    </aside>
  );

  return (
    <AnimatePresence>
      {open ? (
        zh ? (
          <LoginShell
            key="login-zh"
            reduce={reduce}
            narrow={narrow}
            titleId={titleId}
            descId={descId}
            busy={busy}
            closeLabel={L.close}
            onClose={close}
            aside={aside}
          >
            <div className={styles.panel}>
              <header className={styles.head}>
                {brandLogo}
                <h2 id={titleId} className={styles.title}>
                  {L.title}
                </h2>
              </header>

              {!narrow ? (
                <div className={styles.zhTabs} role="tablist" aria-label={L.title}>
                  <button
                    type="button"
                    role="tab"
                    className={styles.zhTab}
                    aria-selected={zhMode === "wechat"}
                    onClick={() => setZhMode("wechat")}
                  >
                    {L.tabWechat}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    className={styles.zhTab}
                    aria-selected={zhMode === "phone"}
                    onClick={() => setZhMode("phone")}
                  >
                    {L.tabPhone}
                  </button>
                </div>
              ) : null}

              {!narrow && zhMode === "wechat" ? (
                <div className={styles.zhWechat} role="tabpanel">
                  <button
                    type="button"
                    className={styles.zhQr}
                    aria-label={L.tabWechat}
                    disabled={busy}
                    onClick={() => onSocial("wechat")}
                  >
                    <span className={styles.zhQrMark} aria-hidden="true">
                      <UseAnimIcon name="messaging-message-circle" size={28} hoverPlay={false} />
                    </span>
                  </button>
                  <p>{L.wechatHint}</p>
                  <p id={descId} className={`${styles.lead} ${styles.leadUnderSubmit}`}>
                    {L.autoRegister}
                  </p>
                </div>
              ) : (
                <form className={styles.form} onSubmit={onZhSubmit} role={narrow ? undefined : "tabpanel"}>
                  <label className={styles.field}>
                    <span>{L.phone}</span>
                    <span className={styles.zhInputWrap}>
                      <input
                        type="tel"
                        name="phone"
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder={L.phonePlaceholder}
                        value={phone}
                        disabled={busy}
                        onChange={(event) => {
                          setPhone(event.target.value.replace(/\D/g, "").slice(0, 11));
                          if (zhError) setZhError(null);
                        }}
                      />
                    </span>
                  </label>

                  <label className={styles.field}>
                    <span>{L.smsCode}</span>
                    <span className={styles.zhInputWrap}>
                      <input
                        className={styles.zhSmsInput}
                        type="text"
                        name="smsCode"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        placeholder={L.smsPlaceholder}
                        value={sms}
                        disabled={busy}
                        onChange={(event) => {
                          setSms(event.target.value.replace(/\D/g, "").slice(0, 6));
                          if (zhError) setZhError(null);
                        }}
                      />
                      <button
                        type="button"
                        className={styles.zhSend}
                        disabled={busy || countdown > 0}
                        onClick={sendZhCode}
                      >
                        {countdown > 0 ? L.resendIn.replace("{s}", String(countdown)) : L.sendCode}
                      </button>
                    </span>
                  </label>

                  <label className={styles.field}>
                    <span>{L.referral}</span>
                    <span className={styles.zhInputWrap}>
                      <input
                        type="text"
                        name="referral"
                        placeholder={L.referralPlaceholder}
                        value={referral}
                        disabled={busy}
                        onChange={(event) => setReferral(event.target.value)}
                      />
                    </span>
                  </label>

                  {zhError ? (
                    <p className={styles.error} role="alert">
                      {zhError}
                    </p>
                  ) : null}

                  <Button type="submit" variant="primary" size="md" loading={busy} className={styles.submit}>
                    {L.loginBtn}
                  </Button>

                  <p id={descId} className={`${styles.lead} ${styles.leadUnderSubmit}`}>
                    {L.autoRegister}
                  </p>
                </form>
              )}

              <p className={styles.foot}>
                <span className={styles.footLine}>{L.agreeBefore}</span>
                <span className={styles.footLinks}>
                  <a href="#terms">{L.userAgreement}</a>
                  <a href="#privacy">{L.privacyPolicy}</a>
                  {" 及 "}
                  <a href="#ai-rules">{L.aiRules}</a>
                </span>
              </p>
            </div>
          </LoginShell>
        ) : (
          <LoginShell
            key="login-en"
            reduce={reduce}
            narrow={narrow}
            titleId={titleId}
            descId={descId}
            busy={busy}
            closeLabel={L.close}
            onClose={close}
            aside={aside}
          >
            <div className={styles.panel}>
              <header className={styles.head}>
                {brandLogo}
                <h2 id={titleId} className={styles.title}>
                  {L.title}
                </h2>
                <p id={descId} className={styles.lead}>
                  {L.lead}
                </p>
              </header>

          <form className={styles.form} onSubmit={onSubmit}>
            {pending ? (
              <div className={styles.betaCard}>
                <label className={styles.field}>
                  <span>{L.code}</span>
                  <span className={styles.beam} data-busy={busy || undefined}>
                    <input
                      ref={codeRef}
                      className={styles.codeInput}
                      type="text"
                      name="betaCode"
                      autoComplete="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      placeholder={L.codePlaceholder}
                      value={code}
                      disabled={busy}
                      onChange={(event) => {
                        setCode(event.target.value.trim().toUpperCase());
                        if (error) setError(null);
                      }}
                    />
                    <span className={styles.beamRing} aria-hidden="true">
                      <span className={styles.beamLight} />
                    </span>
                  </span>
                </label>
                <p className={styles.hint}>
                  {L.codeHintBefore}
                  <a href={`mailto:${INVITE_EMAIL}`}>{L.codeHintLink}</a>
                  {L.codeHintAfter}
                </p>
              </div>
            ) : null}
            <label className={styles.field}>
              <span>{L.email}</span>
              <span className={styles.beam} data-busy={busy || undefined}>
                <input
                  ref={emailRef}
                  type="email"
                  name="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder={L.placeholder}
                  value={email}
                  disabled={busy}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setPending(null);
                    if (error) setError(null);
                  }}
                />
                <span className={styles.beamRing} aria-hidden="true">
                  <span className={styles.beamLight} />
                </span>
              </span>
            </label>
            {error ? (
              <p className={styles.error} role="alert">
                {error}
              </p>
            ) : null}
            <Button type="submit" variant="primary" size="md" loading={busy} className={styles.submit}>
              {L.continueEmail}
            </Button>
          </form>

          <div className={styles.divider} role="separator" aria-label={L.or}>
            <span>{L.or}</span>
          </div>

          <div className={styles.sso}>
            {sso.map((item) => (
              <button
                key={item.id}
                type="button"
                className={styles.ssoBtn}
                disabled={busy}
                onClick={() => onSocial(item.id)}
              >
                <span className={styles.ssoMark} aria-hidden="true">
                  <BrandMark name={item.brand} size={16} title={item.label} />
                </span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <p className={styles.foot}>
            {L.footBefore}{" "}
            <a href="#terms">{L.terms}</a> {L.footAnd} <a href="#privacy">{L.privacy}</a>
            {L.footAfter}
          </p>
            </div>
          </LoginShell>
        )
      ) : null}
    </AnimatePresence>
  );
}
