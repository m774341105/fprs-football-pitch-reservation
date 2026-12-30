# لوحة قيادة المشروع وتوزيع المهام (Team Leader Control Pack)
**قائد الفريق:** مهند الترجمي (`student/mohannad-altarjumi`)

---

## 1. خطة إعداد مستودع GitHub وحماية الفروع (مهمة القائد الأولى)

1. **إنشاء المستودع على GitHub:**
   - ادخل لحسابك على GitHub وأنشئ مستودعاً جديداً (فارغاً بدون README) باسم: `fprs-football-pitch-reservation`.
2. **إضافة المتعاونين (Collaborators):**
   - من `Settings → Collaborators → Add people`: أضف حسابات GitHub الشخصية لكلٍ من:
     - **حسين حبيب**
     - **عمار المهلل**
     - **أمجد القنوي**
     - *(وأضف حساب دكتورة المقرر إذا طُلب ذلك)*.
3. **ربط المستودع المحلي ورفع كافة الفروع دفعة واحدة:**
   ```powershell
   cd "c:\Users\hp\Desktop\المشروع"
   git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/fprs-football-pitch-reservation.git
   git push -u origin production dev student/mohannad-altarjumi student/hussein-habib student/ammar-almuhallal student/amjad-alqanawi
   ```
4. **ضبط حماية الفروع (`Settings → Branches → Add branch protection rule`):**
   - أنشئ قاعدة لفرع `production` وأخرى لفرع `dev`:
     - فعّل `Require a pull request before merging` (بموافقة مراجع واحد على الأقل `1 approval`).
     - فعّل `Require status checks to pass before merging` واختر وظيفتي CI: `Backend (NestJS + Prisma + Jest)` و`Frontend (React + TypeScript + Vite)`.
     - فعّل `Do not allow bypassing the above settings` لمنع الإيداعات المباشرة (`Direct commits`).
5. **تحديث أسماء المستخدمين في `.github/CODEOWNERS`:**
   - استبدل الأسماء الافتراضية في [`.github/CODEOWNERS`](../../.github/CODEOWNERS) بمعرّفات GitHub الحقيقية للأعضاء الأربعة.

---

## 2. لوحة توزيع المهام والـ Pull Requests على الأعضاء (رسائل جاهزة للفريق)

> **قاعدة إلزامية (القسم 12.6):** يجب أن يقدم **كل طالب من حسابه الشخصي على GitHub** إيداعات ذات معنى وطلب سحب (**Pull Request**) واحد على الأقل إلى `dev` مع مراجعة كود (**Code Review**) من زميل آخر.

### مهام مهند الترجمي (قائد الفريق — `student/mohannad-altarjumi`)
- **النطاق التقني:** معمارية Backend الطبقية، `Prisma Schema + Migrations`، المصادقة `AuthModule`، إدارة المستخدمين `UsersModule`، حراس الصلاحيات `JwtAuthGuard / RolesGuard`، وملفات `GitHub Actions CI/CD`.
- **الـ PR المطلوب على GitHub:** رفع التحديث الأخير (`CODEOWNERS` + `PULL_REQUEST_TEMPLATE.md` + `users.service.spec.ts` + حزمة القيادة) عبر PR من `student/mohannad-altarjumi` إلى `dev` يراجعه **حسين حبيب**.
- **النشر السحابي:** ربط المستودع بمنصة **Render** (باستخدام `render.yaml`) لرفع Backend + PostgreSQL، ومنصة **Vercel** لرفع مجلد `frontend/`، ثم وضع الروابط الحية في `README.md`.

### مهام حسين حبيب (`student/hussein-habib`)
- **النطاق التقني:** محرك الحجوزات والمعاملات الذرية `BookingsModule` (`TX-01`..`TX-06`)، وحدة الفرق `TeamsModule`، وقواعد الأعمال `booking.rules.ts` واختبارات `Jest`.
- **ما ينفذه على GitHub من حسابه الشخصي:**
  1. `git checkout student/hussein-habib && git pull origin dev`
  2. إضافة اختبار إضافي أو توثيق نتائج اختبارات `TX-01`..`TX-06` في `backend/test/`، تشغيل `npm test` للتأكد من النجاح.
  3. رفع التعديل بـ `feat(bookings): ...` وفتح Pull Request إلى `dev` يراجعه **مهند الترجمي**.

### مهام عمار المهلل (`student/ammar-almuhallal`)
- **النطاق التقني:** وحدات `PitchesModule`, `MaintenanceModule`, `ReviewsModule`, `DashboardModule`، وثيقة `SRS`، المخططات التصميمية، واختبارات `Postman`.
- **ما ينفذه على GitHub من حسابه الشخصي:**
  1. `git checkout student/ammar-almuhallal && git pull origin dev`
  2. تشغيل مجموعة [FPRS_API.postman_collection.json](../postman/FPRS_API.postman_collection.json) على الخادم الحي وأخذ لقطات شاشة (نجاح `200/201`، خطأ تحقق `400`، مصادقة `401`، صلاحيات `403`) وإضافتها في `docs/postman/screenshots/`.
  3. رفع التعديل بـ `docs(testing): add Postman verification screenshots` وفتح Pull Request إلى `dev` يراجعه **أمجد القنوي**.

### مهام أمجد القنوي (`student/amjad-alqanawi`)
- **النطاق التقني:** الواجهة الأمامية `React + TypeScript` في `frontend/` والنموذج الأولي التفاعلي `docs/prototype/index.html`.
- **ما ينفذه على GitHub من حسابه الشخصي:**
  1. `git checkout student/amjad-alqanawi && git pull origin dev`
  2. تجربة جميع الشاشات على المتصفح (اللاعب، المالك، المدير) باللغتين العربية `RTL` والإنجليزية `EN`، والتقاط لقطات شاشة للعرض النهائي، أو إضافة تحسين واجهة صغير.
  3. رفع التعديل بـ `feat(frontend): polish UI feedback and capture screenshots` وفتح Pull Request إلى `dev` يراجعه **عمار المهلل**.

---

## 3. قائمة التحقق النهائية لاكتمال المشروع (القسم 21 من وثيقة المتطلبات)

### المشروع والتوثيق (Project & Documentation)
- [x] تحديد نطاق المشروع (In-Scope & Out-of-Scope)
- [x] إكمال مقترح المشروع ([`docs/01_Project_Proposal.md`](../01_Project_Proposal.md))
- [x] إكمال وثيقة SRS بالأقسام الـ 10 ([`docs/02_SRS_Complete.md`](../02_SRS_Complete.md) + [`AMAR11.pdf`](../../AMAR11.pdf))
- [x] مخطط حالات الاستخدام ([`USE CAASE.svg`](../../USE%20CAASE.svg) + [`FPRS_Use_Cases_Specification.docx`](../../FPRS_Use_Cases_Specification.docx))
- [x] مخطط علاقات الكيانات ([`ER1.svg`](../../ER1.svg))
- [x] مخطط المعمارية ([`docs/diagrams/system-architecture.svg`](../diagrams/system-architecture.svg))
- [x] مخططات النشاط ([`activity-booking-payment.svg`](../diagrams/activity-booking-payment.svg) و[`activity-offline-checkin.svg`](../diagrams/activity-offline-checkin.svg))
- [x] مخططات التسلسل ([`sequence-login-auth.svg`](../diagrams/sequence-login-auth.svg) و[`sequence-multi-slot-booking.svg`](../diagrams/sequence-multi-slot-booking.svg))
- [x] النموذج الأولي للواجهة ([`docs/prototype/index.html`](../prototype/index.html))

### التنفيذ التقني (Technical Implementation)
- [x] تنفيذ الواجهة الأمامية بـ React + TypeScript (`vite build` ناجح)
- [x] تنفيذ الواجهة الخلفية بـ NestJS + TypeScript (`nest build` ناجح)
- [x] تهيئة قاعدة بيانات PostgreSQL + Prisma + ملفات Migration وSeed
- [x] تنفيذ عمليات CRUD الرئيسية + المعاملات الذرية `TX-01`..`TX-06`
- [x] تنفيذ المصادقة (`JWT` + `Bcrypt 12`) والتفويض (`RBAC` في Backend)
- [x] تنفيذ التحقق من المدخلات (`ValidationPipe`) ومعالجة الأخطاء الموحدة (`GlobalHttpExceptionFilter`)
- [x] ربط Frontend مع Backend عبر RESTful APIs بدون أي بيانات وهمية ثابتة

### GitHub والعمل الجماعي والاختبار والنشر
- [x] تهيئة Git بالفروع: `production`, `dev`, و4 فروع `student/*`
- [x] إعداد ملفات GitHub Actions (`ci.yml` و`deploy.yml`) و`CODEOWNERS` و`PULL_REQUEST_TEMPLATE.md`
- [x] إكمال اختبارات Jest (الوحدة، التحقق، المصادقة، الصلاحيات، التكامل — **28 اختباراً ناجحاً**)
- [x] إعداد مجموعة Postman وتوثيق الاختبار وملف `README.md` (15 عنصراً)
- [ ] **خطوة أخيرة من حساب القائد:** إنشاء المستودع على GitHub ورفع الفروع + دمج PR من كل عضو + النشر الحي على Render/Vercel وإضافة رابط النشر في `README.md`.
