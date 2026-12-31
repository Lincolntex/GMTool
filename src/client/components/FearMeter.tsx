import { Skull } from '@phosphor-icons/react';

export const FEAR_SLOTS = 12;

export function FearMeter({
  fear,
  canEdit = false,
  busy = false,
  onChange,
}: {
  fear: number;
  canEdit?: boolean;
  busy?: boolean;
  onChange?: (fear: number) => void;
}) {
  const numericFear = Number.isFinite(fear) ? fear : 0;
  const filled = Math.min(Math.max(Math.round(numericFear), 0), FEAR_SLOTS);
  return (
    <section
      className="fear-meter"
      aria-label={`Fear: ${filled} of ${FEAR_SLOTS} slots filled`}
    >
      <div className="fear-meter-head">
        <span className="fear-meter-label">
          <Skull size={14} weight="fill" aria-hidden="true" />
          Fear
        </span>
        <span className="fear-meter-count">
          {filled} / {FEAR_SLOTS}
        </span>
      </div>
      <div className="fear-slots" role="group" aria-label="Fear slots">
        {Array.from({ length: FEAR_SLOTS }, (_, index) => {
          const isFilled = index < filled;
          return (
            <button
              className={
                isFilled ? 'fear-slot is-filled' : 'fear-slot is-empty'
              }
              key={index}
              type="button"
              disabled={!canEdit || busy || !onChange}
              aria-label={`Fear slot ${index + 1}: ${
                isFilled ? 'filled' : 'empty'
              }`}
              aria-pressed={isFilled}
              title={
                canEdit
                  ? undefined
                  : 'Only the GM can change Fear.'
              }
              onClick={() =>
                onChange?.(isFilled ? index : index + 1)
              }
            >
              <Skull
                className="fear-slot-icon"
                size={18}
                weight={isFilled ? 'fill' : 'regular'}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}
