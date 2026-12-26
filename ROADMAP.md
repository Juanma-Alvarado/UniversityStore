# UniversityStore — Guía del proyecto

> Concepto visual de la dirección de diseño actual: https://claude.ai/code/artifact/6ba03b11-5106-4725-bb40-e36b5c569636

El marketplace de los emprendimientos universitarios — pero empieza como tienda personal antes de convertirse en plataforma.

## Decisión de stack

**Código a medida desde el día 1 (Next.js + Supabase), no Webflow.** El combo Webflow + GSAP + Three.js + Lenis + Blender + Barba.js es el estándar de agencia para sitios de marca, pero Webflow Ecommerce está pensado para una sola tienda: no tiene cuentas de vendedor, dashboards ni reparto de pagos entre emprendimientos, y el CMS tiene techo de ítems. Como la visión final es multi-vendedor, mejor construir una sola vez en código y portar el mismo ADN visual a React.

| Rol | Herramienta | Nota |
|---|---|---|
| Frontend | Next.js + Tailwind | Rutas, SEO y rendimiento de fábrica |
| Animación | GSAP + ScrollTrigger | Se mantiene igual |
| 3D / WebGL | Three.js (React Three Fiber) | Descartado por ahora — una foto de producto con GSAP cumple el mismo rol para el hero |
| Scroll suave | Lenis | Se mantiene igual, integración oficial con GSAP |
| Modelado 3D | Blender → glTF/GLB | Descartado por ahora, ver nota de arriba |
| Transiciones de página | View Transitions API | Reemplaza a Barba.js (pensado para vanilla JS) |
| Datos + cuentas | Supabase | Postgres + Auth + Storage, escala a multi-vendedor sin migrar |
| Pagos | Wompi (COP) | PSE, tarjetas y Nequi con checkout alojado. Stripe se descartó: no opera en Colombia ni tiene PSE. Para el split de la Fase 3 evaluar Wompi vs Mercado Pago |
| Hosting | Vercel | Soporte nativo de Next.js |

## Dirección de diseño

Primera versión (descartada): fondo oscuro, acento lima + violeta eléctrico, tipografía Unbounded + Hanken Grotesk + Space Mono — inspirada en landonorris.com. No convenció: se sentía a sitio editorial de agencia, no a app comercial.

Dirección actual, inspirada en apps como Rappi: color dominante vibrante (no un acento tímido), esquinas muy redondeadas, cards foto-céntricas con badges flotantes, botones píldora, tono informal. Se adapta la paleta (no se copia): verde en vez de naranja, con amarillo como secundario.

- **Verde** `#17B35B` (dark: `#1FCB6E`) · **Amarillo** `#FFC527` (dark: `#DCB75E`) · fondo **blanco** `#FFFFFF` con tinta `#181511` en modo claro, `#121212`/`#F5F3EF` en oscuro · gris claro `--subtle` (`#F4F4F2`) para tarjetas de categoría, buscador y botones del header
- Tipografía: **Archivo** (titulares extra gruesos y apretados) + **Instrument Sans** (cuerpo). Reemplazó a Baloo 2 + Plus Jakarta Sans en el rediseño de nov-2026 — sin monoespaciada en ningún lado
- Organización tipo app de domicilios (dic-2026): header con Ingresar · logo · buscador · carrito; la home arranca con una fila de categorías en tarjetas grandes (ícono + nombre, más "Todo", "Tiendas" y "Vende aquí") y sigue con la vitrina "Lo más pedido". Se quitaron el hero y la sección "Detrás de cada producto" de la home, y las luces de fondo (manchas de color en movimiento) — el fondo queda blanco liso
- Modo claro por defecto (aunque el sistema esté en oscuro); el oscuro se elige con el botón y queda en localStorage
- Card de producto: foto cuadrada con esquinas redondeadas, "+" verde en la esquina superior derecha (agregado rápido), corazón de favoritos, precio grande, etiqueta amarilla "Por pedido" (gris si "Agotado"), nombre y foto redonda + nombre del emprendimiento (o de la tienda en los productos propios). Grilla angosta alineada a la izquierda (`PRODUCT_GRID` en `src/lib/ui.ts`)
- Categorías en `src/lib/categories.ts`: lista fija de la que eligen las tiendas. Se muestran por separado mientras haya hasta 6 en uso; con más, se agrupan solas ("Comida y bebidas"). El calzado va en "Ropa"
- Buscador: `/productos?q=…` filtra en el cliente por nombre, categoría, descripción y emprendimiento (sin tildes, "camisetas" encuentra "camiseta"); se combina con el filtro de categoría
- Íconos 3D a color (Icons8 y Fluent Emoji; ver `CREDITOS.md` por la licencia) en `src/assets/icons`, con `Icon3D`. No usar emojis: cambian según el celular
- Motion: entrada `animate-rise` (escalonada en tarjetas y cards), zoom suave de la foto al pasar el mouse; todo se apaga con "reducir movimiento". Scroll suave con Lenis en todo el sitio

## Fases

### Fase 0 — Fundamentos (ahora)
- Cerrar paleta y tipografía definitivas
- Setup Next.js + Tailwind + Supabase en este repo
- Hero animado (GSAP + Lenis) con foto de producto en vez de modelo 3D
- Wireframes de Home, producto, carrito y checkout

### Fase 1 — Tienda personal (MVP)
Funcionalidades: catálogo (listado + detalle), carrito, checkout real (empezó con Stripe, hoy Wompi en COP), mobile-first, SEO básico.
Diseño: hero 3D interactivo, grid de productos con hover, checkout simple sin sacrificar conversión.

### Fase 2 — Comunidad y descubrimiento (funcionalidad completa)
Funcionalidades: cuentas de usuario (favoritos/historial), reviews, categorías/tags. (Newsletter descartado por ahora.)

Hecho:
- Cuentas con Supabase Auth (email + contraseña), tabla `profiles` con nombre visible, página `/cuenta`, sesión refrescada por `src/proxy.ts`
- Categorías con filtro en el catálogo (heredado de Fase 1)
- Favoritos: tabla `favorites` con RLS por usuario, corazón en cada card y en el detalle (optimista), página `/favoritos` enlazada desde `/cuenta`
- Reseñas: tabla `reviews` (una por usuario y producto, 1–5 estrellas + comentario opcional), promedio y listado en el detalle del producto, alta/edición/borrado con Server Actions. Por ahora puede opinar cualquier usuario logueado; cuando exista el historial de pedidos se puede limitar a quienes compraron

- Historial de pedidos: tablas `orders` + `order_items` (nombre y precio congelados al comprar). El pedido nace `pending` al tocar "Finalizar compra" (`create_pending_order`, precios leídos de la base) y su id es la referencia de Wompi. Se confirma por dos vías idempotentes que llaman a `apply_payment_result`: el evento firmado `transaction.updated` en `/api/wompi/events` y la página de retorno `/carrito/exito` (verifica que la transacción sea de nuestro comercio). Al pagarse descuenta stock de lo que no es por encargo. Página `/pedidos` enlazada desde `/cuenta`. Comprar sin cuenta sigue permitido

Falta: probar una compra de punta a punta en el sandbox de Wompi — **en pausa** (Wompi no se va a usar de momento; el código queda listo pero sin llaves).
Diseño: contenido "detrás del emprendimiento", transiciones fluidas entre categorías.

- Transiciones entre categorías (hecho): en `/productos` el filtro corre en el cliente (`CategoryCatalog`) y cambia la URL con `pushState`, sin ir al servidor. Con `<ViewTransition>` de React las cards que salen se achican, las que entran aparecen con rebote y las que se quedan se deslizan; el fondo del chip activo es una píldora que se desliza entre chips. Respeta `prefers-reduced-motion`. El botón "atrás" del navegador cambia el filtro sin animar (React no anima navegaciones del historial)
- Detrás del emprendimiento (hecho): tabla `ventures` (historia, foto, Instagram, WhatsApp) y `products.venture_id`. Páginas `/emprendimientos` y `/emprendimientos/[slug]` (historia + sus productos), tarjeta "Hecho por" en la ficha y sección "Detrás de cada producto" en la home. Primeros emprendimientos reales de la universidad: Prensaditos, Flovera y STUD (fotos y textos de sus publicaciones). Las camisetas y los zuecos son productos propios (ver "Tiendas")
- Botón "Pedir por WhatsApp" por emprendimiento, al número de `ventures.whatsapp` (indicativo + número, solo dígitos); si no tiene, al de la tienda (`STORE_WHATSAPP`)
- Carrito por WhatsApp (mientras Wompi está en pausa): sin llaves de Wompi, "Finalizar compra" pasa a "Pedir por WhatsApp". Se registra un pedido por emprendimiento con `create_whatsapp_orders` (estado `requested`, canal `whatsapp`, precios de la base) y se arma un mensaje para cada uno, a su número o al de la tienda (`STORE_WHATSAPP`) si no tiene. Se ve en `/pedidos` como "Por confirmar · por WhatsApp". Con las llaves de Wompi vuelve solo al pago en línea

### Fase 3 — Marketplace multi-vendedor (visión final)
Funcionalidades: onboarding de vendedores (verificación estudiantil), dashboard de vendedor, pagos divididos (proveedor a definir: Wompi o Mercado Pago), buscador/filtros por categoría-facultad-precio, mensajería comprador-vendedor, moderación.
Diseño: vitrina personalizable por vendedor dentro de los límites de marca, feed de descubrimiento.

## Tiendas (/tienda)
Cada emprendimiento maneja lo suyo desde su cuenta; el admin ya no carga emprendimientos ni productos (dic-2026).

- Ingreso propio en `/tienda/ingresar` (mismas cuentas de Supabase Auth, otra puerta). Quien entra sin tienda ve el formulario para registrarla: nombre, qué vende y WhatsApp. Los dos ingresos llevan arriba el selector "Soy cliente / Soy tienda" (`AccountTypeSwitch`). Otros accesos: "Vende aquí" en la home, el footer y "Mi tienda" en `/cuenta` para quien ya tiene una
- La tienda nueva nace `pending`: puede completar su perfil y cargar productos, pero no es pública ni recibe pedidos hasta que el admin la aprueba (`ventures.status`: `pending`, `approved`, `suspended`)
- Panel: productos (`/tienda/productos/[id]`), perfil (`/tienda/perfil`) y pedidos (`/tienda/pedidos`)
- Los productos propios (camisetas BHK y zuecos) son de la tienda `universitystore`, vinculada a la cuenta admin. Todo producto tiene tienda (`products.venture_id not null`) y una tienda con productos no se puede borrar
- Permisos en la base (RLS), no solo en la página: la tienda sale de `venture_members` (una por cuenta) con `my_venture_id()`; solo escribe sus productos, las columnas de perfil de su tienda (ni `status` ni `slug`) y su carpeta `catalog/<id>/` de Storage
- La dirección (slug) se arma al crear y no cambia al editar; si está ocupada lleva un sufijo
- Las fotos se achican en el navegador a 1600 px en WebP y suben directo a Storage

Pedidos: **uno por tienda**. `create_whatsapp_orders` parte el carrito en una sola transacción y cada mensaje de WhatsApp lleva su propio número. `set_order_status` (admin o la tienda dueña) valida el flujo: `requested` → `confirmed` (descuenta stock de lo que no es por encargo) → `delivered`, o `cancelled` (si ya estaba confirmado, repone el stock). Un pedido `paid` de Wompi solo pasa a `delivered`. Los pedidos viejos con productos de varias tiendas quedan sin `venture_id` y solo los ve el admin.

Migración: `20261226120000_store_accounts.sql`. Correrla antes de publicar esta versión.

## Panel /admin
Solo para quien esté en la tabla `admins` (se agrega desde el SQL Editor: `insert into admins (user_id) select id from auth.users where email = '...'`); para el resto responde 404. Sirve para aprobar, rechazar, suspender o reactivar tiendas, ver todos los pedidos (`/admin/pedidos`) y vincular por correo una cuenta a las tiendas que se cargaron antes de que existieran las cuentas (Prensaditos, Flovera y STUD). Mientras una de esas no tenga cuenta, sus datos solo se editan en Supabase.

Pendiente: al cambiar una foto o borrar un producto, la foto vieja queda en Storage; limpiar huérfanas si se acumulan.

## Caché del catálogo
Las lecturas públicas están en `src/lib/catalog.ts` con `use cache` (etiqueta `catalog`): las páginas salen con los productos y las fotos ya en el HTML. Todo cambio hecho desde la app llama a `updateTag` y se ve al instante; uno hecho **directo en Supabase puede tardar hasta una hora**. Los paneles no usan esta caché. Las fotos optimizadas duran 31 días: si se reemplaza un archivo de `public/products`, cambiarle el nombre.

## Correos de Supabase Auth
"Confirm email" está **desactivado** (dic-2026): el servicio de correo que trae Supabase solo envía a los miembros del equipo del proyecto y con un límite muy bajo por hora, así que los clientes no recibían la confirmación. Al registrarse se entra directo. Cuando haya dominio propio: configurar un SMTP propio (Resend, Brevo) en Authentication → Emails → SMTP Settings y volver a activar la confirmación. Si un correo ya tiene cuenta, el registro avisa "Ya hay una cuenta con ese correo" (Supabase no manda nada en ese caso).

## Publicación
En producción: https://universitystores.vercel.app (`university-store-xi.vercel.app` redirige ahí; `NEXT_PUBLIC_SITE_URL` debe tener el nuevo) (Vercel, equipo `alwars`, se despliega con cada push a `main`).

Variables en Vercel: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y `NEXT_PUBLIC_SITE_URL` como **Config** (si quedan como Secret no llegan al build y falla con "supabaseUrl is required"); `SUPABASE_SECRET_KEY` como **Secret**; `STORE_WHATSAPP`. Sin las de Wompi el carrito funciona por WhatsApp.

## Próximos pasos inmediatos
1. Recuperar contraseña: hoy no existe y las tiendas la van a necesitar (requiere el SMTP propio de "Correos")
2. Confirmar nombres de los emprendimientos (Prensaditos y STUD son provisionales) y completar sus historias en Supabase
3. Que Flovera cree su cuenta y cargue sus productos (falta el precio de los ramos)
4. Reemplazar el WhatsApp de prueba (`573000000000`, en los tres emprendimientos y en `STORE_WHATSAPP`) por el real de cada uno cuando confirme que quiere aparecer

### En pausa: pagos con Wompi
La integración está hecha pero Wompi no se va a usar de momento. Cuando se retome:
1. Crear cuenta en comercios.wompi.co y cargar en `.env.local` las llaves de prueba: `WOMPI_PUBLIC_KEY`, `WOMPI_INTEGRITY_SECRET`, `WOMPI_EVENTS_SECRET` (ver `.env.local.example`). La migración `20261120180000_orders_for_wompi.sql` ya está aplicada
2. Probar una compra en el sandbox (PSE con "Banco que aprueba", o tarjeta `4242 4242 4242 4242`) y verla en `/pedidos`
3. Al deployar: configurar en Wompi la URL de eventos `https://<dominio>/api/wompi/events` (sandbox y producción por separado) y agregar el dominio a las Redirect URLs de Supabase Auth
4. Repartir el dinero entre tiendas: un carrito con varias se paga como un solo pedido, sin `venture_id`, que solo ve el admin
5. Después: limitar las reseñas a quienes compraron, y limpiar pedidos `pending` abandonados
