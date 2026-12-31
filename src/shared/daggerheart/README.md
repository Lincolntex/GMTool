# Daggerheart shared module

Shared by the client and server. No React, database, or network code belongs
here.

## Files

| File | Purpose |
|---|---|
| `types.ts` | Catalog, character, and derived-sheet types |
| `catalog.ts` | `DAGGERHEART_CATALOG` and the enabled `PHASE_ONE_CATALOG` ids |
| `derive.ts` | `validateCharacterInput` and `deriveCharacterSheet` |
| `effects.ts` | Dynamic sheet modifiers and read-only roll modifiers from ancestry, subclass, domain cards, and equipment |
| `choices.ts` | Passive domain cards, choice-based benefits, and Experience bonus sources |
| `validate.ts` | `validateDaggerheartCatalog` startup/catalog integrity checks |
| `attribution.ts` | DPCGL attribution text |
| `index.ts` | Stable public exports |

## Catalog coverage

The catalog contains the full playable SRD 2.0 set from the Core rules and
Hope & Fear: 13 classes, 26 subclasses, 24 ancestries, 15 communities, 10
domains, 210 domain cards across levels 1–10, and 4 suggested armor entries.
`PHASE_ONE_CATALOG` enables all of it. The creator still starts every character
at level 1 and offers only level-1 cards; the higher-level cards are available
for the later level-up flow. The catalog also includes all Tier 1–4 weapons and
armor with their features.

`Mixed Ancestry` is not a selectable ancestry, so it stays out of the catalog.
Class suggestions for traits, primary weapon, and armor come from the official
class guidance because the SRD class pages do not print them.

## Adding content

1. Add the entry to `catalog.ts` with a stable id such as `class:bard`.
2. Add its id to the matching list in `PHASE_ONE_CATALOG` when it should appear
   in the creator.
3. Run `npm run check:catalog`. The validator checks ids, references, class
   domains/subclasses, card coverage, and the expected phase-one counts.
4. Run `npm run typecheck`.

The catalog is bundled into both the client and server. There is no catalog API.

## Phase-one simplifications

`deriveCharacterSheet` applies class starting Evasion and HP, the class's
suggested armor score, the fixed Stress/Hope starting values, the fixed +2
experience modifier, and the class's suggested equipment. It also automates
permanent ancestry bonuses, permanent subclass features, passive domain-card
effects in the loadout, choice-based benefits such as Clank Purposeful Design,
Vitality, and Master of the Craft, and passive/dynamic equipment features such
as Enchanted, Magnificent, and Attuned (including its reduced loadout cap).
Deterministic roll modifiers are displayed read-only. Triggered abilities, dice
rolls, and situational combat effects remain text prompts for the table. The
server recalculates the sheet on every character, equipment, loadout, choice,
and vital change and ignores client-supplied derived stats.

## Licensing

The catalog uses names and condensed SRD 2.0 text, including the full domain
card rules, under the Darrington Press Community Gaming License. Do not add
official art, logos, or text from outside the SRD. See `DAGGERHEART_ATTRIBUTION`
for the required DPCGL notice.
