// โค้ดที่ใช้ร่วมกันระหว่าง API ทุกตัว (ค่าคงที่, ตรวจสอบข้อมูล, เข้ารหัส PIN, ตอบกลับ JSON)
// ไฟล์นี้อยู่นอกโฟลเดอร์ functions/ จึงไม่ถูกมองเป็น route — Wrangler จะ bundle รวมให้อัตโนมัติ

export const ROLES = {
  buyer: 'ผู้ซื้อ',
  seller: 'ผู้ขาย',
  baler_provider: 'ผู้ให้บริการรับอัดก้อน',
  baler_customer: 'ผู้รับบริการรับอัดก้อน',
};

// ---------- ประเภทประกาศ ----------
// residue    = วัสดุเหลือใช้ทางการเกษตร
// crop       = สินค้าเกษตร → พืช
// agri_input = สินค้าเกษตร → วัสดุการเกษตร
export const LISTING_TYPES = {
  residue: 'วัสดุเหลือใช้ทางการเกษตร',
  product: 'สินค้าเกษตร',
};

export const CATEGORIES = {
  residue: { label: 'วัสดุเหลือใช้ทางการเกษตร', short: 'วัสดุเหลือใช้', type: 'residue' },
  crop: { label: 'พืช', short: 'สินค้าเกษตร · พืช', type: 'product' },
  agri_input: { label: 'วัสดุการเกษตร', short: 'สินค้าเกษตร · วัสดุการเกษตร', type: 'product' },
};

// ชนิดสินค้า แบ่งกลุ่มตามประเภท (เพิ่มชนิดใหม่ได้ที่นี่ที่เดียว ไม่ต้องแก้ฐานข้อมูล)
export const MATERIAL_GROUPS = [
  { category: 'residue', label: 'วัสดุเหลือใช้', items: { rice_straw: 'ฟางข้าว', corn_cob: 'ซังข้าวโพด', cane_leaf: 'ใบอ้อย', cassava_pulp: 'กากมันสำปะหลัง', other: 'วัสดุเหลือใช้อื่นๆ' } },
  { category: 'crop', label: 'ข้าว', items: { rice: 'ข้าว' } },
  { category: 'crop', label: 'พืชไร่', items: { sugarcane: 'อ้อย', cassava: 'มันสำปะหลัง', feed_corn: 'ข้าวโพดเลี้ยงสัตว์' } },
  { category: 'crop', label: 'พืชผัก', items: { vegetable: 'พืชผัก' } },
  { category: 'crop', label: 'พืชอื่นๆ', items: { crop_other: 'พืชอื่นๆ' } },
  { category: 'agri_input', label: 'อินทรียวัตถุ', items: { chicken_manure: 'มูลไก่', cow_manure: 'มูลวัว', goat_manure: 'มูลแพะ', pig_manure: 'มูลสุกร', biochar: 'ถ่านไบโอชาร์' } },
  { category: 'agri_input', label: 'วัสดุการเกษตรอื่นๆ', items: { input_other: 'วัสดุการเกษตรอื่นๆ' } },
];

/** รหัสชนิด → ชื่อ (flat) */
export const MATERIALS = Object.fromEntries(MATERIAL_GROUPS.flatMap((g) => Object.entries(g.items)));
/** รหัสชนิด → ประเภท */
export const MATERIAL_CATEGORY = Object.fromEntries(
  MATERIAL_GROUPS.flatMap((g) => Object.keys(g.items).map((k) => [k, g.category]))
);
/** ชนิด "อื่นๆ" ที่ต้องพิมพ์ชื่อเอง */
export const OTHER_MATERIALS = ['other', 'crop_other', 'input_other'];

// การรับรองมาตรฐาน (เลือกได้หลายข้อ ใช้กับสินค้าเกษตร)
export const CERTIFICATIONS = {
  gap: 'GAP',
  organic: 'อินทรีย์ (Organic)',
  other: 'อื่นๆ',
};

// บทบาทที่เกี่ยวกับการอัดก้อน ใช้ได้กับวัสดุเหลือใช้เท่านั้น
export const BALING_ROLES = ['baler_provider', 'baler_customer'];

export const BALE_SHAPES = {
  square: 'ทรงสี่เหลี่ยม',
  round: 'ทรงกลม',
};

export const QTY_UNITS = ['ตัน', 'กิโลกรัม', 'ก้อน', 'กระสอบ', 'คิว (ลบ.ม.)', 'ไร่'];
export const PRICE_UNITS = ['บาท/ตัน', 'บาท/กิโลกรัม', 'บาท/ก้อน', 'บาท/กระสอบ', 'บาท/คิว', 'บาท/ไร่', 'บาท (เหมาจ่าย)'];

export const PROVINCES = [
  'กรุงเทพมหานคร', 'กระบี่', 'กาญจนบุรี', 'กาฬสินธุ์', 'กำแพงเพชร', 'ขอนแก่น', 'จันทบุรี', 'ฉะเชิงเทรา',
  'ชลบุรี', 'ชัยนาท', 'ชัยภูมิ', 'ชุมพร', 'เชียงราย', 'เชียงใหม่', 'ตรัง', 'ตราด', 'ตาก', 'นครนายก',
  'นครปฐม', 'นครพนม', 'นครราชสีมา', 'นครศรีธรรมราช', 'นครสวรรค์', 'นนทบุรี', 'นราธิวาส', 'น่าน',
  'บึงกาฬ', 'บุรีรัมย์', 'ปทุมธานี', 'ประจวบคีรีขันธ์', 'ปราจีนบุรี', 'ปัตตานี', 'พระนครศรีอยุธยา',
  'พะเยา', 'พังงา', 'พัทลุง', 'พิจิตร', 'พิษณุโลก', 'เพชรบุรี', 'เพชรบูรณ์', 'แพร่', 'ภูเก็ต',
  'มหาสารคาม', 'มุกดาหาร', 'แม่ฮ่องสอน', 'ยโสธร', 'ยะลา', 'ร้อยเอ็ด', 'ระนอง', 'ระยอง', 'ราชบุรี',
  'ลพบุรี', 'ลำปาง', 'ลำพูน', 'เลย', 'ศรีสะเกษ', 'สกลนคร', 'สงขลา', 'สตูล', 'สมุทรปราการ',
  'สมุทรสงคราม', 'สมุทรสาคร', 'สระแก้ว', 'สระบุรี', 'สิงห์บุรี', 'สุโขทัย', 'สุพรรณบุรี',
  'สุราษฎร์ธานี', 'สุรินทร์', 'หนองคาย', 'หนองบัวลำภู', 'อ่างทอง', 'อำนาจเจริญ', 'อุดรธานี',
  'อุตรดิตถ์', 'อุทัยธานี', 'อุบลราชธานี',
];

// กรอบพิกัดประเทศไทยแบบหยาบ (กันพิกัดผิดพลาด/สแปม)
export const TH_BOUNDS = { minLat: 5.4, maxLat: 20.6, minLng: 97.2, maxLng: 105.8 };

export const LIMITS = {
  name: 80,
  details: 1000,
  materialOther: 60,
  certOther: 60,
  area: 60,
  line: 30,
  query: 100,
  maxBodyBytes: 16 * 1024,
  maxQuantity: 10_000_000,
  maxPrice: 1_000_000_000,
  baleSize: 40,
  maxBaleKg: 2000,
};

export const SECURITY = {
  postsPerHourPerIp: 10,  // ลงประกาศได้ไม่เกิน 10 รายการ/ชั่วโมง/IP
  maxPinAttempts: 5,      // ใส่ PIN ผิดได้ 5 ครั้ง
  lockMinutes: 15,        // จากนั้นล็อกรายการนั้น 15 นาที
};

// คอลัมน์ที่เปิดเผยต่อสาธารณะได้ (ไม่รวม pin_hash, pin_salt, ip_hash)
export const PUBLIC_COLUMNS = [
  'id', 'role', 'category', 'material', 'material_other', 'certifications', 'cert_other', 'quantity', 'quantity_unit', 'details',
  'price', 'price_unit', 'bale_shape', 'bale_weight_kg', 'bale_size', 'contact_name', 'phone', 'line_id',
  'province', 'district', 'subdistrict', 'lat', 'lng', 'created_at', 'updated_at',
].join(', ');

export function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      ...extraHeaders,
    },
  });
}

export function errorJson(message, status = 400, extra = {}) {
  return json({ ok: false, error: message, ...extra }, status);
}

/** ตัดช่องว่าง/อักขระควบคุมออก คืนค่าสตริง (ว่างได้) */
export function cleanText(value, { multiline = false } = {}) {
  if (value === undefined || value === null) return '';
  let s = String(value).normalize('NFC');
  if (multiline) {
    s = s.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '');
    s = s.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  } else {
    s = s.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  return s;
}

const charLen = (s) => [...s].length;

/** แปลงเป็นตัวเลข: ว่าง → null, ไม่ใช่ตัวเลข → NaN */
function toNumber(v) {
  if (v === undefined || v === null || v === '') return null;
  const n = typeof v === 'number' ? v : Number(String(v).replace(/,/g, '').trim());
  return Number.isFinite(n) ? n : NaN;
}

export function normalizePhone(raw) {
  const s = cleanText(raw).replace(/[\s\-().]/g, '');
  if (!s) return '';
  if (/^\+66\d{8,9}$/.test(s)) return '0' + s.slice(3);
  if (/^0\d{8,9}$/.test(s)) return s;
  return null; // รูปแบบไม่ถูกต้อง
}

/**
 * ตรวจสอบข้อมูลประกาศที่ส่งมา
 * @returns {{ errors: Record<string,string>, data: object }}
 */
export function validateListing(input) {
  const errors = {};
  const d = {};

  d.role = String(input.role ?? '');
  if (!Object.hasOwn(ROLES, d.role)) errors.role = 'กรุณาเลือกบทบาท';

  d.category = String(input.category ?? 'residue'); // ไม่ส่งมา = วัสดุเหลือใช้ (เข้ากันได้กับเวอร์ชันเก่า)
  if (!Object.hasOwn(CATEGORIES, d.category)) errors.category = 'กรุณาเลือกประเภทประกาศ';
  if (d.category !== 'residue' && BALING_ROLES.includes(d.role)) {
    errors.category = 'บริการรับอัดก้อนใช้ได้กับวัสดุเหลือใช้ทางการเกษตรเท่านั้น';
  }

  d.material = String(input.material ?? '');
  if (!Object.hasOwn(MATERIALS, d.material)) errors.material = 'กรุณาเลือกชนิด';
  else if (!errors.category && MATERIAL_CATEGORY[d.material] !== d.category) errors.material = 'ชนิดไม่ตรงกับประเภทประกาศ';

  // ชนิด/พันธุ์/รายละเอียด: บังคับเมื่อเลือก "อื่นๆ", ไม่บังคับสำหรับสินค้าเกษตร, ไม่ใช้กับวัสดุเหลือใช้ชนิดที่ระบุแล้ว
  const isOther = OTHER_MATERIALS.includes(d.material);
  const mo = cleanText(input.material_other);
  d.material_other = null;
  if (isOther || d.category !== 'residue') {
    if (isOther && !mo) errors.material_other = 'กรุณาระบุชนิด';
    else if (charLen(mo) > LIMITS.materialOther) errors.material_other = `ไม่เกิน ${LIMITS.materialOther} ตัวอักษร`;
    d.material_other = mo || null;
  }

  // การรับรอง (สินค้าเกษตรเท่านั้น) รับได้ทั้ง array และสตริงคั่นด้วยจุลภาค
  d.certifications = null;
  d.cert_other = null;
  if (d.category !== 'residue') {
    const raw = Array.isArray(input.certifications) ? input.certifications : String(input.certifications ?? '').split(',');
    const certs = [...new Set(raw.map((c) => String(c).trim()).filter(Boolean))];
    if (certs.some((c) => !Object.hasOwn(CERTIFICATIONS, c))) errors.certifications = 'การรับรองไม่ถูกต้อง';
    else if (certs.length) d.certifications = Object.keys(CERTIFICATIONS).filter((c) => certs.includes(c)).join(',');
    if (certs.includes('other')) {
      const co = cleanText(input.cert_other);
      if (!co) errors.cert_other = 'กรุณาระบุชื่อการรับรอง';
      else if (charLen(co) > LIMITS.certOther) errors.cert_other = `ไม่เกิน ${LIMITS.certOther} ตัวอักษร`;
      d.cert_other = co || null;
    }
  }

  const qty = toNumber(input.quantity);
  d.quantity = null;
  d.quantity_unit = null;
  if (qty !== null) {
    if (Number.isNaN(qty) || qty <= 0 || qty > LIMITS.maxQuantity) errors.quantity = 'ปริมาณต้องเป็นตัวเลขมากกว่า 0';
    d.quantity = qty;
    d.quantity_unit = String(input.quantity_unit ?? '');
    if (!QTY_UNITS.includes(d.quantity_unit)) errors.quantity_unit = 'กรุณาเลือกหน่วย';
  }

  const price = toNumber(input.price);
  d.price = null;
  d.price_unit = null;
  if (price !== null) {
    if (Number.isNaN(price) || price < 0 || price > LIMITS.maxPrice) errors.price = 'ราคาต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป';
    d.price = price;
    d.price_unit = String(input.price_unit ?? '');
    if (!PRICE_UNITS.includes(d.price_unit)) errors.price_unit = 'กรุณาเลือกหน่วยราคา';
  }

  // รายละเอียดก้อน (ไม่บังคับ) — น้ำหนัก/ขนาดใช้ได้เมื่อระบุทรงก้อนเท่านั้น
  d.bale_shape = null;
  d.bale_weight_kg = null;
  d.bale_size = null;
  const shape = d.category === 'residue' ? String(input.bale_shape ?? '') : ''; // ข้อมูลก้อนใช้กับวัสดุเหลือใช้เท่านั้น
  if (shape) {
    if (!Object.hasOwn(BALE_SHAPES, shape)) errors.bale_shape = 'ทรงก้อนไม่ถูกต้อง';
    d.bale_shape = shape;
    const kg = toNumber(input.bale_weight_kg);
    if (kg !== null) {
      if (Number.isNaN(kg) || kg <= 0 || kg > LIMITS.maxBaleKg) errors.bale_weight_kg = `น้ำหนักต่อก้อนต้องอยู่ระหว่าง 1–${LIMITS.maxBaleKg} กก.`;
      d.bale_weight_kg = kg;
    }
    const size = cleanText(input.bale_size);
    if (charLen(size) > LIMITS.baleSize) errors.bale_size = `ไม่เกิน ${LIMITS.baleSize} ตัวอักษร`;
    d.bale_size = size || null;
  }

  d.details = cleanText(input.details, { multiline: true });
  if (charLen(d.details) > LIMITS.details) errors.details = `รายละเอียดไม่เกิน ${LIMITS.details} ตัวอักษร`;
  if (!d.details) d.details = null;

  d.contact_name = cleanText(input.contact_name);
  if (charLen(d.contact_name) < 2) errors.contact_name = 'กรุณากรอกชื่อผู้ติดต่อ';
  else if (charLen(d.contact_name) > LIMITS.name) errors.contact_name = `ไม่เกิน ${LIMITS.name} ตัวอักษร`;

  const phone = normalizePhone(input.phone);
  if (phone === null) errors.phone = 'เบอร์โทรไม่ถูกต้อง (เช่น 0812345678)';
  d.phone = phone || null;

  let line = cleanText(input.line_id);
  if (line && !new RegExp(`^@?[A-Za-z0-9._-]{1,${LIMITS.line}}$`).test(line)) {
    errors.line_id = 'LINE ID ใช้ได้เฉพาะ a-z, 0-9, จุด, ขีด, ขีดล่าง';
  }
  d.line_id = line || null;

  if (!d.phone && !d.line_id && !errors.phone && !errors.line_id) {
    errors.phone = 'กรุณากรอกเบอร์โทรหรือ LINE อย่างน้อย 1 ช่องทาง';
  }

  d.province = cleanText(input.province);
  if (!PROVINCES.includes(d.province)) errors.province = 'กรุณาเลือกจังหวัด';

  for (const key of ['district', 'subdistrict']) {
    const v = cleanText(input[key]);
    if (charLen(v) > LIMITS.area) errors[key] = `ไม่เกิน ${LIMITS.area} ตัวอักษร`;
    d[key] = v || null;
  }

  const lat = toNumber(input.lat);
  const lng = toNumber(input.lng);
  if (lat === null || lng === null || Number.isNaN(lat) || Number.isNaN(lng)) {
    errors.lat = 'กรุณาคลิกเลือกตำแหน่งบนแผนที่ หรือกรอกพิกัด';
  } else if (lat < TH_BOUNDS.minLat || lat > TH_BOUNDS.maxLat || lng < TH_BOUNDS.minLng || lng > TH_BOUNDS.maxLng) {
    errors.lat = 'พิกัดต้องอยู่ในประเทศไทย';
  }
  d.lat = lat === null || Number.isNaN(lat) ? null : Math.round(lat * 1e6) / 1e6;
  d.lng = lng === null || Number.isNaN(lng) ? null : Math.round(lng * 1e6) / 1e6;

  d.pin = String(input.pin ?? '');
  if (!/^\d{4}$/.test(d.pin)) errors.pin = 'PIN ต้องเป็นตัวเลข 4 หลัก';

  return { errors, data: d };
}

/** escape อักขระพิเศษของ LIKE (ใช้คู่กับ ESCAPE '\') */
export function likeEscape(s) {
  return s.replace(/[\\%_]/g, (c) => '\\' + c);
}

// ---------- crypto (Web Crypto มีในตัว Workers ไม่ต้องลงไลบรารี) ----------

export async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function randomHex(bytes = 16) {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return [...a].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** แฮช PIN ด้วย salt ต่อรายการ + pepper (secret ฝั่งเซิร์ฟเวอร์ ถ้าตั้งไว้) — ไม่เก็บ PIN ตัวจริง */
export function hashPin(pin, salt, pepper = '') {
  return sha256Hex(`${salt}:${pin}:${pepper || ''}`);
}

/** เปรียบเทียบสตริงแบบเวลาคงที่ กัน timing attack */
export function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function clientIp(request) {
  return request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() || 'unknown';
}

/** อ่าน JSON body อย่างปลอดภัย (จำกัดขนาด + ต้องเป็น object) */
export async function readJsonBody(request) {
  const ct = request.headers.get('content-type') || '';
  if (!ct.toLowerCase().includes('application/json')) {
    return { error: errorJson('ต้องส่งข้อมูลแบบ application/json', 415) };
  }
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > LIMITS.maxBodyBytes) {
    return { error: errorJson('ข้อมูลมีขนาดใหญ่เกินไป', 413) };
  }
  try {
    const body = JSON.parse(raw);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('not object');
    return { body };
  } catch {
    return { error: errorJson('รูปแบบ JSON ไม่ถูกต้อง', 400) };
  }
}

// ---------- ข้อความ error ที่อ่านเข้าใจได้ ----------
export const SCHEMA_VERSION = '1.2';
const REQUIRED_COLUMNS = ['category', 'certifications', 'cert_other', 'bale_shape', 'bale_weight_kg', 'bale_size'];

/** ตรวจว่า error มาจากฐานข้อมูลที่ยังไม่ได้สร้าง/อัปเกรดหรือไม่ แล้วแปลเป็นข้อความที่บอกวิธีแก้ */
export function dbErrorMessage(err, fallback) {
  const msg = String(err?.message || err || '');
  if (/no such table/i.test(msg)) {
    return 'ฐานข้อมูลยังไม่พร้อม กรุณารีเฟรชหน้าเว็บแล้วลองใหม่ (ถ้ายังไม่หาย ให้เปิด /api/health เพื่อดูสาเหตุ)';
  }
  if (/no such column|has no column named|CHECK constraint failed: material/i.test(msg)) {
    return 'ฐานข้อมูลยังไม่พร้อม กรุณารีเฟรชหน้าเว็บแล้วลองใหม่ (ถ้ายังไม่หาย ให้เปิด /api/health เพื่อดูสาเหตุ)';
  }
  return fallback;
}

/** ตรวจโครงสร้างตาราง ใช้ใน /api/health */
export async function checkSchema(db) {
  const { results } = await db.prepare('PRAGMA table_info(listings)').all();
  if (!results.length) return { ok: false, problem: 'missing_table', missing: ['listings'] };
  const have = new Set(results.map((r) => r.name));
  const missing = REQUIRED_COLUMNS.filter((c) => !have.has(c));
  return missing.length ? { ok: false, problem: 'outdated_schema', missing } : { ok: true, missing: [] };
}
