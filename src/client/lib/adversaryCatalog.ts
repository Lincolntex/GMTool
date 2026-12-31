import type { DaggerheartAdversary } from '../../shared/adversaries/types';

let catalogPromise: Promise<DaggerheartAdversary[]> | null = null;

/**
 * Loads the SRD adversary catalog as a separate code-split chunk. The chunk is
 * GM-only, so player session shells never download it.
 */
export function loadAdversaryCatalog(): Promise<DaggerheartAdversary[]> {
  if (!catalogPromise) {
    catalogPromise = import('../../shared/adversaries/data')
      .then((module) => module.DAGGERHEART_ADVERSARIES)
      .catch((error: unknown) => {
        catalogPromise = null;
        throw error;
      });
  }
  return catalogPromise;
}

export function prefetchAdversaryCatalog(): void {
  void loadAdversaryCatalog().catch(() => {
    // The picker/sheet will show a retry state if the prefetch fails.
  });
}
