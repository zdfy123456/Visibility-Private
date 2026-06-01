"use client";

import AuthGate from "@/components/AuthGate";
import RiskWorkbench from "@/components/RiskWorkbench";

export default function HomePage() {
  return (
    <AuthGate>
      <RiskWorkbench />
    </AuthGate>
  );
}
