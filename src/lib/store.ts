import "server-only";
import { redirect } from "next/navigation";
import { PRODUCT_SELECT, normalizeProduct, type Product } from "@/lib/products";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { withSafeImage, type Venture } from "@/lib/ventures";

/**
 * Puerta del panel /tienda. Sin sesión manda al ingreso de tiendas. `store` es
 * null si la cuenta todavía no registró la suya. La tienda sale siempre de la
 * sesión, nunca de la URL ni de un formulario, y la base igual rechaza (RLS)
 * cualquier cambio sobre algo de otra tienda.
 */
export async function getStoreSession(nextPath = "/tienda") {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/tienda/ingresar?next=${encodeURIComponent(nextPath)}`);

  const { data, error } = await supabase
    .from("venture_members")
    .select("ventures(*)")
    .eq("user_id", user.id)
    .maybeSingle<{ ventures: Venture | null }>();
  if (error) throw error;

  const store = data?.ventures ? withSafeImage(data.ventures) : null;
  return { supabase, user, store };
}

/** Igual, pero si la cuenta no tiene tienda la manda a registrarla. */
export async function requireStore(nextPath = "/tienda") {
  const { supabase, user, store } = await getStoreSession(nextPath);
  if (!store) redirect("/tienda");
  return { supabase, user, store };
}

/** Para mostrar u ocultar "Mi tienda" en /cuenta. */
export async function currentUserHasStore(): Promise<boolean> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.rpc("my_venture_id");
  return Boolean(data);
}

/** Los productos de la tienda, sin caché y también si todavía no es pública. */
export async function getStoreProducts(ventureId: string): Promise<Product[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("venture_id", ventureId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []).map(normalizeProduct);
}
