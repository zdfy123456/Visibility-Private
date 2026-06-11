import ClientClosingPage from "@/components/client-closing/ClientClosingPage";
import { clientClosingPages } from "@/lib/client-closing/content";

export default function PilotInvitationPage() {
  return <ClientClosingPage content={clientClosingPages["pilot-invitation"]} />;
}
