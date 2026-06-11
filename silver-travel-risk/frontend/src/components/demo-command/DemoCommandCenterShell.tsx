"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { demoConversionActions, demoReadinessItems } from "@/lib/demo-command/demoConversionActions";
import type { DemoLanguage } from "@/lib/demo-command/demoCommandTypes";
import { demoJourneyStages, personaJourneyEmphasis } from "@/lib/demo-command/demoJourney";
import { demoPersonas } from "@/lib/demo-command/demoPersonas";
import { demoRoutes } from "@/lib/demo-command/demoRoutes";
import { demoScriptLabels, demoScripts } from "@/lib/demo-command/demoScripts";
import { ClientPersonaSelector } from "./ClientPersonaSelector";
import { DemoCommandHero } from "./DemoCommandHero";
import { DemoConversionPanel } from "./DemoConversionPanel";
import { DemoDisclaimerBand } from "./DemoDisclaimerBand";
import { DemoJourneyTimeline } from "./DemoJourneyTimeline";
import { DemoReadinessPanel } from "./DemoReadinessPanel";
import { DemoRouteCards } from "./DemoRouteCards";
import { DemoScriptPanel } from "./DemoScriptPanel";

export function DemoCommandCenterShell() {
  const [language, setLanguage] = useState<DemoLanguage>("cn");
  const [personaId, setPersonaId] = useState("travel-platform");

  const script = useMemo(
    () => demoScripts.find((item) => item.personaId === personaId) ?? demoScripts[0],
    [personaId]
  );
  const emphasizedStageIds = personaJourneyEmphasis[personaId] ?? personaJourneyEmphasis["travel-platform"];

  const handleCopyScript = async () => {
    const text = [
      demoScriptLabels[language].openingLine,
      script.openingLine[language],
      "",
      demoScriptLabels[language].valueFraming,
      script.valueFraming[language],
      "",
      demoScriptLabels[language].riskBoundary,
      script.riskBoundary[language],
      "",
      demoScriptLabels[language].pilotClose,
      script.pilotClose[language],
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      toast.success(demoScriptLabels[language].copiedToast);
    } catch {
      toast.error(language === "cn" ? "复制失败，请手动复制话术。" : "Copy failed. Please copy the script manually.");
    }
  };

  return (
    <div
      data-testid="demo-command-center-shell"
      className="relative -mx-3 -my-4 min-h-[calc(100dvh-120px)] overflow-hidden bg-[#070b12] px-3 py-4 text-slate-100 sm:-mx-6 sm:-my-8 sm:px-6 sm:py-6"
    >
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.055)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.045)_1px,transparent_1px)] bg-[size:32px_32px]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.16),transparent_34%),radial-gradient(circle_at_top_right,rgba(214,189,127,0.18),transparent_30%)]" />

      <div className="relative mx-auto grid w-full max-w-[1480px] gap-6">
        <DemoCommandHero language={language} onLanguageChange={setLanguage} />
        <ClientPersonaSelector
          personas={demoPersonas}
          selectedPersonaId={personaId}
          language={language}
          onPersonaChange={setPersonaId}
        />
        <DemoJourneyTimeline
          stages={demoJourneyStages}
          emphasizedStageIds={emphasizedStageIds}
          language={language}
        />
        <DemoRouteCards routes={demoRoutes} language={language} />
        <DemoScriptPanel script={script} language={language} onCopyScript={handleCopyScript} />
        <DemoConversionPanel actions={demoConversionActions} language={language} />
        <DemoReadinessPanel items={demoReadinessItems} language={language} />
        <DemoDisclaimerBand language={language} />
      </div>
    </div>
  );
}
