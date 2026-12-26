import "server-only";
import { notFound, redirect } from "next/navigation";
import { withSafeImage, type Venture } from "@/lib/ventures";
import { catalogImage } from "@/lib/images";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Puerta del panel /admin. Sin sesión manda a ingresar; con sesión pero sin
 * ser admin responde 404 (no revela que el panel existe). La base igual
 * rechaza cualquier cambio de quien no sea admin (is_admin()).
 */
export async function requireAdmin(nextPath = "/admin") {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/ingresar?next=${encodeURIComponent(nextPath)}`);

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) notFound();

  return { supabase, user };
}

/** Para mostrar u ocultar el acceso al panel (p. ej. en /cuenta) sin redirigir. */
export async function isCurrentUserAdmin(): Promise<boolean> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.rpc("is_admin");
  return Boolean(data);
}

export type AdminVenture = Venture & {
  /** Correos de las cuentas que la manejan. Vacío = todavía sin cuenta. */
  owners: string[];
  products: { id: string; name: string; price: number; currency: string; image_url: string | null }[];
};

/** Todas las tiendas, también las que no son públicas, con sus productos y cuentas. */
export async function getAdminVentures(): Promise<AdminVenture[]> {
  const { supabase } = await requireAdmin();
  const [ventures, owners] = await Promise.all([
    supabase
      .from("ventures")
      .select("*, products(id, name, price, currency, image_url)")
      .order("created_at", { ascending: true })
      .returns<Omit<AdminVenture, "owners">[]>(),
    supabase.rpc("venture_owners").returns<{ venture_id: string; email: string }[]>(),
  ]);
  if (ventures.error) throw ventures.error;
  if (owners.error) throw owners.error;

  const accounts = (owners.data ?? []) as { venture_id: string; email: string }[];
  return (ventures.data ?? []).map((venture) => ({
    ...venture,
    ...withSafeImage(venture),
    products: venture.products.map((p) => ({ ...p, image_url: catalogImage(p.image_url) })),
    owners: accounts.filter((o) => o.venture_id === venture.id).map((o) => o.email),
  }));
}
