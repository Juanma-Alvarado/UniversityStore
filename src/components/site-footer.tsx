import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line py-8 text-sm text-foreground-soft">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-3 px-5 sm:flex-row sm:justify-between">
        <p>
          Hecho con 💚 por estudiantes ·{" "}
          <span className="font-display font-extrabold text-primary">{SITE_NAME}</span>
        </p>
        <nav aria-label="Secciones" className="flex gap-5 font-bold">
          <Link href="/productos" className="hover:text-foreground">
            Productos
          </Link>
          <Link href="/emprendimientos" className="hover:text-foreground">
            Emprendimientos
          </Link>
          <Link href="/pedidos" className="hover:text-foreground">
            Mis pedidos
          </Link>
        </nav>
      </div>
    </footer>
  );
}
