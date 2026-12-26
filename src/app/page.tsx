import { Suspense } from "react";
import Link from "next/link";
import { CATEGORY_ICONS, Icon3D } from "@/components/icon-3d";
import { ProductCard } from "@/components/product-card";
import { ProductGridSkeleton } from "@/components/product-grid-skeleton";
import { categoryOptions } from "@/lib/categories";
import { getProducts } from "@/lib/catalog";
import { SITE_NAME } from "@/lib/site";
import { EAGER_CARDS, PRODUCT_GRID } from "@/lib/ui";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 pt-6 sm:pt-8">
      <h1 className="sr-only">{SITE_NAME}: productos de emprendimientos universitarios</h1>

      <Suspense fallback={<CategoryTilesSkeleton />}>
        <CategoryTiles />
      </Suspense>

      <section className="mt-12">
        <SectionTitle title="Lo más pedido" href="/productos" link="Ver todo" />
        <Suspense fallback={<ProductGridSkeleton />}>
          <FeaturedProducts />
        </Suspense>
      </section>
    </main>
  );
}

const TILE_GRID = "grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-6";

async function CategoryTiles() {
  const products = await getProducts();
  const categories = categoryOptions(products);

  const tiles = [
    ...categories.map(({ label, icon }) => ({
      key: label,
      label,
      icon: CATEGORY_ICONS[icon],
      href: `/productos?category=${encodeURIComponent(label)}`,
    })),
    { key: "todo", label: "Todo", icon: "todo" as const, href: "/productos" },
    { key: "emprendimientos", label: "Tiendas", icon: "tienda" as const, href: "/emprendimientos" },
    { key: "vender", label: "Vende aquí", icon: "vender" as const, href: "/tienda" },
  ];

  return (
    <nav aria-label="Categorías" className={TILE_GRID}>
      {tiles.map((tile, i) => (
        <Link
          key={tile.key}
          href={tile.href}
          className="animate-rise group flex aspect-[5/6] sm:aspect-[9/10] flex-col items-center justify-center gap-2 rounded-[24px] bg-subtle p-3 text-center transition-colors hover:bg-primary-tint sm:gap-3"
          style={{ animationDelay: `${i * 50}ms` }}
        >
          <Icon3D
            name={tile.icon}
            className="h-12 w-12 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 motion-reduce:transition-none sm:h-[72px] sm:w-[72px]"
          />
          <span className="text-sm leading-tight text-foreground-soft transition-colors group-hover:text-primary sm:text-base">
            {tile.label}
          </span>
        </Link>
      ))}
    </nav>
  );
}

function CategoryTilesSkeleton() {
  return (
    <div className={TILE_GRID}>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="aspect-[5/6] sm:aspect-[9/10] animate-pulse rounded-[24px] bg-subtle" />
      ))}
    </div>
  );
}

function SectionTitle({ title, href, link }: { title: string; href: string; link: string }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 className="text-2xl font-extrabold sm:text-3xl">{title}</h2>
      <Link href={href} className="shrink-0 text-sm font-bold text-secondary hover:underline">
        {link} →
      </Link>
    </div>
  );
}

async function FeaturedProducts() {
  const products = await getProducts();

  if (products.length === 0) {
    return <p className="text-foreground-soft">Pronto vas a encontrar aquí los primeros productos.</p>;
  }

  return (
    <div className={PRODUCT_GRID}>
      {products.map((product, i) => (
        <ProductCard key={product.id} product={product} index={i} eager={i < EAGER_CARDS} />
      ))}
    </div>
  );
}
