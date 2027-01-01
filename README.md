# GMTool Alpha

A local-only alpha for campaign prep and a shared Daggerheart session table.

The current shell includes:

- A GM dashboard with a PostgreSQL-backed campaign list.
- A campaign builder with multiple scenes, a scene stepper, a preview window, an optional
  square token grid, and pre-launch GM token placement.
- Copy, Edit, Delete, and Launch actions for each campaign.
- A live session with a scene grid, tokens, hidden-token controls, pointers, presence, and a
  join link/PIN.
- Icon side rails beneath the top bar with hover labels and drawers that open directly from the
  rails for scenes, tokens, characters, stats placeholders, domain cards, and notes.

Campaigns, scenes, tokens, live rooms, and participants persist in PostgreSQL. Pointers, socket
connections, and presence remain ephemeral.

Movement is unrestricted except for the GM Spotlight. No movement allowance, movement approvals,
character sheets, or note storage yet.

---

## Requirements

- Node.js **20 or newer**
- npm
- PostgreSQL **16 or newer**, or Docker Desktop / OrbStack
- A modern desktop browser

The alpha was developed on Windows with Node 20.15, npm 10.7, and PostgreSQL 16.

---

## Setup

```powershell
npm install
Copy-Item .env.example .env
docker compose up -d
npm run db:migrate
```

Edit `.env` and set a GM passphrase:

```env
PORT=3001
GM_PASSPHRASE=your-local-passphrase
DATABASE_URL=postgres://gmtool:gmtool@localhost:5433/gmtool
GM_SECRET=replace-with-a-long-random-string
```

The included Compose stack exposes PostgreSQL on **5433** so it does not conflict with a
Postgres installation already using 5432. If you use your own database, change `DATABASE_URL`.

The Compose stack also runs **Silo** (S3-compatible object storage) and creates a default
`gmtool` bucket on startup:

- S3 API: `http://127.0.0.1:9000`
- Web console: `http://127.0.0.1:9001`
- Default credentials: `gmtool` / `gmtool-silo`
- Override with `SILO_ROOT_USER`, `SILO_ROOT_PASSWORD`, and `SILO_BUCKET`

Silo data is stored in the `gmtool_silo_data` volume. The default `.env.example` points the app
at this local S3 service with `IMAGE_STORAGE_DRIVER=s3`, the `gmtool` bucket, and the local Silo
credentials. For Cloudflare R2, set the bucket and R2 access keys, remove `R2_ENDPOINT` so the
endpoint is derived from `R2_ACCOUNT_ID`, and set `R2_REGION=auto`. Set
`IMAGE_STORAGE_DRIVER=local` to keep using the local `uploads/` directory.

Migrate existing local images to the configured S3 bucket and clean up unreferenced objects with:

```powershell
npm run images:migrate -- --dry-run
npm run images:migrate
npm run check:image-storage
npm run images:cleanup             # dry run
npm run images:cleanup -- --delete # remove unreferenced S3 objects
```

The migration script preserves the `/uploads/<uuid>.<ext>` URL contract; new and existing
images are served through the app from S3. Local files are left in place as a fallback until
you choose to remove them.

`GM_SECRET` is optional. If it is omitted, a random secret is generated each time the server
starts, which means the GM has to log in again after a restart. Set it to keep the login cookie
valid across restarts.

For local development, the server applies pending Drizzle migrations before it starts. You can
also run them explicitly with `npm run db:migrate`.

### Database commands

```powershell
npm run db:generate   # generate a migration after changing server/db/schema.ts
npm run db:migrate    # apply pending migrations
npm run db:check      # check migration files
npm run db:studio     # inspect the database
```

Stop the local stack with `docker compose down`. The named `gmtool_pgdata` and
`gmtool_silo_data` volumes keep the data. Use `docker compose down -v` only when you intentionally
want to delete all persisted data.

If migrating from an existing Homebrew PostgreSQL database, stop the Homebrew service first
(`brew services stop postgresql@16`), then dump and restore the `gmtool` database into the Compose
`db` service before starting the app.

---

## Run in development

```powershell
npm run dev
```

This starts:

- The app server on `http://localhost:3001`
- The Vite client on `http://localhost:5173`

Open the GM console:

```text
http://localhost:5173/gm
```

The Vite dev server proxies `/api`, `/uploads`, and `/socket.io` to the app server.

---

## Run a local production build

```powershell
npm run build
npm start
```

Open:

```text
http://localhost:3001/gm
```

The Express server serves the built client and the API from one process.

---

## Run with Docker

The `Dockerfile` builds a single deployment image containing the app server and the built
client. PostgreSQL is **not** part of the image; point `DATABASE_URL` at a separate database.

Build the image:

```powershell
docker build -t gmtool .
```

Publish a tagged build to the registry (requires `docker login registry.ldlabs.diy`):

```powershell
bun run publish --tag 0.0.3
```

This uses Docker buildx to build and push the Linux server image (`linux/amd64` by default) as
`registry.ldlabs.diy/gmtool:0.0.3`. Set `REGISTRY`, `IMAGE`, or `PLATFORM` to override the
target, and add `--dry-run` to print the buildx command without running it.

Run it:

```powershell
docker run -d --name gmtool `
  -p 3001:3001 `
  -e DATABASE_URL="postgres://user:password@db-host:5432/gmtool" `
  -e GM_PASSPHRASE="your-passphrase" `
  -e GM_SECRET="a-long-random-string" `
  -v gmtool_uploads:/app/uploads `
  gmtool
```

Open `http://localhost:3001/gm`.

Environment variables:

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL 16+ connection string. |
| `GM_PASSPHRASE` | Yes | Passphrase for the GM console. The default `gm-alpha` only suits local testing. |
| `GM_SECRET` | Recommended | Keeps GM login cookies valid across restarts. |
| `PORT` | No | Server port inside the container. Defaults to `3001`. |
| `IMAGE_STORAGE_DRIVER` | No | `local` (default when S3 is unconfigured) or `s3`. |
| `R2_BUCKET` | For S3 | S3/R2 bucket name for uploaded images. |
| `R2_ACCESS_KEY_ID` | For S3 | S3/R2 access key ID. |
| `R2_ACCESS_SECRET_KEY` | For S3 | S3/R2 secret access key. |
| `R2_ENDPOINT` | No | S3-compatible endpoint (for example local Silo). Omit for Cloudflare R2. |
| `R2_ACCOUNT_ID` | For Cloudflare R2 | R2 account ID used to derive the R2 endpoint. |
| `R2_REGION` | No | S3 region; defaults to `us-east-1` for a custom endpoint and `auto` for R2. |

Notes:

- The container applies pending Drizzle migrations on startup, so the database role in
  `DATABASE_URL` needs permission to create and alter tables.
- `/api/health` reports the database status; the image health check turns healthy once the
  server can reach PostgreSQL.
- With `IMAGE_STORAGE_DRIVER=s3`, background and character images are written to the configured
  S3-compatible bucket. With the `local` driver they are written to `/app/uploads`; mount a
  volume there so uploads survive container replacement, and make sure a bind-mounted directory
  is writable by the image's `node` user (UID 1000).
- If the database runs on the Docker host, use an address the container can reach, such as
  `host.docker.internal` on Docker Desktop.

---

## First test

1. Open the GM console and enter the passphrase.
2. Click **New Campaign**.
3. Enter a campaign name, then set up Scene 1.
4. Use **Add Scene** to create more scenes and the stepper to move between them. Use the
   **Order** ← / → buttons to move the current scene earlier or later.
5. Upload a background image or choose a built-in background. The preview updates.
6. Click **Add grid** under **Token grid** if this scene should hold tokens.
7. Drag the **Squares across** slider, or use the **← / →** arrows beside the count for
   single-step changes. Use the **Nudge** arrows until the grid lines align with the map.
8. In **Scene tokens**, optionally enter a name and click **Add** for each enemy or NPC.
9. Click a token marker, then click a square in the preview. Only the marker starts placement.
   Placed markers are shaded and gain **Hide / Show** and **Stats** actions. Names can be edited
   inline, and tokens can be deleted.
10. Click **Save Campaign** to persist the whole campaign, including every scene and its tokens. The
    campaign appears on the dashboard. The builder groups **Scene** actions (Add Scene, Delete Scene)
    above **Campaign** actions (Exit, Save Campaign). **Exit** and the top-bar **Dashboard** link
    return to the dashboard without saving; if there are unsaved changes, both ask for confirmation
    before discarding them.
11. Open the vertical ellipsis menu and choose **Launch**. Pre-placed GM tokens appear in the
    live scene.
12. In the live session, use the forward/back arrows under **Scenes** or the **Scenes** icon
    drawer to move through the campaign.
13. Toggle **Grid** in the GM header. The setting is shared with every player.
14. Open the **Token** drawer. **Active Tokens** shows placed and unplaced GM tokens. Only the
    marker starts placement. Click the name to rename, use **Hide / Show**, **Stats**, or
    **Delete**. Placed markers are shaded.
15. **Stats** opens a smaller panel to the right of the token drawer. The **Players** section
    lets the GM view every player token's stats.
16. Click a placed token on the map to enter movement mode. Move over a square and click to
    move. Press **Backspace** or **Delete**, or click the **×**, to return it to the drawer.
17. Click **Join session**, then **Copy link + PIN**.
18. Open the join link in another browser window, incognito window, or a second browser.
19. Enter the PIN, a display name, a pointer color, and a token shape. Colors and shapes already
    claimed by another player are disabled.
20. Open the **Character** drawer and click the token marker to place your token. Character stats
    are shown inside the Character drawer. **Notes** remains available on the right.
21. Open the player **Scene** drawer to see placed visible tokens. Click a token row to ping it
    locally; other clients do not receive that ping.
22. Confirm both windows show the same scene, grid, and visible tokens. The GM marker is gold in
    the GM view, and each player sees their own marker gold in the Table strip.
23. Hide a GM token. The player view no longer shows it. Move the player token onto its square,
    then show the token again. The player token is pushed to a nearby free square.
24. Hold **Shift** and click the scene in one window. The other window should show your ping in
    your chosen shape.
25. Hold **Shift** and drag to point continuously. A normal click on empty scene space does
    nothing. This is intentional.
26. Click inside the scene to focus it, then scroll to zoom around the cursor or use **+** / **-**
    and **0** to fit. Drag, middle-mouse drag, Space+drag, or the arrow keys pan while zoomed. The
    percentage / **Fit** control resets zoom, **M** toggles the minimap, and **H** centers/follows
    your token (players). Clicking outside the scene returns the mouse wheel to the page. Below
    ~24 CSS px per grid cell the scene enters read-only overview; zoom in or click a token to
    focus it before moving tokens.
27. Zoom the GM view and the player view separately. Each client keeps its own zoom and pan, and
    both reset to 100% when the scene changes.
28. In the GM header, switch **Spotlight** to **GM**. Players should see the GM spotlight badge, a
    subtle map tint, and disabled token movement. Click a player token in the GM view and move it;
    the GM can still control any token. Switch back to **Players** and confirm player movement
    works again. Pings, drawers, and stats should remain usable throughout.

To test more players, repeat the join flow in more browser windows. Each participant needs a
display name plus a color and shape that are not already claimed; the join screen disables used
markers. Players can only place, move, and remove their own token, and only while the spotlight is
on **Players**; the GM can control every token in either mode. While a session is live, the GM can
click a player's marker in the session bar to remove that player after a confirmation prompt.

---

## Campaign dashboard

Each campaign row shows:

- Campaign name
- Number of scenes
- Last updated date
- A vertical ellipsis menu with:
  - **Copy** — duplicates the campaign and its scenes.
  - **Edit** — reopens the campaign builder.
  - **Delete** — permanently removes the campaign and its scenes from PostgreSQL.
  - **Launch** — starts a live session at the campaign's first scene.

If a session is already live, the dashboard shows a **Live session** banner with Resume and End
actions.

---

## What works

- Local GM passphrase.
- PostgreSQL-backed campaign list with Drizzle migrations.
- Multi-scene campaign builder with scene stepper and preview.
- The builder preview uses the same local camera and navigation controls as the live scene:
  focused wheel zoom, drag/Space/middle-mouse/arrow panning, Fit/zoom controls, minimap, and
  read-only overview below the interactive cell-size threshold. Zoom stays local to the builder
  and resets on scene or background changes.
  A **Maximize** button opens a near-fullscreen preview, and grid previews default to up to 800px
  tall.
- Scene background upload or snow/grass/dungeon presets.
- Optional per-scene square grid with a size slider, single-step arrows, offset nudges, and
  alignment reset.
- Pre-launch GM token placement in the campaign builder, including names and placement in the
  preview. Pre-placed tokens appear when the campaign launches.
- Campaign scenes can be reordered with the builder's **Order** arrows; the new order is saved
  and used when the campaign launches.
- Placed campaign tokens have **Hide / Show** and **Stats** actions. Hidden tokens stay visible
  to the GM with a muted marker and launch in the hidden state.
- Campaign copy, edit, delete, and launch.
- One active live session at a time.
- Live session uses the campaign's scenes with forward/back scene arrows in the GM header.
- Scene picker in the GM **Scenes** drawer.
- Shared grid visibility toggle in the GM header, off by default.
- GM-controlled **Spotlight** in the session header. On **Players**, players can place, move, and
  remove their own token. On **GM**, those player actions are locked, the player map gets a subtle
  tint, and the GM can still move any token. Drawers, stats, and pings remain usable for players.
- A faint local-only grid appears while a player or GM is placing a token with the shared grid
  hidden.
- Red enemy tokens are upward triangles; green NPC tokens are downward triangles. Both are
  created from the GM **Token** drawer. Multiple copies are allowed.
- GM tokens can be named and renamed inline. **Active Tokens** keeps placed and unplaced tokens
  in one list. Only the marker starts placement; placed markers are shaded.
- Each GM token row has **Hide / Show**, **Stats**, and **Delete**. Hidden tokens are removed
  from the player view. Delete removes the token from both the tray and the scene.
- Players can move onto a hidden token's square. Revealing the token pushes the player token to
  a nearby free square.
- GM **Stats** opens a smaller drawer to the right of the token drawer. The **Players** section
  lets the GM view every player token's stats.
- One player token per player, using the color and shape chosen at join.
- Seven token shapes: circle, square, diamond, hexagon, 8-point star, heart, and teardrop.
- The selected color and shape appear in the session table strip and on the player token.
- Player pings use the player's selected shape and color.
- The GM pointer, GM ping, and GM table badge are silver downward triangles.
- The Character drawer shows the player name, token placement, and character stats placeholder.
  Only the token marker starts player placement.
- The player has a **Scene** drawer listing placed visible tokens. Clicking a token row pings it
  locally for that player only.
- The player left rail is Scene, Character, and Domain cards. Domain cards is a placeholder.
- Notes is the only player right-side drawer and uses the same icon as the GM Notes drawer.
- Click-to-place movement mode with a transparent ghost token and full-square snapping.
- Occupied squares are rejected by the client and the server, except a player token may share a
  square with an invisible hidden GM token.
- `Backspace`/`Delete` or the token **×** returns a token to its drawer.
- Players can control only their own token, and only while the Spotlight is on **Players**; the GM
  can control every token in either mode.
- Per-scene token placement. Returning to a scene restores its tokens.
- Session nav: GM Scenes/Token/Requests and Notes; player Scene/Character/Domain cards and Notes.
  The icon rails start below the top bar, and each drawer opens directly from its rail. Drawers
  overlay the header and scene map without resizing either.
- Join link plus 6-digit PIN.
- Player display name with a pointer color and token shape that are unique to that player. The
  join screen disables colors and shapes already claimed by another participant.
- Live participant strip with color-and-shape markers and online/offline state. The GM marker is
  gold in the GM view, and each player sees their own marker gold in their view. The GM can click
  a player's marker to remove that player. Their token is deleted on every scene, their color and
  shape are freed, and their client shows a removed-from-session screen.
- Shift+click ping and Shift+drag pointer, over the scene only.
- Independent GM/player scene zoom and pan from 100% to 800% using scale-aware canvas map rendering
  with viewport culling and crisp screen-space DOM/SVG tokens/overlays. Focused wheel/pinch zoom,
  drag pan, Fit/Play controls, minimap, follow-token, and touch/keyboard navigation are supported.
  The map, grid, tokens, pointers, and pings
  scale together. The bottom-right controls show the percentage and reset to 100%.
- Zoom and pan are local to each client, are never broadcast, and reset when the scene changes.
- Color-plus-shape identification that does not rely on red/green distinction.
- Browser refresh or server restart rejoin while the session remains active.
- GM can end the session, invalidating the link.

## What does not exist yet

- Movement allowance, movement approvals, or turn tracking beyond the Spotlight lock.
- Multi-square tokens, token images, or token stacking outside the hidden-token case.
- Daggerheart stats and abilities. The Stats drawers are placeholders.
- Scene rotation or perspective correction for grids.
- Character sheets, characters, or character selection.
- Frames, session history, or snapshots.
- Notes storage, party journal, Fear, countdowns, or dice. The Notes drawer is a placeholder.
- Remote deployment beyond the local Docker Postgres service.
- Voice, video, or text chat.
- Rate limiting or hardened public-internet security.

---

## Project structure

```text
compose.yaml          Local PostgreSQL service
drizzle.config.ts     Drizzle schema and migration configuration
server/
  auth.ts             GM passphrase cookie
  campaigns.ts        PostgreSQL campaign repository
  db/
    client.ts         Postgres pool and Drizzle client
    schema.ts         Tables, enums, constraints, and indexes
    migrate.ts        Migration runner
    migrations/       Generated Drizzle SQL migrations
  index.ts            Express API, migrations, startup, and static serving
  rooms.ts            Database-backed rooms plus in-memory socket/pointer presence
  socket.ts           Socket.IO room, pointer, token, and grid events
src/
  client/
    components/       SceneStage, ScenePreview, GridOverlay, GridEditor,
                      CampaignTokenEditor, SessionDrawers, SessionNavButton,
                      ShapeIcon, ParticipantStrip
    hooks/            useRoomSocket
    lib/              API, sessionStorage, token, and scene-camera helpers
    pages/            Dashboard, campaign builder, GM session, join, player session
    App.tsx
    main.tsx
    styles.css
  shared/
    grid.ts           Shared square-grid geometry and cell math
    shapes.ts         Shape/color constants, labels, and GM token shapes
    types.ts          Shared client/server types
```

---

## Troubleshooting

- **GM login fails:** Check `GM_PASSPHRASE` in `.env`. The default is `gm-alpha`, but the
  server warns when it is active.
- **Campaigns disappeared after restart:** Expected. The campaign store is in memory for now.
- **Live session disappeared after restart:** Expected. Live rooms are in memory for now.
- **Player cannot rejoin after refresh:** The participant token is stored in
  `sessionStorage` for that tab. A brand-new tab must rejoin with the link and PIN.
- **Port already in use:** Change `PORT` in `.env` and the Vite proxy target in
  `vite.config.ts`, or stop the other process.
- **Upload rejected:** Use PNG, JPEG, or WebP under 10 MB.
- **Grid does not line up:** Use **Squares across** first, then the **Nudge** arrows. Partial
  edge squares are shown by the grid but cannot hold tokens.
- **Tokens cannot be placed:** The active scene has no grid. Add one in the campaign builder.
  Grid settings are copied when a session launches, so save them before launching.
- **Do not expose this alpha to the internet yet.** It is a local prototype without rate
  limiting or production hardening.

---

## Verification

```powershell
npm run typecheck
npm run build
npm audit
```

The current dependency tree reports zero known vulnerabilities.
