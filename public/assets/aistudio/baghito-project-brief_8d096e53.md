# Baghito (باقیتو) — Complete Project Brief
## Master Document for AI Studio

---

## 1. PROJECT OVERVIEW

**Name:** Baghito (باقیتو)
**Type:** Subscription-based Garden & Villa Maintenance SaaS Platform
**Launch City:** Dezful, Iran (دزفول، ایران)
**Target Market:** 10,000+ villa gardens in Dezful; owners mostly non-resident (from Ahvaz and other Khuzestan cities), lacking gardening knowledge

### Vision
"Turn every villa garden from a source of worry into a source of peace."

### Mission
"Deliver expert, transparent, and contract-based garden care that lets owners enjoy their villas without thinking about maintenance."

### Core Value Proposition
- **Fixed monthly subscription** (not one-off services)
- **Retired municipal gardeners** (vetted, experienced, on payroll)
- **Supervisor oversight** (1 supervisor per 3 gardeners initially, scaling to 1:8)
- **Digital garden profile** (timeline of every action)
- **AI plant diagnosis** (upload photo → analysis → book visit)
- **Escrow payment** (money released after customer approves)
- **Full transparency** (photos, checklists, reports)

---

## 2. USER PERSONAS

### 2.1 Customer (Primary — مشتری اصلی)
- **Name example:** آقای رضایی، ۴۵ ساله، ساکن اهواز
- **Situation:** Owns a 500m² villa garden in بن‌جعفر (Dezful). Visits 1–2× per month.
- **Pain:** Doesn't know when to prune, what to fertilize, how to fix irrigation.
- **Wants:** "I want someone reliable to take care of it. I'll just enjoy."
- **Tech level:** Medium. Uses WhatsApp daily. Can install PWA.

### 2.2 Customer (Secondary — elderly owner)
- **Name example:** خانم موسوی، ۶۳ ساله، ساکن دزفول
- **Situation:** Retired teacher, own small garden (200m²), lives alone.
- **Pain:** Cannot carry equipment, worried about safety, dislikes haggling.
- **Wants:** "A service I can trust, with a friendly gardener who explains."
- **Tech level:** Low. Needs big buttons, simple UI, SMS-based fallback.

### 2.3 Gardener (باغبان)
- **Age:** 55–70, retired from شهرداری فضای سبز
- **Skills:** Pruning, planting, spraying, irrigation (tagged per skill)
- **Salary:** 25,000,000 Toman/month (80 effective hours)
- **Needs:** Clear daily schedule, checklist in app, photo upload

### 2.4 Supervisor (سرپرست)
- **Age:** 50–65, retired senior gardener with **own van**
- **Salary:** 30,000,000 + 15,000,000 vehicle = **45,000,000 Toman/month**
- **Role:** Phase 1 → manages 3 gardeners + assists field work. Phase 2 → manages 8 gardeners, oversight only.
- **Needs:** Approval queue, team dashboard, reassignment tools, view of all customers under his team

### 2.5 Super Admin (سوپر ادمین)
- Full platform control: users, approvals, pricing, reports, dispute resolution

---

## 3. SUBSCRIPTION PACKAGES

### 3.1 Package Definitions

| Field | Basic (پایه) | Standard (استاندارد) | Full (کامل) |
|---|---|---|---|
| `code` | `basic` | `standard` | `full` |
| `name_fa` | مراقبت پایه | نگهداری استاندارد | مراقبت کامل |
| Visits/month | 2 | 4 | 6 |
| Hours/visit | 3 | 3.5 | 4 |
| Price with materials (Toman/month) | 4,500,000 | 9,750,000 | 16,150,000 |
| Price without materials (Toman/month) | 4,100,000 | 9,100,000 | 15,000,000 |
| Min area (m²) | 0 | 300 | 800 |
| Max area (m²) | 300 | 800 | unlimited |
| Max trees | 5 | 15 | unlimited |
| Target customer | Small gardens | Main offer ⭐ | Large/luxury villas |
| Contribution margin | 3.25M | 7.3M | 12.35M |

### 3.2 Package Inclusions

**Basic (پایه):**
- [PERSIAN] چمن‌زنی، علف‌کشی سطحی، جمع‌آوری برگ
- [PERSIAN] بررسی چشمی آبیاری (بدون تعمیر)
- [PERSIAN] هرس سبک درختچه‌ها و پرچین‌ها
- [PERSIAN] گزارش عکس قبل/بعد + چک‌لیست در اپ

**Standard (استاندارد) — RECOMMENDED:**
- All Basic features +
- [PERSIAN] کوددهی فصلی (۲ بار در سال)
- [PERSIAN] سمپاشی پیشگیرانه (۱ بار در سال)
- [PERSIAN] هرس سبک تا نیمه‌سنگین درختان (تا قطر ۲۰ سانتی‌متر)
- [PERSIAN] خط زمانی باغ + توصیه فصلی

**Full (کامل):**
- All Standard features +
- [PERSIAN] هرس سنگین درختان تنومند (با هماهنگی)
- [PERSIAN] جایگزینی گیاهان از دست‌رفته (تا سقف توافقی)
- [PERSIAN] طراحی گل فصلی
- [PERSIAN] مدیریت کامل آبیاری (تنظیم برنامه، تعمیرات جزئی)
- [PERSIAN] بازرسی سرپرست در محل (حداقل ۱ بار در ماه)

### 3.3 Add-Ons & One-Off Services

| Service code | [PERSIAN] Name | Unit | Base price (Toman) |
|---|---|---|---|
| `tree_prune_light` | هرس سبک درخت | per tree | 355,000 |
| `tree_prune_medium` | هرس نیمه‌سنگین | per tree | 639,000 |
| `tree_prune_heavy` | هرس سنگین | per tree | 852,000 |
| `lawn_install` | کاشت چمن | per m² | 350,000 |
| `plant_install` | کاشت گیاه/درختچه | per piece | 400,000 |
| `design_project` | پروژه طراحی دکوراتیو | per project | Custom quote |

### 3.4 Materials & Products

| SKU | [PERSIAN] Name | Category | Unit | Price (Toman) |
|---|---|---|---|---|
| `FERT-NPK-5KG` | کود NPK ۵ کیلویی | fertilizer | bag | 450,000 |
| `HERB-GLY-1L` | علف‌کش گلایفوزیت ۱ لیتر | pesticide | liter | 250,000 |
| `FUNG-OXZ-500ML` | علف‌کش اگزادیازون ۰.۵ لیتر | pesticide | bottle | 1,300,000 |
| `SULF-75-25KG` | گوگرد ۷۵٪ ۲۵ کیلوگرم | fertilizer | bag | 250,000 |

### 3.5 Pricing Engine Rules
- Price = `subtotal + tax - discount` (stored in **Rial** in DB, displayed in **Toman** in UI)
- Package prices **parametric**: if garden area > max_area_m2 OR trees > max_trees, price scales:
  `monthly_price = base_price + (extra_area_m2 × rate_per_m2) + (extra_trees × rate_per_tree)`
- Materials toggle: customer chooses "with materials" or "without materials" per package
- When "without materials" is chosen, show a **direct-purchase link** to the same products in the store

---

## 4. SYSTEM ARCHITECTURE

### 4.1 Repository Structure

```
baghito/
├── apps/
│   ├── web/                          # Next.js 14
│   │   ├── app/
│   │   │   ├── (landing)/page.tsx
│   │   │   ├── (auth)/login|register|forgot-password
│   │   │   ├── (customer)/dashboard/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── gardens/[id]
│   │   │   │   ├── gardens/new
│   │   │   │   ├── contracts/
│   │   │   │   ├── orders/
│   │   │   │   ├── visits/
│   │   │   │   ├── ai-diagnosis/
│   │   │   │   ├── store/
│   │   │   │   ├── education/
│   │   │   │   └── profile/
│   │   │   ├── (gardener)/gardener/
│   │   │   │   ├── schedule/
│   │   │   │   └── visits/[id]/
│   │   │   ├── (supervisor)/supervisor/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── approval-queue/
│   │   │   │   ├── team/
│   │   │   │   └── reassign/
│   │   │   ├── (admin)/admin/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── users/
│   │   │   │   ├── gardeners/approvals/
│   │   │   │   ├── contracts/
│   │   │   │   ├── orders/
│   │   │   │   ├── payments/
│   │   │   │   ├── pricing/
│   │   │   │   ├── gardens/
│   │   │   │   ├── disputes/
│   │   │   │   └── reports/
│   │   │   ├── manifest.ts
│   │   │   └── layout.tsx
│   │   ├── components/{ui,landing,garden,ai,payment}/
│   │   ├── lib/{api-client,auth,map,format}.ts
│   │   ├── public/{icons,images,sw.js}
│   │   ├── next.config.mjs
│   │   └── tailwind.config.ts
│   │
│   └── api/                          # NestJS
│       ├── src/
│       │   ├── main.ts
│       │   ├── app.module.ts
│       │   ├── auth/ users/ gardens/ plants/
│       │   ├── packages/ products/ services/
│       │   ├── contracts/ orders/ payments/
│       │   ├── visits/ ai/ notifications/
│       │   ├── admin/ reports/ common/
│       │   └── prisma/{schema.prisma,migrations/}
│       ├── test/
│       └── Dockerfile
│
├── packages/
│   └── shared/                       # shared types + constants
│
├── docker/
│   ├── docker-compose.yml
│   ├── nginx.conf
│   └── postgres/init.sql
│
├── docs/{API,DEPLOYMENT,BRAND}.md
├── .env.example
├── package.json
├── turbo.json
└── README.md
```

### 4.2 Database Schema (PostgreSQL + PostGIS)

Key tables (full DDL in prior conversation):

1. `users` — all roles
2. `gardens` — with `location GEOGRAPHY(POINT, 4326)` + `boundary GEOGRAPHY(POLYGON)`
3. `garden_plants` — species, diameter, health, last care dates
4. `packages` — basic/standard/full dual pricing
5. `products` — SKU, category, unit, price, `external_link`
6. `services` — per-tree, per-m², per-project
7. `contracts` — subscription lifecycle
8. `orders` — `product|single_service|design_project|contract_cycle`
9. `order_items` — with price snapshot
10. `payments` — with `authority`, `ref_id`, `card_pan`, `idempotency_key`
11. `payment_events` — audit log
12. `visits` — lifecycle states
13. `refunds`

**PostGIS indexes:**
```sql
CREATE INDEX idx_gardens_location ON gardens USING GIST(location);
CREATE INDEX idx_gardens_boundary ON gardens USING GIST(boundary);
```

### 4.3 API Endpoints

**Auth:** `POST /auth/register|login|otp/request|otp/verify|refresh|logout`

**Customer:**
- `GET/POST/PATCH /gardens` + `POST /gardens/:id/plants` + `GET /gardens/:id/timeline`
- `POST /orders` + `POST /payments/request` + `GET /payments/zarinpal/callback`
- `POST /ai/diagnose`
- `GET /contracts` + `POST /contracts/:id/pause|resume`

**Gardener:** `GET /visits/today` + `PATCH /visits/:id/start|complete` + `POST /visits/:id/photos`

**Supervisor:** `GET /supervisor/team|approval-queue` + `PATCH /visits/:id/approve|reject` + `POST /supervisor/reassign`

**Admin:** `GET/PATCH /admin/users` + `GET /admin/gardeners/pending` + `POST /admin/gardeners/:id/approve` + `GET /admin/reports/revenue` + `GET /admin/payments/reconciliation` + `POST /admin/disputes/:id/resolve`

**Public:** `GET /packages|services|products|articles`

### 4.4 Key Flows

**Flow 1: Registration → First Booking**
```
Register (phone+OTP) → role=customer
  → Wizard: "I'm at the garden" (GPS) OR "Search address" (Map.ir)
  → Pin + draw boundary polygon
  → Fill: area_m2, has_irrigation, ground_type, tree_count
  → Save garden → Browse packages → Select Standard
  → Choose materials toggle
  → Contract (draft) → Order → Payment request
  → ZarinPal → Callback → Verify
  → Contract active + Visits scheduled + SMS confirmation
```

**Flow 2: Monthly Renewal**
```
Cron 09:00 daily → find contracts with next_billing_date=today
  → Create new order (contract_cycle)
  → Payment request → SMS link
  → Customer pays → callback → verify
  → next_billing_date += 1 month + schedule visits
  → If not paid 7 days → past_due + SMS
  → If not paid 30 days → canceled
```

**Flow 3: AI Diagnosis → Book Visit**
```
Customer → /ai-diagnosis → upload photo(s)
  → POST /ai/diagnose → returns:
      issues_detected, severity, affected_parts,
      probable_causes, suggested_treatment, prevention_tips
  → Report card [PERSIAN]
  → Button «درخواست بازدید و مشاوره»
  → Creates order (single_service, metadata=ai_report)
  → Notify nearest supervisor → schedule visit
```

**Flow 4: Payment (Request → Callback → Verify)** — see Section 8

**Flow 5: Visit Lifecycle**
```
Cron → assign to nearest gardener (location + skill + load)
  → Gardener notified (SMS + push)
  → PATCH /visits/:id/start → checklist + before/after photos
  → PATCH /visits/:id/complete
  → Supervisor approval queue
  → PATCH /visits/:id/approve OR reject (with reason)
  → Customer notified → confirms
  → Payment released (escrow) → customer_approved
```

### 4.5 Security Requirements
- JWT access (15min) + refresh (7d, httpOnly)
- RBAC via NestJS guards
- Rate limiting: `/auth/*` (5/min/IP), `/payments/request` (5/min/user)
- PII encryption at rest: `mobile`, `national_id`, `gardens.address` → AES-256-GCM
- Address visibility: full address + GPS only shown to **assigned gardener** after visit confirmed. Before that, region-level only.
- 2FA TOTP for gardeners on new device
- Audit log: `payment_events` + `admin_audit`
- CORS restricted to app domain
- Helmet.js headers
- Input validation: `class-validator` on every DTO
- SQL injection prevented by Prisma parameterized queries
- File uploads: max 10MB, jpg/png/webp/mp4, malware scan, MinIO/ArvanCloud, signed URLs (15min)

---

## 5. LANDING PAGE — 13 SECTIONS

**⚠️ ALL COPY MUST BE IN PERSIAN [فارسی]. Model has editorial permission to improve wording while keeping meaning and specific package/prices.**

### Section 1: Hero
- **Visual:** Full-bleed photo/video of Dezful villa garden at golden hour, with a gardener in the frame. Dark green overlay (70%).
- **H1 [PERSIAN]:** «باغت را به ما بسپار، خودت لذت ببر»
- **Subtitle [PERSIAN]:** «نگهداری تخصصی باغ ویلا در دزفول با تیم بازنشسته شهرداری، گزارش ماهانه، و قرارداد شفاف»
- **CTA Primary [PERSIAN]:** «شروع کن» → /register
- **CTA Secondary [PERSIAN]:** «قیمت‌ها را ببین» → #pricing
- **Microcopy [PERSIAN]:** «بدون قرارداد طولانی، بدون هزینه پنهان»

### Section 2: Trust Numbers
4 stat cards with count-up animation:
- «۱۰,۰۰۰+ باغ ویلا در دزفول»
- «۱۲۰+ باغبان بازنشسته متخصص»
- «۹۸٪ رضایت مشتری»
- «۷ روز هفته پشتیبانی»

### Section 3: How It Works (4 steps)
1. **ثبت‌نام و ثبت باغ** — «با موبایل ثبت‌نام کن و موقعیت باغ را روی نقشه مشخص کن»
2. **انتخاب بسته** — «بسته پایه، استاندارد یا کامل را انتخاب کن»
3. **باغبان می‌آید** — «نزدیک‌ترین باغبان متخصص به باغ شما اعزام می‌شود»
4. **گزارش و عکس** — «گزارش کامل با عکس در پنل شما ثبت می‌شود»

### Section 4: Services (6 cards)
- **نگهداری دوره‌ای** — چمن‌زنی، علف‌کشی، هرس
- **هرس تخصصی** — سبک، نیمه‌سنگین، سنگین
- **کاشت چمن و گل** — کاشت تخصصی چمن + گل فصلی
- **طراحی دکوراتیو** — طراحی و کاشت فضای سبز لوکس
- **سمپاشی و کود** — برنامه فصلی + مواد استاندارد
- **تشخیص AI** — عکس بگیر، تحلیل بگیر

### Section 5: Pricing (3 cards + toggle)
- **Toggle [PERSIAN]:** «با مواد» / «بدون مواد»
- **Card 1 — پایه:** «۴.۵ میلیون تومان / ماه» | «۴.۱ میلیون تومان»
- **Card 2 — استاندارد ⭐:** «۹.۷۵ میلیون تومان / ماه» | «۹.۱ میلیون تومان»
- **Card 3 — کامل:** «۱۶.۱۵ میلیون تومان / ماه» | «۱۵ میلیون تومان»
- Each card: visit count, included services (bullets), CTA «انتخاب کن»

### Section 6: AI Diagnosis
- **Headline [PERSIAN]:** «عکس بگیر، تشخیص بگیر»
- **Visual:** Split — left upload mockup, right sample report
- **Sample report [PERSIAN]:**
  - «علائم شناسایی‌شده: زردی برگ‌ها همراه با لکه‌های قهوه‌ای»
  - «شدت: متوسط»
  - «علت احتمالی: عفونت قارچی + کمبود نیتروژن»
  - «درمان پیشنهادی: سم‌پاشی قارچ‌کش + کود نیتروژن»
- **CTA [PERSIAN]:** «همین حالا امتحان کن» → /ai-diagnosis

### Section 7: Expert Team
- **Headline [PERSIAN]:** «تیم متخصص با ۲۰+ سال تجربه»
- **2–3 profiles** (photo + name + role + years + bio)
- Example: «حاج‌آقا کریمی — سرپرست منطقه بن‌جعفر — ۲۸ سال سابقه در شهرداری فضای سبز دزفول»

### Section 8: Testimonials
- 3–4 cards with garden photo + quote [PERSIAN] + name + city
- Example: «آقای رضایی — اهواز» — «یک سال است باغم را سپرده‌ام. هر ماه عکس و گزارش می‌آید. دیگر نگران نیستم.»
- Optional 30-second video testimonial

### Section 9: Coverage Map
- **Map of Dezful** with pins: بن‌جعفر، شمس‌آباد، صفی‌آباد، شهرک منتظری
- **Copy [PERSIAN]:** «این مناطق را پوشش می‌دهیم. اگر منطقه شما نیست، تماس بگیرید»
- **CTA [PERSIAN]:** «تماس با ما»

### Section 10: FAQ (8–10 questions)
1. «اگر زمستان در دزفول نباشم چه می‌شود؟»
2. «اگر باغبان نیامد چه؟»
3. «پول کی کم می‌شود؟»
4. «اگر از کار راضی نبودم چه؟»
5. «چطور مطمئن شوم باغم را درست رسیدگی کرده‌اند؟»
6. «مواد مصرفی را خودم می‌خرم یا شما؟»
7. «می‌توانم فقط هرس سفارش بدهم؟»
8. «اگر باغم بزرگ باشد چه؟»

### Section 11: Education / Blog
- 3 latest articles with thumbnail, title [PERSIAN], reading time
- Examples: «۱۰ نکته هرس زمستانی در خوزستان» / «چطور بفهمیم درخت آب می‌خواهد؟» / «کود مناسب چمن در خوزستان»

### Section 12: Final CTA
- **Headline [PERSIAN]:** «همین امروز باغت را ثبت کن»
- **Short form:** «نام» + «موبایل» + CTA «مشاوره رایگان»
- **Alternative CTA:** «شروع کن» → /register

### Section 13: Footer
- Links: درباره ما، خدمات، قیمت‌ها، آموزش، تماس
- Social: Instagram, WhatsApp
- Contact: phone, address
- Trust badges: نماد اعتماد الکترونیکی، درگاه پرداخت زرین‌پال
- **Copyright [PERSIAN]:** «© ۱۴۰۵ باقیتو — تمام حقوق محفوظ است»

---

## 6. CUSTOMER PANEL (PAGES)

**All UI in Persian [فارسی].**

### 6.1 Dashboard (`/dashboard`)
- Welcome card: «سلام، [نام]»
- Active contracts summary (2 cards)
- Next visit countdown: «بازدید بعدی: جمعه ۱۵ آذر — ۳ روز دیگر»
- Quick actions: «رزرو خدمت جدید»، «تشخیص AI»، «گزارش ماهانه»

### 6.2 Gardens List (`/dashboard/gardens`)
- Card per garden: satellite photo, name, area, region, status
- «افزودن باغ جدید» button

### 6.3 Garden Detail (`/dashboard/gardens/[id]`)
- Header: name + region + area
- Map view: satellite + boundary polygon
- **Timeline [PERSIAN]:** «آخرین اقدامات»
- **Plants list:** species, health, last care
- **Tabs [PERSIAN]:** اطلاعات باغ | گیاهان | تاریخچه | گزارش‌ها

### 6.4 New Garden Wizard (`/dashboard/gardens/new`)

**Step 1: Location**
- **Two big buttons:**
  - **«من در باغ هستم»** — triggers GPS → auto-pin
  - **«جستجوی آدرس»** — search box + map
- Map with satellite toggle
- After pin: «محدوده باغ را روی نقشه بکشید» → draw polygon
- Use Leaflet draw plugin or Mapbox Draw

**Step 2: Garden Info**
- مساحت (متر مربع) — auto-filled from polygon, editable
- سیستم آبیاری: بله / خیر / نمی‌دانم
- نوع سطح: چمن / کف‌سازی / ترکیبی
- تعداد درختان (تخمینی): ۰–۵ / ۶–۱۵ / ۱۶+
- حیوان خانگی: بله / خیر
- کودک: بله / خیر
- یادداشت ورود: «از درب جانبی وارد شوید» (optional)

**Step 3: Review & Save**

### 6.5 AI Diagnosis (`/dashboard/ai-diagnosis`)
- Upload zone: «عکس برگ یا درخت را آپلود کن» (drag-drop + camera)
- Supported: jpg, png, webp, max 10MB, up to 5 photos
- After upload: loading → AI report card
- Report card sections [PERSIAN]:
  - علائم شناسایی‌شده
  - شدت (کم/متوسط/زیاد)
  - بخش‌های آسیب‌دیده
  - علت احتمالی
  - درمان پیشنهادی
  - پیشگیری
- CTA: «درخواست بازدید و مشاوره» → creates order (single_service)

### 6.6 Orders (`/dashboard/orders`)
Table: order number, date, type, amount (Toman), status
Status badges [PERSIAN]: «در انتظار پرداخت»، «پرداخت شده»، «در حال انجام»، «تکمیل شده»، «لغو شده»

### 6.7 Store (`/dashboard/store`)
- Category tabs: کود | سم | نهال | گل | ابزار
- Product cards: image, name, price, «افزودن به سبد»
- Direct-buy link when customer has "without materials" package: «خرید مستقیم»

### 6.8 Profile (`/dashboard/profile`)
- Avatar, name, phone, email
- Change password
- Address book (product delivery)
- Notification preferences
- PWA install prompt: «نصب باقیتو روی صفحه اصلی»

---

## 7. GARDENER / SUPERVISOR / ADMIN PANELS

### 7.1 Gardener Panel (`/gardener`)

- **Schedule (`/gardener/schedule`):** today's visits (garden name + region ONLY, not full address until assigned), time window, visit type, CTA «شروع بازدید»
- **Visit Execution (`/gardener/visits/[id]`):**
  - Checklist [PERSIAN]: «چمن‌زنی ✓»، «هرس پرچین ✓»، «بررسی آبیاری ✓»
  - Photo upload: «عکس قبل» / «عکس بعد» — camera + gallery
  - Notes: «یادداشت برای سرپرست»
  - CTA: «ثبت اتمام»
- **Profile (`/gardener/profile`):** personal info, salary stub, schedule

### 7.2 Supervisor Panel (`/supervisor`)
- **Dashboard:** team status (3 gardeners live), stats, map with live pins
- **Approval Queue:** completed visits → photos side-by-side + checklist + notes → «تأیید» / «رد با دلیل»
- **Team:** 3–8 gardener cards + reassign visits (drag or dropdown)
- **Reassign:** filter pending visits → pick new gardener

### 7.3 Super Admin Panel (`/admin`)
- **Dashboard:** KPI cards (MRR, active contracts, new customers, visits completed, revenue chart, churn)
- **Users:** list + filter + search + suspend/activate
- **Gardener Approvals:** pending applications → «تأیید» / «رد»
- **Contracts:** list + filter + pause/resume/cancel
- **Orders:** list + filter + refund action
- **Payments:** list + reconciliation + refund
- **Pricing:** CRUD for packages/products/services
- **Gardens:** map view + filters
- **Disputes:** pending list → view evidence → resolve
- **Reports:** revenue (monthly/by package), churn, gardener performance, region density

---

## 8. PAYMENT FLOW

### 8.1 Request Endpoint (`POST /payments/request`)

```typescript
@Post('request')
async requestPayment(@Body() dto: RequestPaymentDto, @Headers('idempotency-key') idemKey: string) {
  const order = await this.prisma.order.findUnique({ where: { id: dto.orderId } });
  if (!order || order.customerId !== currentUser.id) throw new ForbiddenException();

  const existing = await this.prisma.payment.findFirst({ where: { idempotencyKey: idemKey } });
  if (existing) return { paymentId: existing.id, redirectUrl: ZARINPAL.startPay(existing.authority) };

  const amountRial = order.totalAmount;

  const payment = await this.prisma.payment.create({
    data: {
      orderId: order.id, userId: currentUser.id, gateway: 'zarinpal',
      amount: amountRial, status: 'pending', idempotencyKey: idemKey,
    }
  });

  const res = await axios.post('https://payment.zarinpal.com/pg/v4/payment/request.json', {
    merchant_id: process.env.ZARINPAL_MERCHANT_ID,
    amount: amountRial,
    callback_url: `${process.env.BASE_URL}/api/payments/zarinpal/callback`,
    description: `Baghito order #${order.orderNumber}`,
    metadata: { mobile: currentUser.mobile, order_id: String(order.id) }
  });

  if (res.data?.data?.code !== 100) throw new BadGatewayException('Gateway error');

  await this.prisma.payment.update({ where: { id: payment.id }, data: { authority: res.data.data.authority } });
  await this.prisma.paymentEvent.create({
    data: { paymentId: payment.id, eventType: 'requested', rawPayload: res.data }
  });

  return { paymentId: payment.id, redirectUrl: `https://payment.zarinpal.com/pg/StartPay/${res.data.data.authority}` };
}
```

### 8.2 Callback Endpoint (`GET /payments/zarinpal/callback`)

```typescript
@Get('zarinpal/callback')
async zarinpalCallback(@Query('Authority') authority: string, @Query('Status') status: string) {
  const payment = await this.prisma.payment.findFirst({ where: { authority } });
  if (!payment) return res.redirect('/payment/failed?reason=not_found');

  await this.prisma.paymentEvent.create({
    data: { paymentId: payment.id, eventType: 'callback_received', rawPayload: { authority, status } }
  });

  if (payment.status === 'verified') return res.redirect(`/payment/success?paymentId=${payment.id}`);

  if (status !== 'OK') {
    await this.prisma.payment.update({ where: { id: payment.id }, data: { status: 'failed', failedAt: new Date() } });
    return res.redirect(`/payment/failed?paymentId=${payment.id}`);
  }

  try {
    const res = await axios.post('https://payment.zarinpal.com/pg/v4/payment/verify.json', {
      merchant_id: process.env.ZARINPAL_MERCHANT_ID,
      amount: payment.amount,
      authority
    });

    if (res.data?.data?.code === 100 || res.data?.data?.code === 101) {
      const refId = res.data.data.ref_id;
      const cardPan = res.data.data.card_pan;

      await this.prisma.$transaction(async (tx) => {
        await tx.payment.update({
          where: { id: payment.id },
          data: { status: 'verified', verifiedAt: new Date(), refId,
                  cardPan: this.maskCard(cardPan), gatewayCode: res.data.data.code }
        });
        await tx.order.update({
          where: { id: payment.orderId },
          data: { status: 'paid', paidAt: new Date(), paymentId: payment.id }
        });
        const order = await tx.order.findUnique({ where: { id: payment.orderId } });
        if (order.contractId) {
          await tx.contract.update({
            where: { id: order.contractId },
            data: { status: 'active', lastPaymentAt: new Date(),
                    nextBillingDate: this.addMonths(new Date(), 1) }
          });
        }
      });

      await this.prisma.paymentEvent.create({
        data: { paymentId: payment.id, eventType: 'verified', rawPayload: res.data }
      });

      return res.redirect(`/payment/success?paymentId=${payment.id}`);
    }

    await this.prisma.payment.update({
      where: { id: payment.id },
      data: { status: 'failed', failedAt: new Date(), gatewayCode: res.data?.data?.code }
    });
    return res.redirect(`/payment/failed?paymentId=${payment.id}`);
  } catch (err) {
    await this.prisma.paymentEvent.create({
      data: { paymentId: payment.id, eventType: 'verify_error', rawPayload: { error: err.message } }
    });
    return res.redirect(`/payment/pending?paymentId=${payment.id}`);
  }
}
```

### 8.3 Reconciliation Cron (every 30 min)

```typescript
@Cron('*/30 * * * *')
async reconcile() {
  const stale = await this.prisma.payment.findMany({
    where: { status: 'pending', gateway: 'zarinpal',
             createdAt: { lt: this.hoursAgo(1), gt: this.daysAgo(7) } },
    take: 100
  });

  for (const p of stale) {
    try {
      const res = await axios.post('https://payment.zarinpal.com/pg/v4/payment/verify.json', {
        merchant_id: process.env.ZARINPAL_MERCHANT_ID,
        amount: p.amount, authority: p.authority
      });
      if (res.data?.data?.code === 100 || res.data?.data?.code === 101) {
        await this.markVerified(p.id, res.data.data);
      } else if (res.data?.data?.code === -51) {
        await this.prisma.payment.update({ where: { id: p.id }, data: { status: 'failed', failedAt: new Date() } });
      }
    } catch { /* retry later */ }
  }
}
```

---

## 9. DESIGN SYSTEM

### 9.1 Color Palette — "Morning Garden Green"

```css
/* Primary */
--color-primary-900: #081C15;
--color-primary-800: #1B4332;   /* main primary */
--color-primary-700: #2D6A4F;
--color-primary-600: #40916C;   /* secondary */
--color-primary-500: #52B788;
--color-primary-400: #74C69D;
--color-primary-300: #95D5B2;

/* Accent */
--color-accent-500: #D4A574;
--color-accent-600: #B89060;

/* Neutral */
--color-bg:         #FAF6F0;
--color-surface:    #FFFFFF;
--color-border:     #E8E0D5;
--color-text:       #1A1A1A;
--color-text-muted: #6B6B6B;

/* Semantic */
--color-success: #2D6A4F;
--color-warning: #E9C46A;
--color-danger:  #C1121F;
```

### 9.2 Typography

```
--font-sans:     'Vazirmatn', 'Inter', system-ui, sans-serif;
--font-heading:  'Estedad', 'Vazirmatn', sans-serif;
--font-latin:    'Inter', system-ui;

Type scale: xs(12) sm(14) base(16) lg(18) xl(20) 2xl(24) 3xl(30) 4xl(36) 5xl(48) 6xl(60)
```

### 9.3 Spacing & Radius
```
Base unit: 8px
Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128
Border radius: 8 (sm), 12 (md), 16 (lg), 24 (xl), 9999 (full)
```

### 9.4 Shadows
```
--shadow-sm:  0 1px 2px rgba(27, 67, 50, 0.05);
--shadow-md:  0 4px 12px rgba(27, 67, 50, 0.08);
--shadow-lg:  0 8px 24px rgba(27, 67, 50, 0.12);
--shadow-xl:  0 16px 48px rgba(27, 67, 50, 0.16);
```

### 9.5 Animations
```
--ease-out:    cubic-bezier(0.4, 0, 0.2, 1);
--duration-fast:   150ms;
--duration-base:   300ms;
--duration-slow:   500ms;
```

Named: `fade-in-up`, `scale-in`, `count-up`, `ripple`
Respect `prefers-reduced-motion`.

### 9.6 Component Patterns

**Buttons:**
- Primary: `bg-primary-800 text-white rounded-lg px-6 py-3 hover:bg-primary-700 active:scale-[0.98] shadow-md`
- Secondary: `bg-white text-primary-800 border border-primary-800 rounded-lg px-6 py-3 hover:bg-primary-50`
- Ghost: `text-primary-800 hover:bg-primary-50 rounded-lg px-4 py-2`

**Cards:**
- `bg-surface rounded-2xl p-6 shadow-md hover:shadow-lg hover:-translate-y-1 transition-all duration-300`
- Recommended: `ring-2 ring-accent-500` + badge «پیشنهاد ما»

**Inputs:**
- `bg-white border border-border rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary-600 focus:border-primary-600 outline-none`

**Header (landing):**
- Sticky, glassmorphism: `bg-primary-800/80 backdrop-blur-lg border-b border-white/10`

### 9.7 Logo Concept
- Green leaf shaped into Persian letter «ب»
- Under it: wordmark «باقیتو» in Vazirmatn Bold
- Colors: primary-800 leaf + text-900 wordmark
- Variants: full color, monochrome white, monochrome dark
- Minimum: 24px (favicon) to 240px (header)

---

## 10. PWA CONFIGURATION

### 10.1 `manifest.ts` (Next.js App Router)

```typescript
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'باقیتو — نگهداری باغ ویلا',
    short_name: 'باقیتو',
    description: 'پلتفرم اشتراکی نگهداری باغ ویلا در دزفول',
    start_url: '/',
    display: 'standalone',
    background_color: '#FAF6F0',
    theme_color: '#1B4332',
    orientation: 'portrait',
    lang: 'fa-IR',
    dir: 'rtl',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ],
    shortcuts: [
      { name: 'باغ‌های من', url: '/dashboard/gardens' },
      { name: 'تشخیص AI', url: '/dashboard/ai-diagnosis' }
    ]
  };
}
```

### 10.2 Service Worker
- Cache-first for static assets
- Network-first for API (fallback to cache)
- Offline fallback page: `/offline` — «اتصال اینترنت قطع است. لطفاً بعداً تلاش کنید»
- Critical offline: view last garden timeline, last AI report

### 10.3 Install Prompt
- **When:** after 2nd pageview or first garden creation
- **UI [PERSIAN]:** «باقیتو را روی صفحه اصلی نصب کن» + «نصب» / «بعداً»
- **iOS:** manual instruction (Share → Add to Home Screen)
- **Android:** `beforeinstallprompt` event

---

## 11. DEPLOYMENT (Docker + PM2 + Nginx)

### 11.1 `docker-compose.yml`

```yaml
version: '3.9'
services:
  postgres:
    image: postgis/postgis:16-3.4
    environment:
      POSTGRES_DB: baghito
      POSTGRES_USER: baghito
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes: [pgdata:/var/lib/postgresql/data]

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes: [redisdata:/data]

  api:
    build: ./apps/api
    environment:
      DATABASE_URL: postgresql://baghito:${DB_PASSWORD}@postgres:5432/baghito
      REDIS_URL: redis://:${REDIS_PASSWORD}@redis:6379
      JWT_SECRET: ${JWT_SECRET}
      ZARINPAL_MERCHANT_ID: ${ZARINPAL_MERCHANT_ID}
    depends_on: [postgres, redis]

  web:
    build: ./apps/web
    environment:
      NEXT_PUBLIC_API_URL: https://api.baghito.ir
      NEXT_PUBLIC_MAP_IR_KEY: ${MAP_IR_KEY}
    depends_on: [api]

  nginx:
    image: nginx:alpine
    ports: ['80:80', '443:443']
    volumes:
      - ./docker/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./docker/certs:/etc/nginx/certs:ro
    depends_on: [web, api]

volumes:
  pgdata:
  redisdata:
```

### 11.2 `nginx.conf` (key blocks)

```nginx
upstream api { server api:3001; }
upstream web { server web:3000; }

server {
  listen 80;
  server_name baghito.ir;
  return 301 https://$host$request_uri;
}

server {
  listen 443 ssl http2;
  server_name baghito.ir;
  ssl_certificate /etc/nginx/certs/fullchain.pem;
  ssl_certificate_key /etc/nginx/certs/privkey.pem;
  client_max_body_size 20M;

  location / {
    proxy_pass http://web;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
  }

  location /api/ {
    proxy_pass http://api;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
  }

  location /socket.io/ {
    proxy_pass http://api;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
  }
}
```

### 11.3 Deployment Steps (VPS)

```bash
apt update && apt upgrade -y
apt install -y docker.io docker-compose-plugin nginx certbot python3-certbot-nginx git

git clone https://github.com/your-org/baghito.git /var/www/baghito
cd /var/www/baghito
cp .env.example .env
nano .env   # fill DB_PASSWORD, JWT_SECRET, ZARINPAL_MERCHANT_ID, MAP_IR_KEY

certbot --nginx -d baghito.ir -d www.baghito.ir
docker compose -f docker/docker-compose.yml up -d
docker compose exec api npx prisma migrate deploy
docker compose exec api npm run seed
```

---

## 12. IMPLEMENTATION ROADMAP

### Phase 1 (Weeks 1–4): Foundation
Monorepo (Turborepo) + Prisma + Auth + Landing 13 sections + Basic customer panel + PWA

### Phase 2 (Weeks 5–8): Core Flows
Garden CRUD + GPS/map wizard + Package selection + ZarinPal + Contract + Visit scheduling + Gardener panel + Supervisor approval

### Phase 3 (Weeks 9–12): Value Add
AI diagnosis + Store + Education + Super Admin + Reports + Reconciliation

### Phase 4 (Weeks 13–16): Polish & Scale
PWA offline + Push + Realtime + Perf + Security audit + Tests + Beta launch

---

## 13. QA CHECKLIST

- [ ] All UI text in Persian (RTL)
- [ ] All prices in Toman (DB in Rial)
- [ ] ZarinPal Sandbox tested (success, fail, timeout, retry)
- [ ] Idempotency prevents duplicates
- [ ] Callback is idempotent
- [ ] Verify server-to-server only
- [ ] Pending > 1h reconciled by cron
- [ ] Garden GPS both flows
- [ ] Satellite map + polygon draw
- [ ] PWA installs iOS + Android
- [ ] Offline fallback page
- [ ] AI upload handles jpg/png/webp, max 10MB
- [ ] Supervisor approve/reject with reason
- [ ] Customer live timeline
- [ ] Escrow held until approval
- [ ] Address visibility rule
- [ ] 2FA TOTP for gardeners
- [ ] Rate limiting auth + payment
- [ ] Audit log for admin
- [ ] Mobile Lighthouse > 85
- [ ] Lazy images, WebP
- [ ] Fonts preloaded, no FOUT
- [ ] RTL everywhere
- [ ] Form validation + Persian errors
- [ ] Reduced-motion respected
- [ ] SEO: title/description/OG per page
- [ ] sitemap.xml + robots.txt
- [ ] 404 + 500 styled
- [ ] Loading states
- [ ] Toasts for success/error

---

## 14. EDITORIAL & DESIGN PERMISSION (FINAL)

You have full editorial permission to:

1. **Improve Persian copy** (headlines, CTAs, microcopy) while keeping meaning and package/prices
2. **Add missing features** you deem important for a subscription garden SaaS
3. **Propose alternatives** where wording is weak
4. **Make design decisions** (animation timing, spacing, component structure)
5. **Suggest better headlines or section order**
6. **Add trust-building elements** I may have missed
7. **Refine pricing messaging**

**Never change:**
- Specific prices and package names (calculated from Dezful cost data)
- Tech stack (Next.js + NestJS + PostgreSQL confirmed)
- Color palette (confirmed)
- 13 DB tables (schema finalized)
- Payment flow (ZarinPal v4 with idempotency + reconciliation)

If something important is missing, **flag it before writing code**.

---

## END OF BRIEF

Please confirm you've read the complete brief, note any additions/questions, and wait for my "START" message before generating code.