import type { CopyMode, LocalizedText, PricingPackage } from "@/lib/client-closing/types";
import { LocalizedListBlock, LocalizedTextBlock } from "./LocalizedText";

interface PricingPackageCardProps {
  item: PricingPackage;
  mode: CopyMode;
}

const labels: Record<string, LocalizedText> = {
  bestFor: { zh: "适用客户", en: "Best For" },
  deliverables: { zh: "交付物", en: "Deliverables" },
  timeline: { zh: "交付周期", en: "Timeline" },
  acceptance: { zh: "验收标准", en: "Acceptance" },
  exclusions: { zh: "不包含内容", en: "Exclusions" },
  nextStep: { zh: "下一步动作", en: "Next Step" },
};

export default function PricingPackageCard({ item, mode }: PricingPackageCardProps) {
  return (
    <article
      data-testid="pricing-package-card"
      className="grid min-h-full gap-5 border border-[#d8c59b] bg-[#fffaf0] p-5 shadow-[0_18px_50px_rgba(44,34,18,0.08)]"
    >
      <header>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7a5a1f]">{item.price}</p>
        <h3 className="mt-2 text-2xl font-semibold text-[#07111f]">
          <LocalizedTextBlock text={item.name} mode={mode} enClassName="text-slate-500" />
        </h3>
      </header>
      <div className="grid gap-4 text-sm leading-6">
        <FieldLabel label={labels.bestFor} mode={mode} />
        <p className="text-slate-700">
          <LocalizedTextBlock text={item.bestFor} mode={mode} enClassName="text-slate-500" />
        </p>
        <FieldLabel label={labels.deliverables} mode={mode} />
        <LocalizedListBlock list={item.deliverables} mode={mode} itemClassName="border-t border-[#eadbb8] pt-2 text-slate-700" />
        <FieldLabel label={labels.timeline} mode={mode} />
        <p className="font-mono text-lg font-semibold text-[#07111f]">{item.timeline.zh}</p>
        <FieldLabel label={labels.acceptance} mode={mode} />
        <LocalizedListBlock list={item.acceptance} mode={mode} itemClassName="border-t border-[#eadbb8] pt-2 text-slate-700" />
        <FieldLabel label={labels.exclusions} mode={mode} />
        <LocalizedListBlock list={item.exclusions} mode={mode} itemClassName="border-t border-[#eadbb8] pt-2 text-slate-700" />
        <FieldLabel label={labels.nextStep} mode={mode} />
        <p className="border border-[#d8c59b] bg-[#f8f1df] p-3 font-semibold text-[#07111f]">
          <LocalizedTextBlock text={item.nextStep} mode={mode} enClassName="text-slate-500" />
        </p>
      </div>
    </article>
  );
}

function FieldLabel({ label, mode }: { label: LocalizedText; mode: CopyMode }) {
  return (
    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7a5a1f]">
      <LocalizedTextBlock text={label} mode={mode} enClassName="text-slate-500" />
    </p>
  );
}
