import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** Estados que se muestran (los "pending" y "failed" de Wompi no son compras). */
export const VISIBLE_STATUSES = ["requested", "confirmed", "paid", "delivered", "cancelled", "refunded"] as const;
export type OrderStatus = (typeof VISIBLE_STATUSES)[number];

/** Pedidos que todavía hay que atender. */
export const OPEN_STATUSES: OrderStatus[] = ["requested", "confirmed", "paid"];

export type OrderItem = {
  id: string;
  productName: string;
  productSlug: string | null;
  imageUrl: string | null;
  ventureName: string | null;
  unitPrice: number;
  quantity: number;
};

export type Order = {
  id: string;
  reference: string;
  status: OrderStatus;
  channel: "wompi" | "whatsapp";
  amountTotal: number;
  currency: string;
  createdAt: string;
  customerEmail: string | null;
  customerName: string | null;
  items: OrderItem[];
};

type OrderRow = {
  id: string;
  status: OrderStatus;
  channel: "wompi" | "whatsapp";
  amount_total: number;
  currency: string;
  created_at: string;
  customer_email: string | null;
  profiles: { display_name: string } | null;
  order_items: {
    id: string;
    product_name: string;
    unit_price: number;
    quantity: number;
    products: { slug: string; image_url: string | null; ventures: { name: string } | null } | null;
  }[];
};

const ORDER_SELECT =
  "id, status, channel, amount_total, currency, created_at, customer_email, profiles(display_name), order_items(id, product_name, unit_price, quantity, products(slug, image_url, ventures(name)))";

/** El mismo código que va en el mensaje de WhatsApp ("Pedido #ABCD1234"). */
export function orderReference(id: string): string {
  return id.slice(0, 8).toUpperCase();
}

function toOrder(row: OrderRow): Order {
  return {
    id: row.id,
    reference: orderReference(row.id),
    status: row.status,
    channel: row.channel,
    amountTotal: Number(row.amount_total),
    currency: row.currency,
    createdAt: row.created_at,
    customerEmail: row.customer_email,
    customerName: row.profiles?.display_name || null,
    items: row.order_items.map((item) => ({
      id: item.id,
      productName: item.product_name,
      productSlug: item.products?.slug ?? null,
      imageUrl: item.products?.image_url ?? null,
      ventureName: item.products?.ventures?.name ?? null,
      unitPrice: Number(item.unit_price),
      quantity: item.quantity,
    })),
  };
}

// RLS limita a los pedidos que el usuario hizo y a los de su tienda (o a todos, si
// es admin). El filtro separa esos papeles: una misma cuenta puede comprar y vender.
async function fetchOrders(filter?: { column: "user_id" | "venture_id"; value: string }): Promise<Order[]> {
  const supabase = await createSupabaseServerClient();
  let query = supabase.from("orders").select(ORDER_SELECT).in("status", VISIBLE_STATUSES);
  if (filter) query = query.eq(filter.column, filter.value);

  const { data, error } = await query.order("created_at", { ascending: false }).returns<OrderRow[]>();
  if (error) throw error;
  return (data ?? []).map(toOrder);
}

/** Los pedidos que hizo el usuario logueado. */
export async function getMyOrders(userId: string): Promise<Order[]> {
  return fetchOrders({ column: "user_id", value: userId });
}

/** Los pedidos que recibió una tienda, para /tienda/pedidos. */
export async function getStoreOrders(ventureId: string): Promise<Order[]> {
  return fetchOrders({ column: "venture_id", value: ventureId });
}

/** Todos los pedidos, para el panel /admin (la base solo se los da a un admin). */
export async function getAllOrders(): Promise<Order[]> {
  return fetchOrders();
}

/** Cuántos pedidos esperan respuesta: los de una tienda, o todos (admin). */
export async function countOpenOrders(ventureId?: string): Promise<number> {
  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .in("status", OPEN_STATUSES);
  if (ventureId) query = query.eq("venture_id", ventureId);

  const { count, error } = await query;
  if (error) throw error;
  return count ?? 0;
}
