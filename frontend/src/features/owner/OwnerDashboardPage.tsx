import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CalendarCheck2, QrCode, TrendingUp, Wallet } from 'lucide-react';
import { apiClient, extractErrorMessage } from '../../shared/services/api';
import { DashboardSummary } from '../../shared/types';
import { StatusBadge } from '../../shared/components/StatusBadge';

export function OwnerDashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient
      .get<DashboardSummary>('/dashboard/summary')
      .then(({ data }) => setSummary(data))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="container page"><div className="panel">جاري تحميل إحصائيات المالك...</div></div>;
  if (error) return <div className="container page"><div className="alert alert-error">{error}</div></div>;
  if (!summary) return null;

  const online = summary.kpis.onlineBookings ?? 0;
  const offline = summary.kpis.offlineBookings ?? 0;
  const recurring = summary.kpis.recurringBookings ?? 0;
  const totalDist = Math.max(1, online + offline + recurring);

  return (
    <div className="container page">
      <div className="page-header">
        <div>
          <h1>لوحة عمليات مالك الملعب</h1>
          <p className="page-subtitle">
            مؤشرات أداء وإيرادات حقيقية مستخرجة مباشرة من PostgreSQL ومعزولة لملاعبك فقط (RBAC).
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/owner/schedule" className="btn btn-primary">
            <QrCode size={16} />
            الحجز الأوفلاين ومسح QR
          </Link>
          <Link to="/owner/pitches" className="btn btn-outline">
            إدارة الملاعب
          </Link>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">إجمالي الملاعب</div>
            <div className="kpi-value num">{summary.kpis.totalPitches ?? 0}</div>
            <div className="kpi-sub">معتمد: {summary.kpis.approvedPitches ?? 0}</div>
          </div>
          <span className="kpi-icon"><Building2 size={20} /></span>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">إجمالي الحجوزات</div>
            <div className="kpi-value num">{summary.kpis.totalBookings ?? 0}</div>
            <div className="kpi-sub">دوري أسبوعي: {recurring}</div>
          </div>
          <span className="kpi-icon"><CalendarCheck2 size={20} /></span>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">أونلاين مقابل أوفلاين</div>
            <div className="kpi-value num">{online} / {offline}</div>
            <div className="kpi-sub">مزامنة فورية 100%</div>
          </div>
          <span className="kpi-icon"><TrendingUp size={20} /></span>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">صافي الإيرادات (ر.س)</div>
            <div className="kpi-value num">{summary.kpis.netRevenueSar ?? 0}</div>
            <div className="kpi-sub">بعد احتساب الاستردادات</div>
          </div>
          <span className="kpi-icon"><Wallet size={20} /></span>
        </div>
      </div>

      {/* Booking Channel Breakdown Bar */}
      <div className="panel" style={{ marginBottom: 22 }}>
        <h3 style={{ marginBottom: 6 }}>توزيع قنوات الحجز (أونلاين / أوفلاين / اشتراكات أسبوعية)</h3>
        <div className="dist-bar">
          <div style={{ width: `${(online / totalDist) * 100}%`, background: '#10b981' }} title="Online" />
          <div style={{ width: `${(offline / totalDist) * 100}%`, background: '#d97706' }} title="Offline" />
          <div style={{ width: `${(recurring / totalDist) * 100}%`, background: '#4f46e5' }} title="Recurring" />
        </div>
        <div className="meta-row">
          <span className="badge badge-green num">أونلاين: {online}</span>
          <span className="badge badge-amber num">أوفلاين هاتفي: {offline}</span>
          <span className="badge badge-indigo num">اشتراكات دورية: {recurring}</span>
        </div>
      </div>

      <div className="panel">
        <h3 style={{ marginBottom: 14 }}>أحدث الحجوزات الواردة على ملاعبك</h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>كود الحجز</th>
                <th>الملعب</th>
                <th>العميل</th>
                <th>القناة</th>
                <th>الحالة</th>
                <th>المبلغ</th>
              </tr>
            </thead>
            <tbody>
              {summary.recentActivities.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--ink-muted)', padding: 28 }}>
                    لا توجد حجوزات مسجلة على ملاعبك حتى الآن.
                  </td>
                </tr>
              ) : (
                summary.recentActivities.map((a) => (
                  <tr key={a.id}>
                    <td className="num"><strong>{a.bookingCode}</strong></td>
                    <td>{a.pitchName}</td>
                    <td>{a.customerName}</td>
                    <td><StatusBadge status={a.bookingType} /></td>
                    <td><StatusBadge status={a.bookingStatus} /></td>
                    <td className="num"><strong>{a.totalAmount} ر.س</strong></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
