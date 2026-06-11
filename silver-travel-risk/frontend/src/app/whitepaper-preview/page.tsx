import ClientClosingPage from "@/components/client-closing/ClientClosingPage";
import { clientClosingPages } from "@/lib/client-closing/content";

export default function WhitepaperPreviewPage() {
  return <ClientClosingPage content={clientClosingPages["whitepaper-preview"]} />;
}
