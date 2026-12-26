import { Suspense } from "react";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";

export const metadata = {
  title: "Ingreso de tiendas",
  description: "Entra a tu tienda o registra tu emprendimiento.",
};

export default function TiendaIngresarPage() {
  return (
    <div className="mx-auto w-full max-w-md">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-[28px] bg-surface" />}>
        <AuthForm variant="store" />
      </Suspense>
      <p className="mt-6 text-center text-sm text-foreground-soft">
        ¿Vienes a comprar?{" "}
        <Link href="/ingresar" className="font-bold text-secondary hover:underline">
          Ingresa como cliente
        </Link>
      </p>
    </div>
  );
}
