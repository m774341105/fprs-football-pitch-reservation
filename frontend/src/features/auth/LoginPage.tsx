import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, ShieldCheck } from 'lucide-react';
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
      <div className="panel auth-shell">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <ShieldCheck size={26} color="#16a34a" />
          <h1>تسجيل الدخول إلى FPRS</h1>
        </div>
        <p style={{ color: 'var(--ink-muted)', marginTop: 0, marginBottom: 20 }}>
          ادخل بحسابك كلاعب أو مالك ملعب أو مدير نظام للوصول إلى لوحة التحكم والمواعيد اللحظية.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="login-email">البريد الإلكتروني</label>
            <input
              id="login-email"
              className="input"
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

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
            <LogIn size={17} />
            {submitting ? 'جاري التحقق...' : 'تسجيل الدخول'}
          </button>
        </form>

        <p style={{ marginTop: 18, textAlign: 'center', fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
          ليس لديك حساب بعد؟{' '}
          <Link to="/register" style={{ color: 'var(--turf-deep)', fontWeight: 700 }}>
            إنشاء حساب جديد
          </Link>
        </p>
      </div>
    </div>
  );
}
