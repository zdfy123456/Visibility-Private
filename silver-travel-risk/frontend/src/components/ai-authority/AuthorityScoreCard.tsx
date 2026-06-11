import type { AuthorityLang, AuthorityScore } from "./authorityData";
import { getText } from "./authorityData";
import MockBadge from "./MockBadge";

interface AuthorityScoreCardProps {
  score: AuthorityScore;
  lang: AuthorityLang;
}

export default function AuthorityScoreCard({ score, lang }: AuthorityScoreCardProps) {
  return (
    <article data-testid="authority-score-card" className="rounded-lg border border-[#d6bd7f]/25 bg-[#101720]/90 p-5 shadow-xl shadow-black/15">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#d6bd7f]">{score.label}</p>
          <p className="mt-3 text-4xl font-semibold text-white">{score.score}</p>
        </div>
        <MockBadge lang={lang} label={lang === "en" ? "Mock Score" : "演示评分"} />
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded bg-white/10" aria-hidden="true">
        <div className="h-full bg-[#d6bd7f]" style={{ width: `${score.score}%` }} />
      </div>
      <p className="mt-4 text-sm leading-7 text-slate-300">{getText(score.note, lang)}</p>
    </article>
  );
}
