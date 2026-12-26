import { Suspense } from "react";
import { CategoryCatalog } from "@/components/category-catalog";
import { ProductCard } from "@/components/product-card";
import { ProductGridSkeleton } from "@/components/product-grid-skeleton";
import { categoryOptions } from "@/lib/categories";
import { getProducts } from "@/lib/catalog";
import { EAGER_CARDS } from "@/lib/ui";

export const metadata = {
  title: "Productos",
  description: "Todo lo que vendemos, en un solo lugar.",
};

type Props = { searchParams: Promise<{ category?: string; q?: string }> };

export default function ProductosPage({ searchParams }: Props) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 pt-10 sm:pt-14">
      <h1 className="animate-rise mb-8 text-5xl font-extrabold tracking-tight sm:text-6xl">
        Todos los <span className="text-primary">productos</span>
      </h1>
      <Suspense fallback={<ProductGridSkeleton />}>
        <Catalog searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

// Las cards se renderizan en el servidor y viajan como nodos ya armados; el
// filtro por categoría (y su animación) vive en CategoryCatalog, en el cliente.
async function Catalog({ searchParams }: Props) {
  // Primero los productos: así quedan guardados con la parte estática de la página.
  const products = await getProducts();
  // CategoryCatalog lee la URL en el cliente. Esperarla aquí hace que esta parte se
  // arme en cada visita, ya filtrada y con las fotos en el HTML; sin esto solo
  // llegaría el esqueleto y las fotos esperarían a que cargue el JavaScript.
  await searchParams;
  const categories = categoryOptions(products).map((c) => c.label);

  return (
    <CategoryCatalog
      categories={categories}
      items={products.map((product, i) => ({
        id: product.id,
        category: product.category,
        search: [product.name, product.category, product.description, product.venture?.name ?? ""].join(" "),
        card: <ProductCard product={product} eager={i < EAGER_CARDS} />,
      }))}
    />
  );
}
