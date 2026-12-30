import { Link } from 'react-router-dom';
import { Trophy } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';

export function Footer() {
  const { locale } = useI18n();
  const isAr = locale === 'ar';

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: '1.05rem' }}>
            <Trophy size={18} color="#16a34a" />
            <span>{isAr ? 'ملاعبنا — نظام إدارة وحجز ملاعب كرة القدم (FPRS)' : 'FPRS — Football Pitch Reservation System'}</span>
          </div>
          <p className="footer-note">
            {isAr
              ? 'مشروع مقرر هندسة البرمجيات — React + TypeScript + NestJS + PostgreSQL + Prisma'
              : 'Software Engineering Final Project — React + TypeScript + NestJS + PostgreSQL + Prisma'}
          </p>
        </div>

        <div className="footer-links">
          <Link to="/">{isAr ? 'استعراض الملاعب' : 'Explore Pitches'}</Link>
          <Link to="/login">{isAr ? 'تسجيل الدخول' : 'Sign In'}</Link>
          <Link to="/register">{isAr ? 'إنشاء حساب' : 'Register'}</Link>
        </div>

        <div className="footer-team">
          <strong>{isAr ? 'فريق التطوير:' : 'Development Team:'}</strong>{' '}
          {isAr
            ? 'مهند الترجمي • حسين حبيب • عمار المهلل • أمجد القنوي'
            : 'Mohannad Al-Tarjumi • Hussein Habib • Ammar Al-Muhallal • Amjad Al-Qanawi'}
        </div>
      </div>
    </footer>
  );
}
