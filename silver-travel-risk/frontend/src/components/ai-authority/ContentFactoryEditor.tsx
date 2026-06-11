"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import type { AuthorityLang } from "./authorityData";
import ContentPreviewPanel from "./ContentPreviewPanel";
import MockBadge from "./MockBadge";

interface ContentFactoryEditorProps {
  lang: AuthorityLang;
}

export default function ContentFactoryEditor({ lang }: ContentFactoryEditorProps) {
  const [topic, setTopic] = useState(
    lang === "en"
      ? "Senior travel risk needs a pre-incident standard language."
      : "银发旅行风险需要事故前标准语言。"
  );
  const [preview, setPreview] = useState(
    lang === "en"
      ? "Placeholder output will appear here. This editor does not call a real AI API."
      : "占位生成结果会显示在这里。本编辑器不会调用真实 AI API。"
  );

  function handleGeneratePreview() {
    setPreview(
      lang === "en"
        ? `Mock generated preview:\n${topic}\n\nA restrained authority brief would turn this insight into a whitepaper paragraph, a LinkedIn post and a client education memo. Prototype only.`
        : `mock 生成预览：\n${topic}\n\n这条观点可被拆解为白皮书段落、LinkedIn 内容和客户教育 memo。当前仅为原型阶段。`
    );
  }

  return (
    <section data-testid="content-factory-editor" className="border border-[#d6bd7f]/25 bg-[#0d131d] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#d6bd7f]">Mock Editor</p>
          <h3 className="mt-2 text-2xl font-semibold text-white">
            {lang === "en" ? "Input → Structure → Preview" : "输入 → 结构 → 预览"}
          </h3>
        </div>
        <MockBadge lang={lang} label={lang === "en" ? "No Real AI API" : "不接真实 AI API"} />
      </div>
      <div className="mt-5 grid gap-4 xl:grid-cols-3">
        <label data-testid="editor-input-column" className="grid gap-3 border border-[#d6bd7f]/20 bg-[#101720] p-4">
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#d6bd7f]">
            {lang === "en" ? "Input Topic / Insight" : "输入主题 / 观点"}
          </span>
          <textarea
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            className="min-h-[250px] resize-none rounded border border-white/10 bg-[#070b12] p-3 text-sm leading-7 text-slate-200 outline-none transition placeholder:text-slate-600 focus:border-[#d6bd7f]/60"
          />
        </label>
        <div data-testid="editor-structure-column" className="border border-[#d6bd7f]/20 bg-[#101720] p-4">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#d6bd7f]">
            {lang === "en" ? "Content Structure" : "内容结构"}
          </p>
          <ol className="mt-5 grid gap-4 text-sm leading-7 text-slate-300">
            {(lang === "en"
              ? ["Industry thesis", "Evidence boundary", "Executive implication", "Distribution-ready variants"]
              : ["行业判断", "证据边界", "管理层启示", "可分发版本"]
            ).map((item, index) => (
              <li key={item} className="border-t border-[#d6bd7f]/15 pt-3">
                <span className="mr-2 font-mono text-[#d6bd7f]">{String(index + 1).padStart(2, "0")}</span>
                {item}
              </li>
            ))}
          </ol>
          <button
            type="button"
            data-testid="generate-preview-button"
            onClick={handleGeneratePreview}
            className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded border border-[#d6bd7f]/40 bg-[#d6bd7f] px-4 py-2 text-sm font-semibold text-[#070b12] transition hover:bg-[#e4ca8b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f1d99a] active:translate-y-px"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Generate Preview
          </button>
        </div>
        <div data-testid="editor-preview-column">
          <ContentPreviewPanel lang={lang} preview={preview} />
        </div>
      </div>
    </section>
  );
}
