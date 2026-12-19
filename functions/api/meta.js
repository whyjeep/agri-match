// GET /api/meta — ค่าคงที่ (บทบาท, วัสดุ, หน่วย, จังหวัด) + รายชื่ออำเภอ/ตำบลที่มีในระบบ
// ให้หน้าเว็บใช้ข้อมูลชุดเดียวกับที่ API ใช้ตรวจสอบ (single source of truth)
import {
  ROLES, MATERIALS, BALE_SHAPES, LISTING_TYPES, CATEGORIES, MATERIAL_GROUPS, CERTIFICATIONS, BALING_ROLES, OTHER_MATERIALS, QTY_UNITS, PRICE_UNITS, PROVINCES, TH_BOUNDS, json } from '../../lib/shared.js';

export async function onRequestGet({ env }) {
  let areas = [];
  try {
    const { results } = await env.DB.prepare(
      `SELECT province, district, subdistrict FROM listings
       WHERE is_hidden = 0 AND (district IS NOT NULL OR subdistrict IS NOT NULL)
       GROUP BY province, district, subdistrict
       LIMIT 5000`
    ).all();
    areas = results;
  } catch (err) {
    console.error('GET /api/meta', err); // ถ้ายังไม่ได้สร้างตาราง ก็ยังคืนค่าคงที่ได้
  }
  return json(
    { ok: true, roles: ROLES, materials: MATERIALS, listingTypes: LISTING_TYPES, categories: CATEGORIES, materialGroups: MATERIAL_GROUPS,
      otherMaterials: OTHER_MATERIALS, certifications: CERTIFICATIONS, balingRoles: BALING_ROLES, baleShapes: BALE_SHAPES, qtyUnits: QTY_UNITS, priceUnits: PRICE_UNITS, provinces: PROVINCES, bounds: TH_BOUNDS, areas },
    200,
    { 'cache-control': 'public, max-age=60' }
  );
}
