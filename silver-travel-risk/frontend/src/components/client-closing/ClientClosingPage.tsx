"use client";

import { useState } from "react";
import type {
  ClientClosingPageContent,
  CopyMode,
  FrameworkLayer,
  MaturityLevel,
  RiskDimension,
} from "@/lib/client-closing/types";
import ClosingCard from "./ClosingCard";
import ClosingCTA from "./ClosingCTA";
import ClosingHero from "./ClosingHero";
import ClosingMatrixShell from "./ClosingMatrixShell";
import ClosingSection from "./ClosingSection";
import ConsultingDeckPreview from "./ConsultingDeckPreview";
import DecisionMatrix from "./DecisionMatrix";
import { LocalizedTextBlock } from "./LocalizedText";
import PricingPackageCard from "./PricingPackageCard";
import WhitepaperPreviewPanel from "./WhitepaperPreviewPanel";

interface ClientClosingPageProps {
  content: ClientClosingPageContent;
}

export default function ClientClosingPage({ content }: ClientClosingPageProps) {
  const [mode, setMode] = useState<CopyMode>("zh");

  return (
    <div data-testid={`${content.id}-page`}>
      <ClosingMatrixShell
        moduleLabel={content.moduleLabel}
        pageTitle={content.pageTitle}
        mode={mode}
        onModeChange={setMode}
        disclaimer={content.disclaimer}
      >
        <ClosingHero hero={content.hero} mode={mode} />
        {renderPageBody(content, mode)}
        <ClosingCTAGroup content={content} mode={mode} />
      </ClosingMatrixShell>
    </div>
  );
}

function renderPageBody(content: ClientClosingPageContent, mode: CopyMode) {
  if (content.id === "sales-deck-preview" && content.deckSlides) {
    return <ConsultingDeckPreview slides={content.deckSlides} mode={mode} />;
  }

  if (content.id === "client-close-kit" && content.pricingPackages) {
    return (
      <>
        <section className="grid gap-4 xl:grid-cols-3">
          {content.pricingPackages.map((item) => (
            <PricingPackageCard key={item.name.en} item={item} mode={mode} />
          ))}
        </section>
        {content.sections?.map((section) => (
          <ClosingSection key={section.title.en} section={section} mode={mode} {...getSectionTestIds(content.id, section.title.en)} />
        ))}
      </>
    );
  }

  if (content.id === "authority-standard") {
    return (
      <>
        {content.frameworkLayers ? <FrameworkLayerGrid layers={content.frameworkLayers} mode={mode} /> : null}
        {content.riskDimensions ? <RiskDimensionTable dimensions={content.riskDimensions} mode={mode} /> : null}
        {content.sections?.map((section) => (
          <ClosingSection key={section.title.en} section={section} mode={mode} {...getSectionTestIds(content.id, section.title.en)} />
        ))}
        {content.maturityLevels ? <MaturityLevelTable levels={content.maturityLevels} mode={mode} /> : null}
      </>
    );
  }

  if (content.id === "pilot-invitation") {
    return <InvitationCard content={content} mode={mode} />;
  }

  if (content.id === "internal-approval-kit") {
    return (
      <>
        {content.roleArguments ? (
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            {content.roleArguments.map((card) => (
              <ClosingCard key={card.title.en} card={card} mode={mode} testId="stakeholder-card" />
            ))}
          </section>
        ) : null}
        {content.sections?.map((section) => (
          <ClosingSection key={section.title.en} section={section} mode={mode} {...getSectionTestIds(content.id, section.title.en)} />
        ))}
        {content.decisionRows ? <DecisionMatrix rows={content.decisionRows} mode={mode} /> : null}
      </>
    );
  }

  if (content.id === "whitepaper-preview" && content.whitepaperSections && content.whitepaperDataCards) {
    return (
      <>
        <WhitepaperPreviewPanel sections={content.whitepaperSections} dataCards={content.whitepaperDataCards} mode={mode} />
        <WhitepaperAuthorityPlaceholders mode={mode} />
        {content.sections?.map((section) => (
          <ClosingSection key={section.title.en} section={section} mode={mode} {...getSectionTestIds(content.id, section.title.en)} />
        ))}
      </>
    );
  }

  return (
    <>
      {content.demoCards ? (
        <section className="grid gap-4 md:grid-cols-3">
          {content.demoCards.map((card) => (
            <ClosingCard key={card.title.en} card={card} mode={mode} testId="demo-entry-card" />
          ))}
        </section>
      ) : null}
      {content.sections?.map((section) => (
        <ClosingSection key={section.title.en} section={section} mode={mode} {...getSectionTestIds(content.id, section.title.en)} />
      ))}
    </>
  );
}

function ClosingCTAGroup({ content, mode }: { content: ClientClosingPageContent; mode: CopyMode }) {
  return (
    <section data-testid="closing-cta" className="flex flex-wrap gap-3 border-t border-[#d6bd7f]/25 pt-6">
      {content.ctas.map((cta) => (
        <ClosingCTA key={cta.label.en} item={cta} mode={mode} />
      ))}
    </section>
  );
}

function FrameworkLayerGrid({ layers, mode }: { layers: FrameworkLayer[]; mode: CopyMode }) {
  return (
    <section className="grid gap-3 md:grid-cols-5">
      {layers.map((layer, index) => (
        <article key={layer.name.en} data-testid="standard-framework-item" className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
          <p className="font-mono text-xs text-[#d6bd7f]">{String(index + 1).padStart(2, "0")}</p>
          <h3 className="mt-3 text-lg font-semibold text-white">
            <LocalizedTextBlock text={layer.name} mode={mode} enClassName="text-slate-500" />
          </h3>
          <p className="mt-3 text-sm leading-7 text-slate-300">
            <LocalizedTextBlock text={layer.description} mode={mode} enClassName="text-slate-500" />
          </p>
        </article>
      ))}
    </section>
  );
}

function RiskDimensionTable({ dimensions, mode }: { dimensions: RiskDimension[]; mode: CopyMode }) {
  return (
    <section className="rounded-lg border border-white/10 bg-white/[0.04] p-5">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#d6bd7f]">Five-Dimension Risk Judge</p>
      <div className="mt-5 grid gap-3">
        {dimensions.map((dimension) => (
          <article
            key={dimension.name.en}
            data-testid="risk-dimension-card"
            className="grid gap-3 rounded-lg border border-white/10 bg-slate-950/35 p-4 xl:grid-cols-[220px_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]"
          >
            <h3 className="font-semibold text-white">
              <LocalizedTextBlock text={dimension.name} mode={mode} enClassName="text-slate-500" />
            </h3>
            <Cell title={mode === "en" ? "Explanation" : "解释"}>
              <LocalizedTextBlock text={dimension.description} mode={mode} enClassName="text-slate-500" />
            </Cell>
            <Cell title={mode === "en" ? "Example Risk" : "示例风险"}>
              <LocalizedTextBlock text={dimension.exampleRisk} mode={mode} enClassName="text-slate-500" />
            </Cell>
            <Cell title={mode === "en" ? "Governance Action" : "治理动作"}>
              <LocalizedTextBlock text={dimension.governanceAction} mode={mode} enClassName="text-slate-500" />
            </Cell>
          </article>
        ))}
      </div>
    </section>
  );
}

function MaturityLevelTable({ levels, mode }: { levels: MaturityLevel[]; mode: CopyMode }) {
  return (
    <section className="rounded-lg border border-white/10 bg-white/[0.04] p-5">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#d6bd7f]">Standard Maturity Levels</p>
      <div className="mt-5 grid gap-3">
        {levels.map((level) => (
          <article
            key={level.level}
            data-testid="maturity-level-card"
            className="grid gap-3 rounded-lg border border-white/10 bg-slate-950/35 p-4 xl:grid-cols-[260px_repeat(4,minmax(0,1fr))]"
          >
            <div>
              <p className="font-mono text-xs text-[#d6bd7f]">{level.level}</p>
              <h3 className="mt-2 font-semibold text-white">
                <LocalizedTextBlock text={level.stage} mode={mode} enClassName="text-slate-500" />
              </h3>
            </div>
            <Cell title={mode === "en" ? "Maturity" : "成熟度"}>
              <LocalizedTextBlock text={level.maturity} mode={mode} enClassName="text-slate-500" />
            </Cell>
            <Cell title={mode === "en" ? "Client Value" : "客户价值"}>
              <LocalizedTextBlock text={level.clientValue} mode={mode} enClassName="text-slate-500" />
            </Cell>
            <Cell title={mode === "en" ? "Limitation" : "限制说明"}>
              <LocalizedTextBlock text={level.limitation} mode={mode} enClassName="text-slate-500" />
            </Cell>
          </article>
        ))}
      </div>
    </section>
  );
}

function InvitationCard({ content, mode }: { content: ClientClosingPageContent; mode: CopyMode }) {
  return (
    <section
      data-testid="pilot-invitation-card"
      className="mx-auto w-full max-w-5xl rounded-xl border border-[#d6bd7f]/25 bg-[linear-gradient(145deg,#fbf7ec,#efe2cc)] p-8 text-slate-950 shadow-2xl shadow-black/20"
    >
      <div className="border-b border-[#d8c59b] pb-6 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#7a5a1f]">Invitation Preview / Mock</p>
        <h2 className="mt-4 text-4xl font-semibold text-[#07111f]">
          <LocalizedTextBlock text={content.pageTitle} mode={mode} enClassName="text-slate-500" />
        </h2>
      </div>
      <div className="mt-6 grid gap-4">
        {content.sections?.map((section) => (
          <ClosingSection key={section.title.en} section={section} mode={mode} {...getSectionTestIds(content.id, section.title.en)} />
        ))}
      </div>
    </section>
  );
}

function WhitepaperAuthorityPlaceholders({ mode }: { mode: CopyMode }) {
  return (
    <section className="grid gap-4 md:grid-cols-2">
      <article data-testid="whitepaper-citation-placeholder" className="rounded-lg border border-dashed border-[#d6bd7f]/40 bg-white/[0.05] p-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#7a5a1f]">Quote Placeholder</p>
        <p className="mt-4 text-2xl font-semibold leading-snug text-white">
          {mode === "en"
            ? "A senior travel risk standard should make invisible exposure visible before incidents happen."
            : "银发旅行风险标准的价值，是在事故发生前让隐性风险可见。"}
        </p>
      </article>
      <article className="rounded-lg border border-dashed border-[#d6bd7f]/40 bg-white/[0.05] p-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#7a5a1f]">Data Validation Placeholder</p>
        <p className="mt-4 text-sm leading-7 text-slate-300">
          {mode === "en"
            ? "All index values, market references and governance maturity indicators are placeholders and must be validated before external publication."
            : "所有指数、市场引用和治理成熟度指标均为占位，正式对外发布前必须完成数据验证。"}
        </p>
      </article>
    </section>
  );
}

function getSectionTestIds(pageId: string, title: string) {
  if (pageId === "client-demo" && title === "Target Clients") {
    return { itemTestId: "client-segment-card" };
  }

  if (pageId === "pilot-invitation" && title === "Pilot Targets") {
    return { itemTestId: "pilot-target-item" };
  }

  if (pageId === "pilot-invitation" && title === "Pilot Scope") {
    return { itemTestId: "pilot-scope-item" };
  }

  if (pageId === "internal-approval-kit" && title === "Approval Summary") {
    return { cardTestId: "approval-summary-item" };
  }

  return {};
}

function Cell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="text-sm leading-7 text-slate-300">
      <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#d6bd7f]">{title}</p>
      {children}
    </div>
  );
}
