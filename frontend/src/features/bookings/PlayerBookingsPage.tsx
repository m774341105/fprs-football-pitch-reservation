import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CalendarDays, Copy, MapPin, ShieldCheck, Star, Ticket, XCircle } from 'lucide-react';
import { apiClient, extractErrorMessage } from '../../shared/services/api';
import { Booking } from '../../shared/types';
import { StatusBadge } from '../../shared/components/StatusBadge';

export function PlayerBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [reviewBookingId, setReviewBookingId] = useState<number | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const loadBookings = async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get<Booking[]>('/bookings/my');
      setBookings(data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (bookingId: number) => {
    if (!window.confirm('هل أنت متأكد من إلغاء الحجز؟ سيتم تطبيق سياسة الاسترداد التلقائي (100% > 12س، 50% > 4س).')) {
      return;
    }
    setError(null);
    setNotice(null);
    try {
      const { data } = await apiClient.post(`/bookings/${bookingId}/cancel`, {
        reason: 'إلغاء من قبل اللاعب عبر المنصة',
      });
      setNotice(
        `تم إلغاء الحجز وتحرير الساعات فوراً. نسبة الاسترداد: ${data.refund.refundPercentage}% (${data.refund.refundAmount} ر.س).`,
      );
      loadBookings();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleCopyQr = async (token: string) => {
    await navigator.clipboard.writeText(token);
    setNotice('تم نسخ توكن تذكرة الـ QR المشفر (جاهز للاختبار في شاشة مسح البوابة لمالك الملعب).');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBookingId) return;
    try {
      await apiClient.post('/reviews', { bookingId: reviewBookingId, rating, comment });
      setReviewBookingId(null);
      setComment('');
      setNotice('شكراً لك! تم حفظ تقييمك للملعب بنجاح.');
      loadBookings();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div className="container page">
      <div className="page-header">
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Ticket size={26} color="#059669" />
            حجوزاتي وتذاكر المباريات الرقمية (QR Match Pass)
          </h1>
          <p className="page-subtitle">
            أبرز رمز الـ QR المشفّر عند بوابة الملعب للتأكيد الفوري، أو أدر حجوزاتك وتقييماتك وسجلك المؤرشف.
          </p>
        </div>
        <span className="badge badge-green num" style={{ fontSize: '0.88rem', padding: '7px 14px' }}>
          إجمالي السجلات: {bookings.length}
        </span>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      {loading ? (
        <div className="panel">جاري تحميل حجوزاتك وتذاكرك الرقمية...</div>
      ) : bookings.length === 0 ? (
        <div className="panel" style={{ textAlign: 'center', padding: 48 }}>
          <CalendarDays size={36} color="#5c736a" />
          <h3 style={{ marginTop: 12 }}>لا توجد لديك حجوزات بعد</h3>
          <p style={{ color: 'var(--ink-muted)' }}>اختر ملعبك المفضل واحجز مباراتك القادمة في أقل من دقيقة.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 20 }}>
          {bookings.map((b) => (
            <article key={b.id} className="qr-ticket">
              <div className="qr-ticket-main">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: '1.2rem' }}>{b.pitch?.name}</h3>
                    <StatusBadge status={b.bookingStatus} />
                    <StatusBadge status={b.bookingType} />
                  </div>
                  <span className="num" style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--stadium-night)' }}>
                    {Number(b.totalAmount)} ر.س
                  </span>
                </div>

                <div className="meta-row">
                  <MapPin size={14} color="#059669" />
                  <span>{b.pitch?.city}{b.pitch?.address ? ` — ${b.pitch.address}` : ''}</span>
                  <span>•</span>
                  <span className="num">كود الحجز: <strong>{b.bookingCode}</strong></span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                  {b.bookingSlots?.map((bs) => (
                    <span key={bs.id} className="tag num">
                      {bs.slot.slotDate.slice(0, 10)} | {bs.slot.startTime} – {bs.slot.endTime}
                    </span>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 'auto', paddingTop: 12, flexWrap: 'wrap' }}>
                  {b.bookingStatus === 'CONFIRMED' && (
                    <button type="button" className="btn btn-sm btn-danger" onClick={() => handleCancel(b.id)}>
                      <XCircle size={15} />
                      إلغاء الحجز والاسترداد
                    </button>
                  )}

                  {(b.bookingStatus === 'CONFIRMED' || b.bookingStatus === 'COMPLETED') && !b.review && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      onClick={() => setReviewBookingId(b.id)}
                    >
                      <Star size={15} />
                      تقييم الملعب
                    </button>
                  )}

                  {b.matchPass && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      onClick={() => handleCopyQr(b.matchPass!.qrTokenEncrypted)}
                    >
                      <Copy size={14} />
                      نسخ توكن HMAC QR
                    </button>
                  )}
                </div>
              </div>

              <div className="qr-ticket-stub">
                {b.matchPass && b.matchPass.status !== 'CANCELLED' ? (
                  <>
                    <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#6ee7b7', display: 'flex', alignItems: 'center', gap: 5 }}>
                      <ShieldCheck size={14} />
                      تذكرة دخول مشفرة
                    </div>
                    <div className="qr-frame">
                      <QRCodeSVG value={b.matchPass.qrTokenEncrypted} size={114} fgColor="#06281e" />
                    </div>
                    <StatusBadge status={b.matchPass.status} />
                  </>
                ) : (
                  <div style={{ textAlign: 'center', opacity: 0.75, fontSize: '0.84rem' }}>
                    التذكرة غير نشطة
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {reviewBookingId && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h2 style={{ marginBottom: 14 }}>تقييم تجربتك في الملعب (UC-09)</h2>
            <form onSubmit={handleReviewSubmit}>
              <div className="field">
                <label>التقييم (من 1 إلى 5 نجوم)</label>
                <select className="select" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{n} نجوم</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>ملاحظاتك حول الملعب</label>
                <textarea
                  className="textarea"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="جودة العشب، الإضاءة، التنظيم..."
                />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>حفظ التقييم</button>
                <button type="button" className="btn btn-outline" onClick={() => setReviewBookingId(null)}>إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
