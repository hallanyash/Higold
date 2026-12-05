import ProductGrid from "@/components/product/ProductGrid";
import { home } from "@/config/home";
import { Action, Heading, Section } from "./Section";

export default function FeaturedProducts({ products, unavailable }) {
  const { title, button, unavailable: unavailableText } = home.featured;

  return (
    <Section className="bg-footer">
      <Heading>{title}</Heading>
      <div className="mt-9">
        {unavailable
          ? <p className="text-center text-stone-600">{unavailableText}</p>
          : <ProductGrid products={products} />}
      </div>
      {products.length > 0 && <div className="mt-8 text-center"><Action {...button} /></div>}
    </Section>
  );
}
