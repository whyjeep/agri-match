# 🌾 เกษตรจับคู่: ตลาดวัสดุเหลือใช้ทางการเกษตร & บริการรับอัดก้อน

เว็บแอปภาษาไทยที่ใช้ได้ฟรีทั้งหมด ใช้จับคู่ **ผู้ซื้อ / ผู้ขาย / ผู้ให้บริการรับอัดก้อน / ผู้รับบริการรับอัดก้อน**
สำหรับวัสดุ เช่น ฟางข้าว ซังข้าวโพด ใบอ้อย กากมันสำปะหลัง และอื่นๆ โดยแสดงผลบนแผนที่

| ส่วน | เทคโนโลยี | ค่าใช้จ่าย |
|---|---|---|
| หน้าเว็บ | HTML + CSS + JavaScript ล้วน (ไม่ต้อง build) | ฟรี |
| แผนที่ | Leaflet 1.9.4 + Leaflet.markercluster (MIT, เก็บไว้ในโปรเจกต์แล้ว) + OpenStreetMap | ฟรี |
| API | Cloudflare Pages Functions | ฟรี 100,000 requests/วัน |
| ฐานข้อมูล | Cloudflare D1 (SQLite) | ฟรี 5 GB, อ่าน 5 ล้านแถว/วัน, เขียน 100,000 แถว/วัน |

> โควตาฟรีด้านบนอ้างอิงเอกสารของ Cloudflare ณ ธันวาคม 2026 ซึ่งอาจเปลี่ยนแปลงได้
> โควตารีเซ็ตทุกวันเวลา 00:00 UTC (07:00 น. เวลาไทย) ถ้าใช้เกินโควตา API จะใช้ไม่ได้จนถึงรอบถัดไป **โดยไม่มีการเรียกเก็บเงิน** หากไม่ได้สมัครแผน Paid

---

## 📁 โครงสร้างไฟล์

```
agri-match/
├── public/                     ← ไฟล์หน้าเว็บ (static)
│   ├── index.html
│   ├── css/style.css
│   ├── js/app.js
│   ├── vendor/leaflet/         ← Leaflet (self-host ไม่พึ่ง CDN)
│   ├── vendor/markercluster/
│   └── _headers                ← Security headers (CSP ฯลฯ)
├── functions/api/              ← Backend (Pages Functions)
│   ├── listings/index.js       ← GET, POST  /api/listings
│   ├── listings/[id].js        ← DELETE, PATCH  /api/listings/:id
│   └── meta.js                 ← GET /api/meta (ค่าคงที่ + รายชื่ออำเภอ/ตำบล)
├── lib/shared.js               ← ค่าคงที่, ตรวจสอบข้อมูล, แฮช PIN (ใช้ร่วมกัน)
├── schema.sql                  ← สร้างตารางใน D1
├── seed-sample.sql             ← ข้อมูลตัวอย่าง 7 รายการ (PIN = 1234) ไม่บังคับ
├── wrangler.toml               ← ตั้งค่า Pages + D1 binding
└── package.json
```

---

## 🚀 วิธี Deploy จากศูนย์

### สิ่งที่ต้องมี
1. บัญชี Cloudflare (สมัครฟรีที่ https://dash.cloudflare.com/sign-up ไม่ต้องใช้บัตรเครดิต)
2. **Node.js 20 ขึ้นไป** (ดาวน์โหลดที่ https://nodejs.org) ใช้สำหรับวิธี A
3. บัญชี GitHub (เฉพาะวิธี B)

เลือกได้ 2 วิธี: **A. ใช้ Wrangler CLI** (เร็วที่สุด) หรือ **B. ใช้ GitHub + Cloudflare Dashboard** (deploy อัตโนมัติทุกครั้งที่ push)

> ⚠️ การ "ลากไฟล์ขึ้น" (Direct Upload แบบลากวาง) ใน Dashboard **ไม่รองรับโฟลเดอร์ `functions/`** จึงทำให้ API ไม่ทำงาน ให้ใช้วิธี A หรือ B เท่านั้น

---

### วิธี A: Wrangler CLI (แนะนำ)

เปิด Terminal (Windows ใช้ PowerShell) แล้วเข้าโฟลเดอร์โปรเจกต์

```bash
cd agri-match
npm install                       # ติดตั้ง wrangler (เครื่องมือ CLI ของ Cloudflare)
```

**1) ล็อกอิน Cloudflare**
```bash
npx wrangler login                # จะเปิดเบราว์เซอร์ให้กดอนุญาต
```

**2) สร้างฐานข้อมูล D1**
```bash
npx wrangler d1 create agri-match-db
```
คำสั่งนี้จะแสดง `database_id` (รูปแบบ `xxxxxxxx-xxxx-...`) ให้คัดลอกไปวางแทน `REPLACE_WITH_YOUR_DATABASE_ID` ในไฟล์ `wrangler.toml`

**3) สร้างตาราง**
```bash
npx wrangler d1 execute agri-match-db --remote --file=./schema.sql
# (ไม่บังคับ) ใส่ข้อมูลตัวอย่างเพื่อทดลอง
npx wrangler d1 execute agri-match-db --remote --file=./seed-sample.sql
```

**4) ทดสอบในเครื่องก่อน (ไม่บังคับ)**
```bash
npm run db:init:local             # สร้างตารางในฐานข้อมูลจำลองบนเครื่อง
npm run db:seed:local             # ใส่ข้อมูลตัวอย่าง
npm run dev                       # เปิด http://localhost:8788
```

**5) สร้างโปรเจกต์ Pages แล้ว Deploy**
```bash
npx wrangler pages project create agri-match --production-branch main
npx wrangler pages deploy
```
เมื่อเสร็จจะได้ URL ประมาณ `https://agri-match.pages.dev` 🎉

**6) ตั้งค่าลับ (แนะนำ แต่ไม่บังคับ)**
```bash
npx wrangler pages secret put IP_SALT       # พิมพ์ข้อความสุ่มยาวๆ ใช้แฮช IP
npx wrangler pages secret put PIN_PEPPER    # พิมพ์ข้อความสุ่มยาวๆ อีกชุด
npx wrangler pages deploy                   # deploy ใหม่ให้ค่าลับมีผล
```
> ⚠️ ควรตั้ง `PIN_PEPPER` **ก่อนเปิดให้คนใช้งานจริง** ถ้าตั้งหรือเปลี่ยนภายหลัง PIN ของประกาศเดิมจะใช้ไม่ได้

ครั้งต่อไปที่แก้โค้ด สั่งแค่ `npx wrangler pages deploy` ก็พอ

---

### วิธี B: GitHub + Cloudflare Dashboard

**1) สร้างฐานข้อมูล D1 บน Dashboard**
1. เข้า https://dash.cloudflare.com → เมนู **Storage & Databases → D1 SQL Database**
2. กด **Create** → ตั้งชื่อ `agri-match-db` → Create
3. ในหน้าฐานข้อมูล ให้คัดลอก **Database ID**
4. ไปที่แท็บ **Console** → คัดลอกเนื้อหาทั้งหมดใน `schema.sql` มาวาง → กด **Execute**
   (ถ้าต้องการข้อมูลตัวอย่าง ให้วาง `seed-sample.sql` แล้วกด Execute อีกครั้ง)

**2) เตรียมโค้ดบน GitHub**
1. เปิด `wrangler.toml` แล้วใส่ Database ID ที่คัดลอกไว้แทน `REPLACE_WITH_YOUR_DATABASE_ID`
2. สร้าง repository ใหม่บน GitHub แล้วอัปโหลดไฟล์ทั้งหมดในโปรเจกต์ (ไม่ต้องรวม `node_modules/`)

**3) สร้างโปรเจกต์ Pages**
1. Dashboard → **Workers & Pages** → **Create application** → เลือกแท็บ/ตัวเลือก **Pages** → **Connect to Git** (Import an existing Git repository)
2. เลือก repository ที่สร้างไว้
3. ตั้งค่า build ดังนี้:
   - Framework preset: **None**
   - Build command: *(เว้นว่าง)*
   - Build output directory: `public`
4. กด **Save and Deploy**

**4) ตรวจสอบ D1 binding**
- ถ้าใส่ `database_id` ใน `wrangler.toml` แล้ว Cloudflare จะผูกฐานข้อมูลเป็นชื่อ `DB` ให้เองอัตโนมัติ
- ตรวจได้ที่ โปรเจกต์ Pages → **Settings → Bindings** ต้องเห็น D1 database ชื่อ `DB` → `agri-match-db`
- ถ้าเลือกลบไฟล์ `wrangler.toml` ออกแล้วตั้งค่าเองผ่าน Dashboard: ให้ไปที่ **Settings → Bindings → Add → D1 database**, Variable name = `DB` แล้ว **Deploy ใหม่** (Deployments → Retry deployment)

**5) ค่าลับ (ไม่บังคับ):** Settings → **Variables and Secrets** → เพิ่ม `IP_SALT` และ `PIN_PEPPER` (ชนิด Secret) แล้ว deploy ใหม่

หลังจากนี้ ทุกครั้งที่ push ขึ้น GitHub เว็บจะ deploy ใหม่อัตโนมัติ

---

### ตรวจสอบหลัง Deploy
- เปิด `https://<ชื่อโปรเจกต์>.pages.dev/api/meta` ต้องเห็น JSON ที่มี `"ok":true`
- เปิด `https://<ชื่อโปรเจกต์>.pages.dev/api/listings` ต้องเห็น `"items":[...]`
- ถ้าเจอ error 500 ส่วนใหญ่เกิดจาก **ยังไม่ได้รัน schema.sql** หรือ **binding ไม่ได้ชื่อ `DB`**
- ดู log แบบ realtime ได้ด้วยคำสั่ง `npx wrangler pages deployment tail`

ต้องการใช้โดเมนของตัวเอง: โปรเจกต์ Pages → **Custom domains** → Set up a custom domain

---

## 🔌 API

| Method | Path | คำอธิบาย |
|---|---|---|
| GET | `/api/listings` | ดึงรายการที่ไม่ได้ซ่อน + จำนวนต่อบทบาท |
| POST | `/api/listings` | ลงประกาศใหม่ (ตรวจข้อมูลทุกช่อง) |
| PATCH | `/api/listings/:id` | ซ่อน/แสดงประกาศ `{ "pin": "1234", "hidden": true }` |
| DELETE | `/api/listings/:id` | ลบถาวร `{ "pin": "1234" }` |
| GET | `/api/meta` | ค่าคงที่ (บทบาท, วัสดุ, หน่วย, 77 จังหวัด) + อำเภอ/ตำบลที่มีในระบบ |

**Query params ของ GET /api/listings:** `role` (all, buyer, seller, baler_provider, baler_customer) ·
`material` (all, rice_straw, corn_cob, cane_leaf, cassava_pulp, other) · `province` (ชื่อเต็ม) ·
`district`, `subdistrict` (ค้นหาบางส่วนของชื่อ) · `q` (คำค้นทั่วไป) · `limit` (1–1000, ค่าเริ่มต้น 500)

ตัวอย่าง: `/api/listings?role=seller&material=rice_straw&province=นครสวรรค์`

**ตัวอย่าง POST body**
```json
{
  "role": "seller", "material": "rice_straw",
  "quantity": 500, "quantity_unit": "ก้อน",
  "price": 35, "price_unit": "บาท/ก้อน",
  "details": "ฟางอัดก้อนเหลี่ยม แห้งสนิท",
  "contact_name": "สมชาย", "phone": "0812345678", "line_id": "somchai.farm",
  "province": "นครสวรรค์", "district": "เมืองนครสวรรค์", "subdistrict": "นครสวรรค์ตก",
  "lat": 15.7047, "lng": 100.1372, "pin": "1234"
}
```
- หน่วยปริมาณที่รับ: ตัน, ก้อน, ไร่, กิโลกรัม
- หน่วยราคาที่รับ: บาท/ตัน, บาท/ก้อน, บาท/ไร่, บาท/กิโลกรัม, บาท (เหมาจ่าย)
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
- **เพิ่มชนิดวัสดุ:** แก้ `MATERIALS` ใน `lib/shared.js` และแก้ `CHECK (material IN (...))` ใน `schema.sql`
  (ถ้ามีตารางในระบบจริงแล้ว ให้สร้างตารางใหม่ด้วย schema ที่แก้แล้วแล้วย้ายข้อมูล หรือเปลี่ยนวัสดุใหม่ให้ใช้ `other` ไปก่อน)
- **เปลี่ยนหน่วย/จังหวัด:** แก้ใน `lib/shared.js` จุดเดียว หน้าเว็บจะดึงค่าผ่าน `/api/meta` เอง
- **ลบข้อมูลตัวอย่าง:** `npx wrangler d1 execute agri-match-db --remote --command "DELETE FROM listings WHERE contact_name LIKE '%(ตัวอย่าง)%'"`
- **สีหมุด:** ตัวแปร `--c-buyer`, `--c-seller`, `--c-baler_provider`, `--c-baler_customer` ใน `public/css/style.css`

## 📄 License
โค้ดของโปรเจกต์: MIT · Leaflet: BSD-2-Clause · Leaflet.markercluster: MIT · ข้อมูลแผนที่ © OpenStreetMap contributors (ODbL)
