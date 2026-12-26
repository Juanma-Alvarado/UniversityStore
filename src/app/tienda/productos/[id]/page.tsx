import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteProduct } from "@/app/tienda/actions";
import { DeleteButton } from "@/components/store/delete-button";
import { BackLink, PanelSkeleton } from "@/components/store/panel-bits";
import { ProductForm } from "@/components/store/product-form";
import { getProducts } from "@/lib/catalog";
import { getStoreProducts, requireStore } from "@/lib/store";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Producto" };

export default function StoreProductPage({ params }: Props) {
  return (
    <>
      <BackLink href="/tienda">Mi tienda</BackLink>
      <Suspense fallback={<PanelSkeleton />}>
        <Editor params={params} />
      </Suspense>
    </>
  );
}

async function Editor({ params }: Props) {
  const { id } = await params;
  const { store } = await requireStore(`/tienda/productos/${id}`);
  const [own, all] = await Promise.all([getStoreProducts(store.id), getProducts()]);

  const isNew = id === "nuevo";
  const product = isNew ? null : (own.find((p) => p.id === id) ?? null);
  if (!isNew && !product) notFound();

  // Sugiere las categorías que ya usa la tienda entera, para que no se repitan con otro nombre.
  const categories = Array.from(new Set([...all, ...own].map((p) => p.category))).sort();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="page-title">
        {isNew ? "Nuevo" : "Editar"} <span className="text-primary">producto</span>
      </h1>
      {product && store.status === "approved" && (
        <Link href={`/productos/${product.slug}`} className="w-fit text-sm font-bold text-secondary hover:underline">
          Ver en la tienda →
        </Link>
      )}
      <ProductForm storeId={store.id} product={product} categories={categories} />
      {product && (
        <DeleteButton
          label="Eliminar producto"
          warning={`¿Eliminar "${product.name}"? También se borran sus favoritos y reseñas. Los pedidos ya hechos conservan el nombre y el precio. No se puede deshacer.`}
          onDelete={deleteProduct.bind(null, product.id)}
        />
      )}
    </div>
  );
}
