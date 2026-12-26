import Link from "next/link";
import { Icon3D, type IconName } from "@/components/icon-3d";

/** Acceso de los menús (cuenta, tienda, administración): ícono 3D, título, detalle y flecha. */
export function MenuCard({
  href,
  icon,
  title,
  description,
  badge = 0,
}: {
  href: string;
  icon: IconName;
  title: string;
  description: string;
  /** Cuántas cosas esperan atención; 0 no muestra nada. */
  badge?: number;
}) {
  return (
    <Link
      href={href}
      className="panel group flex items-center gap-4 rounded-[24px] p-5 transition-colors hover:border-primary"
    >
      <span className="relative flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-[20px] bg-subtle">
        <Icon3D
          name={icon}
          className="h-11 w-11 transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none"
        />
        {badge > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-yellow px-1.5 text-xs font-extrabold text-ink">
            {badge}
          </span>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-xl font-extrabold leading-tight">{title}</span>
        <span className="mt-0.5 block text-sm text-foreground-soft">{description}</span>
      </span>
      <span
        aria-hidden
        className="text-foreground-soft transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
      >
        →
      </span>
    </Link>
  );
}
