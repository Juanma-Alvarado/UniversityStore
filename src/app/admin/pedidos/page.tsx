import { Suspense } from "react";
import Link from "next/link";
import { OrderActions } from "@/components/admin/order-actions";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { requireAdmin } from "@/lib/admin";
import { getAllOrders, OPEN_STATUSES, type Order } from "@/lib/orders";
import { formatPrice } from "@/lib/products";

export const metadata = { title: "Pedidos" };

const HISTORY_LIMIT = 30;

const dateFormat = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/Bogota",
});

export default function AdminOrdersPage() {
  return (
    <>
      <Link href="/admin" className="mb-6 inline-block text-sm font-bold text-foreground-soft hover:text-primary">
        ← Panel
      </Link>
      <h1 className="page-title mb-2">
        <span className="text-primary">Pedidos</span>
      </h1>
      <p className="mb-10 text-foreground-soft">
        Busca el número que llega en el mensaje de WhatsApp (Pedido #…) y actualiza su estado.
      </p>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-[28px] bg-surface" />}>
        <OrderBoard />
      </Suspense>
    </>
  );
}

async function OrderBoard() {
  await requireAdmin("/admin/pedidos");
  const orders = await getAllOrders();
  const open = orders.filter((o) => OPEN_STATUSES.includes(o.status));
  const closed = orders.filter((o) => !OPEN_STATUSES.includes(o.status));

  return (
    <div className="flex flex-col gap-12">
      <section>
        <h2 className="mb-4 text-3xl font-extrabold">
          Por atender <span className="text-foreground-soft">({open.length})</span>
        </h2>
        {open.length === 0 ? (
          <p className="panel rounded-[20px] p-5 text-foreground-soft">No hay pedidos pendientes.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {open.map((order) => (
              <AdminOrderCard key={order.id} order={order} />
            ))}
          </div>
        )}
      </section>

      {closed.length > 0 && (
        <section>
          <h2 className="mb-4 text-3xl font-extrabold">
            Historial <span className="text-foreground-soft">({closed.length})</span>
          </h2>
          <div className="flex flex-col gap-4">
            {closed.slice(0, HISTORY_LIMIT).map((order) => (
              <AdminOrderCard key={order.id} order={order} />
            ))}
          </div>
          {closed.length > HISTORY_LIMIT && (
            <p className="mt-4 text-sm text-foreground-soft">Se muestran los {HISTORY_LIMIT} más recientes.</p>
          )}
        </section>
      )}
    </div>
  );
}

function AdminOrderCard({ order }: { order: Order }) {
  const customer = order.customerName ?? order.customerEmail;

  return (
    <article className="panel flex flex-col gap-4 rounded-[24px] p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-xl font-extrabold">#{order.reference}</p>
          <p className="text-sm text-foreground-soft">
            {dateFormat.format(new Date(order.createdAt))} · {order.channel === "whatsapp" ? "WhatsApp" : "Pago en línea"}
          </p>
          <p className="truncate text-sm">
            {customer ? (
              <>
                {customer}
                {order.customerName && order.customerEmail && (
                  <span className="text-foreground-soft"> · {order.customerEmail}</span>
                )}
              </>
            ) : (
              <span className="text-foreground-soft">Sin cuenta</span>
            )}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </header>

      <ul className="flex flex-col gap-1.5 border-t border-line pt-4 text-sm">
        {order.items.map((item) => (
          <li key={item.id} className="flex items-baseline justify-between gap-3">
            <span className="min-w-0">
              <span className="font-bold">
                {item.quantity} × {item.productName}
              </span>
              <span className="text-foreground-soft"> · {item.ventureName ?? "Producto propio"}</span>
            </span>
            <span className="shrink-0 tabular-nums">{formatPrice(item.unitPrice * item.quantity, order.currency)}</span>
          </li>
        ))}
      </ul>

      <footer className="flex flex-wrap items-end justify-between gap-4 border-t border-line pt-4">
        <OrderActions orderId={order.id} status={order.status} />
        <p className="ml-auto font-display text-xl font-extrabold">{formatPrice(order.amountTotal, order.currency)}</p>
      </footer>
    </article>
  );
}
