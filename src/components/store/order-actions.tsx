"use client";

import { useState, useTransition } from "react";
import { setOrderStatus } from "@/lib/actions/order-status";
import type { OrderStatus } from "@/lib/orders";

type Target = "confirmed" | "delivered" | "cancelled";

const NEXT_STEP: Partial<Record<OrderStatus, { target: Target; label: string; hint: string }>> = {
  requested: {
    target: "confirmed",
    label: "Confirmar pedido",
    hint: "Cuando ya acordaron pago y entrega. Descuenta el stock.",
  },
  confirmed: { target: "delivered", label: "Marcar entregado", hint: "" },
  paid: { target: "delivered", label: "Marcar entregado", hint: "" },
};

/** Botones para avanzar o cancelar un pedido. Cancelar pide confirmación (sin ventanas emergentes). */
export function OrderActions({ orderId, status }: { orderId: string; status: OrderStatus }) {
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const next = NEXT_STEP[status];
  const canCancel = status === "requested" || status === "confirmed";
  if (!next && !canCancel) return null;

  function run(target: Target) {
    setError("");
    startTransition(async () => {
      const result = await setOrderStatus(orderId, target);
      if (result && !result.ok) setError(result.message);
      setConfirmingCancel(false);
    });
  }

  if (confirmingCancel) {
    return (
      <div className="flex flex-col gap-2 rounded-2xl border border-red-500/40 bg-red-500/5 p-4">
        <p className="text-sm font-semibold">
          ¿Cancelar este pedido?
          {status === "confirmed" && " Las unidades vuelven al stock."} No se puede deshacer.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={pending}
            onClick={() => run("cancelled")}
            className="rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60"
          >
            {pending ? "Cancelando…" : "Sí, cancelar pedido"}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => setConfirmingCancel(false)}
            className="rounded-full border border-line px-5 py-2.5 text-sm font-bold"
          >
            Volver
          </button>
        </div>
        {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {next && (
          <button
            type="button"
            disabled={pending}
            onClick={() => run(next.target)}
            className="rounded-full bg-primary px-5 py-2.5 text-sm font-extrabold text-white shadow-glow transition-transform hover:scale-[1.03] disabled:opacity-60"
          >
            {pending ? "Guardando…" : next.label}
          </button>
        )}
        {canCancel && (
          <button
            type="button"
            disabled={pending}
            onClick={() => setConfirmingCancel(true)}
            className="rounded-full border border-line px-5 py-2.5 text-sm font-bold text-foreground-soft transition-colors hover:border-red-500 hover:text-red-600 disabled:opacity-60"
          >
            Cancelar
          </button>
        )}
      </div>
      {next?.hint && <p className="text-xs text-foreground-soft">{next.hint}</p>}
      {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
    </div>
  );
}
