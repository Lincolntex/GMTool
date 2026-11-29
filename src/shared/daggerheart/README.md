# Daggerheart shared module

Shared by the client and server. No React, database, or network code belongs
here.

## Files

| File | Purpose |
|---|---|
| `types.ts` | Catalog, character, and derived-sheet types |
| `catalog.ts` | `DAGGERHEART_CATALOG` and the enabled `PHASE_ONE_CATALOG` ids |
| `derive.ts` | `validateCharacterInput` and `deriveCharacterSheet` |
| `validate.ts` | `validateDaggerheartCatalog` startup/catalog integrity checks |
| `attribution.ts` | DPCGL attribution text |
| `index.ts` | Stable public exports |

## Phase-one slice

The enabled catalog is four classes (Bard, Guardian, Witch, Warlock), eight
subclasses, six ancestries, four communities, six domains, eighteen level-1
cards, and four armor entries. Guest classes and future content stay out of
`PHASE_ONE_CATALOG` until they are ready.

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
experience modifier, and the class's suggested equipment. Ancestry, community,
armor, and card feature text is displayed but situational effects are not
automated yet. The server recalculates the sheet and ignores client-supplied
derived stats.

## Licensing

The catalog uses names and short original summaries from the Daggerheart SRD
2.0. Do not add official art, logos, or verbatim copyrighted text. See
`DAGGERHEART_ATTRIBUTION` for the required DPCGL notice.
