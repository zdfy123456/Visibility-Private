import type { ClientClosingPageContent, LocalizedText } from "./types";

export const clientClosingDisclaimer: LocalizedText = {
  en: "This page is a mock / internal reference preview for pilot discussion only. It does not constitute official policy, legal advice, insurance underwriting, claim decision, investment recommendation, or regulatory standard.",
  zh: "本页面为 mock / internal reference / pilot preview，仅用于客户沟通与试点讨论。不构成正式监管标准、法律意见、保险核保或理赔结论、投资建议或官方政策文件。",
};

const moduleLabel = {
  zh: "Client Closing Matrix",
  en: "Client Closing Matrix",
};

export const clientClosingPages: Record<string, ClientClosingPageContent> = {
  "client-demo": {
    id: "client-demo",
    moduleLabel,
    pageTitle: {
      zh: "客户首次演示入口",
      en: "Client Demo Entry",
    },
    hero: {
      eyebrow: {
        zh: "客户首次演示",
        en: "First Client Demonstration",
      },
      title: {
        zh: "银发旅行风险智能裁判系统",
        en: "Silver Travel Risk Intelligence",
      },
      subtitle: {
        zh: "面向银发旅行决策的 AI 风险标准系统。",
        en: "An AI Risk Standard for Senior Travel Decisions.",
      },
      proofPoints: {
        zh: ["可解释风险评分", "五维风险裁判", "客户交付报告"],
        en: ["Explainable risk scoring", "Five-dimension risk judgment", "Client-ready reporting"],
      },
    },
    demoCards: [
      {
        title: { zh: "SRI™ 风险评分", en: "SRI™ Risk Score" },
        body: {
          zh: "将银发旅行风险压缩为可比较、可复核、可汇报的管理层评分。",
          en: "Turns senior travel risk into a comparable, reviewable and board-ready score.",
        },
        badge: { zh: "Demo Ready", en: "Demo Ready" },
        cta: { label: { zh: "查看 Dashboard", en: "Open Dashboard" }, href: "/dashboard", testId: "sri-risk-score-cta" },
      },
      {
        title: { zh: "五维风险裁判", en: "Five-Dimension Risk Judge" },
        body: {
          zh: "围绕健康、可达、目的地、服务商和保险应急形成结构化判断。",
          en: "Frames health, access, destination, supplier, insurance and emergency exposure.",
        },
        badge: { zh: "Preview", en: "Preview" },
        cta: { label: { zh: "查看五维裁判", en: "View Risk Judge" }, href: "/five-dimension-dashboard", testId: "five-dimension-risk-judge-cta" },
      },
      {
        title: { zh: "客户交付报告", en: "Client Risk Report" },
        body: {
          zh: "把评估结果包装为可向客户、风控、保险和管理层解释的交付物。",
          en: "Packages the assessment into a deliverable for client, risk, insurance and executive review.",
        },
        badge: { zh: "Mock", en: "Mock" },
        cta: { label: { zh: "查看报告预览", en: "View Report Preview" }, href: "/report", testId: "client-risk-report-cta" },
      },
    ],
    sections: [
      {
        title: { zh: "客户为什么需要它", en: "Why Clients Need It" },
        body: {
          zh: "老年旅行增长，风险却常在事故发生前不可见。旅行社、保险公司和政府文旅部门缺少统一风险标准。Silver Travel Risk 提供可解释、可审计、可交付的 AI 风险裁判。",
          en: "Senior travel is growing, while risk often remains invisible before incidents happen. Travel platforms, insurers and public authorities lack a shared risk standard. Silver Travel Risk provides explainable, auditable and deliverable AI risk arbitration.",
        },
      },
      {
        title: { zh: "适用客户", en: "Target Clients" },
        items: {
          zh: ["旅行平台", "保险公司", "政府 / 文旅部门", "投资机构", "银发服务机构"],
          en: [
            "Travel Platforms",
            "Insurance Companies",
            "Government / Tourism Authorities",
            "Investment Institutions",
            "Senior Service Groups",
          ],
        },
      },
    ],
    ctas: [
      { label: { zh: "申请试点", en: "Request Pilot" }, href: "/pilot-invitation", tone: "primary", testId: "request-pilot-cta" },
      { label: { zh: "查看成交包", en: "View Close Kit" }, href: "/client-close-kit", tone: "secondary", testId: "view-close-kit-cta" },
      { label: { zh: "下载预览报告", en: "Download Preview Report" }, disabled: true, comingSoon: true, testId: "download-preview-report-cta" },
    ],
    disclaimer: clientClosingDisclaimer,
  },
  "sales-deck-preview": {
    id: "sales-deck-preview",
    moduleLabel,
    pageTitle: { zh: "销售 Deck 预览", en: "Sales Deck Preview" },
    hero: {
      eyebrow: { zh: "会议前销售材料", en: "Pre-Meeting Sales Material" },
      title: { zh: "客户会议级咨询 Deck 预览", en: "Consulting Sales Deck Preview" },
      subtitle: {
        zh: "用于客户会议前快速理解市场问题、系统定位、试点路径和商业包。",
        en: "A meeting-ready deck for market pain, product positioning, pilot path and commercial packages.",
      },
    },
    deckSlides: [
      {
        title: { zh: "为什么银发旅行风险需要标准", en: "Why Senior Travel Risk Needs a Standard" },
        subtitle: { zh: "增长正在发生，风险标准尚未建立", en: "Demand is rising before a shared risk standard exists" },
        bullets: {
          zh: ["银发旅行客群规模扩大", "事故前风险难以被业务团队量化", "客户、保险和监管侧缺少共同语言"],
          en: ["Senior travel demand is expanding", "Pre-incident risk is hard to quantify", "Clients, insurers and authorities lack a common language"],
        },
        insight: { zh: "标准化风险语言是试点和采购的前置条件。", en: "A shared risk language is the prerequisite for pilot and procurement." },
        pageNumber: 1,
      },
      {
        title: { zh: "当前市场痛点", en: "Current Market Pain Points" },
        subtitle: { zh: "风险判断停留在经验和事后处理", en: "Risk decisions remain experience-led and reactive" },
        bullets: {
          zh: ["线路安全性难以对比", "保险责任边界解释成本高", "投诉和事故复盘缺少结构化证据"],
          en: ["Route safety is difficult to compare", "Insurance boundary explanation is costly", "Incident review lacks structured evidence"],
        },
        insight: { zh: "客户需要可解释的售前风险裁判，而不是事后总结。", en: "Clients need explainable pre-sale risk arbitration, not post-event summaries." },
        pageNumber: 2,
      },
      {
        title: { zh: "缺失层：AI 风险裁判", en: "The Missing Layer: AI Risk Arbitration" },
        subtitle: { zh: "连接业务、风控、保险和公共治理", en: "The bridge between business, risk, insurance and governance" },
        bullets: {
          zh: ["输入行程和客群信息", "输出结构化风险判断", "保留人工复核和解释链路"],
          en: ["Input itinerary and traveler context", "Output structured risk judgment", "Preserve human review and explanation trails"],
        },
        insight: { zh: "LLM 负责提取和增强，规则引擎负责裁判。", en: "LLM extracts and enriches; the rule engine arbitrates." },
        pageNumber: 3,
      },
      {
        title: { zh: "SRI™ 风险评分", en: "SRI™ Risk Score" },
        subtitle: { zh: "面向管理层的可比较风险指标", en: "A comparable risk indicator for management" },
        bullets: {
          zh: ["支持线路横向比较", "支持整改前后对比", "支持客户汇报和试点评审"],
          en: ["Supports route comparison", "Tracks before-and-after remediation", "Feeds client reporting and pilot review"],
        },
        insight: { zh: "评分不是黑箱结论，而是可追溯风险证据的压缩表达。", en: "The score is not a black box; it compresses traceable risk evidence." },
        pageNumber: 4,
      },
      {
        title: { zh: "五维风险裁判", en: "Five-Dimension Risk Judge" },
        subtitle: { zh: "从单点安全检查升级为治理框架", en: "From checklist safety to governance framework" },
        bullets: {
          zh: ["健康医疗", "行动可达", "目的地环境", "服务供应商", "保险与应急"],
          en: ["Health and medical", "Mobility and accessibility", "Destination and environment", "Service and supplier", "Insurance and emergency response"],
        },
        insight: { zh: "五维结构让不同部门可以围绕同一风险事实讨论。", en: "The five-dimension model lets teams discuss the same risk facts." },
        pageNumber: 5,
      },
      {
        title: { zh: "场景：旅行平台", en: "Use Case: Travel Platform" },
        subtitle: { zh: "提升产品可信度与上架治理", en: "Improve product trust and listing governance" },
        bullets: {
          zh: ["售前筛选高风险线路", "形成线路整改建议", "沉淀银发产品安全标准"],
          en: ["Screen high-risk routes before sale", "Generate remediation suggestions", "Build senior-friendly product standards"],
        },
        insight: { zh: "风险裁判可以成为平台产品治理基础设施。", en: "Risk arbitration can become product governance infrastructure." },
        pageNumber: 6,
      },
      {
        title: { zh: "场景：保险公司", en: "Use Case: Insurance Company" },
        subtitle: { zh: "支持风险分层和责任边界解释", en: "Support risk tiering and liability boundary explanation" },
        bullets: {
          zh: ["识别核保关注点", "辅助责任边界沟通", "支持产品共创和试点评估"],
          en: ["Identify underwriting attention points", "Assist liability boundary communication", "Support product co-creation and pilot assessment"],
        },
        insight: { zh: "本系统不替代核保，但能提供可解释的风险输入。", en: "The system does not replace underwriting, but provides explainable risk input." },
        pageNumber: 7,
      },
      {
        title: { zh: "场景：政府 / 文旅部门", en: "Use Case: Government / Tourism Authority" },
        subtitle: { zh: "支持公共安全治理和行业标准讨论", en: "Support public safety governance and industry standard discussion" },
        bullets: {
          zh: ["区域银发旅游风险画像", "试点标准框架", "文旅安全治理沟通材料"],
          en: ["Regional senior travel risk profile", "Pilot standard framework", "Tourism safety governance material"],
        },
        insight: { zh: "当前仅为试点框架，不构成正式监管标准。", en: "This is a pilot framework only, not an official regulatory standard." },
        pageNumber: 8,
      },
      {
        title: { zh: "试点方案", en: "Pilot Proposal" },
        subtitle: { zh: "2-4 周完成小样本验证", en: "A 2-4 week validation with small sample size" },
        bullets: {
          zh: ["3-5 条脱敏行程", "输出 SRI™ 与五维裁判", "提交报告和复盘 memo"],
          en: ["3-5 anonymized itineraries", "SRI™ and five-dimension judgment", "Report and review memo"],
        },
        insight: { zh: "试点目标是验证业务价值和交付口径，不做生产集成。", en: "The pilot validates business value and delivery language, not production integration." },
        pageNumber: 9,
      },
      {
        title: { zh: "商业包", en: "Commercial Packages" },
        subtitle: { zh: "从小范围试点到标准共建", en: "From focused pilot to standard co-building" },
        bullets: {
          zh: ["Starter Pilot：¥98,000", "Standard Deployment：¥280,000", "Strategic Standard Partner：¥680,000+"],
          en: ["Starter Pilot: ¥98,000", "Standard Deployment: ¥280,000", "Strategic Standard Partner: ¥680,000+"],
        },
        insight: { zh: "商业路径围绕客户内部立项、试点验收和标准共建展开。", en: "The commercial path centers on approval, pilot acceptance and standard partnership." },
        pageNumber: 10,
      },
    ],
    ctas: [
      { label: { zh: "导出 PPT", en: "Export to PPT" }, disabled: true, comingSoon: true },
      { label: { zh: "导出 PDF", en: "Export to PDF" }, disabled: true, comingSoon: true },
    ],
    disclaimer: clientClosingDisclaimer,
  },
  "client-close-kit": {
    id: "client-close-kit",
    moduleLabel,
    pageTitle: { zh: "客户成交包", en: "Client Close Kit" },
    hero: {
      eyebrow: { zh: "商业成交支持", en: "Commercial Close Support" },
      title: { zh: "从风险评估到试点签约", en: "From Risk Assessment to Pilot Contract" },
      subtitle: {
        zh: "用于客户试点立项、内部决策和商务签约准备的成交支持包。",
        en: "A commercial close kit designed for pilot approval, internal decision-making and client-side contract preparation.",
      },
    },
    pricingPackages: [
      {
        name: { zh: "Starter Pilot", en: "Starter Pilot" },
        price: "¥98,000",
        bestFor: { zh: "首次试点客户、小范围验证客户、单一线路或单一产品团队", en: "First-time pilots, focused validation, single route or product team" },
        deliverables: {
          zh: ["3-5 条脱敏行程评估", "SRI™ 风险评分", "五维风险裁判结果", "客户版风险报告", "试点复盘 memo"],
          en: ["3-5 anonymized itinerary assessments", "SRI™ risk score", "Five-dimension risk judgment", "Client-facing risk report", "Pilot review memo"],
        },
        timeline: { zh: "2-4 weeks", en: "2-4 weeks" },
        acceptance: {
          zh: ["完成样本评估", "输出可解释评分", "提交客户演示报告", "完成一次复盘会议"],
          en: ["Complete sample assessment", "Deliver explainable scoring", "Submit demo report", "Complete one review meeting"],
        },
        exclusions: {
          zh: ["正式监管背书", "保险核保结论", "生产系统集成", "大规模数据接入"],
          en: ["Official regulatory endorsement", "Insurance underwriting conclusion", "Production integration", "Large-scale data intake"],
        },
        nextStep: { zh: "确认试点场景并提供脱敏行程样本", en: "Confirm pilot scenario and provide anonymized itinerary samples" },
      },
      {
        name: { zh: "Standard Deployment", en: "Standard Deployment" },
        price: "¥280,000",
        bestFor: { zh: "旅行平台、保险公司、银发旅游产品方、区域试点项目", en: "Travel platforms, insurers, senior travel operators and regional pilots" },
        deliverables: {
          zh: ["10-30 条样本评估", "Dashboard 演示环境", "风险规则配置", "客户汇报版报告", "内部立项支持材料", "管理层汇报摘要"],
          en: ["10-30 sample assessments", "Dashboard demo environment", "Risk rule configuration", "Client reporting version", "Internal approval material", "Executive summary"],
        },
        timeline: { zh: "4-8 weeks", en: "4-8 weeks" },
        acceptance: {
          zh: ["完成指定样本评估", "完成客户业务场景映射", "输出标准化风险报告", "支持一次客户内部汇报"],
          en: ["Complete assigned sample assessment", "Map client business scenarios", "Produce standardized risk report", "Support one internal client presentation"],
        },
        exclusions: {
          zh: ["正式法务意见", "正式保险精算模型", "长期运维", "生产级 SLA"],
          en: ["Formal legal opinion", "Formal actuarial model", "Long-term operations", "Production-grade SLA"],
        },
        nextStep: { zh: "确认业务部门、风控部门和试点数据范围", en: "Confirm business owner, risk owner and pilot data scope" },
      },
      {
        name: { zh: "Strategic Standard Partner", en: "Strategic Standard Partner" },
        price: "¥680,000+",
        bestFor: { zh: "平台级客户、保险集团、政府 / 文旅试点、行业标准共建伙伴", en: "Platform clients, insurance groups, public pilots and standard co-building partners" },
        deliverables: {
          zh: ["行业标准框架共建", "多场景风险模型配置", "管理层战略报告", "客户专属 Deck", "白皮书联合预览", "试点治理框架", "商业化扩展路线图"],
          en: ["Industry framework co-building", "Multi-scenario risk model configuration", "Executive strategy report", "Client-specific deck", "Joint whitepaper preview", "Pilot governance framework", "Commercial expansion roadmap"],
        },
        timeline: { zh: "8-12 weeks+", en: "8-12 weeks+" },
        acceptance: {
          zh: ["形成客户专属风险标准框架", "完成多场景演示", "输出战略级汇报材料", "完成标准共建路线建议"],
          en: ["Create client-specific standard framework", "Complete multi-scenario demos", "Deliver strategic presentation material", "Complete standard co-building roadmap"],
        },
        exclusions: {
          zh: ["政府正式认证", "监管批准", "保险产品备案", "无限制数据处理"],
          en: ["Official government certification", "Regulatory approval", "Insurance product filing", "Unlimited data processing"],
        },
        nextStep: { zh: "启动战略合作范围确认与高层会议", en: "Start strategic scope confirmation and executive meeting" },
      },
    ],
    sections: [
      {
        title: { zh: "客户内部立项理由", en: "Internal Approval Reasons" },
        items: {
          zh: ["降低事故与投诉风险", "提升银发旅行产品可信度", "建立保险 / 监管可解释依据", "帮助客户成为银发旅游安全标准先行者"],
          en: ["Reduce incident and complaint risk", "Improve senior travel product credibility", "Create explainable insurance / governance basis", "Help the client lead senior travel safety standards"],
        },
      },
      {
        title: { zh: "签约前客户需要提供", en: "Client Inputs Before Contract" },
        items: {
          zh: ["脱敏行程样本", "产品 / 线路资料", "保险条款或风控规则，如有", "目标试点场景", "客户侧联系人与决策流程"],
          en: ["Anonymized itinerary samples", "Product / route material", "Insurance terms or risk rules if available", "Target pilot scenario", "Client-side contacts and decision process"],
        },
      },
    ],
    ctas: [
      { label: { zh: "生成内部立项包", en: "Generate Internal Approval Kit" }, href: "/internal-approval-kit", tone: "primary", testId: "internal-approval-cta" },
      { label: { zh: "发送试点邀请", en: "Send Pilot Invitation" }, href: "/pilot-invitation", tone: "secondary", testId: "pilot-invitation-cta" },
      { label: { zh: "查看权威标准", en: "View Authority Standard" }, href: "/authority-standard", tone: "ghost", testId: "authority-standard-cta" },
    ],
    disclaimer: clientClosingDisclaimer,
  },
  "authority-standard": {
    id: "authority-standard",
    moduleLabel,
    pageTitle: { zh: "银发旅行风险标准框架", en: "Silver Travel Risk Standard Framework" },
    hero: {
      eyebrow: { zh: "行业标准权威感", en: "Authority Standard Signal" },
      title: { zh: "银发旅行风险标准框架", en: "Silver Travel Risk Standard Framework" },
      subtitle: {
        zh: "用于客户理解本系统如何从工具升级为可解释、可审计、可交付的行业标准框架。",
        en: "A framework that shows how the system moves beyond a tool into explainable, auditable and deliverable standard infrastructure.",
      },
    },
    frameworkLayers: [
      { name: { zh: "风险识别", en: "Risk Identification" }, description: { zh: "识别行程、客群、目的地、供应商和保险边界中的隐性风险。", en: "Identifies hidden risk across itinerary, traveler profile, destination, supplier and insurance boundaries." } },
      { name: { zh: "风险评分", en: "Risk Scoring" }, description: { zh: "将风险转换为可比较、可复核的 SRI™ 和维度评分。", en: "Converts risk into comparable and reviewable SRI™ and dimension scores." } },
      { name: { zh: "风险解释", en: "Risk Explanation" }, description: { zh: "把评分背后的证据、触发因素和管理含义说清楚。", en: "Explains evidence, drivers and management implications behind the scores." } },
      { name: { zh: "风险治理", en: "Risk Governance" }, description: { zh: "明确整改动作、责任部门、复核路径和试点验收标准。", en: "Defines remediation actions, owners, review path and pilot acceptance criteria." } },
      { name: { zh: "风险转移", en: "Risk Transfer" }, description: { zh: "为保险、应急和责任边界沟通提供结构化输入。", en: "Provides structured input for insurance, emergency and liability boundary discussions." } },
    ],
    riskDimensions: [
      { name: { zh: "健康与医疗", en: "Health & Medical" }, description: { zh: "评估慢病、医疗可达和突发健康风险。", en: "Assesses chronic disease, medical access and sudden health exposure." }, exampleRisk: { zh: "目的地医疗资源不足。", en: "Insufficient destination medical resources." }, governanceAction: { zh: "要求医疗联系人、转运路径和告知材料。", en: "Require medical contacts, transfer path and disclosure material." } },
      { name: { zh: "行动与无障碍", en: "Mobility & Accessibility" }, description: { zh: "评估步行强度、交通衔接和无障碍条件。", en: "Assesses walking load, transport connection and accessibility." }, exampleRisk: { zh: "连续高强度步行。", en: "Consecutive high-intensity walking." }, governanceAction: { zh: "调整节奏、增加休息和替代动线。", en: "Adjust pace, add rest and provide alternative routing." } },
      { name: { zh: "目的地与环境", en: "Destination & Environment" }, description: { zh: "评估气候、海拔、路况和区域服务成熟度。", en: "Assesses climate, altitude, road condition and service maturity." }, exampleRisk: { zh: "高海拔或极端天气。", en: "High altitude or extreme weather." }, governanceAction: { zh: "设置准入阈值和替代方案。", en: "Set entry thresholds and alternatives." } },
      { name: { zh: "服务与供应商", en: "Service & Supplier" }, description: { zh: "评估地接、酒店、交通和现场服务能力。", en: "Assesses local operator, hotel, transport and field service capability." }, exampleRisk: { zh: "供应商应急响应不明确。", en: "Supplier emergency response is unclear." }, governanceAction: { zh: "明确 SLA、联系人和证据留存。", en: "Define SLA, contacts and evidence capture." } },
      { name: { zh: "保险与应急响应", en: "Insurance & Emergency Response" }, description: { zh: "评估保障缺口、免责条款和事故处理路径。", en: "Assesses coverage gaps, exclusions and incident handling path." }, exampleRisk: { zh: "慢病或高风险活动责任边界不清。", en: "Liability boundaries for chronic disease or high-risk activity are unclear." }, governanceAction: { zh: "进行条款映射和应急桌面推演。", en: "Map policy terms and run emergency tabletop review." } },
    ],
    maturityLevels: [
      { level: "Level 1 Internal Reference", stage: { zh: "内部参考", en: "Internal reference" }, maturity: { zh: "框架可用于内部演示和客户共创。", en: "Framework can support internal demos and client co-creation." }, clientValue: { zh: "快速建立标准语言。", en: "Creates a shared standard language quickly." }, limitation: { zh: "不作为正式标准。", en: "Not a formal standard." } },
      { level: "Level 2 Pilot Standard", stage: { zh: "试点标准", en: "Pilot standard" }, maturity: { zh: "可支持小样本试点和验收。", en: "Supports small-sample pilot and acceptance." }, clientValue: { zh: "帮助客户立项和验证。", en: "Supports approval and validation." }, limitation: { zh: "样本规模有限。", en: "Limited sample scale." } },
      { level: "Level 3 Partner Standard", stage: { zh: "合作伙伴标准", en: "Partner standard" }, maturity: { zh: "结合客户场景形成专属框架。", en: "Forms a client-specific framework." }, clientValue: { zh: "支持客户对外背书。", en: "Supports client-facing authority." }, limitation: { zh: "需客户数据和复核流程。", en: "Requires client data and review process." } },
      { level: "Level 4 Industry Reference Standard", stage: { zh: "行业参考标准", en: "Industry reference standard" }, maturity: { zh: "可形成白皮书和行业建议。", en: "Can support whitepaper and industry proposal." }, clientValue: { zh: "建立行业先发位置。", en: "Builds first-mover position." }, limitation: { zh: "不等于监管批准。", en: "Not regulatory approval." } },
    ],
    sections: [
      {
        title: { zh: "为什么它可以成为行业标准", en: "Why It Can Become an Industry Standard" },
        items: {
          zh: ["可解释", "可审计", "可比较", "可交付", "可扩展到保险 / 政府 / 平台"],
          en: ["Explainable", "Auditable", "Comparable", "Deliverable", "Extendable to insurers, public authorities and travel platforms"],
        },
      },
    ],
    ctas: [
      { label: { zh: "申请试点", en: "Request Pilot" }, href: "/pilot-invitation", tone: "primary", testId: "request-pilot-cta" },
      { label: { zh: "查看成交包", en: "View Close Kit" }, href: "/client-close-kit", tone: "secondary", testId: "view-close-kit-cta" },
    ],
    disclaimer: {
      zh: "当前为 internal reference / pilot framework，不构成正式监管标准、法律意见、保险核保结论。",
      en: "This framework is an internal reference and pilot framework only. It does not constitute an official regulatory standard, legal advice, insurance underwriting conclusion, or claim decision.",
    },
  },
  "pilot-invitation": {
    id: "pilot-invitation",
    moduleLabel,
    pageTitle: { zh: "银发旅行风险智能试点邀请", en: "Senior Travel Risk Intelligence Pilot Invitation" },
    hero: {
      eyebrow: { zh: "Invitation Preview / Mock", en: "Invitation Preview / Mock" },
      title: { zh: "银发旅行风险智能试点邀请", en: "Senior Travel Risk Intelligence Pilot Invitation" },
      subtitle: { zh: "一封适合截图发送给客户的高级商务试点邀请函。", en: "A premium business invitation designed for client pilot discussion and screenshot sharing." },
    },
    sections: [
      { title: { zh: "试点对象", en: "Pilot Targets" }, items: { zh: ["旅行平台", "银发旅游产品方", "保险公司", "文旅部门", "银发服务集团"], en: ["Travel platforms", "Senior travel product operators", "Insurance companies", "Tourism authorities", "Senior service groups"] } },
      { title: { zh: "试点周期", en: "Pilot Duration" }, body: { zh: "2-4 weeks", en: "2-4 weeks" } },
      { title: { zh: "试点内容", en: "Pilot Scope" }, items: { zh: ["选取 3-5 条脱敏行程", "生成 SRI™ 风险评分", "输出五维风险裁判", "生成客户版风险报告", "输出试点复盘建议"], en: ["Select 3-5 anonymized itineraries", "Generate SRI™ risk scores", "Produce five-dimension risk judgments", "Generate client-facing risk reports", "Deliver pilot review recommendations"] } },
      { title: { zh: "客户需要提供", en: "Client Inputs" }, items: { zh: ["行程文本", "客群画像", "已有风险规则", "保险 / 服务边界，如有"], en: ["Itinerary text", "Traveler profile", "Existing risk rules", "Insurance / service boundaries if available"] } },
      { title: { zh: "我方交付", en: "Our Deliverables" }, items: { zh: ["Demo dashboard", "Risk report", "Executive summary", "Pilot finding memo"], en: ["Demo dashboard", "Risk report", "Executive summary", "Pilot finding memo"] } },
    ],
    ctas: [
      { label: { zh: "接受试点邀请", en: "Accept Pilot Invitation" }, href: "/client-close-kit", tone: "primary", testId: "accept-pilot-invitation-cta" },
      { label: { zh: "预约会议", en: "Request a Meeting" }, disabled: true, comingSoon: true, testId: "request-meeting-cta" },
      { label: { zh: "下载邀请函 PDF", en: "Download Invitation PDF" }, disabled: true, comingSoon: true, testId: "download-invitation-pdf-cta" },
    ],
    disclaimer: clientClosingDisclaimer,
  },
  "internal-approval-kit": {
    id: "internal-approval-kit",
    moduleLabel,
    pageTitle: { zh: "客户内部立项包", en: "Internal Approval Kit" },
    hero: {
      eyebrow: { zh: "内部决策材料", en: "Internal Decision Support" },
      title: { zh: "客户内部立项包", en: "Internal Approval Kit" },
      subtitle: { zh: "帮助客户向老板、法务、业务、风控、保险和公共事务团队说明为什么值得试点。", en: "Helps clients explain the pilot value to executives, legal, business, risk, insurance and public affairs teams." },
    },
    roleArguments: [
      { title: { zh: "CEO / 总经理", en: "CEO / GM" }, body: { zh: "战略价值与行业领先，帮助公司抢占银发旅游安全标准先发位置。", en: "Strategic value and industry leadership; helps the company take a first-mover position in senior travel safety standards." } },
      { title: { zh: "业务团队", en: "Business Team" }, body: { zh: "提升产品可信度与转化率，降低客户对银发线路安全性的决策阻力。", en: "Improves product credibility and conversion; reduces customer hesitation around senior route safety." } },
      { title: { zh: "风控 / 合规", en: "Risk / Compliance" }, body: { zh: "建立可解释风控依据，让风险判断从经验判断变为结构化依据。", en: "Creates explainable risk-control basis and moves judgment from experience to structured evidence." } },
      { title: { zh: "保险合作方", en: "Insurance Partner" }, body: { zh: "支持风险分层与核保辅助，为保险产品设计和责任边界提供参考。", en: "Supports risk tiering and underwriting assistance; provides reference for product design and liability boundaries." } },
      { title: { zh: "政府事务 / 公共事务", en: "Government / Public Affairs" }, body: { zh: "体现社会责任与安全治理能力，支持文旅安全、银发服务、公共风险治理沟通。", en: "Signals social responsibility and safety governance capability for tourism safety, senior services and public risk governance." } },
    ],
    sections: [
      { title: { zh: "立项摘要", en: "Approval Summary" }, cards: [
        { title: { zh: "项目背景", en: "Background" }, body: { zh: "银发旅行增长，但售前风险识别和交付标准不足。", en: "Senior travel is growing while pre-sale risk identification and delivery standards remain insufficient." } },
        { title: { zh: "当前问题", en: "Current Problem" }, body: { zh: "风险判断依赖经验，难以对老板、法务、保险和客户解释。", en: "Risk judgment relies on experience and is hard to explain to executives, legal, insurers and clients." } },
        { title: { zh: "试点目标", en: "Pilot Objective" }, body: { zh: "验证 SRI™、五维裁判和客户报告是否能支持实际决策。", en: "Validate whether SRI™, five-dimension judgment and client reporting can support real decisions." } },
        { title: { zh: "预算建议", en: "Budget Recommendation" }, body: { zh: "建议从 Starter Pilot 或 Standard Deployment 启动。", en: "Start with Starter Pilot or Standard Deployment." } },
        { title: { zh: "风险边界", en: "Risk Boundary" }, body: { zh: "不构成法律、监管、核保、理赔或投资结论。", en: "Not legal, regulatory, underwriting, claim or investment advice." } },
        { title: { zh: "验收标准", en: "Acceptance Criteria" }, body: { zh: "完成样本评估、解释性报告和一次复盘会议。", en: "Complete sample assessment, explainable report and one review meeting." } },
      ] },
    ],
    decisionRows: [
      { factor: { zh: "是否值得试点", en: "Worth Piloting" }, assessment: { zh: "建议试点", en: "Recommended" }, implication: { zh: "投入小、验证快，可形成内部决策证据。", en: "Low commitment, fast validation and usable internal evidence." } },
      { factor: { zh: "投入成本", en: "Investment Cost" }, assessment: { zh: "可控", en: "Controlled" }, implication: { zh: "可从小样本和短周期启动。", en: "Can start with small sample and short timeline." } },
      { factor: { zh: "潜在收益", en: "Potential Benefit" }, assessment: { zh: "较高", en: "High" }, implication: { zh: "提升产品信任、风险治理和客户沟通能力。", en: "Improves trust, risk governance and client communication." } },
      { factor: { zh: "风险控制", en: "Risk Control" }, assessment: { zh: "边界清晰", en: "Clear Boundary" }, implication: { zh: "所有输出标注 mock / internal reference / pilot preview。", en: "All output is marked as mock / internal reference / pilot preview." } },
      { factor: { zh: "下一步", en: "Next Step" }, assessment: { zh: "确认样本", en: "Confirm Samples" }, implication: { zh: "确定业务部门、样本范围和试点评审会议。", en: "Confirm business owner, sample scope and pilot review meeting." } },
    ],
    ctas: [
      { label: { zh: "导出内部 memo PDF", en: "Export Internal Memo PDF" }, disabled: true, comingSoon: true, testId: "export-internal-memo-cta" },
      { label: { zh: "查看成交包", en: "View Close Kit" }, href: "/client-close-kit", tone: "secondary", testId: "view-close-kit-cta" },
      { label: { zh: "查看权威标准", en: "View Authority Standard" }, href: "/authority-standard", tone: "ghost", testId: "authority-standard-cta" },
    ],
    disclaimer: clientClosingDisclaimer,
  },
  "whitepaper-preview": {
    id: "whitepaper-preview",
    moduleLabel,
    pageTitle: { zh: "银发旅行风险白皮书预览", en: "Whitepaper Preview" },
    hero: {
      eyebrow: { zh: "Preview Version", en: "Preview Version" },
      title: { zh: "银发旅行风险智能的未来", en: "The Future of Senior Travel Risk Intelligence" },
      subtitle: { zh: "用于建立行业权威感的白皮书预览页，所有数据均为占位，待验证。", en: "A whitepaper preview designed to establish authority; all data is placeholder and to be validated." },
    },
    whitepaperSections: [
      { title: { zh: "银发旅行市场结构变化", en: "Senior Travel Market Shift" }, summary: { zh: "说明银发客群增长、决策复杂度和风险治理需求。", en: "Explains senior traveler growth, decision complexity and governance demand." } },
      { title: { zh: "隐藏风险结构", en: "Hidden Risk Structure" }, summary: { zh: "拆解事故前不可见的健康、行动、服务和保险风险。", en: "Breaks down invisible pre-incident health, mobility, service and insurance risks." } },
      { title: { zh: "为什么传统旅行安全规则已经不够", en: "Why Traditional Travel Safety Rules Are Not Enough" }, summary: { zh: "传统规则难以支持动态客群和复杂责任边界。", en: "Traditional rules struggle with dynamic traveler profiles and complex liability boundaries." } },
      { title: { zh: "AI 风险评分框架", en: "AI Risk Scoring Framework" }, summary: { zh: "介绍 SRI™ 如何把风险转为可解释评分。", en: "Introduces how SRI™ turns risk into explainable scoring." } },
      { title: { zh: "五维风险裁判", en: "Five-Dimension Risk Judge" }, summary: { zh: "展示从风险识别到治理动作的维度结构。", en: "Shows the dimension structure from identification to governance action." } },
      { title: { zh: "保险与应急响应层", en: "Insurance and Emergency Response Layer" }, summary: { zh: "说明保障缺口、免责条款和应急路径。", en: "Explains coverage gaps, exclusions and emergency paths." } },
      { title: { zh: "政府与行业治理", en: "Government and Industry Governance" }, summary: { zh: "讨论公共安全、文旅治理和试点标准。", en: "Discusses public safety, tourism governance and pilot standards." } },
      { title: { zh: "试点标准提案", en: "Pilot Standard Proposal" }, summary: { zh: "提出从内部参考到行业参考标准的成熟度路线。", en: "Proposes a maturity path from internal reference to industry reference standard." } },
    ],
    whitepaperDataCards: [
      { metric: { zh: "Market Shift Index", en: "Market Shift Index" }, value: "Placeholder", note: { zh: "数据占位，待验证", en: "Data placeholder to be validated" } },
      { metric: { zh: "Hidden Risk Density", en: "Hidden Risk Density" }, value: "Placeholder", note: { zh: "数据占位，待验证", en: "Data placeholder to be validated" } },
      { metric: { zh: "Insurance Readiness Gap", en: "Insurance Readiness Gap" }, value: "Placeholder", note: { zh: "数据占位，待验证", en: "Data placeholder to be validated" } },
      { metric: { zh: "Governance Maturity Level", en: "Governance Maturity Level" }, value: "Placeholder", note: { zh: "数据占位，待验证", en: "Data placeholder to be validated" } },
    ],
    sections: [
      {
        title: { zh: "强制标注", en: "Required Labels" },
        items: {
          zh: ["预览版本", "数据占位，待验证", "非官方政策文件"],
          en: ["Preview version", "Data placeholders to be validated", "Not official policy document"],
        },
      },
    ],
    ctas: [
      { label: { zh: "申请白皮书访问", en: "Request Whitepaper Access" }, disabled: true, comingSoon: true, testId: "request-whitepaper-access-cta" },
      { label: { zh: "查看权威标准", en: "View Authority Standard" }, href: "/authority-standard", tone: "secondary", testId: "authority-standard-cta" },
    ],
    disclaimer: clientClosingDisclaimer,
  },
};
