import type { AuthorityLang, DistributionChannel } from "./authorityData";
import { getText } from "./authorityData";
import MockBadge from "./MockBadge";

interface DistributionChannelCardProps {
  item: DistributionChannel;
  lang: AuthorityLang;
}

export default function DistributionChannelCard({ item, lang }: DistributionChannelCardProps) {
  return (
    <article data-testid="distribution-channel-card" className="rounded-lg border border-[#d6bd7f]/25 bg-[#101720]/90 p-5 shadow-xl shadow-black/15">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="text-xl font-semibold text-white">{getText(item.channel, lang)}</h3>
        <MockBadge lang={lang} label={lang === "en" ? "Risk Note Placeholder" : "风险建议占位"} />
      </div>
      <dl className="mt-5 grid gap-3 text-sm leading-6">
        <Field label={lang === "en" ? "Content Fit" : "适合内容"} value={getText(item.contentFit, lang)} />
        <Field label={lang === "en" ? "Audience" : "目标人群"} value={getText(item.audience, lang)} />
        <Field label={lang === "en" ? "Frequency" : "发布频率"} value={getText(item.frequency, lang)} />
        <Field label={lang === "en" ? "Commercial Role" : "成交作用"} value={getText(item.commercialRole, lang)} />
        <Field label={lang === "en" ? "Risk Note" : "风险注意事项"} value={getText(item.riskNote, lang)} />
      </dl>
    </article>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-t border-[#d6bd7f]/15 pt-3">
      <dt className="text-xs uppercase tracking-[0.14em] text-slate-500">{label}</dt>
      <dd className="mt-1 text-slate-300">{value}</dd>
    </div>
  );
}
