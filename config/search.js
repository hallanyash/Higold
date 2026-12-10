import { storefrontProductCategories } from "./product-categories.js";

export const popularCategories = storefrontProductCategories.filter(({ slug }) =>
  ["bedroom", "living-room", "dining-room", "office", "entryway", "storage"].includes(slug)
);

export const suggestedSearches = ["Coffee tables", "Office chairs", "Sofas"];

export const searchCategories = storefrontProductCategories.flatMap(({ name, slug, children }) =>
  [{ name, slug }, ...children]
);
