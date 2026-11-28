# Character Creator and Core Daggerheart Framework Plan

Status: Draft for review. Updated with the decisions from the second review; no
implementation started.

## Revision notes (third review)

This revision incorporates the second round of review decisions:

- **Ancestry and Community** are the heritage fields, both required. There is no
  separate Race field.
- **Characters persist in the campaign; selection is per session.** Players
  re-select each session. Characters are not tied to a player account.
- **Two players cannot select the same character.** The unique partial index is
  the database enforcement.
- **The player login owns shape and color. The character owns the name, face,
  stats, and placement.** There are no player portraits.
- **Character images are optional.** Players and the GM have separate upload
  paths. The image is clipped to the player's shape on the board; character
  avatars are circles.
- **The player name stays in the Table bar.** The token label and aria use the
  character name.
- **Save Campaign stays on the editor** and shows a small success check. Exit
  and Dashboard are the ways back.
- **The assigned player has write access to their character.**
- **The starter catalog is confirmed:** 4 classes, 6 ancestries, 4 communities,
  6 domains, 18 level-1 cards. Expand later after the flow is proven.
- **Character-owned placement is confirmed.** The character owns its last valid
  cell per campaign scene, while shape/color stay with the player. If a
  different character is selected, that character's saved position is used.
- **A player must select a character before placing or moving their token.** The
  GM remains unrestricted.
- **End Session should finalize the session and update the campaign** so the
  campaign editor reflects the latest character placement the next time it is
  opened. The exact scope (characters only vs. GM/NPC tokens) is a blocking
  question.
- **The placement map is bounded by the campaign's scene count.** It is not an
  unbounded history table. See sections 11.20 and 11.22 for the growth and effort
  analysis.

The blocking questions are now **player stat management**, **End Session
scope**, and **campaign-editor reflection**. The non-blocking questions are
listed separately in section 12.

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
  token's face, name, stats, and grid position.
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
   position.** Shape and color always come from the player's join choices. The
   character supplies the name, initials or uploaded image, stats, and saved
   grid placement.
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
8. **Placement persistence is confirmed.** The character owns its last valid
   cell per campaign scene. A character's cell is restored when that character is
   selected or when the scene becomes active. The player's marker color and shape
   still come from login.

### What this plan does not change

- The existing scene builder, grid editor, token editor, launch flow, join
  flow, pointer/ping behavior, and Spotlight behavior stay as they are.
- The campaign's scene save payload stays `{ name, scenes }`.
- Player marker color and shape still come from the join screen.
- Token collision, hidden-token reveal, and movement rules are unchanged. The
  addition is restoring a character's saved cell when possible.

## 3. Goals

- Give every player a persistent character in the campaign pool.
- Let the GM prepare playable characters before a session.
- Let a player create a character without GM help.
- Show the selected character's sheet, stats, and domain cards in the session.
- Make the character the token's name, face, and saved position while the
  player's login keeps the marker color and shape.
- Persist each character's last valid cell per campaign scene so positions
  survive between sessions.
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
- Full drag-and-drop character placement in the campaign editor. A read-only
  character-token preview may be added with the placement phase; builder
  placement is a later pass.
- Copying GM/NPC token positions or hidden state from a live session back into
  the campaign, unless the End Session scope question expands this. Character
  placements are saved on the character either way.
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
| 7 | Character image | A character can have an uploaded image from the GM or a player who can edit it (including while creating it). Until then it shows the character's initials. The image fills the player's token shape when present. |
| 8 | Token label | The assigned character's name is the token label and accessible name. The player name remains in the session Table bar. |
| 9 | Character avatar | Character avatars in the selector, sheet, and GM list are circles. The board token uses the player's chosen shape. |
| 10 | Stats | Display-only sheet in phase one. The assigned player can edit the character's fields; live HP/Stress/Hope tracking is later. The exact stat-editing scope is blocking question 1. |
| 11 | Character saves | Characters save immediately and independently of Save Campaign. |
| 12 | Save feedback | Save Campaign keeps the GM on the editor and shows a small success check. Exit and Dashboard are the ways back. |
| 13 | Catalog | Starter catalog confirmed: Bard, Guardian, Witch, Warlock; 6 ancestries; 4 communities; 6 domains; 18 level-1 cards. Expand later. |
| 14 | Placement ownership | The character owns its last valid cell per campaign scene. If a different character is selected, that character's saved position is used. |
| 15 | Placement capture | Update the character's placement on player move, GM move, and unplace; restore it on selection and scene switch. |
| 16 | Selection before movement | A player must select a character before placing or moving their token. The GM is unrestricted. |
| 17 | Domain cards | Pick two level-1 cards from the class's two domains. |
| 18 | End Session | End Session finalizes the session and updates the campaign so the editor reflects character placement next time. The exact scope is blocking question 2. |

### Remaining questions

The blocking questions are in section 12:

1. **Player stat management** — derived stats only, manual overrides, or live
   tracking?
2. **End Session scope** — character placements only, or GM/NPC token positions
   and hidden state too?
3. **Campaign-editor reflection** — read-only character-token preview, or only
   the Characters list for now?

The non-blocking questions cover hidden characters, the creator layout, Table bar
details, image outline and upload limit, clearing selection, GM assignment, and
highlighting the last-played character for convenience.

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
  ancestry/community, a `GM` or `Player` source badge, and whether the character
  is selected in the live session.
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
player's initials and they will need to choose another character.

**Save Campaign behavior (confirmed):** the GM stays on the editor after a
successful save. A small check icon and "Saved" label appear beside the Save
Campaign button, then fade after a few seconds. The URL changes to the edit
route when a new campaign is created. **Exit** and the **Dashboard** link are
the only ways back to the dashboard. This also lets the GM add characters
immediately after the first save.

### 6.2 GM: character form

The GM form uses the same sections as the player creator:

1. Identity: name, pronouns, character image (optional upload or remove).
2. Class and subclass.
3. Ancestry and community.
4. Traits, experiences, and domain cards.
5. Review and save.

The GM can edit any character in the campaign, including player-created ones.
Phase one does not add manual stat overrides; stats are derived from the
selected class and heritage so the data stays consistent.

The character image upload uses the existing GM upload route. The image is
square-cropped for the circular avatar and clipped to the player's shape on the
board token.

### 6.3 Player: Character tab

The player Character drawer currently shows the session name, the token
movement control, and a stats placeholder.

Proposed behavior:

- **No character selected:** show a clear empty state and a primary button,
  **Choose or create a character**, which navigates to
  `/session/:roomId/characters`.
- **Character selected:** show the circular character avatar (initials or
  image), character name, class/subclass, ancestry/community, the sheet, and a
  **Change character** button. Also show **Edit character**, because the
  assigned player has write access.
- The existing token movement control stays where it is, including the
  Spotlight lock behavior.
- The token movement control stays disabled until the player has a character.
  The empty state explains why. The GM remains unrestricted.
- The character name is the primary identity in the drawer. The player name
  stays in the Table bar; do not put it back on the token.

### 6.4 Player: character selector

Route: `/session/:roomId/characters`

- Header: "Choose a character" and a **Back to session** link.
- A **Create a character** primary button.
- A grid or list of campaign characters that are visible to players.
- Each card shows the circular character avatar (initials or image), name,
  class/subclass, ancestry/community, source badge, and status:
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

1. **Identity** — name, pronouns (optional), character image (optional upload or
   remove).
2. **Class** — ruleset filter (All, Core, Hope & Fear), the phase-one class
   cards, and each class's two subclasses. Show domains, starting Evasion,
   starting HP, and the suggested trait array.
3. **Heritage** — ancestry and community cards with a ruleset badge and a short
   description.
4. **Details** — traits prefilled from the class but editable, two experiences
   with names, two level-1 domain cards from the class's domains, and a review
   summary. **Create character** saves.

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
- The player image upload uses `POST /api/rooms/:id/uploads`.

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
their login shape and color, the token face becomes the character's initials or
image, the token label becomes the character name, and the player name remains
in the Table bar. Pings and pointers keep the player's shape and color.

### 6.7 Token identity and placement

This section covers both the visual mapping and the new persistent placement
model raised in the review.

#### Visual mapping

| State | Shape | Color | Face | Token label / aria | Table bar |
|---|---|---|---|---|---|
| No character selected | Player login shape | Player login color | Player initials | Player name | Player name |
| Character selected, no image | Player login shape | Player login color | Character initials | Character name | Player name (character name optional secondary) |
| Character selected, image uploaded | Player login shape | Player login color outline/ring | Character image clipped to the shape | Character name | Player name (character name optional secondary) |

- Character avatars in the selector, sheet, GM list, and campaign editor are
  **circles**, with initials or the uploaded image.
- Board tokens always use the player's login shape and color. The character
  never overrides shape or color.
- The character image fills the token shape. The player color remains as the
  outline or outer ring so the player's marker is still recognizable.
- The existing SVG shape definitions can be reused as clip paths for the image,
  so the heart, teardrop, star, and other shapes keep their silhouettes.
- Pings and pointers keep the player's shape and color.
- The player name is no longer the token label when a character is selected.
  It remains in the Table bar.
- If no image is uploaded, the token face is the character's initials. The
  player's color fills the shape, exactly as described in the decision note.
- If an image fails to load, fall back to the character's initials rather than
  showing a blank token.
- Initials use the first letters of the first two words, or the first two
  graphemes of a single-word name. Trim whitespace before deriving them.

#### Placement model (confirmed)

The goal is to make player token positions matter between sessions without
moving shape/color ownership away from the player login.

- The **character** owns its last valid cell per **campaign scene**.
- The **participant** still owns the room token, color, and shape.
- Placement is stored on the character as a map:

  ```ts
  placements: Record<string /* campaignSceneId */, TokenCell | null>
  ```

- Room scenes are copies of campaign scenes with new ids. Add
  `room_scenes.campaign_scene_id` (nullable, no foreign key) at launch so the
  server can resolve a room scene to its campaign scene and look up the
  character's placement.
- At launch, player tokens start unplaced, as they do today.
- **On character selection:**
  - If the player's token is already placed, keep that cell and save it as the
    character's placement.
  - Otherwise, if the character has a valid, free saved cell for the scene,
    place the token there.
  - If the saved cell is out of bounds or occupied, use the existing
    nearest-free-cell search. If none exists, leave the token unplaced.
  - If the character has no saved placement and the token is unplaced, leave it
    unplaced.
- **On scene switch:** for each unplaced player token in the new scene, if the
  participant has a character with a saved placement for that scene, restore
  it using the same collision rules.
- **On player move:** update the room token and the character's placement for
  that scene in the same transaction.
- **On player unplace:** clear the character's placement for that scene.
- **On GM move of a player token:** update the assigned character's placement
  too. The GM remains unrestricted.
- **On character switch:** the old character keeps its last saved cell. The new
  character's saved cell is applied to the same room token; if the new character
  has no saved cell, keep the token's current cell and save it. In other words,
  a different character assumes that character's position, not the previous
  character's position.
- **On character deletion:** remove its placements. The player's token keeps
  its current cell and returns to the player's initials/name until they choose
  another character.
- **Grid changes:** validate the saved cell against the current grid. If the
  grid was removed, resized, or shifted, ignore the invalid placement and leave
  the token unplaced or resolve to the nearest free cell.
- **Rooms without a campaign scene mapping:** skip persistence. This covers old
  rooms and rooms whose campaign was deleted.
- **Collisions:** never overwrite another visible token. Use the existing
  nearest-free-cell helper. Hidden GM tokens do not count until revealed; the
  existing reveal push behavior still applies.
- **No character selected:** there is nothing to persist. A player cannot place
  or move until they select. The GM remains unrestricted.

**End Session:** character placements are saved on each move, so End Session
does not need to copy room tokens into the campaign. It should finalize the
session, allow in-flight placement writes to settle, and update the campaign
timestamp so the campaign editor reflects the latest character placement the
next time it is opened. Saving the campaign does not clear character placements;
they are independent of the scene save. Whether End Session should also copy
GM/NPC token positions and hidden state back to the campaign is blocking
question 2.

Phase one does **not** add full drag-and-drop character placement to the
campaign editor. A read-only character-token preview in the scene preview is
being considered as part of or immediately after the placement phase (blocking
question 3). Full builder placement is a later pass.

The GM should expect tokens to reappear at their saved cells when switching to a
scene that a character has visited before. If the table needs a clean scene, a
future **Clear placements for this scene** GM action can remove them. Players can
also unplace their tokens, which clears that scene's saved cell.

### 6.8 Permissions

| Action | GM | Player |
|---|---|---|
| List campaign characters | Yes | Yes, for the active room's campaign |
| Create a character in the campaign editor | Yes | No |
| Create a character from the session | Yes, via campaign editor | Yes |
| Edit any character | Yes | No |
| Edit their assigned character | Yes | Yes |
| Upload a character image | Yes, any character | Yes, their assigned/created character |
| Delete a character | Yes | No |
| Select a character | No assignment UI in phase one | Yes, for themselves |
| Clear their selection | Via the character editor/delete | Yes |
| Move a player token | Yes, any token | Yes, their own token, subject to Spotlight |
| Persist a player token's placement | Yes, when the GM moves it | Yes, on their own move/unplace |
| View any character sheet | Yes | Yes, for the campaign's characters |
| Hide a character from players | Yes | No |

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
  /** Campaign scene id -> last valid cell. */
  placements: Record<string, TokenCell | null>;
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
  imageUrl: string | null;
  source: CharacterSource;
}

export interface CharacterListItem extends PublicCharacterSummary {
  assignedTo: { participantId: string; participantName: string } | null;
}

export interface GmCharacterListItem extends CharacterListItem {
  hiddenFromPlayers: boolean;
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
| `image_url` | text, nullable | `/uploads/<uuid>.<png, jpg, or webp>` |
| `placements` | jsonb, not null, default `{}` | Campaign scene id -> `{ col, row }` or null |
| `source` | `character_source` enum | `gm` or `player` |
| `hidden_from_players` | boolean, not null, default false | GM visibility toggle |
| `created_at` | timestamptz, not null | |
| `updated_at` | timestamptz, not null | |

Indexes and checks:

- `campaign_characters_campaign_idx` on `(campaign_id)`.
- Check `name` length between 1 and 60.
- Check `image_url` matches the upload pattern or is null.
- Check `level = 1` in phase one, or allow 1–10 with the UI limited to 1.
- Check `jsonb_typeof(placements) = 'object'`; the server validates each
  cell's shape and bounds when reading or writing.
- No unique name constraint. Duplicate names are allowed and disambiguated by
  class and ancestry.

Add to `room_scenes`:

| Column | Type | Notes |
|---|---|---|
| `campaign_scene_id` | uuid, nullable | Copied from the campaign scene at launch; no foreign key |

The room scene keeps its own id. The campaign scene id is the stable key for the
character placement map. No foreign key is used: `updateCampaign` deletes and
reinserts campaign scenes, and an FK would either block that save or null the
mapping. Old rooms have null.

The internal `RoomScene` type and `loadRoomAggregate` gain
`campaignSceneId: string | null`. It is not exposed in `PublicRoom` because the
client never needs it.

The server may also want a small `campaign_scene_id` index on `room_scenes` for
lookups; it is optional at this scale.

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

The placement map is also stored character state. It is not derived from the
catalog and is updated on every successful player-token move or unplace. It is
keyed by campaign scene id, not room scene id, so it survives a new session.

Placement-only writes should not bump the character's or campaign's
`updated_at`. Character create/update/delete can bump the campaign's
`updated_at` so the GM dashboard reflects character work. The dashboard's
"Updated" date should not change on every token step.

### 7.6 Migration

Generate one additive migration:

```text
server/db/migrations/0002_campaign_characters.sql
```

It creates the `character_source` enum, the `campaign_characters` table (with
`image_url` and `placements`), the `room_participants.character_id` column, the
unique partial index, and `room_scenes.campaign_scene_id`. No existing rows are
rewritten. Existing rooms get `character_id = null` and
`campaign_scene_id = null`.

Rollback for an alpha:

```sql
drop index if exists room_participants_character_unique;
alter table room_participants drop column if exists character_id;
alter table room_scenes drop column if exists campaign_scene_id;
drop table if exists campaign_characters;
drop type if exists character_source;
```

### 7.7 Copy and delete behavior

- **Copy campaign:** duplicate each character with a new id, keep the same
  image URL, copy the hidden flag, and leave assignments out. Remap the
  placement map from the source campaign scene ids to the copy's new scene ids.
  The copy has no live room.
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
getCharacterPlacement(characterId, campaignSceneId)
setCharacterPlacement(characterId, campaignSceneId, cell)
clearCharacterPlacement(characterId, campaignSceneId)
```

Create `server/roomCharacters.ts` for the room-facing operations:

```ts
listRoomCharacters(room, includeHidden)
getRoomCharacter(room, characterId)
setParticipantCharacter(room, participantId, characterId)
clearParticipantCharacter(room, participantId)
```

`roomCharacters.ts` may import `rooms.ts` and `characters.ts`. `rooms.ts`
imports only the pure placement/CRUD helpers from `characters.ts` (or a small
`characterPlacements.ts`), so there is no runtime import cycle. The GM list
route can enrich `listCampaignCharacters` with active-room assignment and the
hidden flag; keep that enrichment in `roomCharacters.ts` or the route, not in
the pure service.

Placement helpers read and write the character's `placements` map and validate
the cell against the campaign scene's grid.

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
- Hidden characters are excluded from player lists and return 404 on player
  reads, unless the character is currently assigned to that participant. The GM
  list and GM reads include them.
- Players cannot set `source` or `hiddenFromPlayers`; the server does.
- A player update requires the character to be currently assigned to that
  participant in the active room. The GM can update any character.
- The server ignores client-supplied derived stats and recalculates them.
- Placement cells are validated against the campaign scene's grid before they
  are stored. Out-of-bounds or malformed cells are dropped.

### 9.2 GM HTTP API

All routes use `requireGm`.

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/campaigns/:id/characters` | List summaries + live assignment |
| POST | `/api/campaigns/:id/characters` | Create a character |
| GET | `/api/campaigns/:id/characters/:characterId` | Full sheet |
| PUT | `/api/campaigns/:id/characters/:characterId` | Update |
| DELETE | `/api/campaigns/:id/characters/:characterId` | Delete |

Character images reuse the existing GM-only `POST /api/uploads` route. The
returned `/uploads/...` URL is included in the create/update payload.

### 9.3 Player HTTP API

Player routes require a participant token in the `x-participant-token` header.
The GM cookie is also accepted on read-only routes so the GM session can open a
player's sheet.

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/rooms/:id/characters` | List visible characters + assignment status |
| GET | `/api/rooms/:id/characters/:characterId` | Full sheet |
| POST | `/api/rooms/:id/characters` | Create a character in the room's campaign |
| PUT | `/api/rooms/:id/characters/:characterId` | Update, only if assigned to the caller |
| POST | `/api/rooms/:id/uploads` | Upload a character image (participant auth) |
| PUT | `/api/rooms/:id/character` | Assign the caller to a character |
| DELETE | `/api/rooms/:id/character` | Clear the caller's assignment |

The upload endpoint reuses the existing multer limits and returns `{ url }`. The
URL is then sent in the character create/update payload. It is not attached to a
specific character, so the client should remove or replace unused images only
when the character saves.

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
6. Resolve placement:
   - **Initial selection and the token is already placed:** keep the current
     cell and save it as the character's placement.
   - **Initial selection and the token is unplaced:** apply the character's
     saved placement for the active scene, resolving collisions or leaving it
     unplaced.
   - **Switching characters:** apply the new character's saved placement. If the
     new character has no saved placement, keep the current cell and save it.
7. Update the in-memory participant summary and every in-memory scene token for
   that owner, including the token face source (initials or image).
8. Broadcast `participants:update` and `tokens:changed`.
9. Return the updated participant and character summary.

Clearing the assignment reverses steps 3–8, resetting the token label to the
participant name and the face to the player initials. The character's placement
stays in its map, so selecting it again restores the cell.

Switching characters is the same operation with a different id: the old
character keeps its last saved placement, and the new character's placement is
applied. If the new character has no saved placement, the token keeps its
current cell and the cell is saved to the new character. This is the one case
where an already-placed token moves on selection; it is moving from the old
character's cell to the new character's cell.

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
- The player Character tab and GM Stats drawer refetch on
  `characters:changed`.
- The selector page is a plain HTTP page; it refetches on mount, after a
  conflict, and when the user returns to the tab.

New room-state payloads:

- `PublicParticipant.character` carries the assigned summary, including the
  character name, initials source, and image URL.
- No full character list is added to `room:state`.

### 9.5a Placement persistence

The room token and the character placement are updated together:

- `placeToken` updates `room_tokens` and, when the token is a player token with
  an assigned character, calls `setCharacterPlacement` for the active room
  scene's `campaignSceneId`. The GM moving a player token takes the same path.
- `unplaceToken` clears the room token cell and calls
  `clearCharacterPlacement` for that scene.
- `switchScene` creates any missing player tokens as it does today, then
  restores saved placements for unplaced player tokens in the new scene.
- `setParticipantCharacter` restores the active scene placement after
  assignment.
- If the room scene has no `campaignSceneId`, skip persistence. This keeps old
  rooms and campaign-less rooms working.
- Placement changes should be part of the same transaction as the token change
  where practical. If the character update fails, the token change should roll
  back so the room and the character do not disagree.
- The client already receives `tokens:changed` and `scene:changed`; no new
  socket event is required for placement.

A shared helper should resolve a target cell:

1. Validate the cell against the current grid.
2. Exclude the moving token from the occupancy check.
3. If occupied, run the existing nearest-free-cell search at increasing radius.
4. If no free cell exists, return null and leave the token unplaced rather than
   overwriting another token.

This is the same collision rule the hidden-token reveal already uses, so the
behavior stays consistent.

### 9.5b End Session and campaign reflection

- `endRoom` updates the campaign's `updated_at` when the room has a campaign.
- Character placements are already persisted; no room-to-campaign token copy is
  needed for characters.
- If GM/NPC token persistence is approved, add `room_tokens.campaign_token_id`
  (nullable) at launch and copy the cell/hidden state back to `campaign_tokens`
  on end. That is not part of the character placement phase.
- The campaign editor reads the character list and, if approved, the placement
  map to render a read-only character-token preview.
- A move in flight when End Session is pressed is processed or rejected
  normally; End Session does not replay it. Last-processed-wins still applies.

### 9.6 Errors

| Status | Message |
|---|---|
| 400 | Invalid character data. |
| 401 | Join the session before choosing a character. |
| 403 | That character belongs to a different campaign. |
| 403 | That character is not assigned to you. |
| 404 | Character not found. |
| 409 | That character is already selected by another player. |
| 409 | This session has ended. |
| 409 | Select a character before moving your token. (If rule 18 is adopted.) |
| 422 | A specific validation message, such as "Choose exactly two domain cards." |

### 9.7 Security notes

- Never trust a character id from another campaign.
- Never trust `source`, `hiddenFromPlayers`, derived stats, or placements from a
  player. The server recalculates stats and computes placement.
- Validate image URLs against the upload path pattern; do not accept arbitrary
  remote URLs.
- Player uploads use the same MIME, extension, and size checks as campaign
  backgrounds.
- A player update must verify the character is assigned to that participant in
  the active room, not merely that the participant is in the room.
- Validate placement cells against the campaign scene grid before storing them.
  Do not trust a room scene id or campaign scene id from the client.
- Add a per-room upload rate limit later if the app is exposed beyond a private
  table.
- Character summaries are visible to all participants in the room; full sheets
  require a valid participant token or the GM cookie.
- Hidden characters must be filtered from player list responses and return 404
  on player reads, not 403, so their existence is not disclosed. The exception
  is a character already assigned to the calling participant; that player keeps
  access to the sheet.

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
- `src/client/components/ParticipantStrip.tsx` — player name with optional
  character name line.
- `src/client/components/SceneStage.tsx` and `ShapeIcon.tsx` — token face
  (initials or image) clipped to the player's shape.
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
- Deleting a character asks for confirmation; deleting an assigned character
  includes the player name in the warning.
- Character images use the existing GM upload route; no new GM upload UI is
  needed beyond the image field in the character form.

### 10.3 Selector page

- Fetch `/api/rooms/:id/characters` with the participant token.
- Fetch the room summary from `/api/rooms/:id` for the title and status.
- Card statuses come from `assignedTo` in the list response.
- Each card uses the circular character avatar (initials or image). No player
  portraits are shown.
- Selecting uses `PUT /api/rooms/:id/character`, then navigates back to
  `/session/:roomId`. The server applies the character's saved placement, so the
  board reflects the restored cell after reconnect.
- Switching characters releases the old one and applies the new character's
  saved placement.
- A 409 conflict refreshes the list and shows the message.
- The create button links to `/session/:roomId/characters/new`.
- Hidden characters are absent from the player list. If the GM hides a character
  that is already assigned, the assigned player keeps it; hiding only removes it
  from the selector for players who have not selected it.
- Empty, loading, error, ended-session, and missing-token states are explicit.

### 10.4 Creator page

- Import the shared catalog directly; no catalog API.
- Show only the `PHASE_ONE_CATALOG` entries.
- Four steps with local state and a derived preview.
- Character image upload uses `POST /api/rooms/:id/uploads`.
- Save uses `POST /api/rooms/:id/characters`.
- The edit route uses `PUT` and requires the character to be assigned to the
  player. The server verifies this; the client also disables the edit action if
  the character is not assigned.
- The creator does not set a starting cell. If the character is new, the player's
  current token cell is saved on selection. Existing characters restore their
  saved placement.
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
- The player name stays in the Table bar; the character name can be a secondary
  line. The board token label and aria use the character name.
- Refresh sheets when `characters:changed` arrives and when the drawer opens.
- The token face uses `CharacterTokenFace`, with the player's shape and color and
  the character's initials or image.
- `DrawerCoin` and the GM token lists resolve the owner's assigned character from
  `room.participants`, so player tokens show the character face in the drawers
  too.
- GM token lists show the player name with the character name secondary, so the
  GM can map a character face back to the player.

### 10.6 Styling, responsiveness, accessibility

- Reuse the existing card, drawer, field, button, badge, and notice styles.
- New classes: `.character-grid`, `.character-card`, `.character-avatar`,
  `.character-token-face`, `.character-sheet`, `.vitals-grid`, `.trait-grid`,
  `.domain-card-tile`, `.creator-steps`, `.creator-step`, `.creator-summary`.
- The circular avatar uses `object-fit: cover`. The token image uses an SVG clip
  path matching the player's shape, then the shape outline is drawn on top with
  the player color.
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

### 11.7 Character image uploads need two permission paths

**Concern:** Players do not have portraits, but characters can have an image.
The existing `/api/uploads` route is GM-only, so a player cannot upload their
character's image through it. Accepting arbitrary image URLs is unsafe and
fragile.

**Recommendation:** Keep two upload paths:

- **GM:** the existing `POST /api/uploads` route with GM auth.
- **Player:** `POST /api/rooms/:id/uploads` with participant-token auth.

Both return a `/uploads/...` URL that is stored on the character as `imageUrl`.
Reuse the existing multer MIME, extension, and size checks. Add a "Remove image"
action. Defer orphan-file cleanup; the alpha already leaves unused background
uploads behind. If no image exists, use the character's initials.

### 11.8 The character image and the player marker are separate

**Concern:** The token has two identities: the player's login marker and the
character's face. Mixing them could make the character editor control shape or
color, which is explicitly not wanted.

**Recommendation (confirmed):**

- Player shape and color come from login and never change via the character.
- The character supplies the token label, initials, optional image, stats, and
  placement.
- Character avatars in the selector, sheet, and GM list are circles.
- Board tokens use the player's shape with the character's initials/image
  clipped inside. The player color remains as the outline or outer ring.
- If no image exists, the shape is filled with the player color and shows the
  character's initials.
- The player name remains in the Table bar.
- Pings and pointers keep the player's shape and color.

### 11.9 Live edits and deletes can leave stale sheets

**Concern:** The GM may edit or delete a character while a player is viewing it.
Without a notification, the player sees stale data or a broken sheet.

**Recommendation:** Broadcast `characters:changed` to the active room and refetch
open sheets. On delete, clear the assignment, reset the token label and face to
the player's initials, and show "This character was removed. Choose another
character." The in-memory room state must be updated at the same time as the
database, or a reconnect would show a character that no longer exists. The
character's placements are deleted with it; the player's token keeps its current
cell until they choose another character.

### 11.10 Campaign copy and delete behavior

**Concern:** Copying a campaign should probably copy its characters, and deleting
a campaign cascades to them. If copy forgets characters, the GM loses
preparation work.

**Recommendation:** Copy characters with new ids, keep image URLs, copy the
hidden flag, remap placements to the copy's new scene ids, and leave assignments
empty. Document that deleting a campaign deletes its characters. The existing
cascade does this once the FK is added.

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
duplicate ids, missing references, wrong subclass/class pairs, an enabled domain
without three level-1 cards, or an enabled id that does not exist. Call it at
server startup and expose it as `npm run check:catalog` via `tsx`. Keep the
HTTP/UI verification manual for now, with the matrix in section 15. If the
project later adds Vitest, these pure functions and the placement resolver are
easy to unit test.

### 11.19 Header and drawer crowding

**Concern:** The Spotlight plan already noted header crowding. Adding a
character name, avatar, and class to the player header could make it worse.

**Recommendation:** Keep the character identity in the Character drawer and the
participant strip, not in the top header. The header keeps the session title,
Spotlight badge, and GM controls. The drawer is the place for the full sheet.

### 11.20 Persistent character placement is the biggest new complexity

**Concern:** Player tokens are room-scoped and start unplaced. Moving token
management to the Character could accidentally move shape/color control there
too, or duplicate token state between the campaign and the room.

**Confirmed model:** Split ownership.

- The **player login** owns the room token's shape and color.
- The **character** owns the token's name, face, stats, and a placement map per
  campaign scene.
- Store `campaign_characters.placements` keyed by campaign scene id.
- Add `room_scenes.campaign_scene_id` at launch so the server can resolve the
  key.
- Restore the placement on selection and scene switch.
- Update it on player move, GM move, and unplace.
- If a different character is selected, that character's saved position is used.
  The old character keeps its own saved cell.
- End Session updates the campaign; character placements are already saved.
- Saving the campaign does not clear character placements.
- Do not add full drag-and-drop character placement to the campaign editor in
  phase one. A read-only preview is a separate decision (blocking question 3).

**Why this is the least complex option:**

- No character tokens in the campaign scene tables.
- No shape or color on the character.
- No player accounts.
- No FK that breaks the campaign save.
- Reuses the existing room token and collision code.
- The placement map is bounded by the scene count, not by moves. It is not a
  history table.

**Alternatives considered:**

- *Move all token management to the character.* This duplicates room tokens and
  forces shape/color into the character, which the review explicitly does not
  want. Rejected.
- *Persist the whole room token table.* This ties positions to players, not
  characters, and breaks when a different character is selected. Rejected.
- *Store placements by scene position.* This breaks when scenes are reordered.
  Rejected.
- *A separate `campaign_character_placements` table.* This would also be
  bounded (one row per character per scene), but it adds a table, indexes, and
  FK/cascade decisions around the campaign save. The jsonb map is smaller and
  simpler for this scale.

**Size and effort:** Medium.

- Schema: small. One jsonb column on `campaign_characters` and one nullable uuid
  on `room_scenes`.
- Server: medium. Placement helpers, token lifecycle hooks, scene-switch
  reconciliation, collision handling, end-session finalization, and tests.
- Client: small for placement itself, because the existing token events already
  update the board. A read-only campaign preview would add medium UI work.
- Overall: one focused PR, roughly 400–700 lines including tests and docs. The
  risk is in edge cases (collisions, grid changes, stale assignments), not in
  volume.

**Phasing:** implement this after the basic creator and sheet flow. It can ship
as its own PR so a placement bug cannot block the character creator itself. The
basic flow can ship with unplaced tokens and no persistence; the placement phase
adds the restore/update behavior and End Session finalization.

### 11.21 Placement collisions, stale cells, and grid changes

**Concern:** A saved cell may be occupied, out of bounds, or on a grid that was
resized or removed. Restoring blindly could overwrite a token or place a token
off the map.

**Recommendation:**

- Validate the cell against the current grid.
- Exclude the moving token from the occupancy check.
- Use the existing nearest-free-cell search; if no cell is free, leave the token
  unplaced.
- Never overwrite another visible token.
- Clear or ignore invalid placements lazily.
- Hidden GM tokens do not count until revealed; the existing reveal push still
  applies.
- If a scene is deleted, its placement key becomes an ignored orphan.

### 11.22 Campaign saves, scene ids, and placement growth

**Concern:** `updateCampaign` deletes and reinserts scenes. A foreign key from
placements or room-scene mappings to `campaign_scenes` could wipe mappings or
block the save. It is also reasonable to ask whether the placement data grows
without bound.

**Does the table grow?**

- Placement is a jsonb map on each character, not a separate growing table.
  Each character has at most one key per campaign scene. The campaign is capped
  at 50 scenes, so a character's map is bounded at 50 entries.
- A move overwrites the character's cell for that scene. It does not append a
  history row. There is no per-move growth.
- The `campaign_characters` table grows by one row per character (capped at 100
  per campaign), not per move.
- `campaign_scenes` is not duplicated by this feature. It is the existing scene
  table, and the campaign save already replaces its rows.
- `room_scenes.campaign_scene_id` is one nullable column per room scene. It is
  not a growing table.
- When a scene is deleted, its key can remain in a character's map as an
  orphan. That is bounded by the number of deleted scenes and can be pruned
  lazily. Ignoring missing keys is enough for correctness.

**Why no FK:**

- `updateCampaign` deletes and reinserts campaign scenes. An FK with cascade
  would delete placements for preserved scenes on every save; an FK with
  restrict/no-action would block the save.
- `room_scenes.campaign_scene_id` is a historical key, not a live relationship.
  It is stored as a plain uuid.

**Recommendation:**

- Key placements by the campaign scene id, which the builder preserves for
  existing scenes.
- Do not add an FK on `room_scenes.campaign_scene_id`.
- Do not add an FK for `campaign_characters.placements`; it is a jsonb map.
- When copying a campaign, remap placements to the copy's new scene ids.
- When a scene is deleted, ignore its placement key. Optionally prune orphan
  keys when the campaign is loaded or saved.
- If the builder ever stops preserving scene ids, add a remap step before save.

**Effort:** small. No new table, no new index, no cascade logic. The only
additional work is optional orphan pruning and the copy-campaign remap.

### 11.23 A character is required before token placement

**Concern:** If a player can place or move before selecting a character, there
is no character to persist the cell to, and the token has no character face yet.

**Recommendation (confirmed):** Require selection before placing or moving a
player token. The Character tab makes the selector prominent; the GM is
unrestricted. The token movement control stays disabled until a character is
selected.

### 11.24 Image clipping and upload size

**Concern:** Clipping an uploaded image into seven shapes adds SVG clip-path
work, and large images can bloat payloads.

**Recommendation:**

- Use SVG `<clipPath>` with the existing shape geometry; draw the player-color
  outline on top.
- Use `preserveAspectRatio="xMidYMid slice"` for a square crop.
- Keep the existing upload limit or lower it to 5 MB; add client-side
  downscaling later.
- No new animation; respect reduced motion if a fade is added.
- Test the heart, teardrop, star, and diamond, which have the most complex
  outlines.

### 11.25 Player name vs character name in the Table bar

**Concern:** The decision says the player name remains associated with the
shape in the Table bar. If the bar shows only the player name, the table loses
the character name; if it shows both, the bar gets busier.

**Recommendation:** Player name primary, character name secondary in small text
or a title. The board token uses the character name for its label and aria. This
keeps the player association visible without putting the player name back on the
token. See the non-blocking questions in section 12.

### 11.26 End Session scope and campaign reflection

**Concern:** You want End Session to save or update the campaign so the editor
reflects the session. Character placements already live on the character, but
GM/NPC tokens are room-scoped copies, and the campaign editor does not currently
render character tokens. There are really three decisions:

1. Does End Session need to copy GM/NPC token positions or hidden state back to
   the campaign?
2. Should the campaign editor show character tokens at their saved positions,
   and when?
3. Does End Session need a separate save step if character placements are
   already persisted?

**Recommendation:**

- **Character placements:** already saved on every move. End Session should
  flush/verify pending writes and bump the campaign's `updated_at`. No
  room-to-campaign copy is needed for characters.
- **GM/NPC tokens:** do not copy them back in phase 1. Persisting them needs a
  `room_tokens.campaign_token_id` mapping and a decision about tokens created
  during play. Add it later if the table wants session-moved NPCs to stick.
- **Editor reflection:** add a read-only character-token preview to the campaign
  scene preview as part of or immediately after the placement phase. Full
  drag-and-drop placement is later.
- **Why not a single save at End Session?** Buffering placements in memory and
  writing only at the end risks losing positions on a crash, disconnect, or
  server restart. Immediate writes are safer and simpler. End Session can still
  mark the campaign updated.
- **In-flight moves:** last-processed-wins. End Session does not replay a move
  that was rejected.

**Effort:**

- Character-only End Session finalization: small.
- Read-only campaign character preview: medium (fetch the characters and render
  avatars in the builder preview).
- GM/NPC copy-back: medium-large (token mapping, sync, new-token decisions, and
  tests).

### 11.27 "Player manages stats" has three possible meanings

**Concern:** You said the player is responsible for managing stats after picking
the character. That could mean:

- **A. Field editing:** the player edits class, heritage, traits, cards, and
  image; the server recalculates derived stats. The sheet stays display-only.
- **B. Manual stat overrides:** the player directly overrides Evasion, HP max,
  Stress max, Armor max, and similar values on their assigned character.
- **C. Live tracking:** the player marks current HP, Stress, Hope, and Armor
  during play, with server-backed updates.

**Recommendation:** **A** for phase 1. It matches "write access," keeps the
server authoritative, and avoids a second stats model. Add **C** as the next
stats pass. Use **B** only if you want freeform/homebrew characters; it weakens
validation and needs an explicit override field and UI.

**Why:**

- A keeps the sheet consistent with the chosen class and heritage and avoids
  drift.
- B is easy to add later with an override column/map, but it needs range
  validation and a clear "this is not the suggested value" treatment.
- C is a real feature with socket events, current-value persistence, and
  concurrency; it would expand phase 1 significantly.

**Question:** blocking question 1.

### 11.28 Last-played character convenience (non-blocking)

**Concern:** Players generally pick the same character, but there is no
persistent player identity. Re-selecting from a list is fine, but a small hint
helps.

**Recommendation:** Store a localStorage hint per campaign (the last selected
character id) and highlight that card in the selector with "Last played on this
device." It is not authoritative; another device or cleared storage loses it. Do
not use it for ownership or exclusivity. This is a small, low-risk convenience.

## 12. Clarification questions

### Blocking questions

1. **Player stat management:** Does "the player manages stats" mean:
   - **A.** The player edits character fields (class, heritage, traits, cards,
     image), and the server recalculates derived stats.
   - **B.** The player can directly override derived stats such as Evasion, HP
     max, Stress max, or Armor max.
   - **C.** The player tracks current HP, Stress, Hope, and Armor during play.

   Recommended: **A** for phase 1; **C** as the next stats pass; **B** only if
   you want freeform/homebrew characters.

2. **End Session scope:** Should End Session persist only character placements,
   or also copy GM/NPC token positions and hidden state back to the campaign?
   Recommended: character placements only in phase 1. GM/NPC copy-back needs a
   room-token-to-campaign-token mapping and can be a later pass.

3. **Campaign-editor reflection:** Should the campaign scene preview show
   character tokens at their saved positions (read-only) as part of or
   immediately after the placement phase, or is the Characters list enough for
   now? Recommended: read-only preview after placement; full drag-and-drop
   placement later.

### Non-blocking questions

4. **Hidden characters:** Add a **Visible to players** toggle, default on?
   Recommended: yes.
5. **Table bar:** Show the player name only, or player name plus the character
   name as a secondary line? Recommended: player primary, character secondary.
6. **Token image outline:** Use the player color as the token outline/ring when
   an image is present? Recommended: yes.
7. **Image upload limit:** Keep the existing 10 MB limit, or use 5 MB for
   character images? Recommended: 5 MB; add client-side downscaling later.
8. **Clear selection:** Can a player clear their character without selecting
   another? Recommended: yes, a **Leave character** action; the token keeps its
   cell and reverts to the player initials.
9. **GM assignment:** Does the GM need to assign a character to a specific
   player in phase one? Recommended: no; self-selection is enough, and the GM
   can kick to free a character.
10. **Creator layout:** Four-step wizard or one long form? Recommended: wizard.
11. **Last-played hint:** Highlight the character this browser selected last
    session? Recommended: yes, a localStorage hint only; not authoritative.
12. **Clear placements:** Add a GM **Clear placements for this scene** action
    now, or later? Recommended: later.
13. **Full builder placement:** Add drag-and-drop character-token placement in
    the campaign editor later? Recommended: later.
14. **GM/NPC copy-back:** If not in phase 1, is End Session copy-back of GM/NPC
    positions a future feature you want? Recommended: future.

## 13. Step-by-step implementation plan

### Phase 0 — Confirm decisions

- Resolve the blocking questions in section 12.
- Update this document's status to Approved.
- Create the implementation branch from `main`.

Exit criteria: no open blocking questions.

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
  `CharacterListItem`, `PublicParticipant.character`, and the `imageUrl` /
  `placements` fields.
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

- `campaignCharacters` table (including `image_url` and `placements`) and
  `characterSource` enum in `server/db/schema.ts`.
- `roomParticipants.characterId` and the unique partial index.
- `roomScenes.campaignSceneId` (plain uuid, no FK).
- Migration `0002_campaign_characters.sql`.
- `loadRoomAggregate` left-joins character summaries.
- `ServerParticipant` carries the assigned summary.
- `copyCampaign` duplicates characters with new ids and remaps placements to
  the copy's new scene ids.

Exit criteria:

- Migration applies cleanly to a fresh database and to the existing Docker
  database.
- Existing campaigns, scenes, tokens, and the active room are unchanged.
- A room with no assignments hydrates with `character: null`.
- Copying a campaign copies its characters and placement map.

### Phase 3 — Server character service and GM API

Deliverables:

- `server/characters.ts` with list/get/create/update/delete.
- Placement helpers: `getCharacterPlacement`, `setCharacterPlacement`,
  `clearCharacterPlacement`.
- Validation, derived-stat calculation, and `imageUrl` handling.
- GM routes in `server/index.ts`; character images reuse the existing GM upload
  route.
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

### Phase 4 — Player API, assignment, and player image upload

Deliverables:

- `requireParticipant` helper.
- Room character list/get/create/update routes.
- `POST /api/rooms/:id/uploads` for character images.
- `PUT/DELETE /api/rooms/:id/character` assignment.
- `setParticipantCharacter` and `clearParticipantCharacter` in `server/rooms.ts`.
- Unique-violation handling.
- Token label and face updates across every scene.
- Restore the assigned character's active-scene placement on selection.
- `participants:update`, `tokens:changed`, and `characters:changed` broadcasts.
- GM cookie access on room read routes.
- Player update allowed only for the assigned character.

Exit criteria:

- Two participants cannot claim the same character.
- Switching releases the previous character.
- Reload and reconnect restore the assignment.
- Kicking a participant frees the character.
- The token label and face change in all scenes.
- A player can upload a character image.
- A player cannot create a character in a room without a campaign.
- A player cannot edit another player's character.
- A player can edit the character assigned to them.

### Phase 5 — Campaign builder Characters section

Deliverables:

- `CharacterSection`, `CharacterEditorDialog`, `CharacterAvatar`.
- Full-width Characters card below the scene layout and above the Campaign
  action bar.
- Campaign action bar moved to the footer; Scene actions stay in the scene
  card.
- Modal through a portal.
- Add/Edit/Delete with independent immediate persistence.
- Character image upload through the GM route.
- Hidden/visible toggle.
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

### Phase 6 — Player selector page

Deliverables:

- `/session/:roomId/characters` route.
- `CharacterSelectorPage`.
- Circular character avatars with initials or image.
- List, availability, selected-by-you, taken-by-other, hidden, empty, loading,
  and error states.
- Select and switch actions.
- Participant-token auth and join redirect.
- Created-character highlight via `?created=<id>`.
- Placement restore after selection.

Exit criteria:

- A player can select an available character.
- A taken character is disabled with the owner's name.
- Hidden characters do not appear.
- A 409 conflict refreshes the list and shows the message.
- Reloading the selector preserves the selected state.
- Selecting returns to the session with the character visible in the Character
  tab and the saved cell restored.
- A player without a participant token is redirected to join.

### Phase 7 — Creator wizard

Deliverables:

- `/session/:roomId/characters/new` and
  `/session/:roomId/characters/:characterId/edit` routes.
- Four-step wizard with sticky summary.
- Identity, class, heritage, details/review steps.
- Character image upload and removal through the player upload route.
- Trait editing, two experiences, two level-1 domain cards from the starter
  catalog.
- Shared derivation preview.
- Validation and error summary.
- Create/update API calls.
- Post-save highlight in the selector.
- Edit access only while the character is assigned to the player.

Exit criteria:

- A player can create a valid character for every enabled class.
- Invalid combinations are blocked client-side and server-side.
- Changing class clears invalid subclass/card selections.
- The review step matches the saved sheet.
- The new character appears in the selector and the GM campaign list.
- A player can upload a character image; initials are the fallback.
- A player can edit the assigned character.
- The form is usable at 390 px and with the keyboard.
- Double-submit is prevented.

### Phase 8 — Session sheet, domain cards, and token face

Deliverables:

- `CharacterSheet`, `CharacterDomainCards`, `CharacterAvatar`,
  `CharacterTokenFace`.
- Player Character drawer integration with empty/selected/error states.
- Domain cards drawer.
- GM Stats drawer uses the assigned character sheet.
- Board token label becomes the character name.
- Token face becomes the character initials or image, clipped to the player's
  shape. Player shape/color remain unchanged.
- Participant strip: player name primary, character name optional secondary.
- `characters:changed` refresh in `useRoomSocket`.
- Keep Spotlight locks and movement controls unchanged.

Exit criteria:

- The selected character's stats appear in the Character tab.
- The two domain cards appear in the Domain cards tab.
- The player's token label and face update; shape and color do not.
- The image, when present, is clipped to the player's shape; otherwise the
  player color and character initials show.
- The GM can open a player's assigned sheet from the token Stats button.
- Deleting the character while selected shows a clear choose-another state.
- Spotlight behavior and player movement are unchanged.
- Pings, pointers, drawers, notes, and stats remain usable.
- Placement persistence is not required yet; the token cell remains
  room-scoped until Phase 9.

### Phase 9 — Persistent character placement

Deliverables:

- Wire the placement helpers into `placeToken`, `unplaceToken`,
  `setParticipantCharacter`, and `switchScene`.
- Restore a character's saved cell on selection and scene switch.
- Save the cell when a new character has no placement and the token is already
  placed.
- Update the character's placement on player move, GM move, and unplace.
- Resolve collisions with the existing nearest-free-cell search; never
  overwrite another token.
- Validate against the current grid; ignore or clear invalid placements.
- Skip persistence when the room scene has no `campaignSceneId`.
- Gate player placement/movement until a character is selected. The GM remains
  unrestricted.
- End Session finalizes the session, updates the campaign's `updated_at`, and
  ensures the campaign editor can reflect the latest character placements.
- If approved, add a read-only character-token layer to the campaign scene
  preview.
- Broadcast the existing `tokens:changed` / `scene:changed` events; no new
  socket event.

Exit criteria:

- A character's cell survives session end, a new launch, and re-selection.
- Placement restores on scene switch.
- GM moves persist to the assigned character.
- Unplacing clears the saved cell.
- Switching characters applies the new character's cell or saves the current
  one. A different character assumes its own saved position.
- A collision or invalid cell resolves safely without overwriting another
  token.
- Shape/color remain player-driven throughout.
- Old rooms without a campaign scene mapping still work.
- End Session updates the campaign timestamp, and the campaign editor shows the
  latest character placements (read-only preview if approved).

### Phase 10 — Documentation, polish, and verification

Deliverables:

- README: setup, character flow, placement behavior, test steps, attribution.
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
- Save Campaign keeps the GM on the editor and shows a small check and "Saved."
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
- Character avatars in the selector, sheet, and GM list are circles.
- The board token keeps the player's login shape and color.
- The token face becomes the character's initials or uploaded image.
- The token label becomes the character name.
- The player name remains in the session Table bar.
- The character image is optional; initials are the fallback.
- Players do not have portraits.
- A player can upload a character image; the GM can upload for any character.
- The GM can view a player's character sheet from the token Stats button.
- A player can edit the character assigned to them.
- Players cannot edit another player's character or set hidden/source fields.
  Derived-stat submission follows blocking question 1.
- Deleting an assigned character clears the assignment and shows a
  choose-another state.
- A player cannot place or move their token until they select a character. The
  GM remains unrestricted.
- A character's grid position persists across session end and the next launch.
- Placement restores on selection and scene switch.
- A different character uses its own saved position; the old character keeps its
  cell.
- GM moves of player tokens persist to the assigned character.
- Unplacing clears the saved cell.
- A collision or invalid cell resolves without overwriting another token.
- End Session updates the campaign timestamp and the campaign editor reflects
  the latest character placements (read-only preview if approved).
- Copying a campaign copies its characters and placement map.
- A room without a campaign rejects player character creation with a clear
  error.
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
| 4 | GM uploads a character image | Circular avatar shows the image |
| 5 | GM removes a character image | Avatar returns to initials |
| 6 | GM edits a character | Name, class, heritage, and cards update |
| 7 | GM deletes a character | It disappears; confirmation was required |
| 8 | GM hides a character | Player selector does not show it; GM list does |
| 9 | GM saves a campaign | Stays on the editor; check + "Saved" appears |
| 10 | GM saves a new campaign | URL becomes the edit route; Add character enables |
| 11 | Player opens the selector | Visible characters and statuses are correct |
| 12 | Player creates a Core character | Saved, returned to selector, highlighted |
| 13 | Player creates a Hope & Fear character | Saved with the correct ruleset |
| 14 | Player uploads a character image | Token and avatar show the image |
| 15 | Player selects a character | Token label/face update; shape/color unchanged |
| 16 | Second player tries the same character | Disabled card; direct request returns 409 |
| 17 | Player switches characters | Old character released; new sheet/face/placement |
| 18 | Player reloads the session | Selection survives |
| 19 | Player reconnects after a network drop | Selection survives |
| 20 | GM views a player's sheet | Read-only sheet matches the player's |
| 21 | GM edits an assigned character | Player sheet refreshes; token label/face update |
| 22 | GM deletes an assigned character | Choose-another state; token face resets |
| 23 | GM kicks a player | Character is freed and selectable again |
| 24 | Player edits their assigned character | Allowed; validation enforced |
| 25 | Player edits another player's character | Rejected |
| 26 | Player tries to set hidden/source/stats | Server ignores or rejects |
| 27 | Room without a campaign | Player creation is rejected with a clear message |
| 28 | Copy campaign | Characters copied; placements remapped |
| 29 | Delete campaign | Characters are deleted by cascade |
| 30 | Save campaign after adding characters | Characters remain |
| 31 | Old builder tab saves scenes | Characters remain |
| 32 | Scene switch | Token labels/faces are correct in the new scene |
| 33 | Placement across sessions | Place token, end session, relaunch, reselect: same cell |
| 34 | Placement per scene | Different saved cells per scene are restored |
| 35 | GM moves a player token | End and relaunch: GM's cell is restored |
| 36 | Unplace a token | End and relaunch: token is unplaced |
| 37 | Saved cell is occupied | Resolves to nearest free cell; no overwrite |
| 38 | Grid removed or resized | Invalid placement is ignored safely |
| 39 | Selection before movement | Player cannot place/move until selected; GM can |
| 40 | Spotlight on/off | Character movement lock still works |
| 41 | Ping and pointer | Still use the player's shape/color |
| 42 | Table bar | Player name shows; character name optional secondary |
| 43 | Player leaves character | Face reverts to player initials; cell stays |
| 44 | Character image shapes | Image clips correctly to heart, teardrop, star, diamond |
| 45 | Narrow width (390 px) | Selector, creator, and sheet are usable |
| 46 | Keyboard-only creator | All steps and cards are reachable |
| 47 | Server restart | Characters, assignments, and placements survive |
| 48 | Different character selected | Uses that character's saved cell; old character keeps its cell |
| 49 | End Session | Campaign timestamp updates; editor sees latest character placements |
| 50 | Campaign editor preview (if approved) | Read-only avatars at saved cells; no drag/drop |
| 51 | Hidden character already assigned | Assigned player keeps the sheet; selector hides it |
| 52 | Player stat management | Matches blocking question 1 decision |
| 53 | End Session with GM/NPC moves | Matches blocking question 2 decision |
| 54 | Campaign save after placement | Placement map unchanged |
| 55 | Deleted scene placement key | Ignored safely on load/save |
| 56 | Orphan placement pruning (if implemented) | Removed without touching other scenes |

### Database checks

- `campaign_characters` rows match the UI.
- `image_url` stores the uploaded path; removing the image clears it.
- `placements` updates on move/unplace and restores correctly.
- `room_participants.character_id` is set and cleared correctly.
- The unique index rejects a duplicate assignment.
- Deleting a character sets `character_id` to null and removes its placements.
- Deleting a campaign cascades to its characters.
- `room_scenes.campaign_scene_id` is populated for new launches and null for old
  rooms.
- Copying a campaign remaps placements to the copy's scene ids.
- End Session updates `campaigns.updated_at`.
- Orphan placement keys from deleted scenes are ignored; pruning (if present)
  does not touch other scenes.
- Existing scene and token rows are unchanged by the migration.

## 16. Risks and rollback

| Risk | Mitigation |
|---|---|
| Stale builder tab deletes characters | Characters use independent CRUD; campaign save ignores them |
| Two players share a sheet | Unique partial index + 409 handling |
| Player edits another sheet | Server checks assignment; GM-only campaign routes |
| Player edits a GM pregen | Accepted for now; add a `gmLocked` flag if needed |
| Player uploads malicious files | Reuse multer MIME/extension/size checks; validate URL |
| SRD licensing mistake | Use SRD 2.0 only; add attribution; no official art/logos |
| Catalog typo breaks creation | Startup catalog validator + `check:catalog` |
| Migration breaks existing data | Additive migration; test on the Docker DB; no destructive SQL |
| Orphan character image files | Accept for alpha; add cleanup/resizing later |
| Placement restore overwrites a token | Validate and use nearest-free; never overwrite |
| Placement lost on campaign save | Key by campaign scene id; no FK; remap on copy |
| Placement invalid after grid change | Validate on restore; leave unplaced or use nearest free |
| Image clipping looks wrong on a shape | Use the existing SVG geometry as a clip path; test complex shapes |
| Player moves before selecting | Selection is required; the control stays disabled until chosen |
| End Session scope is ambiguous | Character placements only in phase 1; GM/NPC copy-back needs a token mapping |
| Player stat management expands scope | Keep derived stats server-side; add tracking as a later pass |
| Campaign editor preview adds UI work | Read-only preview first; full drag-and-drop later |
| Scope creep into combat automation | Phase-one non-goals are explicit |
| Header crowding | Keep identity in the drawer and participant strip |

Rollback:

- Revert the feature commits.
- Keep the additive migration; or run the rollback SQL in section 7.6 if a clean
  removal is required.
- Existing campaigns, scenes, and tokens are unaffected either way.

## 17. PR breakdown

Keep each branch focused, per `AGENTS.md`.

1. **PR 1 — Starter catalog and backend**
   - Shared types and starter catalog.
   - Schema and migration, including `image_url`, `placements`, and
     `campaign_scene_id`.
   - Character service, placement helpers, GM API, player API, assignment,
     image upload, broadcasts.
   - Catalog validator and server-side checks.
   - No user-facing UI yet.
2. **PR 2 — GM campaign editor**
   - Characters section, modal form, image upload, delete, hidden toggle, layout
     change, Save Campaign stay-and-check.
3. **PR 3 — Player selector and creator**
   - Selector page, creator wizard, character image upload, assignment UI,
     validation, assigned-player editing.
4. **PR 4 — Session sheet and token face**
   - Character sheet, domain cards, GM Stats drawer, circular avatars, token
     label/face, participant strip, README/implementation notes.
5. **PR 5 — Persistent placement, End Session, and final polish**
   - Character-owned placement restore/update, collision handling, scene-switch
     reconciliation, End Session finalization, placement tests.
   - Read-only campaign character preview if approved.
   - Final docs/attribution.

If PR 3 becomes too large, split the selector from the creator wizard. If the
read-only campaign preview grows, split it into its own PR after placement. Each
PR should merge before the next branch is created, unless a deliberate stack is
approved.

## 18. Future passes

- Full SRD catalog and domain-card text.
- Live HP, Stress, Hope, and Armor tracking with server events.
- Conditions, rests, and Hope/Stress spending.
- Leveling and level-gated cards.
- Vault/loadout management.
- Persistent player accounts and cross-session character ownership.
- Character import/export and printable sheets.
- Homebrew classes, ancestries, communities, and cards.
- Full drag-and-drop character-token placement in the campaign editor.
- End Session copy-back of GM/NPC token positions and hidden state.
- A **Clear placements for this scene** GM action.
- A GM lock for pregenerated characters.
- Image resizing, cleanup, and a character image gallery.
- NPC and adversary stat blocks.
- GM assignment override and a character roster in the session drawer.
- Automated tests for catalog, derivation, placement, and assignment.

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
  characterPlacements.ts   // optional split; otherwise keep helpers here
  db/schema.ts             // includes campaign_characters and room_scenes.campaign_scene_id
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

## Appendix D — Open review checklist

Confirmed:

- [x] Ancestry + Community; no separate race field.
- [x] Starter catalog size and the 4-class list.
- [x] Character-owned placement model.
- [x] Character required before token placement.
- [x] Assigned player can edit the character.
- [x] Save Campaign stays on the editor with a success check.
- [x] Character placement persists across sessions.
- [x] Player token shape/color stays with the login; character supplies the face.

Blocking:

- [ ] Player stat management: field editing, manual overrides, or live tracking.
- [ ] End Session scope: character placements only, or GM/NPC tokens too.
- [ ] Campaign-editor reflection: read-only character preview or list only.

Non-blocking:

- [ ] Hidden-character toggle.
- [ ] Table bar secondary character line.
- [ ] Player-color token outline when an image is present.
- [ ] 5 MB character-image limit.
- [ ] Clear-selection action.
- [ ] GM assignment override.
- [ ] Four-step wizard.
- [ ] Last-played character hint.
- [ ] Clear-placements action.
- [ ] Full builder placement later.
- [ ] GM/NPC copy-back future.
- [ ] Phase order and PR breakdown.

This is a plan review checklist, not implementation.
