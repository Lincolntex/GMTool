CREATE TYPE "public"."spotlight_mode" AS ENUM('players', 'gm');--> statement-breakpoint
ALTER TABLE "rooms" ADD COLUMN "spotlight" "spotlight_mode" DEFAULT 'players' NOT NULL;