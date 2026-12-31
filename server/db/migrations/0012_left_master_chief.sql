ALTER TABLE "campaign_tokens" ADD COLUMN "adversary_id" text;--> statement-breakpoint
ALTER TABLE "campaign_tokens" ADD COLUMN "adversary_hp_current" integer;--> statement-breakpoint
ALTER TABLE "campaign_tokens" ADD COLUMN "adversary_stress_current" integer;--> statement-breakpoint
ALTER TABLE "campaigns" ADD COLUMN "fear" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "room_tokens" ADD COLUMN "campaign_token_id" uuid;--> statement-breakpoint
ALTER TABLE "room_tokens" ADD COLUMN "adversary_id" text;--> statement-breakpoint
ALTER TABLE "room_tokens" ADD COLUMN "adversary_hp_current" integer;--> statement-breakpoint
ALTER TABLE "room_tokens" ADD COLUMN "adversary_stress_current" integer;--> statement-breakpoint
ALTER TABLE "room_tokens" ADD CONSTRAINT "room_tokens_campaign_token_id_campaign_tokens_id_fk" FOREIGN KEY ("campaign_token_id") REFERENCES "public"."campaign_tokens"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "campaign_tokens" ADD CONSTRAINT "campaign_tokens_adversary_id_check" CHECK ("campaign_tokens"."adversary_id" is null or "campaign_tokens"."adversary_id" ~ '^adversary:[a-z0-9-]+$');--> statement-breakpoint
ALTER TABLE "campaign_tokens" ADD CONSTRAINT "campaign_tokens_adversary_state_check" CHECK (("campaign_tokens"."adversary_id" is null and "campaign_tokens"."adversary_hp_current" is null and "campaign_tokens"."adversary_stress_current" is null) or ("campaign_tokens"."adversary_id" is not null and "campaign_tokens"."adversary_hp_current" is not null and "campaign_tokens"."adversary_hp_current" >= 0 and ("campaign_tokens"."adversary_stress_current" is null or "campaign_tokens"."adversary_stress_current" >= 0)));--> statement-breakpoint
ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_fear_check" CHECK ("campaigns"."fear" between 0 and 12);--> statement-breakpoint
ALTER TABLE "room_tokens" ADD CONSTRAINT "room_tokens_campaign_token_check" CHECK ("room_tokens"."kind" <> 'player' or "room_tokens"."campaign_token_id" is null);--> statement-breakpoint
ALTER TABLE "room_tokens" ADD CONSTRAINT "room_tokens_adversary_id_check" CHECK ("room_tokens"."adversary_id" is null or "room_tokens"."adversary_id" ~ '^adversary:[a-z0-9-]+$');--> statement-breakpoint
ALTER TABLE "room_tokens" ADD CONSTRAINT "room_tokens_adversary_state_check" CHECK (("room_tokens"."adversary_id" is null and "room_tokens"."adversary_hp_current" is null and "room_tokens"."adversary_stress_current" is null) or ("room_tokens"."adversary_id" is not null and "room_tokens"."adversary_hp_current" is not null and "room_tokens"."adversary_hp_current" >= 0 and ("room_tokens"."adversary_stress_current" is null or "room_tokens"."adversary_stress_current" >= 0)));