// DELETE /api/listings/:id   body: { "pin": "1234" }                    — ลบถาวร
// PATCH  /api/listings/:id   body: { "pin": "1234", "hidden": true }    — ซ่อน / แสดงอีกครั้ง
import { SECURITY, json, errorJson, readJsonBody, hashPin, safeEqual } from '../../../lib/shared.js';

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
    return errorJson('ลบไม่สำเร็จ กรุณาลองใหม่', 500);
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
      .prepare("UPDATE listings SET is_hidden = ?, updated_at = datetime('now') WHERE id = ?")
      .bind(body.hidden ? 1 : 0, id)
      .run();
    return json({ ok: true, id, hidden: body.hidden });
  } catch (err) {
    console.error('PATCH /api/listings/:id', err);
    return errorJson('บันทึกไม่สำเร็จ กรุณาลองใหม่', 500);
  }
}
