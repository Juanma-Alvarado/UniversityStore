"use client";

import { useEffect, useState } from "react";
import { Icon3D } from "@/components/icon-3d";

type Theme = "light" | "dark";

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    // localStorage no existe en el server: se lee después del mount. Sin
    // elección guardada el sitio es claro (fondo blanco), aunque el sistema esté en oscuro.
    if (localStorage.getItem("theme") === "dark") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTheme("dark");
    }
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(next);
    localStorage.setItem("theme", next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Cambiar entre modo claro y oscuro"
      className="flex h-11 w-11 items-center justify-center rounded-full bg-subtle text-lg transition-colors hover:bg-primary-tint"
    >
      <Icon3D name={theme === "dark" ? "sol" : "luna"} className="h-6 w-6" />
    </button>
  );
}
