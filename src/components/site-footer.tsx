import Link from "next/link";
import { Icon3D } from "@/components/icon-3d";
import { SITE_NAME } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line py-8 text-sm text-foreground-soft">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-3 px-5 sm:flex-row sm:justify-between">
        <p>
          Hecho con <Icon3D name="corazonVerde" className="inline h-4 w-4 align-[-3px]" /> por estudiantes ·{" "}
          <span className="font-display font-extrabold text-primary">{SITE_NAME}</span> ·{" "}
          <a href="https://icons8.com" target="_blank" rel="noopener" className="underline hover:text-foreground">
            Íconos de Icons8
          </a>
        </p>
        <nav aria-label="Secciones" className="flex flex-wrap justify-center gap-x-5 gap-y-2 font-bold">
          <Link href="/productos" className="hover:text-foreground">
            Productos
          </Link>
          <Link href="/emprendimientos" className="hover:text-foreground">
            Emprendimientos
          </Link>
          <Link href="/pedidos" className="hover:text-foreground">
            Mis pedidos
          </Link>
          <Link href="/tienda" className="text-primary hover:text-foreground">
            Vende en {SITE_NAME}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
