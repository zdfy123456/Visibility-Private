"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { AuthorityLang } from "./authorityData";

interface PromptCopyButtonProps {
  text: string;
  lang: AuthorityLang;
}

export default function PromptCopyButton({ text, lang }: PromptCopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "fallback">("idle");

  async function handleCopy() {
    if (!navigator.clipboard?.writeText) {
      setStatus("fallback");
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("fallback");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        data-testid="prompt-copy-button"
        onClick={handleCopy}
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded border border-[#d6bd7f]/40 bg-[#d6bd7f] px-3 py-2 text-sm font-semibold text-[#070b12] transition hover:bg-[#e4ca8b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f1d99a] active:translate-y-px"
      >
        {status === "copied" ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
        Copy
      </button>
      {status === "copied" ? (
        <span data-testid="prompt-copy-status" className="text-sm font-semibold text-[#f1d99a]">
          Copied / 已复制
        </span>
      ) : null}
      {status === "fallback" ? (
        <span data-testid="prompt-copy-fallback" className="text-sm font-semibold text-amber-200">
          {lang === "en" ? "Clipboard unavailable. Please copy manually." : "Clipboard API 不可用，请手动复制。"}
        </span>
      ) : null}
    </div>
  );
}
