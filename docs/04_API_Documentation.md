# توثيق واجهات البرمجة (RESTful API Documentation)
## FPRS Backend API — Base URL: `http://localhost:4000/api`

> يتوفر توثيق **Swagger / OpenAPI** التفاعلي تلقائياً عند تشغيل الخادم على الرابط: `http://localhost:4000/api/docs`، كما تتوفر مجموعة اختبارات جاهزة للاستيراد في [`docs/postman/FPRS_API.postman_collection.json`](postman/FPRS_API.postman_collection.json).

---

### 1. جدول نقاط النهاية (API Endpoints Catalog)

| الوحدة | الطريقة | المسار | الصلاحية المطلوبة | الوصف |
| :--- | :---: | :--- | :--- | :--- |
| Health | `GET` | `/api/health` | عام | فحص جاهزية الخادم |
| Auth | `POST` | `/api/auth/register` | عام | تسجيل حساب لاعب أو مالك جديد (`FR-01`) |
| Auth | `POST` | `/api/auth/login` | عام | تسجيل الدخول وإصدار `JWT` |
| Auth | `GET` | `/api/auth/me` | مصادق (`JWT`) | جلب بيانات المستخدم الحالي |
| Users | `GET` | `/api/users` | `ADMIN` | استعراض وتصفية المستخدمين |
| Users | `GET` | `/api/users/:id` | `ADMIN` | عرض تفاصيل مستخدم |
| Users | `POST` | `/api/users` | `ADMIN` | إنشاء مستخدم جديد بأي دور |
| Users | `PATCH` | `/api/users/:id` | `ADMIN` | تحديث بيانات أو دور مستخدم |
| Users | `PATCH` | `/api/users/:id/status` | `ADMIN` | تفعيل أو تعطيل حساب مستخدم |
| Users | `DELETE` | `/api/users/:id` | `ADMIN` | حذف حساب مستخدم |
| Teams | `GET` | `/api/teams/my` | `PLAYER`, `ADMIN` | عرض فرق اللاعب |
| Teams | `POST` | `/api/teams` | `PLAYER` | إنشاء فريق رياضي |
| Teams | `DELETE` | `/api/teams/:id` | `PLAYER` | حذف فريق خاص باللاعب |
| Pitches | `GET` | `/api/pitches` | عام | البحث والفلترة للملاعب المعتمدة (`FR-02`) |
| Pitches | `GET` | `/api/pitches/:id` | عام | تفاصيل الملعب وتقييماته |
| Pitches | `GET` | `/api/pitches/:id/slots?date=` | عام | جدول الحصص اللحظي لملعب وتاريخ (`FR-03`) |
| Pitches | `GET` | `/api/pitches/owner/my` | `OWNER`, `ADMIN` | عرض ملاعب المالك الحالي |
| Pitches | `GET` | `/api/pitches/admin/all` | `ADMIN` | عرض كل الملاعب بما فيها المعلّقة |
| Pitches | `POST` | `/api/pitches` | `OWNER`, `ADMIN` | إضافة ملعب جديد وتوليد 30 يوماً من الحصص |
| Pitches | `PATCH` | `/api/pitches/:id` | `OWNER` *(المالك)*, `ADMIN` | تعديل بيانات الملعب |
| Pitches | `PATCH` | `/api/pitches/:id/approval` | `ADMIN` | اعتماد أو رفض ترخيص الملعب (`UC-10`) |
| Pitches | `POST` | `/api/pitches/:id/slots/generate` | `OWNER` *(المالك)*, `ADMIN` | توليد حصص لأيام إضافية |
| Pitches | `DELETE` | `/api/pitches/:id` | `OWNER` *(المالك)*, `ADMIN` | حذف ملعب |
| Bookings | `GET` | `/api/bookings/my` | `PLAYER`, `ADMIN` | عرض حجوزات وتذاكر QR الخاصة باللاعب |
| Bookings | `GET` | `/api/bookings/owner` | `OWNER`, `ADMIN` | عرض حجوزات ملاعب المالك فقط |
| Bookings | `GET` | `/api/bookings/admin/all` | `ADMIN` | عرض أحدث حجوزات المنصة |
| Bookings | `POST` | `/api/bookings/lock` | `PLAYER` | `TX-01`: قفل 1–4 ساعات متتالية لمدة 5 دقائق |
| Bookings | `POST` | `/api/bookings/:id/release` | `PLAYER` | فك القفل المؤقت قبل الدفع |
| Bookings | `POST` | `/api/bookings/:id/pay` | `PLAYER` | `TX-02`: تأكيد الدفع وإصدار تذكرة QR مشفرة |
| Bookings | `POST` | `/api/bookings/recurring` | `PLAYER` | `TX-03`: تثبيت اشتراك أسبوعي لـ 4 أسابيع |
| Bookings | `POST` | `/api/bookings/offline` | `OWNER`, `ADMIN` | `TX-04`: تسجيل حجز يدوي/هاتفي أوفلاين |
| Bookings | `POST` | `/api/bookings/:id/cancel` | `PLAYER` / `OWNER` / `ADMIN` | `TX-05`: إلغاء الحجز والاسترداد التلقائي + الأرشفة |
| Bookings | `POST` | `/api/bookings/check-in` | `OWNER`, `ADMIN` | `TX-06`: مسح توكن QR والتحقق عند البوابة |
| Maintenance | `GET` | `/api/maintenance/pitch/:pitchId` | `OWNER`, `ADMIN` | عرض جدول صيانة الملعب |
| Maintenance | `POST` | `/api/maintenance` | `OWNER`, `ADMIN` | جدولة صيانة وإغلاق الساعات (`FR-11`) |
| Maintenance | `PATCH` | `/api/maintenance/:id/cancel` | `OWNER`, `ADMIN` | إلغاء الصيانة وإعادة الساعات متاحة |
| Reviews | `GET` | `/api/reviews/pitch/:pitchId` | عام | عرض تقييمات الملعب |
| Reviews | `POST` | `/api/reviews` | `PLAYER` | إضافة تقييم لحجز مكتمل/مؤكد (`UC-09`) |
| Dashboard | `GET` | `/api/dashboard/summary` | مصادق (`JWT`) | إحصائيات وأنشطة حقيقية حسب دور المستخدم |

---

### 2. أمثلة على صيغ الطلب والاستجابة (Request & Response Formats)

#### تسجيل الدخول (`POST /api/auth/login`)
```json
// Request
{
  "email": "player@fprs.sa",
  "password": "Password@123"
}

// Response (200 OK)
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 4,
    "fullName": "حسين حبيب",
    "phone": "0500000004",
    "email": "player@fprs.sa",
    "role": "PLAYER",
    "isVerified": true,
    "isActive": true
  }
}
```

#### قفل ساعات متعددة (`POST /api/bookings/lock` — `TX-01`)
```json
// Request
{
  "pitchId": 1,
  "slotIds": [101, 102]
}

// Response (201 Created)
{
  "booking": { "id": 15, "bookingCode": "FPRS-2026-A9C4F1", "bookingStatus": "PENDING", "totalAmount": "396" },
  "pricing": { "subtotal": 440, "discountPercentage": 10, "discountAmount": 44, "totalAmount": 396 },
  "lockExpiresAt": "2026-12-30T18:05:00.000Z",
  "countdownSeconds": 300
}
```

#### صيغة الخطأ القياسية الموحدة (`GlobalHttpExceptionFilter`)
```json
// 403 Forbidden (Role Authorization Failure)
{
  "statusCode": 403,
  "error": "Forbidden",
  "message": "You do not have permission to perform this operation",
  "path": "/api/users",
  "timestamp": "2026-12-30T18:01:12.000Z"
}
```
