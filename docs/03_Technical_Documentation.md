# التوثيق التقني (Technical Documentation)
## نظام إدارة وحجز ملاعب كرة القدم (FPRS)

---

### 1. معمارية المشروع (Project Architecture)
يتبع المشروع نمط **Client-Server منفصل تماماً** بين الواجهة الأمامية والخلفية:
- **Backend (`NestJS + TypeScript`)** يطبق المعمارية المعيارية الطبقية (**Modular Layered Architecture**) عبر 4 طبقات واضحة:
  1. **Presentation Layer (`presentation/`):** المتحكمات (`Controllers`)، المسارات، الحراس (`JwtAuthGuard`, `RolesGuard`)، وتوثيق Swagger. خالية تماماً من منطق الأعمال.
  2. **Application Layer (`application/`):** خدمات التطبيق (`Services`)، حالات الاستخدام، وكائنات نقل البيانات والتحقق (`DTOs` باستخدام `class-validator`).
  3. **Domain Layer (`domain/`):** قواعد الأعمال الصافية (`BookingDomainRules`, `PitchDomainRules`)، كيانات العرض الآمن (`SafeUser`)، وحسابات الخصومات والاسترداد وتوقيع `HMAC-SHA256`.
  4. **Infrastructure Layer (`infrastructure/`):** الوصول لقاعدة البيانات عبر `PrismaService` والمستودعات (`Repositories`) واستراتيجية `JwtStrategy`.
- **Frontend (`React 18 + TypeScript + Vite`)** يطبق هيكلاً معيارياً قائماً على الميزات (**Modular Feature-Based Structure**):
  - `src/features/{auth, pitches, bookings, owner, admin}`
  - `src/shared/{components, hooks, services, types, utils}`
  - `src/routes/AppRoutes.tsx`

---

### 2. هيكل المجلدات (Folder Structure)
```text
المشروع/
├── .github/workflows/          # ملفات GitHub Actions CI/CD (ci.yml, deploy.yml)
├── backend/                    # خادم NestJS + TypeScript + Prisma
│   ├── prisma/
│   │   ├── schema.prisma       # مخطط الجداول الـ 11 والعلاقات والقيود
│   │   ├── seed.ts             # بيانات أولية واقعية للتشغيل والاختبار
│   │   └── migrations/         # ملفات ترحيل SQL لقاعدة بيانات PostgreSQL
│   ├── src/
│   │   ├── common/             # Guards, Decorators, Global Exception Filter, PrismaModule
│   │   └── modules/            # auth, users, teams, pitches, bookings, maintenance, reviews, dashboard
│   └── test/                   # اختبارات Jest (Unit & HTTP Integration)
├── frontend/                   # تطبيق React + TypeScript + Vite
│   └── src/
│       ├── features/           # صفحات ومنطق كل ميزة
│       ├── routes/             # تعريف المسارات المحمية حسب الأدوار
│       └── shared/             # API client, Auth/I18n hooks, UI components
├── docs/                       # الوثائق، المخططات SVG، النموذج الأولي HTML، وملف Postman
├── docker-compose.yml          # تشغيل PostgreSQL 16 + Backend + Frontend
├── render.yaml                 # إعدادات النشر السحابي
└── README.md                   # دليل التشغيل الشامل
```

---

### 3. الوحدات الرئيسية في Backend (Main Modules)
1. **`AuthModule`:** تسجيل الحسابات الجديدة، تسجيل الدخول وإصدار `JWT`، جلب الملف الشخصي، والتحقق من أن الحساب نشط (`isActive = true`) في كل طلب.
2. **`UsersModule`:** إدارة المستخدمين الكاملة للمدير (`GET / POST / PATCH / PATCH :id/status / DELETE`) مع عزل كامل لـ `passwordHash`.
3. **`TeamsModule`:** إنشاء واستعراض وحذف فرق اللاعبين للاشتراكات الأسبوعية.
4. **`PitchesModule`:** البحث والفلترة العامة، عرض جدول الحصص اللحظي مع فك الأقفال المنتهية، إدارة ملاعب المالك، توليد الحصص، واعتماد الملاعب للمدير.
5. **`BookingsModule`:** محرك المعاملات الذرية (`TX-01`..`TX-06`) ومهمة Cron كل دقيقة لفك الأقفال المنتهية والأرشفة التلقائية (`FR-09`).
6. **`MaintenanceModule`:** جدولة فترات الصيانة مع فحص ومنع التعارض مع الحجوزات النشطة.
7. **`ReviewsModule`:** تقييم الملاعب بعد الحجوزات المؤكدة/المكتملة بحد تقييم واحد لكل حجز.
8. **`DashboardModule`:** استعلامات تجميعية حقيقية من PostgreSQL لعرض مؤشرات الأداء والأنشطة الحديثة لكل دور.

---

### 4. تصميم قاعدة البيانات وتوحيد التسميات (Database Design)
تضم قاعدة البيانات **11 جدولاً علائقياً** في PostgreSQL مع 14 نوعاً تعدادياً (`ENUM`):
- `users`, `teams`, `pitches`, `time_slots`, `recurring_subs`, `bookings`, `booking_slots`, `payments`, `match_passes`, `reviews`, `maintenance`.
- **أهم القيود الهندسية:**
  - قيد التفرد `UNIQUE(pitch_id, slot_date, start_time)` على `time_slots` يمنع تكرار الفترة نهائياً.
  - علاقة `1:1` فريدة على `booking_id` في جدولي `match_passes` و`reviews`.
  - إضافة حقل `is_active` في `users` لدعم تفعيل/تعطيل الحسابات وفق القسم 4.1 و4.2 من المتطلبات.
  - توحيد أسماء الجداول بين ERD وكود المعاملات وتوثيقها في `backend/prisma/schema.prisma`.

---

### 5. المصادقة والصلاحيات (Authentication & Authorization)
- **المصادقة:** `JWT Bearer Token` بصلاحية 24 ساعة (`NFR-S1`) وتشفير `Bcrypt` بمعامل 12.
- **التفويض (RBAC):** يُفرض في الخادم الخلفي عبر `JwtAuthGuard` + `RolesGuard` + التحقق من ملكية المورد (`ownerUserId === actor.id`) داخل خدمات التطبيق. حماية المسارات في React مخصصة لتحسين تجربة المستخدم فقط ولا يُعتمد عليها أمنياً.
- **رموز الخطأ القياسية:** `400` لأخطاء التحقق، `401` لغياب أو بطلان التوكن، `403` لعدم كفاية الصلاحية أو تعطيل الحساب، `404` لعدم وجود السجل، `409` لتعارض الحجز أو التكرار.

---

### 6. التثبيت والتشغيل والاختبار (Setup, Run & Test)
راجع الخطوات التفصيلية والأوامر الجاهزة للنسخ في ملف [`README.md`](../README.md).
