// อัปเกรดฐานข้อมูลอัตโนมัติ — ไม่ต้องรัน schema.sql หรือไฟล์ migration เองอีกต่อไป
// ทำงานครั้งแรกที่มีคนเรียก API หลัง deploy: สร้างตารางถ้ายังไม่มี / เพิ่มคอลัมน์ / ย้ายข้อมูลเวอร์ชันเก่าให้เอง
// เมื่ออัปเกรดเสร็จจะบันทึกเลขเวอร์ชันไว้ในตาราง app_meta ครั้งต่อไปจึงเช็กแค่ 1 แถว (เร็วและไม่กินโควตา)

export const SCHEMA_VERSION = 3; // 1 = v1.0, 2 = v1.1 (ข้อมูลก้อน), 3 = v1.2 (ประเภทประกาศ + การรับรอง)

// คอลัมน์ทั้งหมดของตาราง v1.2 (ลำดับเดียวกับ schema.sql)
const COLUMNS = [
  ['id', 'INTEGER PRIMARY KEY AUTOINCREMENT'],
  ['role', "TEXT NOT NULL CHECK (role IN ('buyer', 'seller', 'baler_provider', 'baler_customer'))"],
  ['category', "TEXT NOT NULL DEFAULT 'residue' CHECK (category IN ('residue', 'crop', 'agri_input'))"],
  ['material', 'TEXT NOT NULL'],
  ['material_other', 'TEXT'],
  ['certifications', 'TEXT'],
  ['cert_other', 'TEXT'],
  ['quantity', 'REAL CHECK (quantity IS NULL OR quantity > 0)'],
  ['quantity_unit', 'TEXT'],
  ['details', 'TEXT'],
  ['price', 'REAL CHECK (price IS NULL OR price >= 0)'],
  ['price_unit', 'TEXT'],
  ['bale_shape', "TEXT CHECK (bale_shape IS NULL OR bale_shape IN ('square', 'round'))"],
  ['bale_weight_kg', 'REAL CHECK (bale_weight_kg IS NULL OR bale_weight_kg > 0)'],
  ['bale_size', 'TEXT'],
  ['contact_name', 'TEXT NOT NULL'],
  ['phone', 'TEXT'],
  ['line_id', 'TEXT'],
  ['province', 'TEXT NOT NULL'],
  ['district', 'TEXT'],
  ['subdistrict', 'TEXT'],
  ['lat', 'REAL NOT NULL CHECK (lat BETWEEN -90 AND 90)'],
  ['lng', 'REAL NOT NULL CHECK (lng BETWEEN -180 AND 180)'],
  ['pin_hash', 'TEXT NOT NULL'],
  ['pin_salt', 'TEXT NOT NULL'],
  ['failed_attempts', 'INTEGER NOT NULL DEFAULT 0'],
  ['locked_until', 'INTEGER'],
  ['is_hidden', 'INTEGER NOT NULL DEFAULT 0 CHECK (is_hidden IN (0, 1))'],
  ['ip_hash', 'TEXT'],
  ['created_at', "TEXT NOT NULL DEFAULT (datetime('now'))"],
  ['updated_at', "TEXT NOT NULL DEFAULT (datetime('now'))"],
];

const createTable = (name) => `CREATE TABLE ${name} (${COLUMNS.map(([c, t]) => `${c} ${t}`).join(', ')})`;

const INDEXES = [
  'CREATE INDEX IF NOT EXISTS idx_listings_visible_created ON listings (is_hidden, created_at DESC)',
  'CREATE INDEX IF NOT EXISTS idx_listings_role ON listings (role)',
  'CREATE INDEX IF NOT EXISTS idx_listings_category ON listings (category, material)',
  'CREATE INDEX IF NOT EXISTS idx_listings_material ON listings (material)',
  'CREATE INDEX IF NOT EXISTS idx_listings_bale_shape ON listings (bale_shape)',
  'CREATE INDEX IF NOT EXISTS idx_listings_area ON listings (province, district, subdistrict)',
  'CREATE INDEX IF NOT EXISTS idx_listings_ip_created ON listings (ip_hash, created_at)',
];

// จำไว้ในหน่วยความจำของ Worker ว่าเช็กแล้ว จะได้ไม่ต้องเช็กทุก request
let ready = false;
let running = null;

export function ensureSchema(db) {
  if (ready) return Promise.resolve();
  if (!running) {
    running = migrate(db)
      .then(() => { ready = true; })
      .finally(() => { running = null; });
  }
  return running;
}

async function migrate(db) {
  await db.prepare('CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)').run();
  const row = await db.prepare("SELECT value FROM app_meta WHERE key = 'schema_version'").first();
  if (row && Number(row.value) >= SCHEMA_VERSION) return; // เป็นเวอร์ชันล่าสุดแล้ว

  const info = await db.prepare('PRAGMA table_info(listings)').all();
  const existing = new Set(info.results.map((r) => r.name));
  const steps = [];

  if (existing.size === 0) {
    // ติดตั้งใหม่: ยังไม่มีตาราง
    steps.push(db.prepare(createTable('listings')));
  } else if (!existing.has('category')) {
    // เวอร์ชัน 1.0 / 1.1: สร้างตารางใหม่แล้วย้ายข้อมูลทั้งหมด (รหัสประกาศและ PIN เดิมใช้ต่อได้)
    // ต้องสร้างใหม่เพราะ SQLite แก้ข้อจำกัดชนิดวัสดุของตารางเดิมไม่ได้
    const copy = COLUMNS.map(([c]) => c).filter((c) => existing.has(c));
    steps.push(db.prepare('DROP TABLE IF EXISTS listings_new'));
    steps.push(db.prepare(createTable('listings_new')));
    steps.push(db.prepare(`INSERT INTO listings_new (${copy.join(', ')}) SELECT ${copy.join(', ')} FROM listings`));
    steps.push(db.prepare('DROP TABLE listings'));
    steps.push(db.prepare('ALTER TABLE listings_new RENAME TO listings'));
  } else {
    // มีโครงสร้างใหม่แล้ว (เช่น ติดตั้งด้วย schema.sql) — เติมคอลัมน์ที่อาจขาด
    for (const [c, t] of COLUMNS) {
      if (!existing.has(c) && !/PRIMARY KEY|NOT NULL/.test(t)) steps.push(db.prepare(`ALTER TABLE listings ADD COLUMN ${c} ${t}`));
    }
  }

  for (const sql of INDEXES) steps.push(db.prepare(sql));
  steps.push(
    db.prepare(
      "INSERT INTO app_meta (key, value) VALUES ('schema_version', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
    ).bind(String(SCHEMA_VERSION))
  );

  // batch ของ D1 ทำงานแบบ transaction: ถ้าขั้นใดล้มเหลว จะย้อนกลับทั้งหมด ข้อมูลเดิมไม่เสีย
  await db.batch(steps);
  console.log(`[agri-match] database upgraded to schema version ${SCHEMA_VERSION}`);
}
