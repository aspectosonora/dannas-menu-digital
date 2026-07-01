# Handoff — DANNA'S COMIDA CHINA

Menú digital construido en Lovable. Este documento resume cómo continuar el desarrollo fuera de Lovable.

## Stack

- **Framework:** TanStack Start v1 (React 19 + Vite 7, SSR-ready para Cloudflare Workers)
- **Styling:** Tailwind CSS v4 (vía `src/styles.css`, sin `tailwind.config.js`)
- **UI kit:** shadcn/ui (`src/components/ui/*`) + `lucide-react`
- **Ruteo:** file-based en `src/routes/` (autogenera `src/routeTree.gen.ts`)
- **Package manager recomendado:** `bun` (hay `bun.lock`), también funciona con `npm`.

## Correr localmente

```bash
# con bun (recomendado, hay bun.lock)
bun install
bun run dev

# o con npm
npm install
npm run dev
```

Abrir http://localhost:8080 (puerto configurado en `vite.config.ts`).

Scripts disponibles (`package.json`):
- `dev` — servidor de desarrollo Vite
- `build` — build de producción
- `build:dev` — build en modo development (usado por Lovable)
- `preview` — sirve el build
- `lint` — ESLint
- `format` — Prettier

## Estructura del proyecto

```
.
├── index.html               # (no aplica: TanStack Start inyecta HTML en __root)
├── package.json
├── vite.config.ts           # Config Vite + plugin TanStack Router + Tailwind v4
├── tsconfig.json
├── components.json          # Config shadcn/ui
├── public/                  # Assets estáticos (favicon, robots.txt, etc.)
└── src/
    ├── router.tsx           # Bootstrap del router
    ├── start.ts             # Entrypoint SSR / middleware
    ├── styles.css           # Tailwind v4 + tokens de color + utilidades
    ├── routes/
    │   ├── __root.tsx       # Layout raíz (head, meta, providers)
    │   └── index.tsx        # Pantalla única del menú (todo el flujo por pasos)
    ├── lib/
    │   └── menu-data.ts     # Categorías, productos, combos, sucursales
    ├── components/ui/       # Componentes shadcn/ui
    ├── hooks/
    └── assets/              # Imágenes reales (logo, fotos platillos)
```

> Nota: el HTML raíz **no** vive en `index.html`. TanStack Start lo construye desde
> `src/routes/__root.tsx` (`shellComponent` con `<html>/<head>/<body>`).
> El título, meta tags y favicons se editan ahí.

## Assets / imágenes

- Las imágenes reales del menú están en `src/assets/` y se importan como módulos ES6.
- El logo y las fotos de platillos están referenciadas desde `src/routes/index.tsx`
  y `src/lib/menu-data.ts`.
- No hay CDN externo: todo se empaqueta con el build.

## Rutas

Solo hay una ruta funcional:
- `/` → `src/routes/index.tsx` (todo el flujo: sucursal → hero → galería → categorías → combo builder → carrito → datos → WhatsApp)

El archivo `src/routeTree.gen.ts` se **autogenera** por el plugin de TanStack Router — no editar a mano.

## Datos del negocio

Todo el contenido editable (sucursales, categorías, productos, combos, extras, teléfono, Instagram) vive en:

- `src/lib/menu-data.ts`

Para cambiar precios, agregar platillos o modificar sucursales, editar únicamente ese archivo.

## Variables de entorno

**Actualmente el proyecto NO usa variables de entorno.** No hay `.env`, no hay Firebase,
no hay Supabase / Lovable Cloud activo, no hay claves de API.

Todo el flujo termina en un enlace `wa.me` (WhatsApp Web) generado en el cliente
con el número de la sucursal — no hay backend involucrado.

Si en el futuro se agregan servicios (analytics, pagos, backend), usar el prefijo
`VITE_` para exponerlas al cliente:

```
VITE_NOMBRE_VARIABLE=valor
```

Y leerlas con `import.meta.env.VITE_NOMBRE_VARIABLE`.

## Firebase

**No hay Firebase conectado.** Si el desarrollador externo necesita agregarlo,
crear `src/lib/firebase.ts` con la config y leer las claves desde `import.meta.env.VITE_FIREBASE_*`.

## Despliegue

- El proyecto está preparado para Cloudflare Workers (Edge) por el template de TanStack Start,
  pero al no tener server functions activas puede desplegarse como estático en:
  - Vercel (auto-detecta TanStack Start)
  - Netlify
  - Cloudflare Pages
- Build de producción: `bun run build` → salida en `.output/` (SSR) o `dist/` según target.

## Cómo obtener el código

### Opción A — GitHub (recomendada)
1. En el editor de Lovable: menú `+` (abajo izquierda) → **GitHub → Connect project**
2. Autorizar la GitHub App de Lovable
3. Crear el repositorio → el código se sincroniza automáticamente en ambas direcciones.
4. El desarrollador clona el repo con `git clone` y continúa desde su IDE.

### Opción B — ZIP descargable
1. Abrir el **Code Editor** (esquina superior izquierda del editor de Lovable)
2. Al final del sidebar de archivos: **Download codebase** (requiere workspace de pago)

### Opción C — ZIP vía GitHub
Después de conectar GitHub: en el repo → **Code → Download ZIP**.

## Checklist de handoff

- [x] Sin variables de entorno requeridas
- [x] Sin secretos ni claves privadas en el código
- [x] `bun install && bun run dev` (o `npm install && npm run dev`) arranca sin configuración adicional
- [x] Contenido editable centralizado en `src/lib/menu-data.ts`
- [x] Diseño, colores, layout y flujo **no modificados** en este handoff
