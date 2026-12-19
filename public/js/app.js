/* global L */
// Agri-Match จับคู่ธุรกิจเกษตร — หน้าเว็บหลัก (Vanilla JS + Leaflet, ไม่มี build step)
import { iconFor } from './icons.js';

// ---------- Utilities ----------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** escape HTML ทุกครั้งก่อนนำข้อมูลผู้ใช้ไปใส่ใน innerHTML (กัน XSS) */
const esc = (v) =>
  String(v ?? '').replace(/[&<>"'`]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[c]));

const fmtNum = (n) => Number(n).toLocaleString('th-TH', { maximumFractionDigits: 2 });
const fmtDate = (s) => {
  const d = new Date(String(s).replace(' ', 'T') + 'Z');
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' });
};
const debounce = (fn, ms = 300) => {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
};

let toastTimer;
function toast(msg, isError = false, ms = 3500) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.toggle('error', isError);
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

async function api(path, { method = 'GET', body, signal } = {}) {
  const opts = { method, signal, headers: {} };
  if (body !== undefined) {
    opts.headers['content-type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(path, opts);
  let data = null;
  try { data = await res.json(); } catch { /* ไม่ใช่ JSON */ }
  if (!res.ok || (data && data.ok === false)) {
    const err = new Error(data?.error || `เกิดข้อผิดพลาด (${res.status})`);
    err.status = res.status;
    err.fields = data?.fields || {};
    throw err;
  }
  return data;
}

// localStorage อาจใช้ไม่ได้ในบางเบราว์เซอร์ จึงห่อด้วย try/catch
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* ignore */ } },
};

// ---------- State ----------
const ROLE_ORDER = ['buyer', 'seller', 'baler_provider', 'baler_customer'];
const PRICE_LABEL = {
  buyer: 'ราคาที่ต้องการซื้อ',
  seller: 'ราคาที่ต้องการขาย',
  baler_provider: 'ราคาค่าบริการ',
  baler_customer: 'งบ/ราคาที่ยินดีจ่าย',
};
const QTY_LABEL = {
  buyer: 'ปริมาณที่ต้องการ',
  seller: 'ปริมาณที่มี',
  baler_provider: 'กำลังรับงาน',
  baler_customer: 'ปริมาณงาน',
};

const state = {
  meta: null,
  filters: { role: 'all', category: 'all', material: 'all', cert: 'all', bale_shape: 'all', province: '', district: '', subdistrict: '', q: '' },
  items: [],
  markers: new Map(), // id -> Leaflet marker
  activeId: null,
  loadCtrl: null,
  cacheBust: 0,
  editing: null, // { id, pin } เมื่ออยู่ในโหมดแก้ไข
};

const BALE_SIZE_HINT = { square: 'เช่น 35×45×80 ซม.', round: 'เช่น Ø1.2 × 1.2 ม.' };

let map, cluster, pickMap, pickMarker;

// ---------- Init ----------
init().catch((err) => {
  console.error(err);
  toast('โหลดข้อมูลเริ่มต้นไม่สำเร็จ กรุณารีเฟรชหน้า', true, 8000);
});

async function init() {
  initMap();
  state.meta = await api('/api/meta');
  buildFilterControls();
  buildForm();
  bindEvents();
  await loadListings({ fit: true });
}

// ---------- Main map ----------
const iconCache = {};
/** หมุด: สีตามบทบาท + รูปชนิดสินค้าตรงกลาง (+ ป้ายสัตว์สำหรับมูลสัตว์) */
function markerIcon(it) {
  const role = it.role || 'seller';
  const ic = iconFor(it);
  const key = `${role}|${ic.key}|${ic.badge}`;
  if (!iconCache[key]) {
    iconCache[key] = L.divIcon({
      className: `pin-icon r-${role}`,
      html: `<div class="mpin"><div class="mpin-head"><span class="mpin-ico">${ic.svg}</span></div>${ic.badge ? `<span class="mpin-badge">${ic.badge}</span>` : ''}</div>`,
      iconSize: [40, 52],
      iconAnchor: [20, 51],
      popupAnchor: [0, -46],
    });
  }
  return iconCache[key];
}
/** ไอคอนเล็กสำหรับการ์ด */
function smallIconHtml(it) {
  const ic = iconFor(it);
  return `<span class="ico-sm">${ic.svg}${ic.badge ? `<span class="ico-badge">${ic.badge}</span>` : ''}</span>`;
}
/** ข้อมูลจากฟอร์ม ใช้เลือกรูปหมุดบนแผนที่เลือกพิกัด */
function formIconData() {
  const form = $('#formAdd');
  return { role: currentRole() || 'seller', material: form.material.value, bale_shape: form.bale_shape.value };
}
function refreshPickIcon() {
  if (pickMarker) pickMarker.setIcon(markerIcon(formIconData()));
}

function initMap() {
  map = L.map('map', { zoomControl: true, preferCanvas: false }).setView([13.4, 101.0], 6);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);

  cluster = L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 45, spiderfyOnMaxZoom: true });
  map.addLayer(cluster);

  map.on('popupopen', (e) => {
    const id = e.popup._source?.options?.listingId;
    if (id) setActive(id, { scrollCard: true });
  });
}

function addLegend() {
  const legend = L.control({ position: 'bottomleft' });
  legend.onAdd = () => {
    const div = L.DomUtil.create('div', 'legend');
    div.innerHTML = ROLE_ORDER.map((r) => `<div class="r-${r}"><i></i>${esc(state.meta.roles[r])}</div>`).join('')
      + '<div class="legend-note">สีหมุด = บทบาท · รูปในหมุด = ชนิดสินค้า</div>';
    return div;
  };
  legend.addTo(map);
}

// ---------- Rendering helpers ----------
function isOtherMaterial(code) {
  return (state.meta.otherMaterials || ['other']).includes(code);
}
/** ชื่อที่แสดง: "อื่นๆ" ใช้ชื่อที่ผู้ใช้พิมพ์, ชนิดอื่นแสดง "ข้าว (หอมมะลิ 105)" */
function materialName(it) {
  const label = state.meta.materials[it.material] || it.material;
  if (isOtherMaterial(it.material)) return it.material_other || label;
  return it.material_other ? `${label} (${it.material_other})` : label;
}
function categoryText(it) {
  return state.meta.categories?.[it.category || 'residue']?.short || '';
}
function certsHtml(it) {
  if (!it.certifications) return '';
  const names = state.meta.certifications || {};
  const badges = String(it.certifications).split(',').filter(Boolean).map((c) => {
    const label = c === 'other' ? it.cert_other || names.other : names[c] || c;
    return `<span class="cert cert-${esc(c)}">✓ ${esc(label)}</span>`;
  });
  return badges.length ? `<div class="certs">${badges.join('')}</div>` : '';
}
function areaText(it) {
  const parts = [];
  if (it.subdistrict) parts.push(`ต.${it.subdistrict}`);
  if (it.district) parts.push(`อ.${it.district}`);
  parts.push(it.province === 'กรุงเทพมหานคร' ? it.province : `จ.${it.province}`);
  return parts.join(' ');
}
function qtyText(it) {
  return it.quantity != null ? `${fmtNum(it.quantity)} ${it.quantity_unit || ''}`.trim() : '';
}
function priceText(it) {
  return it.price != null ? `${fmtNum(it.price)} ${it.price_unit || 'บาท'}` : 'ราคาตามตกลง';
}
function baleText(it) {
  if (!it.bale_shape) return '';
  const parts = [`ก้อน${state.meta.baleShapes?.[it.bale_shape] || ''}`];
  if (it.bale_weight_kg != null) parts.push(`${fmtNum(it.bale_weight_kg)} กก./ก้อน`);
  if (it.bale_size) parts.push(it.bale_size);
  return parts.join(' · ');
}
/** ลิงก์นำทาง Google Maps (URL ธรรมดา ไม่ต้องใช้ API key ไม่มีค่าใช้จ่าย เปิดแอป Google Maps บนมือถือได้) */
function navUrl(it) {
  const lat = Number(it.lat).toFixed(6);
  const lng = Number(it.lng).toFixed(6);
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}
function navHtml(it) {
  return `<a class="nav-link" href="${esc(navUrl(it))}" target="_blank" rel="noopener noreferrer">🧭 นำทางด้วย Google Maps</a>`;
}
function footText(it) {
  const edited = it.updated_at && it.updated_at !== it.created_at;
  return `#${esc(it.id)} · ${esc(fmtDate(it.created_at))}${edited ? ` · <span class="edited">แก้ไข ${esc(fmtDate(it.updated_at))}</span>` : ''}`;
}

function contactHtml(it) {
  const out = [`<span>👤 ${esc(it.contact_name)}</span>`];
  if (it.phone) {
    const tel = String(it.phone).replace(/[^\d+]/g, '');
    out.push(`<a href="tel:${esc(tel)}">📞 ${esc(it.phone)}</a>`);
  }
  if (it.line_id) {
    const url = `https://line.me/ti/p/~${encodeURIComponent(String(it.line_id).replace(/^@/, ''))}`;
    out.push(`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">💬 LINE: ${esc(it.line_id)}</a>`);
  }
  return `<div class="contact">${out.join('')}</div>`;
}

function popupHtml(it) {
  const qty = qtyText(it);
  return `
    <div class="pop r-${esc(it.role)}">
      <span class="tag r-${esc(it.role)}">${esc(state.meta.roles[it.role])}</span>
      <div class="cat-line">${esc(categoryText(it))}</div>
      <h3 class="title-ico">${smallIconHtml(it)}<span>${esc(materialName(it))}</span></h3>
      ${certsHtml(it)}
      <dl>
        ${qty ? `<dt>ปริมาณ</dt><dd>${esc(qty)}</dd>` : ''}
        ${it.bale_shape ? `<dt>ก้อน</dt><dd>${esc(baleText(it))}</dd>` : ''}
        <dt>ราคา</dt><dd class="price">${esc(priceText(it))}</dd>
        <dt>พื้นที่</dt><dd>${esc(areaText(it))}</dd>
      </dl>
      ${it.details ? `<div class="details">${esc(it.details)}</div>` : ''}
      ${contactHtml(it)}
      ${navHtml(it)}
      <div class="pop-foot">
        <span>${footText(it)}</span>
        <button type="button" class="link-btn" data-manage="${esc(it.id)}">แก้ไข/ซ่อน/ลบ</button>
      </div>
    </div>`;
}

function cardHtml(it) {
  const qty = qtyText(it);
  return `
    <article class="card r-${esc(it.role)}" tabindex="0" data-id="${esc(it.id)}">
      <div class="card-top">
        <span class="tag">${esc(state.meta.roles[it.role])}</span>
        <span class="price">${esc(priceText(it))}</span>
      </div>
      <div class="cat-line">${esc(categoryText(it))}</div>
      <h3 class="title-ico">${smallIconHtml(it)}<span>${esc(materialName(it))}${qty ? ` · ${esc(qty)}` : ''}</span></h3>
      ${certsHtml(it)}
      <div class="meta">📍 ${esc(areaText(it))}</div>
      ${it.bale_shape ? `<div class="bale-line">📦 ${esc(baleText(it))}</div>` : ''}
      ${it.details ? `<p class="details">${esc(it.details)}</p>` : ''}
      ${contactHtml(it)}
      ${navHtml(it)}
      <div class="card-foot">
        <span>${footText(it)}</span>
        <button type="button" class="link-btn" data-manage="${esc(it.id)}">แก้ไข/ซ่อน/ลบ</button>
      </div>
    </article>`;
}

function render({ fit = false } = {}) {
  const { items } = state;

  // หมุด
  cluster.clearLayers();
  state.markers.clear();
  const markers = items.map((it) => {
    const m = L.marker([it.lat, it.lng], { icon: markerIcon(it), listingId: it.id, title: materialName(it) });
    m.bindPopup(() => popupHtml(it), { maxWidth: 300 });
    state.markers.set(it.id, m);
    return m;
  });
  cluster.addLayers(markers);

  if (fit && markers.length) {
    const b = L.latLngBounds(items.map((it) => [it.lat, it.lng]));
    map.fitBounds(b.pad(0.15), { maxZoom: 12 });
  }

  // การ์ด
  $('#resultCount').textContent = `พบ ${fmtNum(items.length)} รายการ`;
  $('#list').innerHTML = items.length
    ? items.map(cardHtml).join('')
    : `<div class="empty"><div class="big">🌾</div>ยังไม่มีประกาศที่ตรงกับตัวกรอง<br>ลองเปลี่ยนตัวกรอง หรือเป็นคนแรกที่ <a href="#" data-open-add>ลงประกาศ</a></div>`;
}

function renderCounts(counts) {
  for (const btn of $$('#roleTabs .role-tab')) {
    const n = counts?.[btn.dataset.role] ?? 0;
    $('.count', btn).textContent = fmtNum(n);
  }
}

function setActive(id, { scrollCard = false } = {}) {
  state.activeId = id;
  for (const c of $$('#list .card')) c.classList.toggle('active', Number(c.dataset.id) === id);
  if (scrollCard) {
    const card = $(`#list .card[data-id="${CSS.escape(String(id))}"]`);
    if (card && window.matchMedia('(min-width: 901px)').matches) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function focusListing(id) {
  const marker = state.markers.get(id);
  if (!marker) return;
  setActive(id);
  if (window.matchMedia('(max-width: 900px)').matches) {
    $('.map-wrap').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  // zoomToShowLayer จะคลายกลุ่ม (cluster) ให้เห็นหมุดก่อน แล้วค่อยเปิด popup
  map.setView(marker.getLatLng(), Math.max(map.getZoom(), 14), { animate: false });
  cluster.zoomToShowLayer(marker, () => marker.openPopup());
}

// ---------- Data loading ----------
async function loadListings({ fit = false } = {}) {
  state.loadCtrl?.abort();
  const ctrl = new AbortController();
  state.loadCtrl = ctrl;

  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(state.filters)) {
    if (v && v !== 'all') params.set(k, v);
  }
  // หลังเพิ่ม/ซ่อน/ลบ ใส่ค่าใหม่เพื่อข้ามแคช 30 วินาทีของ API ให้เห็นผลทันที
  if (state.cacheBust) params.set('_t', state.cacheBust);
  $('#resultCount').textContent = 'กำลังโหลด…';
  try {
    const data = await api(`/api/listings?${params}`, { signal: ctrl.signal });
    state.items = data.items;
    renderCounts(data.counts);
    render({ fit });
  } catch (err) {
    if (err.name === 'AbortError') return;
    console.error(err);
    $('#resultCount').textContent = 'โหลดข้อมูลไม่สำเร็จ';
    toast(err.message, true);
  }
}

async function refreshMeta() {
  try {
    state.meta = await api('/api/meta');
    updateAreaLists();
  } catch { /* ไม่ร้ายแรง */ }
}

// ---------- Filter controls ----------
function optionsHtml(entries, allLabel) {
  const head = allLabel ? `<option value="">${esc(allLabel)}</option>` : '';
  return head + entries.map(([v, label]) => `<option value="${esc(v)}">${esc(label)}</option>`).join('');
}

function buildFilterControls() {
  const { roles, materials, provinces } = state.meta;

  const tabs = [['all', 'ทั้งหมด'], ...ROLE_ORDER.map((r) => [r, roles[r]])];
  $('#roleTabs').innerHTML = tabs
    .map(([r, label]) => `
      <button type="button" class="role-tab r-${esc(r)}" role="tab" data-role="${esc(r)}" aria-selected="${r === 'all'}">
        <span class="dot"></span>${esc(label)}<span class="count">0</span>
      </button>`)
    .join('');

  const cats = state.meta.categories;
  $('#fCategory').innerHTML = optionsHtml([
    ['residue', cats.residue.label],
    ['product', 'สินค้าเกษตร (ทั้งหมด)'],
    ['crop', '— สินค้าเกษตร: พืช'],
    ['agri_input', '— สินค้าเกษตร: วัสดุการเกษตร'],
  ], 'ทุกประเภท');
  fillFilterMaterials();
  $('#fCert').innerHTML = optionsHtml(Object.entries(state.meta.certifications || {}), 'ไม่จำกัด');
  $('#fBale').innerHTML = optionsHtml(Object.entries(state.meta.baleShapes || {}), 'ทุกรูปแบบ');
  $('#fProvince').innerHTML = optionsHtml(provinces.map((p) => [p, p]), 'ทุกจังหวัด');
  addLegend();
  updateAreaLists();
}

/** สร้าง <option> แบบจัดกลุ่ม (optgroup) จาก materialGroups ตามประเภทที่อนุญาต */
function groupedMaterialOptions(allowedCats, firstLabel, { prefixCategory = false } = {}) {
  const groups = (state.meta.materialGroups || []).filter((g) => allowedCats.includes(g.category));
  const head = firstLabel ? `<option value="">${esc(firstLabel)}</option>` : '';
  return head + groups.map((g) => {
    const cat = state.meta.categories[g.category];
    const label = prefixCategory && cat.type === 'product' ? `${cat.label} · ${g.label}` : g.label;
    const opts = Object.entries(g.items).map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('');
    return `<optgroup label="${esc(label)}">${opts}</optgroup>`;
  }).join('');
}
function categoriesForFilter(f) {
  if (f === 'product') return ['crop', 'agri_input'];
  if (f && f !== 'all') return [f];
  return Object.keys(state.meta.categories);
}
function fillFilterMaterials() {
  const sel = $('#fMaterial');
  const prev = sel.value;
  sel.innerHTML = groupedMaterialOptions(categoriesForFilter(state.filters.category), 'ทุกชนิด', { prefixCategory: true });
  if (prev && sel.querySelector(`option[value="${CSS.escape(prev)}"]`)) sel.value = prev;
  else { sel.value = ''; state.filters.material = 'all'; }
}

function fillDatalist(el, values) {
  el.innerHTML = [...new Set(values.filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'th'))
    .map((v) => `<option value="${esc(v)}"></option>`)
    .join('');
}

/** สร้างตัวเลือกอำเภอ/ตำบล จากข้อมูลที่มีผู้ลงไว้แล้ว (กรองตามจังหวัด/อำเภอที่เลือก) */
function updateAreaLists() {
  const areas = state.meta?.areas || [];
  const pick = (prov, dist) => areas.filter((a) => (!prov || a.province === prov) && (!dist || a.district === dist));

  const fP = state.filters.province;
  const fD = state.filters.district;
  fillDatalist($('#dlDistrictFilter'), pick(fP).map((a) => a.district));
  fillDatalist($('#dlSubdistrictFilter'), pick(fP, fD).map((a) => a.subdistrict));

  const form = $('#formAdd');
  const p = form.province?.value;
  const d = form.district?.value;
  fillDatalist($('#dlDistrictForm'), pick(p).map((a) => a.district));
  fillDatalist($('#dlSubdistrictForm'), pick(p, d).map((a) => a.subdistrict));
}

// ---------- Add-listing form ----------
function buildForm() {
  const { roles, materials, qtyUnits, priceUnits, provinces } = state.meta;
  $('#rolePick').innerHTML = ROLE_ORDER.map((r) => `
    <label class="r-${esc(r)}">
      <input type="radio" name="role" value="${esc(r)}">
      <span class="opt"><span class="dot"></span>${esc(roles[r])}</span>
    </label>`).join('');
  $('#certPick').innerHTML = Object.entries(state.meta.certifications || {})
    .map(([v, l]) => `<label><input type="checkbox" name="certifications" value="${esc(v)}"> ${esc(l)}</label>`)
    .join('');
  syncCategory();
  $('#baleShape').innerHTML = optionsHtml(Object.entries(state.meta.baleShapes || {}), '— ไม่ระบุ / ไม่ได้อัดก้อน —');
  $('#quantityUnit').innerHTML = optionsHtml(qtyUnits.map((u) => [u, u]));
  $('#priceUnit').innerHTML = optionsHtml(priceUnits.map((u) => [u, u]));
  $('#province').innerHTML = optionsHtml(provinces.map((p) => [p, p]), '— เลือกจังหวัด —');
}

function initPickMap() {
  if (pickMap) return;
  pickMap = L.map('pickMap').setView([13.4, 101.0], 5);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap',
  }).addTo(pickMap);
  pickMap.on('click', (e) => setPickPoint(e.latlng.lat, e.latlng.lng, { pan: false }));
}

function currentRole() {
  return $('#formAdd').querySelector('input[name="role"]:checked')?.value || '';
}

function setPickPoint(lat, lng, { pan = true, zoom } = {}) {
  const form = $('#formAdd');
  form.lat.value = lat.toFixed(6);
  form.lng.value = lng.toFixed(6);
  if (!pickMarker) {
    pickMarker = L.marker([lat, lng], { draggable: true, icon: markerIcon(formIconData()) }).addTo(pickMap);
    pickMarker.on('dragend', () => {
      const p = pickMarker.getLatLng();
      form.lat.value = p.lat.toFixed(6);
      form.lng.value = p.lng.toFixed(6);
    });
  } else {
    pickMarker.setLatLng([lat, lng]);
    refreshPickIcon();
  }
  if (pan) pickMap.setView([lat, lng], zoom ?? Math.max(pickMap.getZoom(), 13));
  setFieldError('lat', '');
}

const DETAIL_TEXT = {
  residue: { label: 'ระบุชนิดวัสดุ', ph: 'เช่น แกลบ, เปลือกข้าวโพด, ต้นถั่ว' },
  crop: { label: 'ชนิด/พันธุ์', ph: 'เช่น ข้าวหอมมะลิ 105, อ้อยพันธุ์ขอนแก่น 3, คะน้า, พริก' },
  agri_input: { label: 'รายละเอียดชนิด', ph: 'เช่น มูลไก่ไข่ผสมแกลบ, มูลวัวตากแห้ง, ปุ๋ยหมัก' },
};
const MATERIAL_LABEL = { residue: 'ชนิดวัสดุ', crop: 'ชนิดพืช', agri_input: 'ชนิดวัสดุการเกษตร' };

/** ประเภทประกาศจากตัวเลือกในฟอร์ม: residue | crop | agri_input */
function formCategory() {
  const form = $('#formAdd');
  const type = form.querySelector('input[name="listing_type"]:checked')?.value || 'residue';
  if (type === 'residue') return 'residue';
  return form.querySelector('input[name="product_kind"]:checked')?.value || 'crop';
}

/** ปรับฟอร์มตามประเภท: รายการชนิด, ช่องชนิด/พันธุ์, การรับรอง, ข้อมูลก้อน */
function syncCategory() {
  const form = $('#formAdd');
  const baling = (state.meta.balingRoles || []).includes(currentRole());
  const productRadio = form.querySelector('input[name="listing_type"][value="product"]');
  productRadio.disabled = baling;
  if (baling && productRadio.checked) form.querySelector('input[name="listing_type"][value="residue"]').checked = true;
  $('#balingNote').hidden = !baling;

  const cat = formCategory();
  $('#kindPick').hidden = cat === 'residue';
  $('#certWrap').hidden = cat === 'residue';
  $('#baleRow').hidden = cat !== 'residue';
  if (cat !== 'residue' && $('#baleShape').value) { $('#baleShape').value = ''; syncBaleFields(); }
  $('#materialLabel').innerHTML = `${esc(MATERIAL_LABEL[cat])} <span class="req">*</span>`;

  const sel = $('#material');
  const prev = sel.value;
  sel.innerHTML = groupedMaterialOptions([cat], '— เลือก —');
  sel.value = prev && sel.querySelector(`option[value="${CSS.escape(prev)}"]`) ? prev : '';
  syncMaterialDetail();
  syncCertOther();
}

function syncMaterialDetail() {
  const cat = formCategory();
  const code = $('#material').value;
  const other = isOtherMaterial(code);
  const show = other || (cat !== 'residue' && Boolean(code));
  $('#materialOtherWrap').hidden = !show;
  const t = DETAIL_TEXT[cat];
  $('#materialOtherLabel').innerHTML = `${esc(t.label)} ${other ? '<span class="req">*</span>' : '<span class="muted">(ไม่บังคับ)</span>'}`;
  $('#materialOther').placeholder = t.ph;
}

function syncCertOther() {
  const checked = $('#formAdd').querySelector('input[name="certifications"][value="other"]')?.checked;
  $('#certOtherWrap').hidden = !checked;
}

function syncRoleLabels() {
  const role = currentRole();
  $('#priceLabel').textContent = PRICE_LABEL[role] || 'ราคา';
  $('#qtyLabel').textContent = QTY_LABEL[role] || 'ปริมาณ';
  refreshPickIcon();
}

function setFieldError(name, msg) {
  const form = $('#formAdd');
  for (const el of $$(`[data-err="${name}"]`, form)) el.textContent = msg || '';
  const input = form.elements[name];
  if (input && input.classList) input.classList.toggle('invalid', Boolean(msg));
  if (name === 'lat') {
    form.lat.classList.toggle('invalid', Boolean(msg));
    form.lng.classList.toggle('invalid', Boolean(msg));
  }
}

function clearFormErrors() {
  const form = $('#formAdd');
  $$('[data-err]', form).forEach((el) => { el.textContent = ''; });
  $$('.invalid', form).forEach((el) => el.classList.remove('invalid'));
  $('#addError').textContent = '';
}

function syncBaleFields() {
  const shape = $('#baleShape').value;
  $$('.bale-dep').forEach((el) => { el.hidden = !shape; });
  $('#baleSize').placeholder = BALE_SIZE_HINT[shape] || '';
}

/** สลับข้อความในฟอร์มระหว่างโหมด "ลงประกาศใหม่" และ "แก้ไข" */
function setFormMode(editing) {
  $('#dlgAddTitle').textContent = editing ? `แก้ไขประกาศ #${editing.id}` : 'ลงประกาศใหม่';
  $('#btnSubmit').textContent = editing ? 'บันทึกการแก้ไข' : 'บันทึกประกาศ';
  $('#pinLegend').innerHTML = editing ? '6. เปลี่ยน PIN (ไม่บังคับ)' : '6. รหัส PIN 4 หลัก <span class="req">*</span>';
  $('#pinLabel').textContent = editing ? 'PIN ใหม่' : 'PIN';
  $('#pin2Label').textContent = editing ? 'ยืนยัน PIN ใหม่' : 'ยืนยัน PIN';
  $('#pinHint').textContent = editing
    ? 'เว้นว่างไว้ถ้าต้องการใช้ PIN เดิม'
    : 'ใช้สำหรับแก้ไข ซ่อน หรือลบประกาศของคุณภายหลัง กรุณาจำไว้ (ระบบกู้คืน PIN ไม่ได้)';
}

function openAdd() {
  if (state.editing) { state.editing = null; resetAddForm(); }
  setFormMode(null);
  const dlg = $('#dlgAdd');
  dlg.showModal();
  initPickMap();
  setTimeout(() => pickMap.invalidateSize(), 50);
}

function resetAddForm() {
  const form = $('#formAdd');
  form.reset();
  clearFormErrors();
  syncRoleLabels();
  syncBaleFields();
  syncCategory();
  if (pickMarker) { pickMap.removeLayer(pickMarker); pickMarker = null; }
  pickMap?.setView([13.4, 101.0], 5);
}

function openEdit(item, pin) {
  initPickMap();
  resetAddForm();
  state.editing = { id: item.id, pin };
  setFormMode(state.editing);

  const form = $('#formAdd');
  const radio = form.querySelector(`input[name="role"][value="${CSS.escape(item.role)}"]`);
  if (radio) radio.checked = true;
  const cat = item.category || 'residue';
  form.querySelector(`input[name="listing_type"][value="${cat === 'residue' ? 'residue' : 'product'}"]`).checked = true;
  if (cat !== 'residue') form.querySelector(`input[name="product_kind"][value="${CSS.escape(cat)}"]`).checked = true;
  syncCategory(); // เติมรายการชนิดของประเภทนี้ก่อนตั้งค่า material
  const certs = String(item.certifications || '').split(',');
  $$('input[name="certifications"]', form).forEach((cb) => { cb.checked = certs.includes(cb.value); });
  const fields = ['material', 'material_other', 'cert_other', 'quantity', 'quantity_unit', 'price', 'price_unit',
    'bale_shape', 'bale_weight_kg', 'bale_size', 'details', 'contact_name', 'phone', 'line_id',
    'province', 'district', 'subdistrict'];
  for (const f of fields) {
    const el = form.elements[f];
    if (el && item[f] != null) el.value = item[f];
  }
  syncRoleLabels();
  syncMaterialDetail();
  syncCertOther();
  syncBaleFields();
  updateAreaLists();

  $('#dlgAdd').showModal();
  setTimeout(() => {
    pickMap.invalidateSize();
    setPickPoint(item.lat, item.lng, { zoom: 14 });
  }, 50);
  if (item.is_hidden) toast('ประกาศนี้ถูกซ่อนอยู่ แก้ไขแล้วสามารถกด "แสดงอีกครั้ง" ในหน้าจัดการได้', false, 5000);
}

/** แสดงสรุปข้อผิดพลาดทุกข้อท้ายฟอร์ม (เผื่อช่องที่ผิดอยู่นอกหน้าจอ) */
function showFormErrors(title, fields = {}) {
  const msgs = [...new Set(Object.values(fields || {}))];
  const el = $('#addError');
  el.innerHTML = esc(title) + (msgs.length ? `<ul>${msgs.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>` : '');
}

/** ตรวจฝั่งหน้าเว็บก่อนส่ง (เซิร์ฟเวอร์ตรวจซ้ำอีกชั้นเสมอ) */
function validateClient(data) {
  const e = {};
  if (!data.role) e.role = 'กรุณาเลือกบทบาท';
  if (!data.material) e.material = 'กรุณาเลือกชนิด';
  if (isOtherMaterial(data.material) && !data.material_other.trim()) e.material_other = 'กรุณาระบุชนิด';
  if (data.category !== 'residue' && data.certifications.includes('other') && !data.cert_other.trim()) e.cert_other = 'กรุณาระบุชื่อการรับรอง';
  if (data.contact_name.trim().length < 2) e.contact_name = 'กรุณากรอกชื่อผู้ติดต่อ';
  if (!data.phone.trim() && !data.line_id.trim()) e.phone = 'กรุณากรอกเบอร์โทรหรือ LINE อย่างน้อย 1 ช่องทาง';
  if (!data.province) e.province = 'กรุณาเลือกจังหวัด';
  if (data.lat === '' || data.lng === '') e.lat = 'กรุณาคลิกเลือกตำแหน่งบนแผนที่ หรือกรอกพิกัด';
  const pinOptional = Boolean(state.editing);
  if (pinOptional && !data.pin && !data.pin2) { /* ใช้ PIN เดิม */ }
  else if (!/^\d{4}$/.test(data.pin)) e.pin = 'PIN ต้องเป็นตัวเลข 4 หลัก';
  else if (data.pin !== data.pin2) e.pin2 = 'PIN ทั้งสองช่องไม่ตรงกัน';
  return e;
}

async function submitAdd(ev) {
  ev.preventDefault();
  const form = ev.currentTarget;
  clearFormErrors();

  const fd = new FormData(form);
  const data = Object.fromEntries([...fd.entries()].map(([k, v]) => [k, typeof v === 'string' ? v : '']));
  data.role = data.role || '';
  data.category = formCategory();
  data.certifications = data.category === 'residue' ? [] : fd.getAll('certifications');
  data.cert_other = data.cert_other || '';

  const errs = validateClient(data);
  if (Object.keys(errs).length) {
    Object.entries(errs).forEach(([k, m]) => setFieldError(k, m));
    showFormErrors('กรุณาแก้ไขข้อมูลต่อไปนี้', errs);
    form.querySelector('.invalid, .err:not(:empty)')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  const payload = { ...data };
  delete payload.pin2;
  delete payload.listing_type;
  delete payload.product_kind;
  if (data.category === 'residue') { delete payload.certifications; delete payload.cert_other; }
  else if (!data.certifications.includes('other')) delete payload.cert_other;
  if (payload.price === '') delete payload.price_unit;
  if (payload.quantity === '') delete payload.quantity_unit;
  if (!payload.bale_shape) { delete payload.bale_weight_kg; delete payload.bale_size; }

  const editing = state.editing;
  if (editing) {
    payload.pin = editing.pin;           // PIN ปัจจุบัน ใช้ยืนยันสิทธิ์
    if (data.pin) payload.new_pin = data.pin;
  }

  const btn = $('#btnSubmit');
  btn.disabled = true;
  btn.textContent = 'กำลังบันทึก…';
  try {
    if (editing) {
      const res = await api(`/api/listings/${editing.id}`, { method: 'PUT', body: payload });
      state.editing = null;
      $('#dlgAdd').close();
      resetAddForm();
      state.cacheBust = Date.now();
      toast(res.pinChanged ? `บันทึกการแก้ไข #${editing.id} แล้ว และเปลี่ยน PIN ใหม่เรียบร้อย` : `บันทึกการแก้ไข #${editing.id} แล้ว`, false, 5000);
      await Promise.all([loadListings(), refreshMeta()]);
      if (state.markers.has(editing.id)) focusListing(editing.id);
      return;
    }
    const res = await api('/api/listings', { method: 'POST', body: payload });
    const mine = store.get('myListings', []);
    mine.unshift({ id: res.id, label: `${materialName(data)} · ${data.province}` });
    store.set('myListings', mine.slice(0, 30));

    $('#dlgAdd').close();
    resetAddForm();
    state.cacheBust = Date.now();
    toast(`ลงประกาศสำเร็จ! รหัสประกาศของคุณคือ #${res.id} (จดไว้พร้อม PIN)`, false, 7000);
    await Promise.all([loadListings(), refreshMeta()]);
    if (state.markers.has(res.id)) focusListing(res.id);
  } catch (err) {
    Object.entries(err.fields || {}).forEach(([k, m]) => setFieldError(k === 'new_pin' ? 'pin' : k, m));
    showFormErrors(err.message, err.fields);
    if (editing && (err.status === 403 || err.status === 429)) {
      $('#addError').textContent = `${err.message} — กรุณาปิดฟอร์มแล้วเปิดแก้ไขใหม่อีกครั้ง`;
    }
  } finally {
    btn.disabled = false;
    btn.textContent = state.editing ? 'บันทึกการแก้ไข' : 'บันทึกประกาศ';
  }
}

// ---------- Nominatim (OSM geocoding ฟรี — ใช้เท่าที่จำเป็นตามนโยบายการใช้งาน) ----------
const stripPrefix = (s) =>
  String(s || '').replace(/^(จังหวัด|อำเภอ|เขต|ตำบล|แขวง|เทศบาล(นคร|เมือง|ตำบล)?)\s*/, '').trim();

async function nominatim(path) {
  const res = await fetch(`https://nominatim.openstreetmap.org/${path}&accept-language=th`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error('nominatim');
  return res.json();
}

async function reverseFill() {
  const form = $('#formAdd');
  const lat = parseFloat(form.lat.value);
  const lng = parseFloat(form.lng.value);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    toast('กรุณาปักหมุดบนแผนที่ก่อน', true);
    return;
  }
  const btn = $('#btnReverse');
  btn.disabled = true;
  try {
    const r = await nominatim(`reverse?format=jsonv2&zoom=14&addressdetails=1&lat=${lat}&lon=${lng}`);
    const a = r.address || {};
    const provRaw = stripPrefix(a.province || a.state || (a.city === 'กรุงเทพมหานคร' ? a.city : ''));
    const prov = state.meta.provinces.find((p) => p === provRaw || provRaw.includes(p));
    if (prov) form.province.value = prov;
    const dist = stripPrefix(a.county || a.city_district || a.district || a.municipality || '');
    const sub = stripPrefix(a.suburb || a.subdistrict || a.quarter || a.town || a.village || '');
    if (dist) form.district.value = dist;
    if (sub && sub !== dist) form.subdistrict.value = sub;
    updateAreaLists();
    toast(prov ? 'เติมข้อมูลพื้นที่แล้ว กรุณาตรวจสอบความถูกต้อง' : 'ไม่พบชื่อจังหวัดจากพิกัดนี้ กรุณาเลือกเอง', !prov);
  } catch {
    toast('ค้นหาชื่อพื้นที่ไม่สำเร็จ กรุณากรอกเอง', true);
  } finally {
    btn.disabled = false;
  }
}

async function centerOnProvince(prov) {
  if (!prov || pickMarker) return; // ถ้าปักหมุดแล้วไม่ต้องเลื่อน
  try {
    const r = await nominatim(`search?format=jsonv2&limit=1&countrycodes=th&q=${encodeURIComponent(prov)}`);
    if (r[0] && !pickMarker) pickMap.setView([+r[0].lat, +r[0].lon], 9);
  } catch { /* ignore */ }
}

function useMyLocation() {
  if (!navigator.geolocation) { toast('เบราว์เซอร์นี้ไม่รองรับการหาตำแหน่ง', true); return; }
  const btn = $('#btnGeo');
  btn.disabled = true;
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      btn.disabled = false;
      setPickPoint(pos.coords.latitude, pos.coords.longitude, { zoom: 15 });
    },
    () => {
      btn.disabled = false;
      toast('ไม่สามารถระบุตำแหน่งได้ (อาจไม่ได้อนุญาตสิทธิ์)', true);
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

// ---------- Manage (hide / show / delete) ----------
function openManage(id) {
  const form = $('#formManage');
  form.reset();
  $('#manageError').textContent = '';
  if (id) form.id.value = id;

  const mine = store.get('myListings', []);
  $('#myIdsWrap').hidden = mine.length === 0;
  $('#myIds').innerHTML = mine
    .map((m) => `<button type="button" class="chip" data-pick-id="${esc(m.id)}">#${esc(m.id)} ${esc(m.label || '')}</button>`)
    .join('');

  $('#dlgManage').showModal();
  (id ? form.pin : form.id).focus();
}

async function submitManage(ev) {
  ev.preventDefault();
  const form = ev.currentTarget;
  const action = ev.submitter?.dataset.action;
  const id = parseInt(form.id.value, 10);
  const pin = form.pin.value;
  const errEl = $('#manageError');
  errEl.textContent = '';

  if (!id || id < 1) { errEl.textContent = 'กรุณากรอกรหัสประกาศ'; return; }
  if (!/^\d{4}$/.test(pin)) { errEl.textContent = 'PIN ต้องเป็นตัวเลข 4 หลัก'; return; }
  if (action === 'edit') {
    const buttons = $$('button[type="submit"]', form);
    buttons.forEach((b) => { b.disabled = true; });
    try {
      const res = await api(`/api/listings/${id}`, { method: 'POST', body: { pin } });
      $('#dlgManage').close();
      openEdit(res.item, pin);
    } catch (err) {
      errEl.textContent = err.message;
    } finally {
      buttons.forEach((b) => { b.disabled = false; });
    }
    return;
  }
  if (action === 'delete' && !confirm(`ยืนยันลบประกาศ #${id} ถาวร? การลบไม่สามารถย้อนกลับได้`)) return;

  const buttons = $$('button[type="submit"]', form);
  buttons.forEach((b) => { b.disabled = true; });
  try {
    if (action === 'delete') {
      await api(`/api/listings/${id}`, { method: 'DELETE', body: { pin } });
      store.set('myListings', store.get('myListings', []).filter((m) => m.id !== id));
      toast(`ลบประกาศ #${id} แล้ว`);
    } else {
      const hidden = action === 'hide';
      await api(`/api/listings/${id}`, { method: 'PATCH', body: { pin, hidden } });
      toast(hidden ? `ซ่อนประกาศ #${id} แล้ว` : `แสดงประกาศ #${id} อีกครั้งแล้ว`);
    }
    $('#dlgManage').close();
    state.cacheBust = Date.now();
    await Promise.all([loadListings(), refreshMeta()]);
  } catch (err) {
    errEl.textContent = err.message;
  } finally {
    buttons.forEach((b) => { b.disabled = false; });
  }
}

// ---------- Events ----------
function bindEvents() {
  const reload = () => loadListings({ fit: true });
  const reloadDebounced = debounce(reload, 350);

  $('#roleTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.role-tab');
    if (!btn) return;
    $$('#roleTabs .role-tab').forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
    state.filters.role = btn.dataset.role;
    reload();
  });

  $('#q').addEventListener('input', (e) => { state.filters.q = e.target.value.trim(); reloadDebounced(); });
  $('#fCategory').addEventListener('change', (e) => { state.filters.category = e.target.value || 'all'; fillFilterMaterials(); reload(); });
  $('#fMaterial').addEventListener('change', (e) => { state.filters.material = e.target.value || 'all'; reload(); });
  $('#fCert').addEventListener('change', (e) => { state.filters.cert = e.target.value || 'all'; reload(); });
  $('#fBale').addEventListener('change', (e) => { state.filters.bale_shape = e.target.value || 'all'; reload(); });
  $('#fProvince').addEventListener('change', (e) => {
    state.filters.province = e.target.value;
    state.filters.district = state.filters.subdistrict = '';
    $('#fDistrict').value = $('#fSubdistrict').value = '';
    updateAreaLists();
    reload();
  });
  $('#fDistrict').addEventListener('input', (e) => { state.filters.district = e.target.value.trim(); updateAreaLists(); reloadDebounced(); });
  $('#fSubdistrict').addEventListener('input', (e) => { state.filters.subdistrict = e.target.value.trim(); reloadDebounced(); });

  $('#btnReset').addEventListener('click', () => {
    state.filters = { role: 'all', category: 'all', material: 'all', cert: 'all', bale_shape: 'all', province: '', district: '', subdistrict: '', q: '' };
    $('#q').value = $('#fDistrict').value = $('#fSubdistrict').value = '';
    $('#fCategory').value = $('#fCert').value = $('#fProvince').value = $('#fBale').value = '';
    fillFilterMaterials();
    $$('#roleTabs .role-tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.role === 'all')));
    updateAreaLists();
    reload();
  });

  // คลิกการ์ด → ซูมไปที่หมุด
  const list = $('#list');
  list.addEventListener('click', (e) => {
    if (e.target.closest('a, button')) return;
    const card = e.target.closest('.card');
    if (card) focusListing(Number(card.dataset.id));
  });
  list.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('.card');
    if (card && e.target === card) { e.preventDefault(); focusListing(Number(card.dataset.id)); }
  });

  // ปุ่มทั่วไป (ใช้ event delegation เพราะการ์ด/popup ถูกสร้างใหม่ตลอด)
  document.addEventListener('click', (e) => {
    const manage = e.target.closest('[data-manage]');
    if (manage) { e.preventDefault(); openManage(Number(manage.dataset.manage)); return; }
    if (e.target.closest('[data-open-add]')) { e.preventDefault(); openAdd(); return; }
    const pick = e.target.closest('[data-pick-id]');
    if (pick) { $('#manageId').value = pick.dataset.pickId; $('#formManage').pin.focus(); return; }
    if (e.target.closest('[data-close]')) e.target.closest('dialog')?.close();
  });

  // คลิกพื้นหลัง modal เพื่อปิด
  for (const dlg of $$('dialog')) {
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  }

  $('#btnAdd').addEventListener('click', openAdd);
  $('#btnManage').addEventListener('click', () => openManage());

  const form = $('#formAdd');
  form.addEventListener('submit', submitAdd);
  form.addEventListener('change', (e) => {
    const t = e.target;
    if (t.name === 'role') { syncRoleLabels(); syncCategory(); setFieldError('role', ''); }
    if (t.name === 'listing_type' || t.name === 'product_kind') { syncCategory(); setFieldError('category', ''); setFieldError('material', ''); }
    if (t.name === 'material') { syncMaterialDetail(); refreshPickIcon(); }
    if (t.name === 'bale_shape') refreshPickIcon();
    if (t.name === 'certifications') syncCertOther();
    if (t.name === 'bale_shape') syncBaleFields();
    if (t.name === 'province') { updateAreaLists(); centerOnProvince(t.value); }
    if (t.name === 'district') updateAreaLists();
    if (t.name === 'lat' || t.name === 'lng') {
      const lat = parseFloat(form.lat.value);
      const lng = parseFloat(form.lng.value);
      if (Number.isFinite(lat) && Number.isFinite(lng)) setPickPoint(lat, lng);
    }
  });
  form.addEventListener('input', (e) => {
    if (e.target.name === 'pin' || e.target.name === 'pin2') e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (e.target.classList.contains('invalid')) setFieldError(e.target.name, '');
  });

  // ปิดฟอร์มโหมดแก้ไขโดยไม่บันทึก → ล้างฟอร์ม เพื่อให้ "ลงประกาศ" ครั้งต่อไปเริ่มใหม่
  $('#dlgAdd').addEventListener('close', () => {
    if (state.editing) { state.editing = null; resetAddForm(); setFormMode(null); }
  });

  $('#formManage').addEventListener('submit', submitManage);
  $('#formManage').pin.addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); });

  $('#btnGeo').addEventListener('click', useMyLocation);
  $('#btnReverse').addEventListener('click', reverseFill);
}
