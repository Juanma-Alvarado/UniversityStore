import { Suspense } from "react";
import Link from "next/link";
import { LinkOwnerForm, VentureStatusControls } from "@/components/admin/venture-controls";
import { OrdersLink, PanelSkeleton, Thumb } from "@/components/store/panel-bits";
import { getAdminVentures, requireAdmin, type AdminVenture } from "@/lib/admin";
import { countOpenOrders } from "@/lib/orders";
import { formatPrice } from "@/lib/products";

export default function AdminPage() {
  return (
    <>
      <h1 className="page-title mb-2">
        <span className="text-primary">Administración</span>
      </h1>
      <p className="mb-10 text-foreground-soft">
        Aprueba las tiendas nuevas. Cada una carga sus productos desde su propia cuenta.
      </p>
      <Suspense fallback={<PanelSkeleton />}>
        <Dashboard />
      </Suspense>
    </>
  );
}

async function Dashboard() {
  await requireAdmin("/admin");
  const [ventures, openOrders] = await Promise.all([getAdminVentures(), countOpenOrders()]);
  const pending = ventures.filter((v) => v.status === "pending");
  const rest = ventures.filter((v) => v.status !== "pending");

  return (
    <div className="flex flex-col gap-12">
      <OrdersLink href="/admin/pedidos" open={openOrders} />

      <section>
        <h2 className="mb-4 text-3xl font-extrabold">
          Por aprobar <span className="text-foreground-soft">({pending.length})</span>
        </h2>
        {pending.length === 0 ? (
          <p className="panel rounded-[20px] p-5 text-foreground-soft">No hay solicitudes nuevas.</p>
        ) : (
          <VentureList ventures={pending} />
        )}
      </section>

      <section>
        <h2 className="mb-4 text-3xl font-extrabold">
          Tiendas <span className="text-foreground-soft">({rest.length})</span>
        </h2>
        <VentureList ventures={rest} />
      </section>
    </div>
  );
}

function VentureList({ ventures }: { ventures: AdminVenture[] }) {
  return (
    <ul className="flex flex-col gap-4">
      {ventures.map((v) => (
        <li key={v.id} className="panel flex flex-col gap-4 rounded-[24px] p-5">
          <div className="flex items-start gap-4">
            <Thumb src={v.image_url} name={v.name} />
            <div className="min-w-0 flex-1">
              <p className="font-display text-xl font-extrabold">
                {v.status === "approved" ? (
                  <Link href={`/emprendimientos/${v.slug}`} className="hover:text-primary">
                    {v.name}
                  </Link>
                ) : (
                  v.name
                )}
                {v.status === "suspended" && (
                  <span className="ml-2 rounded-full bg-background px-3 py-1 align-middle font-sans text-xs font-bold text-foreground-soft">
                    Suspendida
                  </span>
                )}
              </p>
              <p className="text-sm text-foreground-soft">{v.tagline}</p>
              <p className="mt-1 break-words text-sm">
                {v.whatsapp ? `WhatsApp +${v.whatsapp}` : "Sin WhatsApp"}
                {v.instagram && ` · @${v.instagram}`}
                {v.owners.length > 0 && ` · ${v.owners.join(", ")}`}
              </p>
            </div>
          </div>

          {v.status === "pending" && v.story && (
            <p className="whitespace-pre-line text-sm text-foreground-soft">{v.story}</p>
          )}

          {v.products.length > 0 ? (
            <details open={v.status === "pending"} className="text-sm">
              <summary className="cursor-pointer font-bold text-foreground-soft">
                {v.products.length} {v.products.length === 1 ? "producto" : "productos"}
              </summary>
              <ul className="mt-3 flex flex-col gap-2">
                {v.products.map((p) => (
                  <li key={p.id} className="flex items-center gap-3">
                    <Thumb src={p.image_url} name={p.name} />
                    <span className="min-w-0 flex-1 truncate font-bold">{p.name}</span>
                    <span className="tabular-nums">{formatPrice(p.price, p.currency)}</span>
                  </li>
                ))}
              </ul>
            </details>
          ) : (
            <p className="text-sm text-foreground-soft">Todavía no ha cargado productos.</p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            {v.owners.length === 0 && <LinkOwnerForm id={v.id} />}
            <VentureStatusControls id={v.id} status={v.status} />
          </div>
        </li>
      ))}
    </ul>
  );
}
