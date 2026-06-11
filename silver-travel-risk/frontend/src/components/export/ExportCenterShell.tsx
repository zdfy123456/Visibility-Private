"use client";

import { useState } from "react";
import { toast } from "sonner";
import { authorityContentExports } from "@/lib/export/authorityExportAssets";
import { clientDocumentExports } from "@/lib/export/exportAssets";
import type { ExportAsset, ExportLanguage } from "@/lib/export/exportTypes";
import { ClientAssetGenerator } from "./ClientAssetGenerator";
import { ExportAssetCard } from "./ExportAssetCard";
import { ExportDisclaimerBand } from "./ExportDisclaimerBand";
import { ExportHero } from "./ExportHero";
import { ExportReadinessMatrix } from "./ExportReadinessMatrix";
import { ExportRoadmap } from "./ExportRoadmap";

export function ExportCenterShell() {
  const [language, setLanguage] = useExportLanguage();

  const labels = {
    cn: {
      clientEyebrow: "01 / Client Document Exports",
      clientTitle: "客户文件导出资产",
      clientLead:
        "面向客户演示、试点邀请、内部立项、成交推进和白皮书预览的销售资产目录。当前导出按钮只触发 mock pipeline toast。",
      authorityEyebrow: "02 / Authority Content Exports",
      authorityTitle: "权威传播内容导出",
      authorityLead:
        "面向 LinkedIn、微信、政府沟通、保险合作、投资人更新和内部 Prompt 工作流的内容资产。Copy 类按钮会写入剪贴板，但仍需外发前合规复核。",
      mockToast:
        "当前为导出流程占位。PDF / PPT 渲染引擎将在下一阶段接入。",
      copyToast: "草稿已复制。外发前需合规复核。",
      copyFallbackError: "复制失败，请手动选择文本后复制。",
    },
    en: {
      clientEyebrow: "01 / Client Document Exports",
      clientTitle: "Client Document Export Assets",
      clientLead:
        "Sales asset catalog for client demos, pilot invitation, internal approval, close support, and whitepaper preview. Export buttons only trigger mock pipeline toast in this phase.",
      authorityEyebrow: "02 / Authority Content Exports",
      authorityTitle: "Authority Content Exports",
      authorityLead:
        "Content assets for LinkedIn, WeChat, government communication, insurance partnership, investor updates, and internal prompt workflows. Copy actions write to clipboard but still require compliance review before publication.",
      mockToast:
        "Export pipeline placeholder. PDF/PPT renderer will be connected in the next phase.",
      copyToast: "Draft copied. Compliance review is required before external use.",
      copyFallbackError: "Copy failed. Please select and copy the text manually.",
    },
  } as const;

  const l = labels[language];

  const handleMockExport = (asset: ExportAsset) => {
    toast.info(l.mockToast, {
      description: asset.asset[language],
    });
  };

  const handleCopyDraft = async (asset: ExportAsset) => {
    const draft = buildCopyDraft(asset, language);

    try {
      await navigator.clipboard.writeText(draft);
      toast.success(l.copyToast, {
        description: asset.asset[language],
      });
    } catch {
      toast.error(l.copyFallbackError, {
        description: asset.asset[language],
      });
    }
  };

  return (
    <div
      data-testid="export-center-shell"
      className="relative -mx-3 -my-4 min-h-[calc(100dvh-120px)] overflow-hidden bg-[#070b12] px-3 py-4 text-slate-100 sm:-mx-6 sm:-my-8 sm:px-6 sm:py-6"
    >
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.055)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.045)_1px,transparent_1px)] bg-[size:32px_32px]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.16),transparent_34%),radial-gradient(circle_at_top_right,rgba(214,189,127,0.18),transparent_30%)]" />

      <div className="relative mx-auto grid w-full max-w-[1760px] gap-6">
        <ExportHero language={language} onLanguageChange={setLanguage} />

        <AssetSection
          eyebrow={l.clientEyebrow}
          title={l.clientTitle}
          lead={l.clientLead}
          testId="export-client-documents"
        >
          {clientDocumentExports.map((asset) => (
            <ExportAssetCard
              key={asset.id}
              asset={asset}
              language={language}
              onMockExport={handleMockExport}
              onCopyDraft={handleCopyDraft}
            />
          ))}
        </AssetSection>

        <AssetSection
          eyebrow={l.authorityEyebrow}
          title={l.authorityTitle}
          lead={l.authorityLead}
          testId="export-authority-content"
        >
          {authorityContentExports.map((asset) => (
            <ExportAssetCard
              key={asset.id}
              asset={asset}
              language={language}
              onMockExport={handleMockExport}
              onCopyDraft={handleCopyDraft}
            />
          ))}
        </AssetSection>

        <ClientAssetGenerator language={language} />
        <ExportReadinessMatrix language={language} />
        <ExportRoadmap language={language} />
        <ExportDisclaimerBand language={language} />
      </div>
    </div>
  );
}

function useExportLanguage(): [ExportLanguage, (language: ExportLanguage) => void] {
  const [language, setLanguage] = useState<ExportLanguage>("cn");

  return [language, setLanguage];
}

function AssetSection({
  eyebrow,
  title,
  lead,
  children,
  testId,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  children: React.ReactNode;
  testId: string;
}) {
  return (
    <section
      data-testid={testId}
      className="rounded-xl border border-white/10 bg-slate-950/35 p-6 shadow-2xl shadow-black/20 lg:p-8"
    >
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-200/80">
            {eyebrow}
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">{title}</h2>
          <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-300">{lead}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{children}</div>
    </section>
  );
}

function buildCopyDraft(asset: ExportAsset, language: ExportLanguage) {
  const lines =
    language === "cn"
      ? [
          `# ${asset.asset.cn}`,
          "",
          `来源页面：${asset.source}`,
          `目标受众：${asset.audience.cn}`,
          asset.channel ? `渠道：${asset.channel.cn}` : null,
          asset.recommendedLength ? `建议长度：${asset.recommendedLength.cn}` : null,
          "",
          asset.scenario?.cn ?? "这是一个用于销售跟进和客户教育的结构化草稿。",
          "",
          `合规边界：${asset.compliance.cn}`,
          `复核标签：${asset.riskTag.cn}`,
        ]
      : [
          `# ${asset.asset.en}`,
          "",
          `Source page: ${asset.source}`,
          `Audience: ${asset.audience.en}`,
          asset.channel ? `Channel: ${asset.channel.en}` : null,
          asset.recommendedLength ? `Recommended length: ${asset.recommendedLength.en}` : null,
          "",
          asset.scenario?.en ?? "This is a structured draft for sales follow-up and client education.",
          "",
          `Compliance boundary: ${asset.compliance.en}`,
          `Review tag: ${asset.riskTag.en}`,
        ];

  return lines.filter((line): line is string => line !== null).join("\n");
}
