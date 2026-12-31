ALTER TABLE "campaign_characters" ADD COLUMN "gold_handfuls" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "campaign_characters" ADD COLUMN "gold_bags" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "campaign_characters" ADD COLUMN "gold_chests" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "campaign_characters" ADD CONSTRAINT "campaign_characters_gold_check" CHECK ("campaign_characters"."gold_handfuls" between 0 and 9 and "campaign_characters"."gold_bags" between 0 and 9 and "campaign_characters"."gold_chests" between 0 and 9);