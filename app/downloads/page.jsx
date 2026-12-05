import Image from "next/image";
import Link from "next/link";

const catalogues = [
  {
    name: "Bedside & Dressing Tables",
    description: "Bedside storage and dressing tables.",
    image: "/placeholders/category-bedroom.webp",
  },
  {
    name: "Wood Furniture",
    description: "Coffee tables, dining tables, TV units, sideboards and desks.",
    image: "/placeholders/hero-2.webp",
  },
  {
    name: "Office Chairs",
    description: "Task, executive, visitor and training chairs.",
    image: "/placeholders/category-office.webp",
  },
  {
    name: "Sofas",
    description: "Sofas and modular seating for living spaces.",
    image: "/placeholders/hero-1.webp",
  },
];

export const metadata = {
  title: "Catalogue Downloads",
  description: "Explore our furniture catalogue collection.",
};

export default function DownloadsPage() {
  return (
    <section className="bg-footer">
      <div className="mx-auto max-w-7xl px-6 py-16 md:py-20">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-semibold text-brand-900 md:text-4xl">Catalogue Downloads</h1>
          <div aria-hidden="true" className="mt-4 h-1 w-12 rounded-full bg-brand-700" />
          <p className="mt-5 leading-relaxed text-stone-600">PDF copies of these four collections will be available here once published.</p>
        </div>

        <ul className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {catalogues.map(({ name, description, image }) => (
            <li key={name} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-brand-100 bg-white">
              <div className="relative aspect-[4/3] bg-brand-50">
                <Image src={image} alt="" fill unoptimized sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-lg font-semibold text-brand-900">{name}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-600">{description}</p>
                <p className="mt-5 border-t border-brand-100 pt-3 text-sm font-medium text-stone-600">PDF coming soon</p>
              </div>
            </li>
          ))}
        </ul>

        <Link href="/products" className="focus-ring mt-8 inline-flex rounded-md bg-brand-700 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-800">
          Browse online products
        </Link>
      </div>
    </section>
  );
}
