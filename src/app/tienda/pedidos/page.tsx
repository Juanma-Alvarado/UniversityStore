import { Suspense } from "react";
import { OrderBoard } from "@/components/store/order-board";
import { BackLink, PanelSkeleton } from "@/components/store/panel-bits";
import { getStoreOrders } from "@/lib/orders";
import { requireStore } from "@/lib/store";

export const metadata = { title: "Pedidos de mi tienda" };

export default function StoreOrdersPage() {
  return (
    <>
      <BackLink href="/tienda">Mi tienda</BackLink>
      <h1 className="page-title mb-2">
        <span className="text-primary">Pedidos</span>
      </h1>
      <p className="mb-10 text-foreground-soft">
        Busca el número que te llega en el mensaje de WhatsApp (Pedido #…) y actualiza su estado.
      </p>
      <Suspense fallback={<PanelSkeleton />}>
        <Orders />
      </Suspense>
    </>
  );
}

async function Orders() {
  const { store } = await requireStore("/tienda/pedidos");
  return <OrderBoard orders={await getStoreOrders(store.id)} />;
}
