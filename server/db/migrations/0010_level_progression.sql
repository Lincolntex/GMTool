ALTER TABLE "campaign_characters" DROP CONSTRAINT "campaign_characters_level_check";--> statement-breakpoint
ALTER TABLE "campaign_characters" ADD COLUMN "proficiency" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "campaign_characters" ADD COLUMN "domain_loadout_ids" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "campaign_characters" ADD COLUMN "domain_vault_ids" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "campaign_characters" ADD COLUMN "progression" jsonb DEFAULT '{"version":1,"traitMarks":[],"records":[],"subclassRank":"foundation","multiclass":null,"pendingLevelUps":[]}'::jsonb NOT NULL;--> statement-breakpoint
UPDATE "campaign_characters" SET "domain_loadout_ids" = "domain_card_ids" WHERE jsonb_array_length("domain_loadout_ids") = 0 AND jsonb_typeof("domain_card_ids") = 'array';--> statement-breakpoint
ALTER TABLE "campaign_characters" ADD CONSTRAINT "campaign_characters_proficiency_check" CHECK ("campaign_characters"."proficiency" between 1 and 6);--> statement-breakpoint
ALTER TABLE "campaign_characters" ADD CONSTRAINT "campaign_characters_level_check" CHECK ("campaign_characters"."level" between 1 and 10);