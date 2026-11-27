-- ============================================================
-- FEBI CMS: Migration Galeri Foto Sambutan Dekan (Non-Destructif)
-- Target: Neon Serverless PostgreSQL
-- ============================================================

CREATE TABLE IF NOT EXISTS dean_gallery_photos (
  id          SERIAL PRIMARY KEY,
  image_url   TEXT          NOT NULL,
  caption     VARCHAR(255)  NOT NULL DEFAULT '',
  order_index INTEGER       NOT NULL DEFAULT 0,
  is_active   BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_dean_gallery_order
  ON dean_gallery_photos (order_index)
  WHERE is_active = TRUE;

