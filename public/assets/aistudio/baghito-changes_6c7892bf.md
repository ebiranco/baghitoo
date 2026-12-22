# Baghito — Change Request (Detailed Brief for AI Studio)
## This document overrides/extends `baghito-project-brief.md`
## Apply with full editorial freedom per Section 14

---

## 🌐 LANGUAGE & EDITORIAL RULES (REITERATED)

- **All user-facing UI text MUST be in Persian [فارسی]**
- Code, variable names, comments, technical docs → English
- Mark every Persian content block with `[PERSIAN]`
- **Full editorial permission** to add/refine/suggest features, products, categories, metrics, UX flows — never remove without flagging first

**NEVER change:**
- Pricing numbers (Basic 4.5M / Standard 9.75M / Full 16.15M Toman)
- Color palette (#1B4332 / #40916C / #D4A574 / #FAF6F0 / #1A1A1A)
- Tech stack (Next.js 14 + NestJS + PostgreSQL + PostGIS)
- The 13 core DB tables (new tables can be added)
- Payment flow architecture (ZarinPal v4 + idempotency + reconciliation)

---

## 1. 🏆 SUPER ADMIN DASHBOARD — COMPLETE REBUILD

### 1.1 Founder KPI Dashboard (`/admin/dashboard`)

**Primary KPI cards** — animated count-up, trend arrow (green ↑ / red ↓), tooltip [PERSIAN]:

| # | KPI | [PERSIAN] Label | Formula |
|---|---|---|---|
| 1 | MRR | درآمد ماهانه تکرارشونده | Σ active contracts monthly_amount |
| 2 | ARR | درآمد سالانه | MRR × 12 |
| 3 | Active Contracts | قراردادهای فعال | count(status='active') |
| 4 | Total Customers | کل مشتریان | count(users role='customer') |
| 5 | Active Gardeners | باغبانان فعال | count(gardeners status='active') |
| 6 | ARPU | درآمد سرانه هر مشتری | MRR ÷ total_customers |
| 7 | CAC | هزینه جذب مشتری | total_acquisition_spend ÷ new_customers |
| 8 | LTV | ارزش چرخه عمر مشتری | ARPU × avg_lifetime_months |
| 9 | LTV:CAC | نسبت LTV به CAC | LTV ÷ CAC — green if >3, yellow if 1–3, red if <1 |
| 10 | Churn Rate | نرخ ریزش ماهانه | cancelled_this_month ÷ active_last_month |

**Additional KPIs you should consider adding:**
- Net Revenue Retention (NRR) `[PERSIAN]` نرخ حفظ درآمد
- Gross Margin `[PERSIAN]` حاشیه سود ناخالص
- Average visits per customer `[PERSIAN]` میانگین بازدید به ازای هر مشتری
- NPS (Net Promoter Score) `[PERSIAN]` شاخص خالص ترویج‌کنندگان
- Avg response time to new orders `[PERSIAN]` میانگین زمان پاسخ به سفارش
- Customer lifetime (days) `[PERSIAN]` طول عمر مشتری

**Charts** (use Recharts or Tremor — animated, responsive, tooltips in Persian):

1. **Revenue over time** — area chart, 12 months, stacked (subscription revenue + one-off revenue + product revenue)
2. **Customer growth** — line chart, cumulative customers + new customers bar overlay
3. **Package mix** — donut chart (Basic / Standard / Full % split), `[PERSIAN]` legend
4. **Acquisition channels** — horizontal bar chart (see §1.3)
5. **Churn analysis** — line chart + breakdown table by reason code
6. **Garden density map** — heatmap on Dezful map
7. **Conversion funnel** — Landing → Register → Add Garden → Subscribe → Retain (% at each step)
8. **Geographic distribution** — top 5 regions by customer count (bar chart)
9. **Visit completion rate** — gauge chart (% completed on time)
10. **Gardener utilization** — bar chart (hours/week per gardener, sorted)
11. **MRR movement** — waterfall chart (New MRR + Expansion − Churn − Downgrade = Net MRR)
12. **Cost per channel** — bar chart (CAC by source, last 30 days)

**Cohort retention table:**
- Rows = signup month (last 6 months)
- Columns = months since signup (M1, M2, M3, M4, M5, M6)
- Cell = % of cohort still active
- Color-coded: green (>70%), yellow (40–70%), red (<40%)

**Period selector:** Today | This Week | This Month | Last 30 days | This Quarter | This Year | Custom range

**Export button:** CSV download for any panel

**Suggested additions (your call):**
- Revenue forecast chart (simple linear projection for next 3 months)
- Cohort revenue LTV curve

---

### 1.2 System Health Panel (`/admin/dashboard/health`)

Real-time monitoring dashboard:
- **Active users online** (Socket.io, live counter)
- **Pending payment verifications** — count + list
- **Failed payments (last 24h)** — count + "Investigate" link
- **Cron job status** — last run, next run, last error, run duration
- **API latency** — p50, p95, p99 (last 10 min)
- **Error rate** — 5xx per minute (last hour)
- **Storage usage** — DB size, Redis size, file storage, % of provisioned
- **Queue depth** — BullMQ pending jobs
- **Auto-refresh** every 10 seconds via Socket.io

**Add if useful:**
- Uptime percentage (last 7 days, last 30 days)
- Database connection pool status

---

### 1.3 🔥 ACQUISITION CHANNEL ANALYTICS

**Implementation — Backend:**

Add to `users` table (see §7 for full schema):
- `acquisition_source VARCHAR(32)` — `direct | organic | paid_google | instagram | whatsapp | referral | sms_campaign | billboard_qr | email | offline_event | other`
- `acquisition_medium VARCHAR(64)`
- `acquisition_campaign VARCHAR(128)`
- `referrer_url TEXT`
- `utm_params JSONB`

**Frontend capture:**
- On first visit, read `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term` from URL
- Also read `document.referrer` and classify (google.com → `organic`, instagram.com → `instagram`, etc.)
- Store in cookie `_baghito_attrib` with 90-day expiry containing JSON: `{source, medium, campaign, referrer, utm_params, landing_url, first_seen}`
- On registration, copy cookie value to user record

**Dashboard panel (`/admin/analytics/acquisition`):**

- **Bar chart** — New customers per channel (last 30 days), sorted descending
- **Pie chart** — % share of each channel
- **Channel performance table:**

| Column | Description |
|---|---|
| Channel `[PERSIAN]` | نام کانال |
| New customers | Count |
| Conversion rate | Visitors ÷ registered |
| CAC | Ad spend ÷ new customers |
| LTV | Average LTV for customers from this channel |
| LTV:CAC | Color-coded ratio |
| Trend | Sparkline last 6 months |

- **Time-series** — Stacked area chart of channel mix over time
- **Campaign attribution** — Top 10 UTM campaigns by customer count
- **Referral tracking** — Top 10 referrers (customers who brought others via referral code)
- **Export CSV** button

**Suggested additions (your call):**
- Add a **referral program** — each customer gets a unique code `BAGHITO-XXXXX`; when a new customer signs up with it, both get 10% off next month. Track in a `referrals` table.
- UTM link builder tool in the admin (generate trackable links)
- "Manual attribution" dropdown for customers who came offline

---

### 1.4 🔌 AI API Configuration (`/admin/settings/ai`)

**Settings page allowing Super Admin to configure AI providers at runtime:**

**AI Provider Cards (one per provider):**

- **OpenAI** — API Key (masked + show/hide toggle), model selector (`gpt-4o`, `gpt-4-turbo`, `gpt-4o-mini`), endpoint URL, max tokens, temperature, **Test Connection** button
- **Anthropic Claude** — API Key, model selector (`claude-3-5-sonnet`, `claude-3-opus`, `claude-3-haiku`), Test Connection
- **Google Gemini** — API Key, model selector (`gemini-1.5-pro`, `gemini-1.5-flash`), Test Connection
- **Iranian providers** (if any available locally) — same pattern

**Each card shows:**
- Status badge (`متصل` / `قطع` / `خطا` `[PERSIAN]`)
- Test Connection button → calls `GET /models` or a `ping` endpoint → green ✅ with latency in ms, or red ❌ with error message
- Last successful test timestamp
- Estimated cost per 1000 calls

**Fallback chain configuration:**
- Drag to order providers (Primary → Fallback 1 → Fallback 2)
- On AI request, try primary first; if error/timeout, try fallback

**AI Usage Analytics panel:**
- Total API calls (last 30 days) — line chart
- Success rate — gauge
- Average latency — line chart
- Total estimated cost — card with trend
- Top use cases — bar chart (diagnosis / plant ID / general chat / recommendations)
- Per-user usage (top 10 users by AI calls)

**Persistence:**
- Store in `system_settings` table with key `ai_providers` (JSONB)
- Encrypt API keys at rest (AES-256-GCM)
- Cache in Redis for fast access

**Suggested additions (your call):**
- Daily usage limit per customer (e.g., 10 diagnoses/day for free tier, unlimited for paid)
- A "cost alert" — email admin if monthly AI cost exceeds X

---

### 1.5 📊 Third-Party Analytics Integration (`/admin/settings/analytics`)

**Integration cards:**

| Tool | Inputs | Test method |
|---|---|---|
| **Google Analytics 4** | Measurement ID (G-XXXXXXX) | Send test event via Measurement Protocol |
| **Google Tag Manager** | Container ID (GTM-XXXX) | Validate format + fetch |
| **Yektanet** `[PERSIAN] یکتانت` | API Key + Site ID | Call ping endpoint |
| **Microsoft Clarity** | Project ID | Validate format |
| **Hotjar** | Site ID | Validate format |
| **Sentry** | DSN URL + Environment | Send test event |
| **Metabase** | Base URL + API Key | Call `/api/health` |
| **PostHog** | API Key + Host URL | Call `/api/feature_flag` |

**Each card:**
- Status badge (`متصل` / `قطع` / `خطا`)
- Connect / Disconnect button
- Test Connection button
- Last test timestamp
- `[PERSIAN]` توضیح کوتاه (what this tool tracks)

**Global settings:**
- Toggle `[PERSIAN]` فعال‌سازی ردیابی UTM
- Cookie duration (days)
- `[PERSIAN]` حالت حریم خصوصی — strip PII from all analytics events
- `[PERSIAN]` Consen banner — show cookie consent to visitors

**Suggested additions:**
- Server-side event forwarding (send events to GA4 from backend to bypass ad blockers)
- Integration health dashboard (last 24h success rate per integration)

---

### 1.6 🗺️ LIVE MAP VIEW (`/admin/map`)

**Full-screen interactive map of Dezful:**

**Layers (toggleable checkboxes):**
- Gardens with **active contracts** — green pin
- Gardens with **today's visits in progress** — blue pulsing pin
- Gardens with **one-off service orders** — orange pin
- Gardens with **no active contract** — gray pin
- **Gardener live locations** — small green dots (Socket.io)
- **Supervisor live locations** — blue dots (Socket.io)
- **Coverage zones** — semi-transparent polygons
- **Supervisor territory** — colored overlay per supervisor

**Click on a pin → side panel slides in from right with:**
- Garden name, customer name, phone (click-to-call)
- Area (m²), region
- Active contract: package, visits/month, next billing
- Assigned gardener: photo, name, rating
- Supervisor: photo, name
- Last visit date + thumbnail of after-photo
- **Lifetime revenue** from this garden
- Actions `[PERSIAN]`: «مشاهده پرونده» | «تماس» | «گزارش‌ها»

**Filters sidebar:**
- Package type (multi-select)
- Region (multi-select)
- Contract status
- Supervisor
- Date range

**Density heatmap toggle** — shows garden concentration

**Suggested additions:**
- Route optimization view — "plan a supervisor's day" (auto-optimize visit sequence)
- Estimated revenue per map area

---

### 1.7 📍 Coverage Areas Management (`/admin/coverage-areas`)

**CRUD for covered regions:**

**Table columns:**
- Region name `[PERSIAN]`
- Polygon (mini map preview)
- Active/Inactive toggle
- Assigned supervisor
- Garden count
- Customer count
- Actions

**Add new region flow:**
1. Click «افزودن منطقه» `[PERSIAN]`
2. Draw polygon on Dezful map (use Leaflet draw or Mapbox Draw)
3. Enter name [PERSIAN]
4. Assign supervisor (dropdown)
5. Set active/inactive
6. Save

**Edit:** adjust polygon, reassign supervisor, rename

**Delete:** soft delete — existing gardens and contracts unaffected, but new signups in that area are blocked with message `[PERSIAN] «منطقه شما هنوز پوشش داده نمی‌شود»`

**Public display:** these regions power the landing page "Coverage Map" section (§9 of master brief)

---

### 1.8 👥 Supervisor Management (`/admin/supervisors`)

**Table columns:**
- Photo (thumbnail)
- Name [PERSIAN]
- Phone
- Zone
- Gardener count
- Active visits today
- Avg rating
- Status (active/suspended)
- Actions

**Add supervisor form:**
- Photo upload (required)
- Full name [PERSIAN]
- Phone
- National ID
- Vehicle type `[PERSIAN]` (free text: «پیکان وانت مدل ۱۳۸۵»)
- Zone assignment
- Salary (auto-filled 45,000,000 Toman, editable)
- Contract document upload
- Save

**Assign gardeners to supervisor:**
- Drag-and-drop from unassigned pool to supervisor card
- OR click "Assign" → modal with gardener list

**Reassign gardener:** drag from one supervisor to another

**Remove gardener:** returns to unassigned pool

**Performance view per supervisor:**
- Visits approved (total + this month)
- Average response time to new visits
- Team satisfaction score (avg customer rating)
- Team absence count

**Suspend/Activate supervisor**

---

### 1.9 🌿 Gardener Management (`/admin/gardeners`)

**Full table with filters:**
- Supervisor (dropdown)
- Specialty (multi-select)
- Status (active/suspended)
- Absence count (range)
- Rating (range)

**Columns:**
- Photo
- Name
- Phone
- Supervisor
- Specialties (badges)
- Rating
- Visits completed
- Absence count (clickable → expand reasons)
- Status
- Actions

**Add gardener form** (full profile):
- Photo (required)
- Full name [PERSIAN]
- Phone
- National ID
- Employment type `[PERSIAN]` (dropdown: بازنشسته | در حال کار)
- Employment start date
- Specialties (multi-select dropdown — see §3.1)
- Contract document upload
- "I have read and agree to all terms" checkbox [PERSIAN]
- Save

**View profile:** complete history of every visit, customer ratings, absence log

**Absence log per gardener:**
- Table: date, reason [PERSIAN], note, status
- Total absences this month
- Total absences this year

**Suspend/Activate gardener**

**Reassign supervisor**

---

### 1.10 🛒 Product Management (`/admin/products`)

**Category-grouped table:**

**Categories:**
- `[PERSIAN]` کود (fertilizers)
- `[PERSIAN]` سم (pesticides)
- `[PERSIAN]` نهال (saplings)
- `[PERSIAN]` گل و گیاه (flowers & plants)
- `[PERSIAN]` خاک و بستر (soil & substrate)
- `[PERSIAN]` گلدان (pots)
- `[PERSIAN]` ابزار (tools)
- `[PERSIAN]` بذر (seeds)
- `[PERSIAN]` آبیاری (irrigation supplies)

**Add product form:**
- Name [PERSIAN]
- Category (dropdown)
- SKU
- Unit (kg, liter, piece, bag, etc.)
- Price (Toman)
- Stock
- **Image upload — REQUIRED** — must upload real product photo
- Description [PERSIAN]
- Supplier
- External link (for "direct-buy" option)
- Active/inactive toggle
- Save

**Bulk import** via CSV (optional, nice-to-have)

**Inline edit** — click any row to edit in place

**Product display rules:**
- Every product MUST show a real photo
- Category filtering on store page
- Search by name
- Sort by price / popularity / new

**Suggested additions (your call):**
- Stock alerts — auto-email admin when stock < 10
- Product bundles (e.g., "Starter Garden Kit")
- Discount codes

---

### 1.11 🛠️ Service Categories & Pricing (`/admin/services`)

**Full service catalog:**

**9 Categories (all [PERSIAN]):**

1. **نگهداری دوره‌ای** (routine maintenance)
   - چمن‌زنی
   - علف‌کشی
   - جمع‌آوری برگ
   - هرس پرچین
   - بررسی آبیاری

2. **هرس و پاکسازی** (pruning & cleanup)
   - هرس سبک درخت (قطر < 15cm)
   - هرس نیمه‌سنگین (15–30cm)
   - هرس سنگین (30–50cm)
   - هرس فوق‌سنگین (> 50cm, requires equipment)
   - هرس پرچین و درختچه
   - حذف درخت خشکیده
   - پاکسازی کامل باغ

3. **کاشت و طراحی** (planting & design)
   - کاشت چمن
   - کاشت گل فصلی
   - کاشت نشاء
   - کاشت نهال مرکبات
   - کاشت درخت ظینتی
   - کاشت درختچه
   - طراحی و کاشت فضای سبز دکوراتیو
   - محوطه‌سازی کامل
   - طراحی باغچه صخره‌ای

4. **آبیاری قطره‌ای** (drip irrigation)
   - نصب سیستم آبیاری قطره‌ای کامل
   - نصب نوار تیپ
   - نصب قطره‌چکان
   - نصب فیلتر و شیر
   - تعمیر لوله‌های آبیاری
   - تعمیر قطره‌چکان
   - تنظیم زمان‌بندی آبیاری
   - بازرسی کامل سیستم آبیاری

5. **سمپاشی و کنترل آفات** (pest control)
   - سمپاشی عمومی
   - سمپاشی اختصاصی قارچ
   - سمپاشی حشرات
   - کنترل موریانه
   - کنترل موش
   - مبارزه با علف‌های هرز

6. **کوددهی و تغذیه** (fertilization)
   - کوددهی عمومی
   - کوددهی تخصصی بر اساس گیاه
   - کوددهی با کود حیوانی
   - کوددهی با کود شیمیایی
   - کوددهی با کود آلی
   - کوددهی برگی (فولیار)
   - تجویز رژیم غذایی گیاهی (توسط کارشناس)

7. **فضای سبز دکوراتیو** (decorative landscaping)
   - طراحی و اجرای باغچه صخره‌ای
   - نصب آبنما
   - نصب پرگولا
   - اجرای چمن مصنوعی
   - اجرای باغچه عمودی
   - اجرای فلاورباکس
   - نورپردازی باغ

8. **نصب و تعمیر تجهیزات** (equipment install/repair)
   - نصب و تعمیر پمپ آب
   - نصب و تعمیر چمن‌زن
   - نصب و تعمیر سمپاش
   - نصب و تعمیر تایمر آبیاری
   - نصب و تعمیر سنسور رطوبت
   - نصب سیستم روشنایی
   - تعمیر نیمکت و سازه باغ

9. **خدمات خاص** (special services)
   - جابه‌جایی درخت
   - نصب و تعمیر درختان با کابل
   - حذف کنده درخت
   - درمان درختان بیمار
   - پیوند درختان
   - خدمات مشاوره تخصصی

**Each service has:**
- Name [PERSIAN]
- Category
- Description [PERSIAN]
- Base price (Toman)
- Unit (`per_tree`, `per_m2`, `per_hour`, `per_project`, `per_visit`)
- Duration estimate (minutes)
- Required skills (tag list)
- Active/Inactive toggle
- **Inline price edit** — Super Admin can change any price inline
- Bulk actions (activate all in category, deactivate all)

**Pricing change rule:** New orders use new price. Existing orders and contracts keep snapshot price.

**Suggested additions (your call):**
- Seasonal pricing (e.g., higher price for pruning in peak spring)
- Regional price variations (Dezful vs. Andimeshk)
- Package recommendations — "customers who ordered X also needed Y"

---

## 2. 👤 CUSTOMER PROFILE — MAJOR CHANGES

### 2.1 Single Services Menu (`/dashboard/services`)

**NEW page** — Customer can order ANY service independently:

**Layout:**
- Category tabs at top (9 categories from §1.11)
- Filter sidebar: price range, duration, skill required
- Service cards: image, name, description, base price, «سفارش» button
- Search box

**Order flow:**
1. Select service
2. Select garden (dropdown or mini-map picker)
3. Fill dynamic form (quantity / area / specifics per service)
4. **Instant price** displayed with breakdown
5. Choose preferred gardener (optional — from directory in §2.4)
6. Confirm → payment → order created → visit scheduled

**One-off OR added to next visit:**
- If customer has active contract → option «اضافه به بازدید بعدی» (add to next visit)
- Otherwise → «درخواست بازدید جداگانه» (separate visit)

### 2.2 Remove "Escrow Release" Button

**CRITICAL CHANGE:**

- Customer pays **BEFORE** service dispatch (upfront payment)
- **NO** escrow release button exists
- Payment happens at order creation time

**Customer after visit:**
- ✅ Marks satisfaction: «راضی هستم» `[PERSIAN]`
- ❌ Marks dissatisfaction: «راضی نیستم» `[PERSIAN]` (opens reason textarea)
- ⭐ Rates gardener (1–5 stars)
- 💬 Writes review text

**If dissatisfied:**
- Marks visit as `customer_disputed`
- Auto-notifies supervisor + admin
- Admin sees dispute in `/admin/disputes`
- Customer may get refund or redo visit (admin decides)

### 2.3 Before/After Photo Review UI (`/dashboard/visits/[id]`)

**Below the before/after photo grid:**

```
[PERSIAN] «آیا از این بازدید راضی بودید؟»
  [Button] «بله، راضی هستم»  → customer_satisfaction = true
  [Button] «نه، راضی نبودم»  → opens textarea → customer_dispute_reason

[PERSIAN] «به باغبان امتیاز بدهید»
  ⭐⭐⭐⭐⭐ (clickable star rating component)

[PERSIAN] «نظر شما در مورد باغبان»
  [Textarea: «نظر خود را بنویسید...»]

[Button] «ثبت نظر»
```

**Fields stored:**
- `visits.customer_satisfaction` BOOLEAN
- `visits.customer_dispute_reason` TEXT
- `visits.customer_rating` INT (1–5)
- `visits.customer_review` TEXT
- `visits.customer_reviewed_at` TIMESTAMP

**Suggested additions (your call):**
- Photo upload with review (customer can add their own photo)
- "Like" button on reviews from other customers
- Verified badge on reviews (only from paid customers)

### 2.4 Gardener Directory & Reviews (`/dashboard/gardeners`)

**NEW public page** — browse all gardeners before dispatch:

**Layout:** card grid (2 cols mobile, 3 cols tablet, 4 cols desktop)

**Card per gardener:**
- **Photo** (required)
- Full name [PERSIAN]
- Specialty tags (badges)
- Years of experience
- ⭐ Average rating + total reviews count
- Total visits completed
- Assigned supervisor
- **«مشاهده نظرات»** `[PERSIAN]` button → modal with all reviews

**Reviews modal:**
- Sortable (newest / highest / lowest)
- Paginated (10 per page)
- Each review: customer name, date, rating, text, garden name

**Preferred gardener selection:**
- In service booking flow → dropdown «ترجیح می‌دهم باغبان...» `[PERSIAN]`
- Shows: gardener name + rating + specialty
- If selected gardener is available → assign
- If unavailable → nearest available with note `[PERSIAN] «باغبان انتخابی شما در دسترس نبود. نزدیک‌ترین باغبان متخصص اعزام شد»`

**Also show on landing page** — "تیم متخصص ما" section:
- Photo gallery of all supervisors + top-rated gardeners
- Each with name, specialty, rating, total reviews

### 2.5 Gardener Profile (Public View)

- Photo
- Name, specialty tags
- Years of experience
- Average rating (from reviews)
- Total visits completed
- **All reviews** (paginated, with customer name + date + rating + text)
- Certifications / training badges

---

## 3. 👷 GARDENER PROFILE — MAJOR UPGRADE

### 3.1 Comprehensive Profile (`/gardener/profile`)

**Sections (all `[PERSIAN]`):**

**Identity & Contact:**
- Profile picture (upload + crop)
- Full name
- National ID `[PERSIAN]` کد ملی
- Phone
- Home address (map picker)
- Emergency contact name + phone

**Employment Info:**
- Employment type `[PERSIAN]` (dropdown: بازنشسته | در حال کار)
- Employment start date (readonly)
- Salary (readonly, from admin)
- Supervisor (readonly, assigned by admin)

**Specialties — from dropdown (multi-select):**
- `[PERSIAN]` هرس درختان تنومند
- `[PERSIAN]` هرس درختچه و پرچین
- `[PERSIAN]` کاشت چمن
- `[PERSIAN]` کاشت گل فصلی و نشاء
- `[PERSIAN]` سمپاشی تخصصی
- `[PERSIAN]` کوددهی برنامه‌ای
- `[PERSIAN]` نصب آبیاری قطره‌ای
- `[PERSIAN]` تعمیر آبیاری قطره‌ای
- `[PERSIAN]` طراحی فضای سبز
- `[PERSIAN]` کاشت درختان مرکبات
- `[PERSIAN]` جابه‌جایی درختان
- `[PERSIAN]` کار با تجهیزات برقی
- `[PERSIAN]` باغچه صخره‌ای
- `[PERSIAN]` آبنما
- `[PERSIAN]` چمن مصنوعی

**Work History:**
- Previous visits list (paginated)
- Each: date, garden name, service type, customer rating, before/after photos
- Total visits completed (count)
- Average rating
- Total absences this month

**Contract:**
- Full text of contract (scrollable section)
- `[PERSIAN]` «من تمام بندهای این قرارداد را مطالعه کردم و با آن موافقم» checkbox (required)
- Signature confirmation
- Date of acceptance

**Save button**

### 3.2 Absence Declaration (`/gardener/profile/absence`)

**Gardener declares "I'm not available tomorrow":**

**Form:**
- **Date picker** — min tomorrow, max 14 days ahead
- **Reason dropdown** `[PERSIAN]`:
  - مریضی
  - مسافرت
  - مشکل خانوادگی
  - مرخصی
  - دلیل دیگر
- **Optional note** textarea
- **Submit** → creates `absence` record → notifies supervisor + admin

**Effect:**
- Visit assignment prevents this gardener for that date
- Supervisor sees absence in team view
- Admin sees count in gardener management
- If a visit was already assigned → triggers reassignment alert to supervisor

**Absence history:**
- List of past declarations
- Status (reported/approved/rejected)
- Total count per month/year

**Suggested additions (your call):**
- "Emergency absence" option (same-day) with supervisor SMS notification
- Auto-approval if < 2 absences/month, manual review otherwise
- Absence budget tracking (max 4 absences/month before warning)

### 3.3 Logout Button Placement

**Every panel** (customer, gardener, supervisor, admin):
- Position: bottom of sidebar (desktop) OR top-right header menu (mobile)
- Icon + `[PERSIAN]` «خروج»
- Confirm dialog `[PERSIAN]`: «آیا مطمئن هستید که می‌خواهید خارج شوید؟»
- Clear session + redirect to `/`

### 3.4 Full Responsive Design

**All panels must work perfectly on:**
- Desktop (≥1024px) — full sidebar + content
- Tablet (768–1023px) — collapsible sidebar
- Mobile portrait (<768px) — bottom navigation bar + full-width content
- Mobile landscape — horizontal-scroll-safe

**Testing requirement:** screenshot on iPhone 12 (390×844), iPad Mini (768×1024), desktop (1440×900)

---

## 4. 👨‍💼 SUPERVISOR PROFILE — UPGRADE

### 4.1 Profile with same fields as Gardener, PLUS:

- **Team view:** card grid of assigned gardeners (photo, name, specialty, today's visit status)
- **Team map:** live positions of all team gardeners
- **Approval queue stats:** pending count, avg approval time
- **Team performance:** avg rating, completion rate, absences this month
- **Reassignment quick action:** drag a visit from one gardener to another
- **Logout button** (same placement rule)
- **Absence declaration** (same mechanism as gardener)

**Suggested additions (your call):**
- **Route planner** — auto-generate today's visit sequence based on location
- **Team chat** — quick message to a specific gardener (via in-app + SMS)
- **Daily report auto-summary** — sent to supervisor at 6 PM

---

## 5. 🎨 MOCK DATA — CRITICAL FOR DEMO

### 5.1 Staff Composition (5 + 40)

**5 supervisors:**
- Realistic Persian names (e.g., حاج‌آقا کریمی، ماشاءالله فتحی، رضا مرادی، اکبر حسینی، مسعود صادقی)
- Realistic photos (use `https://randomuser.me/api/portraits/men/{ID}.jpg` — IDs 30, 40, 50, 60, 70)
- Realistic phones (09xxxxxxxxx)
- Zones: بن‌جعفر، شمس‌آباد، صفی‌آباد، شهرک منتظری، مرکز شهر
- Years of experience (20–30)
- Vehicle types `[PERSIAN]`: پیکان وانت ۱۳۸۵، وانت نیسان، وانت مزدا

**40 gardeners (8 per supervisor):**
- Realistic names
- Photos (randomuser.me IDs 1–40)
- Specialties (mix of 3–5 per gardener)
- Ratings (3.5–5.0)
- Review counts (5–50)

**Seed script** (`prisma/seed.ts`) should generate all of this.

### 5.2 Product Images — REAL PHOTOS REQUIRED

**Rule: every product MUST have a real image.**

Categories and example products (all `[PERSIAN]`):

**کودها:**
- کود NPK ۵ کیلویی
- کود اوره ۲۵ کیلویی
- کود پتاسیم ۵ کیلویی
- کود آهن مایع ۱ لیتری
- کود حیوانی ۵۰ کیلویی
- کود مرغی ۲۵ کیلویی
- کود کلسیم نیترات

**سم‌ها:**
- علف‌کش گلایفوزیت ۱ لیتر
- قارچ‌کش مانکوزب ۱ کیلویی
- حشره‌کش کنفیدور ۱ لیتر
- سم موریانه ۱ لیتری
- علف‌کش اگزادیازون ۰.۵ لیتر
- حشره‌کش مالاتیون

**نهال و درخت:**
- نهال لیمو شیرین (گلدان ۵ کیلویی)
- نهال پرتقال
- نهال نارنگی
- نهال انار
- نهال زیتون
- نهال سرو شیراز
- نهال چنار
- نهال کاج
- نهال گردو
- نهال بادام

**گل و گیاه:**
- نشاء گوجه‌فرنگی (بسته ۱۰۰ عددی)
- نشاء فلفل دلمه‌ای
- نشاء بادمجان
- نشاء خیار
- گل رز هلندی (گلدان)
- گل شمعدانی (گلدان)
- گل یاس رازقی
- گل محمدی
- گل مریم
- گل نرگس

**خاک و بستر:**
- خاک برگ (کیسه ۵۰ کیلویی)
- خاک باغچه (کیسه بزرگ)
- پرلیت ۵ لیتری
- کوکوپیت ۵ کیلویی
- پیت ماس ۵۰ لیتری
- خاک رس

**گلدان:**
- گلدان پلاستیکی سایز ۲۰
- گلدان پلاستیکی سایز ۳۰
- گلدان سفالی ۲۵
- گلدان فایبرگلاس
- گلدان بتنی

**ابزار:**
- بیلچه دستی
- قیچی هرس
- اره هرس
- شیلنگ آبیاری ۵۰ متری
- سمپاش دستی ۵ لیتری
- سمپاش پشتی ۲۰ لیتری
- نوار تیپ آبیاری (رول ۱۰۰ متر)
- قطره‌چکان (بسته ۱۰۰ عددی)
- سرپیک آبیاری
- چمن‌زن دستی
- چمن‌زن بنزینی
- تراشه چوب (مالچ ۵۰ لیتری)
- توری سایه ۵۰٪
- دستکش باغبانی
- چکمه باغبانی

**بذر:**
- بذر چمن (کیسه ۵ کیلویی)
- بذر گل نسترن
- بذر گوجه‌فرنگی
- بذر خیار

**آبیاری:**
- تایمر آبیاری دیجیتال
- سنسور رطوبت خاک
- فیلتر آبیاری
- شیر برقی آبیاری
- لوله پلی اتیلن ۱۶ میلی‌متری

**Image sources:**
- Use `https://source.unsplash.com/400x400/?{keyword}` where keyword is descriptive (e.g., "fertilizer-bag", "potted-plant", "garden-tool")
- Fallback: `https://placehold.co/800x800/1B4332/FFFFFF?text={ProductNameInPersian}`
- **Better:** use `https://images.pexels.com/photos/...` — pick verified stock photos

**For the seed script, pre-select known image URLs for each product.**

### 5.3 Sample Gardens on Map

- **20 gardens** scattered across Dezful regions
- Realistic GPS (approximate Dezful coordinates: 32.4°N, 48.4°E)
- Mix of areas (200–900 m²)
- Mix of contract statuses (active, paused, past_due)

**Regions:** بن‌جعفر، شمس‌آباد، صفی‌آباد، شهرک منتظری، حومه

### 5.4 Sample Visits

- **50+ completed visits** with before/after photos (use placeholder garden photos)
- **20 upcoming visits**
- **5 in-progress visits today**
- **3 disputed visits** (to demo the dispute flow)
- Each with realistic timestamps and checklists

### 5.5 Sample Reviews

- **20+ reviews** distributed across gardeners
- Mix of ratings (3–5 stars)
- Realistic Persian text
- Some with customer photos

---

## 6. 📱 CUSTOMER DASHBOARD — SERVICE BOOKING (EMPHASIS)

**Customer must be able to:**

1. Browse **ALL services** at `/dashboard/services`
2. Filter by category (9 categories from §1.11)
3. See **instant price** based on entered parameters
4. Book a single service with a specific gardener (from directory) or auto-assign
5. **Pay upfront** (no escrow)
6. Track: upcoming visit, completed visit, photos
7. **Review**: rate + write review + satisfaction

**Flow:**
```
/dashboard/services
  → Filter by category
  → Click service card
  → Choose garden (dropdown or mini-map)
  → Enter specifics (tree count, area, etc.)
  → Instant price
  → Choose gardener (optional) or auto-assign
  → Confirm order
  → Payment (ZarinPal redirect)
  → Success → order created, visit scheduled
  → Notify nearest supervisor
  → Supervisor assigns gardener
  → Gardener receives task
  → Visit completed → photos uploaded
  → Customer sees photos → marks satisfaction + rates
```

---

## 7. 🗂️ NEW DATABASE ADDITIONS

### 7.1 `system_settings` table

```prisma
model SystemSetting {
  id          BigInt   @id @default(autoincrement())
  key         String   @unique
  value       Json
  description String?
  updatedAt   DateTime @updatedAt
  updatedBy   BigInt?
}
```

### 7.2 `acquisition_events` table

```prisma
model AcquisitionEvent {
  id         BigInt   @id @default(autoincrement())
  userId     BigInt?
  visitorId  String
  source     String
  medium     String?
  campaign   String?
  referrer   String?
  utmParams  Json?
  landingUrl String
  createdAt  DateTime @default(now())
}
```

### 7.3 `absences` table

```prisma
model Absence {
  id          BigInt   @id @default(autoincrement())
  gardenerId  BigInt
  date        DateTime
  reason      String
  note        String?
  status      String   @default("reported")
  reviewedBy  BigInt?
  reviewedAt  DateTime?
  createdAt   DateTime @default(now())
}
```

### 7.4 `coverage_areas` table

```prisma
model CoverageArea {
  id           BigInt   @id @default(autoincrement())
  name         String
  polygon      Unsupported("GEOGRAPHY(POLYGON)")?
  isActive     Boolean  @default(true)
  supervisorId BigInt?
  createdAt    DateTime @default(now())
}
```

### 7.5 `referrals` table (suggested addition)

```prisma
model Referral {
  id            BigInt   @id @default(autoincrement())
  referrerId    BigInt
  referredId    BigInt
  code          String
  rewardApplied Boolean  @default(false)
  createdAt     DateTime @default(now())
}
```

### 7.6 Fields added to `visits`

```prisma
customerSatisfaction   Boolean?
customerDisputeReason  String?
customerRating         Int?
customerReview         String?
customerReviewedAt     DateTime?
```

### 7.7 Fields added to `users`

```prisma
acquisitionSource      String?
acquisitionMedium      String?
acquisitionCampaign    String?
referrerUrl            String?
utmParams              Json?
referralCode           String?  @unique  // for referral program
referredBy             BigInt?
```

### 7.8 Fields added to `products`

```prisma
imageUrl    String  // REQUIRED — real product photo
```

---

## 8. 🎨 UI/UX IMPROVEMENTS

### 8.1 Sidebar (all panels)
- Collapsible on desktop (icon-only mode)
- Hamburger toggle on mobile
- Active menu item: primary-800 background + accent-500 left border
- Logout button pinned at bottom
- User avatar + name at top

### 8.2 Charts Theme
- Use **Recharts** or **Tremor**
- Colors: #1B4332 (primary), #40916C (secondary), #D4A574 (accent)
- Grid lines: light gray
- Tooltips: `[PERSIAN]`
- Animations: 500ms ease-out
- Dark mode ready

### 8.3 Tables
- Sortable columns
- Search input above
- Pagination (25/page)
- Row hover effect
- Mobile: horizontal scroll with sticky first column
- Bulk actions where useful (e.g., "activate all")

### 8.4 Empty States
- Illustration + `[PERSIAN]` message + CTA
- Example: «هنوز باغی ثبت نکرده‌اید» + «افزودن اولین باغ»

### 8.5 Loading States
- Skeleton loaders for cards, tables, charts
- Spinner for buttons during async

---

## 9. 📋 IMPLEMENTATION PHASES

### Phase A (immediate)
- Super Admin dashboard rebuild (all 10+ KPIs, 10+ charts)
- Acquisition tracking (DB + dashboard)
- AI API settings page
- Analytics settings page
- Gardener directory with reviews
- Single-service booking flow
- Remove escrow release
- Satisfaction + rating + review UI
- Absence declaration
- Coverage areas CRUD
- Live map with gardens + gardener pins

### Phase B (after "CONTINUE")
- Mock data seed (5 supervisors + 40 gardeners + 20 gardens + 50 products with images)
- Supervisor/gardener management with assignment
- Service categories complete catalog
- Product management with images

### Phase C (after second "CONTINUE")
- Responsive audit
- Logout button placement
- Chart animations
- Empty states
- Loading states

---

## 10. ✅ QA CHECKLIST ADDITIONS

- [ ] Super Admin dashboard shows all 10+ KPIs
- [ ] All charts render with real data
- [ ] Acquisition tracking works (UTM capture + attribution)
- [ ] AI settings: save + test connection works
- [ ] Analytics settings: save + test connection works
- [ ] Map shows all gardens + gardener live pins
- [ ] Coverage areas CRUD works
- [ ] Gardener directory shows 5 supervisors + 40 gardeners with photos + ratings
- [ ] Customer can book single service
- [ ] No "escrow release" button anywhere
- [ ] Satisfaction + rating + review work on every visit
- [ ] Absence declaration works + shows in admin dashboard
- [ ] Gardener profile: all fields editable
- [ ] Logout button in every panel
- [ ] All panels responsive on tablet + mobile portrait + mobile landscape
- [ ] Store products all have real images
- [ ] Service categories cover all 9 categories
- [ ] Super Admin can change any service price
- [ ] Super Admin can activate/deactivate any service
- [ ] Super Admin can add/remove coverage areas
- [ ] Super Admin can add/remove supervisors
- [ ] Super Admin can assign/reassign gardeners to supervisors

---

## 11. ✍️ FULL EDITORIAL PERMISSION (FINAL)

You have **complete editorial freedom** to:

1. **Add products** — suggest additional products beyond the list above, with realistic images and prices
2. **Add/refine service categories** — if you see a missing category or better naming, add it
3. **Enhance profiles** — add any fields, tabs, sections that improve usability
4. **Improve dashboard** — add any KPI, chart, or metric a SaaS founder needs that isn't listed
5. **Suggest features** — if you see a gap (referral program, loyalty points, push settings, dark mode, etc.), add it
6. **Improve Persian copy** — better headlines, labels, CTAs, error messages
7. **Refine UX flows** — propose better structures if you see them
8. **Choose chart types** — bar vs. pie vs. area if you have a better opinion
9. **Design decisions** — spacing, animation timing, component patterns

**Rule**: You may ADD, SUGGEST, or REFINE anywhere. Never REMOVE listed items without good reason. When in doubt, propose the addition and let me approve.

**If you detect anything important missing**, flag it before writing code and propose your addition.

---

## 🎯 FINAL INSTRUCTION

Implement all of the above with maximum quality:

- **Beautiful, modern UI** — glassmorphism, subtle gradients, soft shadows, refined typography
- **Rich data visualization** — animated charts with tooltips, hover states, drill-down
- **Realistic mock data** — platform should look like it's been running for 6 months, not empty
- **Excellent UX** — no dead ends, clear next actions, helpful empty states
- **Full responsiveness** — test every screen on mobile, tablet, desktop

After processing, begin **Phase A** immediately. Do not wait for further input within Phase A. Wait for my "CONTINUE" before Phase B.

Use your full potential. Make Baghito a world-class SaaS for the Iranian garden maintenance market.

---

**END OF CHANGE REQUEST**