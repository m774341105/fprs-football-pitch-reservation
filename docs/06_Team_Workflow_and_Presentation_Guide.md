# دليل العمل الجماعي في GitHub والعرض النهائي (Team Workflow & Presentation Guide)

---

### 1. استراتيجية التفريع المطبقة (Branching Strategy — Section 12.2)
```text
production  (النسخة المستقرة المعتمدة للنشر — يمنع الإيداع المباشر عليها)
  └── dev   (فرع دمج أعمال الفريق عبر Pull Requests ومراجعة الكود)
       ├── student/mohannad-altarjumi  (مهند الترجمي — قائد الفريق)
       ├── student/hussein-habib       (حسين حبيب)
       ├── student/ammar-almuhallal    (عمار المهلل)
       └── student/amjad-alqanawi      (أمجد القنوي)
```

### 2. خطوات رفع المستودع وتطبيق Pull Requests على GitHub (للفريق)
1. ينشئ قائد الفريق (**مهند الترجمي**) مستودعاً واحداً على GitHub باسم `fprs-football-pitch-reservation` ويضيف الأعضاء الثلاثة كـ `Collaborators` (وكذلك دكتورة المقرر عند الطلب).
2. ربط المستودع المحلي ورفع كافة الفروع:
   ```bash
   git remote add origin https://github.com/<ORG_OR_USERNAME>/fprs-football-pitch-reservation.git
   git push -u origin production dev student/mohannad-altarjumi student/hussein-habib student/ammar-almuhallal student/amjad-alqanawi
   ```
3. تفعيل قواعد الحماية (**Branch Protection Rules**) على فرعي `production` و`dev` في إعدادات GitHub:
   - اشتراط Pull Request قبل الدمج + موافقة مراجع واحد على الأقل (`Require 1 approval`).
   - اشتراط نجاح فحص `GitHub Actions CI` قبل الدمج.
4. ينفّذ كل طالب من حسابه الشخصي على GitHub طلب سحب (Pull Request) من فرعه الفردي `student/<name>` إلى `dev`، ويراجع زميل آخر الكود ويعتمد الدمج، ثم يُنشأ PR نهائي من `dev` إلى `production`.

---

### 3. توزيع فقرات العرض النهائي والمناقشة الفردية (Section 16 & 16.1)

| الطالب | الفقرات التي يشرحها في العرض | ما يعرضه عملياً (Live Individual Demo) |
| :--- | :--- | :--- |
| **مهند الترجمي** *(قائد الفريق)* | مقدمة المشروع، المعمارية الطبقية (4 Layers)، المصادقة `JWT` والصلاحيات `RBAC`، وخطوط `GitHub Actions CI/CD` | يشرح `AuthController` و`RolesGuard` و`schema.prisma` و`UsersController` (تعطيل حساب ومنعه من الدخول `403`)، ويستعرض ملفات `.github/workflows/` |
| **حسين حبيب** | محرك المعاملات الذرية (`ACID` و`TX-01`..`TX-06`)، منع تضارب الحجوزات، تشفير تذاكر QR بـ `HMAC-SHA256`، والاختبارات الآلية | يعرض `BookingsService` و`BookingDomainRules`، ينفذ قفل ساعتين متتاليتين لـ 5 دقائق والدفع وإصدار الـ QR والإلغاء والاسترداد التلقائي، ويشغّل `npm test` |
| **عمار المهلل** | تحليل المتطلبات `SRS`، مخطط `ERD` والمخططات التصميمية، وحدات الملاعب والصيانة والتقييمات ولوحة التحكم | يشرح فلترة الملاعب (`PitchesService`)، رفض الصيانة عند وجود حجز (`MaintenanceService`)، إحصائيات `DashboardService` الحقيقية، ويستعرض اختبارات Postman |
| **أمجد القنوي** | النموذج الأولي للواجهة (`UI Prototype`)، هيكل React المعياري، دعم RTL/EN، وتجربة المستخدم للأدوار الثلاثة | يستعرض `docs/prototype/index.html` ثم تطبيق React الحي (اللاعب: جدول الساعات والعداد التنازلي + المالك: الحجز الأوفلاين ومسح QR + المدير: اعتماد الملاعب والمستخدمين) |
