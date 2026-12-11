import type { UseAnimIconProps } from "@/components/UseAnimIcon";

type L10n = { zh: string; en: string };

export type ContestArticleItem = {
  /** Bold lead-in, e.g. the incentive name. */
  label?: L10n;
  text: L10n;
};

export type ContestArticleBlock = {
  heading: L10n;
  paragraphs?: L10n[];
  items?: ContestArticleItem[];
  link?: { label: L10n; href: string };
};

export type ContestArticleFact = {
  icon: UseAnimIconProps["name"];
  text: L10n;
};

export type ContestArticleLevel = {
  name: L10n;
  reward: L10n;
};

/**
 * Contests whose rules page is an image-and-text detail page (the Academy course-detail layout)
 * instead of the full-bleed Higgsfield-style page. Keyed by Contest.id.
 */
export type ContestArticle = {
  facts: ContestArticleFact[];
  levels: ContestArticleLevel[];
  blocks: ContestArticleBlock[];
  /** Primary action opens this form in a new tab. */
  joinHref: string;
  join: L10n;
};

const t = (zh: string, en: string): L10n => ({ zh, en });

export const CONTEST_ARTICLES: Record<string, ContestArticle> = {
  "contest-wild": {
    join: t("去参与", "Take part"),
    joinHref: "https://maiyamedia.feishu.cn/share/base/form/shrcnn9c6KEWGr5sz8qK5aVykdd",
    facts: [
      { icon: "schedule-clock", text: t("长期开放，无截止日期", "Always open, no deadline") },
      { icon: "identity-users", text: t("面向所有用 AI 做内容的创作者", "For everyone who makes content with AI") },
      { icon: "tools-star", text: t("入驻即送 1,000 积分", "1,000 points on joining") },
      { icon: "indicators-check", text: t("入驻认证邀请码：5dhbgr", "Invite code for verification: 5dhbgr") },
    ],
    levels: [
      {
        name: t("新芽", "Sprout"),
        reward: t("入驻即送 1,000 积分，跑通第一条片子。", "1,000 points on joining to finish your first film."),
      },
      {
        name: t("认证", "Certified"),
        reward: t(
          "首月 2,500 积分 + 月卡，优质作品 500 积分/条。",
          "2,500 points + monthly pass in month one, 500 points per quality work.",
        ),
      },
      {
        name: t("精选", "Selected"),
        reward: t(
          "首月 4,000 积分 + ¥400 扶持金 + 1V1 运营。",
          "4,000 points + ¥400 grant + 1-on-1 operations in month one.",
        ),
      },
      {
        name: t("首席", "Chief"),
        reward: t(
          "首月 8,000 积分 + ¥1,000，官号共创、联合出品。",
          "8,000 points + ¥1,000 in month one, co-creation and co-production with the official account.",
        ),
      },
      {
        name: t("领航导师", "Lead Mentor"),
        reward: t(
          "20,000 积分课程扶持，课程上架销售拿分成。",
          "20,000 points of course support, sell courses for a revenue share.",
        ),
      },
    ],
    blocks: [
      {
        heading: t("活动介绍", "About the plan"),
        paragraphs: [
          t(
            "一条 30 秒的片子，可以是被平台看见的开始；一个公开分享的画布，能让后来者少走一段路；一门认真打磨的课，会长成长期的事业。",
            "A 30-second film can be the start of being seen by the platform; a publicly shared canvas can save those who follow a stretch of the road; a course polished with care can grow into a long-term career.",
          ),
          t(
            "《跳跃视界 野生创作者捕捉计划》面向所有用 AI 做内容的人：入驻即送创作积分，用积分在平台完成第一条片子；作品够好，按月获得积分与现金激励；在「新芽 → 认证 → 精选 → 首席 → 领航导师」五级路径里，逐级解锁积分、月度会员、创作扶持金与 1V1 运营服务。",
            "The Vistap Wild Creator Capture Plan is for everyone who makes content with AI: join and get creation points to finish your first film on the platform; good work earns monthly points and cash; along the five levels Sprout → Certified → Selected → Chief → Lead Mentor you unlock points, monthly membership, creation grants and 1-on-1 operations support.",
          ),
          t(
            "擅长教学的创作者还可升级为领航导师，把经验做成课程在跳跃学院上架销售，获得分成。",
            "Creators who teach well can become Lead Mentors and sell their courses on Vistap Academy for a revenue share.",
          ),
        ],
      },
      {
        heading: t("计划激励", "Incentives"),
        items: [
          {
            label: t("优质作品激励", "Quality works"),
            text: t(
              "认证 500 / 精选 800 / 首席 1,200 积分每条，入选优质另得现金 ¥200/条。",
              "Certified 500 / Selected 800 / Chief 1,200 points each, plus ¥200 cash per work chosen as quality.",
            ),
          },
          {
            label: t("爆款社媒激励", "Viral social posts"),
            text: t(
              "单条播放 ≥10万 / ≥50万 / ≥100万，分别 +1,000 / +3,000 / +8,000 积分。",
              "A single post with ≥100K / ≥500K / ≥1M plays earns +1,000 / +3,000 / +8,000 points.",
            ),
          },
          {
            label: t("伯乐内推", "Referral"),
            text: t(
              "推荐人得对应等级首月积分的一半（新芽 500 / 认证 1,250 / 精选 2,000 / 首席 4,000）。",
              "The referrer gets half of the referred level's first-month points (Sprout 500 / Certified 1,250 / Selected 2,000 / Chief 4,000).",
            ),
          },
        ],
      },
      {
        heading: t("如何加入", "How to join"),
        items: [
          {
            label: t("长期招募", "Open recruitment"),
            text: t(
              "无截止日期；已注册创作者填写《创作者问卷》即可登记。",
              "No deadline; registered creators sign up by filling in the Creator Questionnaire.",
            ),
          },
          {
            label: t("自主报名", "Self sign-up"),
            text: t(
              "站内（tiaoyue.com）注册 → 入驻认证填邀请码 5dhbgr → 填写问卷。",
              "Register on the site (tiaoyue.com) → enter invite code 5dhbgr in creator verification → fill in the questionnaire.",
            ),
          },
          {
            label: t("平台邀请 / 伯乐内推", "Invitation / referral"),
            text: t(
              "定向邀约 1V1 确认初始评级，内推走 3 个工作日快速通道。",
              "Targeted invitations confirm the initial level 1-on-1; referrals take a 3-business-day fast track.",
            ),
          },
          {
            label: t("作品话题", "Hashtags"),
            text: t(
              "发布作品时带上 #跳跃视界 #野生创作者捕捉计划。",
              "Tag published works with #跳跃视界 and #野生创作者捕捉计划.",
            ),
          },
        ],
        link: {
          label: t("填写创作者问卷（飞书表单）", "Fill in the creator questionnaire (Feishu form)"),
          href: "https://maiyamedia.feishu.cn/share/base/form/shrcnn9c6KEWGr5sz8qK5aVykdd",
        },
      },
    ],
  },
};
