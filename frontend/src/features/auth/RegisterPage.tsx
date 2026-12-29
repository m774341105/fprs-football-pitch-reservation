import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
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
      <div className="panel auth-shell">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <UserPlus size={25} color="#16a34a" />
          <h1>إنشاء حساب جديد (FR-01)</h1>
        </div>
        <p style={{ color: 'var(--ink-muted)', marginTop: 0, marginBottom: 20 }}>
          سجّل الآن لحجز الملاعب وتثبيت مواعيد فريقك الأسبوعية أو إدارة ملاعبك.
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
            <label htmlFor="reg-email">البريد الإلكتروني</label>
            <input
              id="reg-email"
              className="input"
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

          <div className="field">
            <label htmlFor="reg-role">نوع الحساب</label>
            <select
              id="reg-role"
              className="select"
              value={role}
              onChange={(e) => setRole(e.target.value as 'PLAYER' | 'OWNER')}
            >
              <option value="PLAYER">لاعب / كابتن فريق (Player)</option>
              <option value="OWNER">مالك / مدير ملعب (Pitch Owner)</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
            {submitting ? 'جاري إنشاء الحساب...' : 'إنشاء الحساب والبدء'}
          </button>
        </form>

        <p style={{ marginTop: 18, textAlign: 'center', fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
          لديك حساب بالفعل؟{' '}
          <Link to="/login" style={{ color: 'var(--turf-deep)', fontWeight: 700 }}>
            تسجيل الدخول
          </Link>
        </p>
      </div>
    </div>
  );
}
