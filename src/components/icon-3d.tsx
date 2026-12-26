import Image, { type StaticImageData } from "next/image";
import accesorios from "@/assets/icons/categorias/accesorios.webp";
import bebidas from "@/assets/icons/categorias/bebidas.webp";
import belleza from "@/assets/icons/categorias/belleza.webp";
import calzado from "@/assets/icons/categorias/calzado.webp";
import comida from "@/assets/icons/categorias/comida.webp";
import decoracion from "@/assets/icons/categorias/decoracion.webp";
import detalles from "@/assets/icons/categorias/detalles.webp";
import flores from "@/assets/icons/categorias/flores.webp";
import papeleria from "@/assets/icons/categorias/papeleria.webp";
import postres from "@/assets/icons/categorias/postres.webp";
import ropa from "@/assets/icons/categorias/ropa.webp";
import tecnologia from "@/assets/icons/categorias/tecnologia.webp";
import corazonVerde from "@/assets/icons/interfaz/corazon-verde.webp";
import correo from "@/assets/icons/interfaz/correo.webp";
import luna from "@/assets/icons/interfaz/luna.webp";
import sol from "@/assets/icons/interfaz/sol.webp";
import ajustes from "@/assets/icons/menu/ajustes.webp";
import favoritos from "@/assets/icons/menu/favoritos.webp";
import pedidos from "@/assets/icons/menu/pedidos.webp";
import persona from "@/assets/icons/menu/persona.webp";
import tienda from "@/assets/icons/menu/tienda.webp";
import todo from "@/assets/icons/menu/todo.webp";
import vender from "@/assets/icons/menu/vender.webp";
import type { Category } from "@/lib/categories";

// Íconos 3D Fluency de Icons8: exigen el enlace del pie de página (src/assets/icons/CREDITOS.md).
// Son imágenes y no emojis para que se vean igual en cualquier celular.
const ICONS = {
  // Categorías
  accesorios,
  bebidas,
  belleza,
  calzado,
  comida,
  decoracion,
  detalles,
  flores,
  papeleria,
  postres,
  ropa,
  tecnologia,
  // Interfaz
  corazonVerde,
  correo,
  luna,
  sol,
  // Menú y accesos
  ajustes,
  favoritos,
  pedidos,
  persona,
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
