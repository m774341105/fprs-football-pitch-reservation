import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Globe,
  Trophy,
  Compass,
  Building2,
  QrCode,
  Users,
  CheckSquare,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useI18n } from '../hooks/useI18n';
import { ApiStatusPill } from './ApiStatusPill';

export function Navbar() {
  const { user, logout } = useAuth();
  const { locale, toggleLocale, t } = useI18n();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">
            <Trophy size={20} />
          </span>
          <span>
            {t('brand')}
            <span className="brand-sub">{t('brandSub')}</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Compass size={15} />
            {t('navExplore')}
          </NavLink>

          {user?.role === 'PLAYER' && (
            <NavLink
              to="/my-bookings"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <CalendarDays size={15} />
              {t('navMyBookings')}
            </NavLink>
          )}

          {user?.role === 'OWNER' && (
            <>
              <NavLink to="/owner" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <LayoutDashboard size={15} />
                {t('navOwnerDashboard')}
              </NavLink>
              <NavLink to="/owner/pitches" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <Building2 size={15} />
                {t('navOwnerPitches')}
              </NavLink>
              <NavLink to="/owner/schedule" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <QrCode size={15} />
                {t('navOwnerSchedule')}
              </NavLink>
            </>
          )}

          {user?.role === 'ADMIN' && (
            <>
              <NavLink to="/admin" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <ShieldCheck size={15} />
                {t('navAdminDashboard')}
              </NavLink>
              <NavLink to="/admin/users" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <Users size={15} />
                {t('navAdminUsers')}
              </NavLink>
              <NavLink to="/admin/pitches" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <CheckSquare size={15} />
                {t('navAdminApprovals')}
              </NavLink>
            </>
          )}
        </nav>

        <div className="nav-actions">
          <ApiStatusPill />
          <button type="button" className="lang-btn" onClick={toggleLocale}>
            <Globe size={14} />
            {locale === 'ar' ? 'EN' : 'عربي'}
          </button>

          {user ? (
            <>
              <div className="user-pill">
                <span>{user.fullName}</span>
                <span className="role-chip">{user.role}</span>
              </div>
              <button type="button" className="btn btn-sm btn-ghost-light" onClick={handleLogout}>
                <LogOut size={14} />
                {t('logout')}
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-sm btn-ghost-light">
                {t('login')}
              </Link>
              <Link to="/register" className="btn btn-sm btn-primary">
                {t('register')}
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
