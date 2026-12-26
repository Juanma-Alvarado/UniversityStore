import { Suspense } from "react";
import { OrderBoard } from "@/components/store/order-board";
import { BackLink, PanelSkeleton } from "@/components/store/panel-bits";
import { requireAdmin } from "@/lib/admin";
import { getAllOrders } from "@/lib/orders";

export const metadata = { title: "Todos los pedidos" };

export default function AdminOrdersPage() {
  return (
    <>
      <BackLink href="/admin">Administración</BackLink>
      <h1 className="page-title mb-2">
        Todos los <span className="text-primary">pedidos</span>
      </h1>
      <p className="mb-10 text-foreground-soft">
        Cada tienda atiende los suyos. Aquí puedes ayudar con los de tiendas que todavía no tienen cuenta.
      </p>
      <Suspense fallback={<PanelSkeleton />}>
        <Orders />
      </Suspense>
    </>
  );
}

async function Orders() {
  await requireAdmin("/admin/pedidos");
  return <OrderBoard orders={await getAllOrders()} showVenture />;
}
