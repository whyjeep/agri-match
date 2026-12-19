// ไอคอนชนิดสินค้า (SVG วาดขึ้นเอง ใช้ได้ฟรี ไม่ต้องโหลดไฟล์ภายนอก) — viewBox 0 0 32 32
// ใช้ทั้งในหมุดบนแผนที่และในการ์ดรายการ

const svg = (body) => `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;

// ---------- ส่วนประกอบที่ใช้ซ้ำ ----------
const manurePile = (fill = '#8B5A2B', shade = '#6B4220') => `
  <path d="M3 26c0-4 3-6 6-6 0-4 3-7 7-7s7 3 7 7c3 0 6 2 6 6z" fill="${fill}" stroke="${shade}" stroke-width="1.3" stroke-linejoin="round"/>
  <path d="M10 22c1.5-1 3-1 4.5 0M17 18c1.5-1 3-1 4.5 0M19 23c1.5-1 3-1 4.5 0" stroke="${shade}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;

export const ICONS = {
  // ก้อนฟางทรงสี่เหลี่ยม
  bale_square: svg(`
    <path d="M4 11l5-5h20l-5 5z" fill="#F4D77E" stroke="#A47E1B" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M24 11l5-5v15l-5 5z" fill="#D4A93E" stroke="#A47E1B" stroke-width="1.2" stroke-linejoin="round"/>
    <rect x="4" y="11" width="20" height="15" fill="#E9C46A" stroke="#A47E1B" stroke-width="1.2"/>
    <path d="M6 15h16M6 19h16M6 23h16" stroke="#C9A13B" stroke-width=".9"/>
    <path d="M10 11v15M18 11v15M15 6l-5 5M23 6l-5 5" stroke="#6E4F0C" stroke-width="1.6"/>`),

  // ก้อนฟางทรงกลม
  bale_round: svg(`
    <path d="M9 6h13a10 10 0 0 1 0 20H9z" fill="#D4A93E" stroke="#A47E1B" stroke-width="1.2"/>
    <circle cx="11" cy="16" r="10" fill="#E9C46A" stroke="#A47E1B" stroke-width="1.2"/>
    <path d="M11 16m-6.5 0a6.5 6.5 0 1 1 6.5 6.5M11 16m-3.3 0a3.3 3.3 0 1 1 3.3 3.3" fill="none" stroke="#A47E1B" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M16 7.2h6M16 24.8h6" stroke="#6E4F0C" stroke-width="1.4"/>`),

  // ซังข้าวโพด / ฝักข้าวโพด
  corn_cob: svg(`
    <ellipse cx="17" cy="15" rx="6" ry="11" transform="rotate(30 17 15)" fill="#F2C94C" stroke="#B8860B" stroke-width="1.2"/>
    <path d="M12 9l9 5M10.5 13l9 5M9.5 17.5l8 4.5M15 6l7 4M14 8.5l-3.5 6M18 10.5l-3.5 6M21.5 12.5l-3.5 6" stroke="#C99A16" stroke-width=".9"/>
    <path d="M10 27c-2-5 0-9 4-11-1 4 0 8 3 10zM10 27c1-6 5-9 9-9-3 2-4 6-4 9z" fill="#6DA544" stroke="#3E7A23" stroke-width="1" stroke-linejoin="round"/>`),

  // ต้นข้าวโพด (ข้าวโพดเลี้ยงสัตว์)
  corn_plant: svg(`
    <path d="M16 30V5" stroke="#3E7A23" stroke-width="2" stroke-linecap="round"/>
    <path d="M16 5l-2-3M16 5l2-3M16 5V1.5" stroke="#C9A13B" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M16 24C11 22 7 23 3 26c4-5 8-6 13-5zM16 14c5-3 9-3 13 0-5-1-9 0-13 3zM16 20c-4-3-8-4-12-3 4-2 8-2 12 0z" fill="#6DA544" stroke="#3E7A23" stroke-width=".8" stroke-linejoin="round"/>
    <ellipse cx="20" cy="19" rx="2.6" ry="5" transform="rotate(20 20 19)" fill="#F2C94C" stroke="#B8860B" stroke-width="1"/>
    <path d="M17.5 23c1-3 3-5 5-5" stroke="#6DA544" stroke-width="1.6" fill="none"/>`),

  // ใบอ้อย
  cane_leaf: svg(`
    <path d="M16 30c0-8-1-14-3-20M16 30c1-8 3-13 7-18M16 30c-2-6-6-10-11-12M16 30c3-5 7-8 12-8" stroke="#4E9A2E" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M13 10c-1-3-1-6 0-8M23 12c1-3 3-5 6-6M5 18c-1-2-2-3-3-3M28 22c1 0 2 0 3 1" stroke="#9BCB6B" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M12 30h8" stroke="#8B6B2E" stroke-width="2" stroke-linecap="round"/>`),

  // ลำอ้อย
  sugarcane: svg(`
    <rect x="9" y="6" width="5" height="24" rx="2" fill="#A3C754" stroke="#5E7F1F" stroke-width="1.1"/>
    <rect x="17" y="9" width="5" height="21" rx="2" fill="#C2A24A" stroke="#7E6420" stroke-width="1.1"/>
    <path d="M9 13h5M9 20h5M9 26h5M17 15h5M17 21h5M17 26h5" stroke="#4A651A" stroke-width="1.3"/>
    <path d="M11.5 6C9 3 6 2 3 3M11.5 6c2-3 5-4 8-3M19.5 9c2-3 5-4 9-3" stroke="#4E9A2E" stroke-width="1.6" fill="none" stroke-linecap="round"/>`),

  // หัวมันสำปะหลัง
  cassava: svg(`
    <path d="M16 13V3M16 6l-4-3M16 6l4-3" stroke="#4E9A2E" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M15 13c-6 1-11 6-12 13 4-1 9-5 12-10z" fill="#9A6A3A" stroke="#6B4220" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M16 13c-2 6-2 12 0 18 2-6 2-12 0-18z" fill="#B07A45" stroke="#6B4220" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M17 13c6 1 11 6 12 13-4-1-9-5-12-10z" fill="#9A6A3A" stroke="#6B4220" stroke-width="1.1" stroke-linejoin="round"/>`),

  // กากมันสำปะหลัง (กองกาก)
  cassava_pulp: svg(`
    <path d="M2 27c2-9 8-15 14-15s12 6 14 15z" fill="#EADFC6" stroke="#A08A5C" stroke-width="1.2" stroke-linejoin="round"/>
    <g fill="#C7B488"><circle cx="10" cy="22" r="1.2"/><circle cx="15" cy="18" r="1.2"/><circle cx="20" cy="21" r="1.2"/><circle cx="24" cy="25" r="1.2"/><circle cx="14" cy="25" r="1.2"/><circle cx="18" cy="15" r="1"/></g>
    <path d="M22 9c2-2 4-2 6 0-2 2-4 2-6 0zM22 9l-3 3" fill="#9A6A3A" stroke="#6B4220" stroke-width="1"/>`),

  // ต้นข้าว
  rice: svg(`
    <path d="M14 30C14 20 15 12 19 5" stroke="#6B8E23" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M19 5c3 1 5 4 6 8" stroke="#B8860B" stroke-width="1.2" fill="none"/>
    <g fill="#E3B341" stroke="#A07818" stroke-width=".7">
      <ellipse cx="20.5" cy="6.5" rx="1.4" ry="2.2" transform="rotate(-30 20.5 6.5)"/>
      <ellipse cx="22.5" cy="9" rx="1.4" ry="2.2" transform="rotate(-20 22.5 9)"/>
      <ellipse cx="24" cy="12" rx="1.4" ry="2.2" transform="rotate(-10 24 12)"/>
      <ellipse cx="17.5" cy="9" rx="1.4" ry="2.2" transform="rotate(20 17.5 9)"/>
      <ellipse cx="22" cy="14.5" rx="1.3" ry="2" transform="rotate(10 22 14.5)"/>
    </g>
    <path d="M14 30c-3-5-7-8-11-9M14 30c0-6-3-11-6-14M15 30c2-6 3-9 6-12" stroke="#4E9A2E" stroke-width="1.6" fill="none" stroke-linecap="round"/>`),

  // พืชผัก (ผักใบ)
  vegetable: svg(`
    <path d="M16 29c-8 0-13-5-13-11 0-3 2-5 4-5-1-4 2-8 6-7 1-3 5-3 6 0 4-1 7 3 6 7 2 0 4 2 4 5 0 6-5 11-13 11z" fill="#7BC043" stroke="#3E7A23" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M16 29V11M16 18l-5-4M16 18l5-4M16 24l-7-4M16 24l7-4" stroke="#3E7A23" stroke-width="1.1" fill="none" stroke-linecap="round"/>`),

  // ต้นกล้า (พืชอื่นๆ)
  sprout: svg(`
    <path d="M16 29V14" stroke="#3E7A23" stroke-width="2" stroke-linecap="round"/>
    <path d="M16 16C16 10 12 6 5 6c0 6 4 10 11 10zM16 13c0-5 4-9 11-9 0 6-4 9-11 9z" fill="#7BC043" stroke="#3E7A23" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M9 29h14" stroke="#8B6B2E" stroke-width="2.2" stroke-linecap="round"/>`),

  // วัสดุเหลือใช้อื่นๆ (ใบไม้ + ลูกศรหมุนเวียน)
  residue_other: svg(`
    <path d="M6 26C6 14 14 6 27 5c-1 13-9 21-21 21z" fill="#9BCB6B" stroke="#4E7F2A" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M6 26C11 19 16 14 22 10" stroke="#4E7F2A" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <path d="M13 21a5 5 0 1 0 2-6" stroke="#2F6B3A" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <path d="M14 12.5l1.5 2.8-3 .6z" fill="#2F6B3A"/>`),

  // มูลสัตว์ (กอง) — แยกชนิดด้วยป้ายสัตว์เล็กมุมหมุด
  manure: svg(manurePile()),

  // ถ่านไบโอชาร์
  biochar: svg(`
    <path d="M4 25l3-7 6-2 4 4-1 6z" fill="#2B2B2B" stroke="#111" stroke-width="1"/>
    <path d="M14 26l2-9 7-4 5 5-1 8z" fill="#3A3A3A" stroke="#111" stroke-width="1"/>
    <path d="M10 15l3-7 6-1 3 5-4 4z" fill="#333" stroke="#111" stroke-width="1"/>
    <path d="M8 19l3-1M18 17l3-2M14 10l2-1M23 18l2 2" stroke="#8A8A8A" stroke-width="1" stroke-linecap="round"/>
    <path d="M24 9c0-2 1-3 2-4 0 2 2 2 2 4a2 2 0 0 1-4 0z" fill="#E8833A"/>`),

  // กระสอบ (วัสดุการเกษตรอื่นๆ)
  sack: svg(`
    <path d="M10 8c-4 4-6 9-6 13 0 5 5 8 12 8s12-3 12-8c0-4-2-9-6-13z" fill="#D9C39A" stroke="#8C7449" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M10 8l2-5h8l2 5" fill="#CDB487" stroke="#8C7449" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M9.5 8h13" stroke="#6E4F0C" stroke-width="2" stroke-linecap="round"/>
    <path d="M11 19h10M12 23h8" stroke="#8C7449" stroke-width="1.2" stroke-linecap="round"/>`),
};

/** รหัสชนิดสินค้า → ไอคอน (+ ป้ายเล็ก emoji สำหรับมูลสัตว์) */
const MATERIAL_ICON = {
  rice_straw: 'bale_square',
  corn_cob: 'corn_cob',
  cane_leaf: 'cane_leaf',
  cassava_pulp: 'cassava_pulp',
  other: 'residue_other',
  rice: 'rice',
  sugarcane: 'sugarcane',
  cassava: 'cassava',
  feed_corn: 'corn_plant',
  vegetable: 'vegetable',
  crop_other: 'sprout',
  chicken_manure: 'manure',
  cow_manure: 'manure',
  goat_manure: 'manure',
  pig_manure: 'manure',
  biochar: 'biochar',
  input_other: 'sack',
};
const BADGE = { chicken_manure: '🐔', cow_manure: '🐄', goat_manure: '🐐', pig_manure: '🐖' };

/** เลือกไอคอนตามประกาศ: ถ้าระบุทรงก้อน ใช้รูปก้อนฟางตามทรง (สี่เหลี่ยม/กลม) */
export function iconFor(it) {
  let key = MATERIAL_ICON[it.material] || 'sprout';
  if (it.bale_shape === 'round') key = 'bale_round';
  else if (it.bale_shape === 'square') key = 'bale_square';
  return { key, svg: ICONS[key], badge: BADGE[it.material] || '' };
}
