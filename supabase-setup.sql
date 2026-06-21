-- ============================================================
-- SOPHI KIDDS — Supabase setup
-- Ejecutá este script en: SQL Editor → New query → Run
-- ============================================================

-- 1. TABLAS ───────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS settings (
  id              TEXT PRIMARY KEY DEFAULT 'store',
  name            TEXT,
  tagline         TEXT,
  whatsapp        TEXT,
  instagram       TEXT,
  hero_title      TEXT,
  hero_promo      TEXT,
  hero_image_url  TEXT,
  zona_envio      TEXT,
  costo_envio     TEXT,
  retiro_local    TEXT
);

CREATE TABLE IF NOT EXISTS products (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  cat         TEXT NOT NULL DEFAULT 'nenas',
  price       INTEGER NOT NULL DEFAULT 0,
  was         INTEGER,
  talles      TEXT[]  NOT NULL DEFAULT '{}',
  out_stock   TEXT[]  NOT NULL DEFAULT '{}',
  badge       TEXT,
  featured    BOOLEAN NOT NULL DEFAULT FALSE,
  fav         BOOLEAN NOT NULL DEFAULT FALSE,
  active      BOOLEAN NOT NULL DEFAULT TRUE,  -- visible en la tienda (la gestión lo controla)
  description TEXT,
  image_url   TEXT,
  image_urls  TEXT[]  NOT NULL DEFAULT '{}',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Por si la tabla ya existía sin la columna (re-ejecución segura):
ALTER TABLE products ADD COLUMN IF NOT EXISTS active BOOLEAN NOT NULL DEFAULT TRUE;

CREATE TABLE IF NOT EXISTS promos (
  id          TEXT PRIMARY KEY,
  title       TEXT NOT NULL,
  sub         TEXT,
  from_date   TEXT,
  to_date     TEXT,
  active      BOOLEAN NOT NULL DEFAULT TRUE,
  bg          TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ustedes (
  id          TEXT PRIMARY KEY,
  nm          TEXT,
  q           TEXT,
  image_url   TEXT,
  sort_order  INTEGER DEFAULT 0
);

-- 2. ROW LEVEL SECURITY ───────────────────────────────────────

ALTER TABLE settings  ENABLE ROW LEVEL SECURITY;
ALTER TABLE products  ENABLE ROW LEVEL SECURITY;
ALTER TABLE promos    ENABLE ROW LEVEL SECURITY;
ALTER TABLE ustedes   ENABLE ROW LEVEL SECURITY;

-- Lectura pública (sin login)
CREATE POLICY "public_read" ON settings  FOR SELECT USING (true);
CREATE POLICY "public_read" ON products  FOR SELECT USING (true);
CREATE POLICY "public_read" ON promos    FOR SELECT USING (true);
CREATE POLICY "public_read" ON ustedes   FOR SELECT USING (true);

-- Escritura SOLO para el admin (Marisol).
-- 👉 Reemplazá 'TU_EMAIL_ADMIN@ejemplo.com' por el email real con el que creás
--    el usuario en Authentication. Así, aunque alguien se registre, no puede editar la tienda.
CREATE POLICY "admin_write" ON settings  FOR ALL TO authenticated
  USING ((auth.jwt() ->> 'email') = 'TU_EMAIL_ADMIN@ejemplo.com')
  WITH CHECK ((auth.jwt() ->> 'email') = 'TU_EMAIL_ADMIN@ejemplo.com');
CREATE POLICY "admin_write" ON products  FOR ALL TO authenticated
  USING ((auth.jwt() ->> 'email') = 'TU_EMAIL_ADMIN@ejemplo.com')
  WITH CHECK ((auth.jwt() ->> 'email') = 'TU_EMAIL_ADMIN@ejemplo.com');
CREATE POLICY "admin_write" ON promos    FOR ALL TO authenticated
  USING ((auth.jwt() ->> 'email') = 'TU_EMAIL_ADMIN@ejemplo.com')
  WITH CHECK ((auth.jwt() ->> 'email') = 'TU_EMAIL_ADMIN@ejemplo.com');
CREATE POLICY "admin_write" ON ustedes   FOR ALL TO authenticated
  USING ((auth.jwt() ->> 'email') = 'TU_EMAIL_ADMIN@ejemplo.com')
  WITH CHECK ((auth.jwt() ->> 'email') = 'TU_EMAIL_ADMIN@ejemplo.com');

-- 3. STORAGE (bucket de imágenes + policies) ──────────────────

-- Bucket público "sophi-kids" (idempotente).
INSERT INTO storage.buckets (id, name, public)
VALUES ('sophi-kids', 'sophi-kids', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Las imágenes se leen por la URL pública del bucket (no hace falta policy de SELECT,
-- y evitamos que se pueda listar todo el bucket). Escritura solo para el admin autenticado.
DROP POLICY IF EXISTS "sk_images_insert" ON storage.objects;
DROP POLICY IF EXISTS "sk_images_update" ON storage.objects;
DROP POLICY IF EXISTS "sk_images_delete" ON storage.objects;

-- 👉 Mismo email admin que arriba.
CREATE POLICY "sk_images_insert" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'sophi-kids' AND (auth.jwt() ->> 'email') = 'TU_EMAIL_ADMIN@ejemplo.com');
CREATE POLICY "sk_images_update" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'sophi-kids' AND (auth.jwt() ->> 'email') = 'TU_EMAIL_ADMIN@ejemplo.com')
  WITH CHECK (bucket_id = 'sophi-kids' AND (auth.jwt() ->> 'email') = 'TU_EMAIL_ADMIN@ejemplo.com');
CREATE POLICY "sk_images_delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'sophi-kids' AND (auth.jwt() ->> 'email') = 'TU_EMAIL_ADMIN@ejemplo.com');
