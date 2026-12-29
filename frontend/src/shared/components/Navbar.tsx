import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShieldCheck, CalendarDays, LayoutDashboard, LogOut, Globe, Trophy } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useI18n } from '../hooks/useI18n';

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
          <span>{t('brand')}</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            {t('navExplore')}
          </NavLink>

          {user?.role === 'PLAYER' && (
            <NavLink
              to="/my-bookings"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <CalendarDays size={15} style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
              {t('navMyBookings')}
            </NavLink>
          )}

          {user?.role === 'OWNER' && (
            <>
              <NavLink to="/owner" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <LayoutDashboard size={15} style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
                {t('navOwnerDashboard')}
              </NavLink>
              <NavLink to="/owner/pitches" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                {t('navOwnerPitches')}
              </NavLink>
              <NavLink to="/owner/schedule" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                {t('navOwnerSchedule')}
              </NavLink>
            </>
          )}

          {user?.role === 'ADMIN' && (
            <>
              <NavLink to="/admin" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <ShieldCheck size={15} style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
                {t('navAdminDashboard')}
              </NavLink>
              <NavLink to="/admin/users" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                {t('navAdminUsers')}
              </NavLink>
              <NavLink to="/admin/pitches" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                {t('navAdminApprovals')}
              </NavLink>
            </>
          )}
        </nav>

        <div className="nav-actions">
          <button type="button" className="lang-btn" onClick={toggleLocale}>
            <Globe size={14} style={{ verticalAlign: 'middle', marginInlineEnd: 5 }} />
            {locale === 'ar' ? 'EN' : 'عربي'}
          </button>

          {user ? (
            <>
              <div className="user-pill">
                <span>{user.fullName}</span>
                <span className="role-chip">{user.role}</span>
              </div>
              <button type="button" className="btn btn-sm btn-outline" onClick={handleLogout}>
                <LogOut size={14} />
                {t('logout')}
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-sm btn-outline">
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
