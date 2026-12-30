import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Lock, LogIn, QrCode, ShieldCheck, Zap } from 'lucide-react';
import { apiClient, extractErrorMessage } from '../../shared/services/api';
import { useAuth } from '../../shared/hooks/useAuth';
import { User } from '../../shared/types';

export function LoginPage() {
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Password@123');
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('يرجى إدخال البريد الإلكتروني وكلمة المرور.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await apiClient.post<{ accessToken: string; user: User }>('/auth/login', {
        email: email.trim(),
        password,
      });
      setSession(data.accessToken, data.user);
      if (data.user.role === 'ADMIN') navigate('/admin');
      else if (data.user.role === 'OWNER') navigate('/owner');
      else navigate('/');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page">
      <div className="auth-split">
        <aside className="auth-showcase">
          <div>
            <span className="hero-live-pill">
              <span className="live-dot" />
              منصة ملاعبنا FPRS — أمان JWT &amp; RBAC
            </span>
            <h2>احجز ملعبك بثقة وبلا تضارب مواعيد</h2>
            <p style={{ color: 'rgba(236, 253, 245, 0.8)', marginTop: 8 }}>
              بوابة موحدة للاعبين وملاك الملاعب ومديري النظام مع مصادقة مشفرة وصلاحيات مفروضة في الخادم الخلفي.
            </p>
          </div>

          <ul className="auth-feature-list">
            <li>
              <Zap size={18} color="#34d399" style={{ flexShrink: 0, marginTop: 3 }} />
              <span>قفل ذري مؤقت لمدة 5 دقائق لعدة ساعات متتالية لمنع الحجز المزدوج 100%.</span>
            </li>
            <li>
              <QrCode size={18} color="#34d399" style={{ flexShrink: 0, marginTop: 3 }} />
              <span>تذاكر مباريات رقمية مشفرة بتوقيع HMAC-SHA256 تُمسح عند البوابة في أقل من ثانية.</span>
            </li>
            <li>
              <CheckCircle2 size={18} color="#34d399" style={{ flexShrink: 0, marginTop: 3 }} />
              <span>لوحات تحكم وإحصائيات حقيقية محدثة لحظياً من قاعدة بيانات PostgreSQL.</span>
            </li>
          </ul>
        </aside>

        <section className="auth-form-pane">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <ShieldCheck size={24} color="#059669" />
            <h1 style={{ fontSize: '1.5rem' }}>تسجيل الدخول</h1>
          </div>
          <p style={{ color: 'var(--ink-muted)', marginTop: 0, marginBottom: 22, fontSize: '0.92rem' }}>
            أدخل بيانات حسابك للوصول إلى لوحة التحكم المخصصة لدورك.
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="login-email">البريد الإلكتروني</label>
              <input
                id="login-email"
                className="input num"
                type="email"
                placeholder="player@fprs.sa"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="login-password">كلمة المرور</label>
              <input
                id="login-password"
                className="input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px 18px' }}
              disabled={submitting}
            >
              <LogIn size={17} />
              {submitting ? 'جاري التحقق من الجلسة...' : 'تسجيل الدخول'}
            </button>
          </form>

          <div className="demo-creds">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}>
              <Lock size={14} color="#059669" />
              تعبئة سريعة لحسابات الاختبار (بعد تشغيل seed):
            </div>
            <div className="demo-cred-btns">
              <button type="button" className="btn btn-sm btn-outline" onClick={() => fillDemo('player@fprs.sa')}>
                حساب لاعب
              </button>
              <button type="button" className="btn btn-sm btn-outline" onClick={() => fillDemo('owner@fprs.sa')}>
                حساب مالك ملعب
              </button>
              <button type="button" className="btn btn-sm btn-outline" onClick={() => fillDemo('admin@fprs.sa')}>
                حساب مدير النظام
              </button>
            </div>
          </div>

          <p style={{ marginTop: 20, textAlign: 'center', fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
            ليس لديك حساب بعد؟{' '}
            <Link to="/register" style={{ color: 'var(--turf-signal)', fontWeight: 800 }}>
              إنشاء حساب جديد
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
