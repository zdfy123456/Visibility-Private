import type { ExportAsset } from "./exportTypes";

export const authorityContentExports: ExportAsset[] = [
  {
    id: "linkedin-thought-leadership",
    asset: {
      cn: "LinkedIn 行业观点帖",
      en: "LinkedIn Thought Leadership Post",
    },
    source: "/content-factory",
    channel: {
      cn: "LinkedIn",
      en: "LinkedIn",
    },
    audience: {
      cn: "行业高管 / 保险公司 / 旅游平台 / 投资人",
      en: "Industry executives / Insurance / Travel platforms / Investors",
    },
    recommendedLength: {
      cn: "800-1,200 字符",
      en: "800-1,200 characters",
    },
    maturity: {
      cn: "可作为草稿使用",
      en: "Draft-ready",
    },
    compliance: {
      cn: "避免宣称为官方标准或监管结论。",
      en: "Avoid official standard or regulatory conclusion claims.",
    },
    riskTag: {
      cn: "需声明为行业观点",
      en: "Must be framed as industry viewpoint",
    },
    actionLabel: {
      cn: "复制草稿",
      en: "Copy Draft",
    },
    actionType: "copy",
    format: "Text",
  },
  {
    id: "wechat-long-form",
    asset: {
      cn: "微信公众号长文",
      en: "WeChat Long-form Article",
    },
    source: "/thought-leadership-library",
    channel: {
      cn: "微信公众号 / 客户教育",
      en: "WeChat / Client education",
    },
    audience: {
      cn: "中国客户 / 文旅行业 / 银发服务机构",
      en: "China market clients / Tourism industry / Senior service groups",
    },
    recommendedLength: {
      cn: "1,500-2,500 字",
      en: "1,500-2,500 Chinese characters",
    },
    maturity: {
      cn: "结构完整，需事实复核",
      en: "Structured draft, fact review required",
    },
    compliance: {
      cn: "所有数据、政策和案例必须补充来源。",
      en: "All data, policies, and cases must include validated sources.",
    },
    riskTag: {
      cn: "需事实来源复核",
      en: "Requires source validation",
    },
    actionLabel: {
      cn: "复制文章结构",
      en: "Copy Article Draft",
    },
    actionType: "copy",
    format: "Text",
  },
  {
    id: "client-education-material",
    asset: {
      cn: "客户教育图文",
      en: "Client Education Material",
    },
    source: "/content-factory",
    channel: {
      cn: "客户沟通 / 私域 / 销售跟进",
      en: "Client communication / Private channel / Sales follow-up",
    },
    audience: {
      cn: "潜在客户业务团队 / 决策影响者",
      en: "Client business team / Decision influencers",
    },
    recommendedLength: {
      cn: "5-8 页图文结构",
      en: "5-8 page visual explainer",
    },
    maturity: {
      cn: "可用于销售教育",
      en: "Sales-education ready",
    },
    compliance: {
      cn: "不得夸大系统预测能力。",
      en: "Do not overstate predictive capability.",
    },
    riskTag: {
      cn: "需保留 Demo 声明",
      en: "Demo disclaimer required",
    },
    actionLabel: {
      cn: "导出内容",
      en: "Export Content",
    },
    actionType: "export",
    format: "PDF / Text",
  },
  {
    id: "government-communication-brief",
    asset: {
      cn: "政府沟通摘要",
      en: "Government Communication Brief",
    },
    source: "/authority-standard",
    channel: {
      cn: "政府沟通 / 政策交流 / 试点建议",
      en: "Government communication / Policy dialogue / Pilot proposal",
    },
    audience: {
      cn: "政府 / 文旅部门 / 行业协会",
      en: "Government / Tourism authority / Industry association",
    },
    recommendedLength: {
      cn: "2-4 页摘要",
      en: "2-4 page brief",
    },
    maturity: {
      cn: "框架级草稿",
      en: "Framework-level draft",
    },
    compliance: {
      cn: "不构成正式监管或政府标准。",
      en: "Not an official regulatory or government standard.",
    },
    riskTag: {
      cn: "高合规敏感",
      en: "High compliance sensitivity",
    },
    actionLabel: {
      cn: "生成摘要",
      en: "Generate Brief",
    },
    actionType: "export",
    format: "PDF",
  },
  {
    id: "insurance-partner-brief",
    asset: {
      cn: "保险合作摘要",
      en: "Insurance Partner Brief",
    },
    source: "/insurance",
    channel: {
      cn: "保险合作 / 风控沟通 / 产品共创",
      en: "Insurance partnership / Risk-control dialogue / Product co-creation",
    },
    audience: {
      cn: "保险公司 / 经纪公司 / 风控团队",
      en: "Insurance company / Broker / Risk-control team",
    },
    recommendedLength: {
      cn: "3-5 页摘要",
      en: "3-5 page brief",
    },
    maturity: {
      cn: "需条款与核保复核",
      en: "Requires policy and underwriting review",
    },
    compliance: {
      cn: "不构成保险核保、理赔或精算结论。",
      en: "Not an insurance underwriting, claims, or actuarial conclusion.",
    },
    riskTag: {
      cn: "保险合规复核必需",
      en: "Insurance compliance review required",
    },
    actionLabel: {
      cn: "生成合作摘要",
      en: "Generate Partner Brief",
    },
    actionType: "export",
    format: "PDF",
  },
  {
    id: "investor-insight-memo",
    asset: {
      cn: "投资人观点摘要",
      en: "Investor Insight Memo",
    },
    source: "/investor",
    channel: {
      cn: "投资人更新 / 融资沟通 / 董事会汇报",
      en: "Investor update / Fundraising communication / Board briefing",
    },
    audience: {
      cn: "投资人 / 董事会 / 战略合作方",
      en: "Investors / Board / Strategic partners",
    },
    recommendedLength: {
      cn: "2-3 页备忘录",
      en: "2-3 page memo",
    },
    maturity: {
      cn: "投资叙事草稿",
      en: "Investor narrative draft",
    },
    compliance: {
      cn: "不构成投资建议或融资承诺。",
      en: "Not investment advice or fundraising commitment.",
    },
    riskTag: {
      cn: "需假设说明",
      en: "Assumptions required",
    },
    actionLabel: {
      cn: "导出 Memo",
      en: "Export Memo",
    },
    actionType: "export",
    format: "PDF",
  },
  {
    id: "distribution-plan",
    asset: {
      cn: "30 天传播计划",
      en: "30-Day Distribution Plan",
    },
    source: "/distribution-playbook",
    channel: {
      cn: "LinkedIn / 微信 / 客户教育 / 私域跟进",
      en: "LinkedIn / WeChat / Client education / Private follow-up",
    },
    audience: {
      cn: "创始人团队 / 市场团队 / 销售团队",
      en: "Founder team / Marketing team / Sales team",
    },
    recommendedLength: {
      cn: "30 天发布节奏表",
      en: "30-day publishing calendar",
    },
    maturity: {
      cn: "可执行草案",
      en: "Execution-ready draft",
    },
    compliance: {
      cn: "所有外发内容需人工审核。",
      en: "All outbound content requires human review.",
    },
    riskTag: {
      cn: "需发布前复核",
      en: "Pre-publication review required",
    },
    actionLabel: {
      cn: "复制计划",
      en: "Copy Plan",
    },
    actionType: "copy",
    format: "Markdown",
  },
  {
    id: "prompt-pack",
    asset: {
      cn: "Prompt 模板包",
      en: "Prompt Pack",
    },
    source: "/prompt-command-center",
    channel: {
      cn: "内部内容团队 / 销售团队 / 创始人工作流",
      en: "Internal content team / Sales team / Founder workflow",
    },
    audience: {
      cn: "内部团队",
      en: "Internal team",
    },
    recommendedLength: {
      cn: "10-20 条 Prompt 模板",
      en: "10-20 prompt templates",
    },
    maturity: {
      cn: "模板级可复用",
      en: "Reusable template-level",
    },
    compliance: {
      cn: "需加入使用边界和人工审核说明。",
      en: "Usage boundaries and human review notes required.",
    },
    riskTag: {
      cn: "内部参考",
      en: "Internal reference",
    },
    actionLabel: {
      cn: "复制 Prompt 包",
      en: "Copy Prompt Pack",
    },
    actionType: "copy",
    format: "Markdown / JSON",
  },
];
