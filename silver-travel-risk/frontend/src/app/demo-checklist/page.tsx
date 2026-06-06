import DataStatusBadge from "@/components/common/DataStatusBadge";

const groups = [
  {
    title: "A. 数据检查",
    status: "internal_reference" as const,
    items: [
      "是否生成新的真实评估 ID",
      "当前演示 ID 是否有效",
      "是否存在过期 mock data",
      "是否所有 mock/internal reference 已标注",
      "是否所有 placeholder 均标注 placeholder only / not for formal assessment",
      "页面、报告、数据结构三层是否均显示数据状态或复核状态",
      "Benchmark 来源是否显示",
      "Government 政策复核状态是否显示",
      "Insurance 条款状态是否显示",
      "Government 政策来源字段已补齐或标记 pending",
      "Government 法务/合规复核状态已显示",
      "Insurance 条款/案例来源字段已补齐或标记 pending",
      "Insurance 保单文本、案例授权、脱敏状态、保险合规复核已显示",
      "Investor 数字均标注 assumption/scenario/for discussion only",
      "Investor 数字明确不构成融资材料或投资建议",
      "¥280,000 试点样本已准备 3-5 条真实/脱敏/placeholder",
      "¥280,000 placeholder 样本明确 client-provided sample required",
      "所有 mock/internal reference/placeholder/demo only 标签可见",
    ],
  },
  {
    title: "B. 技术检查",
    status: "real_assessment" as const,
    items: [
      "前端服务是否启动",
      "后端服务是否启动",
      "Redis 是否启动",
      "Postgres 是否启动",
      "LLM key 是否注入",
      "对象存储是否可用",
      "登录态是否有效",
      "Dashboard 已用真实登录态验证",
      "Dashboard 首屏截图已归档",
      "报告导出是否可用",
    ],
  },
  {
    title: "C. 演示检查",
    status: "legal_review_required" as const,
    items: [
      "Dashboard 首屏是否正常",
      "Benchmark 截图是否无固定栏遮挡",
      "Government 页面是否无布局错位",
      "Insurance hover/focus 是否可见",
      "Report 是否可导出",
      "Pricing 三档是否展示完整",
      "Investor 数据假设是否展示",
      "Pricing 页 ¥280,000 样本是否不会被误认为真实客户数据",
      "Report 页 Benchmark/Insurance 数据来源与复核边界是否可见",
      "正式演示 ID、截图、报告、交付包路径已记录",
      "法务/保险合规复核状态已记录",
    ],
  },
  {
    title: "D. 兜底材料",
    status: "verified" as const,
    items: [
      "是否准备截图",
      "是否准备 PDF 报告样例",
      "是否准备 PPT 或讲解提纲",
      "是否准备无网络演示方案",
      "是否准备失败时解释话术",
      "是否准备 Dashboard 真实登录截图替代材料",
      "是否准备客户无法提供样本时的 placeholder 解释话术",
      "是否准备正式交付前禁止事项清单",
    ],
  },
];

export default function DemoChecklistPage() {
  return (
    <div className="space-y-6 bg-[#f7f6f1] text-slate-950">
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold tracking-[0.24em] text-slate-500">CLIENT DEMO READINESS</p>
        <h1 className="mt-4 text-3xl font-semibold leading-tight sm:text-5xl">客户演示前检查清单</h1>
        <p className="mt-4 max-w-4xl text-sm leading-7 text-slate-600">
          用于受控商业演示、试点售前和方案共创前的标准核查。每次客户演示前应重新生成真实评估 ID，
          核对数据状态标签，并准备截图、报告和无网络兜底材料。
        </p>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        {groups.map((group) => (
          <article key={group.title} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-slate-950">{group.title}</h2>
              <DataStatusBadge status={group.status} />
            </div>
            <div className="mt-4 grid gap-2">
              {group.items.map((item) => (
                <label key={item} className="flex items-start gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 text-sm leading-6 text-slate-700">
                  <span className="mt-0.5 h-4 w-4 shrink-0 rounded border border-slate-300 bg-white" />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          </article>
        ))}
      </section>

      <section className="rounded-lg border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-900">
        本清单不证明系统已经达到生产级监管、保险核保、医疗建议、法律意见或投资建议标准。
      若现场服务异常，应切换到截图、PDF 样例、PPT 提纲和演示风险控制话术。
        正式交付前禁止伪造真实数据、禁止把 placeholder 包装成真实结论、禁止删除或弱化风险提示。
      </section>
    </div>
  );
}
