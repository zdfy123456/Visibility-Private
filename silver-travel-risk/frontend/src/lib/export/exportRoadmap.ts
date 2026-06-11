import type { ExportRoadmapStage } from "./exportTypes";

export const exportRoadmapStages: ExportRoadmapStage[] = [
  {
    id: "phase-1",
    phase: { cn: "Phase 1", en: "Phase 1" },
    title: { cn: "Mock Export Center", en: "Mock Export Center" },
    status: { cn: "当前阶段", en: "Current" },
    description: {
      cn: "先完成销售资产目录、客户专属预览、合规边界和导出准备度治理，不产生真实文件。",
      en: "Build the sales asset catalog, client-specific preview, compliance boundary, and export governance without producing real files.",
    },
    items: [
      { cn: "中文 / English 切换", en: "Chinese / English switch" },
      { cn: "Mock PDF / Memo / Brief 导出 toast", en: "Mock PDF / Memo / Brief export toast" },
      { cn: "Clipboard 草稿复制", en: "Clipboard draft copy" },
      { cn: "客户数据不保存", en: "No client data persistence" },
    ],
  },
  {
    id: "phase-2",
    phase: { cn: "Phase 2", en: "Phase 2" },
    title: { cn: "PDF / HTML Renderer 接入", en: "PDF / HTML Renderer Integration" },
    status: { cn: "未来规划", en: "Future plan" },
    description: {
      cn: "将现有页面内容映射到稳定 HTML/PDF 模板，保留页眉、免责声明、版本号和来源登记。",
      en: "Map page content into stable HTML/PDF templates with header, disclaimers, versioning, and source register.",
    },
    items: [
      { cn: "React PDF 或 HTML to PDF", en: "React PDF or HTML to PDF" },
      { cn: "项目已有 report renderer 复用评估", en: "Evaluate existing report renderer reuse" },
      { cn: "导出 metadata 与版本号", en: "Export metadata and versioning" },
      { cn: "下载前合规确认", en: "Compliance confirmation before download" },
    ],
  },
  {
    id: "phase-3",
    phase: { cn: "Phase 3", en: "Phase 3" },
    title: { cn: "PPT / Sales Deck 模板引擎", en: "PPT / Sales Deck Template Engine" },
    status: { cn: "未来规划", en: "Future plan" },
    description: {
      cn: "把客户成交包、试点邀请和行业观点转换成可演示、可编辑的 PPT 资产。",
      en: "Turn close kits, pilot invitations, and thought leadership material into editable presentation assets.",
    },
    items: [
      { cn: "pptxgenjs 或已有 PPTX renderer", en: "pptxgenjs or existing PPTX renderer" },
      { cn: "Sales deck template engine", en: "Sales deck template engine" },
      { cn: "客户 logo 与主题变量", en: "Client logo and theme variables" },
      { cn: "演示页截图回归", en: "Deck screenshot regression" },
    ],
  },
  {
    id: "phase-4",
    phase: { cn: "Phase 4", en: "Phase 4" },
    title: { cn: "AI 生成与人工审核工作流", en: "AI Generation and Human Review Workflow" },
    status: { cn: "未来规划", en: "Future plan" },
    description: {
      cn: "由后端 AI generation API、Prompt 模板、内容审核和人工审批共同生成可外发内容。",
      en: "Use backend AI generation APIs, prompt templates, moderation, and human approval to produce outbound-ready material.",
    },
    items: [
      { cn: "Prompt template system", en: "Prompt template system" },
      { cn: "Content moderation / compliance review", en: "Content moderation / compliance review" },
      { cn: "人工审核工作流", en: "Human review workflow" },
      { cn: "客户专属 disclaimer", en: "Client-specific disclaimer" },
    ],
  },
  {
    id: "phase-5",
    phase: { cn: "Phase 5", en: "Phase 5" },
    title: { cn: "客户工作区与资产治理", en: "Client Workspace and Asset Governance" },
    status: { cn: "未来规划", en: "Future plan" },
    description: {
      cn: "在客户 profile、脱敏行程、benchmark、报价包和试点范围模板接入后，形成可审计的客户专属资产工作区。",
      en: "After connecting client profiles, anonymized itineraries, benchmark data, pricing package, and pilot scope templates, create an auditable client-specific asset workspace.",
    },
    items: [
      { cn: "Client profile", en: "Client profile" },
      { cn: "Anonymized itinerary data", en: "Anonymized itinerary data" },
      { cn: "Selected benchmark data", en: "Selected benchmark data" },
      { cn: "Client-specific compliance disclaimer", en: "Client-specific compliance disclaimer" },
    ],
  },
];
