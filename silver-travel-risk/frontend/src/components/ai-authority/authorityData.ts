export type AuthorityLang = "zh" | "en";

export interface LocalizedText {
  zh: string;
  en: string;
}

export interface AuthorityPageMeta {
  id: AuthorityPageId;
  href: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  eyebrow: LocalizedText;
}

export type AuthorityPageId =
  | "ai-authority-engine"
  | "content-factory"
  | "thought-leadership-library"
  | "distribution-playbook"
  | "prompt-command-center";

export interface AuthorityTopic {
  id: string;
  title: LocalizedText;
  angle: LocalizedText;
  audience: LocalizedText;
  status: LocalizedText;
}

export interface FunnelStep {
  id: string;
  stage: string;
  goal: LocalizedText;
  outputType: LocalizedText;
  example: LocalizedText;
}

export interface AuthorityScore {
  id: string;
  label: string;
  score: number;
  note: LocalizedText;
}

export interface ContentType {
  id: string;
  title: LocalizedText;
  audience: LocalizedText;
  goal: LocalizedText;
  length: LocalizedText;
  status: LocalizedText;
}

export type ThoughtMaturity = "Raw" | "Drafted" | "Validated" | "Client-ready" | "Published";

export interface ThoughtItem {
  id: string;
  category: string;
  maturity: ThoughtMaturity;
  authorityTags: string[];
  title: LocalizedText;
  thesis: LocalizedText;
  clients: LocalizedText;
  outputs: LocalizedText;
}

export interface DistributionChannel {
  id: string;
  channel: LocalizedText;
  contentFit: LocalizedText;
  audience: LocalizedText;
  frequency: LocalizedText;
  commercialRole: LocalizedText;
  riskNote: LocalizedText;
}

export interface RhythmItem {
  id: string;
  week: LocalizedText;
  objective: LocalizedText;
  assets: LocalizedText;
  mockStatus: LocalizedText;
}

export interface PromptTemplate {
  id: string;
  category: LocalizedText;
  name: LocalizedText;
  scenario: LocalizedText;
  variables: LocalizedText;
  outputFormat: LocalizedText;
  riskReminder: LocalizedText;
  promptText: LocalizedText;
}

export function getText(text: LocalizedText, lang: AuthorityLang): string {
  return text[lang];
}

export const authorityDisclaimer: LocalizedText = {
  zh: "本页面内容为 AI Authority Matrix 演示原型，当前所有观点、评分、内容生成结果、传播计划均为 mock / placeholder，不构成正式行业标准、监管意见、保险核保意见、法律意见或投资建议。",
  en: "This page is a prototype of the AI Authority Matrix. All views, scores, generated outputs and distribution plans are mock / placeholder content only and do not constitute formal industry standards, regulatory advice, insurance underwriting advice, legal advice or investment advice.",
};

export const authorityPages: AuthorityPageMeta[] = [
  {
    id: "ai-authority-engine",
    href: "/ai-authority-engine",
    eyebrow: { zh: "AI 权威传播中枢", en: "Authority Operations Hub" },
    title: { zh: "AI 权威传播中枢", en: "AI Authority Engine" },
    subtitle: {
      zh: "将银发旅行风险洞察转化为行业观点、客户教育资产和高端传播内容。",
      en: "Transform senior travel risk insights into industry points of view, client education assets and executive-level authority content.",
    },
  },
  {
    id: "content-factory",
    href: "/content-factory",
    eyebrow: { zh: "内容生产系统", en: "Content Production System" },
    title: { zh: "内容工厂", en: "Content Factory" },
    subtitle: {
      zh: "把一个行业观点拆解成多种可交付、可传播、可成交的内容资产。",
      en: "Turn one strategic insight into multiple deliverable, distributable and sales-enabling content assets.",
    },
  },
  {
    id: "thought-leadership-library",
    href: "/thought-leadership-library",
    eyebrow: { zh: "观点资产库", en: "Point-of-View Asset Library" },
    title: { zh: "行业观点库", en: "Thought Leadership Library" },
    subtitle: {
      zh: "沉淀可复用、可传播、可销售转化的银发旅行风险行业观点。",
      en: "Build a reusable library of senior travel risk points of view for communication, education and commercial conversion.",
    },
  },
  {
    id: "distribution-playbook",
    href: "/distribution-playbook",
    eyebrow: { zh: "传播节奏规划", en: "Distribution Rhythm Planning" },
    title: { zh: "传播分发作战手册", en: "Distribution Playbook" },
    subtitle: {
      zh: "用 30 天节奏建立问题意识、提出标准框架、展示试点价值并推动合作。",
      en: "Use a 30-day rhythm to build market awareness, introduce a standard framework, show pilot value and drive collaboration.",
    },
  },
  {
    id: "prompt-command-center",
    href: "/prompt-command-center",
    eyebrow: { zh: "Prompt 模板治理", en: "Prompt Template Governance" },
    title: { zh: "AI 提示词指挥中心", en: "Prompt Command Center" },
    subtitle: {
      zh: "把银发旅行风险项目的传播、销售、白皮书和客户教育能力沉淀为可复用 Prompt 系统。",
      en: "Turn the communication, sales, whitepaper and client education capability of the senior travel risk project into a reusable prompt system.",
    },
  },
];

export const authorityTopics: AuthorityTopic[] = [
  {
    id: "senior-travel-risk-standard",
    title: { zh: "银发旅行风险标准", en: "Senior Travel Risk Standard" },
    angle: { zh: "把事故前不可见风险转化为可复核的管理语言。", en: "Translate invisible pre-incident exposure into reviewable management language." },
    audience: { zh: "政府、保险公司、旅行平台、投资人", en: "Government, insurers, travel platforms and investors" },
    status: { zh: "演示数据", en: "Mock Data" },
  },
  {
    id: "insurance-risk-transfer",
    title: { zh: "保险风险转移", en: "Insurance Risk Transfer" },
    angle: { zh: "强调风险输入和责任边界沟通，不输出核保结论。", en: "Frame risk inputs and liability boundaries without underwriting conclusions." },
    audience: { zh: "保险产品、经纪渠道、旅行社管理层", en: "Insurance product teams, brokers and travel executives" },
    status: { zh: "原型阶段", en: "Prototype Only" },
  },
  {
    id: "government-tourism-safety-governance",
    title: { zh: "政府文旅安全治理", en: "Government Tourism Safety Governance" },
    angle: { zh: "用试点框架讨论银发文旅安全治理能力。", en: "Use a pilot framework to discuss senior tourism safety governance." },
    audience: { zh: "文旅部门、行业协会、区域平台", en: "Tourism authorities, associations and regional platforms" },
    status: { zh: "占位内容", en: "Placeholder Output" },
  },
  {
    id: "ai-risk-arbitration",
    title: { zh: "AI 风险裁判", en: "AI Risk Arbitration" },
    angle: { zh: "强调 LLM 提取增强，规则引擎最终裁判。", en: "Position LLMs as extraction enhancers and rules as final arbitration." },
    audience: { zh: "客户 CEO、风控、产品、技术投资人", en: "Client CEOs, risk teams, product teams and tech investors" },
    status: { zh: "模拟操作", en: "Simulated Action" },
  },
];

export const funnelSteps: FunnelStep[] = [
  {
    id: "raw-insight",
    stage: "Raw Insight",
    goal: { zh: "收集线路、风险评分和客户问题中的原始洞察。", en: "Collect raw signals from itineraries, risk scores and client questions." },
    outputType: { zh: "洞察便签", en: "Insight Note" },
    example: { zh: "高龄客群中长距离巴士行程的医疗可达性弱。", en: "Medical accessibility weakens on long coach itineraries for older travelers." },
  },
  {
    id: "industry-pov",
    stage: "Industry Point of View",
    goal: { zh: "把单点问题上升为行业判断。", en: "Elevate a single issue into an industry-level point of view." },
    outputType: { zh: "行业观点", en: "Industry POV" },
    example: { zh: "银发旅行风险不是售后问题，而是售前产品治理问题。", en: "Senior travel risk is a pre-sale product governance issue, not only post-sale handling." },
  },
  {
    id: "whitepaper-section",
    stage: "Whitepaper Section",
    goal: { zh: "形成可引用、可扩展的白皮书章节。", en: "Shape a citeable and expandable whitepaper section." },
    outputType: { zh: "白皮书章节", en: "Whitepaper Section" },
    example: { zh: "五维风险裁判框架与试点边界说明。", en: "Five-dimension risk arbitration framework and pilot boundaries." },
  },
  {
    id: "social-post",
    stage: "LinkedIn / WeChat Post",
    goal: { zh: "改写为克制、专业、可传播的社交内容。", en: "Rewrite the view into restrained, professional and shareable social content." },
    outputType: { zh: "微信 / LinkedIn 内容", en: "WeChat / LinkedIn Content" },
    example: { zh: "为什么银发旅行需要事故前风险语言。", en: "Why senior travel needs pre-incident risk language." },
  },
  {
    id: "client-education",
    stage: "Client Education Asset",
    goal: { zh: "转化为客户内部立项和教育材料。", en: "Convert the view into client education and internal approval assets." },
    outputType: { zh: "客户教育资产", en: "Client Education Asset" },
    example: { zh: "CEO 一页纸战略摘要和业务风险说明。", en: "One-page CEO strategic summary and business risk explanation." },
  },
];

export const authorityScores: AuthorityScore[] = [
  { id: "expertise", label: "Expertise", score: 88, note: { zh: "基于项目规则框架和交付经验的演示评分。", en: "Mock score based on project rule framework and delivery experience." } },
  { id: "evidence", label: "Evidence", score: 74, note: { zh: "需要正式数据源验证后才可对外发布。", en: "Requires validated sources before external publication." } },
  { id: "originality", label: "Originality", score: 82, note: { zh: "围绕 AI 风险裁判形成差异化观点。", en: "Differentiated around AI risk arbitration." } },
  { id: "commercial-relevance", label: "Commercial Relevance", score: 91, note: { zh: "面向试点、成交和客户教育场景。", en: "Mapped to pilot, close and client education scenarios." } },
  { id: "policy-relevance", label: "Policy Relevance", score: 69, note: { zh: "仅为政策沟通方向，不构成监管意见。", en: "Policy communication direction only, not regulatory advice." } },
];

export const contentTypes: ContentType[] = [
  { id: "whitepaper", title: { zh: "白皮书章节", en: "Whitepaper Section" }, audience: { zh: "行业客户、政府、投资人", en: "Industry clients, government and investors" }, goal: { zh: "建立标准框架和行业问题意识", en: "Establish a standard framework and market awareness" }, length: { zh: "1200-2000 字", en: "900-1400 words" }, status: { zh: "Draft Placeholder", en: "Draft Placeholder" } },
  { id: "wechat", title: { zh: "微信长文", en: "WeChat Long-form Article" }, audience: { zh: "中国客户、行业伙伴", en: "Chinese clients and industry partners" }, goal: { zh: "建立认知和转发讨论", en: "Build awareness and discussion" }, length: { zh: "1500-2500 字", en: "Chinese long-form" }, status: { zh: "Ready for Review", en: "Ready for Review" } },
  { id: "linkedin", title: { zh: "LinkedIn Post", en: "LinkedIn Post" }, audience: { zh: "海外伙伴、投资人、保险生态", en: "Global partners, investors and insurance ecosystem" }, goal: { zh: "输出克制专业观点", en: "Publish a restrained professional POV" }, length: { zh: "120-180 英文词", en: "120-180 words" }, status: { zh: "Mock Generated", en: "Mock Generated" } },
  { id: "client-visual", title: { zh: "客户教育图文", en: "Client Education Visual" }, audience: { zh: "客户 CEO、产品、风控", en: "Client CEOs, product and risk teams" }, goal: { zh: "帮助客户内部解释价值", en: "Help clients explain value internally" }, length: { zh: "6-8 页图文", en: "6-8 visual pages" }, status: { zh: "Draft Placeholder", en: "Draft Placeholder" } },
  { id: "sales-script", title: { zh: "销售跟进话术", en: "Sales Follow-up Script" }, audience: { zh: "销售团队、创始人", en: "Sales team and founders" }, goal: { zh: "推动下一次会议和试点", en: "Drive next meeting and pilot" }, length: { zh: "1 页话术", en: "1-page script" }, status: { zh: "Ready for Review", en: "Ready for Review" } },
  { id: "government-brief", title: { zh: "政府沟通摘要", en: "Government Communication Brief" }, audience: { zh: "文旅部门、协会", en: "Tourism authorities and associations" }, goal: { zh: "讨论试点治理框架", en: "Discuss pilot governance framework" }, length: { zh: "800-1200 字", en: "600-900 words" }, status: { zh: "Needs Evidence", en: "Needs Evidence" } },
  { id: "insurance-brief", title: { zh: "保险合作摘要", en: "Insurance Partner Brief" }, audience: { zh: "保险产品、风控、渠道", en: "Insurance product, risk and channel teams" }, goal: { zh: "说明风险输入和合作边界", en: "Explain risk inputs and collaboration boundaries" }, length: { zh: "1-2 页", en: "1-2 pages" }, status: { zh: "Needs Evidence", en: "Needs Evidence" } },
  { id: "investor-brief", title: { zh: "投资人观点摘要", en: "Investor POV Brief" }, audience: { zh: "投资人、战略伙伴", en: "Investors and strategic partners" }, goal: { zh: "解释市场缺口和标准机会", en: "Explain market gap and standard opportunity" }, length: { zh: "1 页摘要", en: "1-page brief" }, status: { zh: "Draft Placeholder", en: "Draft Placeholder" } },
];

export const thoughtCategories = [
  "Market Shift",
  "Risk Standard",
  "Insurance Layer",
  "Government Governance",
  "AI Risk Intelligence",
  "Senior Consumer Trust",
] as const;

export const maturityOptions: ThoughtMaturity[] = ["Raw", "Drafted", "Validated", "Client-ready", "Published"];

export const thoughtItems: ThoughtItem[] = [
  {
    id: "pre-incident-risk-language",
    category: "Risk Standard",
    maturity: "Client-ready",
    authorityTags: ["Evidence-backed", "Original POV", "Commercially relevant"],
    title: { zh: "事故前风险语言", en: "Pre-incident Risk Language" },
    thesis: { zh: "银发旅行真正缺少的是事故发生前的共同风险语言。", en: "Senior travel lacks a shared risk language before incidents happen." },
    clients: { zh: "旅行平台、保险公司、政府试点项目", en: "Travel platforms, insurers and government pilots" },
    outputs: { zh: "白皮书章节、CEO 摘要、销售跟进话术", en: "Whitepaper section, CEO brief and sales follow-up script" },
  },
  {
    id: "insurance-boundary-input",
    category: "Insurance Layer",
    maturity: "Drafted",
    authorityTags: ["Insurance-facing", "Commercially relevant"],
    title: { zh: "保险边界输入层", en: "Insurance Boundary Input Layer" },
    thesis: { zh: "AI 风险裁判不替代核保，但能降低责任边界沟通成本。", en: "AI risk arbitration does not replace underwriting, but reduces liability boundary communication cost." },
    clients: { zh: "保险产品团队、经纪渠道、旅行社", en: "Insurance product teams, brokers and travel agencies" },
    outputs: { zh: "保险合作摘要、客户教育图文", en: "Insurance partner brief and client education visual" },
  },
  {
    id: "tourism-safety-governance",
    category: "Government Governance",
    maturity: "Raw",
    authorityTags: ["Policy-relevant", "Government-facing"],
    title: { zh: "文旅安全治理试点框架", en: "Tourism Safety Governance Pilot Framework" },
    thesis: { zh: "区域银发旅游治理可以先从脱敏样本和试点标准开始。", en: "Regional senior tourism governance can start with anonymized samples and a pilot standard." },
    clients: { zh: "文旅部门、协会、区域平台", en: "Tourism authorities, associations and regional platforms" },
    outputs: { zh: "政府沟通摘要、研讨会大纲", en: "Government brief and seminar outline" },
  },
  {
    id: "ai-arbitration-not-generation",
    category: "AI Risk Intelligence",
    maturity: "Validated",
    authorityTags: ["Original POV", "Evidence-backed"],
    title: { zh: "AI 裁判不是 AI 生成", en: "AI Arbitration, Not AI Generation" },
    thesis: { zh: "银发旅行风险系统的可信度来自规则裁判，而不是生成式文案。", en: "Trust in senior travel risk systems comes from rule arbitration, not generated copy." },
    clients: { zh: "技术投资人、客户 CTO、风控负责人", en: "Tech investors, client CTOs and risk leaders" },
    outputs: { zh: "LinkedIn Post、投资人观点摘要", en: "LinkedIn post and investor POV brief" },
  },
  {
    id: "senior-consumer-trust",
    category: "Senior Consumer Trust",
    maturity: "Published",
    authorityTags: ["Commercially relevant", "Government-facing"],
    title: { zh: "银发消费者信任资产", en: "Senior Consumer Trust Asset" },
    thesis: { zh: "可解释风险报告会成为银发旅游产品的信任基础设施。", en: "Explainable risk reporting can become trust infrastructure for senior travel products." },
    clients: { zh: "旅行平台、养老服务机构、投资人", en: "Travel platforms, senior service groups and investors" },
    outputs: { zh: "微信长文、客户教育材料、白皮书引用", en: "WeChat article, client education material and whitepaper citation" },
  },
];

export const distributionChannels: DistributionChannel[] = [
  { id: "wechat", channel: { zh: "微信公众号", en: "WeChat Official Account" }, contentFit: { zh: "长文观点、试点复盘、客户教育", en: "Long-form POV, pilot recap and client education" }, audience: { zh: "中国客户、行业伙伴、政府协会", en: "Chinese clients, industry partners and associations" }, frequency: { zh: "每周 1 篇", en: "1 post per week" }, commercialRole: { zh: "建立认知和转介绍入口", en: "Build awareness and referral entry" }, riskNote: { zh: "避免把试点框架写成正式标准。", en: "Avoid presenting a pilot framework as an official standard." } },
  { id: "linkedin", channel: { zh: "LinkedIn", en: "LinkedIn" }, contentFit: { zh: "短观点、行业判断、投资人沟通", en: "Short POV, industry framing and investor communication" }, audience: { zh: "海外伙伴、保险生态、投资人", en: "Global partners, insurance ecosystem and investors" }, frequency: { zh: "每周 2 条", en: "2 posts per week" }, commercialRole: { zh: "建立国际化专业形象", en: "Build global professional authority" }, riskNote: { zh: "不引用未经验证市场规模。", en: "Do not cite unverified market sizing." } },
  { id: "direct-client", channel: { zh: "客户私发", en: "Direct Client Send" }, contentFit: { zh: "CEO 摘要、内部立项材料", en: "CEO brief and internal approval material" }, audience: { zh: "客户 CEO、产品负责人、风控负责人", en: "Client CEOs, product owners and risk leaders" }, frequency: { zh: "跟进会议后 24 小时内", en: "Within 24 hours after follow-up meetings" }, commercialRole: { zh: "推动试点和内部立项", en: "Drive pilot and internal approval" }, riskNote: { zh: "明确 mock 和待验证边界。", en: "State mock and validation boundaries clearly." } },
  { id: "whitepaper", channel: { zh: "行业白皮书", en: "Industry Whitepaper" }, contentFit: { zh: "标准框架、矩阵、方法论", en: "Standard framework, matrix and methodology" }, audience: { zh: "政府、保险、平台、投资人", en: "Government, insurers, platforms and investors" }, frequency: { zh: "季度版本", en: "Quarterly edition" }, commercialRole: { zh: "沉淀权威资产", en: "Accumulate authority assets" }, riskNote: { zh: "引用、数据和结论必须复核。", en: "Citations, data and conclusions must be reviewed." } },
  { id: "seminar", channel: { zh: "线上研讨会", en: "Online Seminar" }, contentFit: { zh: "框架讲解、案例讨论、试点邀请", en: "Framework walkthrough, case discussion and pilot invitation" }, audience: { zh: "潜在客户和合作伙伴", en: "Prospects and partners" }, frequency: { zh: "每月 1 次", en: "Monthly" }, commercialRole: { zh: "集中教育和收集线索", en: "Educate market and collect leads" }, riskNote: { zh: "案例必须脱敏，避免真实健康数据外泄。", en: "Cases must be anonymized to avoid health data exposure." } },
  { id: "government", channel: { zh: "政府 / 协会沟通", en: "Government / Association Communication" }, contentFit: { zh: "试点框架、治理价值、风险边界", en: "Pilot framework, governance value and risk boundaries" }, audience: { zh: "文旅部门、行业协会", en: "Tourism authorities and associations" }, frequency: { zh: "项目制沟通", en: "Project-based" }, commercialRole: { zh: "建立试点合法性和公共价值", en: "Build pilot legitimacy and public value" }, riskNote: { zh: "不夸大监管背书。", en: "Do not exaggerate regulatory endorsement." } },
  { id: "insurance", channel: { zh: "保险合作伙伴沟通", en: "Insurance Partner Communication" }, contentFit: { zh: "风险输入、责任边界、合作场景", en: "Risk inputs, liability boundaries and collaboration scenarios" }, audience: { zh: "保险产品、核保、渠道合作", en: "Insurance product, underwriting and channel teams" }, frequency: { zh: "按合作阶段推进", en: "By partnership stage" }, commercialRole: { zh: "推动联合试点和产品共创", en: "Drive joint pilots and product co-creation" }, riskNote: { zh: "不给出核保或理赔结论。", en: "Do not provide underwriting or claim conclusions." } },
];

export const rhythmItems: RhythmItem[] = [
  { id: "week-1", week: { zh: "Week 1：建立问题意识", en: "Week 1: Build Problem Awareness" }, objective: { zh: "让客户意识到银发旅行风险缺少事故前语言。", en: "Make the market aware that senior travel lacks pre-incident risk language." }, assets: { zh: "微信长文、LinkedIn 短观点、客户私发摘要", en: "WeChat article, LinkedIn short POV and direct client brief" }, mockStatus: { zh: "传播节奏占位", en: "Distribution Placeholder" } },
  { id: "week-2", week: { zh: "Week 2：提出标准框架", en: "Week 2: Introduce the Standard Framework" }, objective: { zh: "推出五维风险裁判和 SRI™ 评分语言。", en: "Introduce the five-dimension risk judge and SRI™ score language." }, assets: { zh: "白皮书章节、框架图、研讨会邀请", en: "Whitepaper section, framework visual and seminar invitation" }, mockStatus: { zh: "演示数据", en: "Mock Data" } },
  { id: "week-3", week: { zh: "Week 3：展示案例和试点", en: "Week 3: Show Cases and Pilot Scenarios" }, objective: { zh: "用脱敏案例说明试点价值，不包装成真实标准。", en: "Use anonymized cases to show pilot value without claiming an official standard." }, assets: { zh: "客户教育图文、案例摘要、保险合作摘要", en: "Client education visual, case brief and insurance partner brief" }, mockStatus: { zh: "占位内容", en: "Placeholder Output" } },
  { id: "week-4", week: { zh: "Week 4：邀请合作与试点", en: "Week 4: Invite Collaboration and Pilot Engagement" }, objective: { zh: "推动 2-4 周小样本试点和合作讨论。", en: "Drive 2-4 week sample pilots and collaboration discussions." }, assets: { zh: "试点邀请、CEO 摘要、会议跟进话术", en: "Pilot invitation, CEO summary and meeting follow-up script" }, mockStatus: { zh: "模拟操作", en: "Simulated Action" } },
];

export const dontDoItems: LocalizedText[] = [
  { zh: "不夸大监管背书", en: "Do not exaggerate regulatory endorsement." },
  { zh: "不声称正式行业标准", en: "Do not claim to be an official industry standard." },
  { zh: "不使用未经验证数据", en: "Do not use unverified data." },
  { zh: "不给出法律、保险、投资结论", en: "Do not provide legal, insurance or investment conclusions." },
];

export const promptTemplates: PromptTemplate[] = [
  {
    id: "client-ceo-summary",
    category: { zh: "客户开发 Prompt", en: "Client Development Prompt" },
    name: { zh: "CEO 战略摘要改写", en: "CEO Strategic Summary Rewrite" },
    scenario: { zh: "客户会议后，将评估结果改写为管理层一页纸。", en: "After a client meeting, rewrite assessment results into a one-page executive brief." },
    variables: { zh: "评估结果、客户角色、风险维度、下一步动作", en: "Assessment results, client role, risk dimensions and next action" },
    outputFormat: { zh: "1 页战略摘要，含结论、证据、建议下一步", en: "One-page strategic summary with conclusion, evidence and next steps" },
    riskReminder: { zh: "不得夸大结论，不得隐去 mock / placeholder 边界。", en: "Do not overstate conclusions or hide mock / placeholder boundaries." },
    promptText: {
      zh: "请把以下银发旅行风险评估结果，改写成客户 CEO 能看懂的 1 页战略摘要。",
      en: "Rewrite the following senior travel risk assessment results into a one-page strategic summary that a client CEO can understand.",
    },
  },
  {
    id: "insurance-partner-brief",
    category: { zh: "保险合作 Prompt", en: "Insurance Partnership Prompt" },
    name: { zh: "保险合作摘要", en: "Insurance Partner Brief" },
    scenario: { zh: "向保险合作伙伴说明风险输入和合作边界。", en: "Explain risk inputs and collaboration boundaries to an insurance partner." },
    variables: { zh: "SRI™ 评分、风险信号、责任边界、合作目标", en: "SRI™ score, risk signals, liability boundaries and collaboration goal" },
    outputFormat: { zh: "保险合作沟通摘要，避免核保结论性语言", en: "Insurance communication brief without underwriting-conclusive language" },
    riskReminder: { zh: "不得给出核保、理赔或费率结论。", en: "Do not provide underwriting, claim or pricing conclusions." },
    promptText: {
      zh: "请基于 SRI™ 风险评分，生成一份保险合作伙伴沟通摘要，避免使用核保结论性语言。",
      en: "Based on the SRI™ risk score, generate a communication brief for an insurance partner while avoiding underwriting-conclusive language.",
    },
  },
  {
    id: "linkedin-thought-leadership",
    category: { zh: "LinkedIn Prompt", en: "LinkedIn Prompt" },
    name: { zh: "LinkedIn 行业观点", en: "LinkedIn Thought Leadership" },
    scenario: { zh: "将观点改写成克制专业的 LinkedIn 内容。", en: "Rewrite a point of view into a restrained professional LinkedIn post." },
    variables: { zh: "观点、目标读者、证据、禁止表达", en: "Point of view, target reader, evidence and prohibited claims" },
    outputFormat: { zh: "120-180 英文词，专业、克制、行业标准制定者感", en: "120-180 words with professional, restrained and standard-setting tone" },
    riskReminder: { zh: "不得使用未经验证数据，不得声称正式标准。", en: "Do not use unverified data or claim an official standard." },
    promptText: {
      zh: "请把以下观点改写成 LinkedIn thought leadership post，语气专业、克制、有行业标准制定者感。",
      en: "Rewrite the following point of view into a LinkedIn thought leadership post with a professional, restrained and industry-standard-setting tone.",
    },
  },
  {
    id: "whitepaper-framework",
    category: { zh: "白皮书 Prompt", en: "Whitepaper Prompt" },
    name: { zh: "白皮书章节扩写", en: "Whitepaper Section Expansion" },
    scenario: { zh: "把单个观点扩写为白皮书章节草稿。", en: "Expand one point of view into a whitepaper section draft." },
    variables: { zh: "核心观点、证据状态、目标章节、边界声明", en: "Core POV, evidence status, target section and boundary statement" },
    outputFormat: { zh: "章节标题、摘要、三段论证、待验证证据清单", en: "Section title, abstract, three-part argument and evidence checklist" },
    riskReminder: { zh: "必须列出待验证证据，不把占位内容写成事实。", en: "List evidence to validate and do not present placeholders as facts." },
    promptText: {
      zh: "请把以下银发旅行风险观点扩写成白皮书章节草稿，并标注所有待验证证据。",
      en: "Expand the following senior travel risk point of view into a whitepaper section draft and mark all evidence that still needs validation.",
    },
  },
  {
    id: "government-brief",
    category: { zh: "政府沟通 Prompt", en: "Government Communication Prompt" },
    name: { zh: "政府试点沟通摘要", en: "Government Pilot Communication Brief" },
    scenario: { zh: "向文旅部门或协会说明试点价值和边界。", en: "Explain pilot value and boundaries to tourism authorities or associations." },
    variables: { zh: "试点目标、治理价值、数据边界、人工复核路径", en: "Pilot goal, governance value, data boundary and human review path" },
    outputFormat: { zh: "克制沟通摘要，含非监管意见声明", en: "Restrained brief with non-regulatory-advice statement" },
    riskReminder: { zh: "不得暗示监管授权或正式标准身份。", en: "Do not imply regulatory authorization or official standard status." },
    promptText: {
      zh: "请将以下试点框架改写成政府 / 协会沟通摘要，明确它不是正式监管标准。",
      en: "Rewrite the following pilot framework into a government / association communication brief and make clear it is not an official regulatory standard.",
    },
  },
  {
    id: "investor-pov",
    category: { zh: "投资人沟通 Prompt", en: "Investor Communication Prompt" },
    name: { zh: "投资人 POV 摘要", en: "Investor POV Brief" },
    scenario: { zh: "解释市场缺口、标准机会和商业路径。", en: "Explain market gap, standard opportunity and commercial path." },
    variables: { zh: "市场变化、客户痛点、产品边界、收入路径", en: "Market shift, client pain, product boundary and revenue path" },
    outputFormat: { zh: "1 页投资人观点摘要", en: "One-page investor POV brief" },
    riskReminder: { zh: "不得使用未经核验的 TAM/SAM/SOM 数字。", en: "Do not use unverified TAM/SAM/SOM figures." },
    promptText: {
      zh: "请把以下银发旅行风险标准机会改写成投资人可读的 1 页观点摘要，避免未经验证市场规模。",
      en: "Rewrite the following senior travel risk standard opportunity into a one-page investor-readable POV brief while avoiding unverified market sizing.",
    },
  },
  {
    id: "internal-approval",
    category: { zh: "客户内部立项 Prompt", en: "Client Internal Approval Prompt" },
    name: { zh: "客户内部立项说明", en: "Client Internal Approval Memo" },
    scenario: { zh: "帮助客户推动内部试点立项。", en: "Help the client advance internal pilot approval." },
    variables: { zh: "客户部门、试点范围、交付物、验收标准", en: "Client department, pilot scope, deliverables and acceptance criteria" },
    outputFormat: { zh: "内部 memo，含预算理由和风险边界", en: "Internal memo with budget rationale and risk boundaries" },
    riskReminder: { zh: "不得承诺生产集成或正式认证结果。", en: "Do not promise production integration or formal certification outcomes." },
    promptText: {
      zh: "请把以下试点方案改写成客户内部立项 memo，突出业务价值、预算理由和 mock 边界。",
      en: "Rewrite the following pilot proposal into a client internal approval memo, highlighting business value, budget rationale and mock boundaries.",
    },
  },
  {
    id: "wechat-content",
    category: { zh: "微信内容 Prompt", en: "WeChat Content Prompt" },
    name: { zh: "微信长文提纲", en: "WeChat Long-form Outline" },
    scenario: { zh: "将行业观点改写为微信长文结构。", en: "Rewrite an industry POV into a WeChat long-form structure." },
    variables: { zh: "观点、读者、案例边界、行动引导", en: "POV, reader, case boundary and call to action" },
    outputFormat: { zh: "标题、导语、三段结构、结尾行动", en: "Title, intro, three-section body and closing action" },
    riskReminder: { zh: "不得制造恐慌或夸大事故风险。", en: "Do not create fear or exaggerate incident risk." },
    promptText: {
      zh: "请把以下观点改写成微信公众号长文提纲，语气专业克制，并明确所有数据为占位。",
      en: "Rewrite the following point of view into a WeChat long-form article outline with a professional restrained tone and clear data placeholder labels.",
    },
  },
];

export const promptCategories = [
  { zh: "客户开发 Prompt", en: "Client Development Prompt" },
  { zh: "白皮书 Prompt", en: "Whitepaper Prompt" },
  { zh: "微信内容 Prompt", en: "WeChat Content Prompt" },
  { zh: "LinkedIn Prompt", en: "LinkedIn Prompt" },
  { zh: "政府沟通 Prompt", en: "Government Communication Prompt" },
  { zh: "保险合作 Prompt", en: "Insurance Partnership Prompt" },
  { zh: "投资人沟通 Prompt", en: "Investor Communication Prompt" },
  { zh: "客户内部立项 Prompt", en: "Client Internal Approval Prompt" },
];

export const outputModes: LocalizedText[] = [
  { zh: "中文单语版", en: "Chinese-only Version" },
  { zh: "英文单语版", en: "English-only Version" },
  { zh: "中英双语对照版", en: "Chinese-English Bilingual Version" },
];
