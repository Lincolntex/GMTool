import {
  findArmorByName,
  findWeaponByName,
  weaponDamageWithProficiency,
} from '../../shared/daggerheart';
import type {
  CharacterEquipment,
  CharacterTrait,
  DaggerheartArmor,
  DaggerheartWeapon,
  WeaponBurden,
  WeaponDamageType,
} from '../../shared/daggerheart/types';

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
  compact = false,
}: {
  major: number;
  severe: number;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <span
        className="damage-thresholds-compact"
        aria-label={`Damage thresholds: Major ${major}, Severe ${severe}`}
      >
        <span className="header-label">Damage thresholds</span>
        <strong>Major {major}</strong>
        <strong>Severe {severe}</strong>
      </span>
    );
  }

  return (
    <div
      className="damage-thresholds"
      aria-label={`Damage thresholds: Major ${major}, Severe ${severe}`}
    >
      <span className="vital-label">Damage thresholds</span>
      <div className="damage-threshold-values">
        <span className="damage-threshold">
          <small>Major</small>
          <strong>{major}</strong>
        </span>
        <span className="damage-threshold">
          <small>Severe</small>
          <strong>{severe}</strong>
        </span>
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
  const displayName = weapon?.name ?? name;

  return (
    <li className="equipment-item">
      <div className="equipment-item-head">
        <span className="equipment-item-kind">{kind}</span>
        <strong className="equipment-item-name">{displayName}</strong>
      </div>
      {weapon ? (
        <>
          <div className="equipment-stat-row">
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
            <EquipmentChip label="Proficiency" value={`×${proficiency}`} />
          </div>
          {weapon.feature ? (
            <p className="equipment-feature">{weapon.feature}</p>
          ) : null}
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
  const displayName = armor?.name ?? name;

  return (
    <li className="equipment-item">
      <div className="equipment-item-head">
        <span className="equipment-item-kind">Armor</span>
        <strong className="equipment-item-name">{displayName}</strong>
      </div>
      {armor ? (
        <>
          <div className="equipment-stat-row">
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
          {armor.feature ? (
            <p className="equipment-feature">{armor.feature}</p>
          ) : null}
        </>
      ) : null}
    </li>
  );
}

export function EquipmentStats({
  equipment,
  proficiency,
  compact = false,
}: {
  equipment: CharacterEquipment;
  proficiency: number;
  compact?: boolean;
}) {
  const primaryWeapon = findWeaponByName(equipment.primaryWeapon);
  const secondaryWeapon = equipment.secondaryWeapon
    ? findWeaponByName(equipment.secondaryWeapon)
    : undefined;
  const armor = findArmorByName(equipment.armor);

  return (
    <ul className={compact ? 'equipment-stats is-compact' : 'equipment-stats'}>
      <WeaponEquipmentItem
        kind="Primary weapon"
        name={equipment.primaryWeapon}
        weapon={primaryWeapon}
        proficiency={proficiency}
      />
      {equipment.secondaryWeapon ? (
        <WeaponEquipmentItem
          kind="Secondary weapon"
          name={equipment.secondaryWeapon}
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
      <ArmorEquipmentItem name={equipment.armor} armor={armor} />
    </ul>
  );
}
