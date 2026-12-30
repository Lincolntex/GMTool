import type { ReactNode } from 'react';
import {
  armorDefinitionForEquipped,
  findArmorByName,
  findWeaponByName,
  weaponDamageWithProficiency,
  weaponDefinitionForSlot,
} from '../../shared/daggerheart';
import type {
  CharacterEquipment,
  CharacterTrait,
  DaggerheartArmor,
  DaggerheartWeapon,
  EquippedItems,
  WeaponBurden,
  WeaponDamageType,
} from '../../shared/daggerheart/types';
import { EquipmentFeatureIcon } from './ModifierIcon';

const TRAIT_LABELS: Record<CharacterTrait, string> = {
  agility: 'Agility',
  strength: 'Strength',
  finesse: 'Finesse',
  instinct: 'Instinct',
  presence: 'Presence',
  knowledge: 'Knowledge',
};

const DAMAGE_TYPE_LABELS: Record<WeaponDamageType, string> = {
  physical: 'Physical',
  magic: 'Magic',
  'physical-or-magic': 'Physical / Magic',
};

const BURDEN_LABELS: Record<WeaponBurden, string> = {
  'one-handed': 'One-Handed',
  'two-handed': 'Two-Handed',
};

function evadeModifierLabel(modifier: number): string {
  return modifier > 0 ? `+${modifier}` : String(modifier);
}

export function DamageThresholds({
  major,
  severe,
  level,
  compact = false,
  modifiers,
}: {
  major: number;
  severe: number;
  level?: number;
  compact?: boolean;
  modifiers?: ReactNode;
}) {
  const minorRange = `0–${Math.max(major - 1, 0)}`;
  const majorRange = `${major}–${Math.max(severe - 1, major)}`;
  const severeRange = `${severe}+`;
  const ariaLabel = `Damage thresholds: Minor ${minorRange}, Major ${majorRange}, Severe ${severeRange}`;

  if (compact) {
    return (
      <span className="damage-thresholds-compact" aria-label={ariaLabel}>
        <span className="header-label damage-thresholds-label">
          Damage thresholds {modifiers}
        </span>
        <span className="damage-threshold-mini is-minor">
          <small>Minor</small>
          <strong>{minorRange}</strong>
        </span>
        <span className="damage-threshold-mini is-major">
          <small>Major</small>
          <strong>{majorRange}</strong>
        </span>
        <span className="damage-threshold-mini is-severe">
          <small>Severe</small>
          <strong>{severeRange}</strong>
        </span>
      </span>
    );
  }

  return (
    <div className="damage-thresholds" aria-label={ariaLabel}>
      <div className="damage-thresholds-head">
        <span className="vital-label damage-thresholds-label">
          Damage thresholds {modifiers}
        </span>
        {typeof level === 'number' ? (
          <span className="damage-thresholds-note">
            Includes level +{level}
          </span>
        ) : null}
      </div>
      <div className="damage-threshold-track">
        <div className="damage-threshold-segment is-minor">
          <span className="damage-threshold-banner">
            <strong>Minor damage</strong>
            <small>{minorRange}</small>
          </span>
          <span className="damage-threshold-caption">Mark 1 HP</span>
        </div>
        <span className="damage-threshold-arrow" aria-hidden="true" />
        <div className="damage-threshold-segment is-major">
          <span className="damage-threshold-banner">
            <strong>Major damage</strong>
            <small>{majorRange}</small>
          </span>
          <span className="damage-threshold-caption">Mark 2 HP</span>
        </div>
        <span className="damage-threshold-arrow" aria-hidden="true" />
        <div className="damage-threshold-segment is-severe">
          <span className="damage-threshold-banner">
            <strong>Severe damage</strong>
            <small>{severeRange}</small>
          </span>
          <span className="damage-threshold-caption">Mark 3 HP</span>
        </div>
      </div>
    </div>
  );
}

function EquipmentChip({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <span className="equipment-stat-chip">
      <small>{label}</small>
      <strong>{value}</strong>
    </span>
  );
}

function EquipmentFeature({ feature }: { feature: string | null }) {
  if (!feature) return null;
  return (
    <p className="equipment-feature">
      <EquipmentFeatureIcon feature={feature} />
      <span>{feature}</span>
    </p>
  );
}

function WeaponEquipmentItem({
  kind,
  name,
  weapon,
  proficiency,
}: {
  kind: string;
  name: string;
  weapon: DaggerheartWeapon | undefined;
  proficiency: number;
}) {
  const displayName = name || weapon?.name || 'None';

  return (
    <li className="equipment-item">
      <div className="equipment-item-head">
        <span className="equipment-item-kind">{kind}</span>
        <strong className="equipment-item-name">{displayName}</strong>
      </div>
      {weapon ? (
        <>
          <div className="equipment-stat-row">
            <EquipmentChip label="Tier" value={weapon.tier} />
            <EquipmentChip
              label="Trait"
              value={TRAIT_LABELS[weapon.trait]}
            />
            <EquipmentChip label="Range" value={weapon.range} />
            <EquipmentChip
              label="Damage"
              value={weaponDamageWithProficiency(weapon, proficiency)}
            />
            <EquipmentChip
              label="Type"
              value={DAMAGE_TYPE_LABELS[weapon.damageType]}
            />
            <EquipmentChip
              label="Burden"
              value={BURDEN_LABELS[weapon.burden]}
            />
          </div>
          <EquipmentFeature feature={weapon.feature} />
        </>
      ) : null}
    </li>
  );
}

function ArmorEquipmentItem({
  name,
  armor,
}: {
  name: string;
  armor: DaggerheartArmor | undefined;
}) {
  const displayName = name || armor?.name || 'No armor equipped';

  return (
    <li className="equipment-item">
      <div className="equipment-item-head">
        <span className="equipment-item-kind">Armor</span>
        <strong className="equipment-item-name">{displayName}</strong>
      </div>
      {armor ? (
        <>
          <div className="equipment-stat-row">
            <EquipmentChip label="Tier" value={armor.tier} />
            <EquipmentChip label="Armor score" value={armor.baseScore} />
            <EquipmentChip label="Major base" value={armor.majorThreshold} />
            <EquipmentChip label="Severe base" value={armor.severeThreshold} />
            {armor.evasionModifier !== 0 ? (
              <EquipmentChip
                label="Evasion"
                value={evadeModifierLabel(armor.evasionModifier)}
              />
            ) : null}
          </div>
          <EquipmentFeature feature={armor.feature} />
        </>
      ) : null}
    </li>
  );
}

const MAX_PROFICIENCY_TICKS = 6;

export function ProficiencyTracker({
  proficiency,
  compact = false,
}: {
  proficiency: number;
  compact?: boolean;
}) {
  const filled = Math.min(
    Math.max(Math.floor(proficiency), 0),
    MAX_PROFICIENCY_TICKS,
  );

  return (
    <div
      className={
        compact ? 'proficiency-tracker is-compact' : 'proficiency-tracker'
      }
      aria-label={`Proficiency ×${proficiency}: ${proficiency} damage dice`}
    >
      <span className="proficiency-tracker-label">Proficiency</span>
      <span className="proficiency-tracker-ticks" aria-hidden="true">
        {Array.from({ length: MAX_PROFICIENCY_TICKS }, (_, index) => (
          <span
            className={
              index < filled
                ? 'proficiency-tick is-filled'
                : 'proficiency-tick'
            }
            key={index}
          />
        ))}
      </span>
      <strong className="proficiency-tracker-value">×{proficiency}</strong>
    </div>
  );
}

export function EquipmentStats({
  equipment,
  equippedItems,
  proficiency,
  compact = false,
}: {
  equipment?: CharacterEquipment;
  equippedItems?: EquippedItems;
  proficiency: number;
  compact?: boolean;
}) {
  const primaryName = equippedItems
    ? (equippedItems.primaryWeapon?.name ?? 'None')
    : (equipment?.primaryWeapon ?? 'None');
  const secondaryName = equippedItems
    ? (equippedItems.secondaryWeapon?.name ?? null)
    : (equipment?.secondaryWeapon ?? null);
  const armorName = equippedItems
    ? (equippedItems.armor?.name ?? 'No armor equipped')
    : (equipment?.armor ?? 'No armor equipped');

  const primaryWeapon = equippedItems
    ? weaponDefinitionForSlot(equippedItems.primaryWeapon, 'primary')
    : findWeaponByName(equipment?.primaryWeapon ?? '');
  const secondaryWeapon = equippedItems
    ? weaponDefinitionForSlot(equippedItems.secondaryWeapon, 'secondary')
    : equipment?.secondaryWeapon
      ? findWeaponByName(equipment.secondaryWeapon)
      : undefined;
  const armor = equippedItems
    ? armorDefinitionForEquipped(equippedItems.armor)
    : findArmorByName(equipment?.armor ?? '');
  const twoHandedPrimary = primaryWeapon?.burden === 'two-handed';

  return (
    <div className={compact ? 'equipment-block is-compact' : 'equipment-block'}>
      <ul className={compact ? 'equipment-stats is-compact' : 'equipment-stats'}>
        <WeaponEquipmentItem
          kind="Primary weapon"
          name={primaryName}
          weapon={primaryWeapon}
          proficiency={proficiency}
        />
        {twoHandedPrimary ? (
          <li className="equipment-item equipment-item-burden">
            <div className="equipment-item-head">
              <span className="equipment-item-kind">Secondary weapon</span>
              <strong className="equipment-item-name">
                Burden: {primaryName}
              </strong>
            </div>
          </li>
        ) : secondaryName ? (
          <WeaponEquipmentItem
            kind="Secondary weapon"
            name={secondaryName}
            weapon={secondaryWeapon}
            proficiency={proficiency}
          />
        ) : (
          <li className="equipment-item">
            <div className="equipment-item-head">
              <span className="equipment-item-kind">Secondary weapon</span>
              <strong className="equipment-item-name">None</strong>
            </div>
          </li>
        )}
        <ArmorEquipmentItem name={armorName} armor={armor} />
      </ul>
    </div>
  );
}
