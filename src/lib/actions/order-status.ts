"use server";

import { refresh, updateTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/catalog";
import type { FormState } from "@/lib/form-state";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const TARGETS = ["confirmed", "delivered", "cancelled"] as const;
type Target = (typeof TARGETS)[number];

/**
 * La usan /tienda/pedidos y /admin/pedidos. Quién puede (el admin o la tienda
 * dueña del pedido), el flujo permitido y el stock los valida set_order_status.
 */
export async function setOrderStatus(orderId: string, status: Target): Promise<FormState> {
  if (!TARGETS.includes(status)) return { ok: false, message: "Estado inválido." };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("set_order_status", { p_order_id: orderId, p_status: status });
  if (error) {
    console.error("[set_order_status]", error);
    return {
      ok: false,
      message: error.message.includes("No se puede pasar")
        ? "Ese pedido ya cambió de estado. Recarga la página."
        : "No se pudo actualizar el pedido.",
    };
  }

  updateTag(CATALOG_TAG); // confirmar o cancelar cambia el stock
  refresh();
  return { ok: true, message: "Pedido actualizado." };
}
