"use client";

import Form from "next/form";
import { usePathname, useSearchParams } from "next/navigation";

const BAR =
  "flex h-12 w-full items-center gap-3 rounded-full bg-subtle px-5 transition-shadow focus-within:shadow-[0_0_0_3px_color-mix(in_oklab,var(--primary)_35%,transparent)]";

function SearchIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      className="h-5 w-5 shrink-0"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

/** Buscador del header: lleva a /productos?q=… (navegación del lado del cliente con next/form). */
export function SearchBar() {
  const pathname = usePathname();
  const params = useSearchParams();
  // Fuera del catálogo el campo arranca vacío; dentro muestra lo que se buscó.
  const current = pathname === "/productos" ? (params.get("q") ?? "") : "";

  return (
    <Form action="/productos" role="search" className={BAR}>
      <SearchIcon />
      <input
        key={current}
        type="search"
        name="q"
        defaultValue={current}
        placeholder="Buscar productos o emprendimientos"
        aria-label="Buscar productos o emprendimientos"
        className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-foreground-soft"
      />
    </Form>
  );
}

/** Mismo aspecto mientras se resuelven los search params. */
export function SearchBarFallback() {
  return (
    <div className={BAR}>
      <SearchIcon />
      <span className="text-[15px] text-foreground-soft">Buscar productos o emprendimientos</span>
    </div>
  );
}
