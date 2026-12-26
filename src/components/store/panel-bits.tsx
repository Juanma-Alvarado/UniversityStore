import Image from "next/image";
import Link from "next/link";
import { MenuCard } from "@/components/menu-card";

/** Piezas que comparten los paneles /tienda y /admin. */

export function BackLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className="mb-6 inline-block text-sm font-bold text-foreground-soft hover:text-primary">
      ← {children}
    </Link>
  );
}

export function PanelSkeleton() {
  return <div className="h-96 animate-pulse rounded-[28px] bg-surface" />;
}

export function OrdersLink({ href, open }: { href: string; open: number }) {
  return (
    <MenuCard
      href={href}
      icon="pedidos"
      title="Pedidos"
      badge={open}
      description={
        open === 0
          ? "No hay pedidos por atender."
          : `${open} ${open === 1 ? "pedido espera" : "pedidos esperan"} confirmación o entrega.`
      }
    />
  );
}

/** Foto cuadrada; sin foto, la inicial del nombre. */
export function Thumb({ src, name }: { src: string | null; name: string }) {
  return (
    <div
      aria-hidden
      className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-primary-tint font-display text-2xl font-extrabold text-primary"
    >
      {src ? <Image src={src} alt="" fill sizes="56px" className="object-cover" /> : name.charAt(0).toUpperCase()}
    </div>
  );
}
