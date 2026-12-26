"use client";

import { useState, useTransition } from "react";
import { linkVentureOwner, setVentureStatus } from "@/app/admin/actions";
import { useFormState } from "@/components/store/use-form-state";
import type { VentureStatus } from "@/lib/ventures";

const SECONDARY =
  "rounded-full border border-line px-5 py-2.5 text-sm font-bold text-foreground-soft transition-colors hover:border-red-500 hover:text-red-600 disabled:opacity-60";

export function VentureStatusControls({ id, status }: { id: string; status: VentureStatus }) {
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function run(target: "approved" | "suspended") {
    setError("");
    startTransition(async () => {
      const result = await setVentureStatus(id, target);
      if (result && !result.ok) setError(result.message);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status !== "approved" && (
        <button
          type="button"
          disabled={pending}
          onClick={() => run("approved")}
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-extrabold text-white shadow-glow transition-transform hover:scale-[1.03] disabled:opacity-60"
        >
          {status === "pending" ? "Aprobar" : "Reactivar"}
        </button>
      )}
      {status !== "suspended" && (
        <button type="button" disabled={pending} onClick={() => run("suspended")} className={SECONDARY}>
          {status === "pending" ? "Rechazar" : "Suspender"}
        </button>
      )}
      {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
    </div>
  );
}

/** Para tiendas cargadas antes de que existieran las cuentas. */
export function LinkOwnerForm({ id }: { id: string }) {
  const { state, pending, onSubmit } = useFormState(linkVentureOwner.bind(null, id));

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-2">
      <input
        name="email"
        type="email"
        required
        aria-label="Correo de la cuenta de la tienda"
        placeholder="correo de su cuenta"
        className="field min-w-0 flex-1 py-2 text-sm sm:w-60 sm:flex-none"
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full border border-line px-5 py-2.5 text-sm font-bold transition-colors hover:border-primary disabled:opacity-60"
      >
        {pending ? "Vinculando…" : "Vincular cuenta"}
      </button>
      {state && !state.ok && <p className="w-full text-sm font-semibold text-red-600">{state.message}</p>}
    </form>
  );
}
