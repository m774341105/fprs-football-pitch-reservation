import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, Star, XCircle } from 'lucide-react';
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
    setNotice('تم نسخ كود تذكرة الـ QR المشفر (يمكنك استخدامه في شاشة مسح البوابة لمالك الملعب).');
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
      <h1 style={{ marginBottom: 6 }}>حجوزاتي وتذاكر المباريات الرقمية (QR Match Pass)</h1>
      <p style={{ color: 'var(--ink-muted)', marginTop: 0, marginBottom: 20 }}>
        استعرض حجوزاتك القادمة والسابقة المؤرشفة، اعرض رمز الـ QR عند بوابة الملعب، أو قم بالإلغاء التلقائي.
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      {loading ? (
        <div className="panel">جاري تحميل حجوزاتك...</div>
      ) : bookings.length === 0 ? (
        <div className="panel">لا توجد لديك حجوزات حتى الآن. تصفح الملاعب واحجز مباراتك الأولى!</div>
      ) : (
        <div style={{ display: 'grid', gap: 18 }}>
          {bookings.map((b) => (
            <div key={b.id} className="qr-ticket">
              <div style={{ flex: 1, minWidth: 260 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 8 }}>
                  <h3 style={{ margin: 0 }}>{b.pitch?.name}</h3>
                  <StatusBadge status={b.bookingStatus} />
                  <StatusBadge status={b.bookingType} />
                </div>

                <div className="num" style={{ fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
                  كود الحجز: <strong>{b.bookingCode}</strong> • الإجمالي:{' '}
                  <strong>{Number(b.totalAmount)} ر.س</strong>
                </div>

                <div style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {b.bookingSlots?.map((bs) => (
                    <span key={bs.id} className="tag num">
                      {bs.slot.slotDate.slice(0, 10)} | {bs.slot.startTime} - {bs.slot.endTime}
                    </span>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
                  {b.bookingStatus === 'CONFIRMED' && (
                    <button type="button" className="btn btn-sm btn-danger" onClick={() => handleCancel(b.id)}>
                      <XCircle size={15} />
                      إلغاء الحجز واسترداد المبلغ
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
                      نسخ توكن QR للاختبار
                    </button>
                  )}
                </div>
              </div>

              {b.matchPass && b.matchPass.status !== 'CANCELLED' && (
                <div style={{ textAlign: 'center', background: '#fff', padding: 12, borderRadius: 12, border: '1px solid var(--line-subtle)' }}>
                  <QRCodeSVG value={b.matchPass.qrTokenEncrypted} size={112} fgColor="#0b3d2e" />
                  <div style={{ marginTop: 6 }}>
                    <StatusBadge status={b.matchPass.status} />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {reviewBookingId && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h2 style={{ marginBottom: 14 }}>تقييم الملعب (UC-09)</h2>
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
