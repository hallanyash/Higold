import { unstable_cache } from "next/cache";
import connectDB from "@/lib/db";
import Category from "@/models/Category";

const CATEGORY_FIELDS = "name slug parent order";

function orderValue(category) {
  const value = Number(category?.order);
  return Number.isFinite(value) ? value : 0;
}

function compareCategories(a, b) {
  const orderDifference = orderValue(a) - orderValue(b);
  if (orderDifference !== 0) return orderDifference;
  return String(a.name || "").localeCompare(String(b.name || ""));
}

function parentId(category) {
  const value = category?.parent?._id ?? category?.parent;
  return value ? String(value) : null;
}

export function buildCategoryTree(categories = []) {
  const rows = [...categories].sort(compareCategories);
  const ids = new Set(rows.map((category) => String(category._id)));
  const roots = [];
  const childrenByParent = new Map();

  for (const category of rows) {
    const id = String(category._id);
    const parent = parentId(category);

    if (parent && ids.has(parent)) {
      const children = childrenByParent.get(parent) || [];
      children.push(category);
      childrenByParent.set(parent, children);
    } else {
      roots.push(category);
    }

    if (!childrenByParent.has(id)) {
      childrenByParent.set(id, []);
    }
  }

  return roots.sort(compareCategories).map((root) => ({
    name: root.name,
    slug: root.slug,
    children: (childrenByParent.get(String(root._id)) || [])
      .sort(compareCategories)
      .map((child) => ({
        name: child.name,
        slug: child.slug,
      })),
  }));
}

export const getCategoryTree = unstable_cache(
  async () => {
    await connectDB();

    const categories = await Category.find({})
      .select(CATEGORY_FIELDS)
      .sort({ order: 1, name: 1 })
      .lean();

    return buildCategoryTree(categories);
  },
  ["navigation-category-tree"],
  {
    revalidate: 600,
    tags: ["categories"],
  }
);
