import { Suspense } from "react";
import Link from "next/link";
import { OrdersLink, PanelSkeleton, Thumb } from "@/components/store/panel-bits";
import { RegisterForm } from "@/components/store/register-form";
import { SignOutButton } from "@/components/sign-out-button";
import { countOpenOrders } from "@/lib/orders";
import { formatPrice } from "@/lib/products";
import { getStoreProducts, getStoreSession } from "@/lib/store";
import type { Venture } from "@/lib/ventures";

export default function TiendaPage() {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <StoreHome />
    </Suspense>
  );
}

async function StoreHome() {
  const { store, user } = await getStoreSession("/tienda");
  return store ? <Dashboard store={store} /> : <Register email={user.email ?? ""} />;
}

function Register({ email }: { email: string }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <div>
        <h1 className="page-title mb-3">
          Registra tu <span className="text-primary">tienda</span>
        </h1>
        <p className="text-foreground-soft">
          Revisamos cada tienda antes de publicarla. Mientras tanto puedes ir cargando tus productos.
        </p>
      </div>
      <RegisterForm />
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-foreground-soft">
        <p>
          Entraste como <span className="font-bold text-foreground">{email}</span>
        </p>
        <SignOutButton />
      </div>
    </div>
  );
}

async function Dashboard({ store }: { store: Venture }) {
  const [products, openOrders] = await Promise.all([getStoreProducts(store.id), countOpenOrders(store.id)]);
  const missingProfile = !store.image_url || !store.story || !store.whatsapp;

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="page-title min-w-0 break-words">{store.name}</h1>
        {store.status === "approved" && (
          <Link href={`/emprendimientos/${store.slug}`} className="text-sm font-bold text-secondary hover:underline">
            Ver mi tienda →
          </Link>
        )}
      </header>

      {store.status !== "approved" && <StatusNotice status={store.status} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <OrdersLink href="/tienda/pedidos" open={openOrders} />
        <Link
          href="/tienda/perfil"
          className="panel flex items-center gap-4 rounded-[24px] p-5 transition-colors hover:border-primary"
        >
          <Thumb src={store.image_url} name={store.name} />
          <div className="min-w-0 flex-1">
            <p className="font-display text-xl font-extrabold">Perfil</p>
            <p className="text-sm text-foreground-soft">
              {missingProfile ? "Te falta completar foto, historia o WhatsApp." : "Nombre, foto, historia y WhatsApp."}
            </p>
          </div>
          <span aria-hidden className="text-foreground-soft">→</span>
        </Link>
      </div>

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-3xl font-extrabold">
            Productos <span className="text-foreground-soft">({products.length})</span>
          </h2>
          <Link
            href="/tienda/productos/nuevo"
            className="rounded-full bg-primary px-5 py-2.5 text-sm font-extrabold text-white shadow-glow transition-transform hover:scale-[1.03]"
          >
            + Nuevo producto
          </Link>
        </div>
        {products.length === 0 ? (
          <p className="panel rounded-[20px] p-5 text-foreground-soft">
            Todavía no tienes productos. Agrega el primero con su foto y su precio.
          </p>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {products.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/tienda/productos/${p.id}`}
                  className="panel flex items-center gap-4 rounded-[20px] p-3 transition-colors hover:border-primary"
                >
                  <Thumb src={p.image_url} name={p.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display font-extrabold">{p.name}</p>
                    <p className="truncate text-sm text-foreground-soft">
                      {p.category} ·{" "}
                      {p.made_to_order ? "Por pedido" : p.stock > 0 ? `${p.stock} disponibles` : "Agotado"}
                    </p>
                  </div>
                  <span className="font-display font-extrabold text-primary">{formatPrice(p.price, p.currency)}</span>
                  <span aria-hidden className="text-foreground-soft">→</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <SignOutButton />
    </div>
  );
}

function StatusNotice({ status }: { status: "pending" | "suspended" }) {
  return (
    <div role="status" className="rounded-[24px] bg-yellow p-5 text-ink">
      <p className="font-display text-xl font-extrabold">
        {status === "pending" ? "Tu tienda está en revisión" : "Tu tienda no está publicada"}
      </p>
      <p className="text-sm">
        {status === "pending"
          ? "Todavía no aparece al público. Aprovecha para completar tu perfil y cargar tus productos."
          : "Los compradores no pueden verla ni hacerte pedidos nuevos."}
      </p>
    </div>
  );
}
