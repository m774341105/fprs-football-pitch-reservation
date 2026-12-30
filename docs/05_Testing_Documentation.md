# توثيق وأدلة الاختبار (Testing Documentation & Evidence)
## نظام إدارة وحجز ملاعب كرة القدم (FPRS)

> **مسؤول التوثيق والاختبار:** عمار المهلل (بالتكامل مع اختبارات Jest الآلية ومجموعة Postman).

تغطي خطة الاختبار جميع الفئات الأربع المطلوبة في القسم 11 من وثيقة المتطلبات: **الاختبار الوظيفي، اختبار التحقق من المدخلات، اختبار الأمان والصلاحيات، واختبار التكامل**.

---

### 1. حالات الاختبار الآلية التفصيلية (Automated Jest Test Cases Matrix)

| الرمز | الفئة | السيناريو والمدخلات | النتيجة المتوقعة (Expected) | النتيجة الفعلية (Actual) | الحالة |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `TC-01` | وظيفي | تسجيل حساب لاعب جديد `POST /api/auth/register` ببيانات صحيحة | `201 Created` + `JWT` + كلمة المرور مشفرة بـ `Bcrypt` ولا يُرجع `passwordHash` | مطابقة (`auth.service.spec.ts`) | ✅ Pass |
| `TC-02` | تحقق | إرسال بريد غير صالح وكلمة مرور قصيرة (`123`) إلى `POST /api/auth/register` | `400 Bad Request` مع رسائل تحقق واضحة من `ValidationPipe` | مطابقة (`app.integration.spec.ts`) | ✅ Pass |
| `TC-03` | تحقق | تسجيل بريد إلكتروني أو رقم جوال مسجل مسبقاً | `409 Conflict` ومنع التكرار | مطابقة (`auth.service.spec.ts` / `users.service.spec.ts`) | ✅ Pass |
| `TC-04` | أمان | تسجيل الدخول بكلمة مرور خاطئة `POST /api/auth/login` | `401 Unauthorized` | مطابقة (`auth.service.spec.ts`) | ✅ Pass |
| `TC-05` | أمان | محاولة دخول حساب معطّل (`isActive = false`) | `403 Forbidden` ومنع إصدار التوكن | مطابقة (`auth.service.spec.ts`) | ✅ Pass |
| `TC-06` | أمان | طلب `GET /api/users` بدون رمز `Authorization` أو بتوكن مزور | `401 Unauthorized` | مطابقة (`app.integration.spec.ts`) | ✅ Pass |
| `TC-07` | صلاحيات | طلب `GET /api/users` أو `POST /api/pitches` بتوكن دور `PLAYER` | `403 Forbidden` (التفويض مفروض في Backend) | مطابقة (`app.integration.spec.ts`) | ✅ Pass |
| `TC-08` | صلاحيات | طلب `GET /api/users` بتوكن دور `ADMIN` | `200 OK` وخلو الاستجابة من `passwordHash` | مطابقة (`app.integration.spec.ts`) | ✅ Pass |
| `TC-09` | وظيفي | قفل ساعات غير متتالية أو أكثر من 4 ساعات أو عبر تاريخين | `400 Bad Request` ورفض القفل | مطابقة (`booking.rules.spec.ts`) | ✅ Pass |
| `TC-10` | وظيفي | حساب خصم ساعتين متتاليتين (10%) وخصم اشتراك 4 أسابيع (15%) | `360 ر.س` لساعتين و`680 ر.س` للاشتراك الشهري | مطابقة (`booking.rules.spec.ts`) | ✅ Pass |
| `TC-11` | وظيفي | سياسة الاسترداد (`FR-10`): إلغاء قبل >12س، قبل 8س، قبل 2س | استرداد `100%`، `50%`، `0%` على التوالي | مطابقة (`booking.rules.spec.ts`) | ✅ Pass |
| `TC-12` | أمان | توقيع والتحقق من تذكرة QR بـ `HMAC-SHA256` ورفض المزورة/المشوّهة | قبول التذكرة الصحيحة ورفض التالفة أو ذات السر الخاطئ | مطابقة (`booking.rules.spec.ts`) | ✅ Pass |
| `TC-13` | وظيفي | التحقق من ساعات عمل الملعب (`openTime < closeTime`) وتوليد حصص عدة أيام | توليد 6 حصص بدقة ورفض الصيغ غير الساعية مثل `16:30` | مطابقة (`pitches.rules.spec.ts`) | ✅ Pass |
| `TC-14` | أمان | منع المدير من تعطيل أو حذف حسابه الشخصي | `400 Bad Request` | مطابقة (`users.service.spec.ts`) | ✅ Pass |
| `TC-15` | تكامل | فحص جاهزية الخادم `GET /api/health` | `200 OK` مع حالة `ok` | مطابقة (`app.integration.spec.ts`) | ✅ Pass |

---

### 2. مصفوفة التحقق من واجهات API عبر Postman (`FPRS_API.postman_collection.json`)

| الطلب في Postman | النقطة البرمجية | نوع الاختبار | الرمز المتوقع | ما يتم التحقق منه |
| :--- | :--- | :--- | :---: | :--- |
| `Login as Player / Owner / Admin` | `POST /api/auth/login` | نجاح مصادقة | `200 OK` | إصدار `accessToken` + غياب `passwordHash` |
| `Register Validation Failure` | `POST /api/auth/register` | فشل تحقق مدخلات | `400 Bad Request` | رفض البريد وكلمة المرور القصيرة |
| `Login Invalid Credentials` | `POST /api/auth/login` | فشل مصادقة | `401 Unauthorized` | رفض كلمة المرور الخاطئة |
| `Protected Endpoint Without Token` | `GET /api/users` | فشل مصادقة | `401 Unauthorized` | حماية المسار بـ `JwtAuthGuard` |
| `Admin Endpoint with Player Token` | `GET /api/users` | فشل صلاحيات (RBAC) | `403 Forbidden` | فرض الصلاحية في Backend بـ `RolesGuard` |
| `Search & Filter Approved Pitches` | `GET /api/pitches?city=الرياض` | وظيفي (FR-02) | `200 OK` | إرجاع الملاعب المعتمدة فقط مع التصفية |
| `Inspect Real-Time Slot Grid` | `GET /api/pitches/1/slots?date=...` | وظيفي (FR-03) | `200 OK` | تطابق حالة الساعات وفك الأقفال المنتهية |
| `TX-01 Lock Multi-Slot` | `POST /api/bookings/lock` | معاملة ذرية (FR-04) | `201 Created` | قفل 5 دقائق + عداد 300 ثانية + خصم ساعتين+ |
| `TX-02 Confirm Payment & QR` | `POST /api/bookings/:id/pay` | معاملة ذرية (FR-06) | `200 OK` | تثبيت `BOOKED` وتوليد `qrTokenEncrypted` |
| `TX-04 Owner Offline Booking` | `POST /api/bookings/offline` | معاملة ذرية (FR-08) | `201 Created` | حجب الساعة فوراً بحالة `OFFLINE_BOOKED` |
| `Schedule Maintenance Blackout` | `POST /api/maintenance` | وظيفي (FR-11) | `201` أو `409` | إغلاق الساعات أو رفض التعارض مع حجز مؤكد |
| `Dashboard Summary` | `GET /api/dashboard/summary` | تقارير حقيقية | `200 OK` | مؤشرات حقيقية مستخرجة من PostgreSQL |

---

### 3. الأخطاء المكتشفة والمصححة أثناء التطوير (Identified & Corrected Errors)
1. **توحيد أسماء الجداول والحقول بين ERD ومعاملات SQL:** تم توحيد أسماء الجداول (`time_slots`, `match_passes`, `recurring_subs`) في `schema.prisma` وملف الترحيل `migration.sql`.
2. **نقص حقل تفعيل/تعطيل الحساب (`is_active`):** تمت إضافته في `users` وفرض التحقق منه في `AuthService.login()` و`JwtStrategy.validate()`.
3. **خطأ تعبير `secrets` في GitHub Actions (`deploy.yml`):** تم رصد فشل تحليل `if: ${{ secrets.* != '' }}` في خطوة النشر وإصلاحه بتمرير الأسرار عبر `env:` داخل الخطوة، مما جعل كافة فحوصات CI/CD تنجح بالكامل.
4. **احتمال بقاء الساعات مقفلة بعد انتهاء مهلة الـ 5 دقائق:** عولج بآليتين: فك فوري عند استعلام التوافر + مهمة `Cron` كل دقيقة لفك الأقفال المنتهية والأرشفة التلقائية (`FR-09`).

---

### 4. كيفية تشغيل الاختبارات الآلية ومجموعة Postman
```bash
cd backend
npm test
```
ولاختبار الواجهات عبر Postman، استورد الملف [`docs/postman/FPRS_API.postman_collection.json`](postman/FPRS_API.postman_collection.json) وشغّل المجلدات الأربعة بالترتيب.
