import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Lock,
  MapPin,
  Repeat,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { apiClient, extractErrorMessage } from '../../shared/services/api';
import { Booking, PaymentMethod, Pitch, TimeSlot } from '../../shared/types';
import { useAuth } from '../../shared/hooks/useAuth';
import { useI18n } from '../../shared/hooks/useI18n';
import { useCountdown } from '../../shared/hooks/useCountdown';

interface LockSession {
  booking: Booking;
  pricing: {
    subtotal: number;
    discountPercentage: number;
    discountAmount: number;
    totalAmount: number;
  };
  lockExpiresAt: string;
}

export function PitchDetailBookingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useI18n();

  const [pitch, setPitch] = useState<Pitch | null>(null);
  const [date, setDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [selectedSlotIds, setSelectedSlotIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [lockSession, setLockSession] = useState<LockSession | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('MADA');
  const [cardHolderName, setCardHolderName] = useState('');
  const [actionBusy, setActionBusy] = useState(false);

  const [showRecurring, setShowRecurring] = useState(false);
  const [recStartTime, setRecStartTime] = useState('20:00');
  const [recWeeks, setRecWeeks] = useState(4);

  const countdown = useCountdown(lockSession?.lockExpiresAt ?? null);

  const loadPitch = async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get<Pitch>(`/pitches/${id}`);
      setPitch(data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const loadSlots = async (targetDate: string) => {
    setSlotsLoading(true);
    setSelectedSlotIds([]);
    try {
      const { data } = await apiClient.get<{ slots: TimeSlot[] }>(`/pitches/${id}/slots`, {
        params: { date: targetDate },
      });
      setSlots(data.slots);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSlotsLoading(false);
    }
  };

  useEffect(() => {
    loadPitch();
  }, [id]);

  useEffect(() => {
    if (id && date) loadSlots(date);
  }, [id, date]);

  useEffect(() => {
    if (countdown.isExpired && lockSession) {
      setLockSession(null);
      setError('انتهت مهلة القفل المؤقت (5 دقائق) وتم تحرير جميع الساعات تلقائياً.');
      loadSlots(date);
    }
  }, [countdown.isExpired]);

  const toggleSlot = (slot: TimeSlot) => {
    if (slot.status !== 'AVAILABLE') return;
    setError(null);
    setSelectedSlotIds((prev) =>
      prev.includes(slot.id) ? prev.filter((x) => x !== slot.id) : [...prev, slot.id],
    );
  };

  const handleAtomicLock = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (selectedSlotIds.length === 0) {
      setError('اختر ساعة واحدة على الأقل (أو عدة ساعات متتالية) للمتابعة.');
      return;
    }
    setActionBusy(true);
    setError(null);
    try {
      const { data } = await apiClient.post<LockSession>('/bookings/lock', {
        pitchId: Number(id),
        slotIds: selectedSlotIds,
      });
      setLockSession(data);
      setCardHolderName(user.fullName);
      loadSlots(date);
    } catch (err) {
      setError(extractErrorMessage(err));
      loadSlots(date);
    } finally {
      setActionBusy(false);
    }
  };

  const handleReleaseLock = async () => {
    if (!lockSession) return;
    setActionBusy(true);
    try {
      await apiClient.post(`/bookings/${lockSession.booking.id}/release`);
      setLockSession(null);
      setSuccessMsg('تم فك القفل المؤقت وعادت جميع الساعات متاحة فوراً.');
      loadSlots(date);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setActionBusy(false);
    }
  };

  const handleConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lockSession) return;
    setActionBusy(true);
    setError(null);
    try {
      await apiClient.post(`/bookings/${lockSession.booking.id}/pay`, {
        paymentMethod,
        cardHolderName,
      });
      setLockSession(null);
      setSuccessMsg('تم تأكيد الدفع وإصدار تذكرة الـ QR المشفرة بنجاح! جاري نقلك إلى حجوزاتك...');
      setTimeout(() => navigate('/my-bookings'), 1200);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setActionBusy(false);
    }
  };

  const handleRecurringSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setActionBusy(true);
    setError(null);
    try {
      await apiClient.post('/bookings/recurring', {
        pitchId: Number(id),
        startDate: date,
        startTime: recStartTime,
        weeksCount: recWeeks,
        paymentMethod,
      });
      setShowRecurring(false);
      setSuccessMsg(`تم تثبيت الاشتراك الأسبوعي لمدة ${recWeeks} أسابيع وإصدار تذاكر الـ QR بنجاح!`);
      loadSlots(date);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setActionBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="container page">
        <div className="skeleton-card" style={{ height: 220 }} />
      </div>
    );
  }

  if (!pitch) {
    return (
      <div className="container page">
        <div className="alert alert-error">{error || 'الملعب غير موجود.'}</div>
      </div>
    );
  }

  const hourly = Number(pitch.hourlyPrice);
  const discPct = selectedSlotIds.length >= 2 ? Number(pitch.multiSlotDisc) : 0;
  const estSubtotal = hourly * selectedSlotIds.length;
  const estTotal = estSubtotal - (estSubtotal * discPct) / 100;

  return (
    <div className="container page">
      <div style={{ marginBottom: 14 }}>
        <Link to="/" className="btn btn-sm btn-outline">
          <ArrowRight size={15} />
          العودة إلى قائمة الملاعب
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      {/* Venue Banner Card */}
      <div className="panel" style={{ padding: 0, overflow: 'hidden', marginBottom: 22 }}>
        <div style={{ position: 'relative', height: 220, background: 'var(--stadium-night)' }}>
          <img
            src={
              pitch.imageUrl ||
              'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=1200&q=80'
            }
            alt={pitch.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.72 }}
          />
          <div className="pitch-media-scrim" />
          <div
            style={{
              position: 'absolute',
              insetInline: 24,
              bottom: 20,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: 14,
              color: '#fff',
            }}
          >
            <div>
              <span className="pitch-glass-chip" style={{ marginBottom: 8 }}>
                <Star size={13} fill="#fbbf24" color="#fbbf24" />
                {pitch.averageRating || 'جديد'} • {pitch.reviews?.length || 0} تقييم
              </span>
              <h1 style={{ color: '#fff', fontSize: 'clamp(1.4rem, 2.8vw, 2rem)' }}>{pitch.name}</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, opacity: 0.9, fontSize: '0.92rem' }}>
                <MapPin size={15} /> {pitch.city} — {pitch.address}
              </div>
            </div>

            <div
              style={{
                background: 'rgba(255,255,255,0.96)',
                color: 'var(--stadium-night)',
                padding: '10px 18px',
                borderRadius: 14,
                textAlign: 'center',
              }}
            >
              <div className="num" style={{ fontSize: '1.6rem', fontWeight: 800, lineHeight: 1 }}>
                {hourly} {t('sar')}
              </div>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
                لكل ساعة
              </div>
            </div>
          </div>
        </div>

        <div style={{ padding: '18px 24px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div className="meta-row">
            <span className="tag">{t(pitch.pitchSize)}</span>
            <span className="tag">
              {pitch.surfaceType === 'NATURAL' ? t('natural') : t('artificial')}
            </span>
            <span className="tag-neutral num">خصم ساعتين+: {Number(pitch.multiSlotDisc)}%</span>
            <span className="tag-neutral num">خصم الاشتراك الشهري: {Number(pitch.monthlyDisc)}%</span>
            {pitch.amenities?.map((am) => (
              <span key={am} className="tag-neutral">{am}</span>
            ))}
          </div>
          {pitch.description && (
            <p style={{ margin: '6px 0 0', color: 'var(--ink-muted)', width: '100%', fontSize: '0.92rem' }}>
              {pitch.description}
            </p>
          )}
        </div>
      </div>

      {/* Tactical Real-Time Availability Grid */}
      <div className="panel" style={{ marginBottom: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <h2>جدول الحصص اللحظي (FR-03 / FR-04)</h2>
            <p style={{ margin: '4px 0 0', color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
              اضغط على ساعة واحدة أو عدة ساعات متتالية لقفلها ذرياً لمدة 5 دقائق أثناء الدفع.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <label htmlFor="slot-date" style={{ fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Calendar size={16} color="#059669" /> التاريخ:
            </label>
            <input
              id="slot-date"
              type="date"
              className="input num"
              style={{ width: 'auto' }}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            {user?.role === 'PLAYER' && (
              <button type="button" className="btn btn-outline" onClick={() => setShowRecurring(true)}>
                <Repeat size={16} />
                اشتراك أسبوعي (FR-05)
              </button>
            )}
          </div>
        </div>

        <div className="meta-row" style={{ marginTop: 16 }}>
          <span className="badge badge-green">متاح للحجز</span>
          <span className="badge badge-amber">قيد الدفع (مقفل 5 دقائق)</span>
          <span className="badge badge-red">محجوز / أوفلاين</span>
          <span className="badge badge-indigo">اشتراك دوري</span>
          <span className="badge badge-slate">صيانة</span>
        </div>

        {slotsLoading ? (
          <p style={{ padding: 24, color: 'var(--ink-muted)' }}>جاري مزامنة الساعات من PostgreSQL...</p>
        ) : slots.length === 0 ? (
          <div className="alert alert-warning" style={{ marginTop: 16 }}>
            لا توجد حصص مولّدة لهذا التاريخ بعد. اختر تاريخاً آخر من التقويم.
          </div>
        ) : (
          <div className="slot-grid">
            {slots.map((slot) => {
              const isSelected = selectedSlotIds.includes(slot.id);
              const statusKey = slot.status.toLowerCase();
              const cls = isSelected ? 'selected' : statusKey;
              return (
                <button
                  key={slot.id}
                  type="button"
                  className={`slot-tile ${cls}`}
                  disabled={slot.status !== 'AVAILABLE'}
                  onClick={() => toggleSlot(slot)}
                >
                  <span className="num" style={{ fontWeight: 800, fontSize: '1.05rem', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    {isSelected ? <CheckCircle2 size={15} color="#34d399" /> : <Clock size={14} />}
                    {slot.startTime} – {slot.endTime}
                  </span>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, opacity: isSelected ? 0.95 : 0.85 }}>
                    {isSelected ? 'مختارة للحجز' : t(statusKey)}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {selectedSlotIds.length > 0 && (
          <div className="checkout-dock">
            <div>
              <div style={{ fontSize: '0.84rem', color: '#6ee7b7', fontWeight: 700 }}>
                ملخص الحجز المختار ({selectedSlotIds.length} ساعة متتالية)
              </div>
              <div className="num" style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: 2 }}>
                {estTotal.toFixed(2)} ر.س{' '}
                {discPct > 0 && (
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#a7f3d0' }}>
                    (وفرّت {discPct}% خصم ساعتين+)
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              style={{ padding: '12px 22px' }}
              disabled={actionBusy}
              onClick={handleAtomicLock}
            >
              <Lock size={16} />
              {actionBusy ? 'جاري تطبيق القفل الذري...' : 'قفل الساعات 5 دقائق والمتابعة للدفع'}
            </button>
          </div>
        )}
      </div>

      {/* Verified Player Reviews */}
      <div className="panel">
        <h3 style={{ marginBottom: 14 }}>تقييمات اللاعبين الموثّقة ({pitch.reviews?.length || 0})</h3>
        {!pitch.reviews || pitch.reviews.length === 0 ? (
          <p style={{ color: 'var(--ink-muted)', margin: 0 }}>لا توجد تقييمات مسجلة لهذا الملعب حتى الآن.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
            {pitch.reviews.map((rev) => (
              <div
                key={rev.id}
                style={{
                  padding: 16,
                  borderRadius: 12,
                  background: 'var(--surface-subtle)',
                  border: '1px solid var(--line-subtle)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <strong>{rev.player?.fullName || 'لاعب'}</strong>
                  <span className="num badge badge-amber">
                    <Star size={12} fill="#f59e0b" color="#f59e0b" /> {rev.rating} / 5
                  </span>
                </div>
                {rev.comment && <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.9rem' }}>{rev.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* TX-02 Payment Checkout Modal */}
      {lockSession && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '1.25rem' }}>
                <CreditCard size={20} color="#059669" />
                إتمام الدفع وتوليد تذكرة QR
              </h2>
              <span className="badge badge-amber timer" style={{ fontSize: '1rem', padding: '6px 12px' }}>
                {countdown.formatted}
              </span>
            </div>

            <div className="alert alert-warning">
              تم تطبيق القفل الذري (Atomic Lock) لمدة 5 دقائق. عند انتهاء العداد تُفك جميع الساعات فوراً.
            </div>

            <div className="panel" style={{ marginBottom: 16, background: 'var(--surface-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>كود الحجز:</span>
                <strong className="num">{lockSession.booking.bookingCode}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
                <span>قبل الخصم:</span>
                <span className="num">{lockSession.pricing.subtotal} ر.س</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, color: 'var(--turf-signal)' }}>
                <span>الخصم ({lockSession.pricing.discountPercentage}%):</span>
                <span className="num">-{lockSession.pricing.discountAmount} ر.س</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--line-subtle)', fontSize: '1.15rem' }}>
                <strong>الإجمالي المستحق:</strong>
                <strong className="num" style={{ color: 'var(--stadium-night)' }}>
                  {lockSession.pricing.totalAmount} ر.س
                </strong>
              </div>
            </div>

            <form onSubmit={handleConfirmPayment}>
              <div className="field">
                <label>وسيلة الدفع الإلكتروني</label>
                <select
                  className="select"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                >
                  <option value="MADA">بطاقة مدى (MADA)</option>
                  <option value="CARD">بطاقة ائتمان (Visa / MasterCard)</option>
                  <option value="QR_PAY">مسح QR الدفع البنكي</option>
                </select>
              </div>
              <div className="field">
                <label>اسم صاحب البطاقة</label>
                <input
                  className="input"
                  value={cardHolderName}
                  onChange={(e) => setCardHolderName(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={actionBusy}>
                  <ShieldCheck size={16} />
                  {actionBusy ? 'جاري التفويض...' : 'تأكيد الدفع وإصدار تذكرة QR'}
                </button>
                <button type="button" className="btn btn-outline" onClick={handleReleaseLock} disabled={actionBusy}>
                  إلغاء وفك القفل
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TX-03 Weekly Recurring Modal */}
      {showRecurring && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h2 style={{ marginBottom: 8 }}>تثبيت اشتراك أسبوعي دوري (TX-03)</h2>
            <p style={{ color: 'var(--ink-muted)', marginTop: 0, fontSize: '0.9rem' }}>
              ثبّت نفس اليوم والساعة لمدة 4 أسابيع متتالية دفعة واحدة بعزل SERIALIZABLE وخصم ({Number(pitch.monthlyDisc)}%).
            </p>
            <form onSubmit={handleRecurringSubmit}>
              <div className="field">
                <label>تاريخ أول أسبوع</label>
                <input type="date" className="input num" value={date} onChange={(e) => setDate(e.target.value)} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="field">
                  <label>الساعة الثابتة</label>
                  <select className="select num" value={recStartTime} onChange={(e) => setRecStartTime(e.target.value)}>
                    {['16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00'].map((h) => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>عدد الأسابيع</label>
                  <input type="number" min={2} max={8} className="input num" value={recWeeks} onChange={(e) => setRecWeeks(Number(e.target.value))} />
                </div>
              </div>
              <div className="field">
                <label>وسيلة الدفع</label>
                <select className="select" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}>
                  <option value="MADA">مدى (MADA)</option>
                  <option value="CARD">بطاقة ائتمان</option>
                  <option value="QR_PAY">QR الدفع البنكي</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={actionBusy}>
                  {actionBusy ? 'جاري التثبيت...' : 'تأكيد الاشتراك وإصدار 4 تذاكر QR'}
                </button>
                <button type="button" className="btn btn-outline" onClick={() => setShowRecurring(false)}>
                  إغلاق
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
