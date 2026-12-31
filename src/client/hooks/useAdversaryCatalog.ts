import { useEffect, useState } from 'react';
import type { DaggerheartAdversary } from '../../shared/adversaries/types';
import { loadAdversaryCatalog } from '../lib/adversaryCatalog';

export interface AdversaryCatalogState {
  catalog: DaggerheartAdversary[] | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
}

export function useAdversaryCatalog(enabled = true): AdversaryCatalogState {
  const [catalog, setCatalog] = useState<DaggerheartAdversary[] | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    loadAdversaryCatalog()
      .then((loaded) => {
        if (cancelled) return;
        setCatalog(loaded);
        setLoading(false);
      })
      .catch((loadError: unknown) => {
        if (cancelled) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Could not load the adversary catalog.',
        );
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, attempt]);

  return {
    catalog,
    loading,
    error,
    retry: () => setAttempt((current) => current + 1),
  };
}
