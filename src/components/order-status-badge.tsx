import type { OrderStatus } from "@/lib/orders";

const STYLES: Record<OrderStatus, { label: string; className: string }> = {
  requested: { label: "Por confirmar", className: "bg-yellow text-ink" },
  confirmed: { label: "Confirmado", className: "bg-secondary/15 text-secondary" },
  paid: { label: "Pagado", className: "bg-primary-tint text-primary" },
  delivered: { label: "Entregado", className: "bg-primary text-white" },
  cancelled: { label: "Cancelado", className: "bg-background text-foreground-soft" },
  refunded: { label: "Reembolsado", className: "bg-background text-foreground-soft" },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { label, className } = STYLES[status];
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-wide ${className}`}>
      {label}
    </span>
  );
}
