const groups = [
  ["Bedroom", "bedroom", [
    ["Bedside Tables", "bedside-tables"],
    ["Dressing Tables", "dressing-tables"],
  ]],
  ["Living Room", "living-room", [
    ["Sofas", "sofas"],
    ["Coffee Tables", "coffee-tables"],
    ["Side & Corner Tables", "side-corner-tables"],
    ["TV Units", "tv-units"],
  ]],
  ["Dining Room", "dining-room", [
    ["Dining Tables", "dining-tables"],
    ["Sideboards", "sideboards"],
  ]],
  ["Office", "office", [
    ["Office Chairs", "office-chairs"],
    ["Desks", "desks"],
    ["Bookcases", "bookcases"],
  ]],
  ["Entryway", "entryway", [
    ["Console Tables", "console-tables"],
    ["Entryway Cabinets", "entryway-cabinets"],
    ["Benches", "benches"],
  ]],
  ["Storage", "storage", [
    ["Chests of Drawers", "chests-of-drawers"],
    ["Tall Cabinets", "tall-cabinets"],
  ]],
  ["Outdoor Furniture", "outdoor", []],
];

export const productCategories = groups.map(([name, slug, children]) => ({
  name,
  slug,
  children: children.map(([name, slug]) => ({ name, slug })),
}));

const storefrontCategorySlugs = new Set([
  "dressing-tables",
  "sofas", "coffee-tables", "tv-units",
  "dining-tables", "sideboards",
  "office-chairs", "desks", "bookcases",
  "console-tables", "entryway-cabinets", "chests-of-drawers", "tall-cabinets",
]);

export const storefrontProductCategories = productCategories
  .map((category) => ({
    ...category,
    children: category.children.filter(({ slug }) => storefrontCategorySlugs.has(slug)),
  }))
  .filter(({ slug, children }) => storefrontCategorySlugs.has(slug) || children.length > 0);

export function findProductCategory(slug) {
  return productCategories.find((category) => category.slug === slug)
    ?? productCategories.flatMap((category) => category.children).find((child) => child.slug === slug);
}
