-- schema.sql: โครงสร้างตาราง (ไว้ดูอ้างอิงเท่านั้น ไม่ต้องรันแล้ว)
-- ตั้งแต่เวอร์ชันนี้ เว็บจะสร้างและอัปเกรดตารางให้อัตโนมัติ (ดู lib/migrate.js)
-- ถ้าต้องการสร้างเองก็ยังรันได้:  npx wrangler d1 execute agri-match-db --remote --file=./schema.sql

CREATE TABLE IF NOT EXISTS listings (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  role            TEXT    NOT NULL CHECK (role IN ('buyer', 'seller', 'baler_provider', 'baler_customer')),
  category        TEXT    NOT NULL DEFAULT 'residue' CHECK (category IN ('residue', 'crop', 'agri_input')),
                                                          -- residue = วัสดุเหลือใช้, crop = สินค้าเกษตร/พืช, agri_input = สินค้าเกษตร/วัสดุการเกษตร
  material        TEXT    NOT NULL,                       -- รหัสชนิด (ตรวจในโค้ด lib/shared.js เพื่อเพิ่มชนิดใหม่ได้โดยไม่ต้องแก้ตาราง)
  material_other  TEXT,                                   -- ชนิด/พันธุ์/รายละเอียดชนิด (บังคับเมื่อเลือก "อื่นๆ")
  certifications  TEXT,                                   -- การรับรอง คั่นด้วยจุลภาค เช่น 'gap,organic'
  cert_other      TEXT,                                   -- ชื่อการรับรองอื่นๆ
  quantity        REAL    CHECK (quantity IS NULL OR quantity > 0),
  quantity_unit   TEXT,
  details         TEXT,
  price           REAL    CHECK (price IS NULL OR price >= 0),
  price_unit      TEXT,
  bale_shape      TEXT    CHECK (bale_shape IS NULL OR bale_shape IN ('square', 'round')),
  bale_weight_kg  REAL    CHECK (bale_weight_kg IS NULL OR bale_weight_kg > 0),
  bale_size       TEXT,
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
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until    INTEGER,                                -- epoch ms
  is_hidden       INTEGER NOT NULL DEFAULT 0 CHECK (is_hidden IN (0, 1)),
  ip_hash         TEXT,                                   -- แฮช IP สำหรับจำกัดอัตราการโพสต์
  created_at      TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_listings_visible_created ON listings (is_hidden, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_listings_role            ON listings (role);
CREATE INDEX IF NOT EXISTS idx_listings_category        ON listings (category, material);
CREATE INDEX IF NOT EXISTS idx_listings_material        ON listings (material);
CREATE INDEX IF NOT EXISTS idx_listings_bale_shape      ON listings (bale_shape);
CREATE INDEX IF NOT EXISTS idx_listings_area            ON listings (province, district, subdistrict);
CREATE INDEX IF NOT EXISTS idx_listings_ip_created      ON listings (ip_hash, created_at);
