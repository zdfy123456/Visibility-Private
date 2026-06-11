import type { AuthorityLang, PromptTemplate } from "./authorityData";
import { getText } from "./authorityData";
import MockBadge from "./MockBadge";
import PromptCopyButton from "./PromptCopyButton";

interface PromptTemplateCardProps {
  item: PromptTemplate;
  lang: AuthorityLang;
}

export default function PromptTemplateCard({ item, lang }: PromptTemplateCardProps) {
  const promptText = getText(item.promptText, lang);

  return (
    <article data-testid="prompt-template-card" className="border border-[#d6bd7f]/25 bg-[#101720] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#d6bd7f]">{getText(item.category, lang)}</p>
          <h3 className="mt-2 text-xl font-semibold text-white">{getText(item.name, lang)}</h3>
        </div>
        <MockBadge lang={lang} label={lang === "en" ? "Prompt Example / Mock" : "Prompt 示例 / mock"} />
      </div>
      <dl className="mt-5 grid gap-3 text-sm leading-6 xl:grid-cols-2">
        <Field label={lang === "en" ? "Scenario" : "使用场景"} value={getText(item.scenario, lang)} />
        <Field label={lang === "en" ? "Input Variables" : "输入变量"} value={getText(item.variables, lang)} />
        <Field label={lang === "en" ? "Output Format" : "输出格式"} value={getText(item.outputFormat, lang)} />
        <Field label={lang === "en" ? "Risk Reminder" : "风险提醒"} value={getText(item.riskReminder, lang)} />
      </dl>
      <div className="mt-5 border border-[#d6bd7f]/15 bg-[#070b12] p-4">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-slate-500">Prompt</p>
        <p className="mt-3 text-sm leading-7 text-slate-200">{promptText}</p>
      </div>
      <div className="mt-4">
        <PromptCopyButton text={promptText} lang={lang} />
      </div>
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
