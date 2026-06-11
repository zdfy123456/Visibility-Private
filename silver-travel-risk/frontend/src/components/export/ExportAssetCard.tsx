"use client";

import { Check, Clipboard, Download, FileClock } from "lucide-react";
import { useState } from "react";
import type { ExportAsset, ExportLanguage } from "@/lib/export/exportTypes";
import { ExportStatusBadge } from "./ExportStatusBadge";

type ExportAssetCardProps = {
  asset: ExportAsset;
  language: ExportLanguage;
  onMockExport: (asset: ExportAsset) => void;
  onCopyDraft: (asset: ExportAsset) => Promise<void>;
};

export function ExportAssetCard({
  asset,
  language,
  onMockExport,
  onCopyDraft,
}: ExportAssetCardProps) {
  const [copied, setCopied] = useState(false);
  const metaItems = [
    asset.channel ? { label: language === "cn" ? "渠道" : "Channel", value: asset.channel[language] } : null,
    asset.recommendedLength
      ? {
          label: language === "cn" ? "建议长度" : "Length",
          value: asset.recommendedLength[language],
        }
      : null,
    asset.maturity
      ? { label: language === "cn" ? "成熟度" : "Maturity", value: asset.maturity[language] }
      : null,
  ].filter((item): item is { label: string; value: string } => Boolean(item));

  const handleClick = async () => {
    if (asset.actionType === "copy") {
      await onCopyDraft(asset);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
      return;
    }

    onMockExport(asset);
  };

  return (
    <article
      data-testid={`export-asset-card-${asset.id}`}
      className="flex min-h-[380px] flex-col rounded-lg border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.055),rgba(15,23,42,0.38))] p-5 shadow-xl shadow-black/15 transition hover:border-[#d6bd7f]/35 hover:bg-white/[0.06]"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            {asset.source}
          </p>
          <h3 className="mt-3 text-xl font-semibold leading-tight text-white">
            {asset.asset[language]}
          </h3>
        </div>
        <ExportStatusBadge tone={asset.actionType === "copy" ? "blue" : "gold"}>
          {asset.format ?? "Asset"}
        </ExportStatusBadge>
      </div>

      <p className="mt-4 text-sm leading-7 text-slate-300">
        {asset.scenario?.[language] ??
          (language === "cn"
            ? "用于销售跟进、客户教育或权威沟通的结构化内容资产。"
            : "Structured content asset for sales follow-up, client education, or authority communication.")}
      </p>

      <div className="mt-5 grid gap-3">
        <InfoLine label={language === "cn" ? "目标受众" : "Audience"} value={asset.audience[language]} />
        {metaItems.map((item) => (
          <InfoLine key={item.label} label={item.label} value={item.value} />
        ))}
      </div>

      <div className="mt-5 rounded-lg border border-amber-100/15 bg-amber-100/10 px-4 py-3 text-sm leading-6 text-amber-50">
        <span className="font-semibold">{asset.riskTag[language]}</span>
        <span className="mt-1 block text-amber-50/80">{asset.compliance[language]}</span>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
        <ExportStatusBadge tone="slate">
          {asset.status?.[language] ?? (asset.actionType === "copy" ? "Draft-ready" : "Mock export")}
        </ExportStatusBadge>
        <button
          type="button"
          data-testid={`export-asset-action-${asset.id}`}
          onClick={handleClick}
          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-[#d6bd7f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:translate-y-px"
        >
          {asset.actionType === "copy" ? (
            copied ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Clipboard className="h-4 w-4" aria-hidden="true" />
            )
          ) : asset.actionType === "comingSoon" ? (
            <FileClock className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Download className="h-4 w-4" aria-hidden="true" />
          )}
          {copied ? (language === "cn" ? "已复制" : "Copied") : asset.actionLabel[language]}
        </button>
      </div>
    </article>
  );
}

function InfoLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-2 rounded-lg border border-white/10 bg-slate-950/35 px-4 py-3 text-sm md:grid-cols-[92px_1fr]">
      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
        {label}
      </span>
      <span className="leading-6 text-slate-300">{value}</span>
    </div>
  );
}
