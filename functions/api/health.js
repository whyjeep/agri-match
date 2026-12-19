// GET /api/health — ตรวจสถานะระบบ: เชื่อมฐานข้อมูลได้ไหม และตารางเป็นเวอร์ชันล่าสุดหรือยัง
// เปิดในเบราว์เซอร์ได้เลย: https://<ชื่อโปรเจกต์>.pages.dev/api/health
import { SCHEMA_VERSION, checkSchema, json } from '../../lib/shared.js';

export async function onRequestGet({ env }) {
  if (!env.DB) {
    return json({ ok: false, problem: 'no_binding', message: 'ยังไม่ได้ผูกฐานข้อมูล D1 ชื่อ DB กับโปรเจกต์ Pages (ดู README ข้อ "ตรวจสอบ D1 binding")' }, 500);
  }
  try {
    const r = await checkSchema(env.DB);
    if (r.ok) return json({ ok: true, schema: SCHEMA_VERSION, message: 'ระบบพร้อมใช้งาน' });
    const message = r.problem === 'missing_table'
      ? 'ยังไม่ได้สร้างตาราง: รัน schema.sql'
      : `ฐานข้อมูลยังเป็นเวอร์ชันเก่า ขาดคอลัมน์ ${r.missing.join(', ')}: รัน migration ตามหัวข้อ "อัปเกรดจากเวอร์ชันก่อน" ใน README`;
    return json({ ok: false, problem: r.problem, missing: r.missing, message }, 500);
  } catch (err) {
    return json({ ok: false, problem: 'db_error', message: String(err?.message || err) }, 500);
  }
}
