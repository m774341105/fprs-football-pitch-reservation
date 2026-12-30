import { Link } from 'react-router-dom';
import { Trophy } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';

export function Footer() {
  const { locale } = useI18n();
  const isAr = locale === 'ar';

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-top">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800 }}>
            <span className="brand-mark" style={{ width: 32, height: 32 }}>
              <Trophy size={16} />
            </span>
            <span>
              {isAr
                ? 'ملاعبنا — نظام إدارة وحجز ملاعب كرة القدم (FPRS)'
                : 'FPRS — Football Pitch Reservation System'}
            </span>
          </div>

          <div className="footer-links">
            <Link to="/">{isAr ? 'استعراض الملاعب' : 'Explore Pitches'}</Link>
            <Link to="/login">{isAr ? 'تسجيل الدخول' : 'Sign In'}</Link>
            <Link to="/register">{isAr ? 'إنشاء حساب' : 'Create Account'}</Link>
          </div>
        </div>

        <div className="footer-team">
          <span>
            <strong>{isAr ? 'فريق التطوير:' : 'Team:'}</strong>{' '}
            {isAr
              ? 'مهند الترجمي • حسين حبيب • عمار المهلل • أمجد القنوي'
              : 'Mohannad Al-Tarjumi • Hussein Habib • Ammar Al-Muhallal • Amjad Al-Qanawi'}
          </span>
          <span>React + TypeScript • NestJS • PostgreSQL + Prisma</span>
        </div>
      </div>
    </footer>
  );
}
