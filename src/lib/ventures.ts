import { catalogImage } from "@/lib/images";

/** pending: en revisión · suspended: rechazada o suspendida. Al público solo le llegan las approved. */
export type VentureStatus = "pending" | "approved" | "suspended";

export type Venture = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  story: string;
  image_url: string | null;
  image_credit: string | null;
  image_credit_url: string | null;
  instagram: string | null;
  whatsapp: string | null;
  status: VentureStatus;
  created_at: string;
};

/** Descarta la foto si next/image no la puede mostrar (ver catalogImage). */
export function withSafeImage(venture: Venture): Venture {
  return { ...venture, image_url: catalogImage(venture.image_url) };
}

/** La historia se guarda como texto plano con párrafos separados por una línea en blanco. */
export function storyParagraphs(story: string): string[] {
  return story
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Link al perfil de Unsplash con los parámetros de referencia que piden sus guías. */
export function creditUrl(url: string): string {
  if (!url.includes("unsplash.com")) return url;
  return `${url}?utm_source=universitystore&utm_medium=referral`;
}
