import Image, { type StaticImageData } from "next/image";
import accesorios from "@/assets/icons/accesorios.webp";
import ajustes from "@/assets/icons/ajustes.webp";
import comida from "@/assets/icons/comida.webp";
import corazonVerde from "@/assets/icons/corazon-verde.webp";
import correo from "@/assets/icons/correo.webp";
import detalles from "@/assets/icons/detalles.webp";
import favoritos from "@/assets/icons/favoritos.webp";
import luna from "@/assets/icons/luna.webp";
import papeleria from "@/assets/icons/papeleria.webp";
import pedidos from "@/assets/icons/pedidos.webp";
import ropa from "@/assets/icons/ropa.webp";
import sol from "@/assets/icons/sol.webp";
import tienda from "@/assets/icons/tienda.webp";
import todo from "@/assets/icons/todo.webp";
import vender from "@/assets/icons/vender.webp";
import type { Category } from "@/lib/categories";

// Íconos 3D de Fluent Emoji (Microsoft, licencia MIT: src/assets/icons/LICENSE).
// Son imágenes y no emojis para que se vean igual en cualquier celular.
const ICONS = {
  accesorios,
  ajustes,
  comida,
  corazonVerde,
  correo,
  detalles,
  favoritos,
  luna,
  papeleria,
  pedidos,
  ropa,
  sol,
  tienda,
  todo,
  vender,
} satisfies Record<string, StaticImageData>;

export type IconName = keyof typeof ICONS;

/** Decorativo: el texto de al lado ya dice qué es. El tamaño va en className (h-… w-…). */
export function Icon3D({ name, className = "h-10 w-10" }: { name: IconName; className?: string }) {
  // Ya vienen livianos (144 px, WebP): sin pasar por el optimizador cargan de una.
  return <Image src={ICONS[name]} alt="" aria-hidden unoptimized loading="eager" className={className} />;
}

export const CATEGORY_ICONS: Record<Category, IconName> = {
  "Ropa y calzado": "ropa",
  "Comida y bebidas": "comida",
  "Flores y regalos": "detalles",
  "Accesorios y belleza": "accesorios",
  "Estudio y tecnología": "papeleria",
  Otros: "pedidos",
};
