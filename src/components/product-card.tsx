import Image from "next/image";
import Link from "next/link";
import { FavoriteButton } from "@/components/favorite-button";
import { QuickAddButton } from "@/components/quick-add-button";
import { formatPrice, type Product } from "@/lib/products";
import { SITE_NAME } from "@/lib/site";

/**
 * Card de vitrina: foto, "+" verde en la esquina, precio, nombre y quién lo hace.
 * `index` activa la entrada escalonada (home, emprendimientos). En /productos no
 * se pasa: ahí las cards ya se animan con View Transitions al filtrar.
 * `eager`: la foto se ve al abrir la página, así que no espera a la carga diferida.
 */
export function ProductCard({
  product,
  index,
  eager = false,
}: {
  product: Product;
  index?: number;
  eager?: boolean;
}) {
  const availabilityBadge = product.made_to_order
    ? "Por pedido"
    : product.stock > 0
      ? null
      : "Agotado";

  return (
    <article
      className={`group relative flex flex-col ${index !== undefined ? "animate-rise" : ""}`}
      style={index !== undefined ? { animationDelay: `${index * 40}ms` } : undefined}
    >
      <Link href={`/productos/${product.slug}`} className="flex flex-col gap-1">
        <div className="relative mb-2 aspect-square w-full overflow-hidden rounded-[20px] bg-subtle">
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              sizes="(min-width: 1152px) 210px, (min-width: 1024px) 19vw, (min-width: 640px) 31vw, 46vw"
              loading={eager ? "eager" : "lazy"}
              fetchPriority={eager ? "high" : "auto"}
              className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
            />
          ) : null}
        </div>
        <span className="font-display text-lg font-extrabold leading-none tracking-tight">
          {formatPrice(product.price, product.currency)}
        </span>
        {availabilityBadge && (
          <span
            className={`w-fit px-1.5 py-0.5 text-xs font-extrabold ${
              availabilityBadge === "Agotado" ? "bg-subtle text-foreground-soft" : "bg-yellow text-ink"
            }`}
          >
            {availabilityBadge}
          </span>
        )}
        <h3 className="line-clamp-2 text-sm leading-snug">{product.name}</h3>
        {product.venture !== undefined && <MadeByLine venture={product.venture} />}
      </Link>

      <FavoriteButton
        productId={product.id}
        productName={product.name}
        className="absolute left-2 top-2"
      />
      <QuickAddButton product={product} className="absolute -right-2 -top-2" />
    </article>
  );
}

/** Foto redonda y nombre del emprendimiento; los productos propios van a nombre de la tienda. */
function MadeByLine({ venture }: { venture: Product["venture"] }) {
  return (
    <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs font-bold">
      <span className="relative flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-[10px] font-extrabold text-white">
        {venture?.image_url ? (
          <Image src={venture.image_url} alt="" fill sizes="20px" className="object-cover" />
        ) : (
          (venture?.name ?? SITE_NAME).charAt(0)
        )}
      </span>
      <span className="truncate">{venture?.name ?? SITE_NAME}</span>
    </span>
  );
}
