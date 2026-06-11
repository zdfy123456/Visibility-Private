import ClientClosingPage from "@/components/client-closing/ClientClosingPage";
import { clientClosingPages } from "@/lib/client-closing/content";

export default function ClientCloseKitPage() {
  return <ClientClosingPage content={clientClosingPages["client-close-kit"]} />;
}
