"use client";

import { registerStore } from "@/app/tienda/actions";
import { Field, SubmitRow } from "@/components/store/form-bits";
import { useFormState } from "@/components/store/use-form-state";

/** Lo mínimo para pedir la aprobación; foto, historia y productos se cargan después. */
export function RegisterForm() {
  const { state, pending, onSubmit } = useFormState(registerStore);

  return (
    <form onSubmit={onSubmit} className="panel flex flex-col gap-5 rounded-[28px] p-6 sm:p-8">
      <Field label="Nombre de la tienda">
        <input name="name" required maxLength={80} className="field" />
      </Field>
      <Field label="¿Qué vendes?" hint="En una frase. Aparece debajo del nombre.">
        <input
          name="tagline"
          required
          maxLength={160}
          placeholder="Postres caseros por encargo"
          className="field"
        />
      </Field>
      <Field label="WhatsApp" hint="Aquí te llegan los pedidos. Será visible para los compradores.">
        <input name="whatsapp" required inputMode="tel" maxLength={20} placeholder="300 123 4567" className="field" />
      </Field>
      <SubmitRow pending={pending} message={state?.message} ok={state?.ok} label="Registrar mi tienda" />
    </form>
  );
}
