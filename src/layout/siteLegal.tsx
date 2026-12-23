import type { HomeMessages } from "@/i18n/home-messages";

export type LegalLink = { label: string; href: string; badge?: "police" };
/** Plain strings are facts to read (company, address); links open a policy or a filing. */
export type LegalEntry = string | LegalLink;

export function PoliceBadge({ className }: { className?: string }) {
  return (
    <svg className={className} width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2 4.5 5.2v6.1c0 5 3.2 9.4 7.5 10.7 4.3-1.3 7.5-5.7 7.5-10.7V5.2L12 2Z" fill="#d9a441" stroke="#b37b1e" strokeWidth="1.2" />
      <path d="M12 4.2 6.5 6.6v4.7c0 3.8 2.4 7.2 5.5 8.3 3.1-1.1 5.5-4.5 5.5-8.3V6.6L12 4.2Z" fill="#c9362b" />
      <circle cx="12" cy="11.2" r="2.6" fill="#f7d560" />
    </svg>
  );
}

/** Simplified Chinese follows mainland ICP / PSB filing requirements. */
const DOMESTIC: readonly (readonly LegalEntry[])[] = [
  [
    { label: "《用户协议》", href: "#terms" },
    { label: "《隐私政策》", href: "#privacy" },
    { label: "《模型备案公示说明》", href: "#model-filing" },
    { label: "《AI功能使用规范》", href: "#ai-guidelines" },
  ],
  [
    { label: "京ICP备2026045977号", href: "https://beian.miit.gov.cn/" },
    {
      label: "京公网安备11010802049668号",
      href: "https://beian.mps.gov.cn/#/query/webSearch?code=11010802049668",
      badge: "police",
    },
    "北京跳跃视界智能科技有限公司",
    "地址：北京市海淀区北三环中路甲69号7号楼7层702",
  ],
];

/** Policies first, then filings and company facts. */
export function legalGroups(home: HomeMessages, domestic: boolean): readonly (readonly LegalEntry[])[] {
  if (domestic) return DOMESTIC;
  return [
    [
      { label: home.site.terms, href: "#terms" },
      { label: home.site.privacy, href: "#privacy" },
      { label: home.site.cookieSettings, href: "#cookies" },
    ],
    [home.shellFooter.copy],
  ];
}
