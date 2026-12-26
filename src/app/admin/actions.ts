"use server";

import { refresh, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { CATALOG_TAG } from "@/lib/catalog";
import type { FormState } from "@/lib/form-state";

export async function setVentureStatus(id: string, status: "approved" | "suspended"): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.rpc("set_venture_status", { p_venture_id: id, p_status: status });
  if (error) {
    console.error("[set_venture_status]", error);
    return { ok: false, message: "No se pudo cambiar el estado de la tienda." };
  }
  updateTag(CATALOG_TAG);
  refresh();
  return { ok: true, message: "Listo." };
}

const LINK_ERRORS = ["No hay una cuenta con ese correo", "Esa cuenta ya tiene una tienda", "Esa tienda ya tiene una cuenta"];

export async function linkVentureOwner(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { ok: false, message: "Escribe el correo de la cuenta." };

  const { error } = await supabase.rpc("link_venture_owner", { p_venture_id: id, p_email: email });
  if (error) {
    const known = LINK_ERRORS.find((m) => error.message.includes(m));
    if (!known) console.error("[link_venture_owner]", error);
    return { ok: false, message: known ? `${known}.` : "No se pudo vincular la cuenta." };
  }
  refresh();
  return { ok: true, message: "Cuenta vinculada." };
}
