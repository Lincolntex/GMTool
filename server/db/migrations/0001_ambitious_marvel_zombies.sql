CREATE TYPE "public"."character_source" AS ENUM('gm', 'player');--> statement-breakpoint
CREATE TABLE "campaign_characters" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"campaign_id" uuid NOT NULL,
	"name" text NOT NULL,
	"pronouns" text,
	"ruleset" text NOT NULL,
	"class_id" text NOT NULL,
	"subclass_id" text NOT NULL,
	"ancestry_id" text NOT NULL,
	"community_id" text NOT NULL,
	"level" integer DEFAULT 1 NOT NULL,
	"traits" jsonb NOT NULL,
	"evasion" integer NOT NULL,
	"hp_current" integer NOT NULL,
	"hp_max" integer NOT NULL,
	"stress_current" integer NOT NULL,
	"stress_max" integer NOT NULL,
	"hope_current" integer NOT NULL,
	"hope_max" integer NOT NULL,
	"armor_current" integer NOT NULL,
	"armor_max" integer NOT NULL,
	"armor_name" text NOT NULL,
	"experiences" jsonb NOT NULL,
	"equipment" jsonb NOT NULL,
	"domain_card_ids" jsonb NOT NULL,
	"image_url" text,
	"source" character_source NOT NULL,
	"selectable" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "campaign_characters_name_check" CHECK (char_length("campaign_characters"."name") between 1 and 60),
	CONSTRAINT "campaign_characters_pronouns_check" CHECK ("campaign_characters"."pronouns" is null or char_length("campaign_characters"."pronouns") <= 40),
	CONSTRAINT "campaign_characters_ruleset_check" CHECK ("campaign_characters"."ruleset" in ('core', 'hope-and-fear')),
	CONSTRAINT "campaign_characters_level_check" CHECK ("campaign_characters"."level" = 1),
	CONSTRAINT "campaign_characters_image_url_check" CHECK ("campaign_characters"."image_url" is null or "campaign_characters"."image_url" ~ '^/uploads/[0-9a-f-]{36}[.](png|jpg|webp)$')
);
--> statement-breakpoint
ALTER TABLE "room_participants" ADD COLUMN "character_id" uuid;--> statement-breakpoint
ALTER TABLE "campaign_characters" ADD CONSTRAINT "campaign_characters_campaign_id_campaigns_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."campaigns"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "campaign_characters_campaign_idx" ON "campaign_characters" USING btree ("campaign_id");--> statement-breakpoint
ALTER TABLE "room_participants" ADD CONSTRAINT "room_participants_character_id_campaign_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."campaign_characters"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "room_participants_character_unique" ON "room_participants" USING btree ("room_id","character_id") WHERE "room_participants"."character_id" is not null;