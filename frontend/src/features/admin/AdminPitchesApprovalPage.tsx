import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { apiClient, extractErrorMessage } from '../../shared/services/api';
import { Pitch } from '../../shared/types';
import { StatusBadge } from '../../shared/components/StatusBadge';

export function AdminPitchesApprovalPage() {
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadAll = async () => {
    try {
      const { data } = await apiClient.get<Pitch[]>('/pitches/admin/all');
      setPitches(data);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleDecision = async (pitchId: number, approvalStatus: 'APPROVED' | 'REJECTED') => {
    setError(null);
    setNotice(null);
    try {
      await apiClient.patch(`/pitches/${pitchId}/approval`, { approvalStatus });
      setNotice(
        approvalStatus === 'APPROVED'
          ? 'تم اعتماد ترخيص الملعب ونشره في البحث العام!'
          : 'تم رفض طلب اعتماد الملعب.',
      );
      loadAll();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div className="container page">
      <h1 style={{ marginBottom: 6 }}>مراجعة واعتماد تراخيص الملاعب (UC-10)</h1>
      <p style={{ color: 'var(--ink-muted)', marginTop: 0, marginBottom: 20 }}>
        تدقيق السجلات التجارية واعتماد الملاعب الجديدة قبل ظهورها للاعبين.
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      <div className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>الملعب</th>
                <th>المالك</th>
                <th>المدينة</th>
                <th>رقم الترخيص</th>
                <th>السعر/ساعة</th>
                <th>الحالة</th>
                <th>قرار الاعتماد</th>
              </tr>
            </thead>
            <tbody>
              {pitches.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.name}</strong></td>
                  <td>{p.owner?.fullName}</td>
                  <td>{p.city}</td>
                  <td className="num">{p.licenseNumber || '—'}</td>
                  <td className="num">{Number(p.hourlyPrice)} ر.س</td>
                  <td><StatusBadge status={p.approvalStatus} /></td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() => handleDecision(p.id, 'APPROVED')}
                      disabled={p.approvalStatus === 'APPROVED'}
                    >
                      <CheckCircle2 size={14} /> اعتماد
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDecision(p.id, 'REJECTED')}
                      disabled={p.approvalStatus === 'REJECTED'}
                    >
                      <XCircle size={14} /> رفض
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
