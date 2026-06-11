import type { AuthorityLang, LocalizedText } from "./authorityData";
import { getText } from "./authorityData";
import MockBadge from "./MockBadge";

interface PromptCategoryCardProps {
  category: LocalizedText;
  lang: AuthorityLang;
}

export default function PromptCategoryCard({ category, lang }: PromptCategoryCardProps) {
  return (
    <article data-testid="prompt-category-card" className="rounded-lg border border-[#d6bd7f]/20 bg-[#101720]/90 p-4 shadow-xl shadow-black/10">
      <MockBadge lang={lang} label={lang === "en" ? "Prompt Placeholder" : "Prompt 占位"} />
      <h3 className="mt-4 text-base font-semibold text-white">{getText(category, lang)}</h3>
    </article>
  );
}
