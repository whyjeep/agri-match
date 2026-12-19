// ทำงานก่อน API ทุกตัว: ตรวจว่าผูกฐานข้อมูลแล้ว และอัปเกรดฐานข้อมูลให้อัตโนมัติ (ครั้งแรกหลัง deploy)
import { ensureSchema } from '../../lib/migrate.js';
import { errorJson } from '../../lib/shared.js';

export async function onRequest(context) {
  const { env } = context;
  if (!env.DB) {
    return errorJson('ยังไม่ได้เชื่อมฐานข้อมูล: ต้องผูก D1 ชื่อ DB กับโปรเจกต์ Pages (ดู README หัวข้อ "ตรวจสอบ D1 binding")', 500);
  }
  try {
    await ensureSchema(env.DB);
  } catch (err) {
    console.error('auto-migrate failed', err);
    return errorJson(`ตั้งค่าฐานข้อมูลอัตโนมัติไม่สำเร็จ: ${String(err?.message || err).slice(0, 200)}`, 500);
  }
  return context.next();
}
