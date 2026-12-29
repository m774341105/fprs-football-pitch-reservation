import React, { useEffect, useState } from 'react';
import { PhoneCall, QrCode, Wrench } from 'lucide-react';
import { apiClient, extractErrorMessage } from '../../shared/services/api';
import { Pitch, TimeSlot } from '../../shared/types';

export function OwnerSchedulePage() {
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [selectedPitchId, setSelectedPitchId] = useState<number | ''>('');
  const [date, setDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // TX-04 Offline Booking state
  const [offlineSlot, setOfflineSlot] = useState<TimeSlot | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [depositAmount, setDepositAmount] = useState(100);

  // TX-06 QR Check-In state
  const [qrToken, setQrToken] = useState('');

  // FR-11 Maintenance Blackout state
  const [maintStart, setMaintStart] = useState('16:00');
  const [maintEnd, setMaintEnd] = useState('18:00');
  const [maintReason, setMaintReason] = useState('صيانة العشب والإضاءة');

  const loadSlots = async (pitchId: number, targetDate: string) => {
    try {
      const { data } = await apiClient.get<{ slots: TimeSlot[] }>(`/pitches/${pitchId}/slots`, {
        params: { date: targetDate },
      });
      setSlots(data.slots);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  useEffect(() => {
    apiClient.get<Pitch[]>('/pitches/owner/my').then(({ data }) => {
      setPitches(data);
      if (data.length > 0) setSelectedPitchId(data[0].id);
    });
  }, []);

  useEffect(() => {
    if (selectedPitchId && date) loadSlots(Number(selectedPitchId), date);
  }, [selectedPitchId, date]);

  const handleOfflineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offlineSlot || !selectedPitchId) return;
    setError(null);
    setNotice(null);
    try {
      await apiClient.post('/bookings/offline', {
        pitchId: Number(selectedPitchId),
        slotIds: [offlineSlot.id],
        customerName,
        customerPhone,
        depositAmount: Number(depositAmount),
      });
      setOfflineSlot(null);
      setCustomerName('');
      setCustomerPhone('');
      setNotice('تم تسجيل الحجز اليدوي (أوفلاين) وحجب الساعة فوراً من التطبيق العام!');
      loadSlots(Number(selectedPitchId), date);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleQrCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      const { data } = await apiClient.post('/bookings/check-in', { qrToken: qrToken.trim() });
      setNotice(`✅ ${data.message} — كود الحجز: ${data.booking.bookingCode} (الحالة الآن: قيد اللعب IN_PLAY)`);
      setQrToken('');
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleMaintenanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPitchId) return;
    setError(null);
    setNotice(null);
    try {
      const { data } = await apiClient.post('/maintenance', {
        pitchId: Number(selectedPitchId),
        startDatetime: `${date}T${maintStart}:00.000Z`,
        endDatetime: `${date}T${maintEnd}:00.000Z`,
        maintenanceReason: maintReason,
      });
      setNotice(`تم إغلاق ${data.blockedSlotsCount} ساعة تحت بند الصيانة بنجاح.`);
      loadSlots(Number(selectedPitchId), date);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div className="container page">
      <h1 style={{ marginBottom: 6 }}>عمليات الملعب: الحجز الأوفلاين، مسح QR، والصيانة</h1>
      <p style={{ color: 'var(--ink-muted)', marginTop: 0, marginBottom: 20 }}>
        سجّل الحجوزات الهاتفية فوراً (FR-08)، تحقق من تذاكر اللاعبين عند البوابة (FR-07)، وجدول فترات الصيانة (FR-11).
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      {/* Pitch & Date Picker + Interactive Offline Slot Grid */}
      <div className="panel" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
          <select
            className="select"
            style={{ maxWidth: 320 }}
            value={selectedPitchId}
            onChange={(e) => setSelectedPitchId(Number(e.target.value))}
          >
            {pitches.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <input
            type="date"
            className="input num"
            style={{ width: 'auto' }}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <span style={{ fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
            اضغط على أي ساعة متاحة لتسجيل حجز هاتفي/يدوي مباشر:
          </span>
        </div>

        <div className="slot-grid">
          {slots.map((slot) => (
            <button
              key={slot.id}
              type="button"
              className={`slot-tile ${slot.status.toLowerCase()}`}
              disabled={slot.status !== 'AVAILABLE'}
              onClick={() => setOfflineSlot(slot)}
            >
              <strong className="num">{slot.startTime} - {slot.endTime}</strong>
              <span style={{ fontSize: '0.8rem' }}>{slot.status}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Two-Column Ops: QR Gate Check-In & Maintenance */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
        <div className="panel">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <QrCode size={20} color="#16a34a" />
            مسح تذكرة الـ QR عند البوابة (TX-06 / FR-07)
          </h3>
          <form onSubmit={handleQrCheckIn}>
            <div className="field">
              <label>رمز التذكرة المشفر (HMAC Token)</label>
              <input
                className="input num"
                placeholder="FPRS...."
                value={qrToken}
                onChange={(e) => setQrToken(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              تحقق من التذكرة وتأكيد الدخول
            </button>
          </form>
        </div>

        <div className="panel">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Wrench size={20} color="#dc2626" />
            جدولة الصيانة وإغلاق الساعات (FR-11 / UC-08)
          </h3>
          <form onSubmit={handleMaintenanceSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="field">
                <label>من الساعة</label>
                <input className="input num" value={maintStart} onChange={(e) => setMaintStart(e.target.value)} required />
              </div>
              <div className="field">
                <label>إلى الساعة</label>
                <input className="input num" value={maintEnd} onChange={(e) => setMaintEnd(e.target.value)} required />
              </div>
            </div>
            <div className="field">
              <label>سبب الإغلاق</label>
              <input className="input" value={maintReason} onChange={(e) => setMaintReason(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-danger" style={{ width: '100%' }}>
              إغلاق الساعات للصيانة
            </button>
          </form>
        </div>
      </div>

      {/* Offline Quick Booking Modal (TX-04) */}
      {offlineSlot && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <PhoneCall size={20} color="#0b3d2e" />
              تسجيل حجز يدوي سريع ({offlineSlot.startTime} - {offlineSlot.endTime})
            </h2>
            <form onSubmit={handleOfflineSubmit}>
              <div className="field">
                <label>اسم الزبون</label>
                <input className="input" value={customerName} onChange={(e) => setCustomerName(e.target.value)} required />
              </div>
              <div className="field">
                <label>رقم الجوال</label>
                <input className="input num" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="0501234567" required />
              </div>
              <div className="field">
                <label>العربون المستلم نقداً (ر.س)</label>
                <input type="number" min={0} className="input num" value={depositAmount} onChange={(e) => setDepositAmount(Number(e.target.value))} required />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>تأكيد الحجز وحجب الساعة فوراً</button>
                <button type="button" className="btn btn-outline" onClick={() => setOfflineSlot(null)}>إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
