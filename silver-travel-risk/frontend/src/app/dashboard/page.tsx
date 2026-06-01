"use client";

import AuthGate from "@/components/AuthGate";
import RiskWorkbench from "@/components/RiskWorkbench";

export default function DashboardPage() {
  return (
    <AuthGate>
      <RiskWorkbench />
    </AuthGate>
  );
}
