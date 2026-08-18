import { useCallback, useEffect, useState } from 'react';
import type { Boss } from '../types';

const REFRESH_INTERVAL = 5 * 60 * 1000;
const CLOCK_INTERVAL = 1000;
const GENERIC_ERROR = 'Não foi possível atualizar os registros.';

export function useBossData() {
  const [bosses, setBosses] = useState<Boss[]>([]);
  const [now, setNow] = useState(Date.now());
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/bosses');
      const data = await response.json();
      if (!response.ok) throw new Error(data.erro || GENERIC_ERROR);
      setBosses(data.bosses || []);
      setUpdatedAt(data.updatedAt || Date.now());
      setError('');
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : GENERIC_ERROR);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const refreshTimer = window.setInterval(() => void refresh(), REFRESH_INTERVAL);
    const clockTimer = window.setInterval(() => setNow(Date.now()), CLOCK_INTERVAL);
    return () => {
      window.clearInterval(refreshTimer);
      window.clearInterval(clockTimer);
    };
  }, [refresh]);

  return { bosses, now, updatedAt, loading, error, refresh };
}
