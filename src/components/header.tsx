"use client";

import { Suspense } from "react";
import Link from "next/link";
import { AccountButton } from "@/components/account-button";
import { SearchBar, SearchBarFallback } from "@/components/search-bar";
import { ThemeToggle } from "@/components/theme-toggle";
import { useCart } from "@/lib/cart-context";

/**
 * Escritorio: cuenta · logo · buscador · tema · carrito, en una fila.
 * Móvil: logo y botones arriba, buscador a todo el ancho debajo.
 */
export function Header() {
  const { count } = useCart();

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-background/95 backdrop-blur-xl">
      <nav className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-2.5 px-5 py-3 md:flex-nowrap md:gap-5">
        <div className="order-2 md:order-1">
          <AccountButton />
        </div>
        <Link
          href="/"
          className="order-1 mr-auto font-display text-xl font-extrabold tracking-tight md:order-2 md:mr-0"
        >
          <span className="text-primary">University</span>Store
        </Link>
        <div className="order-5 w-full md:order-3 md:w-auto md:flex-1">
          <Suspense fallback={<SearchBarFallback />}>
            <SearchBar />
          </Suspense>
        </div>
        <div className="order-3 md:order-4">
          <ThemeToggle />
        </div>
        <Link
          href="/carrito"
          aria-label={count > 0 ? `Ver carrito, ${count} productos` : "Ver carrito"}
          className="order-4 flex h-11 items-center gap-2 rounded-full bg-primary px-4 text-sm font-extrabold text-white transition-colors hover:bg-primary-press md:order-5"
        >
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            <circle cx="9" cy="20" r="1.4" />
            <circle cx="18" cy="20" r="1.4" />
            <path d="M2.5 3.5h2.6l2.3 11.2a1.6 1.6 0 0 0 1.6 1.3h8.6a1.6 1.6 0 0 0 1.6-1.2l1.6-6.8H6.1" />
          </svg>
          <span className="hidden whitespace-nowrap sm:inline">Ver carrito</span>
          {count > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-yellow px-1 text-xs font-extrabold text-ink">
              {count}
            </span>
          )}
        </Link>
      </nav>
    </header>
  );
}
