import InsuranceExposureMatrix from "@/components/InsuranceExposureMatrix";
import ComplianceStatusBadge from "@/components/common/ComplianceStatusBadge";
import DataStatusBadge from "@/components/common/DataStatusBadge";
import SourceDisclosurePanel from "@/components/common/SourceDisclosurePanel";
import RiskMatrix, { type RiskMatrixItem } from "@/components/RiskMatrix";
import {
  insuranceCaseEntries,
  insuranceClauseMap,
  insuranceClauseTypeLabels,
} from "@/data/insurance-clause-map";
import { buildInsuranceLiability } from "@/lib/insurance";
import { buildSRIProfile } from "@/lib/sri";

const profile = buildSRIProfile({
  riskLevel: "高风险",
  overallScore: 71,
  dimensionScores: { physical: 64, medical: 76, dignity: 28, liability: 74, experience: 39 },
  totalDays: 6,
  coverageGapCount: 5,
});

const liability = buildInsuranceLiability({
  riskLevel: profile.risk_level,
  dimensionScores: { physical: 64, medical: 76, dignity: 28, liability: 74, experience: 39 },
  healthTags: ["chronic-condition"],
  maxAltitude: 3200,
  nearestHospitalKm: 24,
  insuranceIncluded: false,
});

const risks: RiskMatrixItem[] = [
  {
    id: "ins-1",
    title: "既往症披露与承保责任不匹配",
    category: "医疗",
    probability: 82,
    impact: 88,
    residual: 85,
    owner: "保险合规",
  },
  {
    id: "ins-2",
    title: "高海拔免责条款触发概率高",
    category: "责任",
    probability: 78,
    impact: 86,
    residual: 82,
    owner: "产品风控",
  },
  {
    id: "ins-3",
    title: "紧急转运费用责任边界不清",
    category: "责任",
    probability: 72,
    impact: 84,
    residual: 78,
    owner: "运营中台",
  },
  {
    id: "ins-4",
    title: "基础旅游险无法覆盖真实暴露",
    category: "保险",
    probability: 69,
    impact: 79,
    residual: 74,
    owner: "采购与法务",
  },
  {
    id: "ins-5",
    title: "团员健康信息证据链不完整",
    category: "医疗",
    probability: 63,
    impact: 76,
    residual: 70,
    owner: "客服中台",
  },
];

const underwritingMatrix = [
  {
    risk: "承保缺口",
    english: "Coverage Gap",
    level: "Critical",
    score: 92,
    description: "基础旅行险未覆盖高龄客群的既往症、紧急转运和行程中断责任。",
    case: "高龄游客突发心血管事件，基础旅游险不含既往症扩展，旅行社承担额外协商成本。",
    impact: "可能形成拒赔、垫付、投诉升级和渠道赔付压力。",
    action: "补充紧急转运、既往症扩展、行程中断责任，并在售前完成条款签收。",
  },
  {
    risk: "免责条款",
    english: "Exclusion Clause",
    level: "High",
    score: 86,
    description: "高海拔、慢病、等待期和报案义务可能触发除外责任。",
    case: "高海拔线路触发供氧费用争议，保单条款将其归为特殊医疗支持。",
    impact: "客户预期与保单责任不一致，容易造成理赔争议。",
    action: "逐条映射线路风险和免责条款，对高风险条款做售前醒目标注。",
  },
  {
    risk: "既往症",
    english: "Pre-existing Condition",
    level: "High",
    score: 84,
    description: "老年旅客常见慢病、术后恢复、心脑血管风险可能触发理赔争议。",
    case: "旅客出发前已有心血管病史，旅途中突发胸痛，但保单未覆盖既往症相关治疗。",
    impact: "可能导致拒赔、加费承保或要求额外健康声明。",
    action: "出发前完成健康问卷、保单条款核验和目的地医疗可及性评估。",
  },
  {
    risk: "高海拔",
    english: "High Altitude Exposure",
    level: "High",
    score: 81,
    description: "3000m+ 行程会放大缺氧、心脑血管和转运延迟风险。",
    case: "客群年龄偏高叠加 3000m+ 行程，医疗费用和投诉同步上升。",
    impact: "保险可能要求加费、限定海拔阈值或转人工核保。",
    action: "限定海拔阈值、供氧配置和转运触发条件，必要时下架高龄团。",
  },
  {
    risk: "医疗转运",
    english: "Medical Evacuation",
    level: "Medium",
    score: 68,
    description: "跨境或偏远目的地的高额医疗转运费用常超出普通旅行险保障范围。",
    case: "旅客在山区或海岛目的地发生骨折，需要空中转运至区域医疗中心。",
    impact: "若无转运保障，可能产生高额自费支出并触发运营责任争议。",
    action: "对高龄、高海拔、偏远目的地旅客强制核验转运额度。",
  },
  {
    risk: "保单错配",
    english: "Policy Mismatch",
    level: "High",
    score: 79,
    description: "采购保单与真实线路强度、目的地医疗条件和客群年龄不匹配。",
    case: "已售线路包含高强度徒步，但采购保单按普通观光线配置。",
    impact: "承保边界无法覆盖真实暴露，管理层需承担额外声誉和财务风险。",
    action: "把线路风险画像映射到保单除外、额度和理赔材料后再允许上架。",
  },
];

const process = [
  { title: "风险识别", body: "读取线路强度、客群年龄、医疗可达、海拔和保险状态。" },
  { title: "风控策略", body: "生成承保缺口、免责条款和证据链补齐清单。" },
  { title: "承保建议", body: "输出可售、条件承保、拒保或人工复核建议。" },
  { title: "留痕复测", body: "保存条款映射、整改证据和复测结论。" },
];

const levelClass: Record<string, string> = {
  Critical: "border-red-500 bg-red-950/70 text-red-50",
  High: "border-amber-500 bg-amber-950/70 text-amber-50",
  Medium: "border-sky-500 bg-sky-950/70 text-sky-50",
};

export default function InsuranceDashboardPage() {
  return (
    <div className="space-y-6 bg-[#f7f7f4] text-slate-950">
      {/* 封面：保险风控模块首页，静态数据用于承保决策演示。 */}
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-slate-950 text-white shadow-sm">
        <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="p-6 sm:p-8">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#d6bd7f]">
              INSURANCE UNDERWRITING RISK MODULE
            </p>
            <h1 className="mt-5 max-w-4xl text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
              银发线路保险责任与承保风险审查
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300">
              面向保险合规、产品风控和运营中台，把承保缺口、免责条款、既往症、高海拔、
              转运责任和保单错配集中到一套可解释的风控视图。当前不构成保险建议、核保、
              理赔、精算或法律意见，具体保障以保险合同和保险公司最终解释为准。
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <DataStatusBadge status="mock" size="md" />
              <DataStatusBadge status="internal_reference" size="md" />
              <DataStatusBadge status="legal_review_required" size="md" />
            </div>
          </div>
          <aside className="border-t border-white/10 bg-white/[0.04] p-6 sm:p-8 lg:border-l lg:border-t-0">
            <p className="text-xs font-semibold tracking-[0.18em] text-slate-400">DECISION POSTURE</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              <Metric label="保险 SRI" value="71" helper="高风险，需人工核保" />
              <Metric label="高等级暴露" value="4项" helper="条款映射前不可放行" />
              <Metric label="证据缺口" value="5项" helper="披露、转运、保单材料" />
            </div>
          </aside>
        </div>
      </section>

      <SourceDisclosurePanel
        title="保险数据与合规边界"
        body="本模块用于条款映射和风控沟通，不构成保险建议、核保、理赔、精算或保险销售建议。正式交付前需接入真实保单文本 PDF/Word，脱敏案例需客户或保险方授权，并完成保险合规复核。"
        dataStatuses={["mock", "internal_reference", "placeholder"]}
        complianceStatuses={["pending_insurance_compliance", "not_for_formal_assessment"]}
        items={[
          "当前示例条款不对应真实保险合同，不得作为承保或理赔依据。",
          "脱敏理赔/投诉案例必须保留授权状态、来源、脱敏状态和复核结论。",
          "正式交付前需保险合规复核，不构成核保、理赔、精算或保险销售建议。",
        ]}
      />

      {/* 风险矩阵：静态承保因子，案例模块可 hover/focus/移动端展开，不依赖 title。 */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-slate-500">UNDERWRITING MATRIX</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">承保风险矩阵</h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-slate-600">
            渲染方式：静态核保因子 + 可访问案例面板；后续可接入真实理赔和投诉案例库。
          </p>
        </div>
        <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {underwritingMatrix.map((item) => (
            <RiskCaseDisclosure key={item.risk} item={item} />
          ))}
        </div>
      </section>

      {/* 默认可见案例库：保证 Playwright 普通截图能验收案例内容。 */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-slate-500">
              INSURANCE RISK CASE LIBRARY
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">保险风控案例库</h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-slate-600">
            默认展示三个高频核保案例，覆盖既往症、医疗转运和保单错配，便于管理层截图验收与风控复盘。
          </p>
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          {underwritingMatrix
            .filter((item) => ["既往症", "医疗转运", "保单错配"].includes(item.risk))
            .map((item) => (
              <article key={item.risk} className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <p className="font-mono text-xs font-semibold text-slate-500">{item.english}</p>
                <h3 className="mt-2 text-base font-semibold text-slate-950">{item.risk}</h3>
                <dl className="mt-4 space-y-3 text-sm leading-6">
                  <CaseField label="风险说明" value={item.description} />
                  <CaseField label="典型案例" value={item.case} />
                  <CaseField label="承保影响" value={item.impact} />
                  <CaseField label="建议动作" value={item.action} />
                </dl>
              </article>
            ))}
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-slate-500">
              POLICY CLAUSE MAPPING
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">保险条款映射与数据状态</h2>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-slate-600">
            将保障责任、免责条款、理赔触发条件、投诉争议和银发旅行风险场景放在同一张表中，
            便于后续接入真实保单文本和脱敏案例库。
          </p>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="min-w-[1680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-y border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-3 py-3">保单/案例</th>
                <th className="px-3 py-3">保险公司/来源</th>
                <th className="px-3 py-3">保单文本</th>
                <th className="px-3 py-3">类型</th>
                <th className="px-3 py-3">条款标题</th>
                <th className="px-3 py-3">条款/案例文本</th>
                <th className="px-3 py-3">来源文件</th>
                <th className="px-3 py-3">授权/脱敏</th>
                <th className="px-3 py-3">适用场景</th>
                <th className="px-3 py-3">风险标签</th>
                <th className="px-3 py-3">复核状态</th>
                <th className="px-3 py-3">替换路径</th>
                <th className="px-3 py-3">法律/保险边界</th>
                <th className="px-3 py-3">数据状态</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {insuranceClauseMap.map((item) => (
                <tr key={item.id} className="align-top">
                  <td className="px-3 py-3 font-semibold text-slate-950">{item.policyName}</td>
                  <td className="px-3 py-3 text-slate-700">{item.insurer}</td>
                  <td className="px-3 py-3 leading-6 text-slate-600">
                    <span className="block font-medium text-slate-700">{item.policyDocumentName}</span>
                    <span className="block font-mono text-xs text-amber-700">{item.policyDocumentType}</span>
                  </td>
                  <td className="px-3 py-3 text-slate-700">{insuranceClauseTypeLabels[item.clauseType]}</td>
                  <td className="px-3 py-3 font-medium text-slate-950">{item.clauseTitle}</td>
                  <td className="px-3 py-3 leading-6 text-slate-600">{item.clauseText}</td>
                  <td className="px-3 py-3 leading-6 text-slate-600">
                    <span className="block">{item.sourceDocument}</span>
                    <span className="block text-xs text-amber-700">
                      {item.sourceUrl ?? "pending source URL / 正式来源待接入"}
                    </span>
                  </td>
                  <td className="px-3 py-3 leading-6 text-slate-600">
                    <span className="block">授权：{item.authorizedCaseStatus}</span>
                    <span className="block">案例来源：{item.claimCaseSource}</span>
                    <span className="block">脱敏：{item.anonymizationStatus}</span>
                  </td>
                  <td className="px-3 py-3 leading-6 text-slate-600">{item.applicableScenario}</td>
                  <td className="px-3 py-3 text-slate-700">{item.riskTag}</td>
                  <td className="px-3 py-3">
                    <ComplianceStatusBadge status={item.complianceReviewStatus} />
                  </td>
                  <td className="px-3 py-3 leading-6 text-slate-600">{item.replacementPath}</td>
                  <td className="px-3 py-3 leading-6 text-rose-700">{item.legalDisclaimer}</td>
                  <td className="px-3 py-3">
                    <DataStatusBadge status={item.dataStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-slate-500">
              FORMAL DATA ENTRY POINTS
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">真实条款与脱敏案例接入入口</h2>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-slate-600">
            当前不填入未经授权的真实保单或案例。正式试点时由客户提供保单文本、脱敏理赔/投诉样本，
            再完成保险合规复核后进入交付版。
          </p>
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {insuranceCaseEntries.map((item) => (
            <article key={item.case_id} className="rounded-md border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-semibold text-slate-500">{item.case_id}</p>
                  <h3 className="mt-2 text-base font-semibold text-slate-950">
                    {item.case_type === "claim" ? "脱敏理赔案例入口" : "脱敏投诉/争议案例入口"}
                  </h3>
                </div>
                <DataStatusBadge status={item.data_status} />
              </div>
              <dl className="mt-4 grid gap-3 text-sm leading-6 text-slate-600">
                <CaseField label="脱敏状态" value={item.anonymization_status} />
                <CaseField label="授权状态" value={item.authorizedCaseStatus} />
                <CaseField label="案例来源" value={item.claimCaseSource} />
                <CaseField label="保单文本" value={`${item.policyDocumentName} / ${item.policyDocumentType}`} />
                <CaseField label="场景摘要" value={item.scenario_summary} />
                <CaseField label="处理结果" value={item.outcome_summary} />
                <CaseField label="风险启示" value={item.key_risk_lesson} />
                <CaseField label="来源状态" value={item.source_status} />
                <div>
                  <dt className="text-xs font-semibold text-slate-500">复核状态</dt>
                  <dd className="mt-1">
                    <ComplianceStatusBadge status={item.complianceReviewStatus} />
                  </dd>
                </div>
                <CaseField label="边界声明" value={item.legalDisclaimer} />
              </dl>
            </article>
          ))}
        </div>
      </section>

      {/* 流程图：风险识别到承保建议的决策链路。 */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-2xl font-semibold text-slate-950">风控流程：识别 → 策略 → 承保建议</h2>
        <div className="mt-5 grid gap-3 lg:grid-cols-4">
          {process.map((item, index) => (
            <article key={item.title} className="rounded-md border border-slate-200 bg-slate-50 p-4">
              <p className="font-mono text-xs text-slate-500">STEP {index + 1}</p>
              <h3 className="mt-3 text-base font-semibold text-slate-950">{item.title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 展示层风险矩阵：复用现有组件，保留相对指数提示。 */}
      <RiskMatrix items={risks} />

      {/* 保险责任暴露：复用现有 InsuranceExposureMatrix，数据来自 buildInsuranceLiability 静态模型。 */}
      <InsuranceExposureMatrix liability={liability} />
    </div>
  );
}

function Metric({ label, value, helper }: { label: string; value: string; helper: string }) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.05] p-4">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-white">{value}</p>
      <p className="mt-1 text-xs leading-5 text-slate-400">{helper}</p>
    </div>
  );
}

function RiskCaseDisclosure({ item }: { item: (typeof underwritingMatrix)[number] }) {
  const panelId = `case-${item.english.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const defaultOpen = item.risk === "既往症";

  return (
    <article
      tabIndex={0}
      aria-describedby={panelId}
      className={`group rounded-md border p-4 outline-none focus-visible:ring-2 focus-visible:ring-slate-950 ${
        levelClass[item.level] ?? levelClass.Medium
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold">{item.risk}</h3>
          <p className="mt-1 font-mono text-xs opacity-80">{item.english}</p>
        </div>
        <span className="rounded border border-current/25 px-2 py-1 font-mono text-xs">
          {item.level}
        </span>
      </div>
      <p className="mt-3 font-mono text-3xl font-semibold tabular-nums">{item.score}</p>
      <p className="mt-3 min-h-12 text-sm leading-6 opacity-90">{item.description}</p>
      <p className="mt-3 hidden text-xs font-semibold opacity-80 md:block">
        Hover 或键盘 focus 查看案例
      </p>

      <dl
        id={panelId}
        className={`mt-4 space-y-3 rounded border border-white/20 bg-white/10 p-3 text-sm leading-6 opacity-95 transition-[max-height,opacity] duration-200 ${
          defaultOpen
            ? ""
            : "hidden max-h-0 overflow-hidden opacity-0 md:block md:group-hover:max-h-96 md:group-hover:opacity-100 md:group-focus-within:max-h-96 md:group-focus-within:opacity-100"
        }`}
      >
        <CaseField label="典型案例" value={item.case} inverted />
        <CaseField label="承保影响" value={item.impact} inverted />
        <CaseField label="建议动作" value={item.action} inverted />
      </dl>

      {!defaultOpen && (
        <details className="mt-3 rounded border border-white/20 bg-white/10 p-3 text-sm md:hidden">
          <summary className="cursor-pointer font-semibold outline-none focus-visible:ring-2 focus-visible:ring-white/80">
            移动端展开案例
          </summary>
          <dl className="mt-3 space-y-3 leading-6">
            <CaseField label="典型案例" value={item.case} inverted />
            <CaseField label="承保影响" value={item.impact} inverted />
            <CaseField label="建议动作" value={item.action} inverted />
          </dl>
        </details>
      )}
    </article>
  );
}

function CaseField({
  label,
  value,
  inverted = false,
}: {
  label: string;
  value: string;
  inverted?: boolean;
}) {
  return (
    <div>
      <dt className={`text-xs font-semibold ${inverted ? "text-white/70" : "text-slate-500"}`}>
        {label}
      </dt>
      <dd className={`mt-1 ${inverted ? "text-white/95" : "text-slate-700"}`}>{value}</dd>
    </div>
  );
}
