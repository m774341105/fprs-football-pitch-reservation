import { NavLink } from 'react-router-dom';
import {
  Building2,
  CalendarDays,
  CheckSquare,
  Compass,
  LayoutDashboard,
  LogIn,
  QrCode,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useI18n } from '../hooks/useI18n';

/**
 * Native-feel Mobile Bottom Tab Bar (visible on viewports <= 768px).
 * Adapts automatically to Guest, PLAYER, OWNER, and ADMIN roles.
 */
export function MobileBottomNav() {
  const { user } = useAuth();
  const { locale } = useI18n();
  const isAr = locale === 'ar';

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      <NavLink to="/" end className={({ isActive }) => `mbn-item ${isActive ? 'active' : ''}`}>
        <Compass size={20} />
        <span>{isAr ? 'الملاعب' : 'Pitches'}</span>
      </NavLink>

      {!user && (
        <>
          <NavLink to="/login" className={({ isActive }) => `mbn-item ${isActive ? 'active' : ''}`}>
            <LogIn size={20} />
            <span>{isAr ? 'دخول' : 'Sign In'}</span>
          </NavLink>
          <NavLink to="/register" className={({ isActive }) => `mbn-item ${isActive ? 'active' : ''}`}>
            <UserPlus size={20} />
            <span>{isAr ? 'حساب جديد' : 'Register'}</span>
          </NavLink>
        </>
      )}

      {user?.role === 'PLAYER' && (
        <NavLink to="/my-bookings" className={({ isActive }) => `mbn-item ${isActive ? 'active' : ''}`}>
          <CalendarDays size={20} />
          <span>{isAr ? 'تذاكري QR' : 'My QR'}</span>
        </NavLink>
      )}

      {user?.role === 'OWNER' && (
        <>
          <NavLink to="/owner" end className={({ isActive }) => `mbn-item ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={20} />
            <span>{isAr ? 'لوحتي' : 'Console'}</span>
          </NavLink>
          <NavLink to="/owner/pitches" className={({ isActive }) => `mbn-item ${isActive ? 'active' : ''}`}>
            <Building2 size={20} />
            <span>{isAr ? 'ملاعبي' : 'Pitches'}</span>
          </NavLink>
          <NavLink to="/owner/schedule" className={({ isActive }) => `mbn-item ${isActive ? 'active' : ''}`}>
            <QrCode size={20} />
            <span>{isAr ? 'أوفلاين/QR' : 'Gate/QR'}</span>
          </NavLink>
        </>
      )}

      {user?.role === 'ADMIN' && (
        <>
          <NavLink to="/admin" end className={({ isActive }) => `mbn-item ${isActive ? 'active' : ''}`}>
            <ShieldCheck size={20} />
            <span>{isAr ? 'القيادة' : 'Admin'}</span>
          </NavLink>
          <NavLink to="/admin/users" className={({ isActive }) => `mbn-item ${isActive ? 'active' : ''}`}>
            <Users size={20} />
            <span>{isAr ? 'المستخدمون' : 'Users'}</span>
          </NavLink>
          <NavLink to="/admin/pitches" className={({ isActive }) => `mbn-item ${isActive ? 'active' : ''}`}>
            <CheckSquare size={20} />
            <span>{isAr ? 'الاعتماد' : 'Approve'}</span>
          </NavLink>
        </>
      )}
    </nav>
  );
}
