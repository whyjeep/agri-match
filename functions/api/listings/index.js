// GET  /api/listings  — ดึงรายการ (รองรับตัวกรอง)
// POST /api/listings  — ลงประกาศใหม่
import {
  ROLES, MATERIALS, PUBLIC_COLUMNS, SECURITY, LIMITS,
  json, errorJson, cleanText, likeEscape, validateListing,
  readJsonBody, sha256Hex, randomHex, hashPin, clientIp,
} from '../../../lib/shared.js';

/**
 * Query params ที่รองรับ:
 *   role        = all | buyer | seller | baler_provider | baler_customer
 *   material    = all | rice_straw | corn_cob | cane_leaf | cassava_pulp | other
 *   province    = ชื่อจังหวัด (ตรงตัว)
 *   district    = อำเภอ (ค้นหาบางส่วน)
 *   subdistrict = ตำบล (ค้นหาบางส่วน)
 *   q           = คำค้น (ชื่อ, รายละเอียด, วัสดุอื่นๆ, พื้นที่)
 *   limit       = 1–1000 (ค่าเริ่มต้น 500)
 */
const CACHE_SECONDS = 30; // แคชผลค้นหาที่ edge 30 วินาที ช่วยประหยัดโควตา rows read ของ D1 (ฟรี 5 ล้าน/วัน)

export async function onRequestGet(context) {
  const { request } = context;
  const cache = caches.default;
  const cacheKey = new Request(request.url, { method: 'GET' });
  const hit = await cache.match(cacheKey);
  if (hit) return hit;

  const res = await queryListings(context);
  if (res.status === 200) {
    res.headers.set('cache-control', `public, max-age=${CACHE_SECONDS}`);
    context.waitUntil(cache.put(cacheKey, res.clone()));
  }
  return res;
}

async function queryListings({ request, env }) {
  const p = new URL(request.url).searchParams;
  const where = ['is_hidden = 0'];
  const args = [];

  const material = p.get('material') || 'all';
  if (material !== 'all') {
    if (!Object.hasOwn(MATERIALS, material)) return errorJson('ชนิดวัสดุไม่ถูกต้อง');
    where.push('material = ?');
    args.push(material);
  }

  const province = cleanText(p.get('province')).slice(0, LIMITS.area);
  if (province) {
    where.push('province = ?');
    args.push(province);
  }

  for (const key of ['district', 'subdistrict']) {
    const v = cleanText(p.get(key)).slice(0, LIMITS.area);
    if (v) {
      where.push(`${key} LIKE ? ESCAPE '\\'`); // key มาจาก whitelist ด้านบน ไม่ใช่จากผู้ใช้
      args.push(`%${likeEscape(v)}%`);
    }
  }

  const q = cleanText(p.get('q')).slice(0, LIMITS.query);
  if (q) {
    const cols = ['contact_name', 'details', 'material_other', 'province', 'district', 'subdistrict'];
    where.push('(' + cols.map((c) => `${c} LIKE ? ESCAPE '\\'`).join(' OR ') + ')');
    const like = `%${likeEscape(q)}%`;
    cols.forEach(() => args.push(like));
  }

  const role = p.get('role') || 'all';
  if (role !== 'all' && !Object.hasOwn(ROLES, role)) return errorJson('บทบาทไม่ถูกต้อง');

  const limit = Math.min(Math.max(parseInt(p.get('limit'), 10) || 500, 1), 1000);
  const baseWhere = where.join(' AND ');
  const listWhere = role === 'all' ? baseWhere : `${baseWhere} AND role = ?`;
  const listArgs = role === 'all' ? args : [...args, role];

  try {
    // ใช้ batch: ดึงรายการ + นับจำนวนต่อบทบาท (ตามตัวกรองอื่นๆ) ในรอบเดียว
    const [list, counts] = await env.DB.batch([
      env.DB.prepare(
        `SELECT ${PUBLIC_COLUMNS} FROM listings WHERE ${listWhere} ORDER BY created_at DESC, id DESC LIMIT ?`
      ).bind(...listArgs, limit),
      env.DB.prepare(`SELECT role, COUNT(*) AS n FROM listings WHERE ${baseWhere} GROUP BY role`).bind(...args),
    ]);

    const countMap = { all: 0, buyer: 0, seller: 0, baler_provider: 0, baler_customer: 0 };
    for (const r of counts.results) {
      countMap[r.role] = r.n;
      countMap.all += r.n;
    }
    return json({ ok: true, items: list.results, counts: countMap });
  } catch (err) {
    console.error('GET /api/listings', err);
    return errorJson('ไม่สามารถดึงข้อมูลได้ในขณะนี้', 500);
  }
}

export async function onRequestPost({ request, env }) {
  const { body, error } = await readJsonBody(request);
  if (error) return error;

  // honeypot: ช่องซ่อนที่คนจริงมองไม่เห็น ถ้ามีค่าแปลว่าเป็นบอท
  if (body.website) return errorJson('ไม่สามารถบันทึกข้อมูลได้', 400);

  const { errors, data } = validateListing(body);
  if (Object.keys(errors).length) {
    return errorJson('ข้อมูลไม่ครบหรือไม่ถูกต้อง', 422, { fields: errors });
  }

  try {
    const ipHash = await sha256Hex(`${clientIp(request)}|${env.IP_SALT || 'agri-match-default-salt'}`);
    const recent = await env.DB
      .prepare(`SELECT COUNT(*) AS n FROM listings WHERE ip_hash = ? AND created_at > datetime('now', '-1 hour')`)
      .bind(ipHash)
      .first();
    if (recent && recent.n >= SECURITY.postsPerHourPerIp) {
      return errorJson('ลงประกาศถี่เกินไป กรุณารอสักครู่แล้วลองใหม่', 429);
    }

    const salt = randomHex(16);
    const pinHash = await hashPin(data.pin, salt, env.PIN_PEPPER);

    const result = await env.DB.prepare(
      `INSERT INTO listings
        (role, material, material_other, quantity, quantity_unit, details, price, price_unit,
         contact_name, phone, line_id, province, district, subdistrict, lat, lng,
         pin_hash, pin_salt, ip_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      data.role, data.material, data.material_other, data.quantity, data.quantity_unit, data.details,
      data.price, data.price_unit, data.contact_name, data.phone, data.line_id,
      data.province, data.district, data.subdistrict, data.lat, data.lng,
      pinHash, salt, ipHash
    ).run();

    return json({ ok: true, id: result.meta.last_row_id }, 201);
  } catch (err) {
    console.error('POST /api/listings', err);
    return errorJson('บันทึกข้อมูลไม่สำเร็จ กรุณาลองใหม่', 500);
  }
}
