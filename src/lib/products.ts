import { cache } from "react";
import { supabase } from "@/lib/supabase";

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
  category: string;
  venture_id: string | null;
  created_at: string;
  /** Quién lo hace (nombre y foto para la card). null en los productos propios. */
  venture?: ProductVenture | null;
};

export type ProductVenture = { slug: string; name: string; image_url: string | null };

export const PRODUCT_SELECT = "*, venture:ventures(slug, name, image_url)";

export async function getProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export const getProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw error;
  return data;
});

export function formatPrice(price: number, currency: string): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(price);
}
