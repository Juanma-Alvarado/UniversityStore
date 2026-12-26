import { Suspense } from "react";
import { AccountTypeSwitch } from "@/components/account-type-switch";
import { AuthForm } from "@/components/auth-form";

export const metadata = {
  title: "Ingreso de tiendas",
  description: "Entra a tu tienda o registra tu emprendimiento.",
};

export default function TiendaIngresarPage() {
  return (
    <div className="mx-auto w-full max-w-md">
      <AccountTypeSwitch active="store" />
      <Suspense fallback={<div className="h-96 animate-pulse rounded-[28px] bg-surface" />}>
        <AuthForm variant="store" />
      </Suspense>
    </div>
  );
}
