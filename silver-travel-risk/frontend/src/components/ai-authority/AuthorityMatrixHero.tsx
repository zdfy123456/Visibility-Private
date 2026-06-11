import type { AuthorityLang, AuthorityPageMeta, LocalizedText } from "./authorityData";
import { getText } from "./authorityData";
import MockBadge from "./MockBadge";

interface AuthorityMatrixHeroProps {
  page: AuthorityPageMeta;
  lang: AuthorityLang;
  outputModes: LocalizedText[];
}

export default function AuthorityMatrixHero({ page, lang, outputModes }: AuthorityMatrixHeroProps) {
  return (
    <section
      data-testid="authority-hero"
      className="grid gap-7 border-b border-[#d6bd7f]/30 pb-8 xl:grid-cols-[minmax(0,1fr)_440px]"
    >
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#d6bd7f]">
          {getText(page.eyebrow, lang)}
        </p>
        <h2 className="mt-5 max-w-5xl text-5xl font-semibold leading-tight text-white text-balance xl:text-6xl">
          {getText(page.title, lang)}
        </h2>
        <p className="mt-5 max-w-4xl text-lg leading-8 text-slate-300">{getText(page.subtitle, lang)}</p>
        <div className="mt-6 flex flex-wrap gap-2" data-testid="authority-output-modes">
          {outputModes.map((mode) => (
            <span
              key={mode.en}
              className="rounded border border-[#d6bd7f]/25 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#f8e8bd]"
            >
              {getText(mode, lang)}
            </span>
          ))}
        </div>
      </div>
      <aside className="self-end rounded-lg border border-[#d6bd7f]/35 bg-[linear-gradient(145deg,rgba(214,189,127,0.14),rgba(15,23,42,0.78))] p-5 shadow-2xl shadow-black/25">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#d6bd7f]">Authority Signal</p>
          <MockBadge lang={lang} />
        </div>
        <dl className="mt-5 grid gap-4">
          <div className="border-t border-[#d6bd7f]/20 pt-4">
            <dt className="text-xs uppercase tracking-[0.16em] text-slate-500">
              {lang === "en" ? "Output Mode" : "输出模式"}
            </dt>
            <dd className="mt-2 text-xl font-semibold text-white">
              {lang === "en" ? "Chinese / English / Bilingual Ready" : "中文 / English / Bilingual Ready"}
            </dd>
          </div>
          <div className="border-t border-[#d6bd7f]/20 pt-4">
            <dt className="text-xs uppercase tracking-[0.16em] text-slate-500">
              {lang === "en" ? "Client Belief" : "客户应相信什么"}
            </dt>
            <dd className="mt-2 text-sm leading-7 text-slate-300">
              {lang === "en"
                ? "SILVERSHIELD can turn domain expertise into repeatable authority assets."
                : "SILVERSHIELD 可以把领域判断沉淀为可复用的权威传播资产。"}
            </dd>
          </div>
          <div className="border-t border-[#d6bd7f]/20 pt-4">
            <dt className="text-xs uppercase tracking-[0.16em] text-slate-500">
              {lang === "en" ? "Boundary" : "边界"}
            </dt>
            <dd className="mt-2 text-sm leading-7 text-slate-300">
              {lang === "en"
                ? "Prototype only. No real AI generation, export pipeline or external publication."
                : "仅为原型阶段。不接真实 AI 生成、导出链路或对外发布。"}
            </dd>
          </div>
        </dl>
      </aside>
    </section>
  );
}
