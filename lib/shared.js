// โค้ดที่ใช้ร่วมกันระหว่าง API ทุกตัว (ค่าคงที่, ตรวจสอบข้อมูล, เข้ารหัส PIN, ตอบกลับ JSON)
// ไฟล์นี้อยู่นอกโฟลเดอร์ functions/ จึงไม่ถูกมองเป็น route — Wrangler จะ bundle รวมให้อัตโนมัติ

export const ROLES = {
  buyer: 'ผู้ซื้อ',
  seller: 'ผู้ขาย',
  baler_provider: 'ผู้ให้บริการรับอัดก้อน',
  baler_customer: 'ผู้รับบริการรับอัดก้อน',
};

export const MATERIALS = {
  rice_straw: 'ฟางข้าว',
  corn_cob: 'ซังข้าวโพด',
  cane_leaf: 'ใบอ้อย',
  cassava_pulp: 'กากมันสำปะหลัง',
  other: 'อื่นๆ',
};

export const QTY_UNITS = ['ตัน', 'ก้อน', 'ไร่', 'กิโลกรัม'];
export const PRICE_UNITS = ['บาท/ตัน', 'บาท/ก้อน', 'บาท/ไร่', 'บาท/กิโลกรัม', 'บาท (เหมาจ่าย)'];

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
  area: 60,
  line: 30,
  query: 100,
  maxBodyBytes: 16 * 1024,
  maxQuantity: 10_000_000,
  maxPrice: 1_000_000_000,
};

export const SECURITY = {
  postsPerHourPerIp: 10,  // ลงประกาศได้ไม่เกิน 10 รายการ/ชั่วโมง/IP
  maxPinAttempts: 5,      // ใส่ PIN ผิดได้ 5 ครั้ง
  lockMinutes: 15,        // จากนั้นล็อกรายการนั้น 15 นาที
};

// คอลัมน์ที่เปิดเผยต่อสาธารณะได้ (ไม่รวม pin_hash, pin_salt, ip_hash)
export const PUBLIC_COLUMNS = [
  'id', 'role', 'material', 'material_other', 'quantity', 'quantity_unit', 'details',
  'price', 'price_unit', 'contact_name', 'phone', 'line_id',
  'province', 'district', 'subdistrict', 'lat', 'lng', 'created_at',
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

  d.material = String(input.material ?? '');
  if (!Object.hasOwn(MATERIALS, d.material)) errors.material = 'กรุณาเลือกชนิดวัสดุ';

  d.material_other = null;
  if (d.material === 'other') {
    const mo = cleanText(input.material_other);
    if (!mo) errors.material_other = 'กรุณาระบุชนิดวัสดุ';
    else if (charLen(mo) > LIMITS.materialOther) errors.material_other = `ไม่เกิน ${LIMITS.materialOther} ตัวอักษร`;
    d.material_other = mo;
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
