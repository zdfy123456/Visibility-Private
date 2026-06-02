"use client";

export interface RiskMatrixItem {
  id: string;
  title: string;
  category: string;
  probability: number;
  impact: number;
  residual: number;
  owner: string;
}

export default function RiskMatrix({ items }: { items: RiskMatrixItem[] }) {
  const topRisk = items[0];

  return (
    <section className="rounded-lg border border-slate-700 bg-[#0b1422] p-4 text-white shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#c9a85d]">风险矩阵</p>
          <h3 className="mt-2 text-lg font-semibold">五项残余风险</h3>
        </div>
        <p className="max-w-sm text-xs leading-5 text-slate-400">
          以下为展示层相对指数，用于比较优先级，不代表真实精算概率。
        </p>
      </div>
      {topRisk ? (
        <div className="mt-4 rounded-md border border-[#c9a85d]/25 bg-[#c9a85d]/10 px-3 py-2">
          <p className="text-xs font-semibold text-[#d6bd7f]">关键洞察</p>
          <p className="mt-1 text-xs leading-5 text-slate-200">
            首要残余风险为“{topRisk.title}”，当前责任人建议锁定为{topRisk.owner}。
          </p>
        </div>
      ) : null}

      <div className="mt-5 space-y-3">
        {items.slice(0, 5).map((item, index) => (
          <div
            key={item.id}
            className="grid gap-3 rounded-md border border-white/10 bg-white/[0.035] p-3 md:grid-cols-[42px_minmax(0,1fr)_220px]"
          >
            <div className="font-mono text-sm text-[#c9a85d]">
              {String(index + 1).padStart(2, "0")}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-white">{item.title}</p>
                <span className="rounded border border-white/10 px-2 py-0.5 text-[11px] text-slate-300">
                  {item.category}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">责任人：{item.owner}</p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <Cell label="概率指数" value={item.probability} />
              <Cell label="影响指数" value={item.impact} />
              <Cell label="残余指数" value={item.residual} accent />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Cell({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: number;
  accent?: boolean;
}) {
  return (
    <div className="rounded-md border border-white/10 bg-slate-950/40 px-2 py-2">
      <p className="text-[10px] uppercase tracking-wide text-slate-500">{label}</p>
      <p
        className={`mt-1 font-mono text-sm font-semibold ${
          accent ? "text-[#d6bd7f]" : "text-slate-100"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
