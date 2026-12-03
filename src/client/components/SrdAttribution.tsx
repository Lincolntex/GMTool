import { DAGGERHEART_ATTRIBUTION } from '../../shared/daggerheart';

/**
 * DPCGL attribution for the Daggerheart SRD content shown in the app.
 */
export function SrdAttribution({ className }: { className?: string }) {
  return (
    <p className={['srd-attribution', className].filter(Boolean).join(' ')}>
      {DAGGERHEART_ATTRIBUTION}
    </p>
  );
}
