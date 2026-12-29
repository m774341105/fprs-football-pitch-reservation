import React, { useEffect, useState } from 'react';
import { PlusCircle, Trash2 } from 'lucide-react';
import { apiClient, extractErrorMessage } from '../../shared/services/api';
import { Pitch, PitchSize, SurfaceType } from '../../shared/types';
import { StatusBadge } from '../../shared/components/StatusBadge';

export function OwnerPitchesPage() {
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const [name, setName] = useState('');
  const [city, setCity] = useState('الرياض');
  const [address, setAddress] = useState('');
  const [surfaceType, setSurfaceType] = useState<SurfaceType>('ARTIFICIAL');
  const [pitchSize, setPitchSize] = useState<PitchSize>('SEVEN_V_SEVEN');
  const [hourlyPrice, setHourlyPrice] = useState(200);
  const [openTime, setOpenTime] = useState('16:00');
  const [closeTime, setCloseTime] = useState('23:00');
  const [licenseNumber, setLicenseNumber] = useState('');

  const loadPitches = async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get<Pitch[]>('/pitches/owner/my');
      setPitches(data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPitches();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      await apiClient.post('/pitches', {
        name,
        city,
        address,
        surfaceType,
        pitchSize,
        hourlyPrice: Number(hourlyPrice),
        openTime,
        closeTime,
        licenseNumber: licenseNumber || undefined,
      });
      setShowCreate(false);
      setName('');
      setAddress('');
      setNotice('تم تسجيل الملعب بنجاح وتوليد 30 يوماً من الساعات! بانتظار اعتماد مدير النظام.');
      loadPitches();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('هل تريد حذف هذا الملعب نهائياً؟')) return;
    try {
      await apiClient.delete(`/pitches/${id}`);
      setNotice('تم حذف الملعب بنجاح.');
      loadPitches();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div className="container page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h1>إدارة ملاعبي</h1>
          <p style={{ color: 'var(--ink-muted)', margin: '4px 0 0' }}>
            أضف ملاعبك الجديدة، حدّث التسعيرة وساعات العمل، وتابع حالة اعتماد التراخيص.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <PlusCircle size={17} />
          إضافة ملعب جديد
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      {loading ? (
        <div className="panel">جاري تحميل الملاعب...</div>
      ) : (
        <div className="panel">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>اسم الملعب</th>
                  <th>المدينة</th>
                  <th>الحجم</th>
                  <th>السعر/ساعة</th>
                  <th>ساعات العمل</th>
                  <th>حالة الاعتماد</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {pitches.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.name}</strong></td>
                    <td>{p.city}</td>
                    <td>{p.pitchSize}</td>
                    <td className="num">{Number(p.hourlyPrice)} ر.س</td>
                    <td className="num">{p.openTime} - {p.closeTime}</td>
                    <td><StatusBadge status={p.approvalStatus} /></td>
                    <td>
                      <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(p.id)}>
                        <Trash2 size={14} /> حذف
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showCreate && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h2 style={{ marginBottom: 14 }}>إضافة ملعب جديد</h2>
            <form onSubmit={handleCreate}>
              <div className="field">
                <label>اسم الملعب</label>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="field">
                <label>المدينة</label>
                <input className="input" value={city} onChange={(e) => setCity(e.target.value)} required />
              </div>
              <div className="field">
                <label>العنوان التفصيلي</label>
                <input className="input" value={address} onChange={(e) => setAddress(e.target.value)} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="field">
                  <label>نوع العشب</label>
                  <select className="select" value={surfaceType} onChange={(e) => setSurfaceType(e.target.value as SurfaceType)}>
                    <option value="ARTIFICIAL">عشب صناعي</option>
                    <option value="NATURAL">عشب طبيعي</option>
                  </select>
                </div>
                <div className="field">
                  <label>حجم الملعب</label>
                  <select className="select" value={pitchSize} onChange={(e) => setPitchSize(e.target.value as PitchSize)}>
                    <option value="FIVE_V_FIVE">خماسي 5×5</option>
                    <option value="SEVEN_V_SEVEN">سباعي 7×7</option>
                    <option value="ELEVEN_V_ELEVEN">دولي 11×11</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <div className="field">
                  <label>السعر/ساعة</label>
                  <input type="number" className="input num" value={hourlyPrice} onChange={(e) => setHourlyPrice(Number(e.target.value))} required />
                </div>
                <div className="field">
                  <label>وقت الفتح</label>
                  <input className="input num" value={openTime} onChange={(e) => setOpenTime(e.target.value)} required />
                </div>
                <div className="field">
                  <label>وقت الإغلاق</label>
                  <input className="input num" value={closeTime} onChange={(e) => setCloseTime(e.target.value)} required />
                </div>
              </div>
              <div className="field">
                <label>رقم السجل التجاري / الترخيص</label>
                <input className="input num" value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} placeholder="CR-RYD-2026-..." />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>حفظ وإرسال للاعتماد</button>
                <button type="button" className="btn btn-outline" onClick={() => setShowCreate(false)}>إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
