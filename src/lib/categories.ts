// Pocas categorías amplias, a propósito: una por cada tipo de producto llenaría la
// home de tarjetas. Las tiendas eligen de esta lista, no escriben la suya. Antes de
// agregar una, ver si cabe en un grupo que ya existe.
const GROUPS = {
  "Ropa y calzado": ["ropa", "calzado", "camisetas", "zapatos"],
  "Comida y bebidas": ["comida", "bebidas", "postres", "snacks"],
  "Flores y regalos": ["flores", "detalles", "regalos", "decoracion"],
  "Accesorios y belleza": ["accesorios", "belleza", "joyeria", "bolsos"],
  "Estudio y tecnología": ["papeleria", "tecnologia", "libros"],
  Otros: [],
} as const satisfies Record<string, readonly string[]>;

export type Category = keyof typeof GROUPS;

/** En el orden en que se muestran. */
export const CATEGORIES = Object.keys(GROUPS) as Category[];

const normalize = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/**
 * El grupo de una categoría. Los productos cargados antes guardan la vieja
 * ("Ropa", "Calzado") y así caen en su grupo sin tocar la base; también sirve
 * para los links viejos (?category=Ropa).
 */
export function categoryGroup(category: string): Category {
  const key = normalize(category);
  return (
    CATEGORIES.find(
      (group) => normalize(group) === key || (GROUPS[group] as readonly string[]).includes(key),
    ) ?? "Otros"
  );
}

/** Los grupos que tienen al menos un producto, en orden. */
export function categoriesOf(products: { category: Category }[]): Category[] {
  const used = new Set(products.map((p) => p.category));
  return CATEGORIES.filter((c) => used.has(c));
}
