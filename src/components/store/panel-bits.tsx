import Image from "next/image";
import Link from "next/link";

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
    <Link href={href} className="panel flex items-center gap-4 rounded-[24px] p-5 transition-colors hover:border-primary">
      <span
        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-display text-2xl font-extrabold ${
          open > 0 ? "bg-yellow text-ink" : "bg-primary-tint text-primary"
        }`}
      >
        {open}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-display text-xl font-extrabold">Pedidos</p>
        <p className="text-sm text-foreground-soft">
          {open === 0
            ? "No hay pedidos por atender."
            : `${open} ${open === 1 ? "pedido espera" : "pedidos esperan"} confirmación o entrega.`}
        </p>
      </div>
      <span aria-hidden className="text-foreground-soft">→</span>
    </Link>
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
