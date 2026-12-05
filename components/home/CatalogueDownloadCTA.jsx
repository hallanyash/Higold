import { home } from "@/config/home";
import { CallToAction } from "./Section";

export default function CatalogueDownloadCTA() {
  return <CallToAction content={home.catalogue} className="bg-white" />;
}
