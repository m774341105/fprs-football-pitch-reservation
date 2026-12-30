# دليل العرض الفردي والأسئلة المتوقعة لقائد الفريق (مهند الترجمي)
**الفرع الشخصي:** `student/mohannad-altarjumi`

---

## 1. ملخص ما تعرضه عملياً أمام الدكتورة (3–4 دقائق)

1. **شرح المعمارية الطبقية (Backend 4 Layers):**
   - افتح `backend/src/modules/users/` وأرِ الدكتورة الفصل التام بين:
     - `presentation/users.controller.ts` (المسارات والحراس فقط — بدون منطق أعمال).
     - `application/users.service.ts` و`dto/` (منطق التطبيق والتحقق من المدخلات).
     - `domain/user.entity.ts` (`SafeUser` و`SAFE_USER_SELECT` لضمان عدم تسريب `passwordHash`).
     - `infrastructure/users.repository.ts` (التعامل مع Prisma وPostgreSQL).
2. **شرح المصادقة والصلاحيات (Authentication vs. Authorization):**
   - افتح `backend/src/modules/auth/application/auth.service.ts` و`infrastructure/jwt.strategy.ts`:
     - أوضح أن كلمة المرور تُشفّر بـ `Bcrypt (cost 12)`.
     - أوضح أن `JwtStrategy.validate()` لا يكتفي بفك التوكن بل يتحقق من قاعدة البيانات في كل طلب للتأكد من أن الحساب لم يُعطّل (`isActive === true`) ويأخذ الدور الفعلي من DB.
   - افتح `backend/src/common/guards/roles.guard.ts`: أوضح كيف يُرجع `403 Forbidden` إذا حاول `PLAYER` الدخول لمسار `ADMIN` أو `OWNER` (عكس `401 Unauthorized` عند غياب أو بطلان التوكن).
3. **شرح قاعدة البيانات وMigrations:**
   - افتح `backend/prisma/schema.prisma` و`migrations/20261230000000_init/migration.sql` واشرح قيد التفرد `uq_pitch_slot_time` وحقل `is_active` وحقل `is_archived`.
4. **شرح GitHub والـ CI/CD:**
   - اعرض هيكل الفروع (`production` ← `dev` ← `student/*`) وملفي `.github/workflows/ci.yml` و`deploy.yml` وقالب Pull Request.

---

## 2. أهم الأسئلة المتوقعة في المناقشة الفردية وإجاباتها النموذجية

1. **ما الفرق بين Authentication وAuthorization وكيف طبقتموهما؟**
   - *الإجابة:* **Authentication** تتحقق من *هوية* المستخدم (تسجيل الدخول عبر البريد وكلمة المرور المشفرة بـ Bcrypt ثم إصدار والتحقق من `JWT` في `JwtAuthGuard` — وعند الفشل يرجع `401`). أما **Authorization** فتتحقق من *صلاحية* المستخدم لتنفيذ العملية (`RolesGuard` + التحقق من ملكية المورد مثل `pitch.ownerUserId === actor.id` — وعند الفشل يرجع `403`).
2. **لماذا لا نكتفي بحماية المسارات في React (`ProtectedRoute`)؟**
   - *الإجابة:* لأن كود Frontend يعمل على متصفح المستخدم ويمكن تجاوزه بسهولة عبر Postman أو curl؛ لذا حماية React لتحسين تجربة المستخدم فقط، بينما الحماية الأمنية الحقيقية مفروضة بالكامل في Backend.
3. **كيف تمنعون تسريب كلمات المرور أو تفاصيل قاعدة البيانات؟**
   - *الإجابة:* أولاً نستخدم `SAFE_USER_SELECT` في Prisma فلا نُرجع `passwordHash` في أي استجابة API؛ ثانياً نستخدم `GlobalHttpExceptionFilter` الذي يحوّل أخطاء Prisma (`P2002`, `P2025`, `P2003`) إلى رسائل HTTP واضحة وآمنة دون كشف أي Stack Trace أو أسماء جداول داخلية.
4. **ماذا يحدث لو عطّل مدير النظام حساب مستخدم بينما لديه توكن JWT صالح؟**
   - *الإجابة:* في `JwtStrategy.validate()` نتحقق من `user.isActive` في قاعدة البيانات مع كل طلب محمي، فيُرفض طلبه فوراً برمز `403 Forbidden` حتى قبل انتهاء مدة الـ 24 ساعة للتوكن.
5. **كيف يمنع النظام الحجز المزدوج (Double Booking)؟**
   - *الإجابة:* بثلاث طبقات دفاع متكاملة: (1) قيد فريد في PostgreSQL `UNIQUE(pitch_id, slot_date, start_time)`، (2) قفل صفوف تنافسي `SELECT ... FOR UPDATE` داخل معاملة `REPEATABLE READ` (أو `SERIALIZABLE` للاشتراك الشهري)، (3) قفل مؤقت لمدة 5 دقائق يُفك تلقائياً عند انتهاء المهلة أو إلغاء الدفع.
6. **ما فائدة ملفات GitHub Actions (`ci.yml` و`deploy.yml`)؟**
   - *الإجابة:* في كل Pull Request إلى `dev` أو `production` يقوم `ci.yml` تلقائياً بتوليد Prisma Client وفحص أنواع TypeScript وتشغيل اختبارات Jest الـ 28 وبناء كلٍ من Backend وFrontend، فيمنع دمج أي كود معطوب. وعند الدمج في `production` يتحقق `deploy.yml` ويطلق النشر التلقائي.
7. **لماذا فصلتم بين `production` و`dev` و`student/*`؟**
   - *الإجابة:* لعزل عمل كل طالب في فرعه الخاص ومنع تعارضات العمل اليومي، ثم دمج الميزات واختبار تكاملها ومراجعة الكود في `dev` عبر Pull Requests، ولا يصل إلى `production` إلا الإصدار المختبر والمعتمد للنشر.
