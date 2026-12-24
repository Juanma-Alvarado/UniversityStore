"use client";

import type { MouseEvent } from "react";
import { useCart } from "@/lib/cart-context";
import type { Product } from "@/lib/products";

/** "+" verde de agregado rápido, con borde del color del fondo para que se separe de la foto. */
export function QuickAddButton({ product, className = "" }: { product: Product; className?: string }) {
  const { addItem } = useCart();
  const soldOut = !product.made_to_order && product.stock <= 0;

  function handleClick(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (soldOut) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        currency: product.currency,
        imageUrl: product.image_url,
        maxQuantity: product.made_to_order ? null : product.stock,
      },
      1,
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={soldOut}
      aria-label={`Agregar ${product.name} al carrito`}
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[3px] border-background bg-primary text-white transition-transform hover:scale-110 active:scale-95 disabled:bg-foreground-soft disabled:text-background ${className}`}
    >
      <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="h-5 w-5">
        <path d="M12 5v14M5 12h14" />
      </svg>
    </button>
  );
}
