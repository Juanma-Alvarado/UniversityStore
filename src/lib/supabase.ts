import { createClient } from "@supabase/supabase-js";

// Cliente público, sin sesión. "no-store": la caché del catálogo la maneja solo
// `use cache` (src/lib/catalog.ts). Sin esto Next guarda además cada respuesta en
// .next/cache, que sobrevive entre despliegues, y publicaría el catálogo viejo.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  { global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) } },
);
