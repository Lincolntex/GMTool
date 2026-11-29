# Follow-ups

Status: Deferred work outside the character creator core. The core plan is
`CHARACTER_CREATOR_PLAN.md`.

This file is the single home for character, session-token, campaign, and rules
work that is intentionally not part of the character creator implementation.
Keeping it separate lets the creator ship in small, testable PRs without
carrying placement, token copy-back, builder drag-and-drop, rules expansion, or
player image uploads.

## Scope boundary

The creator core is complete when a character can be:

- created by the GM in the campaign editor or by a player in the creator wizard;
- edited by the GM or its assigned player;
- selected by exactly one player per live room;
- displayed in the Character and Domain cards tabs;
- shown on the player's token as a name and face, using the player's shape and
  color rules;
- given a GM-uploaded image;
- deleted with assignments and token faces cleaned up.

The creator core does **not** persist token positions, reset scene placements,
sync session GM/NPC tokens back to the campaign, expand the starter catalog, or
let players upload character images. Those are follow-ups.

## Follow-up order

| Order | Item | Depends on | Priority | Test gate |
|---|---|---|---|---|
| F1 | Persistent character placement | Creator core | Next after core | Positions survive session end, relaunch, scene switch, and character switch |
| F2 | GM/NPC token copy-back | F1 | Required before live token creation is complete | Updates, creations, and deletions round-trip to the campaign |
| F3 | Expanded catalog | Creator core | Next content pass | Full catalog validator and all options usable in the creator |
| F4 | Stats adjustments and live tracking | F3 | After F3 | Base + sourced adjustments; then live HP/Stress/Hope/Armor |
| F5 | Scene preview and drag-and-drop builder placement | F1 | Optional | Read-only preview first; then full builder placement |
| F6 | Per-scene clear placements | F1 | Optional | Reset one scene without deleting characters, tokens, or assignments |
| F7 | Between-session player editing and level-up | Creator core | Deferred | Requires an identity decision |
| F8 | Polish and long-term | Ongoing | Later | Image cleanup, GM lock, import/export, NPC stats, roster, tests |
| F9 | Player character-image upload | Creator core | Small follow-up | 5 MB participant route; player can upload/remove their character image |

**Important:** F2 is required before live token creation is considered a complete
feature. A token created during a session is otherwise lost on relaunch.

## F1 — Persistent character placement

**Status:** Deferred from the creator core. The creator can ship with
room-scoped tokens and no saved character cells.

### Goal

Make a player token's position survive session end and the next launch without
moving shape or color ownership away from the player login.

### Ownership model

- The **player login** owns the room token, shape, and color.
- The **character** owns its name, face, stats, and last valid cell per
  campaign scene.
- Placement is stored on the character:

  ```ts
  placements: Record<string /* campaignSceneId */, TokenCell | null>
  ```

- Room scenes are copies of campaign scenes with new ids. Add
  `room_scenes.campaign_scene_id` (nullable, no foreign key) at launch so the
  server can resolve a room scene to its campaign scene.

### Behavior

- **At launch:** player tokens start unplaced, as they do today.
- **On character selection:**
  - if the player's token is already placed, keep that cell and save it as the
    character's placement;
  - otherwise, if the character has a valid, free saved cell for the scene, place
    the token there;
  - if the saved cell is out of bounds or occupied, use the existing
    nearest-free-cell search; if none exists, leave the token unplaced;
  - if the character has no saved placement and the token is unplaced, leave it
    unplaced.
- **On scene switch:** for each unplaced player token in the new scene, restore
  the assigned character's saved placement for that scene using the same
  collision rules.
- **On player move:** update the room token and the character's placement for
  that scene in the same transaction.
- **On player unplace:** clear the character's placement for that scene.
- **On GM move of a player token:** update the assigned character's placement
  too. The GM remains unrestricted.
- **On character switch:** the old character keeps its last saved cell. The new
  character's saved cell is applied to the same room token; if the new character
  has no saved cell, keep the token's current cell and save it to the new
  character.
- **On character deletion:** remove its placements. The player's token keeps its
  current cell and returns to the player's initials/name until they choose
  another character.
- **Grid changes:** validate the saved cell against the current grid. If the grid
  was removed, resized, or shifted, ignore the invalid placement and leave the
  token unplaced or resolve to the nearest free cell.
- **Rooms without a campaign scene mapping:** skip persistence. This covers old
  rooms and rooms whose campaign was deleted.
- **Collisions:** never overwrite another visible token. Hidden GM tokens do not
  count until revealed; the existing reveal push behavior still applies.
- **No character selected:** there is nothing to persist. A player cannot place
  or move until they select. The GM remains unrestricted.
- **End Session:** character placements are saved on every move. End Session
  finalizes the session, allows in-flight placement writes to settle, and updates
  the campaign's `updated_at`. Saving the campaign does not clear character
  placements because they are independent of the scene save.

### Schema and migration

Add in a new additive migration after the creator migration:

- `campaign_characters.placements` jsonb, not null, default `{}`.
- `room_scenes.campaign_scene_id` uuid, nullable, no foreign key.

The room scene keeps its own id. The campaign scene id is the stable key for the
placement map.

No foreign key is used: `updateCampaign` deletes and reinserts campaign scenes,
and an FK would either block that save or null the mapping. Old rooms have null.

The internal `RoomScene` type and `loadRoomAggregate` gain
`campaignSceneId: string | null`. It is not exposed in `PublicRoom` because the
client never needs it.

The placement map is bounded by the campaign scene count (50 max), not by moves.
A move overwrites the cell for that scene; there is no history row.

### Server

- Add `getCharacterPlacement`, `setCharacterPlacement`, and
  `clearCharacterPlacement`.
- Wire the helpers into `placeToken`, `unplaceToken`,
  `setParticipantCharacter`, and `switchScene`.
- Restore a character's saved cell on selection and scene switch.
- Save the cell when a new character has no placement and the token is already
  placed.
- Resolve collisions with the existing nearest-free-cell search; never overwrite
  another token.
- Skip persistence when the room scene has no `campaignSceneId`.
- Gate player placement and movement until a character is selected. The GM
  remains unrestricted.
- Use the same transaction for the token and placement writes where practical so
  a failed character update rolls the token change back.

### Client

- Disable the player's place/move control until a character is selected.
- Restore the saved cell after selection and scene switch; the existing
  `tokens:changed` and `scene:changed` events are enough.
- Do not add a scene character selector or preview to the campaign editor. The
  Characters section remains the only editor reflection.

### Copy and delete

- Copying a campaign duplicates characters and remaps their placement maps from
  the source scene ids to the copy's new scene ids.
- Deleting a character removes its placements through the character row.
- Deleting a campaign cascades to its characters and placements.
- Deleting a scene leaves an ignored orphan placement key; optional pruning is
  safe but not required.

### Acceptance criteria

- A character's cell survives session end, a new launch, and re-selection.
- Placement restores on scene switch.
- GM moves persist to the assigned character.
- Unplacing clears the saved cell.
- Switching characters applies the new character's cell or saves the current one.
- A different character uses its own saved position; the old character keeps its
  cell.
- A collision or invalid cell resolves safely without overwriting another token.
- Shape and color remain player-driven throughout.
- Old rooms without a campaign scene mapping still work.
- End Session updates the campaign timestamp, and the campaign editor's
  Characters section reflects the latest character data.

### Test scenarios

| # | Scenario | Expected |
|---|---|---|
| 1 | Placement across sessions | Place token, end session, relaunch, reselect: same cell |
| 2 | Placement per scene | Different saved cells per scene are restored |
| 3 | GM moves a player token | End and relaunch: GM's cell is restored |
| 4 | Unplace a token | End and relaunch: token is unplaced |
| 5 | Saved cell is occupied | Resolves to nearest free cell; no overwrite |
| 6 | Grid removed or resized | Invalid placement is ignored safely |
| 7 | Selection before movement | Player cannot place/move until selected; GM can |
| 8 | Different character selected | Uses that character's saved cell; old character keeps its cell |
| 9 | Player leaves character | Face reverts to player initials; cell stays |
| 10 | End Session | Campaign timestamp updates; Characters section sees latest data |
| 11 | Campaign save after placement | Placement map unchanged |
| 12 | Deleted scene placement key | Ignored safely on load/save |
| 13 | Spotlight on/off | Character movement lock still works |
| 14 | Server restart | Placements survive |

### Risks

- A placement restore could overwrite a token; always validate and use
  nearest-free.
- A campaign save could wipe mappings; key by campaign scene id and use no FK.
- A grid change could invalidate a cell; validate on restore.
- A player could move before selecting; keep the control disabled until chosen.

## F2 — GM/NPC token copy-back

**Status:** Required before live token creation is considered complete. Deferred
from the creator core. The creator can ship without it, but new session tokens
will not survive a relaunch until it lands.

### Behavior

On End Session, synchronize every GM/NPC session token change back to
`campaign_tokens`:

- copy the cell, hidden state, and label/rename for existing campaign-linked
  tokens;
- add new tokens created during play to the campaign with the next scene
  position;
- remove campaign tokens whose campaign-linked room token was deleted during the
  session.

### Schema and migration

Add in a new additive migration:

- `room_tokens.campaign_token_id` uuid, nullable.
- `room_token_deletions`:
  - `id` uuid primary key;
  - `room_id` uuid, not null, FK to `rooms`, cascade delete;
  - `campaign_token_id` uuid, not null, no FK because campaign saves recreate
    tokens;
  - `created_at` timestamptz, not null;
  - unique index on `(room_id, campaign_token_id)`.

Set `campaign_token_id` at launch for tokens copied from `campaign_tokens`.

### Deletion lifecycle

When the GM deletes a campaign-linked room token during a session, insert a
`room_token_deletions` row **before** hard-deleting the room token. This preserves
the mapping after the delete. Copy-back removes the campaign token and clears the
deletion records after applying them.

### End Session sync

- Map room scenes to campaign scenes through `campaign_scene_id`.
- Skip old rooms, rooms without a campaign, and scenes whose campaign scene no
  longer exists.
- Keep the sync transactional and idempotent where practical:
  - new inserts set `campaign_token_id`;
  - deletion records are unique per room and token.
- Do not run this copy-back in the placement phase.

### Acceptance criteria

- Existing campaign-linked GM/NPC token updates in a session are reflected in the
  campaign editor after End Session: cell, hidden state, and label/rename.
- New GM/NPC tokens created during a session are added to the campaign.
- Campaign-linked GM/NPC tokens deleted during a session are removed from the
  campaign.
- Tokens created during play can be used in the live session and survive the next
  launch via the campaign.
- The campaign editor reflects the session's GM/NPC token state.
- Live token creation is considered complete only after this acceptance passes.

### Test scenarios

| # | Scenario | Expected |
|---|---|---|
| 1 | Existing GM/NPC update | Cell, hidden, label/rename reflected after End Session |
| 2 | New GM/NPC token | Added to the campaign; survives relaunch |
| 3 | Deleted campaign-linked token | Removed from the campaign |
| 4 | Copy-back round-trip | Reposition/re-hide/rename/create/delete, then relaunch: campaign matches |
| 5 | Old room without campaign mapping | Copy-back is skipped safely |
| 6 | Re-run End Session | No duplicate campaign tokens or deletion records |

### Why it was deferred

- Keeps the creator and placement phases smaller and easier to test.
- Avoids mutating the campaign template during early creator testing.
- Gives a separate rollback path.
- Live token creation is not considered complete until it lands.

## F3 — Expanded Class, Ancestry, and Community catalog

Expand from the 4-class starter to the full SRD 2.0 catalog: 13 classes, 26
subclasses, 24 ancestries, 15 communities, 10 domains, and 30 level-1 cards.

`PHASE_ONE_CATALOG` makes this a data change rather than a form redesign. The
expanded options will dynamically affect the default/base stats and are the first
dependency for the stats-adjustment model.

**Gate:** the full catalog validator passes, every option is usable in the
creator, and existing characters still render.

## F4 — Sourced stat adjustments and live tracking

Approved model: base stats from the expanded class/ancestry/community options,
traits, and cards, plus **sourced adjustments** for domain cards, leveling, items,
or manual changes. Show the base, the adjustments, and the final value; include a
reset-to-base action.

**Dependency:** F3, because the expanded catalog affects the base/default values.

**Then:** live HP, Stress, Hope, and Armor tracking. Conditions, rests, and
Hope/Stress spending follow.

**Gate:** a character can show base + adjustment breakdown, reset to base, and
track vitals live without free-form stat drift.

## F5 — Campaign scene preview and drag-and-drop builder placement

Not needed now. The Characters section is the only campaign-editor reflection of
characters.

If requested later:

1. Add a read-only character-token preview in the scene editor first.
2. Then add full drag-and-drop builder placement as a larger follow-up.

**Dependency:** F1, so a preview can read the same placement model.

**Gate:** preview is read-only and accurate; builder placement does not overwrite
tokens or break campaign saves.

## F6 — Per-scene clear placements

Deferred; not necessary now.

If the table later wants a reset, add a per-scene GM action that removes the saved
character cells for one campaign scene (`placements[campaignSceneId]` for every
character). The next time the scene opens, those character tokens start unplaced.

It must **not** delete characters, tokens, assignments, or other scenes.
Players can still clear their own scene cell by unplacing their token.

**Dependency:** F1.

**Gate:** reset affects exactly one scene and leaves characters, assignments, and
other scenes intact.

## F7 — Between-session player editing and level-up

Deferred. The GM prefers to be present for player edits, and level-up changes
will be made in-session with GM guidance.

If independent between-session editing is ever needed, the options are:

- keep GM-only editing between sessions (simplest);
- add a lightweight browser claim token (device-bound, breakable);
- add real player accounts (largest, most robust).

Do not add a browser-local identity in the creator core.

## F8 — Polish and long-term

- Image downscaling/thumbnails and orphan-file cleanup.
- GM lock for pregenerated characters.
- Character import/export and printable sheets.
- NPC/adversary stat blocks.
- Character roster in the session drawer.
- Expanded domain-card text.
- Homebrew classes, ancestries, communities, and cards.
- Automated tests for catalog, derivation, placement, assignment, and copy-back.

## F9 — Player character-image upload

**Status:** Deferred from the creator core. The GM can upload images in the core;
players can view them. This follow-up adds the participant upload path.

### Behavior

- Add `POST /api/rooms/:id/character-images` with participant-token auth and a
  5 MB limit.
- The route returns `{ url }`; the client sends that URL in the character
  create/update payload. The upload is not attached to a character.
- The player creator and edit form gain an optional image field and a **Remove
  image** action.
- A player may include a returned upload URL when creating a character. When
  updating, the player may set `imageUrl` only for the character assigned to
  them. The server validates the upload path pattern and rejects arbitrary
  remote URLs.
- The GM route and GM image field remain unchanged.
- Existing images display exactly as they do in the core: circular avatars in the
  selector/sheet/GM list and the image clipped to the player's token shape.

### Security

- Require a valid participant token and an active room.
- Creating with an image requires the room to have a campaign.
- Updating an image requires the character to belong to the room's campaign and
  be assigned to the caller.
- Reuse the existing multer MIME/extension checks with the 5 MB character-image
  limit. Backgrounds stay at 10 MB.
- Never accept an arbitrary image URL.
- Orphan-file cleanup remains F8.

### Acceptance

- A player can upload and remove an image for their created or assigned character.
- Over 5 MB is rejected with a clear message.
- A player cannot set an arbitrary remote URL or attach an upload to another
  player's character.
- The token, selector avatar, sheet avatar, and GM list show the image.
- Initials remain the fallback when no image exists.
- The GM image path still works.

**Dependency:** creator core.

**Gate:** participant upload route, assignment check, 5 MB enforcement, and image
display all pass.

## What remains in the creator core

The creator plan keeps only:

- shared types, starter catalog, derivation, validation, and attribution;
- the campaign character table and participant assignment;
- GM character CRUD and GM image upload;
- player character create/update and assignment, without player image upload;
- the campaign editor's Characters section, including **Selectable**;
- the player selector, **Select character**, clear selection, and last-played hint;
- the three-step Class → Heritage → Character details creator;
- the character sheet, domain cards, and token name/face;
- creator-focused docs, verification, and acceptance tests.

Everything about where a token sits, resetting a scene, syncing session tokens
back to the campaign, expanding the rules content, or letting players upload
character images lives here.
