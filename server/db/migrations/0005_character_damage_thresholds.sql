ALTER TABLE "campaign_characters" ADD COLUMN "major_threshold" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "campaign_characters" ADD COLUMN "severe_threshold" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
UPDATE "campaign_characters"
SET
  "major_threshold" = "level" + CASE "armor_name"
    WHEN 'Gambeson Armor' THEN 5
    WHEN 'Leather Armor' THEN 6
    WHEN 'Chainmail Armor' THEN 7
    WHEN 'Full Plate Armor' THEN 8
    WHEN 'Mage Robes' THEN 4
    WHEN 'Brigandine Armor' THEN 6
    WHEN 'Scale Mail Armor' THEN 7
    WHEN 'Banded Armor' THEN 8
    ELSE 0
  END,
  "severe_threshold" = "level" + CASE "armor_name"
    WHEN 'Gambeson Armor' THEN 11
    WHEN 'Leather Armor' THEN 13
    WHEN 'Chainmail Armor' THEN 15
    WHEN 'Full Plate Armor' THEN 17
    WHEN 'Mage Robes' THEN 10
    WHEN 'Brigandine Armor' THEN 12
    WHEN 'Scale Mail Armor' THEN 14
    WHEN 'Banded Armor' THEN 16
    ELSE 0
  END;--> statement-breakpoint
UPDATE "campaign_characters"
SET "evasion" = "evasion" + CASE "armor_name"
  WHEN 'Gambeson Armor' THEN 1
  WHEN 'Chainmail Armor' THEN -1
  WHEN 'Full Plate Armor' THEN -2
  WHEN 'Banded Armor' THEN -1
  ELSE 0
END;
