"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { CATALOG_TAG } from "@/lib/catalog";
import { parseCategory } from "@/lib/categories";
import type { FormState } from "@/lib/form-state";
import { catalogImage } from "@/lib/images";
import { slugify } from "@/lib/slug";
import { getStoreSession, requireStore } from "@/lib/store";

const text = (formData: FormData, key: string, max = 2000) =>
  String(formData.get(key) ?? "").trim().slice(0, max);

const SAVE_ERROR = "No se pudo guardar. Revisa los datos e intenta de nuevo.";

const isSlugTaken = (error: { code?: string; message: string }) =>
  error.code === "23505" && error.message.includes("slug");

/** Dos tiendas pueden tener una "Camiseta negra": la segunda dirección lleva un sufijo. */
const withSuffix = (slug: string) => `${slug}-${crypto.randomUUID().slice(0, 5)}`;

/** Deja solo dígitos; a un celular colombiano sin indicativo le agrega el 57. */
function parseWhatsapp(value: string): string | null {
  const digits = value.replace(/\D/g, "");
  const full = digits.length === 10 && digits.startsWith("3") ? `57${digits}` : digits;
  return /^\d{10,15}$/.test(full) ? full : null;
}

const WHATSAPP_ERROR = "Escribe un WhatsApp válido, por ejemplo 300 123 4567.";

export async function registerStore(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, store } = await getStoreSession();
  if (store) redirect("/tienda");

  const name = text(formData, "name", 80);
  const slug = slugify(name);
  const tagline = text(formData, "tagline", 160);
  const whatsapp = parseWhatsapp(text(formData, "whatsapp", 20));

  if (!name) return { ok: false, message: "Escribe el nombre de tu tienda." };
  if (!slug) return { ok: false, message: "El nombre necesita al menos una letra o número." };
  if (!tagline) return { ok: false, message: "Cuenta en una frase qué vendes." };
  if (!whatsapp) return { ok: false, message: WHATSAPP_ERROR };

  const register = (p_slug: string) =>
    supabase.rpc("register_venture", { p_name: name, p_slug, p_tagline: tagline, p_whatsapp: whatsapp });

  let { error } = await register(slug);
  if (error && isSlugTaken(error)) ({ error } = await register(withSuffix(slug)));
  if (error) {
    console.error("[register_venture]", error);
    return { ok: false, message: "No se pudo registrar la tienda. Intenta de nuevo." };
  }

  refresh();
  redirect("/tienda");
}

export async function saveProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, store } = await requireStore();

  const id = text(formData, "id", 64);
  const name = text(formData, "name", 120);
  const slug = slugify(name);
  const price = Number(text(formData, "price", 20).replace(/[^\d]/g, ""));
  const madeToOrder = formData.get("made_to_order") === "on";
  const stock = madeToOrder ? 0 : Math.max(0, Math.trunc(Number(text(formData, "stock", 10)) || 0));

  if (!name) return { ok: false, message: "El nombre es obligatorio." };
  if (!slug) return { ok: false, message: "El nombre necesita al menos una letra o número." };
  if (!Number.isFinite(price) || price <= 0) return { ok: false, message: "El precio tiene que ser mayor a 0." };
  if (price > 99_999_999) return { ok: false, message: "El precio es demasiado alto." };

  const row = {
    name,
    description: text(formData, "description", 2000),
    category: parseCategory(text(formData, "category", 40)),
    price,
    made_to_order: madeToOrder,
    stock,
    image_url: catalogImage(text(formData, "image_url", 500)),
  };

  if (id) {
    // La dirección (slug) no cambia al editar: los links ya compartidos siguen sirviendo.
    const { data, error } = await supabase
      .from("products")
      .update(row)
      .eq("id", id)
      .eq("venture_id", store.id)
      .select("id");
    if (error || data.length === 0) {
      if (error) console.error("[saveProduct]", error);
      return { ok: false, message: SAVE_ERROR };
    }
  } else {
    const insert = (newSlug: string) =>
      supabase.from("products").insert({ ...row, slug: newSlug, currency: "COP", venture_id: store.id });
    let { error } = await insert(slug);
    if (error && isSlugTaken(error)) ({ error } = await insert(withSuffix(slug)));
    if (error) {
      console.error("[saveProduct]", error);
      return { ok: false, message: SAVE_ERROR };
    }
  }

  updateTag(CATALOG_TAG);
  redirect("/tienda");
}

export async function deleteProduct(id: string): Promise<FormState> {
  const { supabase, store } = await requireStore();
  const { data, error } = await supabase
    .from("products")
    .delete()
    .eq("id", id)
    .eq("venture_id", store.id)
    .select("id");
  if (error || data.length === 0) return { ok: false, message: "No se pudo eliminar." };
  updateTag(CATALOG_TAG);
  redirect("/tienda");
}

export async function saveProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, store } = await requireStore();

  const name = text(formData, "name", 80);
  const tagline = text(formData, "tagline", 160);
  const whatsapp = parseWhatsapp(text(formData, "whatsapp", 20));

  if (!name) return { ok: false, message: "El nombre es obligatorio." };
  if (!tagline) return { ok: false, message: "Cuenta en una frase qué vendes." };
  if (!whatsapp) return { ok: false, message: WHATSAPP_ERROR };

  const { data, error } = await supabase
    .from("ventures")
    .update({
      name,
      tagline,
      story: text(formData, "story", 5000),
      instagram: text(formData, "instagram", 60).replace(/^@/, "") || null,
      whatsapp,
      image_url: catalogImage(text(formData, "image_url", 500)),
    })
    .eq("id", store.id)
    .select("id");
  if (error || data.length === 0) {
    if (error) console.error("[saveProfile]", error);
    return { ok: false, message: SAVE_ERROR };
  }

  updateTag(CATALOG_TAG);
  refresh();
  return { ok: true, message: "Perfil guardado." };
}
