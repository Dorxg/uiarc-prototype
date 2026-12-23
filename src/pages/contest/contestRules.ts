import type { UseAnimIconProps } from "@/components/UseAnimIcon";

type L10n = { zh: string; en: string };

export type RulesItem = {
  text: L10n;
  /** Bold lead-in before the text, e.g. a track name. */
  lead?: L10n;
  /** Smaller reference line under the text. */
  note?: L10n;
  /** Renders the text as an external link. */
  href?: string;
};

export type RulesTable = {
  head: L10n[];
  rows: L10n[][];
};

/** One step of the Higgsfield-style prize stage. Listed in display order (2nd, 1st, 3rd). */
export type RulesPodiumPlace = {
  tone: "gold" | "silver" | "bronze";
  label: L10n;
  amount: L10n;
  caption: L10n;
  note?: L10n;
};

/** Smaller awards under the stage. */
export type RulesPodiumExtra = {
  label: L10n;
  amount: L10n;
  caption: L10n;
  note?: L10n;
};

export type RulesPodiumPerk = {
  icon: UseAnimIconProps["name"];
  text: L10n;
};

/** Prize stage shown on the Overview tab in place of the reward table (which stays on the Rules tab). */
export type RulesPodium = {
  places: RulesPodiumPlace[];
  extras?: RulesPodiumExtra[];
  perksLabel?: L10n;
  perks?: RulesPodiumPerk[];
};

export type RulesSection = {
  title: L10n;
  /** Paragraph under the section title. */
  lead?: L10n;
  /** "cards" lays items out as a grid of cards (Higgsfield "工作原理" style). */
  layout?: "list" | "cards";
  /** Overview tab renders this prize stage instead of the section body. */
  podium?: RulesPodium;
  items?: RulesItem[];
  table?: RulesTable;
  /** Also show this section on the Overview tab (tracks, key rewards). The Rules tab always shows every section. */
  overview?: boolean;
};

export type RulesTimelineStep = {
  label: L10n;
  date: L10n;
  /** Current phase of the contest. */
  active?: boolean;
};

/** Key facts shown in the Overview side card (Higgsfield "ESSENTIALS"). */
export type RulesEssential = {
  label: L10n;
  value: L10n;
};

export type ContestRules = {
  /** One line under the title: timing, taken from the activity doc. */
  period: L10n;
  tagline: L10n;
  taglineSub: L10n;
  taglineNote?: L10n;
  /** Big number above the title on the hero (Higgsfield-style prize pool). */
  prizeHero: L10n;
  /** Caption under the big number. */
  prizeHeroLabel: L10n;
  intro: L10n[];
  essentials?: RulesEssential[];
  timeline: RulesTimelineStep[];
  sections: RulesSection[];
  /** Label of the call-to-action on the rules page. */
  cta: L10n;
  /** Shown when the doc does not carry the full rules yet. */
  pending?: L10n;
};

const t = (zh: string, en: string): L10n => ({ zh, en });

/**
 * Rules per contest, keyed by Contest.id.
 * Source: 飞书「跳跃视界首页-赛事活动优化页面」— the "官网规则展示" block of each activity.
 * Page layout follows Higgsfield contest pages (hero → timeline → overview / rules).
 * https://maiyamedia.feishu.cn/wiki/UnpGwQXpGiTBbkk8elgc2p1bn1b
 */
export const CONTEST_RULES: Record<string, ContestRules> = {
  "contest-mirror": {
    period: t("活动时间：2026.12.08 – 2026.12.31", "Runs 2026.12.08 – 2026.12.31"),
    tagline: t("「相由心生」", "“As the Heart, So the Face”"),
    taglineSub: t("让心意入镜，让真身显形", "Let sincerity into the frame, let true selves appear"),
    taglineNote: t("镜，照谁，便像谁", "The mirror becomes whoever it looks upon"),
    prizeHero: t("500,000", "500,000"),
    prizeHeroLabel: t("积分奖池 · 另有 30,000 元现金", "Point pool · plus ¥30,000 cash"),
    intro: [
      t(
        "世间有一面知心古镜。镜中镜灵与人的样貌，从来不由自己决定——而是由对面之人是否愿意倾听、是否看得见真心而定。寒来暑往，镜面蒙尘。这一次，跳跃视界邀请所有创作者拿起镜头，去照见那些被忽略的心意：一次迟到的倾听、一句没说出口的话、一只等你回家的猫、一座亮起灯的城市。",
        "There is a mirror in the world that knows the heart. How the spirit in the mirror and the person before it look is never up to them alone — it depends on whether the other side is willing to listen and able to see true feeling. Seasons pass and the glass grows dusty. This time, Vistap invites every creator to pick up the lens and reveal the intentions that go unnoticed: a late moment of listening, a word left unsaid, a cat waiting at home, a city where the lights come on.",
      ),
      t(
        "双向的心意传递，才是点亮镜子的法术。镜，照谁，便像谁。我们期待在同一个世界观下，看见一千种不同的「点亮」。故事可以开放式收尾，但请正向表达——这里没有恶人与复仇，没有背叛与虐心，矛盾来自「隔阂、误解、看不见彼此」，而解法，永远是「好好交谈、看见真心」。",
        "Only two-way sincerity lights the mirror. The mirror becomes whoever it looks upon. We hope to see a thousand different kinds of “lighting up” within one shared world. Stories may end open, but please keep the tone positive — there are no villains or revenge, no betrayal or cruelty. Conflict comes from “estrangement, misunderstanding, not seeing each other,” and the answer is always “talk properly, see the true heart.”",
      ),
    ],
    essentials: [
      { label: t("活动时间", "Dates"), value: t("2026.12.08 – 12.31", "Dec 8 – 31, 2026") },
      { label: t("作品时长", "Length"), value: t("60 秒以上（赛道⑤教学类 3 分钟以上）", "60 seconds or more (Track ⑤ tutorials: 3 minutes+)") },
      { label: t("邀请码", "Invite code"), value: t("wbfu49（入驻认证时填写）", "wbfu49 (enter during verification)") },
      { label: t("总奖池", "Total pool"), value: t("30,000 元现金 + 500,000 积分", "¥30,000 cash + 500,000 points") },
    ],
    timeline: [
      { label: t("作品征集", "Entries open"), date: t("12.08 – 12.28", "12.08 – 12.28"), active: true },
      { label: t("评审", "Judging"), date: t("12.29 – 12.30", "12.29 – 12.30") },
      { label: t("获奖公示", "Winners"), date: t("12.31", "12.31") },
    ],
    sections: [
      {
        title: t("活动时间", "Schedule"),
        table: {
          head: [t("阶段", "Stage"), t("时间", "Date")],
          rows: [
            [t("开镜（活动开始）", "Opening (contest starts)"), t("2026年12月8日 00:00", "Dec 8, 2026, 00:00")],
            [t("截稿", "Submission deadline"), t("2026年12月28日 23:59", "Dec 28, 2026, 23:59")],
            [t("评审", "Judging"), t("2026年12月29日 – 12月30日", "Dec 29 – 30, 2026")],
            [t("镜主揭晓（颁奖公示）", "Mirror Master reveal (winners announced)"), t("2026年12月31日", "Dec 31, 2026")],
          ],
        },
      },
      {
        title: t("参与方式", "How to enter"),
        items: [
          {
            text: t(
              "登录跳跃视界（tiaoyue.com），使用平台创作工具完成作品。",
              "Sign in to Vistap (tiaoyue.com) and make your work with the platform's creation tools.",
            ),
          },
          {
            text: t(
              "通过「跳跃视界」站内（www.tiaoyue.com）右上角注册登录。所有参与本活动的用户，在完成跳跃视界入驻认证时必须填写邀请码：wbfu49（已经注册了的创作者，直接问卷登记即可）。",
              "Register or sign in at www.tiaoyue.com (top right). Everyone entering must enter invite code wbfu49 when completing Vistap creator verification. Creators already registered only need to submit the questionnaire.",
            ),
          },
          {
            text: t("将成片发布至站内活动页对应赛道。", "Publish the finished film to the matching track on the contest page."),
          },
          {
            text: t(
              "同步发布至抖音等站外平台，并带话题 #跳跃视界#来，照个镜，回传链接可获传播加成分。",
              "Also publish to Douyin and other platforms with the hashtags #跳跃视界 and #来，照个镜, then submit the link back to earn a reach bonus.",
            ),
          },
          {
            text: t(
              "作品时长 60 秒以上（赛道⑤教学类为 3 分钟以上）。",
              "Length: 60 seconds or more (Track ⑤ tutorials: 3 minutes or more).",
            ),
          },
        ],
      },
      {
        title: t("赛道设置", "Tracks"),
        overview: true,
        layout: "cards",
        lead: t(
          "五个赛道不是按题材分的，是按「你从哪个角度讲这个故事」分的。所以不管你做志怪、真人、萌宠还是 3D，都能找到位置。一条作品只投一个赛道，同一个人可以投多个赛道。",
          "The five tracks are split by the angle you tell the story from, not by subject, so whether you make ghost stories, live action, pets or 3D, you will find a place. Each work enters one track; one creator can enter several tracks.",
        ),
        items: [
          {
            lead: t("赛道① 看见", "Track ① Seeing"),
            text: t(
              "不用大情节，就拍生活里最普通的一幕：一个人终于被另一个人认真看见。靠细节和真实感打动人。",
              "No big plot needed. Film an ordinary moment in daily life where one person is finally truly seen by another. Move people through detail and authenticity.",
            ),
            note: t(
              "参考方向：一次迟到的倾听、等你回家的三分钟、老照片里没说出口的话；真人实拍、AI真人、动画、萌宠均可。",
              "Ideas: a late moment of listening, three minutes waiting for someone to come home, words left unsaid in an old photo. Live action, AI live action, animation and pets are all welcome.",
            ),
          },
          {
            lead: t("赛道② 反转", "Track ② Reversal"),
            text: t(
              "开头两人不对付或有误会，中间来个反转，最后互相理解。要有一集完整剧情，人物关系前后得有明显变化。",
              "Two people start at odds or misunderstand each other, a twist comes in the middle, and they understand each other by the end. One complete episode, with a clear change in the relationship.",
            ),
            note: t(
              "参考方向：《聊斋志异》等古典志怪故事新编（如冷门篇目只改一条设定，让镜灵因被看见真心而现出真身）、AI真人 IP 单集剧情、萌宠拟人、都市轻喜剧。",
              "Ideas: retellings of classics such as Strange Tales from a Chinese Studio (change one setting in an obscure tale so the mirror spirit reveals its true form when its heart is seen), single-episode AI live-action IP, anthropomorphised pets, urban light comedy.",
            ),
          },
          {
            lead: t("赛道③ 关系", "Track ③ Relationship"),
            text: t(
              "拍「长期相处如何把彼此塑造成现在的样子」。",
              "Show how long years together shape each other into who they are now.",
            ),
            note: t(
              "参考方向：萌宠的两副模样、亲子、人与一座城、被照顾了十年的旧物件。",
              "Ideas: a pet's two faces, parent and child, a person and a city, an object cared for for ten years.",
            ),
          },
          {
            lead: t("赛道④ 奇观", "Track ④ Spectacle"),
            text: t(
              "不用管现实逻辑，放心做特效，这条赛道比的是视觉爽感和想象力。",
              "Real-world logic is optional — go all out on effects. This track rewards visual thrill and imagination.",
            ),
            note: t(
              "参考方向：随理解点灯的城市、吸收善意的机械、随交谈愈合的裂缝世界、虚幻 3D 场景。",
              "Ideas: a city whose lights come on with understanding, machines that absorb kindness, a crack in the world that heals as people talk, surreal 3D scenes.",
            ),
          },
          {
            lead: t("赛道⑤ 方法", "Track ⑤ Method"),
            text: t(
              "拍一支教程，把你做这条片子的全过程一步一步讲清楚，别人看完能照着做。这几步都要讲到：怎么想选题、怎么定角色和画面、用哪个模型、提示词怎么写、怎么保证人物前后长得一样、最后怎么剪成片。",
              "Make a tutorial that walks through the whole process of your film step by step, so viewers can follow along. Cover how you choose the topic, define characters and visuals, which model you use, how you write prompts, how you keep characters consistent, and how you cut the final film.",
            ),
            note: t(
              "参考方向：志怪画风复刻全流程教学、AI 真人剧情一致性教学、「心意点亮」转场特效制作教学、萌宠拟人工作流教学。",
              "Ideas: full workflow for a ghost-story look, character consistency in AI live action, a “light up with sincerity” transition effect, anthropomorphised pet workflow.",
            ),
          },
        ],
      },
      {
        title: t("投稿画风（全部赛道适用）", "Accepted styles (all tracks)"),
        lead: t(
          "本次全部赛道均接受以下画风，任选一种创作即可，不分组、不额外限制。",
          "All tracks accept the styles below. Pick any one; there are no groups and no extra limits.",
        ),
        items: [
          {
            lead: t("动画类", "Animation"),
            text: t("动漫、国风动画、3D 渲染人物（绘画脸 / 渲染脸）。", "Anime, Chinese-style animation, 3D rendered characters (painted or rendered faces)."),
          },
          {
            lead: t("真人类", "Live action"),
            text: t("AI 数字人、实拍素材 AI 加工、纯实拍（写实人脸）。", "AI digital humans, AI-processed live footage, pure live action (realistic faces)."),
          },
          {
            lead: t("混合类", "Mixed"),
            text: t(
              "背景动漫 + 人物半写实等半写实混合画风；萌宠拟人、虚幻 3D 场景等 AI 画风同样欢迎。",
              "Anime backgrounds with semi-realistic characters and other semi-realistic mixes. Anthropomorphised pets and surreal 3D scenes in AI styles are also welcome.",
            ),
          },
        ],
      },
      {
        title: t("奖励设置", "Rewards"),
        overview: true,
        podium: {
          places: [
            {
              tone: "silver",
              label: t("赛道魁首", "Track Champion"),
              amount: t("30,000", "30,000"),
              caption: t("积分 + 2,000 元现金", "points + ¥2,000 cash"),
              note: t("各赛道第一名 · 共 5 名", "1st in each track · 5 winners"),
            },
            {
              tone: "gold",
              label: t("镜主", "Mirror Master"),
              amount: t("50,000", "50,000"),
              caption: t("积分 + 8,000 元现金", "points + ¥8,000 cash"),
              note: t("大主题总冠军 · 1 名", "Grand champion · 1 winner"),
            },
            {
              tone: "bronze",
              label: t("赛道黑马", "Track Dark Horse"),
              amount: t("10,000", "10,000"),
              caption: t("积分", "points"),
              note: t("各赛道第 2–4 名 · 共 15 名", "2nd–4th in each track · 15 winners"),
            },
          ],
          extras: [
            {
              label: t("组合奖「镜之两面」", "Combo “Two Faces”"),
              amount: t("20,000", "20,000"),
              caption: t("积分 + 2,000 元现金 · 共 2 名", "points + ¥2,000 cash · 2 winners"),
              note: t(
                "任选 2 个赛道各投 1 条，按 2 条作品总播放量排名",
                "One work in each of two tracks, ranked by combined plays",
              ),
            },
            {
              label: t("单项奖", "Single awards"),
              amount: t("4 项", "4 awards"),
              caption: t("最佳美术 / 剧本 / 创意 / 出圈", "Best art / script / creativity / breakout"),
            },
            {
              label: t("参与激励池", "Incentive pool"),
              amount: t("70,000", "70,000"),
              caption: t("积分 · 播放量超 1,000 即可平分", "points · shared by works with 1,000+ plays"),
              note: t("已获其他奖项的作品不再参与平分", "Works that already won another award do not share"),
            },
          ],
          perksLabel: t("获奖另享", "Winners also get"),
          perks: [
            { icon: "tools-star", text: t("镜主直通首席勋章", "Mirror Master: direct Chief badge") },
            { icon: "schedule-clock", text: t("奖励积分自发放起 120 天内有效", "Points valid for 120 days from issue") },
          ],
        },
        table: {
          head: [t("奖项", "Award"), t("名额", "Qty"), t("奖励", "Reward")],
          rows: [
            [
              t("🏆 镜主（大主题总冠军）", "🏆 Mirror Master (grand champion)"),
              t("1", "1"),
              t("8,000 元现金 + 50,000 积分 + 首席勋章直通", "¥8,000 cash + 50,000 points + direct Chief badge"),
            ],
            [
              t("🥇 赛道魁首（各赛道第一名）", "🥇 Track Champion (1st in each track)"),
              t("5", "5"),
              t("各 2,000 元现金 + 30,000 积分", "¥2,000 cash + 30,000 points each"),
            ],
            [
              t("🥈 赛道黑马（各赛道第 2–4 名）", "🥈 Track Dark Horse (2nd–4th in each track)"),
              t("15", "15"),
              t("各 10,000 积分", "10,000 points each"),
            ],
            [
              t(
                "🪞 组合奖「镜之两面」（任选 2 个赛道各投 1 条，按 2 条作品总播放量排名）",
                "🪞 Combo award “Two Faces of the Mirror” (one work in each of two tracks, ranked by combined plays)",
              ),
              t("2", "2"),
              t("各 2,000 元现金 + 20,000 积分", "¥2,000 cash + 20,000 points each"),
            ],
            [
              t("⭐ 单项奖（最佳美术 / 最佳剧本 / 最佳创意 / 最佳出圈）", "⭐ Single awards (best art / script / creativity / breakout)"),
              t("4", "4"),
              t("—", "—"),
            ],
            [
              t("🌱 参与激励池（作品播放量超 1,000 即可参与平分）", "🌱 Incentive pool (works with over 1,000 plays share)"),
              t("不限", "Open"),
              t(
                "70,000 积分由达标作品平分（已获其他奖项的作品不再参与平分）",
                "70,000 points split among qualifying works (works that already won another award do not share)",
              ),
            ],
          ],
        },
        items: [
          {
            text: t("所有奖励积分自发放起 120 天内有效。", "All reward points are valid for 120 days from issue."),
          },
        ],
      },
      {
        title: t("评审标准", "Judging criteria"),
        table: {
          head: [t("维度", "Criterion"), t("权重", "Weight"), t("说明", "Notes")],
          rows: [
            [
              t("扣题度", "Relevance to theme"),
              t("30%", "30%"),
              t(
                "是否扣住「相由心生·双向心意点亮」的世界观与所选赛道视角，且包含至少一次肉眼可见的形态变化（镜面点亮、毛色发亮、脸色回暖、城市点灯等「可见变化时刻」）。",
                "Does the work stay true to the “as the heart, so the face · two-way sincerity lights up” world and the chosen track's angle, and include at least one visible change (the mirror lighting up, fur glowing, a face warming, city lights coming on)?",
              ),
            ],
            [
              t("完成度", "Execution"),
              t("30%", "30%"),
              t("叙事完整性、画面质量、音效节奏。", "Narrative completeness, picture quality, sound and pacing."),
            ],
            [
              t("创意度", "Creativity"),
              t("25%", "25%"),
              t("题材、视角、视觉表达的新颖程度。", "Novelty of subject, angle and visual expression."),
            ],
            [
              t("传播力", "Reach"),
              t("15%", "15%"),
              t(
                "发到抖音等站外平台后的播放和互动数据，以及是否链接回传。",
                "Plays and engagement on Douyin and other platforms after posting, and whether the link was submitted back.",
              ),
            ],
          ],
        },
        items: [
          {
            text: t(
              "作品评审由跳跃视界平台统一评定，单项奖可与主奖项兼得。",
              "Works are judged centrally by the Vistap platform. Single awards can be combined with main awards.",
            ),
          },
        ],
      },
      {
        title: t("投稿要求", "Submission requirements"),
        items: [
          {
            text: t(
              "作品须为本次活动的原创内容，AI 生成比例不限，但须注明使用的平台工具与模型。",
              "Works must be original to this contest. There is no limit on AI share, but you must state the platform tools and models used.",
            ),
          },
          {
            text: t(
              "内容须遵守平台社区规范，不出现恶意攻击、复仇虐心、血腥恐怖等负向情节。",
              "Content must follow platform community guidelines: no malicious attacks, revenge or cruelty, gore or horror.",
            ),
          },
          {
            text: t(
              "每位创作者每个赛道限投 2 条，可跨赛道参与。",
              "Each creator may submit up to 2 works per track, and may enter across tracks.",
            ),
          },
          {
            text: t(
              "组合奖：同一创作者任选 2 个赛道各投 1 条（共 2 条，须为不同赛道、不同题材的独立成片），按这 2 条作品的播放量总和排名，取前 2 名。",
              "Combo award: pick two tracks and enter one work in each (two independent films in different tracks and subjects). Ranked by combined plays; the top 2 win.",
            ),
          },
          {
            text: t(
              "获奖作品的制作过程素材有机会被赛道⑤收录为官方教学内容（自愿参与，另享模板权益）。",
              "Production material from winning works may be included as official tutorial content in Track ⑤ (voluntary, with template benefits).",
            ),
          },
        ],
      },
      {
        title: t("其他说明", "Other notes"),
        items: [
          {
            text: t(
              "获奖名单将于 12 月 31 日在跳跃视界站内及官方社区公示。",
              "Winners will be announced on December 31 on Vistap and in the official community.",
            ),
          },
          {
            text: t(
              "作品版权归创作者所有，平台享有活动宣传期的展示与推广权限。",
              "Creators keep the copyright to their works; the platform may display and promote works during the contest's publicity period.",
            ),
          },
          {
            text: t("活动最终解释权归跳跃视界所有。", "Vistap reserves the final right of interpretation."),
          },
        ],
      },
    ],
    cta: t("去创作", "Start creating"),
  },

  "contest-wild": {
    period: t(
      "长期开放　·　加入时间：即日起，无截止（作品须为 11.19 及之后创作）",
      "Always open  ·  Join any time, no deadline (works must be created on or after 11.19)",
    ),
    tagline: t("「创作有回响」", "“Creation Echoes”"),
    taglineSub: t("入驻即送积分，好作品月月有激励", "Points on joining; good work earns monthly rewards"),
    taglineNote: t("从新芽创作者，到跳跃学院导师", "From sprout creator to Vistap Academy mentor"),
    prizeHero: t("1,000", "1,000"),
    prizeHeroLabel: t("入驻即送积分 · 月月有激励", "Points on joining · monthly rewards"),
    intro: [
      t(
        "一条 30 秒的片子，可以是被平台看见的开始；一个公开分享的画布，能让后来者少走一段路；一门认真打磨的课，会长成长期的事业。",
        "A 30-second film can be the start of being seen by the platform; a publicly shared canvas can save those who follow a stretch of the road; a course polished with care can grow into a long-term career.",
      ),
      t(
        "《跳跃视界 野生创作者捕捉计划》面向所有用 AI 做内容的人：入驻即送创作积分，用积分在平台完成第一条片子；作品够好，按月获得积分与现金激励；在「新芽 → 认证 → 精选 → 首席 → 领航导师」五级路径里，逐级解锁积分、月度会员、创作扶持金与 1V1 运营服务。擅长教学的创作者还可升级为领航导师，把经验做成课程在跳跃学院上架销售，获得分成。",
        "The Vistap Wild Creator Capture Plan is for everyone who makes content with AI: join and get creation points to finish your first film on the platform; good work earns monthly points and cash; along the five levels Sprout → Certified → Selected → Chief → Lead Mentor you unlock points, monthly membership, creation grants and 1-on-1 operations support. Creators who teach well can become Lead Mentors and sell their courses on Vistap Academy for a revenue share.",
      ),
    ],
    timeline: [
      { label: t("长期开放", "Always open"), date: t("即日起", "From today"), active: true },
      { label: t("入驻认证", "Join & verify"), date: t("邀请码 5dhbgr", "Invite code 5dhbgr") },
      { label: t("五级成长", "Five levels"), date: t("新芽 → 领航导师", "Sprout → Lead Mentor") },
    ],
    sections: [
      {
        title: t("五级成长路径", "Five growth levels"),
        overview: true,
        items: [
          { text: t("入驻即送 1,000 积分，跑通第一条片子 | 新芽", "1,000 points on joining to finish your first film | Sprout") },
          { text: t("首月 2,500 积分 + 月卡，优质作品 500 积分/条 | 认证", "2,500 points + monthly pass in month one, 500 points per quality work | Certified") },
          { text: t("首月 4,000 积分 + ¥400 扶持金 + 1V1 运营 | 精选", "4,000 points + ¥400 grant + 1-on-1 operations in month one | Selected") },
          { text: t("首月 8,000 积分 + ¥1,000，官号共创、联合出品 | 首席", "8,000 points + ¥1,000 in month one, co-creation and co-production with the official account | Chief") },
          { text: t("20,000 积分课程扶持，课程上架销售拿分成 | 领航导师", "20,000 points of course support, sell courses for a revenue share | Lead Mentor") },
        ],
      },
      {
        title: t("计划激励", "Incentives"),
        overview: true,
        items: [
          {
            text: t(
              "优质作品激励：认证 500 / 精选 800 / 首席 1,200 积分每条，入选优质另得现金 ¥200/条",
              "Quality works: Certified 500 / Selected 800 / Chief 1,200 points each, plus ¥200 cash per work chosen as quality",
            ),
          },
          {
            text: t(
              "爆款社媒激励：单条播放 ≥10万 / ≥50万 / ≥100万，分别 +1,000 / +3,000 / +8,000 积分",
              "Viral social posts: a single post with ≥100K / ≥500K / ≥1M plays earns +1,000 / +3,000 / +8,000 points",
            ),
          },
          {
            text: t(
              "伯乐内推：推荐人得对应等级首月积分的一半（新芽 500 / 认证 1,250 / 精选 2,000 / 首席 4,000）",
              "Referral: the referrer gets half of the referred level's first-month points (Sprout 500 / Certified 1,250 / Selected 2,000 / Chief 4,000)",
            ),
          },
        ],
      },
      {
        title: t("加入节点", "How to join"),
        items: [
          {
            text: t(
              "长期开放招募，无截止日期；已注册创作者填写《创作者问卷》即可登记",
              "Open recruitment with no deadline; registered creators sign up by filling in the Creator Questionnaire",
            ),
          },
          {
            text: t(
              "自主报名：站内（tiaoyue.com）注册 → 入驻认证填邀请码 5dhbgr → 填写问卷",
              "Self sign-up: register on the site (tiaoyue.com) → enter invite code 5dhbgr in creator verification → fill in the questionnaire",
            ),
          },
          {
            text: t(
              "平台邀请 / 伯乐内推：定向邀约 1V1 确认初始评级，内推走 3 个工作日快速通道",
              "Platform invitation / referral: targeted invitations confirm the initial level 1-on-1; referrals take a 3-business-day fast track",
            ),
          },
          { text: t("作品发布带话题 #跳跃视界 #野生创作者捕捉计划", "Tag published works with #跳跃视界 #野生创作者捕捉计划") },
        ],
      },
      {
        title: t("问卷入口", "Questionnaire"),
        items: [
          {
            text: t("创作者问卷（飞书表单）", "Creator questionnaire (Feishu form)"),
            href: "https://maiyamedia.feishu.cn/share/base/form/shrcnn9c6KEWGr5sz8qK5aVykdd",
          },
        ],
      },
    ],
    cta: t("去参与", "Take part"),
  },

  "contest-stardom": {
    period: t("活动时间：2026.10.16 – 2026.12.15", "Runs 2026.10.16 – 2026.12.15"),
    tagline: t("「一跃成名」", "“Overnight Stardom”"),
    taglineSub: t("跳跃视界 AI 剧情大赛 · 20 万+ 现金 · 350 万+ 积分算力", "Vistap AI Drama Contest · ¥200K+ cash · 3.5M+ points"),
    taglineNote: t("用跳跃视界，把想法变成作品，让世界看见你的故事", "Turn ideas into films with Vistap and let the world see your story"),
    prizeHero: t("3,500,000+", "3,500,000+"),
    prizeHeroLabel: t("积分算力 · 另有 20 万+ 现金奖池", "Compute points · plus ¥200K+ cash pool"),
    intro: [
      t(
        "跳跃视界作为一个懂内容的 AI 创作工具——懂剧情、懂节奏、懂画面，帮你把脑子里的好想法变成看得见的作品。好工具配好舞台，这一次，我们想让你的作品被百万观众看见。",
        "Vistap is an AI creation platform built for storytelling—pacing, framing, and narrative. Great tools deserve a great stage, and this time we want millions of viewers to see your work.",
      ),
      t(
        "无论你是已经有粉丝基础的剧情号，还是刚接触 AI 创作的新手，只要你有故事、有创意，这里就是你的舞台。主奖与播放量普惠激励并行，同一部作品可同时获得主奖、7 天奖与 72 小时爆款奖。",
        "Whether you already run a drama channel or are brand new to AI filmmaking, if you have a story to tell, this is your stage. Main awards and view-based incentives run in parallel and stack on the same entry.",
      ),
    ],
    essentials: [
      { label: t("投稿时间", "Submissions"), value: t("2026.10.16 00:00 – 12.15 24:00", "Oct 16 – Dec 15, 2026") },
      { label: t("作品要求", "Format"), value: t("时长 ≥ 30s，题材与投稿数量不限", "≥ 30s, any genre, unlimited entries") },
      { label: t("必带话题", "Hashtags"), value: t("#一跃成名 #跳跃视界AI剧情大赛 #跳跃视界", "#一跃成名 #跳跃视界AI剧情大赛 #跳跃视界") },
      { label: t("总奖池", "Total pool"), value: t("20 万+ 现金 + 350 万+ 积分算力", "¥200K+ cash + 3.5M+ points") },
    ],
    timeline: [
      { label: t("创作投稿", "Submissions"), date: t("10.16 – 12.15", "10.16 – 12.15"), active: true },
      { label: t("评审阶段", "Judging"), date: t("12.16 – 12.20", "12.16 – 12.20") },
      { label: t("获奖公示", "Winners"), date: t("赛期结束后 10 个工作日", "10 business days after close") },
    ],
    sections: [
      {
        title: t("一、赛程日历", "1. Schedule"),
        lead: t(
          "各阶段时间以官方最终公告为准；作品须在 2026 年 10 月 16 日 00:00 — 12 月 15 日 24:00 内发布，必挂大赛话题并完成站内投稿方可计入参赛数据。",
          "Official announcements prevail. Works must be published between Oct 16 and Dec 15, 2026 with the required hashtags and submitted on Vistap to qualify.",
        ),
        table: {
          head: [t("阶段", "Stage"), t("时间", "Date")],
          rows: [
            [t("开赛官宣", "Kickoff"), t("2026 年 10 月 16 日", "Oct 16, 2026")],
            [t("创作投稿", "Submissions"), t("10 月 16 日 00:00 — 12 月 15 日 24:00", "Oct 16 00:00 – Dec 15 24:00")],
            [t("数据截止", "Data cutoff"), t("12 月 15 日 24:00", "Dec 15 24:00")],
            [t("评审阶段", "Judging"), t("12 月 16 日 — 12 月 20 日", "Dec 16 – Dec 20")],
            [t("获奖公示", "Winners announced"), t("赛期结束后 10 个工作日", "10 business days after close")],
            [t("奖励发放", "Prize payout"), t("公示结束后 20 个工作日", "20 business days after announcement")],
          ],
        },
      },
      {
        title: t("二、参赛资格与创作要求", "2. Eligibility & Creation Requirements"),
        layout: "cards",
        items: [
          {
            lead: t("账号须知", "Account"),
            text: t(
              "参赛手机号需与「跳跃视界」注册手机号一致；未绑定或绑定不一致的手机号，作品不计入参赛数据。",
              "Your contest phone number must match your Vistap account phone number, otherwise entries will not count.",
            ),
          },
          {
            lead: t("作品时长与题材", "Length & Genre"),
            text: t(
              "时长 ≥ 30 秒，题材与投稿数量不限：AI 短剧、剧情短片、解说剧、动画、图生视频、单人口播剧情等均可，主奖取数据最优作品评审。",
              "≥ 30s with no limit on genre or number of entries: AI dramas, shorts, narration, animation, and more. Main awards evaluate your best-performing entry.",
            ),
          },
          {
            lead: t("发布与话题规范", "Publishing & Tags"),
            text: t(
              "发布至抖音个人账号并带 #一跃成名 #跳跃视界AI剧情大赛 #跳跃视界，添加「AI 自主声明」，不得添加其他平台相关标签，并及时在站内【赛事】专区完成投稿。",
              "Publish to your personal Douyin account with the three official hashtags and AI disclosure, avoid competing platform tags, and submit the Douyin link on Vistap.",
            ),
          },
          {
            lead: t("制作与合规", "Creation & Compliance"),
            text: t(
              "完整作品须使用「跳跃视界」制作且后台可追溯；须为本人原创，赛期不可设为私密或删除，严禁搬运盗用。",
              "Full works must be created on Vistap with traceable workflow records. Must be original and kept public during the contest.",
            ),
          },
          {
            lead: t("投稿激励", "Early Submission Bonus"),
            text: t(
              "前 100 名投稿合规作品奖励 1,000 积分，加码赠送价值 699 元训练营直播课程及专属训练营群（每账号限享 1 次）。",
              "First 100 compliant entries earn 1,000 points plus a ¥699 live bootcamp course and exclusive group access (once per account).",
            ),
          },
          {
            lead: t("邀请有礼", "Referral Bonus"),
            text: t(
              "邀请好友参赛并完成一次合规投稿，每成功 1 位，你与好友各得 200 积分，多邀多得（活动结束后统一发放）。",
              "Invite a friend to submit a compliant entry and both of you earn 200 points per successful referral.",
            ),
          },
        ],
      },
      {
        title: t("三、投稿渠道与证明材料", "3. Submission & Proof"),
        items: [
          {
            lead: t("站内投稿入口", "Where to submit"),
            text: t(
              "通过跳跃视界站内（www.tiaoyue.com）进入【赛事】专区 →【立即投稿】（1 条作品只需投稿 1 次，抖音链接须为抖音作品链接）。",
              "Submit via Vistap (www.tiaoyue.com) → Contests → Submit Now (submit each Douyin video link once).",
            ),
          },
          {
            lead: t("邀约人填写与数据更新", "Referrer & updates"),
            text: t(
              "参赛邀约人填写抖音昵称即可，无邀约人可留空；在【历史投稿】→【编辑】中可随时更新【播放量】与【作品播放量截图】。",
              "Optionally enter your referrer's Douyin handle. Update views and analytics screenshots anytime under Past Submissions → Edit.",
            ),
          },
          {
            lead: t("作品创作证明（二选一）", "Creation proof (choose one)"),
            text: t(
              "【画布】创作：打开作品对应画布 → 右上角「发布与分享」→ 复制「分享链接」填入作品画布链接；【一键流】创作：在投稿页上传创作页面完整操作截图。",
              "Canvas: share link from Publish & Share. One-click workflow: upload full workspace screenshots on the submission form.",
            ),
          },
          {
            lead: t("播放量截图路径", "Analytics screenshot path"),
            text: t(
              "手机端：抖音 App → [我] → 参赛作品 → 右下角 [...] → 左滑 [数据分析]；电脑端：抖音个人主页 → 参赛作品 → 右下角 [...] → [数据分析]。",
              "Mobile: Douyin → Me → Video → [...] → Analytics. Desktop: Profile → Video → [...] → Analytics.",
            ),
          },
        ],
      },
      {
        title: t("四、评委阵容及评分规则", "4. Judges & Scoring"),
        overview: true,
        layout: "cards",
        lead: t(
          "本届评委团由剧情赛道头部 AIGC 创作者组成，采用「播放量 + 评委专业评分 + 剧情差异化」三维综合评审。",
          "Judged by leading AIGC drama creators across three weighted dimensions.",
        ),
        items: [
          {
            lead: t("播放量 · 60%", "Views · 60%"),
            text: t("以赛末累计自然播放全量数据为核心依据，兼顾传播爆发力。", "Based on verified cumulative organic views at contest close."),
          },
          {
            lead: t("评审专业分 · 25%", "Craft & AI · 25%"),
            text: t("考察剧情结构、节奏掌控、视听完成度与 AI 技术运用深度。", "Evaluates story structure, pacing, visual polish, and AI craft."),
          },
          {
            lead: t("剧情差异化 · 15%", "Originality · 15%"),
            text: t("鼓励新鲜视角、独特世界观与高辨识度的叙事表达。", "Rewards fresh angles, distinctive world-building, and voice."),
          },
          {
            lead: t("首席评审团", "Chief Jury"),
            text: t("2XLabs · 编导李让 · 编导厉岑 · 旧梦留声机 · 雾恩 · 泫九", "2XLabs · Li Rang · Li Cen · Jiumeng · Wu'en · Xuanjiu"),
          },
        ],
      },
      {
        title: t("五、奖池与荣誉设置", "5. Prizes & Honors"),
        overview: true,
        podium: {
          places: [
            {
              tone: "silver",
              label: t("银奖", "Silver"),
              amount: t("¥20,000", "¥20,000"),
              caption: t("现金 + 50 次商单推荐", "cash + 50 brand referrals"),
              note: t("2 名", "2 winners"),
            },
            {
              tone: "gold",
              label: t("金奖", "Gold"),
              amount: t("¥30,000", "¥30,000"),
              caption: t("现金 + 100 次商单推荐", "cash + 100 brand referrals"),
              note: t("1 名", "1 winner"),
            },
            {
              tone: "bronze",
              label: t("铜奖", "Bronze"),
              amount: t("¥10,000", "¥10,000"),
              caption: t("现金 + 20 次商单推荐", "cash + 20 brand referrals"),
              note: t("3 名", "3 winners"),
            },
          ],
          extras: [
            {
              label: t("最佳剧本奖", "Best Script"),
              amount: t("¥5,000", "¥5,000"),
              caption: t("现金 · 1 名", "cash · 1 winner"),
            },
            {
              label: t("最具潜力新人奖", "Rising Star"),
              amount: t("¥5,000", "¥5,000"),
              caption: t("现金 · 1 名（粉丝 < 10 万）", "cash · 1 winner (< 100K followers)"),
            },
            {
              label: t("优秀作品奖", "Excellence Awards"),
              amount: t("20,000 / 5,000", "20K / 5K"),
              caption: t("积分 · 一档 9 名 / 二档 20 名", "points · 9 Tier-1 / 20 Tier-2"),
            },
          ],
          perksLabel: t("成长权益包", "Growth Perks"),
          perks: [
            { icon: "tools-star", text: t("月度编导与商业化分享（参赛即享）", "Monthly creator & monetization workshops") },
            { icon: "schedule-clock", text: t("1v1 账号定位诊断 & 签约绿色通道（获奖可享）", "1-on-1 account diagnosis & MCN fast track") },
          ],
        },
        table: {
          head: [t("荣誉奖项", "Award"), t("名额", "Qty"), t("奖励内容", "Reward")],
          rows: [
            [t("金奖", "Gold Award"), t("1 人", "1"), t("现金 ¥30,000 + 100 次商单推荐", "¥30,000 cash + 100 brand referrals")],
            [t("银奖", "Silver Award"), t("2 人", "2"), t("现金 ¥20,000 + 50 次商单推荐", "¥20,000 cash + 50 brand referrals")],
            [t("铜奖", "Bronze Award"), t("3 人", "3"), t("现金 ¥10,000 + 20 次商单推荐", "¥10,000 cash + 20 brand referrals")],
            [t("最佳剧本奖", "Best Script"), t("1 人", "1"), t("现金 ¥5,000", "¥5,000 cash")],
            [t("最具潜力新人奖", "Rising Star"), t("1 人", "1"), t("现金 ¥5,000（面向粉丝量 10 万以下创作者）", "¥5,000 cash (< 100K followers)")],
            [t("优秀作品奖（一档 · ≥100 万播放）", "Excellence Tier 1 (≥1M views)"), t("9 人", "9"), t("20,000 积分", "20,000 points")],
            [t("优秀作品奖（二档 · 50–100 万播放）", "Excellence Tier 2 (500K–1M)"), t("20 人", "20"), t("5,000 积分", "5,000 points")],
          ],
        },
        items: [
          {
            text: t(
              "现金奖励可按常规比例 1.5 倍兑换为平台积分（常规 1 元 = 10 积分）；现金为税前金额，依法代扣代缴 20% 偶然所得个税；核验通过后 20 个工作日内发放。",
              "Cash prizes can be converted to points at 1.5x standard rate. Cash is pre-tax (20% withheld per law) and paid within 20 business days after verification.",
            ),
          },
          {
            text: t(
              "核验期间须提交作品工作流，未提交不予发奖；赛事奖励积分及商单推荐资格有效期均为 1 年。",
              "Workflow submission is required during verification. Reward points and brand referral eligibility are valid for 1 year.",
            ),
          },
        ],
      },
      {
        title: t("播放量普惠激励（7 天 & 72 小时爆款奖）", "View-Based Incentives (7-Day & 72-Hour)"),
        lead: t(
          "11 月 15 日 00:00 — 12 月 15 日 23:59 发布的作品均可参与，须在发布后第 7 个自然日 23:59 前完成数据申报。同一部作品可同时获主奖、7 天奖、72 小时奖，三笔互不冲抵。",
          "Open to works published Nov 15 – Dec 15, 2026. Submit analytics within 7 calendar days of posting. Stacks with main awards.",
        ),
        table: {
          head: [t("类型", "Tier"), t("抖音播放量", "Douyin Views"), t("奖励（现金/积分二选一）", "Reward"), t("名额", "Qty"), t("会员权益", "Membership")],
          rows: [
            [t("7 天作品激励", "7-Day"), t("1,000 — 5,000", "1K – 5K"), t("300 积分", "300 pts"), t("20 名", "20"), t("—", "—")],
            [t("7 天作品激励", "7-Day"), t("5,000 — 2 万", "5K – 20K"), t("450 积分", "450 pts"), t("20 名", "20"), t("—", "—")],
            [t("7 天作品激励", "7-Day"), t("2 万 — 5 万", "20K – 50K"), t("1,200 积分", "1,200 pts"), t("20 名", "20"), t("—", "—")],
            [t("7 天作品激励", "7-Day"), t("5 万 — 10 万", "50K – 100K"), t("3,000 积分", "3,000 pts"), t("20 名", "20"), t("体验版会员 1 个月", "Trial 1 mo")],
            [t("7 天作品激励", "7-Day"), t("10 万 — 50 万", "100K – 500K"), t("现金 ¥500 或 7,500 积分", "¥500 or 7,500 pts"), t("20 名", "20"), t("标准版会员 1 个月", "Standard 1 mo")],
            [t("7 天作品激励", "7-Day"), t("50 万 — 150 万", "500K – 1.5M"), t("现金 ¥2,000 或 30,000 积分", "¥2,000 or 30,000 pts"), t("2 名", "2"), t("进阶版会员 1 个月", "Plus 1 mo")],
            [t("7 天作品激励", "7-Day"), t("150 万 — 300 万", "1.5M – 3M"), t("现金 ¥8,000 或 120,000 积分", "¥8,000 or 120K pts"), t("2 名", "2"), t("高级版会员 1 个月", "Advanced 1 mo")],
            [t("7 天作品激励", "7-Day"), t("300 万以上", "3M+"), t("现金 ¥10,000 或 150,000 积分", "¥10,000 or 150K pts"), t("2 名", "2"), t("专业版会员 1 个月", "Pro 1 mo")],
            [t("72 小时爆款", "72-Hour"), t("500 万以上", "5M+"), t("现金 ¥15,000 或 225,000 积分", "¥15,000 or 225K pts"), t("2 名", "2"), t("专业版会员 1 个月", "Pro 1 mo")],
            [t("72 小时爆款", "72-Hour"), t("1,000 万以上", "10M+"), t("现金 ¥20,000 或 300,000 积分", "¥20,000 or 300K pts"), t("2 名", "2"), t("专业版会员 2 个月", "Pro 2 mos")],
            [t("72 小时爆款", "72-Hour"), t("3,000 万以上", "30M+"), t("现金 ¥30,000 或 450,000 积分", "¥30,000 or 450K pts"), t("2 名", "2"), t("专业版会员 3 个月", "Pro 3 mos")],
          ],
        },
        items: [
          {
            text: t("参与播放量激励需登记信息（飞书多维表格）", "Register for view-based incentives (Feishu form)"),
            href: "https://maiyamedia.feishu.cn/share/base/shrcnavUA5ILv7qejZg59IFrioN",
          },
          {
            text: t(
              "同档位按首次达标时间排序，现金名额用尽后后续达标者获等值积分；积分审核通过后 3 个工作日内发放，现金于 2027 年 1 月统一结算。",
              "Ranked by time of reaching threshold; once cash slots fill, subsequent winners receive equal-value points. Points issue in 3 business days; cash settles in Jan 2027.",
            ),
          },
        ],
      },
      {
        title: t("成长权益包", "Growth Perks"),
        overview: true,
        table: {
          head: [t("权益", "Perk"), t("内容", "Details")],
          rows: [
            [t("月度分享（参赛即享）", "Monthly Workshops (All entrants)"), t("① 头部剧情账号编导内容方法论 ② 商业化专场（接单 / 报价 / 客户需求） ③ 脚本 + 剪辑实操指导", "Top drama direction, monetization & pricing, plus hands-on script and editing clinics")],
            [t("账号定位诊断（获奖可享）", "Account Diagnosis (Winners)"), t("1v1 诊断（内容方向 + 变现路径）", "1-on-1 review of content positioning and monetization")],
            [t("签约绿色通道（获奖可享）", "MCN Fast Track (Winners)"), t("优质参赛者直通母公司旗下 MCN 签约评估", "Direct evaluation for parent-company MCN signing")],
          ],
        },
      },
      {
        title: t("六、公平护航与作品核验", "6. Fair Play & Verification"),
        items: [
          {
            lead: t("作品数据核验", "Data verification"),
            text: t("上传截图仅作初筛，最终以主办方合规后台核验数据为准；差异超过 10% 将启动复核。", "Screenshots are for screening only; verified backend data is final. Discrepancies over 10% trigger review."),
          },
          {
            lead: t("获奖作品逐条复核", "Item-by-item review"),
            text: t("评审期对获奖作品逐条复核发布时间、发布要求、创作工作流、异常播放曲线与评委打分。", "Winning entries undergo full checks on publish date, compliance, workflow, view curves, and jury scores."),
          },
          {
            lead: t("创作工作流核验", "Workflow proof"),
            text: t("获奖者须提供跳跃视界后台生成记录或工作流截图，确认作品由本人使用平台完成创作。", "Winners must provide Vistap generation logs or workflow screenshots confirming platform creation."),
          },
          {
            lead: t("异常排查与结果锁定", "Anomaly checks & finality"),
            text: t("单日异常暴涨或刷量等违规行为将取消评奖资格；获奖名单公布后 3 日内接受复核申请，逾期视为无异议。", "Manipulated traffic leads to disqualification. Appeals are accepted within 3 days of announcement."),
          },
        ],
      },
      {
        title: t("七、作品授权约定", "7. Licensing & Rights"),
        items: [
          { text: t("获奖者授予「创作工作流展示 + 宣发授权」，用于在官网赛事专区呈现完整创作过程与标杆案例。", "Winners grant workflow showcase and promotional display rights on the official contest hub.") },
          { text: t("创作者对作品本身仍享有完整版权，授权宣发不影响创作者对作品的正常使用。", "Creators retain full copyright to their works.") },
        ],
      },
      {
        title: t("八、常见问题", "8. FAQ"),
        layout: "cards",
        items: [
          {
            lead: t("赛事收费或有粉丝门槛吗？", "Any fees or follower minimums?"),
            text: t("不收取任何报名费，不设粉丝门槛。最具潜力新人奖面向 10 万粉以下新人，其余奖项无限制。", "Free to enter with no follower minimum (Rising Star is for creators under 100K followers)."),
          },
          {
            lead: t("可以用其他工具混剪参赛吗？", "Can I mix in other tools?"),
            text: t("不可以。完整作品须使用「跳跃视界」创作，获奖者须提供平台后台生成记录或工作流截图核验。", "No. Entries must be created on Vistap with verifiable generation logs or workflow screenshots."),
          },
          {
            lead: t("多条投稿如何计算？", "How do multiple entries work?"),
            text: t("同一账号投稿不限数量，主奖取数据最优作品评审；优秀作品奖按单条最高达标档位发放，不重复获奖。", "Unlimited entries per account; main awards evaluate your best entry, and excellence awards grant the highest tier achieved."),
          },
          {
            lead: t("奖励什么时候发放？", "When are prizes paid?"),
            text: t("主奖现金与积分在获奖名单公示核验通过后 20 个工作日发放；7 天播放量积分审核后 3 个工作日内发放。", "Main prizes issue within 20 business days after verification; 7-day view points issue within 3 business days."),
          },
        ],
      },
      {
        title: t("九、特别说明", "9. Special Notes"),
        items: [
          { lead: t("内容责任", "Content liability"), text: t("作品原创性、素材来源及合规性由创作者本人负责。", "Creators are solely responsible for originality and legal compliance.") },
          { lead: t("个人信息保护", "Privacy"), text: t("提交的个人信息（含手机号）仅用于赛事身份核验与奖励发放。", "Submitted personal data is used strictly for identity verification and prize payout.") },
          { lead: t("违规处理", "Violations"), text: t("刷量、搬运、盗用他人作品将取消参赛与获奖资格，并追回已发放奖励。", "Traffic manipulation or plagiarism results in disqualification and prize clawback.") },
          { lead: t("未成年参赛", "Minors"), text: t("未成年人须在监护人陪同下阅读规则并获得明示同意后方可参与。", "Minors must obtain explicit guardian consent before participating.") },
        ],
      },
    ],
    cta: t("立即参赛", "Join now"),
  },

  "contest-happywan": {
    period: t("活动时间：2026.12.xx – 2027.01.xx（为期 1 个月）", "Runs 2026.12.xx – 2027.01.xx (one month)"),
    tagline: t("「万物开捕」", "“Catch Everything”"),
    taglineSub: t("一起 HappyWan，万物开捕，玩快乐", "Catch anything with HappyWan, and play happy"),
    taglineNote: t("好创意值得真金白银，好玩法值得更大舞台", "Great ideas earn real rewards; great play earns a bigger stage"),
    prizeHero: t("200,000", "200,000"),
    prizeHeroLabel: t("积分 · 另有 8 万现金", "Points · plus ¥80,000 cash"),
    intro: [
      t(
        "捕捉一只会说话的猫，捕捉秋天的第一场雪，甚至捕捉老板下班——万物皆可捕捉。阿里云 HappyWan 模型 × 跳跃视界创作平台首期联动，面向全网创作者开放招募：入围即送 HappyWan 专属积分，获奖直拿现金，总奖池 8 万现金 + 20 万积分（等值 2 万元）。",
        "Catch a talking cat, the first snow of autumn, even the boss clocking out — everything can be caught. In the first collaboration between Alibaba Cloud's HappyWan model and the Vistap creation platform, creators across the web are invited to join: finalists get HappyWan-exclusive points, winners take cash directly, with a total pool of ¥80,000 cash + 200,000 points (worth ¥20,000).",
      ),
    ],
    timeline: [
      { label: t("即将开启", "Coming soon"), date: t("2026.12.xx", "2026.12.xx"), active: true },
      { label: t("双赛道征集", "Two tracks open"), date: t("为期 1 个月", "One month") },
      { label: t("奖励发放", "Rewards"), date: t("2027.01.xx", "2027.01.xx") },
    ],
    sections: [
      {
        title: t("双赛道", "Two tracks"),
        overview: true,
        items: [
          {
            text: t(
              "赛道一 万物捕捉创意赛 ｜ #万物皆可捕捉 —— 用 HappyWan 捕捉你想捕捉的一切，够脑洞就能参赛",
              "Track 1 — Catch-Anything Creative Contest | #万物皆可捕捉 — use HappyWan to catch anything you want; imagination is the only entry bar",
            ),
          },
          {
            text: t(
              "赛道二 HappyWan 玩法教学赛 ｜ #HappyWan爆款复刻 —— 玩法教学 / 爆款复刻 / 模型对比，获奖直授「领航导师」标签",
              "Track 2 — HappyWan Tutorial Contest | #HappyWan爆款复刻 — tutorials, viral remakes and model comparisons; winners are awarded the “Lead Mentor” badge",
            ),
          },
        ],
      },
      {
        title: t("活动奖励", "Rewards"),
        overview: true,
        items: [
          {
            text: t(
              "基础现金奖 33 名共 76,000 元（按播放量排名评奖）+ 创意奖励 4,000 元",
              "Base cash prizes: 33 winners share ¥76,000 (ranked by plays) + ¥4,000 creativity bonus",
            ),
          },
          {
            text: t(
              "20 万专属积分入围即送（赛道一 60 名、赛道二 20 名）",
              "200,000 exclusive points for finalists (60 in Track 1, 20 in Track 2)",
            ),
          },
          {
            text: t(
              "奖励可与「野生创作者捕捉计划」认证积分叠加拿",
              "Rewards stack with the Certified-level points of the Wild Creator Capture Plan",
            ),
          },
        ],
      },
      {
        title: t("参与方式", "How to take part"),
        items: [
          {
            text: t(
              "注册跳跃视界（邀请码 jep32k）→ 用 HappyWan 生成核心内容 → 社媒带话题 #跳跃视界XHappyWan + 赛道话题发布 → 问卷提交成片链接与数据截图",
              "Register on Vistap (invite code jep32k) → create the core content with HappyWan → post on social media with #跳跃视界XHappyWan plus the track tag → submit the film link and data screenshots in the questionnaire",
            ),
          },
        ],
      },
    ],
    cta: t("去创作", "Start creating"),
  },

  "contest-echo": {
    period: t("活动时间：即将开赛", "Opens soon"),
    tagline: t("「先听见」", "“Hear First”"),
    taglineSub: t("画面跟上声音走", "Picture follows sound"),
    prizeHero: t("60,000", "60,000"),
    prizeHeroLabel: t("积分奖池", "Point pool"),
    intro: [t("以声音为骨架的短片周：对白、环境声与配乐谁先讲故事。", "A week of shorts built on sound.")],
    timeline: [
      { label: t("开放投稿", "Opens"), date: t("9 天后", "In 9 days"), active: true },
      { label: t("截稿", "Closes"), date: t("待定", "TBD") },
      { label: t("公示", "Winners"), date: t("待定", "TBD") },
    ],
    sections: [{ title: t("赛制说明", "Format"), items: [{ text: t("详细规则待活动页补充。", "Full rules to follow on the activity page.") }] }],
    cta: t("去创作", "Start creating"),
    pending: t("完整规则待补充。", "Full rules pending."),
  },
  "contest-pet": {
    period: t("活动时间：即将开赛", "Opens soon"),
    tagline: t("「它说了算」", "“They Call the Shots”"),
    taglineSub: t("拟人、不虐宠、正向收尾", "Persona OK · no cruelty · positive ending"),
    prizeHero: t("50,000", "50,000"),
    prizeHeroLabel: t("积分奖池", "Point pool"),
    intro: [t("把你家萌宠拍成主角：拟人剧情、日常喜剧均可。", "Make your pet the lead: anthropomorphic plots or everyday comedy.")],
    timeline: [
      { label: t("开放投稿", "Opens"), date: t("20 天后", "In 20 days"), active: true },
      { label: t("截稿", "Closes"), date: t("待定", "TBD") },
      { label: t("公示", "Winners"), date: t("待定", "TBD") },
    ],
    sections: [{ title: t("赛制说明", "Format"), items: [{ text: t("详细规则待活动页补充。", "Full rules to follow on the activity page.") }] }],
    cta: t("去创作", "Start creating"),
    pending: t("完整规则待补充。", "Full rules pending."),
  },
  "contest-seed": {
    period: t("活动时间：进行中", "Live now"),
    tagline: t("「第一条片子」", "“Your First Film”"),
    taglineSub: t("入驻即赛，跑通创作闭环", "Join and compete; finish the first loop"),
    prizeHero: t("80,000", "80,000"),
    prizeHeroLabel: t("积分奖池", "Point pool"),
    intro: [t("给还没发过片的创作者：完成第一条站内作品即可参赛。", "For creators without a published film yet.")],
    timeline: [
      { label: t("征集中", "Open"), date: t("剩余 21 天", "21 days left"), active: true },
      { label: t("评审", "Judging"), date: t("截稿后", "After close") },
      { label: t("公示", "Winners"), date: t("待定", "TBD") },
    ],
    sections: [{ title: t("赛制说明", "Format"), items: [{ text: t("详细规则待活动页补充。", "Full rules to follow on the activity page.") }] }],
    cta: t("去创作", "Start creating"),
    pending: t("完整规则待补充。", "Full rules pending."),
  },
  "contest-frame": {
    period: t("活动时间：进行中", "Live now"),
    tagline: t("「一镜到底」", "“One Take”"),
    taglineSub: t("调度就是叙事", "Staging is storytelling"),
    prizeHero: t("120,000", "120,000"),
    prizeHeroLabel: t("积分奖池", "Point pool"),
    intro: [t("只用一个镜头讲完故事。禁止剪辑跳切，比的是调度与节奏。", "Tell the whole story in one shot.")],
    timeline: [
      { label: t("征集中", "Open"), date: t("剩余 10 天", "10 days left"), active: true },
      { label: t("评审", "Judging"), date: t("截稿后", "After close") },
      { label: t("公示", "Winners"), date: t("待定", "TBD") },
    ],
    sections: [{ title: t("赛制说明", "Format"), items: [{ text: t("详细规则待活动页补充。", "Full rules to follow on the activity page.") }] }],
    cta: t("去创作", "Start creating"),
    pending: t("完整规则待补充。", "Full rules pending."),
  },
  "contest-canvas": {
    period: t("活动时间：进行中", "Live now"),
    tagline: t("「可复用」", "“Reusable”"),
    taglineSub: t("把方法留在画布里", "Leave the method on the canvas"),
    prizeHero: t("150,000", "150,000"),
    prizeHeroLabel: t("积分奖池", "Point pool"),
    intro: [t("公开分享可复用的画布工作流，评审看可学性与完成度。", "Share reusable canvas workflows.")],
    timeline: [
      { label: t("征集中", "Open"), date: t("剩余 18 天", "18 days left"), active: true },
      { label: t("评审", "Judging"), date: t("截稿后", "After close") },
      { label: t("公示", "Winners"), date: t("待定", "TBD") },
    ],
    sections: [{ title: t("赛制说明", "Format"), items: [{ text: t("详细规则待活动页补充。", "Full rules to follow on the activity page.") }] }],
    cta: t("去创作", "Start creating"),
    pending: t("完整规则待补充。", "Full rules pending."),
  },
  "contest-night": {
    period: t("活动时间：已结束", "Ended"),
    tagline: t("「夜未央」", "“Night Unfinished”"),
    taglineSub: t("城市灯火里的短故事", "Short stories in city light"),
    prizeHero: t("90,000", "90,000"),
    prizeHeroLabel: t("积分奖池", "Point pool"),
    intro: [t("只拍夜晚：霓虹、雨巷、末班车。已结束，可回看获奖作品。", "Nights only. Closed — winners are up.")],
    timeline: [
      { label: t("征集", "Open"), date: t("已结束", "Closed") },
      { label: t("评审", "Judging"), date: t("已结束", "Closed") },
      { label: t("公示", "Winners"), date: t("已公示", "Announced"), active: true },
    ],
    sections: [{ title: t("赛制说明", "Format"), items: [{ text: t("详细规则待活动页补充。", "Full rules to follow on the activity page.") }] }],
    cta: t("回看作品", "Browse works"),
    pending: t("完整规则待补充。", "Full rules pending."),
  },
  "contest-pulse": {
    period: t("活动时间：进行中", "Live now"),
    tagline: t("「下一集」", "“Next Episode”"),
    taglineSub: t("短到一分钟，长到一季", "A minute long, a season deep"),
    prizeHero: t("220,000", "220,000"),
    prizeHeroLabel: t("积分奖池", "Point pool"),
    intro: [t("每周更新一集、每集 60 秒，连载节奏与人设一致性是关键。", "One 60-second episode a week.")],
    timeline: [
      { label: t("征集中", "Open"), date: t("剩余 30 天", "30 days left"), active: true },
      { label: t("评审", "Judging"), date: t("截稿后", "After close") },
      { label: t("公示", "Winners"), date: t("待定", "TBD") },
    ],
    sections: [{ title: t("赛制说明", "Format"), items: [{ text: t("详细规则待活动页补充。", "Full rules to follow on the activity page.") }] }],
    cta: t("去创作", "Start creating"),
    pending: t("完整规则待补充。", "Full rules pending."),
  },
  "contest-lore": {
    period: t("活动时间：已结束", "Ended"),
    tagline: t("「一改即新」", "“One Change, New Tale”"),
    taglineSub: t("冷门篇目优先", "Obscure tales preferred"),
    prizeHero: t("110,000", "110,000"),
    prizeHeroLabel: t("积分奖池", "Point pool"),
    intro: [t("只改一条设定，让古典志怪在当代语境里重新显形。", "Change one setting and retell a classical tale.")],
    timeline: [
      { label: t("征集", "Open"), date: t("已结束", "Closed") },
      { label: t("评审", "Judging"), date: t("已结束", "Closed") },
      { label: t("公示", "Winners"), date: t("已公示", "Announced"), active: true },
    ],
    sections: [{ title: t("赛制说明", "Format"), items: [{ text: t("详细规则待活动页补充。", "Full rules to follow on the activity page.") }] }],
    cta: t("回看作品", "Browse works"),
    pending: t("完整规则待补充。", "Full rules pending."),
  },
  "contest-teach": {
    period: t("活动时间：进行中", "Live now"),
    tagline: t("「照着做」", "“Follow Along”"),
    taglineSub: t("别人看完能复现", "Viewers can reproduce it"),
    prizeHero: t("70,000", "70,000"),
    prizeHeroLabel: t("积分奖池", "Point pool"),
    intro: [t("三分钟以上教学片：选题、模型、提示词、一致性、成片都要讲到。", "Tutorials of 3 minutes+.")],
    timeline: [
      { label: t("征集中", "Open"), date: t("剩余 14 天", "14 days left"), active: true },
      { label: t("评审", "Judging"), date: t("截稿后", "After close") },
      { label: t("公示", "Winners"), date: t("待定", "TBD") },
    ],
    sections: [{ title: t("赛制说明", "Format"), items: [{ text: t("详细规则待活动页补充。", "Full rules to follow on the activity page.") }] }],
    cta: t("去创作", "Start creating"),
    pending: t("完整规则待补充。", "Full rules pending."),
  },

};
