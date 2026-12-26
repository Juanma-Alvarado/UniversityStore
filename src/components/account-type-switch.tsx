import Link from "next/link";
import { Icon3D, type IconName } from "@/components/icon-3d";

type AccountType = "customer" | "store";

const OPTIONS: { type: AccountType; href: string; icon: IconName; title: string; detail: string }[] = [
  { type: "customer", href: "/ingresar", icon: "persona", title: "Soy cliente", detail: "Quiero comprar" },
  { type: "store", href: "/tienda/ingresar", icon: "tienda", title: "Soy tienda", detail: "Quiero vender" },
];

/** Primera decisión al ingresar: persona o tienda. Cada una tiene su propia página. */
export function AccountTypeSwitch({ active }: { active: AccountType }) {
  return (
    <nav aria-label="¿Cómo quieres entrar?" className="mb-5 grid grid-cols-2 gap-3">
      {OPTIONS.map((option) => {
        const selected = option.type === active;
        return (
          <Link
            key={option.type}
            href={option.href}
            replace
            aria-current={selected ? "page" : undefined}
            className={`relative flex flex-col items-center gap-2 rounded-[24px] border-2 px-3 py-5 text-center transition-colors ${
              selected ? "border-primary bg-primary-tint" : "border-transparent bg-subtle hover:border-primary/40"
            }`}
          >
            {selected && (
              <span
                aria-hidden
                className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-extrabold text-white"
              >
                ✓
              </span>
            )}
            <Icon3D name={option.icon} className="h-16 w-16" />
            <span>
              <span className="block font-display text-xl font-extrabold leading-tight">{option.title}</span>
              <span className="block text-sm text-foreground-soft">{option.detail}</span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
