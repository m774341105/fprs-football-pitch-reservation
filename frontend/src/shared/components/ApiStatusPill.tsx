import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, Wifi, WifiOff } from 'lucide-react';
import { apiClient } from '../services/api';

/**
 * Live Backend API connectivity indicator using GET /api/health.
 * Supports cloud cold-start wake-up retries (e.g. Render Free Tier) and click-to-recheck.
 */
export function ApiStatusPill() {
  const [status, setStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const retryCountRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const checkHealth = useCallback(async (isManual = false) => {
    if (isManual) {
      retryCountRef.current = 0;
      setStatus('checking');
    }
    try {
      await apiClient.get('/health', { timeout: 20000 });
      retryCountRef.current = 0;
      setStatus('online');
    } catch {
      if (retryCountRef.current < 4) {
        retryCountRef.current += 1;
        setStatus('checking');
        timerRef.current = window.setTimeout(() => {
          void checkHealth(false);
        }, 4000);
      } else {
        setStatus('offline');
      }
    }
  }, []);

  useEffect(() => {
    void checkHealth(false);
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [checkHealth]);

  const isOnline = status === 'online';
  const isChecking = status === 'checking';

  const bg = isOnline
    ? 'rgba(16, 185, 129, 0.2)'
    : isChecking
      ? 'rgba(245, 158, 11, 0.2)'
      : 'rgba(225, 29, 72, 0.22)';
  const border = isOnline
    ? 'rgba(110, 231, 183, 0.4)'
    : isChecking
      ? 'rgba(252, 211, 77, 0.45)'
      : 'rgba(253, 164, 175, 0.4)';
  const color = isOnline ? '#a7f3d0' : isChecking ? '#fde68a' : '#fecdd3';

  return (
    <button
      type="button"
      onClick={() => void checkHealth(true)}
      className="num"
      title={
        isOnline
          ? 'متصل بخادم NestJS Backend API — اضغط لإعادة الفحص'
          : isChecking
            ? 'جاري الاتصال وإيقاظ الخادم السحابي...'
            : 'تعذّر الاتصال بالخادم — اضغط لإعادة المحاولة'
      }
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: '4px 10px',
        borderRadius: 999,
        fontSize: '0.74rem',
        fontWeight: 700,
        background: bg,
        border: `1px solid ${border}`,
        color,
        cursor: 'pointer',
      }}
    >
      {isOnline ? (
        <Wifi size={12} />
      ) : isChecking ? (
        <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} />
      ) : (
        <WifiOff size={12} />
      )}
      {isOnline ? 'API متصل' : isChecking ? 'جاري الاتصال...' : 'API غير متصل (إعادة)'}
    </button>
  );
}
