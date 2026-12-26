import "server-only";
import { orderReference } from "@/lib/orders";
import { formatPrice } from "@/lib/products";
import { SITE_NAME, STORE_WHATSAPP } from "@/lib/site";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { whatsappUrl } from "@/lib/whatsapp";

export type CartLine = { productId: string; quantity: number };

/** Un pedido (y un mensaje de WhatsApp) por cada tienda del carrito. */
export type WhatsAppGroup = {
  key: string;
  /** El número que ven el comprador y la tienda: "Pedido #ABCD1234". */
  reference: string;
  recipient: string;
  url: string;
  itemCount: number;
  total: number;
  currency: string;
};

export type WhatsAppOrder = { groups: WhatsAppGroup[] };

type ProductVentureRow = {
  id: string;
  name: string;
  ventures: { id: string; name: string; whatsapp: string | null };
};

type Recipient = { name: string; phone: string };

export class OrderError extends Error {}

export async function createWhatsAppOrder(
  lines: CartLine[],
  user: { id: string; email?: string | null } | null,
): Promise<WhatsAppOrder> {
  const admin = getSupabaseAdmin();

  // Antes de registrar nada: cada producto tiene que tener a quién pedírselo.
  const { data: products, error: productsError } = await admin
    .from("products")
    .select("id, name, ventures(id, name, whatsapp)")
    .in("id", lines.map((l) => l.productId))
    .returns<ProductVentureRow[]>();
  if (productsError) throw productsError;

  const recipients = new Map<string, Recipient>();
  for (const { name, ventures: venture } of products ?? []) {
    // Una tienda que todavía no cargó su número recibe por el de UniversityStore.
    const phone = venture.whatsapp ?? STORE_WHATSAPP;
    if (!phone) throw new OrderError(`"${name}" todavía no recibe pedidos por WhatsApp`);
    recipients.set(venture.id, { name: venture.name, phone });
  }

  // Un pedido por tienda, todos o ninguno. Precios, existencia, moneda y que la
  // tienda esté aprobada los valida la base (create_pending_order).
  const { data, error: orderError } = await admin.rpc("create_whatsapp_orders", {
    p_user_id: user?.id ?? null,
    p_customer_email: user?.email ?? null,
    p_items: lines.map((l) => ({ product_id: l.productId, quantity: l.quantity })),
  });
  const orders = (data ?? []) as {
    order_id: string;
    venture_id: string;
    amount_total: number;
    currency: string;
  }[];
  if (orderError || orders.length === 0) {
    throw new OrderError(orderError?.message ?? "No se pudo registrar el pedido");
  }

  const { data: items, error: itemsError } = await admin
    .from("order_items")
    .select("order_id, product_name, unit_price, quantity")
    .in("order_id", orders.map((o) => o.order_id))
    .returns<{ order_id: string; product_name: string; unit_price: number; quantity: number }[]>();
  if (itemsError) throw itemsError;

  const groups = orders.map((order) => {
    const recipient = recipients.get(order.venture_id);
    if (!recipient) throw new Error(`Pedido ${order.order_id} sin destinatario`);
    const orderItems = (items ?? []).filter((item) => item.order_id === order.order_id);
    const reference = orderReference(order.order_id);
    const total = Number(order.amount_total);

    const message = [
      `¡Hola, ${recipient.name}! Quiero hacer este pedido en ${SITE_NAME}:`,
      "",
      ...orderItems.map(
        (item) =>
          `• ${item.quantity} × ${item.product_name} — ${formatPrice(Number(item.unit_price) * item.quantity, order.currency)}`,
      ),
      "",
      `Total: ${formatPrice(total, order.currency)}`,
      `Pedido #${reference}`,
      "",
      "¿Cómo coordinamos el pago y la entrega?",
    ].join("\n");

    return {
      key: order.order_id,
      reference,
      recipient: recipient.name,
      url: whatsappUrl(recipient.phone, message),
      itemCount: orderItems.reduce((sum, item) => sum + item.quantity, 0),
      total,
      currency: order.currency,
    };
  });

  return { groups };
}
