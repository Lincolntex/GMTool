CREATE TABLE "inventory_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"campaign_id" uuid NOT NULL,
	"character_id" uuid,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"catalog_item_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "inventory_items_name_check" CHECK (char_length("inventory_items"."name") between 1 and 80),
	CONSTRAINT "inventory_items_description_check" CHECK (char_length("inventory_items"."description") between 1 and 2000),
	CONSTRAINT "inventory_items_catalog_item_check" CHECK ("inventory_items"."catalog_item_id" is null or "inventory_items"."catalog_item_id" ~ '^(weapon|armor):[a-z0-9-]+$')
);
--> statement-breakpoint
ALTER TABLE "inventory_items" ADD CONSTRAINT "inventory_items_campaign_id_campaigns_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."campaigns"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_items" ADD CONSTRAINT "inventory_items_character_id_campaign_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."campaign_characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "inventory_items_campaign_idx" ON "inventory_items" USING btree ("campaign_id");--> statement-breakpoint
CREATE INDEX "inventory_items_character_idx" ON "inventory_items" USING btree ("campaign_id","character_id");