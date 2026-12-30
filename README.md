# نظام إدارة وحجز ملاعب كرة القدم — Football Pitch Reservation System (FPRS)

> **المقرر:** هندسة البرمجيات (Software Engineering) — المشروع النهائي الجماعي (الإصدار 2.0)  
> **التقرير الهندسي النهائي الشامل للمناقشة (PDF):** [`FPRS_Final_Project_Report.pdf`](FPRS_Final_Project_Report.pdf)  
> **فهرس التسليمات المرتّب حسب القسم 15:** [`docs/00_Deliverables_Index.md`](docs/00_Deliverables_Index.md)  
> **التطبيق المنشور حياً (GitHub Pages):** https://m774341105.github.io/fprs-football-pitch-reservation/

---

## 1. اسم المشروع (Project Name)
**FPRS — Football Pitch Reservation System (نظام إدارة وحجز ملاعب كرة القدم)**

## 2. وصف المشروع (Project Description)
منصة ويب متكاملة تفصل بين الواجهة الأمامية (`React + TypeScript`) والخادم الخلفي الطبقي (`NestJS + TypeScript`) وقاعدة البيانات العلائقية (`PostgreSQL + Prisma`). تتيح المنصة للاعبين وقادة الفرق استعراض الملاعب المعتمدة وحجز ساعات فردية أو متعددة متتالية أو اشتراكات أسبوعية ثابتة، وتمكّن ملاك الملاعب من إدارة الحجوزات الأونلاين والأوفلاين ومسح تذاكر الـ QR المشفرة عند البوابة، وتمكّن مديري النظام من إدارة المستخدمين واعتماد تراخيص الملاعب.

## 3. المشكلة التي يعالجها المشروع (Problem Being Solved)
تُدار أغلب ملاعب كرة القدم للهواة عبر دفاتر ورقية ومكالمات هاتفية غير متزامنة، مما يؤدي إلى تضارب الحجوزات (`Double Booking`) بين زبائن الهاتف والإنترنت، واستغراق أكثر من 45 دقيقة للحجز، وضياع إيرادات الساعات الشاغرة. يعالج نظام **FPRS** هذه المشكلة عبر جدول مواعيد لحظي موحد مدعوم بقفل ذري تنافسي في PostgreSQL (`SELECT ... FOR UPDATE`) وقيد تفرد قطعي `UNIQUE(pitch_id, slot_date, start_time)`.

## 4. الميزات الرئيسية (Main Features)
- **المصادقة والصلاحيات الآمنة:** تسجيل الدخول بـ `JWT (24h)`، تشفير كلمات المرور بـ `Bcrypt (cost 12)`، ومنع الحسابات المعطّلة، مع فرض صلاحيات الأدوار (`PLAYER`, `OWNER`, `ADMIN`) في الخادم الخلفي.
- **البحث والفلترة اللحظية (`FR-02` / `FR-03`):** تصفية الملاعب حسب المدينة، نوع العشب، الحجم، والسعر، مع شبكة ساعات حية تفك الأقفال المنتهية تلقائياً.
- **قفل الساعات المتعددة لمدة 5 دقائق (`FR-04` / `TX-01`):** حجز 1–4 ساعات متتالية ذرياً مع عداد تنازلي (300 ثانية) وخصم تلقائي لساعتين فأكثر.
- **الاشتراك الأسبوعي الدوري (`FR-05` / `TX-03`):** تثبيت موعد أسبوعي لـ 4 أسابيع دفعة واحدة بعزل `SERIALIZABLE` مع خصم شهري وإصدار 4 تذاكر QR.
- **الدفع وتذاكر المباراة الرقمية (`FR-06` / `TX-02`):** توثيق الدفع وإصدار تذكرة QR موقّعة بـ `HMAC-SHA256` لمنع التزوير.
- **عمليات مالك الملعب (`FR-07`, `FR-08`, `FR-11`):** تسجيل الحجوزات الهاتفية أوفلاين (`TX-04`)، مسح تذاكر QR عند البوابة (`TX-06`)، وجدولة الصيانة مع رفض التعارض.
- **الإلغاء والاسترداد التلقائي والأرشفة الناعمة (`FR-09`, `FR-10`):** استرداد `100%` (>12 ساعة)، `50%` (>4 ساعات)، `0%` (<4 ساعات)، وأرشفة تلقائية بدون حذف السجلات التاريخية.
- **لوحات تحكم وتقارير حقيقية:** مؤشرات أداء وإيرادات وأنشطة مستخرجة مباشرة من PostgreSQL لكل دور.
- **واجهة عربية RTL كاملة** مع إمكانية التبديل السلس إلى الإنجليزية (`EN / عربي`).

## 5. التقنيات المستخدمة (Technologies Used)
| الطبقة | التقنية |
| :--- | :--- |
| Frontend | React 18, TypeScript, Vite, React Router, Axios, QRCode React |
| Backend | NestJS 10, TypeScript, Passport JWT, Bcryptjs, Class-Validator, Swagger |
| Database & ORM | PostgreSQL 16 + Prisma ORM + SQL Migrations |
| Testing | Jest, Supertest, Postman Collection |
| VCS & CI/CD | Git, GitHub (`production`, `dev`, `student/*`), GitHub Actions |
| Deployment | Docker Compose (Local DB), Render (Backend + PostgreSQL), Vercel (Frontend) |

## 6. أعضاء الفريق (Team Members)
| الاسم | الدور | الفرع الفردي |
| :--- | :--- | :--- |
| **مهند الترجمي** *(قائد الفريق)* | Backend Architecture, Auth/RBAC, Users, CI/CD & Deployment | `student/mohannad-altarjumi` |
| **حسين حبيب** | Bookings Engine, ACID Transactions (`TX-01`–`TX-06`), QR HMAC, Tests | `student/hussein-habib` |
| **عمار المهلل** | Pitches, Maintenance, Reviews, Dashboard, SRS & Diagrams, Postman | `student/ammar-almuhallal` |
| **أمجد القنوي** | Frontend React + TypeScript, RTL/EN UI, Interactive UI Prototype | `student/amjad-alqanawi` |

## 7. معمارية المشروع والمخططات (Project Architecture & Diagrams)
يتبع الخادم الخلفي معمارية طبقية من 4 طبقات (`Presentation`, `Application`, `Domain`, `Infrastructure`) وتتبع الواجهة الأمامية هيكلاً معيارياً حسب الميزات (`Feature-Based`).
- **مخطط المعمارية:** [`docs/diagrams/system-architecture.svg`](docs/diagrams/system-architecture.svg)
- **مخطط الكيانات (ERD):** [`ER1.svg`](ER1.svg)
- **مخطط حالات الاستخدام:** [`USE CAASE.svg`](USE%20CAASE.svg)
- **مخططات النشاط:** [`docs/diagrams/activity-booking-payment.svg`](docs/diagrams/activity-booking-payment.svg) و[`docs/diagrams/activity-offline-checkin.svg`](docs/diagrams/activity-offline-checkin.svg)
- **مخططات التسلسل:** [`docs/diagrams/sequence-login-auth.svg`](docs/diagrams/sequence-login-auth.svg) و[`docs/diagrams/sequence-multi-slot-booking.svg`](docs/diagrams/sequence-multi-slot-booking.svg)
- **النموذج الأولي التفاعلي للواجهة (Web & Mobile UI/UX):** [`docs/prototype/index.html`](docs/prototype/index.html) (ويب) • [`docs/prototype/mobile.html`](docs/prototype/mobile.html) (تطبيق الجوال التفاعلي)
- **الوثائق الهندسية:** [`docs/01_Project_Proposal.md`](docs/01_Project_Proposal.md) • [`docs/02_SRS_Complete.md`](docs/02_SRS_Complete.md) • [`docs/03_Technical_Documentation.md`](docs/03_Technical_Documentation.md) • [`docs/05_Testing_Documentation.md`](docs/05_Testing_Documentation.md) • [`docs/06_Team_Workflow_and_Presentation_Guide.md`](docs/06_Team_Workflow_and_Presentation_Guide.md)

## 8. تعليمات التثبيت (Installation Instructions)
المتطلبات المسبقة: `Node.js >= 20` و`PostgreSQL 16` (أو Docker Desktop).
```bash
# 1. استنساخ المستودع
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd fprs-football-pitch-reservation

# 2. تثبيت حزم Backend
cd backend
npm install

# 3. تثبيت حزم Frontend
cd ../frontend
npm install
```

## 9. إعداد متغيرات البيئة (Environment Configuration Instructions)
انسخ ملفات المثال `.env.example` ولا تقم برفع ملفات `.env` إلى GitHub أبداً:
```bash
# Backend
cp backend/.env.example backend/.env
# عدّل DATABASE_URL و JWT_SECRET و QR_HMAC_SECRET داخل backend/.env

# Frontend
cp frontend/.env.example frontend/.env
# تأكد من VITE_API_BASE_URL=http://localhost:4000/api
```
*(اختياري لتشغيل PostgreSQL محلياً بضغطة واحدة عبر Docker):*
```bash
docker compose up -d postgres
```

## 10. كيفية تشغيل الواجهة الأمامية (How to Run the Frontend)
```bash
cd frontend
npm run dev
# ستعمل الواجهة على: http://localhost:5173
```

## 11. كيفية تشغيل الواجهة الخلفية (How to Run the Backend)
```bash
cd backend
npx prisma generate
npm run start:dev
# سيعمل الخادم على: http://localhost:4000/api
# توثيق Swagger على: http://localhost:4000/api/docs
```

## 12. كيفية تشغيل ترحيلات قاعدة البيانات والبيانات الأولية (Database Migrations & Seed)
```bash
cd backend
npx prisma migrate deploy   # أو npx prisma migrate dev في التطوير
npm run prisma:seed         # لإضافة حسابات وملاعب وساعات تجريبية حقيقية في PostgreSQL
```
**الحسابات الأولية بعد تشغيل `seed` (كلمة المرور للجميع: `Password@123`):**
- مدير النظام (`ADMIN`): `admin@fprs.sa`
- مالك ملعب (`OWNER`): `owner@fprs.sa`
- لاعب (`PLAYER`): `player@fprs.sa`

## 13. كيفية اختبار التطبيق (How to Test the Application)
```bash
# تشغيل اختبارات الوحدة والتكامل والأمان (Jest + Supertest)
cd backend
npm test

# فحص الأنواع والبناء لـ Backend و Frontend
npm run typecheck && npm run build
cd ../frontend
npm run typecheck && npm run build
```

## 14. مرجع توثيق الواجهات البرمجية (API Documentation Reference)
- **Swagger OpenAPI (تفاعلي):** `http://localhost:4000/api/docs`
- **دليل النقاط البرمجية:** [`docs/04_API_Documentation.md`](docs/04_API_Documentation.md)
- **مجموعة Postman الجاهزة للاستيراد:** [`docs/postman/FPRS_API.postman_collection.json`](docs/postman/FPRS_API.postman_collection.json)

## 15. النشر وخطوط CI/CD وربط الواجهة بالخادم (Deployment & Live URLs)
- **GitHub Actions CI/CD:**
  - [`.github/workflows/ci.yml`](.github/workflows/ci.yml): يفحص كل PR وPush إلى `dev` و`production` (`Prisma Generate` + `Typecheck` + اختبارات `Jest` + بناء `NestJS` و`React`).
  - [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): يتحقق من إصدار `production` ويطلق خطافات النشر التلقائي (`Render` و`Vercel`).
  - [`.github/workflows/pages.yml`](.github/workflows/pages.yml): ينشر تلقائياً تطبيق React والنماذج الأولية التفاعلية على **GitHub Pages**.
- **الروابط المنشورة على GitHub Pages (بعد دمج `production` وتفعيل Pages):**
  - **تطبيق الويب (React App):** `https://m774341105.github.io/fprs-football-pitch-reservation/`
  - **النموذج الأولي للويب:** `https://m774341105.github.io/fprs-football-pitch-reservation/prototype/`
  - **النموذج الأولي للجوال (iPhone 15 Pro UI/UX):** `https://m774341105.github.io/fprs-football-pitch-reservation/prototype/mobile.html`
- **نشر الخادم الخلفي + قاعدة البيانات PostgreSQL بنقرة واحدة (Render Blueprint):**
  - استخدم [`render.yaml`](render.yaml) عبر الرابط: https://render.com/deploy?repo=https://github.com/m774341105/fprs-football-pitch-reservation
  - ثم ضع رابط الخادم المنشور (`https://<your-service>.onrender.com/api`) في متغير مستودع GitHub: `Settings → Secrets and variables → Actions → Variables → VITE_API_BASE_URL` ليتم ربط الواجهة المنشورة بالخادم الخلفي تلقائياً.
- **التشغيل المحلي الكامل (Full-Stack بضغطة واحدة):**
  - عبر Docker: `docker compose up --build` (يشغّل PostgreSQL + NestJS + React مع Nginx Reverse Proxy على `http://localhost:8080`).
  - أو مباشرة في PowerShell: `powershell -ExecutionPolicy Bypass -File scripts/start-fullstack.ps1`.
