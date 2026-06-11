import ClientClosingPage from "@/components/client-closing/ClientClosingPage";
import { clientClosingPages } from "@/lib/client-closing/content";

export default function AuthorityStandardPage() {
  return <ClientClosingPage content={clientClosingPages["authority-standard"]} />;
}
