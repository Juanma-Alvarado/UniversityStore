import { categoryGroup, type Category } from "@/lib/categories";
import { catalogImage } from "@/lib/images";

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  image_url: string | null;
  stock: number;
  made_to_order: boolean;
  category: Category;
  /** null solo en una base sin la migración store_accounts. */
  venture_id: string | null;
  created_at: string;
  /** Quién lo hace (nombre y foto para la card). */
  venture?: ProductVenture | null;
};

export type ProductVenture = { slug: string; name: string; image_url: string | null };

export const PRODUCT_SELECT = "*, venture:ventures(slug, name, image_url)";

/**
 * Todo producto leído de la base pasa por aquí: lleva la categoría a su grupo (ver
 * categoryGroup) y descarta las fotos que next/image no puede mostrar (catalogImage).
 */
export function normalizeProduct(product: Product): Product {
  return {
    ...product,
    category: categoryGroup(product.category),
    image_url: catalogImage(product.image_url),
    venture: product.venture && { ...product.venture, image_url: catalogImage(product.venture.image_url) },
  };
}

export function formatPrice(price: number, currency: string): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(price);
}
