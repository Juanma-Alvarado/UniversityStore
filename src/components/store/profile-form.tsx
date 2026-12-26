"use client";

import { saveProfile } from "@/app/tienda/actions";
import { Field, SubmitRow } from "@/components/store/form-bits";
import { ImageUpload } from "@/components/store/image-upload";
import { useFormState } from "@/components/store/use-form-state";
import type { Venture } from "@/lib/ventures";

export function StoreProfileForm({ store }: { store: Venture }) {
  const { state, pending, onSubmit } = useFormState(saveProfile);

  return (
    <form onSubmit={onSubmit} className="panel flex flex-col gap-5 rounded-[28px] p-6 sm:p-8">
      <ImageUpload folder={store.id} initialUrl={store.image_url} />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nombre">
          <input name="name" required maxLength={80} defaultValue={store.name} className="field" />
        </Field>
        <Field label="WhatsApp" hint="Aquí te llegan los pedidos. Ej: 300 123 4567">
          <input
            name="whatsapp"
            required
            inputMode="tel"
            maxLength={20}
            defaultValue={store.whatsapp ?? ""}
            className="field"
          />
        </Field>
        <Field label="Instagram (opcional)" hint="Sin @">
          <input name="instagram" maxLength={60} defaultValue={store.instagram ?? ""} className="field" />
        </Field>
      </div>

      <Field label="¿Qué vendes?" hint="En una frase. Aparece debajo del nombre.">
        <input name="tagline" required maxLength={160} defaultValue={store.tagline} className="field" />
      </Field>

      <Field label="Tu historia (opcional)" hint="Quiénes son y cómo trabajan. Separa los párrafos con una línea en blanco.">
        <textarea name="story" rows={8} maxLength={5000} defaultValue={store.story} className="field resize-y" />
      </Field>

      <SubmitRow pending={pending} message={state?.message} ok={state?.ok} />
    </form>
  );
}
