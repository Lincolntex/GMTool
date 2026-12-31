import type { ReactNode } from 'react';
import {
  Barbell,
  Feather,
  Heart,
  Shield,
  Star,
  ThumbsUp,
  type Icon as PhosphorIcon,
} from '@phosphor-icons/react';
import {
  equipmentFeatureInfo,
  type AppliedEquipmentModifier,
  type EquipmentEffects,
  type EquipmentModifierIcon,
  type EquipmentModifierStat,
} from '../../shared/daggerheart';

export type ModifierTone = 'buff' | 'debuff' | 'neutral';

const ICONS: Record<EquipmentModifierIcon, PhosphorIcon> = {
  feather: Feather,
  weight: Barbell,
  shield: Shield,
  heart: Heart,
  star: Star,
  'thumbs-up': ThumbsUp,
};

const STAT_LABELS: Record<EquipmentModifierStat, string> = {
  evasion: 'Evasion',
  armorScore: 'Armor Score',
  majorThreshold: 'Major threshold',
  severeThreshold: 'Severe threshold',
  hp: 'Hit Points',
  stress: 'Stress',
  experience: 'Experience',
  agility: 'Agility',
  strength: 'Strength',
  finesse: 'Finesse',
  instinct: 'Instinct',
  presence: 'Presence',
  knowledge: 'Knowledge',
};

export function toneForAmount(amount: number): ModifierTone {
  if (amount > 0) return 'buff';
  if (amount < 0) return 'debuff';
  return 'neutral';
}

export function ModifierIcon({
  icon,
  tone,
  label,
  size = 12,
}: {
  icon: EquipmentModifierIcon;
  tone: ModifierTone;
  label: string;
  size?: number;
}) {
  const Icon = ICONS[icon];
  return (
    <span
      className={`modifier-icon is-${tone}`}
      role="img"
      aria-label={label}
      title={label}
    >
      <Icon size={size} weight="bold" aria-hidden="true" />
    </span>
  );
}

/** Shows the same simple glyph(s) next to the equipment feature causing a modifier. */
export function EquipmentFeatureIcon({
  feature,
  size = 12,
}: {
  feature: string | null;
  size?: number;
}) {
  const info = equipmentFeatureInfo(feature);
  if (!info?.icon) return null;

  const tones: ModifierTone[] = info.modifiers.length
    ? Array.from(
        new Set(info.modifiers.map((modifier) => toneForAmount(modifier.amount))),
      )
    : ['neutral'];
  const label = info.description
    ? `${info.name}: ${info.description}`
    : info.name;

  return (
    <span className="equipment-feature-icons">
      {tones.map((tone) => (
        <ModifierIcon
          key={tone}
          icon={info.icon!}
          tone={tone}
          label={label}
          size={size}
        />
      ))}
    </span>
  );
}

interface ModifierGroup {
  key: string;
  icon: EquipmentModifierIcon;
  tone: ModifierTone;
  feature: string;
  amount: number;
  items: string[];
}

export function StatModifierIcons({
  effects,
  stats,
  size = 12,
}: {
  effects: EquipmentEffects;
  stats: EquipmentModifierStat[];
  size?: number;
}): ReactNode {
  const tracked = new Set<EquipmentModifierStat>(stats);
  const applications = effects.applications.filter(
    (application: AppliedEquipmentModifier) =>
      application.automated &&
      tracked.has(application.stat) &&
      application.amount !== 0,
  );
  if (applications.length === 0) return null;

  const groups = new Map<string, ModifierGroup>();
  for (const application of applications) {
    if (!application.icon) continue;
    const tone = toneForAmount(application.amount);
    const key = `${application.feature}:${application.icon}:${tone}`;
    const existing = groups.get(key);
    if (existing) {
      existing.amount += application.amount;
      if (!existing.items.includes(application.itemName)) {
        existing.items.push(application.itemName);
      }
    } else {
      groups.set(key, {
        key,
        icon: application.icon,
        tone,
        feature: application.feature,
        amount: application.amount,
        items: [application.itemName],
      });
    }
  }

  if (groups.size === 0) return null;
  const statLabel = stats.map((stat) => STAT_LABELS[stat]).join(' / ');

  return (
    <span className="stat-modifier-icons">
      {[...groups.values()].map((group) => (
        <ModifierIcon
          key={group.key}
          icon={group.icon}
          tone={group.tone}
          size={size}
          label={`${group.feature}: ${group.amount > 0 ? '+' : ''}${group.amount} ${statLabel} (${group.items.join(', ')})`}
        />
      ))}
    </span>
  );
}

/**
 * Shows the automated modifier symbols for one source (a feature or domain
 * card), similar to the icons shown on impacted stats.
 */
export function SourceModifierIcons({
  effects,
  itemId,
  feature,
  size = 12,
}: {
  effects?: EquipmentEffects;
  itemId?: string;
  feature?: string;
  size?: number;
}): ReactNode {
  if (!effects) return null;
  const applications = effects.applications.filter(
    (application: AppliedEquipmentModifier) =>
      application.automated &&
      application.amount !== 0 &&
      application.icon &&
      (!itemId || application.itemId === itemId) &&
      (!feature || application.feature === feature),
  );
  if (applications.length === 0) return null;

  const groups = new Map<
    string,
    {
      icon: EquipmentModifierIcon;
      tone: ModifierTone;
      feature: string;
      amount: number;
      stats: Set<string>;
      items: string[];
    }
  >();
  for (const application of applications) {
    const tone = toneForAmount(application.amount);
    const key = `${application.feature}:${application.icon}:${tone}`;
    const existing = groups.get(key);
    if (existing) {
      existing.amount += application.amount;
      existing.stats.add(STAT_LABELS[application.stat]);
      if (!existing.items.includes(application.itemName)) {
        existing.items.push(application.itemName);
      }
    } else {
      groups.set(key, {
        icon: application.icon!,
        tone,
        feature: application.feature,
        amount: application.amount,
        stats: new Set([STAT_LABELS[application.stat]]),
        items: [application.itemName],
      });
    }
  }

  return (
    <span className="stat-modifier-icons source-modifier-icons">
      {[...groups.entries()].map(([key, group]) => (
        <ModifierIcon
          key={key}
          icon={group.icon}
          tone={group.tone}
          size={size}
          label={`${group.feature}: ${group.amount > 0 ? '+' : ''}${group.amount} ${[...group.stats].join(' / ')} (${group.items.join(', ')})`}
        />
      ))}
    </span>
  );
}
