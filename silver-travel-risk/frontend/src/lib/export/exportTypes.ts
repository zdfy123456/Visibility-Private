export type ExportLanguage = "cn" | "en";

export type LocalizedText = {
  cn: string;
  en: string;
};

export type ExportActionType = "export" | "copy" | "comingSoon";

export type ExportAsset = {
  id: string;
  asset: LocalizedText;
  source: string;
  scenario?: LocalizedText;
  audience: LocalizedText;
  status?: LocalizedText;
  compliance: LocalizedText;
  riskTag: LocalizedText;
  actionLabel: LocalizedText;
  actionType: ExportActionType;
  format?: string;
  channel?: LocalizedText;
  recommendedLength?: LocalizedText;
  maturity?: LocalizedText;
};

export type ExportReadinessRow = {
  id: string;
  asset: LocalizedText;
  sourcePage: string;
  audience: LocalizedText;
  format: string;
  dataStatus: LocalizedText;
  complianceStatus: LocalizedText;
  exportStatus: LocalizedText;
  nextStep: LocalizedText;
};

export type ExportRoadmapStage = {
  id: string;
  phase: LocalizedText;
  title: LocalizedText;
  status: LocalizedText;
  description: LocalizedText;
  items: LocalizedText[];
};

export type ClientAssetOption = {
  id: string;
  label: LocalizedText;
};

export type ClientTypeOption = {
  id: string;
  label: LocalizedText;
  previewLabel: LocalizedText;
};

export type UseCaseOption = {
  id: string;
  label: LocalizedText;
  previewSummary: LocalizedText;
};

export type DataSourceOption = {
  id: string;
  label: LocalizedText;
  disabled?: boolean;
};

export type ClientAssetFormState = {
  clientName: string;
  clientType: string;
  useCase: string;
  selectedAssets: string[];
  language: "cn" | "en" | "bilingual";
  dataSource: string;
};
