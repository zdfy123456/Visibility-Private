export type DemoLanguage = "cn" | "en";

export type LocalizedText = {
  cn: string;
  en: string;
};

export type DemoPersona = {
  id: string;
  label: LocalizedText;
  description: LocalizedText;
  priority: LocalizedText;
};

export type DemoJourneyStage = {
  id: string;
  stageNumber: string;
  title: LocalizedText;
  objective: LocalizedText;
  routes: string[];
  recommendedDuration: LocalizedText;
  clientMindsetShift: LocalizedText;
  primaryCta: LocalizedText;
  riskBoundary: LocalizedText;
};

export type DemoRoute = {
  id: string;
  title: LocalizedText;
  href: string;
  layer: "core-product" | "client-closing" | "ai-authority" | "export-layer";
  audience: LocalizedText;
  demoGoal: LocalizedText;
  riskStatus: LocalizedText;
};

export type DemoScript = {
  personaId: string;
  openingLine: LocalizedText;
  valueFraming: LocalizedText;
  riskBoundary: LocalizedText;
  pilotClose: LocalizedText;
};

export type DemoConversionAction = {
  id: string;
  title: LocalizedText;
  href: string;
  clientStage: LocalizedText;
  clientPreparation: LocalizedText;
  delivery: LocalizedText;
  riskBoundary: LocalizedText;
};

export type DemoReadinessItem = {
  id: string;
  label: LocalizedText;
  status: LocalizedText;
  tone: "ready" | "sealed" | "not-connected" | "not-used";
};
