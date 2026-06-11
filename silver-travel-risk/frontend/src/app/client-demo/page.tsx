import ClientClosingPage from "@/components/client-closing/ClientClosingPage";
import { clientClosingPages } from "@/lib/client-closing/content";

export default function ClientDemoPage() {
  return <ClientClosingPage content={clientClosingPages["client-demo"]} />;
}
