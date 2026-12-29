import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Search, Star, Clock, Filter } from 'lucide-react';
import { apiClient, extractErrorMessage } from '../../shared/services/api';
import { Pitch } from '../../shared/types';
import { useI18n } from '../../shared/hooks/useI18n';

export function PitchesExplorePage() {
  const { t } = useI18n();
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [surfaceType, setSurfaceType] = useState('');
  const [pitchSize, setPitchSize] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const fetchPitches = async () => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string> = {};
      if (search.trim()) params.search = search.trim();
      if (city) params.city = city;
      if (surfaceType) params.surfaceType = surfaceType;
      if (pitchSize) params.pitchSize = pitchSize;
      if (maxPrice) params.maxPrice = maxPrice;

      const { data } = await apiClient.get<Pitch[]>('/pitches', { params });
      setPitches(data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPitches();
  }, []);

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPitches();
  };

  return (
    <div className="container page">
      <section className="hero-pitch">
        <h1>احجز ملعبك في أقل من 60 ثانية بدون تضارب مواعيد</h1>
        <p>
          تصفح الملاعب المعتمدة، افحص الساعات الشاغرة لحظياً، اقفل عدة ساعات متتالية بمهلة 5 دقائق
          للدفع، أو ثبّت اشتراك فريقك الأسبوعي واحصل على تذكرة QR مشفرة فوراً.
        </p>

        <form className="filter-bar" onSubmit={handleFilterSubmit}>
          <input
            className="input"
            placeholder="ابحث باسم الملعب أو الحي..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="select" value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">كل المدن</option>
            <option value="الرياض">الرياض</option>
            <option value="جدة">جدة</option>
            <option value="الدمام">الدمام</option>
          </select>
          <select
            className="select"
            value={surfaceType}
            onChange={(e) => setSurfaceType(e.target.value)}
          >
            <option value="">نوع العشب</option>
            <option value="ARTIFICIAL">{t('artificial')}</option>
            <option value="NATURAL">{t('natural')}</option>
          </select>
          <select
            className="select"
            value={pitchSize}
            onChange={(e) => setPitchSize(e.target.value)}
          >
            <option value="">حجم الملعب</option>
            <option value="FIVE_V_FIVE">{t('FIVE_V_FIVE')}</option>
            <option value="SEVEN_V_SEVEN">{t('SEVEN_V_SEVEN')}</option>
            <option value="ELEVEN_V_ELEVEN">{t('ELEVEN_V_ELEVEN')}</option>
          </select>
          <input
            className="input num"
            type="number"
            min="50"
            placeholder="السعر الأقصى (ر.س)"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            <Search size={16} />
            تصفية
          </button>
        </form>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="panel">جاري تحميل الملاعب المعتمدة من قاعدة البيانات...</div>
      ) : pitches.length === 0 ? (
        <div className="panel" style={{ textAlign: 'center', padding: 40 }}>
          <Filter size={32} color="#64748b" />
          <h3 style={{ marginTop: 10 }}>لا توجد ملاعب مطابقة لمعايير التصفية</h3>
          <p style={{ color: 'var(--ink-muted)' }}>
            جرّب توسيع نطاق السعر أو اختيار مدينة أخرى لعرض الملاعب المتاحة.
          </p>
        </div>
      ) : (
        <div className="grid-pitches">
          {pitches.map((pitch) => (
            <article key={pitch.id} className="pitch-card">
              <div className="pitch-media">
                <img
                  src={
                    pitch.imageUrl ||
                    'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=1000&q=80'
                  }
                  alt={pitch.name}
                />
                <span className="pitch-price-tag num">
                  {Number(pitch.hourlyPrice)} {t('perHour')}
                </span>
              </div>

              <div className="pitch-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 8 }}>
                  <h3>{pitch.name}</h3>
                  <span className="num" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700, color: '#b45309' }}>
                    <Star size={15} fill="#f59e0b" color="#f59e0b" />
                    {pitch.averageRating || 'جديد'}
                  </span>
                </div>

                <div className="meta-row">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={14} /> {pitch.city} — {pitch.address}
                  </span>
                </div>

                <div className="meta-row">
                  <span className="tag">{t(pitch.pitchSize)}</span>
                  <span className="tag">
                    {pitch.surfaceType === 'NATURAL' ? t('natural') : t('artificial')}
                  </span>
                  <span className="tag num">
                    <Clock size={12} style={{ verticalAlign: 'middle', marginInlineEnd: 4 }} />
                    {pitch.openTime} - {pitch.closeTime}
                  </span>
                </div>

                <div style={{ marginTop: 'auto', paddingTop: 10 }}>
                  <Link
                    to={`/pitches/${pitch.id}`}
                    className="btn btn-dark"
                    style={{ width: '100%' }}
                  >
                    فحص الجدول اللحظي والحجز
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
