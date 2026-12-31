import type { DaggerheartAdversary } from './types';

export function findAdversaryById(
  catalog: readonly DaggerheartAdversary[],
  id: string,
): DaggerheartAdversary | undefined {
  return catalog.find((adversary) => adversary.id === id);
}

export function filterAdversaries(
  catalog: readonly DaggerheartAdversary[],
  query: string,
  tier: number | 'all' = 'all',
): DaggerheartAdversary[] {
  const normalized = query.trim().toLowerCase();
  return catalog.filter((adversary) => {
    if (tier !== 'all' && adversary.tier !== tier) return false;
    if (!normalized) return true;
    return `${adversary.name} ${adversary.type} tier ${adversary.tier} ${adversary.id}`
      .toLowerCase()
      .includes(normalized);
  });
}
