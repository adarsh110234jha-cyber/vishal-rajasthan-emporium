-- ============================================================================
-- VISHAL RAJASTHAN EMPORIUM — Parent-Child Product Variants & Inventory Schema
-- PostgreSQL 15+ (Compatible with Supabase / Neon / Cloud SQL / Self-Hosted)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PARENT TABLE: Main Products
CREATE TABLE IF NOT EXISTS products (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug           TEXT UNIQUE NOT NULL,
  sku_prefix     TEXT NOT NULL,                          -- e.g. 'VRE-MK-101'
  name           TEXT NOT NULL,
  gender         TEXT NOT NULL CHECK (gender IN ('men', 'women', 'kids', 'unisex')),
  kid_group      TEXT CHECK (kid_group IN ('Boys', 'Girls') OR kid_group IS NULL),
  category       TEXT NOT NULL,
  description    TEXT DEFAULT '',
  care           TEXT DEFAULT '',
  fabric         TEXT NOT NULL,
  gsm            TEXT DEFAULT '',
  fit            TEXT DEFAULT 'Regular',
  base_price_inr INTEGER NOT NULL CHECK (base_price_inr >= 0),
  compare_price  INTEGER CHECK (compare_price IS NULL OR compare_price >= base_price_inr),
  badge          TEXT,
  featured       BOOLEAN NOT NULL DEFAULT FALSE,
  bestseller     BOOLEAN NOT NULL DEFAULT FALSE,
  is_active      BOOLEAN NOT NULL DEFAULT TRUE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. CHILD TABLE: Product Variants (Color × Size combinations)
CREATE TABLE IF NOT EXISTS product_variants (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id      UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sku             TEXT UNIQUE NOT NULL,                  -- e.g. 'VRE-MK101-BOR-M'
  color_name      TEXT NOT NULL,                         -- e.g. 'Deep Bordeaux'
  color_hex       TEXT,                                  -- e.g. '#531B24'
  size_label      TEXT NOT NULL,                         -- e.g. 'S', 'M', 'L', 'XL', '6-7Y'
  stock_qty       INTEGER NOT NULL DEFAULT 0 CHECK (stock_qty >= 0), -- DB-level guard against negative stock!
  price_override  INTEGER CHECK (price_override IS NULL OR price_override >= 0),
  detail_img_url  TEXT,                                  -- Color-specific 1000px WebP URL (CDN)
  thumb_img_url   TEXT,                                  -- Color-specific 400px WebP URL (CDN)
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (product_id, color_name, size_label)
);

-- Fast lookups for PDP selector & Admin low-stock / out-of-stock dashboard
CREATE INDEX IF NOT EXISTS idx_variants_product ON product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_variants_low_stock ON product_variants(stock_qty) WHERE stock_qty <= 5;

-- 3. OPTIMIZED IMAGES TABLE: Only compressed WebP / AVIF assets stored on CDN (no raw originals)
CREATE TABLE IF NOT EXISTS product_images (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id     UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  color_name     TEXT,                                   -- NULL = shared gallery image
  detail_url     TEXT NOT NULL,                          -- Max 1000px WebP/AVIF (~35-80 KB)
  thumb_url      TEXT NOT NULL,                          -- Max 400px WebP/AVIF (~10-25 KB)
  format         TEXT NOT NULL DEFAULT 'webp' CHECK (format IN ('webp', 'avif')),
  width          INTEGER,
  height         INTEGER,
  detail_bytes   INTEGER,
  thumb_bytes    INTEGER,
  sort_order     INTEGER NOT NULL DEFAULT 0,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. ORDERS & ORDER ITEMS (tied to exact variant_id for atomic inventory tracking)
CREATE TABLE IF NOT EXISTS orders (
  id             TEXT PRIMARY KEY,                       -- e.g. 'VRE-9051'
  customer_name  TEXT NOT NULL,
  customer_email TEXT,
  customer_phone TEXT,
  city           TEXT NOT NULL,
  address        TEXT NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('UPI', 'Card', 'Net Banking', 'COD')),
  promo_code     TEXT,
  discount_inr   INTEGER NOT NULL DEFAULT 0,
  shipping_inr   INTEGER NOT NULL DEFAULT 0,
  total_inr      INTEGER NOT NULL CHECK (total_inr >= 0),
  has_custom     BOOLEAN NOT NULL DEFAULT FALSE,
  status         TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Tailoring', 'Shipped', 'Delivered', 'Cancelled')),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id       TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id     UUID REFERENCES products(id) ON DELETE SET NULL,
  variant_id     UUID REFERENCES product_variants(id) ON DELETE SET NULL,
  sku_snapshot   TEXT NOT NULL,
  name_snapshot  TEXT NOT NULL,
  color_snapshot TEXT NOT NULL,
  size_snapshot  TEXT NOT NULL,
  unit_price_inr INTEGER NOT NULL,
  qty            INTEGER NOT NULL CHECK (qty > 0),
  custom_json    JSONB                                   -- Bespoke fit/monogram/sleeve/hem notes
);

-- 5. HELPFUL VIEW: Low Stock & Out-of-Stock Alerts for Admin Panel
CREATE OR REPLACE VIEW vw_variant_stock_alerts AS
SELECT
  v.id AS variant_id,
  p.id AS product_id,
  p.name AS product_name,
  p.category,
  v.sku,
  v.color_name,
  v.color_hex,
  v.size_label,
  v.stock_qty,
  COALESCE(v.price_override, p.base_price_inr) AS effective_price_inr,
  CASE
    WHEN v.stock_qty = 0 THEN 'OUT_OF_STOCK'
    WHEN v.stock_qty <= 5 THEN 'LOW_STOCK'
    ELSE 'IN_STOCK'
  END AS stock_status
FROM product_variants v
JOIN products p ON p.id = v.product_id
WHERE v.is_active = TRUE AND v.stock_qty <= 5
ORDER BY v.stock_qty ASC, p.name ASC;
