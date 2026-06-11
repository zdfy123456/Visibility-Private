export type CopyMode = "zh" | "en" | "bilingual";

export type PageId =
  | "client-demo"
  | "sales-deck-preview"
  | "client-close-kit"
  | "authority-standard"
  | "pilot-invitation"
  | "internal-approval-kit"
  | "whitepaper-preview";

export interface LocalizedText {
  zh: string;
  en: string;
}

export interface LocalizedList {
  zh: string[];
  en: string[];
}

export interface ClosingCTAItem {
  label: LocalizedText;
  href?: string;
  disabled?: boolean;
  comingSoon?: boolean;
  tone?: "primary" | "secondary" | "ghost";
  testId?: string;
}

export interface ClosingHeroContent {
  eyebrow: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  proofPoints?: LocalizedList;
}

export interface ClosingCardItem {
  title: LocalizedText;
  body: LocalizedText;
  badge?: LocalizedText;
  cta?: ClosingCTAItem;
}

export interface ClosingSectionContent {
  eyebrow?: LocalizedText;
  title: LocalizedText;
  body?: LocalizedText;
  items?: LocalizedList;
  cards?: ClosingCardItem[];
}

export interface DeckSlide {
  title: LocalizedText;
  subtitle: LocalizedText;
  bullets: LocalizedList;
  insight: LocalizedText;
  pageNumber: number;
}

export interface PricingPackage {
  name: LocalizedText;
  price: string;
  bestFor: LocalizedText;
  deliverables: LocalizedList;
  timeline: LocalizedText;
  acceptance: LocalizedList;
  exclusions: LocalizedList;
  nextStep: LocalizedText;
}

export interface DecisionMatrixRow {
  factor: LocalizedText;
  assessment: LocalizedText;
  implication: LocalizedText;
}

export interface FrameworkLayer {
  name: LocalizedText;
  description: LocalizedText;
}

export interface RiskDimension {
  name: LocalizedText;
  description: LocalizedText;
  exampleRisk: LocalizedText;
  governanceAction: LocalizedText;
}

export interface MaturityLevel {
  level: string;
  stage: LocalizedText;
  maturity: LocalizedText;
  clientValue: LocalizedText;
  limitation: LocalizedText;
}

export interface WhitepaperSection {
  title: LocalizedText;
  summary: LocalizedText;
}

export interface WhitepaperDataCard {
  metric: LocalizedText;
  value: string;
  note: LocalizedText;
}

export interface ClientClosingPageContent {
  id: PageId;
  moduleLabel: LocalizedText;
  pageTitle: LocalizedText;
  hero: ClosingHeroContent;
  ctas: ClosingCTAItem[];
  disclaimer: LocalizedText;
  sections?: ClosingSectionContent[];
  demoCards?: ClosingCardItem[];
  deckSlides?: DeckSlide[];
  pricingPackages?: PricingPackage[];
  frameworkLayers?: FrameworkLayer[];
  riskDimensions?: RiskDimension[];
  maturityLevels?: MaturityLevel[];
  roleArguments?: ClosingCardItem[];
  decisionRows?: DecisionMatrixRow[];
  whitepaperSections?: WhitepaperSection[];
  whitepaperDataCards?: WhitepaperDataCard[];
}

export function getText(text: LocalizedText, copyMode: CopyMode): string {
  if (copyMode === "zh") {
    return text.zh;
  }

  if (copyMode === "en") {
    return text.en;
  }

  return `${text.zh} / ${text.en}`;
}

export function getList(list: LocalizedList, copyMode: CopyMode): string[] {
  if (copyMode === "zh") {
    return list.zh;
  }

  if (copyMode === "en") {
    return list.en;
  }

  return list.zh.map((item, index) => `${item} / ${list.en[index] ?? ""}`);
}
