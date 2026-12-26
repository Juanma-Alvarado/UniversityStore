"use client";

import { useState } from "react";
import { saveProduct } from "@/app/tienda/actions";
import { Field, SubmitRow } from "@/components/store/form-bits";
import { ImageUpload } from "@/components/store/image-upload";
import { useFormState } from "@/components/store/use-form-state";
import { CATEGORY_GROUPS } from "@/lib/categories";
import type { Product } from "@/lib/products";

export function ProductForm({
  storeId,
  product,
}: {
  storeId: string;
  product: Product | null;
}) {
  const { state, pending, onSubmit } = useFormState(saveProduct);
  const [madeToOrder, setMadeToOrder] = useState(product?.made_to_order ?? true);

  return (
    <form onSubmit={onSubmit} className="panel flex flex-col gap-5 rounded-[28px] p-6 sm:p-8">
      {product && <input type="hidden" name="id" value={product.id} />}

      <ImageUpload folder={storeId} initialUrl={product?.image_url ?? null} />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nombre">
          <input name="name" required maxLength={120} defaultValue={product?.name} className="field" />
        </Field>
        <Field label="Precio (COP)" hint="Solo números, sin puntos: 50000">
          <input
            name="price"
            required
            inputMode="numeric"
            pattern="[0-9.]*"
            defaultValue={product ? String(Math.round(product.price)) : ""}
            className="field"
          />
        </Field>
        <Field label="Categoría">
          <select name="category" required defaultValue={product?.category ?? ""} className="field">
            <option value="" disabled>
              Elige una
            </option>
            {CATEGORY_GROUPS.map(([group, categories]) => (
              <optgroup key={group} label={group}>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Descripción">
        <textarea
          name="description"
          rows={4}
          maxLength={2000}
          defaultValue={product?.description}
          className="field resize-y"
        />
      </Field>

      <div className="flex flex-wrap items-end gap-5">
        <label className="flex items-center gap-2.5 text-sm font-bold">
          <input
            type="checkbox"
            name="made_to_order"
            checked={madeToOrder}
            onChange={(e) => setMadeToOrder(e.target.checked)}
            className="h-5 w-5 accent-[var(--primary)]"
          />
          Se hace por pedido
        </label>
        {!madeToOrder && (
          <Field label="Unidades disponibles">
            <input
              name="stock"
              type="number"
              min={0}
              defaultValue={product?.stock ?? 0}
              className="field w-36"
            />
          </Field>
        )}
      </div>

      <SubmitRow pending={pending} message={state?.message} ok={state?.ok} />
    </form>
  );
}
