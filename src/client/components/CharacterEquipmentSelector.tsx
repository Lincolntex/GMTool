import { useState } from 'react';
import {
  DAGGERHEART_CATALOG,
  EQUIPMENT_TIERS,
  findArmorByName,
  findWeaponByName,
} from '../../shared/daggerheart';
import type {
  CharacterEquipment,
  DaggerheartArmor,
  DaggerheartWeapon,
  EquipmentTier,
} from '../../shared/daggerheart/types';

interface CharacterEquipmentSelectorProps {
  equipment: CharacterEquipment;
  onChange: (equipment: CharacterEquipment) => void;
}

const TRAIT_LABELS = {
  agility: 'Agility',
  strength: 'Strength',
  finesse: 'Finesse',
  instinct: 'Instinct',
  presence: 'Presence',
  knowledge: 'Knowledge',
} as const;

const DAMAGE_TYPE_LABELS = {
  physical: 'Physical',
  magic: 'Magic',
  'physical-or-magic': 'Physical / Magic',
} as const;

function weaponSummary(weapon: DaggerheartWeapon): string {
  return [
    weapon.category === 'primary' ? 'Primary' : 'Secondary',
    TRAIT_LABELS[weapon.trait],
    weapon.range,
    weapon.damage,
    DAMAGE_TYPE_LABELS[weapon.damageType],
    weapon.burden === 'two-handed' ? 'Two-Handed' : 'One-Handed',
  ].join(' · ');
}

function armorSummary(armor: DaggerheartArmor): string {
  return [
    `Thresholds ${armor.majorThreshold}/${armor.severeThreshold}`,
    `Armor Score ${armor.baseScore}`,
    armor.evasionModifier !== 0
      ? `Evasion ${armor.evasionModifier > 0 ? '+' : ''}${armor.evasionModifier}`
      : null,
  ]
    .filter(Boolean)
    .join(' · ');
}

export function CharacterEquipmentSelector({
  equipment,
  onChange,
}: CharacterEquipmentSelectorProps) {
  const startingTiers = EQUIPMENT_TIERS.filter((tier) => tier === 1);
  const [tierFilter, setTierFilter] = useState<EquipmentTier>(
    startingTiers[0] ?? 1,
  );
  const [tab, setTab] = useState<'weapons' | 'armor'>('weapons');
  const primary = findWeaponByName(equipment.primaryWeapon);
  const primaryTwoHanded = primary?.burden === 'two-handed';
  const weapons = DAGGERHEART_CATALOG.weapons.filter(
    (weapon) => weapon.tier === tierFilter && weapon.tier === 1,
  );
  const primaryWeapons = weapons.filter(
    (weapon) => weapon.category === 'primary',
  );
  const secondaryWeapons = weapons.filter(
    (weapon) => weapon.category === 'secondary' && weapon.burden === 'one-handed',
  );
  const armors = DAGGERHEART_CATALOG.armor.filter(
    (armor) => armor.tier === tierFilter && armor.tier === 1,
  );

  function choosePrimary(weapon: DaggerheartWeapon): void {
    onChange({
      ...equipment,
      primaryWeapon: weapon.name,
      secondaryWeapon:
        weapon.burden === 'two-handed' ? null : equipment.secondaryWeapon,
    });
  }

  function chooseSecondary(weapon: DaggerheartWeapon): void {
    if (primaryTwoHanded) return;
    onChange({ ...equipment, secondaryWeapon: weapon.name });
  }

  function chooseArmor(armor: DaggerheartArmor): void {
    onChange({ ...equipment, armor: armor.name });
  }

  return (
    <fieldset className="character-fieldset equipment-selector">
      <legend>Starting equipment</legend>
      <div className="equipment-selector-toolbar">
        <div
          className="drawer-tabbar equipment-selector-tabs"
          role="tablist"
          aria-label="Starting equipment type"
        >
          <button
            className={tab === 'weapons' ? 'drawer-tab active' : 'drawer-tab'}
            type="button"
            role="tab"
            aria-selected={tab === 'weapons'}
            onClick={() => setTab('weapons')}
          >
            Weapons
          </button>
          <button
            className={tab === 'armor' ? 'drawer-tab active' : 'drawer-tab'}
            type="button"
            role="tab"
            aria-selected={tab === 'armor'}
            onClick={() => setTab('armor')}
          >
            Armor
          </button>
        </div>
        <label className="field equipment-tier-filter">
          <span>Tier filter</span>
          <select
            value={tierFilter}
            onChange={(event) =>
              setTierFilter(Number(event.target.value) as EquipmentTier)
            }
            name="starting-equipment-tier"
          >
            {startingTiers.map((tier) => (
              <option key={tier} value={tier}>
                Tier {tier}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="muted small">
        Starting equipment is limited to Tier 1. Choose a two-handed primary
        weapon, or a one-handed primary weapon paired with a one-handed
        secondary weapon.
      </p>

      {tab === 'weapons' ? (
        <div className="equipment-selector-groups">
          <div className="equipment-selector-group">
            <h4 className="sheet-subheading">Primary weapon</h4>
            <p className="muted small">
              Selected: {equipment.primaryWeapon || 'None'}
            </p>
            <div className="equipment-selector-grid">
              {primaryWeapons.map((weapon) => {
                const selected = equipment.primaryWeapon === weapon.name;
                return (
                  <button
                    key={weapon.id}
                    className={
                      selected
                        ? 'equipment-catalog-card selected'
                        : 'equipment-catalog-card'
                    }
                    type="button"
                    aria-pressed={selected}
                    onClick={() => choosePrimary(weapon)}
                  >
                    <span className="equipment-catalog-card-head">
                      <strong>{weapon.name}</strong>
                      <span className="badge">Tier {weapon.tier}</span>
                    </span>
                    <span className="equipment-catalog-card-meta">
                      {weaponSummary(weapon)}
                    </span>
                    {weapon.feature ? (
                      <span className="equipment-catalog-card-feature">
                        {weapon.feature}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="equipment-selector-group">
            <h4 className="sheet-subheading">Secondary weapon</h4>
            <p className="muted small">
              {primaryTwoHanded
                ? 'A two-handed primary weapon fills both hands, so no secondary weapon is used.'
                : `Selected: ${equipment.secondaryWeapon ?? 'None'}`}
            </p>
            <div className="equipment-selector-grid">
              {secondaryWeapons.map((weapon) => {
                const selected = equipment.secondaryWeapon === weapon.name;
                return (
                  <button
                    key={weapon.id}
                    className={
                      selected
                        ? 'equipment-catalog-card selected'
                        : 'equipment-catalog-card'
                    }
                    type="button"
                    aria-pressed={selected}
                    disabled={primaryTwoHanded}
                    onClick={() => chooseSecondary(weapon)}
                  >
                    <span className="equipment-catalog-card-head">
                      <strong>{weapon.name}</strong>
                      <span className="badge">Tier {weapon.tier}</span>
                    </span>
                    <span className="equipment-catalog-card-meta">
                      {weaponSummary(weapon)}
                    </span>
                    {weapon.feature ? (
                      <span className="equipment-catalog-card-feature">
                        {weapon.feature}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="equipment-selector-group">
          <p className="muted small">Selected: {equipment.armor || 'None'}</p>
          <div className="equipment-selector-grid">
            {armors.map((armor) => {
              const selected = equipment.armor === armor.name;
              return (
                <button
                  key={armor.id}
                  className={
                    selected
                      ? 'equipment-catalog-card selected'
                      : 'equipment-catalog-card'
                  }
                  type="button"
                  aria-pressed={selected}
                  onClick={() => chooseArmor(armor)}
                >
                  <span className="equipment-catalog-card-head">
                    <strong>{armor.name}</strong>
                    <span className="badge">Tier {armor.tier}</span>
                  </span>
                  <span className="equipment-catalog-card-meta">
                    {armorSummary(armor)}
                  </span>
                  {armor.feature ? (
                    <span className="equipment-catalog-card-feature">
                      {armor.feature}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </fieldset>
  );
}
