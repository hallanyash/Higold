import Header from "@/components/Header";
import { storefrontProductCategories } from "@/config/product-categories";
// import { getCategoryTree } from "@/lib/categories";

export default function SiteHeader() {
  // Re-enable the import and make this component async once categories are ready.
  /*
  let categories = [];

  try {
    categories = await getCategoryTree();
  } catch {
    categories = [];
  }
  */

  return <Header categories={storefrontProductCategories} />;
}
