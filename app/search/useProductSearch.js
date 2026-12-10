"use client";

import { useEffect, useState } from "react";
import { searchCategories } from "@/config/search";

function normalise(text) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function score(fields, term) {
  const primary = normalise(fields[0]);
  if (primary === term) return 3;
  if (primary.startsWith(term)) return 2;
  const haystack = normalise(fields.filter(Boolean).join(" "));
  return term.split(" ").every((word) =>
    haystack.includes(word) || (word.endsWith("s") && word.length > 3 && haystack.includes(word.slice(0, -1)))
  ) ? 1 : 0;
}

function matches(items, fields, term, limit) {
  if (!term) return [];
  return items.map((item) => ({ item, rank: score(fields(item), term) }))
    .filter(({ rank }) => rank)
    .sort((a, b) => b.rank - a.rank)
    .slice(0, limit)
    .map(({ item }) => item);
}

export function useProductSearch(value, products, enabled) {
  const term = normalise(value);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!enabled || term.length < 2) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      const items = await products;
      if (controller.signal.aborted) return;
      setResult({
        term,
        source: products,
        products: matches(items, (product) => [product.name, product.category, product.material, product.sku, ...product.tags], term, 5),
        categories: matches(searchCategories, (category) => [category.name, category.slug], term, 4),
      });
    }, 250);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [enabled, products, term]);

  const current = result?.term === term && result.source === products ? result : null;
  return {
    products: current?.products ?? [],
    categories: current?.categories ?? [],
    loading: enabled && term.length >= 2 && !current,
  };
}
