import { productGridClass } from "./ProductGrid";

export default function ProductGridSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading products</span>
      <div aria-hidden="true" className={productGridClass}>
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="flex h-full flex-col overflow-hidden rounded-2xl border border-card-border bg-white">
            <div className="aspect-[4/3] bg-card-skeleton motion-safe:animate-pulse" />
            <div className="flex flex-1 flex-col p-3 sm:p-4 md:p-5">
              <div className="h-4 w-2/5 rounded bg-card-skeleton motion-safe:animate-pulse" />
              <div className="mt-1 min-h-[2.75rem] space-y-1.5 pt-1 md:min-h-[2.9375rem]">
                <div className="h-3 w-4/5 rounded bg-card-skeleton motion-safe:animate-pulse" />
                <div className="h-3 w-3/5 rounded bg-card-skeleton motion-safe:animate-pulse" />
              </div>
              <div className="mt-auto pt-3">
                <div className="h-11 w-full rounded-xl bg-card-skeleton motion-safe:animate-pulse" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
