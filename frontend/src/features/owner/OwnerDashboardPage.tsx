import { useEffect, useState } from 'react';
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

  return (
    <div className="container page">
      <h1 style={{ marginBottom: 6 }}>لوحة تحكم مالك الملعب</h1>
      <p style={{ color: 'var(--ink-muted)', marginTop: 0, marginBottom: 20 }}>
        إحصائيات حقيقية محدثة مباشرة من قاعدة بيانات PostgreSQL لجميع ملاعبك وحجوزاتك.
      </p>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">إجمالي الملاعب المملوكة</div>
          <div className="kpi-value num">{summary.kpis.totalPitches ?? 0}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">إجمالي الحجوزات</div>
          <div className="kpi-value num">{summary.kpis.totalBookings ?? 0}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">حجوزات أونلاين / أوفلاين</div>
          <div className="kpi-value num">
            {summary.kpis.onlineBookings ?? 0} / {summary.kpis.offlineBookings ?? 0}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">صافي الإيرادات (ر.س)</div>
          <div className="kpi-value num">{summary.kpis.netRevenueSar ?? 0}</div>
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
                <th>النوع</th>
                <th>الحالة</th>
                <th>المبلغ</th>
              </tr>
            </thead>
            <tbody>
              {summary.recentActivities.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>
                    لا توجد حجوزات مسجلة حتى الآن.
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
                    <td className="num">{a.totalAmount} ر.س</td>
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
