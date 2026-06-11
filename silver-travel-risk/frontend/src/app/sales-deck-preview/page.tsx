import ClientClosingPage from "@/components/client-closing/ClientClosingPage";
import { clientClosingPages } from "@/lib/client-closing/content";

export default function SalesDeckPreviewPage() {
  return <ClientClosingPage content={clientClosingPages["sales-deck-preview"]} />;
}
