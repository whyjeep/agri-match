# 🌾 Agri-Match จับคู่ธุรกิจเกษตร

เว็บแอปภาษาไทยที่ใช้ได้ฟรีทั้งหมด ใช้จับคู่ **ผู้ซื้อ / ผู้ขาย / ผู้ให้บริการรับอัดก้อน / ผู้รับบริการรับอัดก้อน** บนแผนที่ รองรับ 2 ประเภทประกาศ:

| ประเภทประกาศ | กลุ่ม | ชนิด |
|---|---|---|
| ♻️ วัสดุเหลือใช้ทางการเกษตร | — | ฟางข้าว, ซังข้าวโพด, ใบอ้อย, กากมันสำปะหลัง, อื่นๆ (ระบุเอง) |
| 🧺 สินค้าเกษตร · 🌱 พืช | ข้าว / พืชไร่ / พืชผัก / อื่นๆ | ข้าว, อ้อย, มันสำปะหลัง, ข้าวโพดเลี้ยงสัตว์, พืชผัก, พืชอื่นๆ (ระบุเอง) + ช่องชนิด/พันธุ์ |
| 🧺 สินค้าเกษตร · 🧪 วัสดุการเกษตร | อินทรียวัตถุ / อื่นๆ | มูลไก่, มูลวัว, มูลแพะ, มูลสุกร, ถ่านไบโอชาร์, อื่นๆ (ระบุเอง) |

สินค้าเกษตรใส่ **การรับรองมาตรฐาน** ได้หลายข้อ: GAP, อินทรีย์ (Organic) และอื่นๆ (พิมพ์ชื่อเอง เช่น PGS)
บริการรับอัดก้อนและข้อมูลก้อน (ทรง/น้ำหนัก/ขนาด) ใช้กับวัสดุเหลือใช้ทางการเกษตรเท่านั้น

| ส่วน | เทคโนโลยี | ค่าใช้จ่าย |
|---|---|---|
| หน้าเว็บ | HTML + CSS + JavaScript ล้วน (ไม่ต้อง build) | ฟรี |
| แผนที่ | Leaflet 1.9.4 + Leaflet.markercluster (MIT, เก็บไว้ในโปรเจกต์แล้ว) + OpenStreetMap | ฟรี |
| API | Cloudflare Pages Functions | ฟรี 100,000 requests/วัน |
| ฐานข้อมูล | Cloudflare D1 (SQLite) | ฟรี 5 GB, อ่าน 5 ล้านแถว/วัน, เขียน 100,000 แถว/วัน |

> โควตาฟรีด้านบนอ้างอิงเอกสารของ Cloudflare ณ ธันวาคม 2026 ซึ่งอาจเปลี่ยนแปลงได้
> โควตารีเซ็ตทุกวันเวลา 00:00 UTC (07:00 น. เวลาไทย) ถ้าใช้เกินโควตา API จะใช้ไม่ได้จนถึงรอบถัดไป **โดยไม่มีการเรียกเก็บเงิน** หากไม่ได้สมัครแผน Paid

**ใหม่ล่าสุด:** อัปเกรดฐานข้อมูลอัตโนมัติ อัปเดตเว็บได้โดยไม่ต้องรันคำสั่ง SQL เอง และมีหน้าตรวจสถานะ `/api/health`

**ฟีเจอร์เวอร์ชัน 1.2:** ประเภทประกาศ (วัสดุเหลือใช้ / สินค้าเกษตร → พืช หรือวัสดุการเกษตร) · การรับรอง GAP/อินทรีย์/อื่นๆ · หน่วยกระสอบและคิว (ลบ.ม.) · **หมุดบนแผนที่เป็นรูปสินค้า** (เช่น ฟางข้าวเป็นก้อนฟางเหลี่ยมหรือกลมตามทรงที่ระบุ ข้าวโพดเลี้ยงสัตว์เป็นต้นข้าวโพด มูลสัตว์มีป้ายรูปสัตว์ที่มุมหมุด) โดยสีหมุดยังแยกตาม 4 บทบาท · กรองตามประเภทและการรับรอง · ไอคอนทั้งหมดวาดเป็น SVG เก็บไว้ใน `public/js/icons.js` ไม่ต้องใช้ไลบรารีเสริม

**ฟีเจอร์เวอร์ชัน 1.1:** แก้ไขประกาศได้ (ยืนยันด้วย PIN และเปลี่ยน PIN ได้) · ระบุรูปแบบก้อน (ทรงสี่เหลี่ยม/ทรงกลม) น้ำหนักต่อก้อน (กก.) และขนาดก้อน · กรองตามรูปแบบก้อน · ปุ่ม **🧭 นำทางด้วย Google Maps** ในการ์ดและ Popup ซึ่งเป็นลิงก์ธรรมดา ไม่ใช้ Google Maps API จึงไม่ต้องมี API key และไม่มีค่าใช้จ่าย บนมือถือจะเปิดแอป Google Maps ให้เอง

---

## ✅ อัปเดตเว็บ (สำหรับคนที่เปิดเว็บใช้งานอยู่แล้ว)

**ไม่ต้องรันคำสั่งฐานข้อมูลอีกต่อไป** เว็บจะตรวจและอัปเกรดฐานข้อมูลให้เองอัตโนมัติในครั้งแรกที่มีคนเปิดเว็บหลังอัปเดต
ข้อมูลเดิม รหัสประกาศ และ PIN อยู่ครบ (ถ้าอัปเกรดไม่ผ่าน ระบบจะยกเลิกทั้งหมดอัตโนมัติ ข้อมูลเดิมไม่เสียหาย)

ขั้นตอนเหลือแค่ **"เอาไฟล์ใหม่ขึ้นไป"** ตามวิธีที่คุณใช้ตอนติดตั้ง:

**ถ้าตอนติดตั้งใช้คำสั่ง `npx wrangler ...` (วิธี A)**
1. แตกไฟล์ zip ใหม่ **ทับโฟลเดอร์เดิม** (ไฟล์ `wrangler.toml` ของคุณจะไม่ถูกทับ เพราะใน zip ไม่มีไฟล์นี้)
2. เปิด Terminal ในโฟลเดอร์นั้น แล้วพิมพ์คำสั่งเดียว:
   ```bash
   npx wrangler pages deploy
   ```
3. เปิดเว็บ แล้วตรวจที่ `https://<ชื่อโปรเจกต์>.pages.dev/api/health` ต้องขึ้นว่า "ระบบพร้อมใช้งาน"

**ถ้าตอนติดตั้งเชื่อมกับ GitHub (วิธี B): อัปเดตอัตโนมัติ ไม่ต้องพิมพ์คำสั่ง**
1. เปิด repository ของคุณบน github.com → กด **Add file → Upload files**
2. แตกไฟล์ zip ในเครื่อง แล้ว **ลากไฟล์และโฟลเดอร์ทั้งหมดข้างใน** (`public`, `functions`, `lib`, `README.md` ฯลฯ) ไปวางในหน้านั้น
3. กด **Commit changes** แล้ว Cloudflare จะ deploy ให้เองภายใน 1–2 นาที (ดูสถานะได้ที่ Workers & Pages → โปรเจกต์ → Deployments)
4. เปิด `/api/health` เพื่อตรวจว่า "ระบบพร้อมใช้งาน"

> ถ้าเปิด `/api/health` แล้วไม่ขึ้น "ระบบพร้อมใช้งาน" ให้คัดลอกข้อความที่เห็นไปถามผู้พัฒนา ข้อความจะบอกสาเหตุไว้

---

## 📁 โครงสร้างไฟล์

```
agri-match/
├── public/                     ← ไฟล์หน้าเว็บ (static)
│   ├── index.html
│   ├── css/style.css
│   ├── js/app.js
│   ├── js/icons.js             ← ไอคอนสินค้า (SVG) สำหรับหมุด/การ์ด
│   ├── vendor/leaflet/         ← Leaflet (self-host ไม่พึ่ง CDN)
│   ├── vendor/markercluster/
│   └── _headers                ← Security headers (CSP ฯลฯ)
├── functions/api/              ← Backend (Pages Functions)
│   ├── _middleware.js          ← อัปเกรดฐานข้อมูลอัตโนมัติก่อน API ทุกตัว
│   ├── listings/index.js       ← GET, POST  /api/listings
│   ├── listings/[id].js        ← POST, PUT, PATCH, DELETE  /api/listings/:id
│   ├── meta.js                 ← GET /api/meta (ค่าคงที่ + รายชื่ออำเภอ/ตำบล)
│   └── health.js               ← GET /api/health (ตรวจว่าระบบพร้อมใช้งาน)
├── lib/shared.js               ← ค่าคงที่, ตรวจสอบข้อมูล, แฮช PIN
├── lib/migrate.js              ← โครงสร้างตาราง + อัปเกรดอัตโนมัติ
├── wrangler.example.toml       ← ตัวอย่างไฟล์ตั้งค่า (ติดตั้งใหม่ให้เปลี่ยนชื่อเป็น wrangler.toml)
├── schema.sql                  ← (ไม่จำเป็นแล้ว) โครงสร้างตารางไว้ดูอ้างอิง
├── seed-sample.sql             ← (ไม่บังคับ) ข้อมูลตัวอย่าง PIN = 1234
└── package.json
```

---

## 🚀 ติดตั้งใหม่ตั้งแต่ศูนย์

### สิ่งที่ต้องมี
1. บัญชี Cloudflare (สมัครฟรีที่ https://dash.cloudflare.com/sign-up ไม่ต้องใช้บัตรเครดิต)
2. **Node.js 20 ขึ้นไป** (ดาวน์โหลดที่ https://nodejs.org) สำหรับวิธี A
3. บัญชี GitHub สำหรับวิธี B

**แนะนำวิธี B (GitHub)** ถ้าไม่ถนัดพิมพ์คำสั่ง เพราะครั้งต่อไปอัปเดตแค่อัปโหลดไฟล์บนเว็บ GitHub ก็พอ

> ⚠️ การ "ลากไฟล์ขึ้น" (Direct Upload) ในหน้า Cloudflare Pages **ไม่รองรับโฟลเดอร์ `functions/`** ทำให้ API ไม่ทำงาน ให้ใช้วิธี A หรือ B เท่านั้น

---

### วิธี A: ใช้คำสั่ง Wrangler

```bash
cd agri-match
npm install                                   # ติดตั้งเครื่องมือ (ครั้งแรกครั้งเดียว)
npx wrangler login                            # ล็อกอิน Cloudflare (เปิดเบราว์เซอร์ให้กดอนุญาต)
npx wrangler d1 create agri-match-db          # สร้างฐานข้อมูล จะได้ database_id
```
1. เปลี่ยนชื่อไฟล์ `wrangler.example.toml` เป็น `wrangler.toml`
2. เปิด `wrangler.toml` แล้วนำ `database_id` ที่ได้มาวางแทน `REPLACE_WITH_YOUR_DATABASE_ID`
3. สร้างโปรเจกต์และ deploy:
```bash
npx wrangler pages project create agri-match --production-branch main
npx wrangler pages deploy
```
เสร็จแล้วจะได้ URL ประมาณ `https://agri-match.pages.dev` 🎉 ตารางในฐานข้อมูลจะถูกสร้างให้เองตอนเปิดเว็บครั้งแรก

ทดลองในเครื่องก่อนได้ (ไม่บังคับ): `npm run dev` แล้วเปิด http://localhost:8788
ใส่ข้อมูลตัวอย่าง (ไม่บังคับ ทำหลังเปิดเว็บครั้งแรกแล้ว): `npx wrangler d1 execute agri-match-db --remote --file=./seed-sample.sql`

**ค่าลับ (แนะนำ ไม่บังคับ)**
```bash
npx wrangler pages secret put IP_SALT       # พิมพ์ข้อความสุ่มยาวๆ ใช้แฮช IP
npx wrangler pages secret put PIN_PEPPER    # พิมพ์ข้อความสุ่มยาวๆ อีกชุด
npx wrangler pages deploy
```
> ⚠️ ตั้ง `PIN_PEPPER` **ก่อนเปิดให้คนใช้จริง** ถ้าตั้งหรือเปลี่ยนภายหลัง PIN ของประกาศเดิมจะใช้ไม่ได้

---

### วิธี B: GitHub + Cloudflare Dashboard (ไม่ต้องพิมพ์คำสั่ง)

**1) สร้างฐานข้อมูล**: Dashboard → **Storage & Databases → D1 SQL Database** → **Create** → ตั้งชื่อ `agri-match-db` → คัดลอก **Database ID**
(ไม่ต้องสร้างตารางเอง ระบบสร้างให้อัตโนมัติ)

**2) เตรียมโค้ดบน GitHub**
1. เปลี่ยนชื่อไฟล์ `wrangler.example.toml` เป็น `wrangler.toml` แล้วใส่ Database ID แทน `REPLACE_WITH_YOUR_DATABASE_ID`
2. สร้าง repository ใหม่บน github.com → **Add file → Upload files** → ลากไฟล์ทั้งหมดในโปรเจกต์ไปวาง (ไม่ต้องรวม `node_modules`) → Commit

**3) สร้างโปรเจกต์ Pages**
1. Dashboard → **Workers & Pages** → **Create application** → เลือก **Pages** → **Connect to Git** แล้วเลือก repository
2. Framework preset: **None** · Build command: *(เว้นว่าง)* · Build output directory: `public`
3. กด **Save and Deploy**

**4) ตรวจสอบ D1 binding**: โปรเจกต์ → **Settings → Bindings** ต้องเห็น D1 ชื่อ `DB` → `agri-match-db`
(ถ้าใส่ Database ID ใน `wrangler.toml` ถูกต้อง Cloudflare จะผูกให้เอง)

**5) ค่าลับ (ไม่บังคับ)**: Settings → **Variables and Secrets** → เพิ่ม `IP_SALT` และ `PIN_PEPPER` ชนิด Secret แล้ว deploy ใหม่

หลังจากนี้ ทุกครั้งที่อัปโหลดไฟล์ใหม่ขึ้น GitHub เว็บจะอัปเดตเองอัตโนมัติ

---

### 🩺 ตรวจสอบและแก้ปัญหา
เปิด **`https://<ชื่อโปรเจกต์>.pages.dev/api/health`**

| ข้อความที่เห็น | ความหมาย / วิธีแก้ |
|---|---|
| `ระบบพร้อมใช้งาน` | ใช้งานได้ปกติ ✅ |
| `ยังไม่ได้เชื่อมฐานข้อมูล…` | ยังไม่ได้ผูก D1: ตรวจ `database_id` ใน `wrangler.toml` หรือ Settings → Bindings ต้องมีชื่อ `DB` แล้ว deploy ใหม่ |
| `ตั้งค่าฐานข้อมูลอัตโนมัติไม่สำเร็จ…` | คัดลอกข้อความทั้งหมดส่งให้ผู้พัฒนา (ข้อมูลเดิมไม่เสียหาย) |
| หน้าเว็บขึ้น `ลงประกาศถี่เกินไป…` | ลงเกิน 10 ประกาศต่อชั่วโมงจาก IP เดียวกัน ให้รอ 1 ชั่วโมง หรือปรับ `postsPerHourPerIp` ใน `lib/shared.js` |
| ฟอร์มขึ้น `กรุณาแก้ไขข้อมูลต่อไปนี้` | กรอกไม่ครบ แก้ตามรายการที่แสดงท้ายฟอร์ม |

ดู log การทำงานแบบ realtime: `npx wrangler pages deployment tail` · ใช้โดเมนของตัวเอง: โปรเจกต์ → **Custom domains**

> 💾 สำรองข้อมูลได้ด้วย `npx wrangler d1 export agri-match-db --remote --output=backup.sql` และ D1 แผนฟรีย้อนเวลากู้ข้อมูลได้ 7 วัน (Time Travel)

---

## 🔌 API

| Method | Path | คำอธิบาย |
|---|---|---|
| GET | `/api/listings` | ดึงรายการที่ไม่ได้ซ่อน + จำนวนต่อบทบาท |
| POST | `/api/listings` | ลงประกาศใหม่ (ตรวจข้อมูลทุกช่อง) |
| POST | `/api/listings/:id` | ตรวจ PIN แล้วส่งข้อมูลเต็มกลับเพื่อนำไปแก้ไข (ดึงประกาศที่ซ่อนอยู่ได้ด้วย) `{ "pin": "1234" }` |
| PUT | `/api/listings/:id` | แก้ไขประกาศ: ส่งข้อมูลครบชุดเหมือน POST โดย `pin` = PIN ปัจจุบัน และใส่ `new_pin` ได้ถ้าต้องการเปลี่ยน |
| PATCH | `/api/listings/:id` | ซ่อน/แสดงประกาศ `{ "pin": "1234", "hidden": true }` |
| DELETE | `/api/listings/:id` | ลบถาวร `{ "pin": "1234" }` |
| GET | `/api/meta` | ค่าคงที่ (บทบาท, วัสดุ, หน่วย, 77 จังหวัด) + อำเภอ/ตำบลที่มีในระบบ |

**Query params ของ GET /api/listings:** `role` (all, buyer, seller, baler_provider, baler_customer) ·
`category` (all, residue, product, crop, agri_input) · `material` (รหัสชนิด ดูทั้งหมดที่ `/api/meta`) · `cert` (all, gap, organic, other) · `bale_shape` (all, square, round) · `province` (ชื่อเต็ม) ·
`district`, `subdistrict` (ค้นหาบางส่วนของชื่อ) · `q` (คำค้นทั่วไป) · `limit` (1–1000, ค่าเริ่มต้น 500)

ตัวอย่าง: `/api/listings?role=seller&material=rice_straw&province=นครสวรรค์`

**ตัวอย่าง POST body**
```json
{
  "role": "seller", "category": "residue", "material": "rice_straw",
  "quantity": 500, "quantity_unit": "ก้อน",
  "price": 35, "price_unit": "บาท/ก้อน",
  "bale_shape": "square", "bale_weight_kg": 20, "bale_size": "35×45×80 ซม.",
  "details": "ฟางอัดก้อนเหลี่ยม แห้งสนิท",
  "contact_name": "สมชาย", "phone": "0812345678", "line_id": "somchai.farm",
  "province": "นครสวรรค์", "district": "เมืองนครสวรรค์", "subdistrict": "นครสวรรค์ตก",
  "lat": 15.7047, "lng": 100.1372, "pin": "1234"
}
```
- หน่วยปริมาณที่รับ: ตัน, กิโลกรัม, ก้อน, กระสอบ, คิว (ลบ.ม.), ไร่
- หน่วยราคาที่รับ: บาท/ตัน, บาท/กิโลกรัม, บาท/ก้อน, บาท/กระสอบ, บาท/คิว, บาท/ไร่, บาท (เหมาจ่าย)
- `category` = `residue` | `crop` | `agri_input` (ไม่ส่งมา = `residue`) และ `material` ต้องเป็นชนิดของประเภทนั้น
- รหัสชนิด: วัสดุเหลือใช้ `rice_straw, corn_cob, cane_leaf, cassava_pulp, other` · พืช `rice, sugarcane, cassava, feed_corn, vegetable, crop_other` · วัสดุการเกษตร `chicken_manure, cow_manure, goat_manure, pig_manure, biochar, input_other`
- `material_other` = ชนิด/พันธุ์/รายละเอียด (บังคับเมื่อเลือกชนิด "อื่นๆ")
- สินค้าเกษตรส่ง `"certifications": ["gap", "organic", "other"]` และ `"cert_other": "PGS"` ได้ (บทบาทรับอัดก้อนใช้ได้เฉพาะ `residue`)
- ข้อมูลก้อนไม่บังคับ: `bale_shape` = `square` (ทรงสี่เหลี่ยม) หรือ `round` (ทรงกลม), `bale_weight_kg` = 1–2000, `bale_size` = ข้อความไม่เกิน 40 ตัวอักษร (ถ้าไม่ระบุทรงก้อน ระบบจะไม่บันทึกน้ำหนักและขนาด)
- ปริมาณและราคาไม่บังคับกรอก (ถ้าไม่กรอกราคาจะแสดงเป็น "ราคาตามตกลง")
- ต้องกรอกเบอร์โทรหรือ LINE อย่างน้อย 1 ช่องทาง และพิกัดต้องอยู่ในประเทศไทย
- ถ้าข้อมูลผิด API จะตอบ `422` พร้อม `fields` ที่บอกว่าช่องไหนผิด (หน้าเว็บนำไปแสดงใต้ช่องนั้นๆ)

---

## 🔒 ความปลอดภัยพื้นฐานที่มีในโค้ด

| ความเสี่ยง | วิธีป้องกัน |
|---|---|
| SQL Injection | ทุก query ใช้ `prepare().bind()` (parameterized) · ค่า role/material ตรวจจาก whitelist · escape `%` `_` ในคำค้น LIKE |
| XSS | หน้าเว็บ escape HTML ทุกครั้งก่อนแสดงข้อมูลผู้ใช้ · Content-Security-Policy ไม่อนุญาต inline script · ลิงก์ LINE/โทร ผ่าน `encodeURIComponent` |
| PIN รั่ว | ไม่เก็บ PIN จริง เก็บเป็น SHA-256 + salt แยกรายการ (+ pepper ถ้าตั้งไว้) · เปรียบเทียบแบบเวลาคงที่ · API ไม่ส่ง hash ออกมา |
| เดา PIN | ใส่ผิด 5 ครั้ง ประกาศนั้นจะถูกล็อก 15 นาที |
| สแปม | จำกัด 10 ประกาศ/ชั่วโมง/IP (เก็บเป็นแฮช ไม่เก็บ IP จริง) · honeypot field · จำกัดขนาด body 16 KB และความยาวทุกช่อง |
| ยิง API จากเว็บอื่น | API รับเฉพาะ `application/json` จึงต้องผ่าน CORS preflight ซึ่งเว็บนี้ไม่อนุญาตข้ามโดเมน |
| Clickjacking ฯลฯ | `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy` ใน `public/_headers` |

ข้อจำกัดที่ควรรู้ (เหมาะกับระดับพื้นฐาน):
- PIN มีแค่ 4 หลัก จึงป้องกันได้ระดับ "กันคนทั่วไป" ระบบล็อกช่วยกันการเดาสุ่มได้ แต่คนที่ตั้งใจกวนก็ทำให้เจ้าของถูกล็อกชั่วคราวได้เช่นกัน
- เบอร์โทรและ LINE เปิดเผยต่อสาธารณะตามที่ออกแบบไว้ ควรแจ้งผู้ใช้ (หน้าเว็บมีข้อความแจ้งแล้ว)
- ถ้าต้องการกันบอทจริงจัง สามารถเพิ่ม **Cloudflare Turnstile** (ฟรี) ในฟอร์มลงประกาศได้

---

## 💡 หมายเหตุการใช้งานฟรีให้คุ้ม

- **แคช 30 วินาที:** ผลค้นหา `GET /api/listings` ถูกแคชที่ edge 30 วินาที เพื่อประหยัดโควตา D1
  (หลังผู้ใช้ลง/ซ่อน/ลบประกาศ หน้าเว็บจะข้ามแคชให้อัตโนมัติ จึงเห็นผลทันที)
- **ไฟล์ static** (หน้าเว็บ, CSS, JS, Leaflet) โหลดได้ฟรีไม่จำกัด ไม่นับโควตา Functions
- **แผนที่ OpenStreetMap:** ใช้ tile server ของ OSM ได้ฟรีสำหรับปริมาณการใช้งานทั่วไป และต้องแสดงเครดิต (มีให้แล้ว)
  ถ้าเว็บมีผู้ใช้จำนวนมาก ควรย้ายไปใช้ผู้ให้บริการ tile ที่มีแผนฟรีรองรับ (แก้ URL ใน `public/js/app.js` 2 จุด และเพิ่มโดเมนใน CSP ที่ `public/_headers`)
- **ปุ่ม "เติมจังหวัด/อำเภอ/ตำบลจากหมุด"** ใช้ Nominatim ของ OSM (ฟรี) เรียกเฉพาะตอนผู้ใช้กดปุ่ม ตามนโยบายการใช้งาน ผลลัพธ์เป็นแบบ best-effort ผู้ใช้ควรตรวจทานอีกครั้ง
- อำเภอ/ตำบลเป็นช่องพิมพ์อิสระ พร้อมรายการแนะนำจากข้อมูลที่มีคนลงไว้แล้ว ถ้าต้องการ dropdown ครบทุกตำบลทั่วประเทศ
  ให้นำชุดข้อมูลเปิด (เช่น repo `thai-province-data` บน GitHub) มาเก็บเป็น JSON ใน `public/` แล้วเชื่อมกับฟอร์ม

## 🛠️ ปรับแต่ง
- **วิธีแก้ไขประกาศ (สำหรับผู้ใช้):** กด "แก้ไข/ซ่อน/ลบ" ที่การ์ดหรือ Popup (หรือปุ่ม "จัดการประกาศของฉัน") → ใส่ PIN → กด ✏️ แก้ไข → แก้แล้วกดบันทึก
- **เพิ่มรูปแบบก้อน:** แก้ `BALE_SHAPES` ใน `lib/shared.js` และข้อจำกัด `bale_shape` ใน `lib/migrate.js` (ตารางที่สร้างแล้วต้องปรับโครงสร้างเพิ่ม แนะนำให้ปรึกษาผู้พัฒนา)
- **เพิ่มชนิดสินค้า:** เพิ่มใน `MATERIAL_GROUPS` ที่ `lib/shared.js` (ไม่ต้องแก้ฐานข้อมูล) แล้วผูกรูปหมุดที่ `MATERIAL_ICON` ใน `public/js/icons.js` (ถ้าไม่ผูก จะใช้รูปต้นกล้าแทน)
- **เพิ่มการรับรอง:** เพิ่มใน `CERTIFICATIONS` ที่ `lib/shared.js`
- **เปลี่ยนหน่วย/จังหวัด:** แก้ใน `lib/shared.js` จุดเดียว หน้าเว็บจะดึงค่าผ่าน `/api/meta` เอง
- **ลบข้อมูลตัวอย่าง:** `npx wrangler d1 execute agri-match-db --remote --command "DELETE FROM listings WHERE contact_name LIKE '%(ตัวอย่าง)%'"`
- **สีหมุด:** ตัวแปร `--c-buyer`, `--c-seller`, `--c-baler_provider`, `--c-baler_customer` ใน `public/css/style.css`

## 📄 License
โค้ดของโปรเจกต์: MIT · Leaflet: BSD-2-Clause · Leaflet.markercluster: MIT · ข้อมูลแผนที่ © OpenStreetMap contributors (ODbL)
