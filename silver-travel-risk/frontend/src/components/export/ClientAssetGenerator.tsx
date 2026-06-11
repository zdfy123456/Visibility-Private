"use client";

import { useMemo, useState } from "react";
import {
  clientAssetOptions,
  clientTypeOptions,
  dataSourceOptions,
  packageLanguageOptions,
  useCaseOptions,
} from "@/lib/export/clientAssetGeneratorContent";
import type { ClientAssetFormState, ExportLanguage } from "@/lib/export/exportTypes";
import { ExportStatusBadge } from "./ExportStatusBadge";

type ClientAssetGeneratorProps = {
  language: ExportLanguage;
};

const defaultForm: ClientAssetFormState = {
  clientName: "",
  clientType: "travel-platform",
  useCase: "pilot-proposal",
  selectedAssets: ["demo-summary", "pilot-invitation", "approval-memo"],
  language: "bilingual",
  dataSource: "demo-only",
};

export function ClientAssetGenerator({ language }: ClientAssetGeneratorProps) {
  const [form, setForm] = useState<ClientAssetFormState>(defaultForm);
  const [generated, setGenerated] = useState(false);

  const labels = {
    cn: {
      eyebrow: "03 / Client-Specific Asset Generator",
      title: "客户专属销售资产生成器",
      lead: "输入客户名称、类型和目标场景后，即时预览销售资产包结构。当前仅在浏览器内预览，不保存客户敏感信息，不生成真实文件。",
      clientName: "客户名称",
      clientNamePlaceholder: "例如：某银发旅行平台",
      clientType: "客户类型",
      useCase: "目标场景",
      assets: "选择资产",
      packageLanguage: "资产语言",
      dataSource: "数据来源",
      generate: "生成客户资产",
      generated: "预览已更新",
      exportPackage: "Export Package / Coming Soon",
      previewEyebrow: "Client Package Preview",
      executiveSummary: "管理摘要",
      recommendedScope: "建议试点范围",
      selectedAssets: "已选资产",
      commercialNextStep: "商务下一步",
      riskDisclaimer: "风险声明",
      fallbackClient: "目标客户",
      pilotScopeItems: [
        "3-5 条脱敏行程样本",
        "规则引擎风险分层与整改建议",
        "一次销售 / 风控 / 运营联合复盘会议",
        "客户内部汇报用 demo 资产包",
      ],
      nextStep: "建议安排 45 分钟试点范围确认会，明确数据边界、验收口径、责任限制和后续商务路径。",
      disclaimer:
        "当前预览仅为销售资产草稿，不构成正式合同、法律意见、保险核保结论、投资建议或政府标准。",
    },
    en: {
      eyebrow: "03 / Client-Specific Asset Generator",
      title: "Client-Specific Sales Asset Generator",
      lead: "Enter client name, type, and target use case to preview a sales asset package. This is browser-only preview, does not save sensitive client data, and does not generate real files.",
      clientName: "Client Name",
      clientNamePlaceholder: "Example: Senior Travel Platform",
      clientType: "Client Type",
      useCase: "Target Use Case",
      assets: "Selected Assets",
      packageLanguage: "Package Language",
      dataSource: "Data Source",
      generate: "Generate Client Asset",
      generated: "Preview Updated",
      exportPackage: "Export Package / Coming Soon",
      previewEyebrow: "Client Package Preview",
      executiveSummary: "Executive Summary",
      recommendedScope: "Recommended Scope",
      selectedAssets: "Selected Assets",
      commercialNextStep: "Commercial Next Step",
      riskDisclaimer: "Risk Disclaimer",
      fallbackClient: "Target Client",
      pilotScopeItems: [
        "3-5 anonymized itinerary samples",
        "Rule-engine risk segmentation and remediation advice",
        "One joint sales / risk / operations review session",
        "Demo asset package for client internal briefing",
      ],
      nextStep:
        "Schedule a 45-minute pilot scoping session to align data boundary, acceptance criteria, liability limits, and commercial path.",
      disclaimer:
        "This preview is a sales asset draft only. It is not a contract, legal advice, insurance underwriting conclusion, investment advice, or government standard.",
    },
  } as const;

  const l = labels[language];
  const selectedClientType =
    clientTypeOptions.find((option) => option.id === form.clientType) ?? clientTypeOptions[0];
  const selectedUseCase =
    useCaseOptions.find((option) => option.id === form.useCase) ?? useCaseOptions[0];
  const clientName = form.clientName.trim() || l.fallbackClient;
  const previewTitle =
    language === "cn"
      ? `${clientName} / ${selectedUseCase.label[language]}资产包`
      : `${clientName} / ${selectedUseCase.label[language]} Package`;

  const selectedAssetLabels = useMemo(
    () =>
      clientAssetOptions
        .filter((asset) => form.selectedAssets.includes(asset.id))
        .map((asset) => asset.label[language]),
    [form.selectedAssets, language]
  );

  const updateForm = <K extends keyof ClientAssetFormState>(
    key: K,
    value: ClientAssetFormState[K]
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
    setGenerated(false);
  };

  const toggleAsset = (assetId: string) => {
    setForm((current) => ({
      ...current,
      selectedAssets: current.selectedAssets.includes(assetId)
        ? current.selectedAssets.filter((item) => item !== assetId)
        : [...current.selectedAssets, assetId],
    }));
    setGenerated(false);
  };

  return (
    <div
      data-testid="client-asset-generator"
      className="rounded-xl border border-white/10 bg-white/[0.045] p-6 shadow-2xl shadow-black/20 lg:p-8"
    >
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-200/80">
          {l.eyebrow}
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">{l.title}</h2>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-300">{l.lead}</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(520px,1.05fr)]">
        <div className="rounded-xl border border-white/10 bg-slate-950/45 p-5 shadow-inner shadow-black/30">
          <div className="grid gap-5">
            <Field label={l.clientName}>
              <input
                data-testid="client-name-input"
                value={form.clientName}
                onChange={(event) => updateForm("clientName", event.target.value)}
                placeholder={l.clientNamePlaceholder}
                  className="w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-amber-200/50"
              />
            </Field>

            <Field label={l.clientType}>
              <div className="grid gap-2 sm:grid-cols-2">
                {clientTypeOptions.map((option) => (
                  <SegmentButton
                    key={option.id}
                    active={form.clientType === option.id}
                    onClick={() => updateForm("clientType", option.id)}
                    testId={`client-type-${option.id}`}
                  >
                    {option.label[language]}
                  </SegmentButton>
                ))}
              </div>
            </Field>

            <Field label={l.useCase}>
              <div className="grid gap-2 sm:grid-cols-2">
                {useCaseOptions.map((option) => (
                  <SegmentButton
                    key={option.id}
                    active={form.useCase === option.id}
                    onClick={() => updateForm("useCase", option.id)}
                    testId={`use-case-${option.id}`}
                  >
                    {option.label[language]}
                  </SegmentButton>
                ))}
              </div>
            </Field>

            <Field label={l.assets}>
              <div className="grid gap-2 sm:grid-cols-2">
                {clientAssetOptions.map((option) => {
                  const active = form.selectedAssets.includes(option.id);

                  return (
                    <button
                      key={option.id}
                      type="button"
                      data-testid={`client-asset-option-${option.id}`}
                      onClick={() => toggleAsset(option.id)}
                      className={[
                        "rounded-lg border px-4 py-3 text-left text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300",
                        active
                          ? "border-amber-200/50 bg-amber-200/10 text-amber-50"
                          : "border-white/10 bg-white/[0.04] text-slate-400 hover:text-white",
                      ].join(" ")}
                    >
                      {option.label[language]}
                    </button>
                  );
                })}
              </div>
            </Field>

            <div className="grid gap-5 md:grid-cols-2">
              <Field label={l.packageLanguage}>
                <select
                  data-testid="package-language-select"
                  value={form.language}
                  onChange={(event) =>
                    updateForm("language", event.target.value as ClientAssetFormState["language"])
                  }
                  className="w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-amber-200/50"
                >
                  {packageLanguageOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label[language]}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label={l.dataSource}>
                <select
                  data-testid="data-source-select"
                  value={form.dataSource}
                  onChange={(event) => updateForm("dataSource", event.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-amber-200/50"
                >
                  {dataSourceOptions.map((option) => (
                    <option key={option.id} value={option.id} disabled={option.disabled}>
                      {option.label[language]}
                      {option.disabled ? " / disabled" : ""}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-white/10 pt-5">
              <button
                type="button"
                data-testid="generate-client-asset"
                onClick={() => setGenerated(true)}
                className="rounded-full bg-[#d6bd7f] px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:translate-y-px"
              >
                {generated ? l.generated : l.generate}
              </button>

              <button
                type="button"
                data-testid="export-package-button"
                disabled
                className="cursor-not-allowed rounded-full border border-white/10 px-5 py-3 text-sm font-semibold text-slate-500"
              >
                {l.exportPackage}
              </button>
            </div>
          </div>
        </div>

        <div
          data-testid="client-asset-preview"
          className="rounded-xl border border-amber-200/20 bg-[linear-gradient(145deg,#fbf7ec,#efe2cc)] p-6 text-slate-950 shadow-xl shadow-black/20"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-950/10 pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                {l.previewEyebrow}
              </p>
              <h3
                data-testid="client-preview-title"
                className="mt-3 text-3xl font-semibold tracking-tight"
              >
                {previewTitle}
              </h3>
            </div>
            <ExportStatusBadge tone="gold">
              {form.language === "bilingual"
                ? "Bilingual"
                : form.language === "cn"
                  ? "中文"
                  : "English"}
            </ExportStatusBadge>
          </div>

          <div className="mt-6 space-y-6">
            <PreviewBlock title={l.executiveSummary}>
              <p>
                {language === "cn"
                  ? `本资产包说明 Silver Travel Risk 如何支持 ${clientName} 作为${selectedClientType.previewLabel[language]}，在${selectedUseCase.label[language]}场景下提升银发旅行风险可视化、风险分层与试点决策能力。`
                  : `This package outlines how Silver Travel Risk can support ${clientName} as a ${selectedClientType.previewLabel[language]} in the ${selectedUseCase.label[language]} use case, improving senior travel risk visibility, segmentation, and pilot decision-making.`}
              </p>
              <p className="mt-3">{selectedUseCase.previewSummary[language]}</p>
            </PreviewBlock>

            <PreviewBlock title={l.recommendedScope}>
              <ul className="space-y-2">
                {l.pilotScopeItems.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-slate-950" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </PreviewBlock>

            <PreviewBlock title={l.selectedAssets}>
              <div className="flex flex-wrap gap-2">
                {selectedAssetLabels.length > 0 ? (
                  selectedAssetLabels.map((asset) => (
                    <span
                      key={asset}
                      className="rounded-full border border-slate-950/10 bg-white/70 px-3 py-1.5 text-xs font-semibold"
                    >
                      {asset}
                    </span>
                  ))
                ) : (
                  <span className="text-slate-500">
                    {language === "cn" ? "尚未选择资产" : "No asset selected"}
                  </span>
                )}
              </div>
            </PreviewBlock>

            <PreviewBlock title={l.commercialNextStep}>
              <p>{l.nextStep}</p>
            </PreviewBlock>

            <PreviewBlock title={l.riskDisclaimer}>
              <p className="font-medium text-slate-700">{l.disclaimer}</p>
            </PreviewBlock>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-3 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
        {label}
      </span>
      {children}
    </label>
  );
}

function SegmentButton({
  active,
  children,
  onClick,
  testId,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
  testId: string;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      onClick={onClick}
      className={[
        "rounded-lg border px-4 py-3 text-left text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300",
        active
          ? "border-amber-200/50 bg-amber-200/10 text-amber-50"
          : "border-white/10 bg-white/[0.04] text-slate-400 hover:border-white/20 hover:text-white",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function PreviewBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">{title}</h4>
      <div data-testid={`preview-block-${title}`} className="mt-3 text-sm leading-7 text-slate-800">
        {children}
      </div>
    </section>
  );
}
