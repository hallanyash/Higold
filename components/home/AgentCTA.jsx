import { home } from "@/config/home";
import { CallToAction } from "./Section";

export default function AgentCTA() {
  return <CallToAction content={home.agent} className="bg-brand-700" inverse />;
}
