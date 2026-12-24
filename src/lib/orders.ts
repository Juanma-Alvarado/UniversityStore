import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** Estados que se muestran (los "pending" y "failed" de Wompi no son compras). */
export const VISIBLE_STATUSES = ["requested", "confirmed", "paid", "delivered", "cancelled", "refunded"] as const;
export type OrderStatus = (typeof VISIBLE_STATUSES)[number];

/** Pedidos que el admin todavía tiene que atender. */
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

// RLS limita a los pedidos del usuario logueado (o a todos, si es admin).
async function fetchOrders(userId?: string): Promise<Order[]> {
  const supabase = await createSupabaseServerClient();
  let query = supabase.from("orders").select(ORDER_SELECT).in("status", VISIBLE_STATUSES);
  if (userId) query = query.eq("user_id", userId);

  const { data, error } = await query.order("created_at", { ascending: false }).returns<OrderRow[]>();
  if (error) throw error;
  return (data ?? []).map(toOrder);
}

/** Los pedidos del usuario logueado. Se filtra por user_id porque un admin puede leerlos todos. */
export async function getMyOrders(userId: string): Promise<Order[]> {
  return fetchOrders(userId);
}

/** Todos los pedidos, para el panel /admin (la base solo se los da a un admin). */
export async function getAllOrders(): Promise<Order[]> {
  return fetchOrders();
}

/** Cuántos pedidos esperan al admin (para el aviso del panel). */
export async function countOpenOrders(): Promise<number> {
  const supabase = await createSupabaseServerClient();
  const { count, error } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .in("status", OPEN_STATUSES);
  if (error) throw error;
  return count ?? 0;
}
