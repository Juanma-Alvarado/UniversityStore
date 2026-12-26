import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { PRODUCT_SELECT, normalizeProduct, type Product } from "@/lib/products";
import { supabase } from "@/lib/supabase";
import { withSafeImage, type Venture } from "@/lib/ventures";

// Lecturas públicas del catálogo, en caché: las páginas salen con los productos
// ya en el HTML y las fotos empiezan a bajar de una vez, sin esperar a Supabase.
// Todo lo que cambia el catálogo desde la app llama a updateTag(CATALOG_TAG); un
// cambio hecho directo en Supabase se ve, a más tardar, en una hora.
// No usar en los paneles (/tienda, /admin): ahí se lee con la sesión del usuario.
export const CATALOG_TAG = "catalog";

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");

  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data ?? []).map(normalizeProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");

  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw error;
  return data && normalizeProduct(data);
}

export async function getVentures(): Promise<Venture[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");

  const { data, error } = await supabase
    .from("ventures")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data ?? []).map(withSafeImage);
}

export async function getVentureBySlug(slug: string): Promise<Venture | null> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");

  const { data, error } = await supabase
    .from("ventures")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw error;
  return data && withSafeImage(data);
}

export async function getVentureById(id: string): Promise<Venture | null> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");

  const { data, error } = await supabase
    .from("ventures")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data && withSafeImage(data);
}

export async function getVentureProducts(ventureId: string): Promise<Product[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");

  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("venture_id", ventureId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data ?? []).map(normalizeProduct);
}
