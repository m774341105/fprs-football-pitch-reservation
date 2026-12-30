import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Search, Star, Clock, Filter, ArrowLeft, ShieldCheck, Sparkles } from 'lucide-react';
import { apiClient, extractErrorMessage } from '../../shared/services/api';
import { Pitch } from '../../shared/types';
import { useI18n } from '../../shared/hooks/useI18n';

export function PitchesExplorePage() {
  const { t, locale } = useI18n();
  const isAr = locale === 'ar';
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

  const resetFilters = () => {
    setSearch('');
    setCity('');
    setSurfaceType('');
    setPitchSize('');
    setMaxPrice('');
    setTimeout(() => fetchPitches(), 0);
  };

  return (
    <div className="container page">
      {/* Architectural Stadium Pitch Hero */}
      <section className="hero-pitch">
        <svg className="hero-pitch-lines" viewBox="0 0 1200 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect x="24" y="24" width="1152" height="312" fill="none" stroke="#ffffff" strokeWidth="2.5" rx="8" />
          <line x1="600" y1="24" x2="600" y2="336" stroke="#ffffff" strokeWidth="2.5" />
          <circle cx="600" cy="180" r="78" fill="none" stroke="#ffffff" strokeWidth="2.5" />
          <circle cx="600" cy="180" r="6" fill="#ffffff" />
          <rect x="24" y="88" width="150" height="184" fill="none" stroke="#ffffff" strokeWidth="2.5" />
          <rect x="1026" y="88" width="150" height="184" fill="none" stroke="#ffffff" strokeWidth="2.5" />
        </svg>

        <div className="hero-top">
          <div>
            <span className="hero-live-pill">
              <span className="live-dot" />
              {isAr ? 'مزامنة لحظية 100% — قفل ذري لمنع التضارب' : '100% Real-Time Sync — Zero Double Booking'}
            </span>
            <h1>
              {isAr
                ? 'احجز ملعب مباراتك القادمة في أقل من 60 ثانية'
                : 'Book Your Next Football Pitch in Under 60 Seconds'}
            </h1>
            <p>
              {isAr
                ? 'تصفح الملاعب المعتمدة، افحص الساعات الشاغرة لحظياً، اقفل ساعتين متتاليتين بخصم تلقائي، أو ثبّت اشتراك فريقك الشهري مع تذكرة QR مشفرة.'
                : 'Browse verified pitches, inspect live hourly slots, lock consecutive hours with 5-min atomic checkout, and receive encrypted HMAC QR passes.'}
            </p>
          </div>

          <div className="hero-metrics">
            <div className="hero-metric-box">
              <div className="hero-metric-val num">&lt; 60s</div>
              <div className="hero-metric-lbl">{isAr ? 'سرعة الحجز' : 'Booking Time'}</div>
            </div>
            <div className="hero-metric-box">
              <div className="hero-metric-val num">0%</div>
              <div className="hero-metric-lbl">{isAr ? 'تضارب مواعيد' : 'Double Booking'}</div>
            </div>
            <div className="hero-metric-box">
              <div className="hero-metric-val num">5 min</div>
              <div className="hero-metric-lbl">{isAr ? 'قفل ذري آمن' : 'Atomic Hold'}</div>
            </div>
          </div>
        </div>

        <form className="filter-bar" onSubmit={handleFilterSubmit}>
          <input
            className="input"
            placeholder={isAr ? 'ابحث باسم الملعب أو الحي...' : 'Search by pitch or district...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="select" value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">{isAr ? 'كل المدن' : 'All Cities'}</option>
            <option value="الرياض">الرياض</option>
            <option value="جدة">جدة</option>
            <option value="الدمام">الدمام</option>
          </select>
          <select
            className="select"
            value={surfaceType}
            onChange={(e) => setSurfaceType(e.target.value)}
          >
            <option value="">{isAr ? 'نوع العشب' : 'Surface'}</option>
            <option value="ARTIFICIAL">{t('artificial')}</option>
            <option value="NATURAL">{t('natural')}</option>
          </select>
          <select
            className="select"
            value={pitchSize}
            onChange={(e) => setPitchSize(e.target.value)}
          >
            <option value="">{isAr ? 'حجم الملعب' : 'Size'}</option>
            <option value="FIVE_V_FIVE">{t('FIVE_V_FIVE')}</option>
            <option value="SEVEN_V_SEVEN">{t('SEVEN_V_SEVEN')}</option>
            <option value="ELEVEN_V_ELEVEN">{t('ELEVEN_V_ELEVEN')}</option>
          </select>
          <input
            className="input num"
            type="number"
            min="50"
            placeholder={isAr ? 'الحد الأقصى (ر.س)' : 'Max Price (SAR)'}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            <Search size={16} />
            {isAr ? 'بحث وتصفية' : 'Filter'}
          </button>
        </form>
      </section>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <h2 style={{ fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={19} color="#059669" />
          {isAr ? `الملاعب المعتمدة المتاحة (${pitches.length})` : `Approved Pitches (${pitches.length})`}
        </h2>
        {(search || city || surfaceType || pitchSize || maxPrice) && (
          <button type="button" className="btn btn-sm btn-outline" onClick={resetFilters}>
            {isAr ? 'إعادة ضبط الفلاتر' : 'Reset Filters'}
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="skeleton-grid">
          {[1, 2, 3].map((n) => (
            <div key={n} className="skeleton-card" />
          ))}
        </div>
      ) : pitches.length === 0 ? (
        <div className="panel" style={{ textAlign: 'center', padding: 48, marginTop: 18 }}>
          <Filter size={34} color="#5c736a" />
          <h3 style={{ marginTop: 12 }}>
            {isAr ? 'لا توجد ملاعب مطابقة لمعايير التصفية الحالية' : 'No pitches match these filters'}
          </h3>
          <p style={{ color: 'var(--ink-muted)', marginBottom: 18 }}>
            {isAr
              ? 'جرّب توسيع السعر الأقصى أو اختيار جميع المدن لاستعراض كافة الملاعب المعتمدة.'
              : 'Try broadening your max price or city filter to see all approved venues.'}
          </p>
          <button type="button" className="btn btn-primary" onClick={resetFilters}>
            {isAr ? 'عرض جميع الملاعب' : 'Show All Pitches'}
          </button>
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
                <div className="pitch-media-scrim" />

                <div className="pitch-top-badges">
                  <span className="pitch-glass-chip">
                    <ShieldCheck size={13} color="#34d399" />
                    {t(pitch.pitchSize)}
                  </span>
                  <span className="pitch-glass-chip num">
                    <Star size={13} fill="#fbbf24" color="#fbbf24" />
                    {pitch.averageRating ? pitch.averageRating : isAr ? 'جديد' : 'New'}
                  </span>
                </div>

                <span className="pitch-price-tag num">
                  {Number(pitch.hourlyPrice)} {t('perHour')}
                </span>
              </div>

              <div className="pitch-body">
                <h3 className="pitch-title">{pitch.name}</h3>

                <div className="meta-row">
                  <MapPin size={14} color="#059669" />
                  <span>
                    {pitch.city} — {pitch.address}
                  </span>
                </div>

                <div className="meta-row">
                  <span className="tag">
                    {pitch.surfaceType === 'NATURAL' ? t('natural') : t('artificial')}
                  </span>
                  <span className="tag-neutral num">
                    <Clock size={12} style={{ verticalAlign: 'middle', marginInlineEnd: 4 }} />
                    {pitch.openTime} – {pitch.closeTime}
                  </span>
                  <span className="tag-neutral num">
                    {isAr ? `خصم ساعتين ${Number(pitch.multiSlotDisc)}%` : `${Number(pitch.multiSlotDisc)}% multi-hr`}
                  </span>
                </div>

                {pitch.amenities && pitch.amenities.length > 0 && (
                  <div className="meta-row">
                    {pitch.amenities.slice(0, 3).map((item) => (
                      <span key={item} className="tag-neutral">
                        {item}
                      </span>
                    ))}
                  </div>
                )}

                <div style={{ marginTop: 'auto', paddingTop: 12 }}>
                  <Link to={`/pitches/${pitch.id}`} className="btn btn-dark" style={{ width: '100%' }}>
                    {isAr ? 'فحص الساعات اللحظية والحجز' : 'Inspect Live Slots & Book'}
                    <ArrowLeft size={16} />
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
