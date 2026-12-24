"use client";

import Link from "next/link";
import { displayNameOf, useAuth } from "@/lib/auth-context";

const PILL =
  "flex h-11 items-center gap-2 rounded-full bg-subtle px-3 text-sm font-bold transition-colors hover:bg-primary-tint sm:px-4";

/** "Ingresar" sin sesión; con sesión, la inicial y "Mi cuenta". En móvil queda solo el ícono. */
export function AccountButton() {
  const { user, ready } = useAuth();

  if (!ready) {
    return <span className={`${PILL} w-11 sm:w-28`} aria-hidden />;
  }

  if (!user) {
    return (
      <Link href="/ingresar" aria-label="Ingresar" className={PILL}>
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          className="h-5 w-5"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
        </svg>
        <span className="hidden sm:inline">Ingresar</span>
      </Link>
    );
  }

  const initial = displayNameOf(user).charAt(0).toUpperCase() || "?";

  return (
    <Link href="/cuenta" aria-label="Mi cuenta" className={`${PILL} pl-1.5 sm:pl-1.5`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-yellow font-display font-extrabold text-ink">
        {initial}
      </span>
      <span className="hidden sm:inline">Mi cuenta</span>
    </Link>
  );
}
