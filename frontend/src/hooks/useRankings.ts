import { useState, useEffect, useCallback } from 'react';
import type { RankingData } from '../types';

export function useRankings(bossFilter = 'Todos', serverFilter = 'Todos') {
  const [data, setData] = useState<RankingData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRankings = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (bossFilter !== 'Todos') params.set('boss', bossFilter);
      if (serverFilter !== 'Todos') params.set('server', serverFilter);

      const res = await fetch(`/api/rankings?${params.toString()}`);
      if (!res.ok) throw new Error(`Falha ao carregar rankings (${res.status})`);
      const json: RankingData = await res.json();
      setData(json);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao buscar rankings');
    } finally {
      setLoading(false);
    }
  }, [bossFilter, serverFilter]);

  useEffect(() => {
    fetchRankings();
    const interval = setInterval(fetchRankings, 2 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchRankings]);

  return { data, loading, error, refresh: fetchRankings };
}
