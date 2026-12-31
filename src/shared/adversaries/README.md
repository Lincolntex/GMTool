# Daggerheart adversaries

Shared SRD 2.0 adversary stat blocks for GM-only scene token tracking.

- `types.ts`: `DaggerheartAdversary`, attack, threshold, and feature types.
- `data.ts`: 264 SRD 2.0 adversary stat blocks imported from the 2026-08-25 SRD.
  The file is loaded lazily by the client (`src/client/lib/adversaryCatalog.ts`)
  as a separate chunk and statically by the server for validation/persistence.
- `helpers.ts`: catalog lookup and search/filter helpers without data imports.

Mechanical text only; no official art or logos. See `DAGGERHEART_ATTRIBUTION`
for the DPCGL notice shown with adversary stat blocks.
