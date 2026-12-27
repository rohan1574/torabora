import type { Category } from "@/data/products";

export function getMainCategories(categories: Category[]): Category[] {
  return categories.filter((c) => !c.parentSlug);
}

export function getSubcategories(categories: Category[], parentSlug: string): Category[] {
  return categories.filter((c) => c.parentSlug === parentSlug);
}

/**
 * Returns the category slug itself plus all its direct child subcategory slugs.
 */
export function getCategoryTreeSlugs(categories: Category[], slug: string): Set<string> {
  const set = new Set<string>([slug]);
  for (const c of categories) {
    if (c.parentSlug === slug) set.add(c.slug);
  }
  return set;
}
