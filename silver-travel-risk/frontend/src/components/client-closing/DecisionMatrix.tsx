import type { CopyMode, DecisionMatrixRow } from "@/lib/client-closing/types";
import { LocalizedTextBlock } from "./LocalizedText";

interface DecisionMatrixProps {
  rows: DecisionMatrixRow[];
  mode: CopyMode;
}

export default function DecisionMatrix({ rows, mode }: DecisionMatrixProps) {
  return (
    <section data-testid="decision-matrix" className="border border-[#d8c59b] bg-[#fffaf0] p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#7a5a1f]">Consulting Decision Matrix</p>
          <h2 className="mt-2 text-3xl font-semibold text-[#07111f]">
            {mode === "en" ? "Pilot Decision Board" : "试点决策判断矩阵"}
          </h2>
        </div>
        <p className="max-w-2xl text-sm leading-6 text-slate-600">
          {mode === "en"
            ? "A board-style decision surface for cost, benefit, risk boundary and next action."
            : "用于管理层快速判断投入、收益、边界和下一步动作的咨询式矩阵。"}
        </p>
      </div>
      <div className="mt-5 grid gap-3">
        {rows.map((row) => (
          <article key={row.factor.en} className="grid gap-3 border border-[#e1d2ad] bg-white p-4 lg:grid-cols-[240px_220px_minmax(0,1fr)]">
            <h3 className="text-base font-semibold text-[#07111f]">
              <LocalizedTextBlock text={row.factor} mode={mode} enClassName="text-slate-500" />
            </h3>
            <p className="font-semibold text-[#7a5a1f]">
              <LocalizedTextBlock text={row.assessment} mode={mode} enClassName="text-slate-500" />
            </p>
            <p className="text-sm leading-7 text-slate-600">
              <LocalizedTextBlock text={row.implication} mode={mode} enClassName="text-slate-500" />
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
