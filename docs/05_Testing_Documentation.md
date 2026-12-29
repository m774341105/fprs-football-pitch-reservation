# توثيق وأدلة الاختبار (Testing Documentation & Evidence)
## نظام إدارة وحجز ملاعب كرة القدم (FPRS)

تغطي خطة الاختبار جميع الفئات الأربع المطلوبة في القسم 11 من وثيقة المتطلبات: **الاختبار الوظيفي، اختبار التحقق من المدخلات، اختبار الأمان والصلاحيات، واختبار التكامل**.

---

### 1. حالات الاختبار التفصيلية (Test Cases Matrix)

| الرمز | الفئة | السيناريو والمدخلات | النتيجة المتوقعة (Expected) | النتيجة الفعلية (Actual) | الحالة |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `TC-01` | وظيفي | تسجيل حساب لاعب جديد `POST /api/auth/register` ببيانات صحيحة | `201 Created` + `JWT` + كلمة المرور مشفرة بـ `Bcrypt` ولا يُرجع `passwordHash` | مطابقة للمتوقع (مختبرة آلياً في `auth.service.spec.ts`) | ✅ Pass |
| `TC-02` | تحقق | إرسال بريد غير صالح وكلمة مرور قصيرة (`123`) إلى `POST /api/auth/register` | `400 Bad Request` مع رسائل تحقق واضحة من `ValidationPipe` | مطابقة للمتوقع (`app.integration.spec.ts`) | ✅ Pass |
| `TC-03` | تحقق | تسجيل بريد إلكتروني مسجل مسبقاً | `409 Conflict` مع رسالة عدم إمكانية التكرار | مطابقة للمتوقع (`auth.service.spec.ts`) | ✅ Pass |
| `TC-04` | أمان | تسجيل الدخول بكلمة مرور خاطئة `POST /api/auth/login` | `401 Unauthorized` دون كشف هل البريد موجود أم لا | مطابقة للمتوقع (`auth.service.spec.ts`) | ✅ Pass |
| `TC-05` | أمان | محاولة دخول حساب معطّل (`isActive = false`) | `403 Forbidden` ومنع إصدار التوكن | مطابقة للمتوقع (`auth.service.spec.ts`) | ✅ Pass |
| `TC-06` | أمان | طلب `GET /api/users` بدون رمز `Authorization` | `401 Unauthorized` | مطابقة للمتوقع (`app.integration.spec.ts`) | ✅ Pass |
| `TC-07` | أمان | طلب `GET /api/users` بتوكن غير صالح/مزور | `401 Unauthorized` | مطابقة للمتوقع (`app.integration.spec.ts`) | ✅ Pass |
| `TC-08` | صلاحيات | طلب `GET /api/users` بتوكن دور `PLAYER` | `403 Forbidden` (التفويض مفروض في Backend) | مطابقة للمتوقع (`app.integration.spec.ts`) | ✅ Pass |
| `TC-09` | صلاحيات | طلب `POST /api/pitches` بتوكن دور `PLAYER` | `403 Forbidden` | مطابقة للمتوقع (`app.integration.spec.ts`) | ✅ Pass |
| `TC-10` | صلاحيات | طلب `GET /api/users` بتوكن دور `ADMIN` | `200 OK` وقائمة المستخدمين خالية من `passwordHash` | مطابقة للمتوقع (`app.integration.spec.ts`) | ✅ Pass |
| `TC-11` | وظيفي | قفل ساعتين غير متتاليتين (18:00 و20:00) في `BookingDomainRules` | `400 Bad Request` ورفض القفل | مطابقة للمتوقع (`booking.rules.spec.ts`) | ✅ Pass |
| `TC-12` | وظيفي | حساب خصم ساعتين متتاليتين (10%) وخصم اشتراك 4 أسابيع (15%) | `360 ر.س` لساعتين و`680 ر.س` للاشتراك الشهري (لسعر 200 ر.س/ساعة) | مطابقة للمتوقع (`booking.rules.spec.ts`) | ✅ Pass |
| `TC-13` | وظيفي | سياسة الاسترداد (`FR-10`): إلغاء قبل >12س، قبل 8س، قبل 2س | استرداد `100%`، `50%`، `0%` على التوالي | مطابقة للمتوقع (`booking.rules.spec.ts`) | ✅ Pass |
| `TC-14` | أمان | توقيع والتحقق من تذكرة QR بـ `HMAC-SHA256` ومحاولة تزويرها | قبول التذكرة الأصلية ورفض التذكرة المعدّلة فوراً | مطابقة للمتوقع (`booking.rules.spec.ts`) | ✅ Pass |
| `TC-15` | تكامل | فحص جاهزية الخادم `GET /api/health` | `200 OK` مع حالة `ok` | مطابقة للمتوقع (`app.integration.spec.ts`) | ✅ Pass |

---

### 2. الأخطاء المكتشفة والمصححة أثناء التطوير (Identified & Corrected Errors)
1. **توحيد أسماء الجداول والحقول بين ERD ومعاملات SQL:** تم رصد تباين في التسميات بين `ER1.svg` (`TIME_SLOTS`, `MATCH_PASSES`) ووثيقة المعاملات (`PITCH_SLOT`, `TICKET`)، وتم توحيدها بالكامل في `schema.prisma` وملف الترحيل `migration.sql`.
2. **نقص حقل تفعيل/تعطيل الحساب (`is_active`):** لم يكن جدول `USERS` الأصلي يتضمن عموداً لتعطيل الحسابات المطلوب في القسم 4.1 و4.2؛ تمت إضافته وفرض التحقق منه داخل `AuthService.login()` و`JwtStrategy.validate()`.
3. **احتمال بقاء الساعات مقفلة بعد انتهاء مهلة الـ 5 دقائق:** تمت معالجة ذلك بآليتين متكاملتين: فك فوري للأقفال المنتهية عند أي استعلام توافر (`findSlotsForDate`) + مهمة `Cron` تعمل كل دقيقة لفك الأقفال المنتهية وأرشفة الحجوزات المنتهية تلقائياً.

---

### 3. كيفية تشغيل الاختبارات الآلية وأدلة Postman
- **الاختبارات الآلية (Jest):**
  ```bash
  cd backend
  npm test
  ```
- **اختبارات Postman اليدوية والآلية:**
  1. استورد الملف [`docs/postman/FPRS_API.postman_collection.json`](postman/FPRS_API.postman_collection.json) في Postman.
  2. شغّل طلبات `Login as Player / Owner / Admin` ليتم حفظ التوكنات تلقائياً في متغيرات المجموعة.
  3. نفّذ اختبارات النجاح والفشل (`400`, `401`, `403`, `409`) والتقط لقطات الشاشة (Screenshots) لإرفاقها في العرض النهائي.
