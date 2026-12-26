// Las tiendas eligen la categoría de esta lista (no escriben la suya). Mientras hay
// pocas en uso se muestran por separado; cuando son demasiadas, se juntan por grupo.
const GROUPS = {
  Ropa: ["Ropa"],
  "Comida y bebidas": ["Comida", "Bebidas", "Postres"],
  "Flores y regalos": ["Flores", "Detalles", "Decoración"],
  "Accesorios y belleza": ["Accesorios", "Belleza"],
  "Estudio y tecnología": ["Papelería", "Tecnología"],
  Otros: ["Otros"],
} as const;

export type CategoryGroup = keyof typeof GROUPS;
export type Category = (typeof GROUPS)[CategoryGroup][number];

/** Con más categorías en uso que estas, la home y el catálogo las agrupan. */
const MAX_SEPARATE = 6;

export const CATEGORY_GROUPS = Object.entries(GROUPS) as [CategoryGroup, readonly Category[]][];
const CATEGORIES = CATEGORY_GROUPS.flatMap(([, categories]) => categories);

const normalize = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

// El calzado no tiene sección propia: va en Ropa. Cubre los productos y links que ya la usaban.
const ALIASES: Record<string, Category> = { calzado: "Ropa", "ropa y calzado": "Ropa" };

const findCategory = (text: string): Category | undefined =>
  ALIASES[normalize(text)] ?? CATEGORIES.find((c) => normalize(c) === normalize(text));

/** La categoría de la lista que corresponde a un texto; lo que no esté en ella es "Otros". */
export function parseCategory(text: string): Category {
  return findCategory(text) ?? "Otros";
}

/** ¿Un producto de `category` entra en el filtro? `filter` puede ser una categoría o un grupo. */
export function inCategory(category: Category, filter: string): boolean {
  if (normalize(category) === normalize(filter)) return true;
  return CATEGORY_GROUPS.some(
    ([group, categories]) => normalize(group) === normalize(filter) && categories.includes(category),
  );
}

/**
 * Cuál de las categorías mostradas corresponde a la de la URL. Un link a "Comida"
 * sigue sirviendo cuando ya se muestra "Comida y bebidas".
 */
export function activeCategory(filter: string, shown: string[]): string {
  const exact = shown.find((label) => normalize(label) === normalize(filter));
  if (exact) return exact;
  const category = findCategory(filter);
  return (category && shown.find((label) => inCategory(category, label))) ?? filter;
}

export type CategoryOption = { label: Category | CategoryGroup; /** La que presta su ícono. */ icon: Category };

/**
 * Las categorías que se muestran: solo las que tienen productos. Se agrupan
 * únicamente si pasan de MAX_SEPARATE, y aun así una que esté sola en su grupo
 * conserva su nombre ("Comida", no "Comida y bebidas").
 */
export function categoryOptions(products: { category: Category }[]): CategoryOption[] {
  const inUse = new Set(products.map((p) => p.category));
  const groupThem = inUse.size > MAX_SEPARATE;

  return CATEGORY_GROUPS.flatMap<CategoryOption>(([group, categories]) => {
    const used = categories.filter((c) => inUse.has(c));
    if (groupThem && used.length > 1) return [{ label: group, icon: used[0] }];
    return used.map((c) => ({ label: c, icon: c }));
  });
}
