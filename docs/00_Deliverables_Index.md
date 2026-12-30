# فهرس التسليمات الرسمية للمشروع — مرتّب وفق القسم 15 من متطلبات المقرر
## نظام إدارة وحجز ملاعب كرة القدم — Football Pitch Reservation System (FPRS)

> **دليل مطابقة متطلبات المقرر مع المشروع — المتطلب ← التنفيذ (PDF):** [`FPRS_Requirements_vs_Implementation_Guide.pdf`](../FPRS_Requirements_vs_Implementation_Guide.pdf)  
> **التقرير الشامل الموحّد للمناقشة (PDF):** [`FPRS_Final_Project_Report.pdf`](../FPRS_Final_Project_Report.pdf)  
> **رابط المستودع (GitHub):** https://github.com/m774341105/fprs-football-pitch-reservation  
> **رابط التطبيق المنشور (GitHub Pages):** https://m774341105.github.io/fprs-football-pitch-reservation/

---

## 15.1 الوثائق والمخططات (Documentation & Diagrams)

| # | المتطلب الرسمي (القسم 15.1) | الملف المرتّب في المستودع | الحالة |
| :-: | :--- | :--- | :-: |
| 0 | دليل المطابقة المباشرة: المتطلب الرسمي ← المنفّذ في FPRS (الأقسام 1–21) | [`FPRS_Requirements_vs_Implementation_Guide.pdf`](../FPRS_Requirements_vs_Implementation_Guide.pdf) | ✅ |
| 1 | التقرير الشامل الموحّد للمناقشة (PDF) | [`FPRS_Final_Project_Report.pdf`](../FPRS_Final_Project_Report.pdf) | ✅ |
| 2 | مقترح المشروع (Project Proposal) | [`docs/01_Project_Proposal.md`](01_Project_Proposal.md) | ✅ |
| 3 | وثيقة مواصفات المتطلبات (SRS — 10 أقسام) | [`docs/02_SRS_Complete.md`](02_SRS_Complete.md) + [`AMAR11.pdf`](../AMAR11.pdf) | ✅ |
| 4 | مخطط حالات الاستخدام وتوصيفها (Use Case) | [`docs/diagrams/use-case.svg`](diagrams/use-case.svg) + [`USE CAASE.svg`](../USE%20CAASE.svg) + [`FPRS_Use_Cases_Specification.docx`](../FPRS_Use_Cases_Specification.docx) | ✅ |
| 5 | مخطط علاقات الكيانات (ERD — 11 جدولاً) | [`docs/diagrams/erd.svg`](diagrams/erd.svg) + [`ER1.svg`](../ER1.svg) | ✅ |
| 6 | مخطط معمارية النظام (System Architecture) | [`docs/diagrams/system-architecture.svg`](diagrams/system-architecture.svg) | ✅ |
| 7 | مخططات النشاط (Activity Diagrams) | [`docs/diagrams/activity-booking-payment.svg`](diagrams/activity-booking-payment.svg) • [`docs/diagrams/activity-offline-checkin.svg`](diagrams/activity-offline-checkin.svg) | ✅ |
| 8 | مخططات التسلسل (Sequence Diagrams) | [`docs/diagrams/sequence-login-auth.svg`](diagrams/sequence-login-auth.svg) • [`docs/diagrams/sequence-multi-slot-booking.svg`](diagrams/sequence-multi-slot-booking.svg) | ✅ |
| 9 | النموذج الأولي للواجهة (Web & Mobile UI/UX) | [`docs/prototype/index.html`](prototype/index.html) • [`docs/prototype/mobile.html`](prototype/mobile.html) | ✅ |
| 10 | التوثيق التقني والمعاملات الذرية (ACID) | [`docs/03_Technical_Documentation.md`](03_Technical_Documentation.md) + [`FPRS_Transactions_Specification.docx`](../FPRS_Transactions_Specification.docx) | ✅ |
| 11 | توثيق الواجهات البرمجية ومجموعة Postman | [`docs/04_API_Documentation.md`](04_API_Documentation.md) • [`docs/postman/FPRS_API.postman_collection.json`](postman/FPRS_API.postman_collection.json) | ✅ |
| 12 | توثيق وأدلة الاختبار (Testing Evidence) | [`docs/05_Testing_Documentation.md`](05_Testing_Documentation.md) | ✅ |
| 13 | دليل العرض النهائي والمناقشة الفردية | [`docs/leader/Final_Presentation_Slides.md`](leader/Final_Presentation_Slides.md) • [`docs/leader/Leader_Demo_and_QA_Script.md`](leader/Leader_Demo_and_QA_Script.md) • [`docs/06_Team_Workflow_and_Presentation_Guide.md`](06_Team_Workflow_and_Presentation_Guide.md) | ✅ |

---

## 15.2 الكود المصدري (Source Code & Deployment)

| # | المتطلب الرسمي (القسم 15.2) | المسار في المستودع |
| :-: | :--- | :--- |
| 1 | الواجهة الأمامية (React 18 + TypeScript + Mobile PWA) | [`frontend/`](../frontend/) |
| 2 | الواجهة الخلفية (NestJS 10 + TypeScript — 4 Layers) | [`backend/`](../backend/) |
| 3 | مخطط قاعدة البيانات (Prisma Schema) | [`backend/prisma/schema.prisma`](../backend/prisma/schema.prisma) |
| 4 | ملفات ترحيل قاعدة البيانات والبيانات الأولية | [`backend/prisma/migrations/`](../backend/prisma/migrations/) • [`backend/prisma/seed.ts`](../backend/prisma/seed.ts) |
| 5 | الاختبارات الآلية (Jest + Supertest) | [`backend/test/`](../backend/test/) |
| 6 | ملفات أمثلة متغيرات البيئة (بدون أسرار حقيقية) | [`backend/.env.example`](../backend/.env.example) • [`frontend/.env.example`](../frontend/.env.example) |
| 7 | ملفات GitHub Actions CI/CD والحوكمة | [`.github/workflows/`](../.github/workflows/) • [`.github/CODEOWNERS`](../.github/CODEOWNERS) • [`.github/PULL_REQUEST_TEMPLATE.md`](../.github/PULL_REQUEST_TEMPLATE.md) |
| 8 | ملفات النشر والتشغيل (Docker / Render / Vercel) | [`docker-compose.yml`](../docker-compose.yml) • [`render.yaml`](../render.yaml) • [`frontend/vercel.json`](../frontend/vercel.json) • [`scripts/start-fullstack.ps1`](../scripts/start-fullstack.ps1) |
| 9 | ملف `README.md` الشامل (15 عنصراً) | [`README.md`](../README.md) |
