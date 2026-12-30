import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, ShieldCheck, Trophy, UserPlus } from 'lucide-react';
import { apiClient, extractErrorMessage } from '../../shared/services/api';
import { useAuth } from '../../shared/hooks/useAuth';
import { User } from '../../shared/types';

export function RegisterPage() {
  const navigate = useNavigate();
  const { setSession } = useAuth();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'PLAYER' | 'OWNER'>('PLAYER');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !phone.trim() || !email.trim() || password.length < 8) {
      setError('تأكد من تعبئة جميع الحقول وأن كلمة المرور لا تقل عن 8 أحرف.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await apiClient.post<{ accessToken: string; user: User }>('/auth/register', {
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        password,
        role,
      });
      setSession(data.accessToken, data.user);
      navigate(data.user.role === 'OWNER' ? '/owner' : '/');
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
              انضم إلى أكثر من 10,000 لاعب و40 ملعب
            </span>
            <h2>ابدأ رحلتك الرياضية في أقل من دقيقة</h2>
            <p style={{ color: 'rgba(236, 253, 245, 0.8)', marginTop: 8 }}>
              اختر نوع حسابك ليتم توجيهك مباشرة إلى مساحة العمل المخصصة لك مع حماية Bcrypt وJWT.
            </p>
          </div>

          <ul className="auth-feature-list">
            <li>
              <Trophy size={18} color="#34d399" style={{ flexShrink: 0, marginTop: 3 }} />
              <span><strong>حساب لاعب:</strong> حجز ساعات متتالية بخصم 10% واشتراكات أسبوعية بخصم 15%.</span>
            </li>
            <li>
              <Building2 size={18} color="#34d399" style={{ flexShrink: 0, marginTop: 3 }} />
              <span><strong>حساب مالك ملعب:</strong> إدارة ملاعبك، حجز أوفلاين فوري، ومسح تذاكر QR عند البوابة.</span>
            </li>
            <li>
              <ShieldCheck size={18} color="#34d399" style={{ flexShrink: 0, marginTop: 3 }} />
              <span>تشفير كامل لكلمة المرور قبل التخزين وعدم كشف أي بيانات حساسة.</span>
            </li>
          </ul>
        </aside>

        <section className="auth-form-pane">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <UserPlus size={24} color="#059669" />
            <h1 style={{ fontSize: '1.5rem' }}>إنشاء حساب جديد</h1>
          </div>
          <p style={{ color: 'var(--ink-muted)', marginTop: 0, marginBottom: 20, fontSize: '0.92rem' }}>
            أنشئ حسابك كلاعب أو مالك ملعب (FR-01).
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="reg-name">الاسم الكامل</label>
              <input
                id="reg-name"
                className="input"
                placeholder="مثال: سالم الدوسري"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="field">
                <label htmlFor="reg-phone">رقم الجوال</label>
                <input
                  id="reg-phone"
                  className="input num"
                  placeholder="0551234567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="reg-role">نوع الحساب</label>
                <select
                  id="reg-role"
                  className="select"
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'PLAYER' | 'OWNER')}
                >
                  <option value="PLAYER">لاعب / كابتن فريق</option>
                  <option value="OWNER">مالك / مدير ملعب</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="reg-email">البريد الإلكتروني</label>
              <input
                id="reg-email"
                className="input num"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="reg-password">كلمة المرور (8 أحرف على الأقل)</label>
              <input
                id="reg-password"
                className="input"
                type="password"
                placeholder="StrongPass@123"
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
              {submitting ? 'جاري إنشاء الحساب...' : 'إنشاء الحساب والبدء الآن'}
            </button>
          </form>

          <p style={{ marginTop: 18, textAlign: 'center', fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
            لديك حساب بالفعل؟{' '}
            <Link to="/login" style={{ color: 'var(--turf-signal)', fontWeight: 800 }}>
              تسجيل الدخول
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
