import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CalendarCheck2, CheckSquare, ShieldCheck, Users, Wallet } from 'lucide-react';
import { apiClient, extractErrorMessage } from '../../shared/services/api';
import { DashboardSummary } from '../../shared/types';
import { StatusBadge } from '../../shared/components/StatusBadge';

export function AdminDashboardPage() {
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

  if (loading) return <div className="container page"><div className="panel">جاري تحميل مؤشرات المنصة...</div></div>;
  if (error) return <div className="container page"><div className="alert alert-error">{error}</div></div>;
  if (!summary) return null;

  return (
    <div className="container page">
      <div className="page-header">
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShieldCheck size={26} color="#059669" />
            مركز قيادة مدير النظام (System Admin)
          </h1>
          <p className="page-subtitle">
            نظرة شاملة حقيقية من قاعدة البيانات على المستخدمين، الملاعب المعتمدة والمعلّقة، وحركة الحجوزات والإيرادات.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/admin/pitches" className="btn btn-primary">
            <CheckSquare size={16} />
            مراجعة الملاعب ({summary.kpis.pendingPitches ?? 0})
          </Link>
          <Link to="/admin/users" className="btn btn-outline">
            إدارة المستخدمين
          </Link>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">إجمالي المستخدمين</div>
            <div className="kpi-value num">{summary.kpis.totalUsers ?? 0}</div>
            <div className="kpi-sub">حسابات نشطة: {summary.kpis.activeUsers ?? 0}</div>
          </div>
          <span className="kpi-icon"><Users size={20} /></span>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">إجمالي الملاعب</div>
            <div className="kpi-value num">{summary.kpis.totalPitches ?? 0}</div>
            <div className="kpi-sub" style={{ color: '#d97706' }}>
              بانتظار الاعتماد: {summary.kpis.pendingPitches ?? 0}
            </div>
          </div>
          <span className="kpi-icon"><Building2 size={20} /></span>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">الحجوزات المؤكدة</div>
            <div className="kpi-value num">{summary.kpis.confirmedBookings ?? 0}</div>
            <div className="kpi-sub">من أصل {summary.kpis.totalBookings ?? 0} إجمالي</div>
          </div>
          <span className="kpi-icon"><CalendarCheck2 size={20} /></span>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">صافي إيرادات المنصة (ر.س)</div>
            <div className="kpi-value num">{summary.kpis.netRevenueSar ?? 0}</div>
            <div className="kpi-sub">بيانات فورية من جدول payments</div>
          </div>
          <span className="kpi-icon"><Wallet size={20} /></span>
        </div>
      </div>

      <div className="panel">
        <h3 style={{ marginBottom: 14 }}>الأنشطة والحجوزات الحديثة عبر المنصة</h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>الكود</th>
                <th>الملعب</th>
                <th>المدينة</th>
                <th>العميل</th>
                <th>النوع</th>
                <th>الحالة</th>
                <th>المبلغ</th>
              </tr>
            </thead>
            <tbody>
              {summary.recentActivities.map((a) => (
                <tr key={a.id}>
                  <td className="num"><strong>{a.bookingCode}</strong></td>
                  <td>{a.pitchName}</td>
                  <td>{a.city}</td>
                  <td>{a.customerName}</td>
                  <td><StatusBadge status={a.bookingType} /></td>
                  <td><StatusBadge status={a.bookingStatus} /></td>
                  <td className="num"><strong>{a.totalAmount} ر.س</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
