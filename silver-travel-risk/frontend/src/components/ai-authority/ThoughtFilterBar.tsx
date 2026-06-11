import type { ChangeEvent } from "react";
import type { AuthorityLang, ThoughtMaturity } from "./authorityData";

interface ThoughtFilterBarProps {
  lang: AuthorityLang;
  search: string;
  category: string;
  maturity: string;
  categories: readonly string[];
  maturities: ThoughtMaturity[];
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onMaturityChange: (value: string) => void;
}

export default function ThoughtFilterBar({
  lang,
  search,
  category,
  maturity,
  categories,
  maturities,
  onSearchChange,
  onCategoryChange,
  onMaturityChange,
}: ThoughtFilterBarProps) {
  return (
    <section data-testid="thought-filter-bar" className="grid gap-3 border border-[#d6bd7f]/25 bg-[#0d131d] p-4 xl:grid-cols-[minmax(320px,1fr)_260px_220px]">
      <label className="grid gap-2">
        <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#d6bd7f]">Search</span>
        <input
          value={search}
          onChange={(event: ChangeEvent<HTMLInputElement>) => onSearchChange(event.target.value)}
          placeholder={lang === "en" ? "Search title, thesis, tag..." : "搜索标题、观点、标签..."}
          className="min-h-11 rounded border border-white/10 bg-[#070b12] px-3 text-sm text-slate-200 outline-none transition placeholder:text-slate-600 focus:border-[#d6bd7f]/60"
        />
      </label>
      <label className="grid gap-2">
        <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#d6bd7f]">Category</span>
        <select
          value={category}
          onChange={(event: ChangeEvent<HTMLSelectElement>) => onCategoryChange(event.target.value)}
          className="min-h-11 rounded border border-white/10 bg-[#070b12] px-3 text-sm text-slate-200 outline-none transition focus:border-[#d6bd7f]/60"
        >
          <option value="all">{lang === "en" ? "All Categories" : "全部分类"}</option>
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2">
        <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#d6bd7f]">Maturity</span>
        <select
          value={maturity}
          onChange={(event: ChangeEvent<HTMLSelectElement>) => onMaturityChange(event.target.value)}
          className="min-h-11 rounded border border-white/10 bg-[#070b12] px-3 text-sm text-slate-200 outline-none transition focus:border-[#d6bd7f]/60"
        >
          <option value="all">{lang === "en" ? "All Maturity" : "全部成熟度"}</option>
          {maturities.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
    </section>
  );
}
