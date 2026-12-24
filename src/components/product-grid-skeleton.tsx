import { PRODUCT_GRID } from "@/lib/ui";

export function ProductGridSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className={PRODUCT_GRID}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex animate-pulse flex-col gap-2">
          <div className="aspect-square w-full rounded-[20px] bg-subtle" />
          <div className="h-4 w-1/3 rounded bg-subtle" />
          <div className="h-3.5 w-3/4 rounded bg-subtle" />
          <div className="h-3 w-1/2 rounded bg-subtle" />
        </div>
      ))}
    </div>
  );
}
