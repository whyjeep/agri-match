-- schema.sql — ตารางสำหรับ Cloudflare D1 (SQLite)
-- รัน:  npx wrangler d1 execute agri-match-db --remote --file=./schema.sql
-- หรือคัดลอกไปวางในแท็บ Console ของฐานข้อมูล D1 บน Cloudflare Dashboard แล้วกด Execute

CREATE TABLE IF NOT EXISTS listings (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  role            TEXT    NOT NULL CHECK (role IN ('buyer', 'seller', 'baler_provider', 'baler_customer')),
  material        TEXT    NOT NULL CHECK (material IN ('rice_straw', 'corn_cob', 'cane_leaf', 'cassava_pulp', 'other')),
  material_other  TEXT,                                   -- ใช้เมื่อ material = 'other'
  quantity        REAL    CHECK (quantity IS NULL OR quantity > 0),
  quantity_unit   TEXT,                                   -- ตัน / ก้อน / ไร่ / กิโลกรัม
  details         TEXT,
  price           REAL    CHECK (price IS NULL OR price >= 0),
  price_unit      TEXT,                                   -- บาท/ตัน, บาท/ก้อน, ...
  contact_name    TEXT    NOT NULL,
  phone           TEXT,
  line_id         TEXT,
  province        TEXT    NOT NULL,
  district        TEXT,                                   -- อำเภอ/เขต
  subdistrict     TEXT,                                   -- ตำบล/แขวง
  lat             REAL    NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lng             REAL    NOT NULL CHECK (lng BETWEEN -180 AND 180),
  pin_hash        TEXT    NOT NULL,                       -- SHA-256(salt:pin:pepper) ไม่เก็บ PIN จริง
  pin_salt        TEXT    NOT NULL,
  failed_attempts INTEGER NOT NULL DEFAULT 0,             -- นับการใส่ PIN ผิด
  locked_until    INTEGER,                                -- epoch ms; ล็อกชั่วคราวเมื่อใส่ผิดเกินกำหนด
  is_hidden       INTEGER NOT NULL DEFAULT 0 CHECK (is_hidden IN (0, 1)),
  ip_hash         TEXT,                                   -- แฮช IP สำหรับจำกัดอัตราการโพสต์ (ไม่เก็บ IP จริง)
  created_at      TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_listings_visible_created ON listings (is_hidden, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_listings_role            ON listings (role);
CREATE INDEX IF NOT EXISTS idx_listings_material        ON listings (material);
CREATE INDEX IF NOT EXISTS idx_listings_area            ON listings (province, district, subdistrict);
CREATE INDEX IF NOT EXISTS idx_listings_ip_created      ON listings (ip_hash, created_at);
