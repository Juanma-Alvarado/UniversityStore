import Image, { type StaticImageData } from "next/image";
import accesorios from "@/assets/icons/accesorios.webp";
import ajustes from "@/assets/icons/ajustes.webp";
import bebidas from "@/assets/icons/bebidas.webp";
import belleza from "@/assets/icons/belleza.webp";
import calzado from "@/assets/icons/calzado.webp";
import comida from "@/assets/icons/comida.webp";
import corazonVerde from "@/assets/icons/corazon-verde.webp";
import correo from "@/assets/icons/correo.webp";
import decoracion from "@/assets/icons/decoracion.webp";
import detalles from "@/assets/icons/detalles.webp";
import favoritos from "@/assets/icons/favoritos.webp";
import flores from "@/assets/icons/flores.webp";
import luna from "@/assets/icons/luna.webp";
import papeleria from "@/assets/icons/papeleria.webp";
import pedidos from "@/assets/icons/pedidos.webp";
import persona from "@/assets/icons/persona.webp";
import postres from "@/assets/icons/postres.webp";
import ropa from "@/assets/icons/ropa.webp";
import sol from "@/assets/icons/sol.webp";
import tecnologia from "@/assets/icons/tecnologia.webp";
import tienda from "@/assets/icons/tienda.webp";
import todo from "@/assets/icons/todo.webp";
import vender from "@/assets/icons/vender.webp";
import type { Category } from "@/lib/categories";

// Íconos 3D Fluency de Icons8: exigen el enlace del pie de página (src/assets/icons/CREDITOS.md).
// Son imágenes y no emojis para que se vean igual en cualquier celular.
const ICONS = {
  accesorios,
  ajustes,
  bebidas,
  belleza,
  calzado,
  comida,
  corazonVerde,
  correo,
  decoracion,
  detalles,
  favoritos,
  flores,
  luna,
  papeleria,
  pedidos,
  persona,
  postres,
  ropa,
  sol,
  tecnologia,
  tienda,
  todo,
  vender,
} satisfies Record<string, StaticImageData>;

export type IconName = keyof typeof ICONS;

/** Decorativo: el texto de al lado ya dice qué es. El tamaño va en className (h-… w-…). */
export function Icon3D({ name, className = "h-10 w-10" }: { name: IconName; className?: string }) {
  // Ya vienen livianos (96 px, WebP): sin pasar por el optimizador cargan de una.
  return <Image src={ICONS[name]} alt="" aria-hidden unoptimized loading="eager" className={className} />;
}

export const CATEGORY_ICONS: Record<Category, IconName> = {
  Ropa: "ropa",
  Calzado: "calzado",
  Comida: "comida",
  Bebidas: "bebidas",
  Postres: "postres",
  Flores: "flores",
  Detalles: "detalles",
  Decoración: "decoracion",
  Accesorios: "accesorios",
  Belleza: "belleza",
  Papelería: "papeleria",
  Tecnología: "tecnologia",
  Otros: "pedidos",
};
