# Character Creator Plan

Status: Approved for implementation. This plan is limited to the character
creator core. Placement, GM/NPC copy-back, drag-and-drop, per-scene reset, and
catalog/stat expansion are in `FOLLOW_UPS.md`.

## Revision notes (eighth review)

This revision separates the creator from adjacent session-token work:

- **The plan is split into two documents:**
  - this file covers only the character creator: catalog, persistence,
    creation/editing, selection, sheet, token name/face, and character image
    upload for the GM and the player;
  - `FOLLOW_UPS.md` covers persistent character placement, GM/NPC token
    copy-back, scene preview and drag-and-drop builder placement, per-scene
    clear placements, expanded catalog, stats adjustments/tracking,
    between-session editing, and polish.
- **Player character-image upload is part of the core** (Phase 6). Players can
  upload or remove a 5 MB image for the character they created or are assigned,
  and the GM image path is unchanged.
- **Placement, End Session copy-back, campaign scene mapping, and token deletion
  tracking are removed** from the core schema, API, client, acceptance criteria,
  tests, and PRs.
- **The core is remapped to 9 PRs.** Persistent placement (F1) and GM/NPC
  copy-back (F2) follow the core. F2 is still required before live token
  creation is considered complete.
- **No open clarifications.**

## Document split

| Document | Scope |
|---|---|
| `CHARACTER_CREATOR_PLAN.md` | Catalog, character persistence, create/edit/delete, selection, sheet, domain cards, token name/face, GM and player character images |
| `FOLLOW_UPS.md` | Persistent placement, GM/NPC copy-back, scene preview/drag-and-drop, per-scene reset, expanded catalog, stat adjustments/tracking, between-session editing, polish |

The creator core must not depend on a follow-up to be usable. A follow-up may
extend the same tables later with an additive migration.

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
- The creator lets the player choose a class/subclass and heritage (Ancestry
  and Community in Daggerheart) from the core ruleset and the *Hope & Fear*
  expansion.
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

- Characters are campaign-level and persistent. Player selection is
  session-level.
- A live session exposes the campaign characters to players.
- The GM and the player use the same character data but enter through different
  screens.
- Each player selects one character per live session. No two players in the same
  room may select the same character.
- The player login owns the marker's shape and color. The character owns the
  token's face, name, and stats. Persistent grid position is a follow-up.
- Phase one is a working flow with a deliberately limited catalog, not a
  complete rules engine.

### Assumptions I am making

1. **Heritage means Ancestry and Community.** Daggerheart does not use race. The
   review has confirmed Ancestry and Community, both required, with no separate
   race field.
2. **Characters belong to a campaign and persist.** A player-created character
   is added to the campaign attached to the live room, so the GM sees it in the
   campaign editor and it survives the session.
3. **The character pool is shared and exclusive per room.** Players select from
   the campaign's characters; a unique database constraint stops two players
   from selecting the same character in the same live room.
4. **The player login owns the marker; the character owns the face and
   stats.** Shape and color always come from the player's join choices. The
   character supplies the name, initials or uploaded image, and stats. Persistent
   grid placement is a follow-up.
5. **Character saves are independent of the campaign save.** The current
   campaign save replaces every scene and token. Characters need their own
   persistence, or a stale builder tab could delete characters created during a
   live session.
6. **The SRD 2.0 is the content source, but phase one uses a small starter
   catalog.** The license allows digital character tools with attribution. The
   first slice should prove the flow with a limited set of classes, ancestries,
   communities, and level-1 cards (section 8).
7. **Stats are simplified and display-only for now.** Character editing is in
   scope; live HP, Stress, Hope, and Armor tracking are not.
8. **Placement persistence is a follow-up.** The creator ships with room-scoped
   tokens. Characters still own the token's name/label, face, and stats.
   Persistent cells, selection-before-movement, and End Session finalization are
   in `FOLLOW_UPS.md` (F1).

### What this plan does not change

- The existing scene builder, grid editor, token editor, launch flow, join
  flow, pointer/ping behavior, and Spotlight behavior stay as they are.
- The campaign's scene save payload stays `{ name, scenes }`.
- Player marker color and shape still come from the join screen.
- Token collision, hidden-token reveal, movement rules, and placement
  persistence are unchanged in the core. Persistent character placement is in
  `FOLLOW_UPS.md` (F1).

## 3. Goals

- Give every player a persistent character in the campaign pool.
- Let the GM prepare playable characters before a session.
- Let a player create a character without GM help.
- Show the selected character's sheet, stats, and domain cards in the session.
- Make the character the token's name and face while the player's login keeps
  the marker color and shape.
- Build a reusable Daggerheart catalog that later passes can expand without
  rewriting the character table or the session UI.
- Keep all character data server-validated and tied to the correct campaign.

## 4. Non-goals for phase one

- Full Daggerheart rules automation: rolls, damage, conditions, rests, Hope and
  Stress spending, armor thresholds, weapon damage, or domain-card effects.
- Live stat tracking (HP, Stress, Hope, Armor) and combat automation.
- Leveling, level-gated domain cards, vault/loadout management, or multiclassing.
- Persistent player accounts. Characters persist in the campaign, but selection
  is per session.
- Player portraits. Players are represented by name, color, and shape only.
- Persistent character placement, selection-before-movement, and End Session
  character finalization. These are in `FOLLOW_UPS.md` (F1).
- Full drag-and-drop character placement in the campaign editor, scene character
  preview, and per-scene clear placements. These are in `FOLLOW_UPS.md` (F5, F6).
- Copying GM/NPC token positions, hidden state, labels/renames, new tokens, or
  deletions from a live session back into the campaign. This is in
  `FOLLOW_UPS.md` (F2) and is required before live token creation is complete.
- Expanded catalog beyond the starter slice and sourced stat adjustments or live
  tracking. These are in `FOLLOW_UPS.md` (F3, F4).
- NPC or adversary stat blocks. This is playable characters only.
- Homebrew classes, ancestries, communities, or cards.
- Character import/export.
- Multiple characters assigned to one player at the same time.
- Mobile-native layouts. Responsive web layouts are in scope.

## 5. Decisions

### Confirmed by review

| # | Decision | Detail |
|---|---|---|
| 1 | Heritage | **Ancestry** and **Community**, both required. No separate Race field. |
| 2 | Character persistence | Characters persist in the campaign. Player selection is per live session. |
| 3 | Character/player pairing | One character per player per live session, assigned at the selector. A character can be chosen by a different player in a later session. |
| 4 | Exclusivity | Enforced by a unique partial index on `(room_id, character_id)`. Two players in one room cannot select the same character. |
| 5 | Write access | The GM can edit any character. The assigned player can edit their character while the session is active. |
| 6 | Player marker | Shape and color always come from the player login. Players do not have their own portraits; character images are separate. |
| 7 | Character image | Optional. The **GM** or the **assigned player** can upload an image, 5 MB maximum. Until then it shows the character's initials. The image fills the player's token shape. |
| 8 | Token label | The assigned character's name is the token label and accessible name. The player name appears only in the session Table bar. |
| 9 | Character avatar | Character avatars in the selector, sheet, and GM list are circles. The board token uses the player's chosen shape. |
| 10 | Stats | Approved: class/ancestry/community plus traits/cards set the base. Phase one does not expose free-form stat fields. Sourced adjustments and live tracking are in `FOLLOW_UPS.md` (F4). |
| 11 | Character saves | Characters save immediately and independently of Save Campaign. |
| 12 | Save feedback | Save Campaign keeps the GM on the editor and shows a small success check. Exit and Dashboard are the ways back. |
| 13 | Catalog | Starter catalog confirmed: Bard, Guardian, Witch, Warlock; 6 ancestries; 4 communities; 6 domains; 18 level-1 cards. The full catalog is `FOLLOW_UPS.md` (F3). |
| 14 | Domain cards | Pick two level-1 cards from the class's two domains. |
| 15 | Selectable | The GM character editor has a **Selectable** toggle. Non-selectable characters do not appear in the player selector. The toggle does not appear in the player editor. |
| 16 | Table bar | Player name only. It is the one place where the player name, shape, and color are paired. |
| 17 | Token color with an image | Once an image is present, the player color appears only in that player's pings and in the Table bar. The token uses a neutral outline. |
| 18 | Selection UI | Standardize on **Select character**. The selector behaves like the join color/shape picker; selected characters become unavailable to other players. A **Clear selection** option is available inside the selector. No GM assignment override. |
| 19 | Creator | Confirmed **3-step wizard**: Class/Subclass, Ancestry/Community, Character details. |
| 20 | Last-played hint | A localStorage hint highlights the character this browser selected last. Not authoritative. |
| 21 | Campaign-editor reflection | The required reflection is the **Characters section** (list/add/edit/delete). No scene character selector, preview, or builder drag-and-drop. Those are `FOLLOW_UPS.md` (F5). |
| 22 | Between-session editing | Deferred. The GM prefers to be present for player edits; level-up changes happen in-session with GM guidance. See `FOLLOW_UPS.md` (F7). |
| 23 | Scope boundary | Persistent placement, selection-before-movement, per-scene reset, and GM/NPC copy-back are **not** in the creator core. They are `FOLLOW_UPS.md` F1/F2/F6. |

### Remaining clarifications

None. The creator core is fully specified. Deferred work and its order are in
`FOLLOW_UPS.md`.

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
- A list of saved characters, sorted by name. Each row shows the circular
  character avatar (initials or uploaded image), name, class/subclass,
  ancestry/community, a `GM` or `Player` source badge, a **Selectable** or
  **Not selectable** badge, and whether the character is selected in the live
  session.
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
player's initials and they will need to select another character.

**Save Campaign behavior (confirmed):** the GM stays on the editor after a
successful save. A small check icon and "Saved" label appear beside the Save
Campaign button, then fade after a few seconds. The URL changes to the edit
route when a new campaign is created. **Exit** and the **Dashboard** link are
the only ways back to the dashboard. This also lets the GM add characters
immediately after the first save.

### 6.2 GM: character form

The GM form uses the same 3-step structure as the player creator, plus a
GM-only **Selectable** toggle:

1. Class and subclass.
2. Ancestry and community.
3. Character details: name, pronouns, character image (optional upload or
   remove), traits, experiences, domain cards, review, and the GM-only
   **Selectable** toggle.

The GM can edit any character in the campaign, including player-created ones.
Phase one does not add free-form stat overrides; stats are derived from the
selected class and heritage so the data stays consistent. Sourced adjustments
for domain cards and leveling are a later phase.

The GM and participant character image uploads use a dedicated character-image
route with a 5 MB limit. The image is square-cropped for the circular avatar and
clipped to the player's shape on the board token.

### 6.3 Player: Character tab

The player Character drawer currently shows the session name, the token
movement control, and a stats placeholder.

Proposed behavior:

- **No character selected:** show a clear empty state and a primary **Select
  character** button, which navigates to `/session/:roomId/characters`.
- **Character selected:** show the circular character avatar (initials or
  image), character name, class/subclass, ancestry/community, the sheet, a
  **Select character** button to change the selection, and an **Edit character**
  button because the assigned player has write access.
- The selector shows a small **Clear selection** action when the player already
  has a character. The main entry point and the change action stay labeled
  **Select character** for consistent terminology.
- The existing token movement control stays where it is, including the
  Spotlight lock behavior. Movement gating until a character is selected is not
  part of the creator core; it is `FOLLOW_UPS.md` (F1).
- The character name is the primary identity in the drawer. The player name
  stays in the Table bar; do not put it back on the token.

### 6.4 Player: character selector

Route: `/session/:roomId/characters`

- Header: **Select character** and a **Back to session** link.
- A **Create a character** primary button is added with the Phase 7 creator;
  Phase 6 lists existing characters only.
- A grid or list of **selectable** campaign characters. Non-selectable
  characters are absent.
- Each card shows the circular character avatar (initials or image), name,
  class/subclass, ancestry/community, source badge, and status:
  - **Available** — Select button.
  - **Selected by you** — Selected state, plus **Add image** / **Change image**
    and **Remove image** actions for that character.
  - **Selected by another player** — disabled, with "Selected by <name>".
- The selector behaves like the join color/shape picker: once a character is
  selected, it becomes unavailable to other players until that player switches.
- Selecting a character calls the server, then returns to the session.
- If the player already has a character, selecting a different one switches
  the assignment and releases the old one. There is no GM assignment override.
- A small **Clear selection** action releases the current character without
  choosing another. The main button remains **Select character**.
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

A three-step wizard:

1. **Class** — ruleset filter (All, Core, Hope & Fear), the phase-one class
   cards, and each class's two subclasses. Show domains, starting Evasion,
   starting HP, and the suggested trait array.
2. **Heritage** — ancestry and community cards with a ruleset badge and a short
   description.
3. **Character** — name, pronouns, optional character image (upload or remove),
   traits prefilled from the class but editable, two experiences, two level-1
   domain cards from the class's domains, a preview of the resulting
   sheet/domain cards, and a review summary. **Create character** saves.

Identity lives at the top of step 3 rather than in a separate step. This matches
the requested class → heritage → character flow and avoids an almost-empty
identity step.

Behavior:

- The catalog is bundled into the client and server from the same shared
  module, so there is no catalog API.
- Only the phase-one starter catalog is shown. Expanding the catalog later is a
  data change, not a form redesign.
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
  `/session/:roomId/characters/:characterId/edit`, prefilled. The server allows
  this only while that character is assigned to the caller.
- The creator can upload, replace, or remove a character image through the
  participant character-image route. The returned `/uploads/...` URL is included
  in the create/update payload. A character with an existing image still displays
  it; initials remain the fallback.
- The creator does not show **Selectable**. New characters default to
  selectable; the GM can change that later in the campaign editor.

### 6.6 Player: session sheet and domain cards

**Character tab** sections:

- Header: circular character avatar (initials or image), name, pronouns, level,
  class/subclass, ancestry/community, ruleset badge.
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

**Token behavior after selection:** see section 6.7. In short, the player keeps
their login shape. With no image, the player color fills the shape and the face
shows the character's initials. With an image, the image fills the shape with a
neutral outline, and the player color appears only in that player's pings and in
the Table bar. The token label becomes the character name; the player name
appears only in the Table bar.

### 6.7 Token identity

The creator supplies the character's name and face. Placement persistence is a
follow-up.

#### Visual mapping

| State | Shape | Color | Face | Token label / aria | Table bar |
|---|---|---|---|---|---|
| No character selected | Player login shape | Player login color | Player initials | Player name | Player name only |
| Character selected, no image | Player login shape | Player login color | Character initials | Character name | Player name only |
| Character selected, image uploaded | Player login shape | Image fill; neutral outline (no player color) | Character image clipped to the shape | Character name | Player name only |

- Character avatars in the selector, sheet, GM list, and campaign editor are
  **circles**, with initials or the uploaded image.
- Board tokens always use the player's login shape. The character never changes
  the shape.
- **No image:** the player color fills the shape and the face shows the
  character's initials.
- **Image present:** the image fills the shape with a neutral outline. The player
  color appears only in that player's pings and in the Table bar.
- The existing SVG shape definitions can be reused as clip paths for the image,
  so the heart, teardrop, star, and other shapes keep their silhouettes.
- Pings and pointers keep the player's shape and color.
- The player name is no longer the token label when a character is selected. It
  appears only in the Table bar.
- If an image fails to load, fall back to the character's initials rather than
  showing a blank token.
- Initials use the first letters of the first two words, or the first two
  graphemes of a single-word name. Trim whitespace before deriving them.

#### Placement is a follow-up

The creator core does **not** persist token positions, require a character
before movement, or finalize placements at End Session. Those behaviors are in
`FOLLOW_UPS.md` (F1). The core keeps existing room-scoped token behavior:

- The participant still owns the room token, color, and shape.
- The character supplies the token label, accessible name, and face.
- Placement, collisions, scene-switch restore, selection-before-movement, and
  End Session character finalization are added by F1.
- Per-scene clear placements are F6.

The campaign editor's required reflection is the **Characters section** (list,
add, edit, delete). There is no scene character selector or preview. Full
drag-and-drop builder placement and a read-only preview are `FOLLOW_UPS.md` (F5).
GM/NPC token copy-back is `FOLLOW_UPS.md` (F2).

### 6.8 Permissions

| Action | GM | Player |
|---|---|---|
| List campaign characters | Yes | Yes, for the active room's campaign |
| Create a character in the campaign editor | Yes | No |
| Create a character from the session | Yes, via campaign editor | Yes |
| Edit any character | Yes | No |
| Edit their assigned character | Yes | Yes |
| Upload a character image | Yes, any character | Yes, their created or assigned character |
| Delete a character | Yes | No |
| Select a character | No assignment override | Yes, for themselves |
| Clear their selection | Via delete | Yes, via the selector |
| Move a player token | Yes, any token | Yes, their own token, subject to Spotlight |
| View any character sheet | Yes | Yes, for the campaign's characters |
| Toggle **Selectable** | Yes | No |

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
  imageUrl: string | null;
  source: CharacterSource;
  selectable: boolean;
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
  imageUrl: string | null;
  source: CharacterSource;
}

export interface CharacterListItem extends PublicCharacterSummary {
  assignedTo: { participantId: string; participantName: string } | null;
}

export interface GmCharacterListItem extends CharacterListItem {
  selectable: boolean;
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
show **Core** and **Hope & Fear** badges and filter the list. The module also
exports `PHASE_ONE_CATALOG`, the enabled-id list the creator and validator use;
expanding later is a data change rather than a form redesign. The catalog is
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
| `image_url` | text, nullable | Uploaded `/uploads/<uuid>.<png, jpg, or webp>` |
| `source` | `character_source` enum | `gm` or `player` |
| `selectable` | boolean, not null, default true | GM **Selectable** toggle; false hides it from the player selector |
| `created_at` | timestamptz, not null | |
| `updated_at` | timestamptz, not null | |

Indexes and checks:

- `campaign_characters_campaign_idx` on `(campaign_id)`.
- Check `name` length between 1 and 60.
- Check `image_url` matches the upload pattern or is null.
- Check `level = 1` in phase one, or allow 1–10 with the UI limited to 1.
- No unique name constraint. Duplicate names are allowed and disambiguated by
  class and ancestry.

Placement, campaign scene mapping, and token copy-back columns are not part of
the creator core. They are added by `FOLLOW_UPS.md` F1 and F2 in later additive
migrations:

- `campaign_characters.placements` and `room_scenes.campaign_scene_id` (F1);
- `room_tokens.campaign_token_id` and `room_token_deletions` (F2).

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

The stored snapshot is creator-owned character state. Token placement is not
stored in the creator core; it is added by `FOLLOW_UPS.md` F1.

Character create/update/delete can bump the campaign's `updated_at` so the GM
dashboard reflects character work.

### 7.6 Migration

Generate one additive migration with `npm run db:generate`. The repository
currently has `0000_rich_chameleon.sql`, so Drizzle produces the next numbered
migration (currently `0001_ambitious_marvel_zombies.sql`).

It creates the `character_source` enum, the `campaign_characters` table (with
`image_url` and `selectable`), the `room_participants.character_id` column, and
the unique partial index. No existing rows are rewritten. Existing rooms get
`character_id = null`.

Placement and copy-back columns are added later by `FOLLOW_UPS.md` F1 and F2 in
their own additive migrations.

Rollback for an alpha:

```sql
drop index if exists room_participants_character_unique;
alter table room_participants drop column if exists character_id;
drop table if exists campaign_characters;
drop type if exists character_source;
```

### 7.7 Copy and delete behavior

- **Copy campaign:** duplicate each character with a new id, keep the same
  image URL, copy the selectable flag, and leave assignments out. The copy has
  no live room. Placement maps are added and remapped by `FOLLOW_UPS.md` F1.
- **Delete campaign:** cascades to characters. The room's `campaign_id` is set
  to null by the existing FK, but a live room is normally ended first.
- **Delete character:** assignments are set to null by the FK. The server must
  also clear the in-memory participant summary, reset that participant's token
  label to the player name, and return the token face to the player initials
  before broadcasting.
- **Kick player:** deleting the participant row frees the character
  automatically. No extra cleanup is needed.

## 8. Phase-one rules content

### 8.1 Starter catalog strategy

The full SRD 2.0 catalog is larger than the first slice needs. Phase one ships
a curated `PHASE_ONE_CATALOG` of ids while keeping the catalog module shaped for
the full set. Expanding later means adding entries and enabling ids, not
redesigning the form or the database.

Confirmed first slice:

- **Classes (4):** Bard and Guardian from the core set; Witch and Warlock from
  *Hope & Fear*.
- **Subclasses (8):** the two per included class.
- **Ancestries (6):** Human, Elf, Dwarf (core); Aetheris, Gnome, Skykin
  (*Hope & Fear*).
- **Communities (4):** Highborne, Wanderborne (core); Duneborne, Hearthborne
  (*Hope & Fear*).
- **Domains (6):** Codex, Grace, Blade, Valor, Dread, Sage.
- **Level-1 cards (18):** three per included domain. Each class sees six cards
  (three from each of its domains) and picks two.
- **Stats:** the simplified sheet in section 8.5.

The starter slice is confirmed. If you later want a wider class list, all 13
classes and 26 subclasses are cheap to add because they are names plus two
numbers each. The real data burden is the ancestry/community features and the
cards.

### 8.2 Class reference

The table below is the full SRD 2.0 class inventory, kept for later expansion.
**Bold rows are in the confirmed first slice.**

| Class | Ruleset | Domains | Evasion | HP | Suggested traits (A/S/F/I/P/K) | Subclasses |
|---|---|---|---|---|---|---|
| Assassin | Hope & Fear | Blade, Midnight | 12 | 5 | +2/-1/+1/0/0/+1 | Executioners Guild, Poisoners Guild |
| **Bard** | Core | Codex, Grace | 10 | 5 | 0/-1/+1/0/+2/+1 | Troubadour, Wordsmith |
| Brawler | Hope & Fear | Bone, Valor | 10 | 6 | +1/+1/0/+2/0/-1 | Juggernaut, Martial Artist |
| Druid | Core | Arcana, Sage | 10 | 6 | +1/0/+1/+2/-1/0 | Warden of the Elements, Warden of Renewal |
| **Guardian** | Core | Blade, Valor | 9 | 7 | +1/+2/-1/0/+1/0 | Stalwart, Vengeance |
| Ranger | Core | Bone, Sage | 12 | 6 | +2/0/+1/+1/-1/0 | Beastbound, Wayfinder |
| Rogue | Core | Grace, Midnight | 12 | 6 | +1/-1/+2/0/+1/0 | Nightwalker, Syndicate |
| Seraph | Core | Splendor, Valor | 9 | 7 | 0/+2/0/+1/+1/-1 | Divine Wielder, Winged Sentinel |
| Sorcerer | Core | Arcana, Midnight | 10 | 6 | 0/-1/+1/+2/+1/0 | Elemental Origin, Primal Origin |
| **Warlock** | Hope & Fear | Dread, Grace | 11 | 5 | +1/-1/0/+1/+2/0 | Pact of the Endless, Pact of the Wrathful |
| Warrior | Core | Blade, Bone | 11 | 6 | +2/+1/0/+1/-1/0 | Call of the Brave, Call of the Slayer |
| **Witch** | Hope & Fear | Dread, Sage | 10 | 6 | 0/-1/0/+2/+1/+1 | Hedge, Moon |
| Wizard | Core | Codex, Splendor | 11 | 5 | -1/0/0/+1/+1/+2 | School of Knowledge, School of War |

### 8.3 Ancestries and communities

Both are required. Phase one stores the ids and shows the name plus short
feature summaries. Full feature text can follow later under the same license.

Ancestries:

- **Core starter:** Human, Elf, Dwarf.
- **Core later:** Clank, Drakona, Faerie, Faun, Firbolg, Fungril, Galapa, Giant,
  Goblin, Halfling, Infernis, Katari, Orc, Ribbet, Simiah.
- **Hope & Fear starter:** Aetheris, Gnome, Skykin.
- **Hope & Fear later:** Earthkin, Emberkin, Tidekin.

Communities:

- **Core starter:** Highborne, Wanderborne.
- **Core later:** Loreborne, Orderborne, Ridgeborne, Seaborne, Slyborne,
  Underborne, Wildborne.
- **Hope & Fear starter:** Duneborne, Hearthborne.
- **Hope & Fear later:** Freeborne, Frostborne, Reborne, Warborne.

### 8.4 Domains and domain cards

Ten domains exist in SRD 2.0: Arcana, Blade, Bone, Codex, Dread, Grace, Midnight,
Sage, Splendor, Valor.

The starter slice includes six domains: Codex, Grace, Blade, Valor, Dread, Sage.
Each has three level-1 cards, so the starter catalog has 18 cards. The creator
offers the six level-1 cards from the chosen class's two domains and requires
the player to choose two. Each card stores its name, domain, level, recall cost,
and a short original summary.

Examples: Arcana has Rune Ward, Unleash Chaos, and Wall Walk; Blade has Get Back
Up, Not Good Enough, and Whirlwind. The starter six domains are transcribed in
the same way. The full 10-domain/30-card set is a later data expansion.

### 8.5 Simplified sheet numbers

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
| Image | Optional character image; initials are the fallback |

The UI labels this as alpha content where appropriate. The server derives these
numbers; clients do not submit them on create or update. Character editing is in
scope; live stat tracking is not.

## 9. Server design

### 9.1 Character service

Create `server/characters.ts` for the pure campaign-character service:

```ts
listCampaignCharacters(campaignId)
getCampaignCharacter(campaignId, characterId)
createCampaignCharacter(campaignId, input, source)
updateCampaignCharacter(campaignId, characterId, input)
deleteCampaignCharacter(campaignId, characterId)
```

Create `server/roomCharacters.ts` for the room-facing operations:

```ts
listRoomCharacters(room, includeNonSelectable)
getRoomCharacter(room, characterId)
setParticipantCharacter(room, participantId, characterId)
clearParticipantCharacter(room, participantId)
```

`roomCharacters.ts` may import `rooms.ts` and `characters.ts`. `rooms.ts`
imports only the pure CRUD helpers from `characters.ts`, so there is no runtime
import cycle. The GM list route can enrich `listCampaignCharacters` with
active-room assignment and the selectable flag; keep that enrichment in
`roomCharacters.ts` or the route, not in the pure service.

Validation rules:

- Campaign exists.
- Character belongs to that campaign.
- Name is 1–60 characters; pronouns 0–40.
- Class, subclass, ancestry, community, and cards exist in the **enabled**
  phase-one catalog.
- Subclass belongs to the chosen class.
- Domain cards belong to the class's domains, are level 1, and there are exactly
  two distinct cards.
- Traits are integers in `[-1, 2]`.
- Experiences are at most two; names are non-empty; modifiers are fixed at +2.
- `imageUrl` is null or matches `/uploads/<uuid>.<png|jpg|webp>`.
- A campaign has at most 100 characters.
- Non-selectable characters are excluded from player lists and return 404 on
  player reads, unless the character is currently assigned to that participant.
  The GM list and GM reads include them.
- Players cannot set `source`, `selectable`, or derived stats; the server does.
  New player-created characters default to selectable.
- A player may set `imageUrl` only to an upload they just made through
  `/api/rooms/:id/character-images`. Creating a character accepts a returned
  upload URL; updating one accepts it only while the character is assigned to
  the caller. The URL must match `/uploads/<uuid>.<png|jpg|webp>`; arbitrary or
  remote URLs are rejected.
- A player update requires the character to be currently assigned to that
  participant in the active room. The GM can update any character.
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
| POST | `/api/character-images` | Upload a character image (GM auth, 5 MB) |

Character images use the dedicated 5 MB route rather than the 10 MB background
route. The returned `/uploads/...` URL is included in the create/update payload.

### 9.3 Player HTTP API

Player routes require a participant token in the `x-participant-token` header.
A valid participant token takes precedence on the shared read routes; the GM
cookie is used only when no participant token is supplied, so the GM can open a
player's sheet. The room character list also returns the caller's participant
summary so the selector can identify **Selected by you**; the single character
read returns it too, so the creator can verify that the character is assigned to
the caller before showing the edit form.

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/rooms/:id/characters` | List selectable characters + assignment status + the caller's participant summary |
| GET | `/api/rooms/:id/characters/:characterId` | Full sheet |
| POST | `/api/rooms/:id/characters` | Create a character in the room's campaign |
| PUT | `/api/rooms/:id/characters/:characterId` | Update, only if assigned to the caller |
| PUT | `/api/rooms/:id/character` | Assign the caller to a character |
| DELETE | `/api/rooms/:id/character` | Clear the caller's assignment |
| POST | `/api/rooms/:id/character-images` | Upload a character image (participant auth, 5 MB) |

The participant character-image route returns `{ url }` and does not attach the
upload to a character. The client then sends that URL as `imageUrl` in the
create/update payload. The player create/update routes accept `imageUrl` only
when it matches `/uploads/<uuid>.<png|jpg|webp>`, and an update requires the
character to be assigned to the caller. A character with a GM-uploaded image
displays it exactly the same way.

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
2. Verify the character belongs to the room's campaign and is selectable.
3. In a transaction, update `room_participants.character_id`.
4. Catch unique-violation `23505` and return "That character is already selected
   by another player."
5. Update every `room_tokens` row for that participant to the character name.
6. Update the in-memory participant summary and every in-memory scene token for
   that owner, including the token face source (initials or image).
7. Broadcast `participants:update` and `tokens:changed`.
8. Return the updated participant and character summary.

Clearing the assignment reverses steps 3–7, resetting the token label to the
participant name and the face to the player initials.

Placement restore on selection and character switch is not part of the creator
core. It is added by `FOLLOW_UPS.md` F1.

### 9.5 Live synchronization

Add a `characters:changed` socket event:

```ts
{ characterId?: string; reason: 'created' | 'updated' | 'deleted' }
```

- Any character create/update/delete (GM or assigned player) broadcasts to the
  active room if the campaign matches.
- Character update also refreshes the in-memory participant summaries, token
  labels, and token faces for any assigned players, then broadcasts
  `participants:update` and `tokens:changed`.
- Character delete clears assignments in memory, resets token labels, and
  returns the token face to the player initials.
- Toggling **Selectable** off removes the character from player selector lists
  but does not clear an existing assignment. Toggling it on makes it available
  again.
- The player Character tab and GM Stats drawer refetch on
  `characters:changed`.
- The selector page is a plain HTTP page; it refetches on mount, after a
  conflict, and when the user returns to the tab.

New room-state payloads:

- `PublicParticipant.character` carries the assigned summary, including the
  character name, initials source, and image URL.
- No full character list is added to `room:state`.

### 9.5a Placement and End Session are follow-ups

The creator core does not change token placement or End Session behavior.

- Persistent character cells, scene-switch restore, collision handling,
  selection-before-movement, and End Session character finalization are
  `FOLLOW_UPS.md` F1.
- GM/NPC token copy-back, including new tokens and campaign-linked deletions, is
  `FOLLOW_UPS.md` F2 and is required before live token creation is complete.

### 9.6 Errors

| Status | Message |
|---|---|
| 400 | Invalid character data. |
| 401 | Join the session before choosing a character. |
| 403 | That character belongs to a different campaign. |
| 403 | That character is not assigned to you. |
| 404 | Character not found. |
| 409 | That character is already selected by another player. |
| 409 | That character is not selectable. |
| 409 | This session has ended. |
| 422 | A specific validation message, such as "Choose exactly two domain cards." |

### 9.7 Security notes

- Never trust a character id from another campaign.
- Never trust `source`, `selectable`, or derived stats from a player. The server
  recalculates stats and gates player-supplied image URLs to the upload path
  pattern.
- Validate image URLs against the upload path pattern; do not accept arbitrary
  remote URLs.
- The GM and participant character-image routes use the same MIME and extension
  checks as campaign backgrounds, with a 5 MB limit. Background uploads remain at
  10 MB. The participant route requires a valid participant token and an active
  room; creating with an image requires the room to have a campaign, and updating
  an image requires the character to be assigned to the caller.
- A player update must verify the character is assigned to that participant in
  the active room, not merely that the participant is in the room.
- Add a per-room upload rate limit later if the app is exposed beyond a private
  table.
- Character summaries are visible to all participants in the room; full sheets
  require a valid participant token or the GM cookie.
- Non-selectable characters must be filtered from player list responses and
  return 404 on player reads, not 403, so their existence is not disclosed. The
  exception is a character already assigned to the calling participant; that
  player keeps access to the sheet.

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

- `src/client/components/CharacterAvatar.tsx` — circular avatar, initials or image
- `src/client/components/CharacterTokenFace.tsx` — initials/image clipped to the
  player's token shape
- `src/client/components/CharacterSummaryCard.tsx`
- `src/client/components/CharacterSheet.tsx`
- `src/client/components/CharacterDomainCards.tsx`
- `src/client/components/CharacterSection.tsx`
- `src/client/components/CharacterEditorDialog.tsx`
- `src/client/components/CharacterCreatorSteps.tsx` (or step components)
- `src/client/components/CharacterImageField.tsx` — shared player image
  upload/replace/remove control for the selector and creator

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
- `src/client/components/ParticipantStrip.tsx` — player name only; the Table bar
  is the player-to-shape/color mapping.
- `src/client/components/SceneStage.tsx` and `ShapeIcon.tsx` — token face
  (initials or image) clipped to the player's shape.
- `src/client/hooks/useRoomSocket.ts` — `characters:changed` and new participant
  fields.
- `src/client/styles.css` — new styles.
- `src/client/lib/storage.ts` — no change expected; reuse participant token.
- `src/client/lib/characterImages.ts` — participant 5 MB upload helper shared by
  the selector and creator.

### 10.2 Campaign builder integration

- Keep the existing `{ name, scenes }` snapshot for unsaved-change detection.
- Add a `CharacterSection` that owns its own fetch and modal state.
- The Characters card sits below `.builder-layout` and above the Campaign action
  bar.
- Move the Campaign action group out of the scene card into a full-width
  footer. Scene actions stay with the scene stepper.
- Render the character modal through a portal to avoid nested forms.
- Closing the character modal with unsaved fields asks before discarding.
- For a new campaign without an id, disable **Add character** and explain that
  the campaign must be saved first. After Save Campaign, stay on the editor,
  update the URL to the edit route, and enable the section immediately.
- Show a small check icon and "Saved" beside Save Campaign on success, then
  clear it after a few seconds. Do not navigate away.
- After a successful save, reset the unsaved-change baseline and keep the
  current scene. Exit and Dashboard warn only about unsaved campaign name/scene
  changes; character changes save immediately and do not trigger the warning.
- Show "Selected by <player> in the live session" when the active room is using
  the character.
- Show a **Selectable** / **Not selectable** badge per row.
- Deleting a character asks for confirmation; deleting an assigned character
  includes the player name in the warning.
- GM character images use the dedicated 5 MB character-image route; no new GM
  upload UI is needed beyond the image field in the character form.
- No scene character selector or preview in the builder. The Characters section
  is the only editor reflection. Drag-and-drop builder placement is
  `FOLLOW_UPS.md` (F5).

### 10.3 Selector page

- Fetch `/api/rooms/:id/characters` with the participant token.
- Fetch the room summary from `/api/rooms/:id` for the title and status.
- Card statuses come from `assignedTo` in the list response.
- Each card uses the circular character avatar (initials or image). No player
  portraits are shown.
- The card for the player's selected character offers **Add image** / **Change
  image** and **Remove image**. Uploading uses the participant 5 MB route, then
  `PUT /api/rooms/:id/characters/:characterId` with the returned `imageUrl`, and
  refreshes the card. Removing sets `imageUrl` to null. The token face and GM
  list refresh through the character change broadcast.
- The header and primary action use **Select character** terminology.
- Selecting uses `PUT /api/rooms/:id/character`, then navigates back to
  `/session/:roomId`. The token label and face update from the assignment.
- Switching characters releases the old one and updates the token label and
  face. Persistent placement restore is `FOLLOW_UPS.md` (F1).
- The picker behaves like the join color/shape picker: a selected character is
  unavailable to other players until released.
- A small **Clear selection** action releases the current character.
- A 409 conflict refreshes the list and shows the message.
- The **Create a character** button links to
  `/session/:roomId/characters/new`.
- Non-selectable characters are absent from the player list. If the GM makes a
  character non-selectable while it is already assigned, the assigned player
  keeps it; the toggle only removes it from the selector for players who have not
  selected it. If that player switches away, the non-selectable character is no
  longer available to them until the GM re-enables it.
- The last-played localStorage hint highlights the character this browser
  selected last, when present.
- Empty, loading, error, ended-session, and missing-token states are explicit.

### 10.4 Creator page

- Import the shared catalog directly; no catalog API.
- Show only the `PHASE_ONE_CATALOG` entries.
- Three steps with local state and a derived preview: Class, Heritage, Character
  details.
- The creator's Character step includes an optional image field with upload,
  replace, and **Remove image**, using the same participant 5 MB route and upload
  helper as the selector. Initials are the fallback when there is no image.
- Save uses `POST /api/rooms/:id/characters`.
- The creator does not expose **Selectable**; new characters default to
  selectable.
- The edit route uses `PUT` and requires the character to be assigned to the
  player. The client verifies this from the participant summary returned with
  the character read and shows an unavailable state otherwise; the server also
  rejects the update.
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
- The Character tab uses a **Select character** button in both states, plus
  **Edit character** when assigned.
- The Table bar shows the player name only. The board token label and aria use
  the character name.
- Refresh sheets when `characters:changed` arrives and when the drawer opens.
- The token face uses `CharacterTokenFace`, with the player's shape, the
  character's initials or image, and a neutral outline when an image is present.
- `DrawerCoin` and the GM token lists resolve the owner's assigned character from
  `room.participants`, so player tokens show the character face in the drawers
  too.
- GM token lists show the character name. The player-to-token mapping stays in
  the Table bar.

### 10.6 Styling, responsiveness, accessibility

- Reuse the existing card, drawer, field, button, badge, and notice styles.
- New classes: `.character-grid`, `.character-card`, `.character-avatar`,
  `.character-token-face`, `.character-sheet`, `.vitals-grid`, `.trait-grid`,
  `.domain-card-tile`, `.creator-steps`, `.creator-step`, `.creator-summary`.
- The circular avatar uses `object-fit: cover`. The token image uses an SVG clip
  path matching the player's shape, then a neutral shape outline is drawn on top.
  The player color is reserved for pings and the Table bar when an image exists.
- Add a `.selectable-badge` style for the GM character list.
- Selector grid: three columns wide, two at medium, one on narrow.
- Creator: steps stack; sticky summary becomes a top summary on narrow screens.
- Modal: focus trap, Escape to close, return focus to the trigger.
- Radio-card groups use `fieldset`/`legend` and `aria-describedby`.
- `aria-current="step"` on the creator progress.
- No new motion. If an image fade is added, respect `prefers-reduced-motion`.
- Test at 390 px, 768 px, and desktop widths in both light and dark UI states
  that the app already supports.

## 11. Concerns and suggested solutions

### 11.1 "Race" does not exist in Daggerheart

**Concern:** The request and decision note use "race," but Daggerheart uses
Ancestry and Community. Using "race" would be inaccurate and would force a
schema change later.

**Recommendation (confirmed):** Use **Ancestry** and **Community** in the data
model and UI, under a "Heritage" step. Both are required. Decision 1's "Ancestry
and race" was a typo; the confirmed fields are Ancestry and Community.

### 11.2 Players have no persistent identity across sessions

**Concern:** The app identifies players by a per-room participant token. There
is no account, so the server cannot know that the player who chose "Thorn" last
week is the same person this week. Character ownership across sessions is
therefore not automatic.

**Recommendation (confirmed):** Characters persist in the campaign pool.
Selection is per live session and stored on the participant row, so reloads and
reconnects restore it. A new session requires re-selection. Add persistent player
accounts later if you want automatic "my character" behavior. Do not fake
identity with a browser-local key in phase one; it breaks across devices and
invites confusing edge cases.

### 11.3 Two players could select the same character

**Concern:** Without a lock, two players could display the same sheet and both
believe they are "Thorn." The UI alone cannot prevent a race between two
requests.

**Recommendation (confirmed):** Enforce one character per participant per room
with the unique partial index in section 7.4. Selection returns a 409 if the
character was just taken. Switching characters releases the old one atomically.
Kicking a player frees their character automatically. A character can be chosen
by a different player in a later session. The GM can free a character by kicking
the participant or, later, with an assignment override.

### 11.4 The campaign save replaces scenes and tokens

**Concern:** `updateCampaign` deletes and recreates all scenes and tokens. If
characters were added to that payload, a GM saving an old builder tab could
delete characters that players created during a live session. It would also
prevent players from creating characters, because the campaign save route is
GM-only.

**Recommendation (confirmed):** Give characters their own CRUD API and save them
immediately. Keep the campaign save payload unchanged. Mark the Characters
section as "Changes save immediately" so the behavior is clear. The builder's
unsaved-change check should ignore character changes.

### 11.5 A new campaign has no id for characters

**Concern:** The builder creates the campaign only when Save Campaign is
clicked, and the current code then navigates to `/gm`. A Characters section on a
new campaign has nowhere to attach data, and after saving the GM is sent away
from the editor.

**Recommendation (confirmed):** After Save Campaign, stay on the editor,
replace the URL with `/gm/campaigns/:id/edit`, and show a small check icon plus
"Saved." Exit and the Dashboard link are the ways back. The Characters section
enables immediately after the first save, so the GM can add characters without
reopening the campaign.

### 11.6 Player editing rights are broad

**Concern:** The review confirms a player gets write access to the character
assigned to them. That is simple, but it also means a player can rewrite a
GM-created pregen, including class, heritage, traits, cards, and image.

**Recommendation (confirmed):** The GM can edit any character. A player can edit
only the character currently assigned to them, and only while the session is
active. Allow full editing for now, because it matches the stated decision and
avoids a second permission tier. An unassigned character is read-only to players
until they select it. After the session ends, the GM handles edits. Consider a
`gmLocked` flag later if the GM needs to protect pregens from changes.

### 11.7 Character image uploads for the GM and the player

**Concern:** Players do not have portraits, but characters can have an image.
The existing `/api/uploads` route is GM-only, so a player needs a participant
upload path. Accepting arbitrary image URLs is unsafe and fragile.

**Recommendation:** The core keeps the dedicated GM character-image route and
adds the participant route, both with a 5 MB limit:

- **GM:** `POST /api/character-images` with GM auth.
- **Player:** `POST /api/rooms/:id/character-images` with participant-token auth.
  The room must be active. The route returns `{ url }` for use in the player's
  character create/update payload; it does not attach the upload to a character.
  Creating with an image requires the room to have a campaign. Updating an image
  requires the character to belong to the room's campaign and be assigned to the
  caller.

Both routes return a `/uploads/...` URL stored on the character as `imageUrl`.
Reuse the existing multer MIME/extension checks but use a 5 MB limit.
Backgrounds stay on the existing `POST /api/uploads` route at 10 MB. Both the GM
form and the player selector/creator have a "Remove image" action. Defer
orphan-file cleanup; the alpha already leaves unused background uploads behind.
If no image exists, use the character's initials. The 5 MB tradeoff is in
section 11.24.

### 11.8 The character image and the player marker are separate

**Concern:** The token has two identities: the player's login marker and the
character's face. Mixing them could make the character editor control shape or
color, which is explicitly not wanted.

**Recommendation (confirmed):**

- Player shape and color come from login and never change via the character.
- The character supplies the token label, initials, optional image, and stats.
  Placement is a follow-up.
- Character avatars in the selector, sheet, and GM list are circles.
- Board tokens use the player's shape.
- **No image:** the player color fills the shape and the character's initials are
  shown.
- **Image:** the image fills the shape with a neutral outline. The player color
  appears only in that player's pings and in the Table bar.
- The Table bar shows the player name only. It is the player-to-shape/color
  mapping.
- Pings and pointers keep the player's shape and color.

### 11.9 Live edits and deletes can leave stale sheets

**Concern:** The GM may edit or delete a character while a player is viewing it.
Without a notification, the player sees stale data or a broken sheet.

**Recommendation:** Broadcast `characters:changed` to the active room and refetch
open sheets. On delete, clear the assignment, reset the token label and face to
the player's initials, and show "This character was removed. Choose another
character." The in-memory room state must be updated at the same time as the
database, or a reconnect would show a character that no longer exists. The
player's token keeps its current cell until they choose another character;
placement cleanup is `FOLLOW_UPS.md` (F1).

### 11.10 Campaign copy and delete behavior

**Concern:** Copying a campaign should probably copy its characters, and deleting
a campaign cascades to them. If copy forgets characters, the GM loses
preparation work.

**Recommendation:** Copy characters with new ids, keep image URLs, copy the
selectable flag, and leave assignments empty. Placement maps are added and
remapped by `FOLLOW_UPS.md` (F1). Document that deleting a campaign deletes its
characters. The existing cascade does this once the FK is added.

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

**Recommendation:** Store the starter catalog's class, heritage, and level-1
card names, and use the real starting Evasion, HP, and suggested traits. Keep
the rest as display-only, simplified values. Label the sheet as alpha content.
Do not add combat automation in this pass.

### 11.14 Display-only stats may surprise players

**Concern:** Players may expect to mark HP, Stress, Hope, and Armor on the sheet.
If the sheet is read-only, they may think it is broken.

**Recommendation:** Make the sheet visually complete but clearly non-interactive
for current values in phase one. The player can edit the character fields, and
the derived base stats update from those choices. Add a small "Live tracking and
adjustments come in a later pass" note near the vitals. Sourced adjustments and
current HP/Stress/Hope/Armor tracking are the next stats pass. Do not add a
local-only counter; it would not sync and would conflict with the server-
authoritative model.

### 11.15 GM spoilers and the Selectable toggle

**Concern:** The campaign editor may hold characters the GM is not ready to show
players, such as a replacement character or a surprise ally.

**Recommendation (confirmed):** Use a `selectable` boolean, default true, with a
**Selectable** toggle in the GM character editor only. Non-selectable characters
are excluded from the player selector; the GM list shows a "Not selectable"
badge. A character made non-selectable while assigned stays assigned; the toggle
only blocks new selection. Player-created characters default to selectable and
do not expose the toggle.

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
duplicate ids, missing references, wrong subclass/class pairs, an enabled domain
without three level-1 cards, or an enabled id that does not exist. Call it at
server startup and expose it as `npm run check:catalog` via `tsx`. Keep the
HTTP/UI verification manual for now, with the matrix in section 15. If the
project later adds Vitest, these pure functions are easy to unit test.

### 11.19 Header and drawer crowding

**Concern:** The Spotlight plan already noted header crowding. Adding a
character name, avatar, and class to the player header could make it worse.

**Recommendation:** Keep the character identity in the Character drawer and the
participant strip, not in the top header. The header keeps the session title,
Spotlight badge, and GM controls. The drawer is the place for the full sheet.

### 11.20 Persistent placement is deferred

**Concern:** Player tokens are room-scoped and start unplaced. Persisting cells
is valuable but is not part of creating a character.

**Recommendation:** Move the full placement model to `FOLLOW_UPS.md` (F1). The
creator core keeps the existing room-scoped token behavior:

- the player login owns shape and color;
- the character owns name, face, and stats;
- placement, collision handling, scene-switch restore, and
  selection-before-movement are added by F1.

This keeps the creator PRs small and independently testable. The detailed
placement model, schema, acceptance criteria, and tests are in `FOLLOW_UPS.md`.

### 11.21 Placement collisions are deferred

See `FOLLOW_UPS.md` (F1). The creator core does not restore saved cells, so it
does not change collision behavior.

### 11.22 Campaign saves and placement are deferred

See `FOLLOW_UPS.md` (F1). The creator core does not add placement columns or
campaign scene mappings, so campaign saves are unchanged.

### 11.23 Selection before movement is deferred

See `FOLLOW_UPS.md` (F1). The creator core does not gate token movement on a
character selection; that rule ships with persistent placement.

### 11.24 Image clipping and upload size

**Concern:** Clipping an uploaded image into seven shapes adds SVG clip-path
work, and large images can bloat payloads.

**Recommendation:**

- Use SVG `<clipPath>` with the existing shape geometry; draw a neutral outline
  on top when an image is present.
- Use `preserveAspectRatio="xMidYMid slice"` for a square crop.
- Use a **5 MB** limit for character images from both the GM and participant
  routes; keep backgrounds at 10 MB. Add client-side downscaling to roughly
  1024×1024 later.
- No new animation; respect reduced motion if a fade is added.
- Test the heart, teardrop, star, and diamond, which have the most complex
  outlines.

**5 MB benefits and drawbacks:**

- **Benefits:** smaller uploads and disk use, faster transfers for remote
  players, easier backups, less risk of a giant file slowing the selector, and
  plenty of quality for a token or circular avatar.
- **Drawbacks:** some high-resolution character art may exceed 5 MB and need
  compression or cropping; a 5 MB source is still decoded at full resolution by
  the browser, so the rendering benefit is limited until client-side downscaling
  or thumbnails are added; a user may be surprised that a large art file is
  rejected.
- **Confirmed:** 5 MB is the cap for character images. Most token art is
  displayed small, and 5 MB is generous at that size. Backgrounds keep the larger
  10 MB limit because they cover the whole scene.

### 11.25 Table bar shows the player name only

**Concern:** The player needs a quick way to map a shape/color to a person, but
the board token is the character.

**Recommendation (confirmed):** The Table bar shows the **player name only**,
paired with the player's shape and color. Everywhere else, the token and
character UI use the character name, initials, and image. The GM token drawers
show the character name; the Table bar is the player mapping.

### 11.26 End Session scope is deferred

**Concern:** End Session could try to save or update the campaign, but character
creation does not own session-token persistence.

**Recommendation:** Do not change End Session in the creator core. Persistent
character placement and character finalization are `FOLLOW_UPS.md` (F1). GM/NPC
copy-back, including new tokens and deletions, is `FOLLOW_UPS.md` (F2) and is
required before live token creation is complete. The detailed behavior,
acceptance criteria, and tests are in `FOLLOW_UPS.md`.

### 11.27 "Player manages stats" means base plus explicit adjustments

**Concern:** You said the player is responsible for managing stats after picking
the character, but you are concerned that dynamic field adjustment leaves more
room for error and confusion.

**Recommendation (approved):** Use a **combination, phased**:

- **Base stats:** class/subclass, ancestry, community, traits, armor, and
  selected cards determine the structure and default values. The server derives
  Evasion, HP, Stress, Hope, and Armor from those choices.
- **Phase 1:** the player edits the character fields (name, class, heritage,
  traits, experiences, cards, image) and sees a read-only derived sheet. There
  are no free-form stat fields.
- **Follow up after the expanded catalog (`FOLLOW_UPS.md` F4):** add **sourced
  adjustments**. Each
  adjustment has a stat, an amount, and a source label such as "Domain card: Rune
  Ward," "Level 2," or "Manual." The final value is base + adjustments. The
  player can add or remove adjustments; the sheet shows the base and the
  adjustment breakdown, plus a reset-to-base action.
- **Why not free-form overrides:** they drift from the rules and hide why a
  value changed. The sheet becomes hard to audit.
- **Why not field-only forever:** domain cards and level-up decisions will
  legitimately change stats, so a derivation-only model cannot express them.
- **Why sourced adjustments:** they are auditable, reversible, and support future
  automation of domain-card and level-up bonuses. They also keep the player from
  accidentally turning the sheet into a free-for-all.

**Dependency:** the expanded Class, Ancestry, and Community catalog comes first
(`FOLLOW_UPS.md` F3). Those options will dynamically impact the default/base
stats. Sourced adjustments follow, then live HP/Stress/Hope/Armor tracking.
Phase one does not need the extra field or UI; the base derivation stays the
same.

### 11.28 Last-played character convenience

**Concern:** Players generally pick the same character, but there is no
persistent player identity. Re-selecting from a list is fine, but a small hint
helps.

**Recommendation (confirmed):** Store a localStorage hint per campaign (keyed by
campaign id, value = last selected character id) and highlight that card in the
selector with "Last played on this device." It is not authoritative; another
device or cleared storage loses it. Do not use it for ownership or exclusivity.
This is a small, low-risk convenience.

### 11.29 Selectable replaces the hidden-character concept

**Concern:** "Hidden" suggests spoilers, but the actual behavior is whether the
player can choose the character.

**Recommendation (confirmed):**

- Rename the field to `selectable`, default true.
- The toggle lives only in the GM character editor, labeled **Selectable**.
- Non-selectable characters are absent from the player selector.
- They remain in the GM list with a **Not selectable** badge.
- A character made non-selectable while assigned stays assigned. The player keeps
  it until they open the selector and choose a different character. The selector
  does not show the non-selectable character, so they cannot return to it unless
  the GM re-enables it.
- Player-created characters default to selectable and do not show the toggle.
- The GM can use this for unfinished pregens, surprise allies, or retired
  characters.

### 11.30 Clear placements is deferred

**Concern:** A per-scene reset is useful but is not part of character creation.

**Recommendation:** Defer it to `FOLLOW_UPS.md` (F6). It would remove the saved
character cells for one campaign scene, without deleting characters, tokens,
assignments, or other scenes. See `FOLLOW_UPS.md` for the scope and test gate.

### 11.31 Three-step creator versus four-step creator

**Concern:** The earlier plan used four steps: Identity, Class, Heritage, and
Details. The review suggested a 3-step class → heritage → character flow.

**Recommendation (confirmed):** Use three steps:

1. **Class** — class and subclass, with domains and starting numbers.
2. **Heritage** — ancestry and community.
3. **Character** — name, pronouns, image, traits, experiences, domain cards,
   sheet/domain-card preview, and review.

Identity moves to the top of step 3. This avoids a mostly-empty identity step and
puts the sheet/domain cards at the end, where the choices are visible. The data
model is unchanged. If you later want a dedicated identity step, it is a UI-only
split.

### 11.32 Between-session player editing is deferred

**Concern:** The assigned player can edit only while the session is active. If a
player wants to level up or adjust stats between sessions, there is no identity
to authorize them.

**Recommendation:** Keep the active-session assignment rule in the creator core.
The GM prefers to be present when players make edits, and level-up changes will
be handled in-session with GM guidance. Between-session editing options and the
identity decision are in `FOLLOW_UPS.md` (F7).

## 12. Remaining clarifications

None. The creator core is fully specified:

- 9 core PRs in sections 13 and 17;
- no placement, per-scene reset, drag-and-drop, or GM/NPC copy-back in the core;
- deferred work and dependencies in `FOLLOW_UPS.md`.

## 13. Step-by-step implementation plan

### Phase 0 — Approved planning baseline

- Plan approved.
- Implementation order and PR breakdown below.
- Create the implementation branch from `main`.

Exit criteria: approved plan and branch created.

### Final implementation order

The creator core is split into small, independently testable phases. Persistent
placement, GM/NPC copy-back, drag-and-drop, per-scene reset, and content
expansion are **not** in this order. They are in `FOLLOW_UPS.md`.

| Order | Phase | Depends on | Test gate | PR |
|---|---|---|---|---|
| 1 | Shared types + starter catalog | — | Typecheck, catalog validator, enabled ids | PR 1 |
| 2 | Schema, migration, hydration | 1 | Migration on Docker DB, hydration, copy | PR 2 |
| 3 | GM character API + GM image upload | 2 | GM CRUD, validation, image, delete | PR 3 |
| 4 | Player API and assignment | 3 | Exclusivity, switch, reload, selectable | PR 4 |
| 5 | GM campaign editor Characters section | 3 | Add/edit/delete, Selectable, save check | PR 5 |
| 6 | Player selector + player image upload | 4, 5 | Select, taken, clear, last-played, 5 MB upload | PR 6 |
| 7 | 3-step creator + player editing | 6 | Create all starter classes, validation, image, edit | PR 7 |
| 8 | Character sheet, domain cards, token face | 4, 7 | Sheet, cards, token face, Table bar | PR 8 |
| 9 | Docs, polish, verification | 8 | Typecheck/build/audit, browser matrix, Docker migration | PR 9 |

**Merge order:** 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9.

**After the core:** `FOLLOW_UPS.md` F1 (persistent placement) and F2 (GM/NPC
copy-back). F2 is required before live token creation is considered complete.
F3/F4 (catalog and stats) and F5–F8 are later passes.

Each PR should include its own focused tests and documentation updates. PR 9
runs the creator browser matrix and final verification.

### Phase 1 — Shared types and starter catalog

Deliverables:

- `src/shared/daggerheart/types.ts`: catalog types and character types.
- `src/shared/daggerheart/catalog.ts`: the starter catalog plus a
  `PHASE_ONE_CATALOG` enabled-id list. The confirmed starter is 4 classes
  (Bard, Guardian, Witch, Warlock), 8 subclasses, 6 ancestries, 4 communities,
  6 domains, 18 level-1 cards, and the armor table.
- `src/shared/daggerheart/derive.ts`: `deriveCharacterSheet`,
  `validateCharacterInput`.
- `src/shared/daggerheart/validate.ts`: `validateDaggerheartCatalog`.
- `src/shared/daggerheart/attribution.ts`: attribution text.
- Extend `src/shared/types.ts` with `PublicCharacterSummary`,
  `CharacterListItem`, `PublicParticipant.character`, and the `imageUrl` field.
- Call the catalog validator at server startup; add `npm run check:catalog`.

Exit criteria:

- `npm run typecheck` passes.
- Catalog validation passes.
- Every enabled class has two subclasses and two domains.
- Every enabled class has six level-1 cards available (three per domain).
- Every enabled ancestry, community, and card exists.
- No duplicate ids.

### Phase 2 — Database and hydration

Deliverables:

- `campaignCharacters` table (including `image_url` and `selectable`) and
  `characterSource` enum in `server/db/schema.ts`.
- `roomParticipants.characterId` and the unique partial index.
- One additive migration generated by `npm run db:generate`.
- `loadRoomAggregate` left-joins character summaries.
- `ServerParticipant` carries the assigned summary.
- `copyCampaign` duplicates characters with new ids, keeps the image and
  selectable flag, and leaves assignments empty.

Exit criteria:

- Migration applies cleanly to a fresh database and to the existing Docker
  database.
- Existing campaigns, scenes, tokens, and the active room are unchanged.
- A room with no assignments hydrates with `character: null`.
- Copying a campaign copies its characters.

### Phase 3 — Server character service and GM API

Deliverables:

- `server/characters.ts` with list/get/create/update/delete.
- Validation, derived-stat calculation, `selectable`, and `imageUrl` handling.
- GM routes in `server/index.ts`; character images use the dedicated 5 MB
  `/api/character-images` route.
- `characters:changed` broadcast for the active room.
- Max 100 characters per campaign.
- Delete clears live assignments, resets token labels, and returns the token
  face to the player initials.

Exit criteria:

- GM can create, read, update, and delete characters over HTTP.
- Invalid class/subclass/card combinations are rejected.
- A character from another campaign returns 404/403.
- Deleting an assigned character clears the assignment, token label, and face.
- A character image URL is stored and resolved; initials are the fallback.
- No browser console errors during the GM flow.

### Phase 4 — Player API and assignment

Deliverables:

- `requireParticipant` helper.
- Room character list/get/create/update routes, filtered to selectable
  characters for players.
- `PUT/DELETE /api/rooms/:id/character` assignment; no GM assignment override.
- `setParticipantCharacter` and `clearParticipantCharacter` in `server/rooms.ts`.
- Unique-violation handling.
- Token label and face updates across every scene.
- `participants:update`, `tokens:changed`, and `characters:changed` broadcasts.
- GM cookie access on room read routes.
- Player update allowed only for the assigned character and must not set
  `source` or `selectable`. `imageUrl` stays server-controlled until Phase 6
  adds the participant upload route.

Exit criteria:

- Two participants cannot claim the same character.
- Switching releases the previous character.
- Reload and reconnect restore the assignment.
- Kicking a participant frees the character.
- The token label and face change in all scenes.
- A player cannot create a character in a room without a campaign.
- A player cannot edit another player's character.
- A player can edit the character assigned to them.
- A player cannot set `source`, `selectable`, derived stats, or an arbitrary
  image URL; image uploads use the participant route in Phase 6.

### Phase 5 — Campaign builder Characters section

Deliverables:

- `CharacterSection`, `CharacterEditorDialog`, `CharacterAvatar`.
- Full-width Characters card below the scene layout and above the Campaign
  action bar.
- Campaign action bar moved to the footer; Scene actions stay in the scene
  card.
- Modal through a portal.
- Add/Edit/Delete with independent immediate persistence.
- Character image upload through the 5 MB GM character-image route.
- **Selectable** toggle in the GM character form and a Selectable/Not selectable
  badge in the list.
- Live assignment badge.
- New-campaign disabled state until the first save.
- Save Campaign stays on the editor with a small check and "Saved" feedback.

Exit criteria:

- GM can add, edit, and delete characters from the campaign editor.
- The campaign Save button does not modify characters.
- Character changes alone do not trigger the unsaved-changes prompt.
- Deleting an assigned character warns and clears the assignment.
- Save Campaign shows the success check and does not navigate away.
- The layout works at desktop and narrow widths.
- No nested-form warnings or console errors.

### Phase 6 — Player selector page and player image upload

Deliverables:

- `/session/:roomId/characters` route.
- `CharacterSelectorPage`.
- Circular character avatars with initials or image.
- List, availability, selected-by-you, taken-by-other, non-selectable, empty,
  loading, and error states.
- **Select character** terminology and join-picker-style availability.
- Select, switch, and clear actions.
- Participant-token auth and join redirect.
- Created-character highlight via `?created=<id>`.
- Last-played localStorage highlight.
- Room characters response includes the caller's participant summary so the page
  can distinguish **Selected by you** from **Selected by another player**.
- `POST /api/rooms/:id/character-images` with participant auth, the 5 MB limit,
  MIME/extension checks, and `{ url }` response.
- Shared client upload helper used by the selector and the Phase 7 creator.
- **Add image** / **Change image** / **Remove image** on the player's selected
  character card, updating `imageUrl` through the player update route and
  refreshing the avatar, token face, and GM list.
- **Select character** entry point in the player Character tab for both the empty
  and selected states; the tab shows the assigned character's avatar, name, and
  class/heritage summary.

Exit criteria:

- A player can select an available character.
- A taken character is disabled with the owner's name.
- Non-selectable characters do not appear.
- A 409 conflict refreshes the list and shows the message.
- Reloading the selector preserves the selected state.
- Selecting returns to the session with the character visible in the Character
  tab and the token label/face updated.
- A player without a participant token is redirected to join.
- The last-played hint appears for this browser only.
- A player can upload, replace, and remove a character image of 5 MB or less.
- Files over 5 MB or with an unsupported MIME type are rejected with a clear
  message.
- A player cannot set an arbitrary remote image URL or attach an upload to
  another player's character.
- The selector avatar and GM list show the new image; initials return after
  removal. The token face picks it up with the Phase 8 rendering.

### Phase 7 — Creator wizard

Deliverables:

- `/session/:roomId/characters/new` and
  `/session/:roomId/characters/:characterId/edit` routes.
- Three-step wizard with sticky summary: Class, Heritage, Character details.
- Identity fields at the top of step 3, including the optional character image
  field (upload, replace, **Remove image**) that reuses the Phase 6 participant
  route and upload helper.
- Trait editing, two experiences, two level-1 domain cards from the starter
  catalog.
- Shared derivation preview.
- Validation and error summary.
- Create/update API calls.
- Post-save highlight in the selector.
- Edit access only while the character is assigned to the player.
- No **Selectable** toggle; new characters default selectable.

Exit criteria:

- A player can create a valid character for every enabled class.
- Invalid combinations are blocked client-side and server-side.
- Changing class clears invalid subclass/card selections.
- The review step matches the saved sheet.
- The new character appears in the selector and the GM campaign list.
- A player can upload, replace, and remove a character image in the creator;
  over 5 MB and unsupported types are rejected.
- Initials or the uploaded image are shown; the image appears in the selector,
  sheet, GM list, and token face.
- A player can edit the assigned character.
- The form is usable at 390 px and with the keyboard.
- Double-submit is prevented.

### Phase 8 — Character sheet, domain cards, and token face

Deliverables:

- `CharacterSheet`, `CharacterDomainCards`, `CharacterAvatar`,
  `CharacterTokenFace`.
- Player Character drawer integration with empty/selected/error states.
- Domain cards drawer.
- GM Stats drawer uses the assigned character sheet.
- Board token label becomes the character name.
- Token face becomes the character initials or image, clipped to the player's
  shape. The player shape remains; without an image the player color fills the
  shape, and with an image a neutral outline is used.
- Participant strip (Table bar): player name only.
- `characters:changed` refresh in `useRoomSocket`.
- Keep Spotlight locks and movement controls unchanged.

Exit criteria:

- The selected character's stats appear in the Character tab.
- The two domain cards appear in the Domain cards tab.
- The player's token label and face update; the shape stays the player's.
- The image, when present, is clipped to the player's shape with a neutral
  outline; otherwise the player color and character initials show.
- The player color appears only in pings and the Table bar when an image is
  present.
- The GM can open a player's assigned sheet from the token Stats button.
- Deleting the character while selected shows a clear choose-another state.
- Spotlight behavior and player movement are unchanged.
- Pings, pointers, drawers, notes, and stats remain usable.
- Placement persistence is not part of the creator core; the token cell remains
  room-scoped. See `FOLLOW_UPS.md` (F1).

### Phase 9 — Documentation, polish, and verification

Deliverables:

- README: setup, character creator flow, selection flow, test steps, attribution.
- `ALPHA_IMPLEMENTATION.md`: schema, API, socket events, persistence, security.
- `ATTRIBUTION.md` or the README attribution block.
- Styling polish, responsive checks, reduced-motion check.
- Typecheck, build, audit.
- Creator browser test matrix with one GM and two players.
- Migration test on the existing Docker database.
- Cleanup of test campaigns/characters.

Exit criteria:

- All core acceptance criteria in section 14 pass.
- `npm run typecheck`, `npm run build`, and `npm audit --omit=dev` pass.
- No console errors after the final reload.
- The original Docker database and campaigns are intact.
- No temporary database or workaround is used. If Docker or PostgreSQL fails,
  stop and report it.

### Deferred after the core

Persistent placement, GM/NPC copy-back, drag-and-drop, per-scene reset, expanded
catalog, stats adjustments/tracking, between-session editing, and polish are in
`FOLLOW_UPS.md`. The first follow-ups are F1 (persistent placement) and F2
(required GM/NPC copy-back).

## 14. Acceptance criteria

### Core creator acceptance (PR 1-9)

- The campaign editor shows a Characters section between the scene editor and
  the Campaign buttons.
- Save Campaign keeps the GM on the editor and shows a small check and "Saved."
- The GM can create, edit, and delete playable characters.
- Player-created characters appear in the GM campaign list.
- The GM can toggle **Selectable**; non-selectable characters do not appear in
  the player selector.
- A player can open the selector from the Character tab with a **Select
  character** button.
- A player can select an available character.
- A character can be selected by only one player per live room.
- A player can switch characters and the old one is released.
- A player can clear their selection inside the selector; the token reverts to
  the player initials and keeps its cell.
- A non-selectable assigned character is kept until the player opens the selector
  and chooses another; it is not offered in the selector.
- A selected character survives reload and reconnect within the same session.
- The Character tab shows the selected character's name, class/subclass,
  ancestry/community, vitals, traits, experiences, equipment, and features.
- The Domain cards tab shows the two chosen cards.
- Character avatars in the selector, sheet, and GM list are circles.
- The board token keeps the player's login shape.
- Without an image, the player color fills the token and the character's initials
  are shown.
- With an image, the image fills the token with a neutral outline; the player
  color appears only in pings and the Table bar.
- The token label becomes the character name.
- The Table bar shows the player name only.
- The character image is optional; initials are the fallback. GM and player
  character images use a 5 MB limit.
- Players do not have portraits.
- The GM can upload an image for any character.
- The selected player can upload, replace, or remove an image for their character
  from the selector or the creator.
- The GM can view a player's character sheet from the token Stats button.
- A player can edit the character assigned to them.
- Players cannot edit another player's character, set `selectable`/`source`, or
  use an arbitrary image URL.
  Phase one has no free-form stat fields.
- The creator uses three steps: Class, Heritage, Character details.
- The last-played hint highlights the character this browser selected last.
- The campaign editor shows the Characters section only; there is no scene
  character selector, preview, or drag-and-drop builder placement.
- Between-session player editing is not in this phase.
- Deleting an assigned character clears the assignment and shows a
  choose-another state.
- A room without a campaign rejects player character creation with a clear
  error.
- The campaign Save button does not wipe characters.
- Copying a campaign copies its characters.
- The Spotlight, scene switching, token movement, pings, and pointers still work.
- `npm run typecheck`, `npm run build`, and `npm audit --omit=dev` pass.
- No browser console errors.
- The existing Docker database and campaigns remain intact.
- Persistent placement, selection-before-movement, per-scene clear placements,
  drag-and-drop builder placement, End Session copy-back, and GM/NPC copy-back
  are **not** part of this acceptance. They are in `FOLLOW_UPS.md`.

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
| 4 | GM uploads a character image | Circular avatar shows the image |
| 5 | GM removes a character image | Avatar returns to initials |
| 6 | GM edits a character | Name, class, heritage, and cards update |
| 7 | GM deletes a character | It disappears; confirmation was required |
| 8 | GM turns **Selectable** off | Player selector does not show it; GM list shows Not selectable |
| 9 | GM saves a campaign | Stays on the editor; check + "Saved" appears |
| 10 | GM saves a new campaign | URL becomes the edit route; Add character enables |
| 11 | Player opens the selector | Selectable characters and statuses are correct |
| 12 | Player creates a Core character | Saved, returned to selector, highlighted |
| 13 | Player creates a Hope & Fear character | Saved with the correct ruleset |
| 14 | Player uploads or removes a character image | Avatar and token face update; over 5 MB and unsupported types are rejected |
| 15 | Player selects a character | Token label/face update; shape stays; image uses neutral outline |
| 16 | Second player tries the same character | Disabled card; direct request returns 409 |
| 17 | Player switches characters | Old character released; new sheet and face |
| 18 | Player reloads the session | Selection survives |
| 19 | Player reconnects after a network drop | Selection survives |
| 20 | GM views a player's sheet | Read-only sheet matches the player's |
| 21 | GM edits an assigned character | Player sheet refreshes; token label/face update |
| 22 | GM deletes an assigned character | Choose-another state; token face resets |
| 23 | GM kicks a player | Character is freed and selectable again |
| 24 | Player edits their assigned character | Allowed; validation enforced |
| 25 | Player edits another player's character | Rejected |
| 26 | Player tries to set selectable/source/stat fields or a remote image URL | Server ignores or rejects |
| 27 | Room without a campaign | Player creation is rejected with a clear message |
| 28 | Copy campaign | Characters are copied |
| 29 | Delete campaign | Characters are deleted by cascade |
| 30 | Save campaign after adding characters | Characters remain |
| 31 | Old builder tab saves scenes | Characters remain |
| 32 | Scene switch | Token labels/faces are correct in the new scene |
| 33 | Spotlight on/off | Token movement behavior still works |
| 34 | Ping and pointer | Still use the player's shape/color |
| 35 | Table bar | Player name only; shape/color mapping is clear |
| 36 | Player leaves character | Face reverts to player initials |
| 37 | Character image shapes | Image clips correctly to heart, teardrop, star, diamond |
| 38 | Narrow width (390 px) | Selector, creator, and sheet are usable |
| 39 | Keyboard-only creator | All steps and cards are reachable |
| 40 | Server restart | Characters and assignments survive |
| 41 | Non-selectable character already assigned | Assigned player keeps the sheet; selector hides it |
| 42 | Player stat management | Base stats derived; no free-form fields |
| 43 | Creator flow | Three steps: Class, Heritage, Character details |
| 44 | 5 MB character image | Accepted at or under 5 MB from GM and player; over 5 MB rejected |
| 45 | Image token outline | Neutral outline; player color only pings/Table bar |
| 46 | **Select character** button | Same label before and after selection |
| 47 | No GM assignment override | GM cannot assign; player switches in selector |
| 48 | Clear selection | Releases character; token reverts to player initials |
| 49 | Last-played hint | Highlighted only in the browser that selected it |
| 50 | Campaign editor reflection | Characters section only; no scene preview or drag-and-drop |
| 51 | Between-session editing | Not available; GM-guided in-session edits only |
| 52 | Save Campaign with characters | Characters and assignments are unchanged |
| 53 | Delete assigned character | Assignment clears; player sees choose-another |
| 54 | Placement/copy-back/reset scope | Not part of the creator core; see `FOLLOW_UPS.md` |

### Database checks

- `campaign_characters` rows match the UI.
- `image_url` stores the uploaded path; removing the image clears it.
- `selectable` defaults true and filters the player selector.
- `room_participants.character_id` is set and cleared correctly.
- The unique index rejects a duplicate assignment.
- Deleting a character sets `character_id` to null.
- Deleting a campaign cascades to its characters.
- Copying a campaign copies its characters.
- Existing scene and token rows are unchanged by the core migration.
- No placement, campaign-scene mapping, or token-deletion tables exist until
  `FOLLOW_UPS.md` F1/F2 add them.

## 16. Risks and rollback

| Risk | Mitigation |
|---|---|
| Stale builder tab deletes characters | Characters use independent CRUD; campaign save ignores them |
| Two players share a sheet | Unique partial index + 409 handling |
| Player edits another sheet | Server checks assignment; GM-only campaign routes |
| Player edits a GM pregen | Accepted for now; add a `gmLocked` flag if needed |
| GM uploads malicious files | Reuse multer MIME/extension/size checks; validate URL |
| SRD licensing mistake | Use SRD 2.0 only; add attribution; no official art/logos |
| Catalog typo breaks creation | Startup catalog validator + `check:catalog` |
| Migration breaks existing data | Additive migration; test on the Docker DB; no destructive SQL |
| Orphan character image files | Accept for alpha; add cleanup/resizing later |
| Image clipping looks wrong on a shape | Use the existing SVG geometry as a clip path; test complex shapes |
| Player stat management expands scope | Keep derived base stats; add sourced adjustments/tracking in F4 |
| 5 MB rejects large art | 5 MB is generous for token/avatar use; add client-side downscaling in F8 |
| Selectable semantics are confusing | Use the label everywhere; non-selectable characters stay in the GM list only |
| Scope creep into combat automation | Phase-one non-goals are explicit |
| Header crowding | Keep identity in the drawer and participant strip |
| Deferred features creep into the core | Placement, copy-back, drag-and-drop, reset, and catalog/stat expansion are explicitly scoped to `FOLLOW_UPS.md` |
| A follow-up needs schema changes | Each follow-up adds its own additive migration; the core schema stays complete on its own |

Rollback:

- Revert the feature commits.
- Keep the additive migration; or run the rollback SQL in section 7.6 if a clean
  removal is required.
- Existing campaigns, scenes, and tokens are unaffected either way.

## 17. PR breakdown

Keep each branch focused, per `AGENTS.md`. Merge in order.

1. **PR 1 — Shared types and starter catalog**
   - `src/shared/daggerheart/` types, catalog, derive, validate, attribution.
   - `PHASE_ONE_CATALOG` with the 4-class starter.
   - `npm run check:catalog`.
   - No DB or UI changes.
2. **PR 2 — Schema, migration, hydration**
   - `campaign_characters` (`image_url`, `selectable`), `character_source`,
     `room_participants.character_id` + unique index.
   - Migration, hydration, copy-campaign characters.
   - No placement or token mapping columns.
3. **PR 3 — GM character API and GM image upload**
   - Character CRUD service, validation/derivation, `selectable`, 5 MB GM image
     route, broadcast, delete cleanup.
   - GM HTTP routes and focused API tests.
4. **PR 4 — Player API and assignment**
   - `requireParticipant`, selectable list/get, create/update-assigned,
     assignment/clear, exclusivity, token label/face, broadcasts.
   - Player update must not set `imageUrl`, `source`, or `selectable`.
5. **PR 5 — GM campaign editor Characters section**
   - Characters card, modal form, **Selectable** toggle, GM image upload, delete,
     Save Campaign stay-and-check, layout.
6. **PR 6 — Player selector and player image upload**
   - **Select character** page, availability, clear selection, last-played hint.
   - Participant 5 MB character-image route and shared upload helper.
   - **Add image** / **Change image** / **Remove image** for the player's
     selected character, with avatar and token-face refresh.
   - Uses GM-created characters only; no creator yet.
7. **PR 7 — 3-step creator and player editing**
   - Class → Heritage → Character details, optional image field, traits,
     experiences, cards, validation, post-save highlight, edit assigned character.
   - Reuses the PR 6 participant upload route and helper.
8. **PR 8 — Character sheet, domain cards, token face**
   - Character sheet, domain cards, GM Stats, token label/face, neutral image
     outline, Table bar player name only.
   - Placement persistence and movement gating remain follow-ups.
9. **PR 9 — Docs, polish, verification**
   - README, `ALPHA_IMPLEMENTATION.md`, attribution, creator browser matrix,
     Docker migration test, cleanup, final typecheck/build/audit.

After the core: `FOLLOW_UPS.md` F1 persistent placement, F2 required GM/NPC
copy-back, F3 expanded catalog, F4 stats adjustments/tracking, F5 scene
preview/drag-and-drop, F6 per-scene clear placements, F7 between-session editing,
F8 polish.

Each PR should include its own focused tests and documentation updates. Merge
each PR before starting the next branch unless a deliberate stack is approved.

## 18. Future direction

The implementation order is in section 13 and the PR breakdown is in section 17.
Deferred features, priorities, dependencies, and their test gates are in
`FOLLOW_UPS.md`.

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

| Content | Starter slice | Full SRD 2.0 | Notes |
|---|---|---|---|
| Classes | 4 | 13 | Bard, Guardian, Witch, Warlock in the starter |
| Subclasses | 8 | 26 | 2 per class |
| Ancestries | 6 | 24 | Human, Elf, Dwarf, Aetheris, Gnome, Skykin in the starter |
| Communities | 4 | 15 | Highborne, Wanderborne, Duneborne, Hearthborne in the starter |
| Domains | 6 | 10 | Codex, Grace, Blade, Valor, Dread, Sage in the starter |
| Level-1 domain cards | 18 | 30 | 3 per domain |
| Sheet fields | ~20 | ~20 | Identity, vitals, traits, experiences, equipment, features, image, cards |

The full column is the later expansion target. `PHASE_ONE_CATALOG` controls what
the creator shows; the data model does not change.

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
  roomCharacters.ts
  db/schema.ts             // includes campaign_characters and participant assignment
  db/migrations/0001_ambitious_marvel_zombies.sql  // generated additive migration
  rooms.ts
  index.ts
  socket.ts

src/client/
  pages/CharacterSelectorPage.tsx
  pages/CharacterCreatorPage.tsx
  pages/CampaignBuilderPage.tsx
  pages/SessionPage.tsx
  pages/GmSessionPage.tsx
  components/CharacterAvatar.tsx
  components/CharacterTokenFace.tsx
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
Placement helpers, campaign-scene mapping, and token-deletion tracking are added
by `FOLLOW_UPS.md` F1/F2, not the core file map.

## Appendix D — Open review checklist

Confirmed:

- [x] Ancestry + Community; no separate race field.
- [x] Starter catalog size and the 4-class list.
- [x] Character-owned placement model deferred to `FOLLOW_UPS.md` F1.
- [x] Character required before token placement deferred to F1.
- [x] Assigned player can edit the character.
- [x] Save Campaign stays on the editor with a success check.
- [x] Player token shape stays with the login; character supplies the face.
- [x] **Selectable** replaces hidden, GM-only toggle, non-selectable hidden from
      the player selector.
- [x] Assigned player keeps a non-selectable character until the selector; it is
      not offered there.
- [x] Table bar shows the player name only.
- [x] With an image, the player color appears only in pings and the Table bar.
- [x] **Select character** terminology; clear selection in the selector; no GM
      assignment override.
- [x] Three-step creator: Class, Heritage, Character details.
- [x] 5 MB character-image limit for the GM and the player.
- [x] Player character-image upload in the core: participant route plus selector
      and creator controls.
- [x] Neutral token outline when an image is present.
- [x] Last-played localStorage hint.
- [x] No scene character selector, preview, or drag-and-drop builder placement;
      Characters section only. Deferred to `FOLLOW_UPS.md` F5.
- [x] Clear placements deferred to `FOLLOW_UPS.md` F6.
- [x] Between-session editing deferred to `FOLLOW_UPS.md` F7.
- [x] Phased stats: base now; expanded catalog F3 and adjustments/tracking F4.
- [x] GM/NPC copy-back deferred to `FOLLOW_UPS.md` F2; required before live token
      creation is complete.
- [x] New tokens created during play and campaign-linked deletions are handled by
      F2.
- [x] Core phase order and PR breakdown: 9 PRs in sections 13 and 17.

Remaining clarifications:

- None.

This is a plan review checklist, not implementation.

## Follow-ups

All deferred work is in `FOLLOW_UPS.md`:

- **F1** — persistent character placement (cells, scene switch, collisions,
  selection-before-movement, End Session character finalization).
- **F2** — GM/NPC token copy-back, including updates, new tokens, and deletions.
  Required before live token creation is complete.
- **F3** — expanded catalog.
- **F4** — sourced stat adjustments, then live tracking.
- **F5** — scene preview and drag-and-drop builder placement.
- **F6** — per-scene clear placements.
- **F7** — between-session player editing and level-up.
- **F8** — polish and long-term work.

Do not duplicate those details here. Update `FOLLOW_UPS.md` when a deferred item
is implemented or reprioritized.
