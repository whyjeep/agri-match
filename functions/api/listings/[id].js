// POST   /api/listings/:id   body: { "pin": "1234" }                    — ตรวจ PIN แล้วส่งข้อมูลเต็มกลับ (ใช้ก่อนแก้ไข รวมถึงประกาศที่ซ่อนอยู่)
// PUT    /api/listings/:id   body: { ...ข้อมูลประกาศ, "pin": "1234", "new_pin": "5678"(ไม่บังคับ) } — แก้ไขประกาศ
// PATCH  /api/listings/:id   body: { "pin": "1234", "hidden": true }    — ซ่อน / แสดงอีกครั้ง
// DELETE /api/listings/:id   body: { "pin": "1234" }                    — ลบถาวร
import {
  SECURITY, PUBLIC_COLUMNS, json, errorJson, readJsonBody, hashPin, safeEqual, randomHex, validateListing, dbErrorMessage,
} from '../../../lib/shared.js';

function parseId(params) {
  const raw = String(params.id ?? '');
  return /^\d{1,12}$/.test(raw) ? Number(raw) : null;
}

/** ตรวจ PIN พร้อมระบบล็อกเมื่อใส่ผิดหลายครั้ง คืน null ถ้าผ่าน หรือ Response ถ้าไม่ผ่าน */
async function verifyOwner(env, id, pin) {
  if (!/^\d{4}$/.test(String(pin ?? ''))) return errorJson('PIN ต้องเป็นตัวเลข 4 หลัก', 400);

  const row = await env.DB
    .prepare('SELECT pin_hash, pin_salt, failed_attempts, locked_until FROM listings WHERE id = ?')
    .bind(id)
    .first();
  if (!row) return errorJson('ไม่พบประกาศนี้', 404);

  const now = Date.now();
  if (row.locked_until && row.locked_until > now) {
    const mins = Math.ceil((row.locked_until - now) / 60000);
    return errorJson(`ใส่ PIN ผิดหลายครั้ง กรุณารออีก ${mins} นาที`, 429);
  }

  const hash = await hashPin(String(pin), row.pin_salt, env.PIN_PEPPER);
  if (!safeEqual(hash, row.pin_hash)) {
    const fails = (row.failed_attempts || 0) + 1;
    if (fails >= SECURITY.maxPinAttempts) {
      await env.DB
        .prepare('UPDATE listings SET failed_attempts = 0, locked_until = ? WHERE id = ?')
        .bind(now + SECURITY.lockMinutes * 60_000, id)
        .run();
      return errorJson(`ใส่ PIN ผิดเกิน ${SECURITY.maxPinAttempts} ครั้ง ประกาศนี้ถูกล็อก ${SECURITY.lockMinutes} นาที`, 429);
    }
    await env.DB.prepare('UPDATE listings SET failed_attempts = ? WHERE id = ?').bind(fails, id).run();
    return errorJson(`PIN ไม่ถูกต้อง (เหลืออีก ${SECURITY.maxPinAttempts - fails} ครั้ง)`, 403);
  }

  if (row.failed_attempts || row.locked_until) {
    await env.DB.prepare('UPDATE listings SET failed_attempts = 0, locked_until = NULL WHERE id = ?').bind(id).run();
  }
  return null;
}

export async function onRequestDelete({ request, env, params }) {
  const id = parseId(params);
  if (id === null) return errorJson('รหัสประกาศไม่ถูกต้อง', 400);

  const { body, error } = await readJsonBody(request);
  if (error) return error;

  try {
    const denied = await verifyOwner(env, id, body.pin);
    if (denied) return denied;
    await env.DB.prepare('DELETE FROM listings WHERE id = ?').bind(id).run();
    return json({ ok: true, id, deleted: true });
  } catch (err) {
    console.error('DELETE /api/listings/:id', err);
    return errorJson(dbErrorMessage(err, 'ลบไม่สำเร็จ กรุณาลองใหม่'), 500);
  }
}

export async function onRequestPatch({ request, env, params }) {
  const id = parseId(params);
  if (id === null) return errorJson('รหัสประกาศไม่ถูกต้อง', 400);

  const { body, error } = await readJsonBody(request);
  if (error) return error;
  if (typeof body.hidden !== 'boolean') return errorJson('ต้องระบุ hidden เป็น true หรือ false', 400);

  try {
    const denied = await verifyOwner(env, id, body.pin);
    if (denied) return denied;
    await env.DB
      .prepare("UPDATE listings SET is_hidden = ? WHERE id = ?")
      .bind(body.hidden ? 1 : 0, id)
      .run();
    return json({ ok: true, id, hidden: body.hidden });
  } catch (err) {
    console.error('PATCH /api/listings/:id', err);
    return errorJson(dbErrorMessage(err, 'บันทึกไม่สำเร็จ กรุณาลองใหม่'), 500);
  }
}

export async function onRequestPost({ request, env, params }) {
  const id = parseId(params);
  if (id === null) return errorJson('รหัสประกาศไม่ถูกต้อง', 400);

  const { body, error } = await readJsonBody(request);
  if (error) return error;

  try {
    const denied = await verifyOwner(env, id, body.pin);
    if (denied) return denied;
    const item = await env.DB
      .prepare(`SELECT ${PUBLIC_COLUMNS}, is_hidden FROM listings WHERE id = ?`)
      .bind(id)
      .first();
    return json({ ok: true, item });
  } catch (err) {
    console.error('POST /api/listings/:id', err);
    return errorJson(dbErrorMessage(err, 'ดึงข้อมูลไม่สำเร็จ กรุณาลองใหม่'), 500);
  }
}

export async function onRequestPut({ request, env, params }) {
  const id = parseId(params);
  if (id === null) return errorJson('รหัสประกาศไม่ถูกต้อง', 400);

  const { body, error } = await readJsonBody(request);
  if (error) return error;

  // ตรวจข้อมูลชุดเดียวกับตอนลงประกาศ (pin ในที่นี้คือ PIN ปัจจุบัน)
  const { errors, data } = validateListing(body);
  const newPin = body.new_pin == null ? '' : String(body.new_pin);
  if (newPin && !/^\d{4}$/.test(newPin)) errors.new_pin = 'PIN ใหม่ต้องเป็นตัวเลข 4 หลัก';
  if (Object.keys(errors).length) {
    return errorJson('ข้อมูลไม่ครบหรือไม่ถูกต้อง', 422, { fields: errors });
  }

  try {
    const denied = await verifyOwner(env, id, data.pin);
    if (denied) return denied;

    const sets = [
      'role = ?', 'category = ?', 'material = ?', 'material_other = ?', 'certifications = ?', 'cert_other = ?', 'quantity = ?', 'quantity_unit = ?', 'details = ?',
      'price = ?', 'price_unit = ?', 'bale_shape = ?', 'bale_weight_kg = ?', 'bale_size = ?',
      'contact_name = ?', 'phone = ?', 'line_id = ?', 'province = ?', 'district = ?', 'subdistrict = ?',
      'lat = ?', 'lng = ?', "updated_at = datetime('now')",
    ];
    const args = [
      data.role, data.category, data.material, data.material_other, data.certifications, data.cert_other, data.quantity, data.quantity_unit, data.details,
      data.price, data.price_unit, data.bale_shape, data.bale_weight_kg, data.bale_size,
      data.contact_name, data.phone, data.line_id, data.province, data.district, data.subdistrict,
      data.lat, data.lng,
    ];
    if (newPin) {
      const salt = randomHex(16);
      sets.push('pin_hash = ?', 'pin_salt = ?');
      args.push(await hashPin(newPin, salt, env.PIN_PEPPER), salt);
    }
    await env.DB.prepare(`UPDATE listings SET ${sets.join(', ')} WHERE id = ?`).bind(...args, id).run();
    return json({ ok: true, id, pinChanged: Boolean(newPin) });
  } catch (err) {
    console.error('PUT /api/listings/:id', err);
    return errorJson(dbErrorMessage(err, 'บันทึกการแก้ไขไม่สำเร็จ กรุณาลองใหม่'), 500);
  }
}
