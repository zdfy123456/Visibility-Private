import ClientClosingPage from "@/components/client-closing/ClientClosingPage";
import { clientClosingPages } from "@/lib/client-closing/content";

export default function InternalApprovalKitPage() {
  return <ClientClosingPage content={clientClosingPages["internal-approval-kit"]} />;
}
