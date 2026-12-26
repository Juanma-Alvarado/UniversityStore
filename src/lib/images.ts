const STORAGE_PREFIX = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/catalog/`;

/**
 * Solo fotos de nuestro Storage o de public/products. next/image lanza un error
 * con cualquier otro dominio, así que una URL ajena tumbaría toda la página.
 */
export function catalogImage(url: string | null | undefined): string | null {
  if (!url) return null;
  return url.startsWith(STORAGE_PREFIX) || /^\/products\/[\w.-]+$/.test(url) ? url : null;
}
