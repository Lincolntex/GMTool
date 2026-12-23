UPDATE "campaign_scenes"
SET "background" = jsonb_set("background", '{preset}', '"mountain"')
WHERE "background"->>'type' = 'preset' AND "background"->>'preset' = 'rocky';--> statement-breakpoint
UPDATE "room_scenes"
SET "background" = jsonb_set("background", '{preset}', '"mountain"')
WHERE "background"->>'type' = 'preset' AND "background"->>'preset' = 'rocky';
