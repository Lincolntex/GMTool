# Character Creator and Core Daggerheart Framework Plan

Status: Draft for review. No implementation started.

## 1. Request

Build a character creator and introduce the first layer of the Daggerheart
framework:

- Players get their stats and icon image from the character they create or
  select.
- Characters can be created by a player or by the GM.
- The campaign editor gets a dedicated **Characters** section below the Scene
  creator and above the Campaign-specific buttons. It lists the campaign's
  saved playable characters and can add, edit, or delete them.
- The player **Character** tab gets a button to the character selector/creator
  page. There the player can select an existing character or create a new one.
- The creator lets the player choose a class/subclass and "race" from the core
  ruleset and the *Hope & Fear* expansion.
- After saving a new character, the player returns to the selector and can
  select it.
- When a character is selected, its sheet/stats appear in the Character tab and
  its domain cards appear in the Domain cards tab.
- Phase one does not need rules-accurate Daggerheart math. Build the
  functionality with simple stats and limited options first, then expand.

This document is the proposed step-by-step plan, the review notes, the
clarification questions, and the concerns with suggested solutions.

## 2. Review of the request

### What is clear

- Characters are a campaign-level concept, not a scene-level concept.
- A live session exposes those campaign characters to players.
- The GM and the player use the same character data but enter through different
  screens.
- Selection is per player and per live session.
- Phase one is about a working flow, not a complete rules engine.

### Assumptions I am making

1. **"Race" means Daggerheart's Ancestry and Community.** Daggerheart does not
   use race. It uses an Ancestry and a Community, and both are part of the
   character's heritage. I recommend storing and displaying both.
2. **Characters belong to a campaign.** A player-created character is added to
   the campaign attached to the live room, so the GM sees it in the campaign
   editor and it survives the session.
3. **The character pool is shared.** Players select from the campaign's
   characters. A character should be selectable by only one player at a time in
   a live room, otherwise two players would share one sheet.
4. **Selection drives the player's identity in the session.** The player's
   token label, and optionally its icon, come from the selected character. The
   participant's color and shape can remain the player's marker.
5. **The campaign builder's Save Campaign must not own character data.** The
   current save replaces every scene and token. Characters need independent
   saves, or a stale builder tab could delete characters created by players
   during a live session.
6. **The SRD 2.0 is the content source.** It contains the core rules and the
   *Hope & Fear* options, and its license allows digital character tools with
   attribution. See section 11 and Appendix A.
7. **Charts and numbers are simplified in phase one.** We can use real class,
   ancestry, community, and domain-card names, but we do not need to automate
   every rule.

### What this plan does not change

- The existing scene builder, grid editor, token editor, launch flow, join
  flow, pointer/ping behavior, and Spotlight behavior stay as they are.
- The campaign's scene save payload stays `{ name, scenes }`.
- Tokens still use the existing player color and shape unless a portrait is
  explicitly selected (see the portrait question).

## 3. Goals

- Give every player a persistent character within a campaign.
- Let the GM prepare playable characters before a session.
- Let a player create a character without GM help.
- Show the selected character's sheet, stats, and domain cards in the session.
- Make the character the player's token identity in the session.
- Build a reusable Daggerheart catalog that later passes can expand without
  rewriting the character table or the session UI.
- Keep all character data server-validated and tied to the correct campaign.

## 4. Non-goals for phase one

- Full Daggerheart rules automation: rolls, damage, conditions, rests, Hope and
  Stress spending, armor thresholds, weapon damage, or domain-card effects.
- Leveling, level-gated domain cards, vault/loadout management, or multiclassing.
- Live character-sheet editing during a session by players, beyond selecting or
  switching characters.
- Persistent player accounts or characters that follow a player across
  campaigns and sessions.
- NPC or adversary stat blocks. This is playable characters only.
- Homebrew classes, ancestries, communities, or cards.
- Character import/export.
- Multiple characters assigned to one player at the same time.
- Portrait clipping inside every token shape. If portraits are included, phase
  one can use a circular portrait with the player's color as a ring.
- Mobile-native layouts. Responsive web layouts are in scope.

## 5. Decisions needed before implementation

| # | Decision | Recommended default | Why |
|---|---|---|---|
| 1 | Heritage terminology | Use **Ancestry** and **Community** | Matches Daggerheart and the SRD |
| 2 | Character ownership per room | One player per character per live room | Prevents two players sharing stats |
| 3 | Player editing rights | A player may edit only the character assigned to them | Avoids players editing each other's sheets |
| 4 | Portrait scope | Upload a portrait; show it in the sheet, selector, and as a circular token image | Matches "icon image from the character" |
| 5 | Sheet interactivity | Display-only stats in phase one | Keeps phase one focused on the flow |
| 6 | Domain cards | Pick 2 level-1 cards from the class's two domains | Real choice, small catalog |
| 7 | Campaign builder save | Characters save immediately and independently of Save Campaign | Prevents stale-tab data loss |
| 8 | Save Campaign navigation | Stay on the editor after save, or offer Save & Continue | A new campaign needs an id before characters can be added |
| 9 | Hidden characters | Add a "Visible to players" toggle, default on | Lets the GM prepare surprises |
| 10 | SRD content depth | Names, class numbers, and short original summaries in phase one | Functionality first; full card text later |
| 11 | Cross-session identity | Re-select each new session for now | No player accounts yet |
| 12 | Creator UI | A short 4-step wizard | Clear on desktop and mobile |

The blocking questions are 1, 2, 3, 4, 5, 7, and 10. The rest can be decided
during implementation if you prefer.

## 6. Proposed user flows

### 6.1 GM: campaign editor

The builder currently has this order:

1. Campaign name.
2. Scene editor card and scene preview.
3. Scene actions (Add Scene, Delete Scene) inside the scene card.
4. Campaign actions (Exit, Save Campaign) also inside the scene card.

Proposed order:

1. Campaign name.
2. Scene editor and preview.
3. **Characters** card, full width.
4. **Campaign** action bar (Exit, Save Campaign), full width below Characters.

The Characters card contains:

- A short description: "Playable characters in this campaign."
- An **Add character** button.
- A list of saved characters. Each row shows the portrait or initials, name,
  class/subclass, ancestry/community, a `GM` or `Player` source badge, and
  whether the character is selected in the live session.
- **Edit** and **Delete** actions per row.
- An empty state: "No characters yet. Add one for your players, or let them
  create their own during the session."
- A note when the campaign is unsaved: "Save the campaign before adding
  characters." See section 11.5.

Add and Edit open the same character form in a modal. The modal must render
through a React portal, because the builder already wraps the page in a
`<form>` and nested forms are invalid HTML.

Character changes persist immediately through the character API. They are not
part of the campaign snapshot and do not enable or disable Save Campaign.

Delete asks for confirmation. If the character is assigned in a live room, the
confirmation names the player and warns that their token will return to the
participant name and they will need to choose another character.

### 6.2 GM: character form

The GM form uses the same sections as the player creator:

1. Identity: name, pronouns, portrait.
2. Class and subclass.
3. Ancestry and community.
4. Traits, experiences, and domain cards.
5. Review and save.

The GM can edit any character in the campaign, including player-created ones.
Phase one does not add manual stat overrides; stats are derived from the
selected class and heritage so the data stays consistent.

### 6.3 Player: Character tab

The player Character drawer currently shows the session name, the token
movement control, and a stats placeholder.

Proposed behavior:

- **No character selected:** show a clear empty state and a primary button,
  **Choose or create a character**, which navigates to
  `/session/:roomId/characters`.
- **Character selected:** show the portrait/initials, character name,
  class/subclass, ancestry/community, the sheet, and a **Change character**
  button. If player editing is approved, also show **Edit character**.
- The existing token movement control stays where it is, including the
  Spotlight lock behavior.
- The participant's session name can remain as a secondary label, but the
  character name becomes the primary name in the drawer.

### 6.4 Player: character selector

Route: `/session/:roomId/characters`

- Header: "Choose a character" and a **Back to session** link.
- A **Create a character** primary button.
- A grid or list of campaign characters that are visible to players.
- Each card shows the portrait/initials, name, class/subclass,
  ancestry/community, source badge, and status:
  - **Available** — Select button.
  - **Selected by you** — Selected state, with an option to switch.
  - **Selected by another player** — disabled, with "Selected by <name>".
- Selecting a character calls the server, then returns to the session.
- If the player already has a character, selecting a different one switches
  the assignment and releases the old one.
- If the player has no participant token, redirect to `/join/:roomId`.
- If the room has ended, show a clear message and a link back to the dashboard.
- If there are no characters, show an empty state that emphasizes **Create a
  character**.
- If a character is taken between page load and selection, show the server's
  conflict message and refresh the list.

The selector lists characters only; the full sheet is fetched when the player
opens it or after selection.

### 6.5 Player: character creator

Route: `/session/:roomId/characters/new`

A four-step wizard:

1. **Identity** — name, pronouns (optional), portrait (optional upload or
   remove).
2. **Class** — ruleset filter (All, Core, Hope & Fear), class cards, and the
   class's two subclasses. Show domains, starting Evasion, starting HP, and the
   suggested trait array.
3. **Heritage** — ancestry and community cards with a ruleset badge and a short
   description.
4. **Details** — traits prefilled from the class but editable, two experiences
   with names, two level-1 domain cards from the class's domains, and a review
   summary. **Create character** saves.

Behavior:

- The catalog is bundled into the client and server from the same shared
  module, so there is no catalog API.
- The wizard shows a sticky summary on wide screens and a compact summary on
  narrow screens.
- Changing the class clears the subclass and any selected domain cards that no
  longer belong to the class.
- The client previews derived stats with the shared `deriveCharacterSheet`
  function. The server recalculates and is authoritative.
- After a successful save, navigate to
  `/session/:roomId/characters?created=<characterId>`, highlight the new card,
  and scroll it into view. Do not auto-select it.
- If the player leaves a dirty wizard, confirm before discarding.
- Editing an existing character uses the same form at
  `/session/:roomId/characters/:characterId/edit`, prefilled.

### 6.6 Player: session sheet and domain cards

**Character tab** sections:

- Header: portrait, name, pronouns, level, class/subclass, ancestry/community,
  ruleset badge.
- Vitals: Evasion, HP current/max, Stress current/max, Hope current/max, Armor
  current/max and armor name.
- Traits: Agility, Strength, Finesse, Instinct, Presence, Knowledge.
- Experiences: two names with their modifiers.
- Equipment: primary weapon, secondary weapon, armor.
- Features: class Hope feature, ancestry features, community feature.
- Domain cards: a short list with a link to the Domain cards tab.

**Domain cards tab:** the two selected cards, grouped by domain, with name,
domain, level, recall cost, and a short summary. If no character is selected,
show the same choose/create empty state.

**GM view:** the existing **Stats** button on a player token opens a read-only
character sheet for the assigned character. If the player has no character,
show "No character selected."

**Token behavior after selection:**

- The player's token label changes from the participant name to the character
  name in every scene.
- If a portrait exists, the token shows a circular portrait with the
  participant color as a ring. Pings and pointers keep the participant's shape.
- If no portrait exists, the token keeps the existing shape and initials.
- Clearing or changing the character resets the label to the participant name
  and updates the icon.
- The participant strip shows the player name with the character name as a
  secondary line.

### 6.7 Permissions

| Action | GM | Player |
|---|---|---|
| List campaign characters | Yes | Yes, for the active room's campaign |
| Create a character in the campaign editor | Yes | No |
| Create a character from the session | Yes, via campaign editor | Yes |
| Edit any character | Yes | No |
| Edit their assigned character | Yes | Yes, if approved (default) |
| Delete a character | Yes | No |
| Select a character | No assignment UI in phase one | Yes, for themselves |
| Clear their selection | Via the character editor/delete | Yes |
| View any character sheet | Yes | Yes, for the campaign's characters |

## 7. Data model

### 7.1 Shared types

Add to `src/shared/types.ts` or a new `src/shared/daggerheart/types.ts`:

```ts
export type CharacterRuleset = 'core' | 'hope-and-fear';
export type CharacterSource = 'gm' | 'player';

export type CharacterTrait =
  | 'agility'
  | 'strength'
  | 'finesse'
  | 'instinct'
  | 'presence'
  | 'knowledge';

export interface CharacterTraits {
  agility: number;
  strength: number;
  finesse: number;
  instinct: number;
  presence: number;
  knowledge: number;
}

export interface CharacterExperience {
  name: string;
  modifier: number;
}

export interface CharacterEquipment {
  primaryWeapon: string;
  secondaryWeapon: string | null;
  armor: string;
}

export interface CharacterVital {
  current: number;
  max: number;
}

export interface CampaignCharacter {
  id: string;
  campaignId: string;
  name: string;
  pronouns: string | null;
  ruleset: CharacterRuleset;
  classId: string;
  subclassId: string;
  ancestryId: string;
  communityId: string;
  level: number;
  traits: CharacterTraits;
  evasion: number;
  hp: CharacterVital;
  stress: CharacterVital;
  hope: CharacterVital;
  armor: CharacterVital & { name: string };
  experiences: CharacterExperience[];
  equipment: CharacterEquipment;
  domainCardIds: string[];
  portraitUrl: string | null;
  source: CharacterSource;
  hiddenFromPlayers: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface PublicCharacterSummary {
  id: string;
  name: string;
  classId: string;
  subclassId: string;
  ancestryId: string;
  communityId: string;
  portraitUrl: string | null;
  source: CharacterSource;
}

export interface CharacterListItem extends PublicCharacterSummary {
  assignedTo: { participantId: string; participantName: string } | null;
}
```

Extend the public room state:

```ts
export interface PublicParticipant {
  id: string;
  name: string;
  color: string;
  shape: PlayerShape;
  connected: boolean;
  character: PublicCharacterSummary | null;
}
```

`PublicRoom` does not need a full character list. The session only needs each
participant's assigned summary. The selector fetches the list on demand. This
keeps broadcasts and `room:state` small.

### 7.2 Static Daggerheart catalog

Create `src/shared/daggerheart/`:

```text
types.ts       // catalog and character types
catalog.ts     // classes, subclasses, ancestries, communities, domains, cards
derive.ts      // starting sheet and validation helpers
validate.ts    // catalog integrity checks
attribution.ts // SRD/DPCGL attribution text
index.ts       // stable public exports
```

The catalog uses stable string ids, for example:

- `class:bard`
- `subclass:bard:troubadour`
- `ancestry:human`
- `community:highborne`
- `domain:codex`
- `card:rune-ward`

Each class, ancestry, and community carries a `ruleset` tag so the creator can
show **Core** and **Hope & Fear** badges and filter the list. The catalog is
plain TypeScript, shared by the client and server, and validated at startup.

### 7.3 Durable table: `campaign_characters`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid, primary key | `defaultRandom()` |
| `campaign_id` | uuid, not null | FK to `campaigns`, cascade delete |
| `name` | text, not null | 1–60 characters |
| `pronouns` | text, nullable | 40 characters max |
| `ruleset` | text, not null | `core` or `hope-and-fear`, set from class |
| `class_id` | text, not null | Catalog id |
| `subclass_id` | text, not null | Catalog id; must belong to the class |
| `ancestry_id` | text, not null | Catalog id |
| `community_id` | text, not null | Catalog id |
| `level` | integer, not null, default 1 | Phase one is level 1 |
| `traits` | jsonb, not null | Typed `CharacterTraits` |
| `evasion` | integer, not null | Derived snapshot |
| `hp_current` | integer, not null | Starts at max |
| `hp_max` | integer, not null | Derived snapshot |
| `stress_current` | integer, not null | Starts at 0 |
| `stress_max` | integer, not null | 6 |
| `hope_current` | integer, not null | Starts at 2 |
| `hope_max` | integer, not null | 6 |
| `armor_current` | integer, not null | Starts at max |
| `armor_max` | integer, not null | Derived snapshot |
| `armor_name` | text, not null | Derived snapshot |
| `experiences` | jsonb, not null | Two `{ name, modifier }` entries |
| `equipment` | jsonb, not null | Weapons and armor names |
| `domain_card_ids` | jsonb, not null | Two catalog ids |
| `portrait_url` | text, nullable | `/uploads/<uuid>.<png, jpg, or webp>` |
| `source` | `character_source` enum | `gm` or `player` |
| `hidden_from_players` | boolean, not null, default false | GM visibility toggle |
| `created_at` | timestamptz, not null | |
| `updated_at` | timestamptz, not null | |

Indexes and checks:

- `campaign_characters_campaign_idx` on `(campaign_id)`.
- Check `name` length between 1 and 60.
- Check `portrait_url` matches the upload pattern or is null.
- Check `level = 1` in phase one, or allow 1–10 with the UI limited to 1.
- No unique name constraint. Duplicate names are allowed and disambiguated by
  class and ancestry.

### 7.4 Participant assignment

Add to `room_participants`:

| Column | Type | Notes |
|---|---|---|
| `character_id` | uuid, nullable | FK to `campaign_characters`, `on delete set null` |

Add a unique partial index:

```sql
create unique index room_participants_character_unique
  on room_participants (room_id, character_id)
  where character_id is not null;
```

This enforces one player per character per room at the database level, even if
two selection requests race.

The server also validates that `campaign_characters.campaign_id` equals
`rooms.campaign_id`. That cross-table rule stays in application code; a
database trigger is unnecessary for phase one.

### 7.5 Stored versus derived

The character row stores a snapshot of the derived numbers: Evasion, HP, Stress,
Hope, Armor, traits, equipment, and card ids. The catalog supplies names and
descriptions at render time.

Why snapshot the numbers:

- Later catalog edits do not silently change an existing character's HP or
  Evasion.
- The server can validate a create/update once and then serve a stable sheet.
- Future stat tracking updates these columns instead of recalculating.

If a catalog id disappears, the UI shows a fallback label such as
"Unavailable class" rather than crashing. The catalog validation should make
that rare.

### 7.6 Migration

Generate one additive migration:

```text
server/db/migrations/0002_campaign_characters.sql
```

It creates the `character_source` enum, the `campaign_characters` table, the
`room_participants.character_id` column, and the unique partial index. No
existing rows are rewritten. The existing rooms get `character_id = null`.

Rollback for an alpha:

```sql
drop index if exists room_participants_character_unique;
alter table room_participants drop column if exists character_id;
drop table if exists campaign_characters;
drop type if exists character_source;
```

### 7.7 Copy and delete behavior

- **Copy campaign:** duplicate each character with a new id, keep the same
  portrait URL, copy the hidden flag, and leave assignments out. The copy has
  no live room.
- **Delete campaign:** cascades to characters. The room's `campaign_id` is set
  to null by the existing FK, but a live room is normally ended first.
- **Delete character:** assignments are set to null by the FK. The server must
  also clear the in-memory participant summary and reset that participant's
  token labels before broadcasting.
- **Kick player:** deleting the participant row frees the character
  automatically. No extra cleanup is needed.

## 8. Phase-one rules content

### 8.1 Classes

Phase one includes all 13 SRD 2.0 classes, both subclasses each. Ruleset tags
drive the filter and badges.

| Class | Ruleset | Domains | Evasion | HP | Suggested traits (A/S/F/I/P/K) | Subclasses |
|---|---|---|---|---|---|---|
| Assassin | Hope & Fear | Blade, Midnight | 12 | 5 | +2/-1/+1/0/0/+1 | Executioners Guild, Poisoners Guild |
| Bard | Core | Codex, Grace | 10 | 5 | 0/-1/+1/0/+2/+1 | Troubadour, Wordsmith |
| Brawler | Hope & Fear | Bone, Valor | 10 | 6 | +1/+1/0/+2/0/-1 | Juggernaut, Martial Artist |
| Druid | Core | Arcana, Sage | 10 | 6 | +1/0/+1/+2/-1/0 | Warden of the Elements, Warden of Renewal |
| Guardian | Core | Blade, Valor | 9 | 7 | +1/+2/-1/0/+1/0 | Stalwart, Vengeance |
| Ranger | Core | Bone, Sage | 12 | 6 | +2/0/+1/+1/-1/0 | Beastbound, Wayfinder |
| Rogue | Core | Grace, Midnight | 12 | 6 | +1/-1/+2/0/+1/0 | Nightwalker, Syndicate |
| Seraph | Core | Splendor, Valor | 9 | 7 | 0/+2/0/+1/+1/-1 | Divine Wielder, Winged Sentinel |
| Sorcerer | Core | Arcana, Midnight | 10 | 6 | 0/-1/+1/+2/+1/0 | Elemental Origin, Primal Origin |
| Warlock | Hope & Fear | Dread, Grace | 11 | 5 | +1/-1/0/+1/+2/0 | Pact of the Endless, Pact of the Wrathful |
| Warrior | Core | Blade, Bone | 11 | 6 | +2/+1/0/+1/-1/0 | Call of the Brave, Call of the Slayer |
| Witch | Hope & Fear | Dread, Sage | 10 | 6 | 0/-1/0/+2/+1/+1 | Hedge, Moon |
| Wizard | Core | Codex, Splendor | 11 | 5 | -1/0/0/+1/+1/+2 | School of Knowledge, School of War |

### 8.2 Ancestries and communities

Ancestries:

- **Core:** Clank, Drakona, Dwarf, Elf, Faerie, Faun, Firbolg, Fungril, Galapa,
  Giant, Goblin, Halfling, Human, Infernis, Katari, Orc, Ribbet, Simiah.
- **Hope & Fear:** Aetheris, Earthkin, Emberkin, Gnome, Skykin, Tidekin.

Communities:

- **Core:** Highborne, Loreborne, Orderborne, Ridgeborne, Seaborne, Slyborne,
  Underborne, Wanderborne, Wildborne.
- **Hope & Fear:** Duneborne, Freeborne, Frostborne, Hearthborne, Reborne,
  Warborne.

Phase one stores the ancestry/community ids and shows the name plus the
feature names. Short summaries are enough for the sheet. Full feature text can
be added later under the same license.

### 8.3 Domains and domain cards

Ten domains: Arcana, Blade, Bone, Codex, Dread, Grace, Midnight, Sage, Splendor,
Valor.

Each domain has three level-1 cards in SRD 2.0. Phase one includes those 30
cards with name, domain, level, recall cost, and a short original summary. The
creator offers the six level-1 cards from the chosen class's two domains and
requires the player to choose two.

Examples: Arcana has Rune Ward, Unleash Chaos, and Wall Walk; Blade has its own
three level-1 cards, and so on. The catalog is the source of truth; the exact
list is transcribed during phase one and checked by the catalog validator.

### 8.4 Simplified sheet numbers

| Field | Phase-one rule |
|---|---|
| Evasion | Class starting Evasion |
| HP | Class starting HP; current starts at max |
| Stress | Max 6; current starts at 0 |
| Hope | Max 6; current starts at 2 |
| Armor | Class's suggested armor; slots from a small armor table |
| Traits | Class suggested array, editable within -1 to +2 |
| Experiences | Two entries, +2 each |
| Equipment | Class's suggested primary, secondary, and armor names |
| Features | Class Hope feature, ancestry features, community feature |
| Domain cards | Two level-1 cards from the class's two domains |

The UI labels this as alpha content where appropriate. The server derives these
numbers; clients do not submit them on create or update.

## 9. Server design

### 9.1 Character service

Create `server/characters.ts`:

```ts
listCampaignCharacters(campaignId)
getCampaignCharacter(campaignId, characterId)
createCampaignCharacter(campaignId, input, source)
updateCampaignCharacter(campaignId, characterId, input)
deleteCampaignCharacter(campaignId, characterId)
listRoomCharacters(room, includeHidden)
getRoomCharacter(room, characterId)
setParticipantCharacter(room, participantId, characterId)
```

Validation rules:

- Campaign exists.
- Character belongs to that campaign.
- Name is 1–60 characters; pronouns 0–40.
- Class, subclass, ancestry, community, and cards exist in the catalog.
- Subclass belongs to the chosen class.
- Domain cards belong to the class's domains, are level 1, and there are exactly
  two distinct cards.
- Traits are integers in `[-1, 2]`.
- Experiences are at most two; names are non-empty; modifiers are fixed at +2.
- Portrait URL is null or matches `/uploads/<uuid>.<png|jpg|webp>`.
- A campaign has at most 100 characters.
- Hidden characters are excluded from player lists and return 404 on player
  reads. The GM list and GM reads include them.
- Players cannot set `source` or `hiddenFromPlayers`; the server does.
- The server ignores client-supplied derived stats and recalculates them.

### 9.2 GM HTTP API

All routes use `requireGm`.

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/campaigns/:id/characters` | List summaries + live assignment |
| POST | `/api/campaigns/:id/characters` | Create a character |
| GET | `/api/campaigns/:id/characters/:characterId` | Full sheet |
| PUT | `/api/campaigns/:id/characters/:characterId` | Update |
| DELETE | `/api/campaigns/:id/characters/:characterId` | Delete |

### 9.3 Player HTTP API

Player routes require a participant token in the `x-participant-token` header.
The GM cookie is also accepted on read-only routes so the GM session can open a
player's sheet.

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/rooms/:id/characters` | List visible characters + assignment status |
| GET | `/api/rooms/:id/characters/:characterId` | Full sheet |
| POST | `/api/rooms/:id/characters` | Create a character in the room's campaign |
| PUT | `/api/rooms/:id/characters/:characterId` | Update, only if assigned to the caller (if approved) |
| PUT | `/api/rooms/:id/character` | Assign the caller to a character |
| DELETE | `/api/rooms/:id/character` | Clear the caller's assignment |

The assignment body is `{ "characterId": "<id>" }`. A null or missing id clears
the assignment.

`requireParticipant` behavior:

- Load the active room by `req.params.id`.
- Find the participant by token via `findParticipantByToken`.
- Attach `{ room, participant }` to the request.
- Return 401 "Join the session before choosing a character." if the token is
  missing or invalid.
- Return 409 "This session has ended." if the room is not active.

### 9.4 Assignment transaction

`setParticipantCharacter`:

1. Verify the room is active and the participant belongs to it.
2. Verify the character belongs to the room's campaign and is not hidden.
3. In a transaction, update `room_participants.character_id`.
4. Catch unique-violation `23505` and return "That character is already selected
   by another player."
5. Update every `room_tokens` row for that participant to the character name.
6. Update the in-memory participant summary and every in-memory scene token for
   that owner.
7. Broadcast `participants:update` and `tokens:changed`.
8. Return the updated participant and character summary.

Clearing the assignment reverses steps 3–7, resetting the token labels to the
participant name.

### 9.5 Live synchronization

Add a `characters:changed` socket event:

```ts
{ characterId?: string; reason: 'created' | 'updated' | 'deleted' }
```

- GM create/update/delete broadcasts to the active room if the campaign matches.
- Character update also refreshes the in-memory participant summaries and token
  labels for any assigned players, then broadcasts `participants:update` and
  `tokens:changed`.
- Character delete clears assignments in memory and resets token labels.
- The player Character tab and GM Stats drawer refetch on
  `characters:changed`.
- The selector page is a plain HTTP page; it refetches on mount, after a
  conflict, and when the user returns to the tab.

New room-state payloads:

- `PublicParticipant.character` carries the assigned summary.
- No full character list is added to `room:state`.

### 9.6 Errors

| Status | Message |
|---|---|
| 400 | Invalid character data. |
| 401 | Join the session before choosing a character. |
| 403 | That character belongs to a different campaign. |
| 404 | Character not found. |
| 409 | That character is already selected by another player. |
| 409 | This session has ended. |
| 422 | A specific validation message, such as "Choose exactly two domain cards." |

### 9.7 Security notes

- Never trust a character id from another campaign.
- Never trust `source`, `hiddenFromPlayers`, or derived stats from a player.
- Validate portrait URLs against the upload path pattern; do not accept
  arbitrary remote URLs.
- Player uploads use the same MIME, extension, and size checks as campaign
  backgrounds.
- Add a per-room upload rate limit later if the app is exposed beyond a private
  table.
- Character summaries are visible to all participants in the room; full sheets
  require a valid participant token or the GM cookie.

### 9.8 Deployment

This stays a single Node/Socket.IO instance, like the rest of the room
architecture. Character CRUD is PostgreSQL-backed, and live notifications use
the existing in-memory room broadcast. No new infrastructure is required.

## 10. Client design

### 10.1 New and changed files

New shared:

- `src/shared/daggerheart/types.ts`
- `src/shared/daggerheart/catalog.ts`
- `src/shared/daggerheart/derive.ts`
- `src/shared/daggerheart/validate.ts`
- `src/shared/daggerheart/attribution.ts`
- `src/shared/daggerheart/index.ts`

New client components:

- `src/client/components/CharacterPortrait.tsx`
- `src/client/components/CharacterSummaryCard.tsx`
- `src/client/components/CharacterSheet.tsx`
- `src/client/components/CharacterDomainCards.tsx`
- `src/client/components/CharacterSection.tsx`
- `src/client/components/CharacterEditorDialog.tsx`
- `src/client/components/CharacterCreatorSteps.tsx` (or step components)

New pages:

- `src/client/pages/CharacterSelectorPage.tsx`
- `src/client/pages/CharacterCreatorPage.tsx`

Changed client:

- `src/client/App.tsx` — new routes.
- `src/client/pages/CampaignBuilderPage.tsx` — Characters section and campaign
  action bar.
- `src/client/pages/SessionPage.tsx` — pass character context, refresh on
  `characters:changed`.
- `src/client/pages/GmSessionPage.tsx` — GM sheet lookup.
- `src/client/components/SessionDrawers.tsx` — Character and Domain cards tabs,
  GM Stats drawer.
- `src/client/components/ParticipantStrip.tsx` — character name line.
- `src/client/components/SceneStage.tsx` and `ShapeIcon.tsx` — portrait token.
- `src/client/hooks/useRoomSocket.ts` — `characters:changed` and new participant
  fields.
- `src/client/styles.css` — new styles.
- `src/client/lib/storage.ts` — no change expected; reuse participant token.

### 10.2 Campaign builder integration

- Keep the existing `{ name, scenes }` snapshot for unsaved-change detection.
- Add a `CharacterSection` that owns its own fetch and modal state.
- The Characters card sits below `.builder-layout` and above the Campaign action
  bar.
- Move the Campaign action group out of the scene card into a full-width
  footer. Scene actions stay with the scene stepper.
- Render the character modal through a portal to avoid nested forms.
- For a new campaign without an id, disable **Add character** and explain that
  the campaign must be saved first. If Save Campaign stays on the editor after
  saving, the section becomes usable immediately.
- Show "Selected by <player> in the live session" when the active room is using
  the character.
- Deleting a character asks for confirmation; deleting an assigned character
  includes the player name in the warning.

### 10.3 Selector page

- Fetch `/api/rooms/:id/characters` with the participant token.
- Fetch the room summary from `/api/rooms/:id` for the title and status.
- Card statuses come from `assignedTo` in the list response.
- Selecting uses `PUT /api/rooms/:id/character`, then navigates back to
  `/session/:roomId`.
- A 409 conflict refreshes the list and shows the message.
- The create button links to `/session/:roomId/characters/new`.
- Empty, loading, error, ended-session, and missing-token states are explicit.

### 10.4 Creator page

- Import the shared catalog directly; no catalog API.
- Four steps with local state and a derived preview.
- Portrait upload uses `POST /api/rooms/:id/uploads` (see the concern in
  section 11.7).
- Save uses `POST /api/rooms/:id/characters`.
- The edit route uses `PUT` and requires the character to be assigned to the
  player if player editing is approved.
- Show inline validation and an error summary at the top of the review step.
- Disable the submit button while saving; prevent double submits.
- Warn on navigation with unsaved changes.

### 10.5 Session drawers

- Replace the `StatsBody` placeholder with `CharacterSheet`.
- The player Character tab decides between the empty state, the sheet, and a
  fetch error.
- The Domain cards tab uses `CharacterDomainCards`.
- The GM Stats drawer looks up the selected player's `character` summary and
  fetches the full sheet; show a loading state and an empty state.
- Keep the existing movement control and Spotlight behavior untouched.
- Refresh sheets when `characters:changed` arrives and when the drawer opens.

### 10.6 Styling, responsiveness, accessibility

- Reuse the existing card, drawer, field, button, badge, and notice styles.
- New classes: `.character-grid`, `.character-card`, `.character-portrait`,
  `.character-sheet`, `.vitals-grid`, `.trait-grid`, `.domain-card-tile`,
  `.creator-steps`, `.creator-step`, `.creator-summary`.
- Selector grid: three columns wide, two at medium, one on narrow.
- Creator: steps stack; sticky summary becomes a top summary on narrow screens.
- Modal: focus trap, Escape to close, return focus to the trigger.
- Radio-card groups use `fieldset`/`legend` and `aria-describedby`.
- `aria-current="step"` on the creator progress.
- No new motion. If the portrait fades in, respect `prefers-reduced-motion`.
- Test at 390 px, 768 px, and desktop widths in both light and dark UI states
  that the app already supports.

## 11. Concerns and suggested solutions

### 11.1 "Race" does not exist in Daggerheart

**Concern:** The request says race, but Daggerheart uses Ancestry and Community.
Using "race" would be inaccurate and would force a schema change later.

**Recommendation:** Use **Ancestry** and **Community** in the data model and UI,
under a "Heritage" step. Both are required. This is the only terminology change
I recommend.

### 11.2 Players have no persistent identity across sessions

**Concern:** The app identifies players by a per-room participant token. There
is no account, so the server cannot know that the player who chose "Thorn" last
week is the same person this week. Character ownership across sessions is
therefore not automatic.

**Recommendation:** Treat characters as a campaign pool. Selection is per live
session and stored on the participant row, so reloads and reconnects restore it.
A new session requires re-selection. Add persistent player accounts later if
you want automatic "my character" behavior. Do not fake identity with a
browser-local key in phase one; it breaks across devices and invites confusing
edge cases.

### 11.3 Two players could select the same character

**Concern:** Without a lock, two players could display the same sheet and both
believe they are "Thorn." The UI alone cannot prevent a race between two
requests.

**Recommendation:** Enforce one character per participant per room with the
unique partial index in section 7.4. Selection returns a 409 if the character
was just taken. Switching characters releases the old one atomically. Kicking a
player frees their character automatically. The GM can free a character by
kicking the participant or, later, with an assignment override.

### 11.4 The campaign save replaces scenes and tokens

**Concern:** `updateCampaign` deletes and recreates all scenes and tokens. If
characters were added to that payload, a GM saving an old builder tab could
delete characters that players created during a live session. It would also
prevent players from creating characters, because the campaign save route is
GM-only.

**Recommendation:** Give characters their own CRUD API and save them
immediately. Keep the campaign save payload unchanged. Mark the Characters
section as "Changes save immediately" so the behavior is clear. The builder's
unsaved-change check should ignore character changes.

### 11.5 A new campaign has no id for characters

**Concern:** The builder creates the campaign only when Save Campaign is
clicked, and the current code then navigates to `/gm`. A Characters section on a
new campaign has nowhere to attach data, and after saving the GM is sent away
from the editor.

**Recommendation:** Do one of these:

- **Recommended:** After Save Campaign, stay on the editor and replace the URL
  with `/gm/campaigns/:id/edit`, showing a "Saved" confirmation. The Exit button
  remains the way back to the dashboard. This makes the Characters section
  usable immediately and matches common editor behavior.
- Alternative: Keep navigating to `/gm`, disable **Add character** on unsaved
  campaigns, and tell the GM to reopen the campaign. This works but is clunky.

I recommend the first option and will treat it as a small, intentional behavior
change.

### 11.6 Player editing rights are ambiguous

**Concern:** The request says players can create characters, but not whether
they can edit them later. Without a rule, players could edit each other's
sheets.

**Recommendation:** The GM can edit any character. A player can edit only the
character currently assigned to them. An unassigned character is read-only to
players until they select it. This avoids cross-player edits and needs no
persistent identity. If you prefer stricter behavior, players can edit only at
creation time; the GM handles corrections.

### 11.7 Player portrait uploads need a new permission path

**Concern:** The existing `/api/uploads` route is GM-only. Players cannot upload
a character portrait through it. Accepting arbitrary image URLs is unsafe and
fragile.

**Recommendation:** Add `POST /api/rooms/:id/uploads` with participant-token
auth, reusing the existing multer limits and file validation, and store the
returned `/uploads/...` URL on the character. Add a "Remove portrait" action.
Defer orphan-file cleanup; the alpha already leaves unused background uploads
behind. If you want to avoid the extra endpoint in phase one, use generated
initials icons and add portraits in phase two.

### 11.8 The "icon image" could mean two different things

**Concern:** "Icon image from the character" could mean a portrait on the
character sheet, a portrait on the board token, or both. Token portraits affect
the map's visual language and the existing shape system.

**Recommendation:** Do both in phase one, but keep the map simple: a circular
portrait with the participant's color ring. Keep the participant's shape for
pointers and pings. If no portrait exists, keep the current shape and initials.
Do not attempt per-shape image clipping yet; the heart, teardrop, and star
clipping paths are extra work for little phase-one value.

### 11.9 Live edits and deletes can leave stale sheets

**Concern:** The GM may edit or delete a character while a player is viewing it.
Without a notification, the player sees stale data or a broken sheet.

**Recommendation:** Broadcast `characters:changed` to the active room and refetch
open sheets. On delete, clear the assignment, reset the token label, and show
"This character was removed. Choose another character." The in-memory room
state must be updated at the same time as the database, or a reconnect would
show a character that no longer exists.

### 11.10 Campaign copy and delete behavior

**Concern:** Copying a campaign should probably copy its characters, and deleting
a campaign cascades to them. If copy forgets characters, the GM loses
preparation work.

**Recommendation:** Copy characters with new ids, keep portrait URLs, copy the
hidden flag, and leave assignments empty. Document that deleting a campaign
deletes its characters. The existing cascade does this once the FK is added.

### 11.11 A room can outlive its campaign

**Concern:** `rooms.campaign_id` is nullable and set to null if the campaign is
deleted. A player trying to create a character in such a room has no campaign to
attach it to.

**Recommendation:** Require a campaign for player character creation. Return a
clear error: "This session is not attached to a campaign, so characters cannot
be created here." The GM can still run the session with existing tokens. This
is an edge case, not a normal flow.

### 11.12 SRD content and the public repository

**Concern:** The repository is public. The SRD 2.0 is licensed under the
Darrington Press Community Gaming License (DPCGL), which allows digital
character tools but requires attribution and compliance. Copying book text or
using official art/logos would be a problem.

**Recommendation:** Use the SRD 2.0 as the only source. In phase one, store
names, mechanical values, and short original summaries rather than long copied
text. Add the required attribution statement to the README and an in-app
About/Attribution line, and link to the license. Do not use Daggerheart or
Darrington Press logos or art. If the app is distributed as a product later,
add the community content logo and review the DPCGL terms. Appendix A contains
the attribution text to use.

### 11.13 Phase-one accuracy can turn into scope creep

**Concern:** Daggerheart's full sheet includes armor thresholds, weapon damage,
domain-card effects, conditions, Hope/Stress spending, and leveling. Trying to
implement them now would delay the flow.

**Recommendation:** Store the real class, heritage, and level-1 card names, and
use the real starting Evasion, HP, and suggested traits. Keep the rest as
display-only, simplified values. Label the sheet as alpha content. Do not add
combat automation in this pass.

### 11.14 Display-only stats may surprise players

**Concern:** Players may expect to mark HP, Stress, Hope, and Armor on the sheet.
If the sheet is read-only, they may think it is broken.

**Recommendation:** Make the sheet visually complete but clearly non-interactive
in phase one. Add a small "Tracking comes in a later pass" note near the vitals.
Alternatively, add a simple local-only counter now, but it would not sync and
would conflict with the "server is authoritative" model. I recommend display-only
until a proper tracking pass.

### 11.15 GM spoilers and hidden characters

**Concern:** The campaign editor may hold characters the GM is not ready to show
players, such as a replacement character or a surprise ally.

**Recommendation:** Add a `hiddenFromPlayers` boolean with a **Visible to
players** toggle, default on. The player selector filters hidden characters; the
GM list shows them with a "Hidden" badge. This is a small schema and UI cost
that prevents a real table problem.

### 11.16 Selector and creator routes need participant auth

**Concern:** The selector and creator are separate pages. If the participant
token is missing, expired, or belongs to a different room, the page must not
leak or mutate data.

**Recommendation:** Both pages read `getParticipantToken(roomId)` and redirect
to `/join/:roomId` when missing. Every API call sends the token in a header, not
a query string. A 401/403 clears the stored token and redirects to join. Never
accept a participant id from the request body.

### 11.17 Character creation and selection can race

**Concern:** A player creates a character, returns to the selector, and another
player selects it first.

**Recommendation:** Accept the race in phase one, show a clear 409 message, and
refresh the list. If it becomes annoying, auto-select a newly created character
for its creator, or add a short reservation. Do not add a reservation system
before the basic flow is proven.

### 11.18 No automated test framework

**Concern:** The project uses typecheck and build, not a test runner. A catalog
and assignment system have enough rules that manual testing alone is risky.

**Recommendation:** Add a `validateDaggerheartCatalog()` function that throws on
duplicate ids, missing references, wrong subclass/class pairs, or a domain
without three level-1 cards. Call it at server startup and expose it as
`npm run check:catalog` via `tsx`. Keep the HTTP/UI verification manual for now,
with the matrix in section 15. If the project later adds Vitest, these pure
functions are easy to unit test.

### 11.19 Header and drawer crowding

**Concern:** The Spotlight plan already noted header crowding. Adding a
character name, portrait, and class to the player header could make it worse.

**Recommendation:** Keep the character identity in the Character drawer and the
participant strip, not in the top header. The header keeps the session title,
Spotlight badge, and GM controls. The drawer is the place for the full sheet.

## 12. Clarification questions

Each question has my recommended default. The blocking ones are marked.

1. **Heritage terms (blocking):** Should we use **Ancestry** and **Community**
   instead of "race"? Recommended: yes, both required.
2. **Selection exclusivity (blocking):** Should a character be selectable by only
   one player per live room? Recommended: yes, with a 409 conflict and automatic
   release on switch or kick.
3. **Player editing (blocking):** Should a player be able to edit the character
   assigned to them? Recommended: yes; otherwise the GM must fix every typo.
4. **Portraits (blocking):** Do you want portrait upload plus a circular portrait
   on the player token in phase one? Recommended: yes. If not, we use generated
   initials and keep the existing token shapes.
5. **Stats scope (blocking):** Is the phase-one sheet display-only, with no live
   HP/Stress/Hope/Armor tracking? Recommended: yes.
6. **Save Campaign behavior:** May Save Campaign keep the GM on the editor after
   saving (with a Saved confirmation) so characters can be added immediately?
   Recommended: yes. The Exit button still returns to the dashboard.
7. **Campaign characters for new campaigns:** If we keep the current
   navigate-to-dashboard behavior, is it acceptable that a new campaign must be
   saved and reopened before adding characters? Recommended: avoid this by
   adopting question 6.
8. **Domain cards:** Should the creator require exactly two level-1 cards from
   the class's two domains? Recommended: yes, with a six-card choice.
9. **Hidden characters:** Should the GM get a **Visible to players** toggle?
   Recommended: yes, default visible.
10. **Content depth:** Is it acceptable for phase one to show names, class
    numbers, and short original summaries rather than full SRD card text?
    Recommended: yes. Full text can follow under the DPCGL attribution.
11. **Creator layout:** Do you prefer a four-step wizard or one long form?
    Recommended: wizard, especially for phones.
12. **GM assignment:** Does the GM need to assign a character to a specific
    player in phase one, or is player self-selection enough? Recommended:
    self-selection only; the GM can kick a participant to free a character.
13. **Cross-session identity:** Is re-selecting a character each new session
    acceptable for now? Recommended: yes; accounts are a later feature.
14. **Multiple characters:** Is a shared campaign pool with one active character
    per player per session the right model, rather than each player owning a
    private list? Recommended: yes.
15. **Portrait cleanup:** Is it acceptable to leave unused portrait files in
    `uploads/` during alpha? Recommended: yes; add cleanup later.

## 13. Step-by-step implementation plan

### Phase 0 — Confirm decisions

- Resolve the blocking questions in section 12.
- Update this document's status to Approved.
- Create the implementation branch from `main`.

Exit criteria: no open blocking questions.

### Phase 1 — Shared types and Daggerheart catalog

Deliverables:

- `src/shared/daggerheart/types.ts`: catalog types and character types.
- `src/shared/daggerheart/catalog.ts`: 13 classes, 26 subclasses, 24
  ancestries, 15 communities, 10 domains, 30 level-1 cards, armor table.
- `src/shared/daggerheart/derive.ts`: `deriveCharacterSheet`, `validateCharacterInput`.
- `src/shared/daggerheart/validate.ts`: `validateDaggerheartCatalog`.
- `src/shared/daggerheart/attribution.ts`: attribution text.
- Extend `src/shared/types.ts` with `PublicCharacterSummary`,
  `CharacterListItem`, and `PublicParticipant.character`.
- Call the catalog validator at server startup; add `npm run check:catalog`.

Exit criteria:

- `npm run typecheck` passes.
- Catalog validation passes.
- Every class has two subclasses and two domains.
- Every class has six level-1 cards available (three per domain).
- No duplicate ids.

### Phase 2 — Database and hydration

Deliverables:

- `campaignCharacters` table and `characterSource` enum in
  `server/db/schema.ts`.
- `roomParticipants.characterId` and the unique partial index.
- Migration `0002_campaign_characters.sql`.
- `loadRoomAggregate` left-joins character summaries.
- `ServerParticipant` carries the assigned summary.
- `copyCampaign` duplicates characters with new ids.

Exit criteria:

- Migration applies cleanly to a fresh database and to the existing Docker
  database.
- Existing campaigns, scenes, tokens, and the active room are unchanged.
- A room with no assignments hydrates with `character: null`.
- Copying a campaign copies its characters.

### Phase 3 — Server character service and GM API

Deliverables:

- `server/characters.ts` with list/get/create/update/delete.
- Validation and derived-stat calculation.
- GM routes in `server/index.ts`.
- `characters:changed` broadcast for the active room.
- Max 100 characters per campaign.
- Delete clears live assignments and resets token labels.

Exit criteria:

- GM can create, read, update, and delete characters over HTTP.
- Invalid class/subclass/card combinations are rejected.
- A character from another campaign returns 404/403.
- Deleting an assigned character clears the assignment and token labels.
- No browser console errors during the GM flow.

### Phase 4 — Player API and assignment

Deliverables:

- `requireParticipant` helper.
- Room character list/get/create/update routes.
- `PUT/DELETE /api/rooms/:id/character` assignment.
- `setParticipantCharacter` and `clearParticipantCharacter` in `server/rooms.ts`.
- Unique-violation handling.
- Token label updates across every scene.
- `participants:update`, `tokens:changed`, and `characters:changed` broadcasts.
- GM cookie access on room read routes.

Exit criteria:

- Two participants cannot claim the same character.
- Switching releases the previous character.
- Reload and reconnect restore the assignment.
- Kicking a participant frees the character.
- The token label changes in all scenes.
- A player cannot create a character in a room without a campaign.
- A player cannot edit another player's character.

### Phase 5 — Campaign builder Characters section

Deliverables:

- `CharacterSection`, `CharacterEditorDialog`, `CharacterPortrait`.
- Full-width Characters card below the scene layout and above the Campaign
  action bar.
- Campaign action bar moved to the footer; Scene actions stay in the scene
  card.
- Modal through a portal.
- Add/Edit/Delete with independent immediate persistence.
- Hidden/visible toggle.
- Live assignment badge.
- New-campaign disabled state.
- Optional Save Campaign stay-on-editor change per question 6.

Exit criteria:

- GM can add, edit, and delete characters from the campaign editor.
- The campaign Save button does not modify characters.
- Character changes alone do not trigger the unsaved-changes prompt.
- Deleting an assigned character warns and clears the assignment.
- The layout works at desktop and narrow widths.
- No nested-form warnings or console errors.

### Phase 6 — Player selector page

Deliverables:

- `/session/:roomId/characters` route.
- `CharacterSelectorPage`.
- List, availability, selected-by-you, taken-by-other, empty, loading, and error
  states.
- Select and switch actions.
- Participant-token auth and join redirect.
- Created-character highlight via `?created=<id>`.

Exit criteria:

- A player can select an available character.
- A taken character is disabled with the owner's name.
- A 409 conflict refreshes the list and shows the message.
- Reloading the selector preserves the selected state.
- Selecting returns to the session with the character visible in the Character
  tab.
- A player without a participant token is redirected to join.

### Phase 7 — Creator wizard

Deliverables:

- `/session/:roomId/characters/new` and
  `/session/:roomId/characters/:characterId/edit` routes.
- Four-step wizard with sticky summary.
- Identity, class, heritage, details/review steps.
- Portrait upload and removal (if approved).
- Trait editing, two experiences, two level-1 domain cards.
- Shared derivation preview.
- Validation and error summary.
- Create/update API calls.
- Post-save highlight in the selector.

Exit criteria:

- A player can create a valid character for every class.
- Invalid combinations are blocked client-side and server-side.
- Changing class clears invalid subclass/card selections.
- The review step matches the saved sheet.
- The new character appears in the selector and the GM campaign list.
- The form is usable at 390 px and with the keyboard.
- Double-submit is prevented.

### Phase 8 — Session sheet, domain cards, and tokens

Deliverables:

- `CharacterSheet`, `CharacterDomainCards`, `CharacterPortrait`.
- Player Character drawer integration with empty/selected/error states.
- Domain cards drawer.
- GM Stats drawer uses the assigned character sheet.
- Token label updates and circular portrait rendering.
- Participant strip secondary character name.
- `characters:changed` refresh in `useRoomSocket`.
- Keep Spotlight locks and movement controls unchanged.

Exit criteria:

- The selected character's stats appear in the Character tab.
- The two domain cards appear in the Domain cards tab.
- The player's token label and portrait update.
- The GM can open a player's assigned sheet from the token Stats button.
- Deleting the character while selected shows a clear choose-another state.
- Spotlight behavior and player movement are unchanged.
- Pings, pointers, drawers, notes, and stats remain usable.

### Phase 9 — Documentation, polish, and verification

Deliverables:

- README: setup, character flow, test steps, attribution.
- `ALPHA_IMPLEMENTATION.md`: schema, API, socket events, persistence, security.
- `ATTRIBUTION.md` or the README attribution block.
- Styling polish, responsive checks, reduced-motion check.
- Typecheck, build, audit.
- Browser test matrix with one GM and two players.
- Migration test on the existing Docker database.
- Cleanup of test campaigns/characters.

Exit criteria:

- All acceptance criteria in section 14 pass.
- `npm run typecheck`, `npm run build`, and `npm audit --omit=dev` pass.
- No console errors after the final reload.
- The original Docker database and campaigns are intact.
- No temporary database or workaround is used. If Docker or PostgreSQL fails,
  stop and report it.

## 14. Acceptance criteria

- The campaign editor shows a Characters section between the scene editor and
  the Campaign buttons.
- The GM can create, edit, and delete playable characters.
- Player-created characters appear in the GM campaign list.
- The GM can hide a character from players.
- A player can open the selector from the Character tab.
- A player can select an available character.
- A character can be selected by only one player per live room.
- A player can switch characters and the old one is released.
- A selected character survives reload and reconnect within the same session.
- The Character tab shows the selected character's name, class/subclass,
  ancestry/community, vitals, traits, experiences, equipment, and features.
- The Domain cards tab shows the two chosen cards.
- The player's token label becomes the character name.
- If portraits are enabled, the token shows the portrait; otherwise it keeps
  the shape and initials.
- The GM can view a player's character sheet from the token Stats button.
- Deleting an assigned character clears the assignment and shows a choose-another
  state.
- Copying a campaign copies its characters.
- A room without a campaign rejects player character creation with a clear
  error.
- Players cannot edit another player's character.
- Players cannot set hidden/source/derived fields.
- The campaign Save button does not wipe characters.
- The Spotlight, scene switching, token movement, pings, and pointers still work.
- `npm run typecheck`, `npm run build`, and `npm audit --omit=dev` pass.
- No browser console errors.
- The existing Docker database and campaigns remain intact.

## 15. Test plan

### Setup

- Run the normal Docker PostgreSQL on port 5433 via `.env`.
- Run the API on 3001 and Vite on 5173.
- Create a test campaign with two scenes and a grid.
- Open one GM tab and two player tabs.
- Use the existing join screen for each player.

If Docker, the database, or a normal startup command fails, stop and report the
exact issue. Do not substitute a different database or port.

### Scenarios

| # | Scenario | Expected |
|---|---|---|
| 1 | GM opens the campaign editor | Characters section is visible in the right order |
| 2 | GM adds a Core character | It appears in the list and persists after reload |
| 3 | GM adds a Hope & Fear character | Ruleset badge is correct |
| 4 | GM edits a character | Name, class, heritage, and cards update |
| 5 | GM deletes a character | It disappears; confirmation was required |
| 6 | GM hides a character | Player selector does not show it; GM list does |
| 7 | Player opens the selector | Visible characters and statuses are correct |
| 8 | Player creates a character | Saved, returned to selector, highlighted |
| 9 | Player selects a character | Token label and sheet update |
| 10 | Second player tries the same character | Disabled card; direct request returns 409 |
| 11 | Player switches characters | Old character is released; new sheet appears |
| 12 | Player reloads the session | Selection survives |
| 13 | Player reconnects after a network drop | Selection survives |
| 14 | GM views a player's sheet | Read-only sheet matches the player's |
| 15 | GM edits an assigned character | Player sheet refreshes; token label updates if renamed |
| 16 | GM deletes an assigned character | Player gets a choose-another state; token resets |
| 17 | GM kicks a player | Character is freed and selectable again |
| 18 | Player tries to edit another player's character | Rejected |
| 19 | Player tries to set hidden/source/stats | Server ignores or rejects |
| 20 | Room without a campaign | Player creation is rejected with a clear message |
| 21 | Copy campaign | Characters are copied, unassigned |
| 22 | Delete campaign | Characters are deleted by cascade |
| 23 | Save campaign after adding characters | Characters remain |
| 24 | Old builder tab saves scenes | Characters remain |
| 25 | Scene switch | Token labels are correct in the new scene |
| 26 | Spotlight on/off | Character movement lock still works |
| 27 | Ping and pointer | Still work with character tokens |
| 28 | Narrow width (390 px) | Selector, creator, and sheet are usable |
| 29 | Keyboard-only creator | All steps and cards are reachable |
| 30 | Server restart | Characters, assignments, and sheets survive |

### Database checks

- `campaign_characters` rows match the UI.
- `room_participants.character_id` is set and cleared correctly.
- The unique index rejects a duplicate assignment.
- Deleting a character sets `character_id` to null.
- Deleting a campaign cascades to its characters.
- Existing scene and token rows are unchanged by the migration.

## 16. Risks and rollback

| Risk | Mitigation |
|---|---|
| Stale builder tab deletes characters | Characters use independent CRUD; campaign save ignores them |
| Two players share a sheet | Unique partial index + 409 handling |
| Player edits another sheet | Server checks assignment; GM-only campaign routes |
| Player uploads malicious files | Reuse multer MIME/extension/size checks; validate URL |
| SRD licensing mistake | Use SRD 2.0 only; add attribution; no official art/logos |
| Catalog typo breaks creation | Startup catalog validator + `check:catalog` |
| Migration breaks existing data | Additive migration; test on the Docker DB; no destructive SQL |
| Orphan portrait files | Accept for alpha; add cleanup later |
| Scope creep into combat automation | Phase-one non-goals are explicit |
| Header crowding | Keep identity in the drawer and participant strip |

Rollback:

- Revert the feature commits.
- Keep the additive migration; or run the rollback SQL in section 7.6 if a clean
  removal is required.
- Existing campaigns, scenes, and tokens are unaffected either way.

## 17. PR breakdown

Keep each branch focused, per `AGENTS.md`.

1. **PR 1 — Character catalog and backend**
   - Shared types and catalog.
   - Schema and migration.
   - Character service, GM API, player API, assignment, broadcasts.
   - Catalog validator and server-side tests-by-script.
   - No user-facing UI yet.
2. **PR 2 — GM campaign editor**
   - Characters section, modal form, delete, hidden toggle, layout change,
     Save Campaign behavior.
3. **PR 3 — Player selector and creator**
   - Selector page, creator wizard, portrait upload, assignment UI, validation.
4. **PR 4 — Session display and docs**
   - Character sheet, domain cards, GM Stats drawer, token label/portrait,
     participant strip, README/implementation notes/attribution.

If PR 3 becomes too large, split the selector from the creator wizard. Each PR
should merge before the next branch is created, unless a deliberate stack is
approved.

## 18. Future passes

- Full SRD domain-card text and rules.
- Live HP, Stress, Hope, and Armor tracking with server events.
- Conditions, rests, and Hope/Stress spending.
- Leveling and level-gated cards.
- Vault/loadout management.
- Persistent player accounts and cross-session character ownership.
- Character import/export and printable sheets.
- Homebrew classes, ancestries, communities, and cards.
- Portrait clipping inside every token shape.
- NPC and adversary stat blocks.
- GM assignment override and a character roster in the session drawer.
- Automated tests for catalog, derivation, and assignment.

## Appendix A — SRD attribution

If we include SRD names or text, add this attribution to the README and an
in-app About/Attribution area:

> This product includes materials from the Daggerheart System Reference Document
> 2.0, © 2026 Critical Role, LLC, under the terms of the Darrington Press
> Community Gaming (DPCGL) License. More information can be found at
> https://www.daggerheart.com. There are no previous modifications by others.

Also link to https://darringtonpress.com/license/. Do not use the Daggerheart
or Darrington Press logos or official art in phase one. If the app is later
distributed as a product, review the DPCGL's logo and format requirements.

## Appendix B — Phase-one content inventory

| Content | Count | Notes |
|---|---|---|
| Classes | 13 | 9 core + 4 Hope & Fear |
| Subclasses | 26 | 2 per class |
| Ancestries | 24 | 18 core + 6 Hope & Fear |
| Communities | 15 | 9 core + 6 Hope & Fear |
| Domains | 10 | Includes Dread from SRD 2.0 |
| Level-1 domain cards | 30 | 3 per domain |
| Sheet fields | ~20 | Identity, vitals, traits, experiences, equipment, features, cards |

## Appendix C — Suggested file map

```text
src/shared/daggerheart/
  types.ts
  catalog.ts
  derive.ts
  validate.ts
  attribution.ts
  index.ts

server/
  characters.ts
  db/schema.ts
  db/migrations/0002_campaign_characters.sql
  rooms.ts
  index.ts
  socket.ts

src/client/
  pages/CharacterSelectorPage.tsx
  pages/CharacterCreatorPage.tsx
  pages/CampaignBuilderPage.tsx
  pages/SessionPage.tsx
  pages/GmSessionPage.tsx
  components/CharacterPortrait.tsx
  components/CharacterSummaryCard.tsx
  components/CharacterSheet.tsx
  components/CharacterDomainCards.tsx
  components/CharacterSection.tsx
  components/CharacterEditorDialog.tsx
  components/CharacterCreatorSteps.tsx
  components/SessionDrawers.tsx
  components/ParticipantStrip.tsx
  components/SceneStage.tsx
  components/ShapeIcon.tsx
  hooks/useRoomSocket.ts
  lib/storage.ts
  styles.css
  App.tsx
```

## Appendix D — Open review checklist

- [ ] Confirm Ancestry + Community terminology.
- [ ] Confirm per-room exclusivity.
- [ ] Confirm player editing scope.
- [ ] Confirm portrait upload and circular token portrait.
- [ ] Confirm display-only stats for phase one.
- [ ] Confirm Save Campaign stay-on-editor behavior.
- [ ] Confirm hidden-character toggle.
- [ ] Confirm short summaries instead of full SRD card text.
- [ ] Confirm the four-step wizard.
- [ ] Confirm the PR breakdown and merge order.
