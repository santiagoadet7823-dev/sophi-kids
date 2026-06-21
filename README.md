# 🐻 Sophi Kidds

Indumentaria infantil y bazar, con pedidos que se cierran por **WhatsApp**. Son **dos PWAs instalables**
que comparten el mismo backend de Supabase:

| App | Ruta | Para quién | Se instala como |
|-----|------|------------|-----------------|
| **Tienda** | `/sophi-kids/` | Clientas | "Sophi Kidds" 🐻 |
| **Gestión** | `/sophi-kids/gestion/` | Marisol (dueña) | "Sophi Gestión" 🧺 |

Lo que Marisol carga en **Gestión** (productos, talles agotados, disponibilidad, promos, textos) se refleja
en la **Tienda** porque ambas leen/escriben el **mismo proyecto Supabase**.

**Stack:** React + Vite · Supabase (Auth + Postgres + Storage) · PWA (vite-plugin-pwa) · GitHub Pages.

---

## 🚀 Local

Necesitás [Node.js 20+](https://nodejs.org).

```bash
npm install
cp .env.example .env.local   # completá VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY
npm run dev                  # Tienda → http://localhost:5173/  ·  Gestión → /gestion/
npm run build                # genera dist/ (Tienda + Gestión)
npm run preview              # previsualiza el build
npm run icons                # regenera los íconos PWA en public/icons (opcional)
```

> Sin las variables de Supabase la app queda en "Cargando…". Configurá Supabase primero (abajo).

---

## 🗄️ Configurar Supabase (una sola vez)

1. Creá un proyecto en [supabase.com](https://supabase.com) — región **South America East (São Paulo)**.
2. **SQL Editor → New query** → pegá todo `supabase-setup.sql` y dale **Run**.
   Crea las tablas, la seguridad (RLS), el bucket `sophi-kids` y sus policies.
3. **Authentication → Users → Add user**: cargá el email y la contraseña de **Marisol** (cuenta del panel).
4. **Project Settings → API**: copiá `Project URL` y `anon public` a `.env.local` y a los **GitHub Secrets**.

La primera vez que abrís la app, la base se llena sola con datos de ejemplo. Después editás todo desde Gestión.

---

## ☁️ Deploy en GitHub Pages

1. Subí el proyecto a un repo **público** de GitHub llamado `sophi-kids` (rama `main`).
2. **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Las variables de Supabase ya viven en [`.env.production`](.env.production) (versionado). La anon key es
   pública por diseño y los datos los protege RLS, así que **no hace falta cargar Secrets** para el build.
4. Cada `git push` a `main` dispara el workflow [`deploy.yml`](.github/workflows/deploy.yml): buildea desde
   `.env.production` y publica en `https://<usuario>.github.io/sophi-kids/`.

> El repo **debe llamarse `sophi-kids`** (coincide con `base: '/sophi-kids/'` en `vite.config.js` y con las
> rutas de los manifests). Si lo renombrás, actualizá esos valores.

El workflow [`keep-alive.yml`](.github/workflows/keep-alive.yml) hace un ping diario a Supabase para que el
plan free no se pause.

---

## 📲 Instalar la app (PWA)

Dentro de cada app aparece un botón **"Instalar"**:
- **Android / Chrome / Edge / escritorio:** botón directo (usa `beforeinstallprompt`).
- **iPhone (Safari):** botón "Cómo" con los pasos *Compartir → Agregar a inicio*.

Tienda y Gestión se instalan **por separado**, cada una con su ícono.

---

## 🛒 Cómo funciona

- **Tienda:** inicio, catálogo por categorías, ficha de producto, sección "Ustedes" y carrito. Al tocar
  *"Hacer mi pedido"* se abre WhatsApp con el mensaje listo. No hay pago online.
- **Gestión:** login de Marisol → cargar/editar productos (con fotos y **"Disponible en la tienda"**), promos,
  galería de clientas y textos del sitio.

---

## 📂 Estructura

```
index.html              Entrada de la Tienda
gestion/index.html      Entrada de la app de Gestión
vite.config.js          Base /sophi-kids/, build multi-página, PWA (service worker)
supabase-setup.sql      Tablas + RLS + bucket + policies
public/
  manifest.tienda.webmanifest    Manifest de la Tienda
  manifest.gestion.webmanifest   Manifest de Gestión
  icons/                Íconos PWA (generados por scripts/gen-icons.mjs)
  404.html              Fallback de GitHub Pages
src/
  main.jsx / gestion.jsx     Puntos de arranque (registran el service worker)
  App.jsx                    Raíz de la Tienda (pública)
  AdminApp.jsx               Raíz de Gestión (login + panel)
  storeData.js               Supabase: transforms + CRUD + hook useStoreData()
  supabase.js                Cliente de Supabase
  seedData.js                Datos de ejemplo (carga inicial)
  PublicStore.jsx            Pantallas de la tienda
  Cart.jsx                   Carrito + mensaje de WhatsApp
  Admin.jsx                  Pantallas del panel + subida de fotos
  InstallButton.jsx          Botón "Instalar app" (Android/iOS)
  Icons.jsx / styles.css     Íconos SVG y estilos
.github/workflows/      deploy.yml (Pages) + keep-alive.yml (cron Supabase)
```

---

## 🗃️ Datos en Supabase

| Tabla            | Qué guarda                                                        |
|------------------|------------------------------------------------------------------|
| `settings` (id=`store`) | Nombre, WhatsApp, textos de portada, Instagram, envíos    |
| `products`       | Productos: precio, talles, `out_stock`, `active`, fotos…          |
| `promos`         | Promociones / banners                                            |
| `ustedes`        | Galería de fotos y reseñas de clientas                           |

Las fotos van al bucket **`sophi-kids`** (`products/{id}/…`, `ustedes/{id}`). Seguridad: lectura pública,
escritura solo para Marisol (RLS).
