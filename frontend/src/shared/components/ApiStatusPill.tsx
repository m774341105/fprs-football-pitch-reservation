import { useEffect, useState } from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import { apiClient } from '../services/api';

/**
 * Live Backend API connectivity indicator using GET /api/health.
 */
export function ApiStatusPill() {
  const [status, setStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  useEffect(() => {
    let mounted = true;
    apiClient
      .get('/health', { timeout: 4000 })
      .then(() => {
        if (mounted) setStatus('online');
      })
      .catch(() => {
        if (mounted) setStatus('offline');
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (status === 'checking') return null;

  return (
    <span
      className="num"
      title={status === 'online' ? 'Connected to NestJS Backend API' : 'Backend API unreachable'}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: '4px 10px',
        borderRadius: 999,
        fontSize: '0.74rem',
        fontWeight: 700,
        background: status === 'online' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(225, 29, 72, 0.22)',
        border: `1px solid ${status === 'online' ? 'rgba(110, 231, 183, 0.4)' : 'rgba(253, 164, 175, 0.4)'}`,
        color: status === 'online' ? '#a7f3d0' : '#fecdd3',
      }}
    >
      {status === 'online' ? <Wifi size={12} /> : <WifiOff size={12} />}
      {status === 'online' ? 'API متصل' : 'API غير متصل'}
    </span>
  );
}
