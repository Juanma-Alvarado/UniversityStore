import Link from "next/link";
import { Icon3D } from "@/components/icon-3d";
import { DEVELOPER, SITE_NAME } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line py-8 text-sm text-foreground-soft">
      <div className="mx-auto w-full max-w-6xl px-5">
        <section className="mb-8 flex flex-col items-center gap-5 rounded-[28px] bg-primary-tint p-6 text-center sm:flex-row sm:justify-between sm:px-8 sm:text-left">
          <div>
            <h2 className="font-display text-xl font-extrabold leading-tight text-foreground sm:text-2xl">
              ¿Quieres una página web para tu empresa?
            </h2>
            <p className="mt-1 text-base">Yo hice esta. Escríbeme y hacemos la tuya.</p>
          </div>
          <a
            href={DEVELOPER.contact}
            target="_blank"
            rel="noopener"
            className="shrink-0 rounded-full bg-primary px-6 py-3 text-base font-bold text-white transition-transform hover:-translate-y-0.5"
          >
            Quiero mi página
          </a>
        </section>

        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
          <p className="text-center">
            Hecho con <Icon3D name="corazonVerde" className="inline h-4 w-4 align-[-3px]" /> por{" "}
            <span className="font-bold text-foreground">{DEVELOPER.name}</span> ·{" "}
            <a
              href={DEVELOPER.github}
              target="_blank"
              rel="noopener"
              className="font-bold text-primary hover:text-foreground"
            >
              GitHub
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
      </div>
    </footer>
  );
}
