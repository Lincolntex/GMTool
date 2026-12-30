import type { DaggerheartFeature } from './types';

/**
 * Full class Hope and class feature text imported from the Daggerheart SRD 2.0
 * (2026-08-25), also used as the multiclass module feature text.
 */
export const DAGGERHEART_CLASS_FEATURES: Record<
  string,
  { hopeFeature: DaggerheartFeature; classFeatures: DaggerheartFeature[] }
> = {
  "class:assassin": {
    "hopeFeature": {
      "name": "Deadly Determination",
      "summary": "Spend 3 Hope to clear 2 Stress."
    },
    "classFeatures": [
      {
        "name": "Marked for Death",
        "summary": "On a successful weapon attack, you can mark a Stress to make the target Marked for Death. When you deal damage to a target you’ve Marked for Death, add a number of d4s equal to your tier to the damage roll. You can have only one adversary Marked for Death at a time. This condition lasts until you take a rest, the current adversary Marked for Death is defeated, or the GM spends a number of Fear equal to your tier to clear it."
      },
      {
        "name": "Get In & Get Out",
        "summary": "Spend a Hope to ask the GM for a quick or inconspicuous way into or out of a place you can see. The next roll you make that acts on this information has advantage."
      }
    ]
  },
  "class:bard": {
    "hopeFeature": {
      "name": "Make a Scene",
      "summary": "Spend 3 Hope to temporarily Distract a target within Close range, giving them a -2 penalty to their Difficulty."
    },
    "classFeatures": [
      {
        "name": "Rally",
        "summary": "Once per session, describe how you rally the party and give yourself and each of your allies a Rally Die. At level 1, your Rally Die is a d6. A PC can spend their Rally Die to roll it, adding the result to their action roll, reaction roll, damage roll, or to clear a number of Stress equal to the result. At the end of each session, clear all unspent Rally Dice. At level 5, your Rally Die increases to a d8."
      }
    ]
  },
  "class:brawler": {
    "hopeFeature": {
      "name": "Square Up",
      "summary": "Spend 3 Hope to intimidate a target within Close range, making them temporarily Vulnerable."
    },
    "classFeatures": [
      {
        "name": "I Am the Weapon",
        "summary": "Your barehanded attacks are as strong as any blade. You have a primary weapon called Brawler’s Strike equipped while you have no other Active Weapons. It uses a trait of your choice, has Melee range, and deals d8+d6 physical damage using your Proficiency (both the d8 and d6 scale off your Proficiency). While this weapon is active, you gain a +1 bonus to your Evasion."
      },
      {
        "name": "Combo Strike",
        "summary": "After rolling damage on a successful attack with a Melee weapon, you can mark a Stress to start a combo strike. When you do, roll your Combo Die and note the result, then continue rolling your Combo Die until the result of your latest roll is lower than the roll that preceded it. You deal extra damage equal to the total of all rolled Combo Die results on this attack. The results can’t be modified by any means. Your Combo Die starts as a d4. Once per tier, you can increase your Combo Die by one step as a level advancement option."
      }
    ]
  },
  "class:druid": {
    "hopeFeature": {
      "name": "Evolution",
      "summary": "Spend 3 Hope to transform into a Beastform without marking a Stress. When you do, choose one trait to raise by +1 until you drop out of that Beastform."
    },
    "classFeatures": [
      {
        "name": "Beastform",
        "summary": "Mark a Stress to magically transform into a creature of your tier or lower from the Beastform list. You can drop out of this form at any time. While transformed, you can’t use weapons or cast spells from domain cards, but you can still use other features or abilities you have access to. Spells you cast before you transform stay active and last for their normal duration, and you can talk and communicate as normal. Additionally, you gain the Beastform’s features, add their Evasion bonus to your Evasion, and use the trait specified in their statistics for your attack. While you’re in a Beastform, your armor becomes part of your body and you mark Armor Slots as usual; when you drop out of a Beastform, those marked Armor Slots remain marked. If you mark your last Hit Point, you automatically drop out of this form."
      },
      {
        "name": "Wildtouch",
        "summary": ": You can perform harmless, subtle effects that involve nature—such as causing a flower to rapidly grow, summoning a slight gust of wind, or starting a campfire— at will."
      }
    ]
  },
  "class:guardian": {
    "hopeFeature": {
      "name": "Frontline Tank",
      "summary": "Spend 3 Hope to clear 2 Armor Slots."
    },
    "classFeatures": [
      {
        "name": "Unstoppable",
        "summary": "Once per long rest, you can become Unstoppable. You gain an Unstoppable Die. At level 1, your Unstoppable Die is a d4. Place it on your character sheet in the space provided, starting with the 1 value facing up. After you make a damage roll that deals 1 or more Hit Points to a target, increase the Unstoppable Die value by one. When the die’s value would exceed its maximum value or when the scene ends, remove the die and drop out of Unstoppable. At level 5, your Unstoppable Die increases to a d6. While Unstoppable, you gain the following benefits:\n◦You reduce the severity of physical damage by one threshold (Severe to Major, Major to Minor, Minor to None).\n◦You add the current value of the Unstoppable Die to your damage roll.\n◦You can’t be Restrained or Vulnerable."
      },
      {
        "name": "Tip",
        "summary": "If your Unstoppable Die is a d4 and the 4 is currently facing up, you remove the die the next time you would increase it. However, if your Unstoppable Die has increased to a d6 and the 4 is currently facing up, you’ll turn it to 5 the next time you would increase it. In this case, you’ll remove the die after you would need to increase it higher than 6."
      }
    ]
  },
  "class:ranger": {
    "hopeFeature": {
      "name": "Hold Them Off",
      "summary": "Spend 3 Hope when you succeed on an attack with a weapon to use that same roll against two additional adversaries within range of the attack."
    },
    "classFeatures": [
      {
        "name": "Ranger’s Focus",
        "summary": ": Spend a Hope and make an attack against a target. On a success, deal your attack’s normal damage and temporarily make the attack’s target your Focus. Until this feature ends or you make a different creature your Focus, you gain the following benefits against your Focus:\n◦You know precisely what direction they are in.\n◦When you deal damage to them, they must mark a Stress.\n◦When you fail an attack against them, you can end your Ranger’s Focus feature to reroll your Duality Dice."
      }
    ]
  },
  "class:rogue": {
    "hopeFeature": {
      "name": "Rogue’s Dodge",
      "summary": "Spend 3 Hope to gain a +2 bonus to your Evasion until the next time an attack succeeds against you. Otherwise, this bonus lasts until your next rest."
    },
    "classFeatures": [
      {
        "name": "Cloaked",
        "summary": "Any time you would be Hidden, you are instead Cloaked. In addition to the benefits of the Hidden condition, while Cloaked you remain unseen if you are stationary when an adversary moves to where they would normally see you. After you make an attack or end a move within line of sight of an adversary, you are no longer Cloaked."
      },
      {
        "name": "Sneak Attack",
        "summary": "When you succeed on an attack while Cloaked or while an ally is within Melee range of your target, add a number of d6s equal to your tier to your damage roll.\n• Level 1  Tier 1\n• Levels 2–4  Tier 2\n• Levels 5–7  Tier 3\n• Levels 8–10  Tier 4"
      }
    ]
  },
  "class:seraph": {
    "hopeFeature": {
      "name": "Life Support",
      "summary": "Spend 3 Hope to clear a Hit Point on an ally within Close range."
    },
    "classFeatures": [
      {
        "name": "Prayer Dice",
        "summary": "At the beginning of each session, roll a number of d4s equal to your subclass’s Spellcast trait and place them on your character sheet in the space provided. These are your Prayer Dice. You can spend any number of Prayer Dice to aid yourself or an ally within Far range. You can use a spent die’s value to reduce incoming damage, add to a roll’s result after the roll is made, or gain Hope equal to the result. At the end of each session, clear all unspent Prayer Dice."
      }
    ]
  },
  "class:sorcerer": {
    "hopeFeature": {
      "name": "Volatile Magic",
      "summary": "Spend 3 Hope to reroll any number of your damage dice on an attack that deals magic damage."
    },
    "classFeatures": [
      {
        "name": "Arcane Sense",
        "summary": "You can sense the presence of magical people and objects within Close range."
      },
      {
        "name": "Minor Illusion",
        "summary": "Make a Spellcast Roll (10). On a success, you create a minor visual illusion no larger than yourself within Close range. This illusion is convincing to anyone at Close range or farther."
      },
      {
        "name": "Channel Raw Power",
        "summary": "Once per long rest, you can place a domain card from your loadout into your vault and choose to either:\n◦Gain Hope equal to the level of the card.\n◦Enhance a spell that deals damage, gaining a bonus to your damage roll equal to twice the level of the card."
      }
    ]
  },
  "class:warlock": {
    "hopeFeature": {
      "name": "Patron’s Boon",
      "summary": "When you fail a roll, you can spend 3 Hope to reroll with advantage."
    },
    "classFeatures": [
      {
        "name": "Patron’s Pact",
        "summary": "You have committed yourself to a supernatural entity­—such as a god, fae, or demon—in exchange for power. Write their name on your character sheet, then work with your GM to determine their sphere of influence (such as Nature, Chaos, Wisdom, Mischief, Love, War, Justice, or Death). Before making an action roll that relates to your patron’s sphere of influence, you can spend a Favor to call upon their aid, rolling your Patron Die and adding its result to the total. Your Patron Die starts at a d6 and increases to a d8 at level 5."
      },
      {
        "name": "Favor",
        "summary": "You start with 3 Favor. You can use a downtime move to show tribute to your patron. Describe how and gain Favor equal to your Spellcast trait. Additionally, when you succeed on an action roll with Hope, you can choose to gain a Favor instead of a Hope."
      }
    ]
  },
  "class:warrior": {
    "hopeFeature": {
      "name": "No Mercy",
      "summary": "Spend 3 Hope to gain a +1 bonus to your attack rolls until your next rest."
    },
    "classFeatures": [
      {
        "name": "Attack of Opportunity",
        "summary": "If an adversary within Melee range attempts to leave that range, make a reaction roll using a trait of your choice against their Difficulty. Choose one effect on a success, or two if you critically succeed:\n◦They can’t move from where they are.\n◦You deal damage to them equal to your primary weapon’s damage.\n◦You move with them."
      },
      {
        "name": "Combat Training",
        "summary": "You ignore burden when equipping weapons. When you deal physical damage, you gain a bonus to your damage roll equal to your level."
      }
    ]
  },
  "class:witch": {
    "hopeFeature": {
      "name": "Witch’s Charm",
      "summary": "When you or an ally within Far range fails an action roll, you can spend 3 Hope to change it into a success with Fear instead."
    },
    "classFeatures": [
      {
        "name": "Hex",
        "summary": ":Mark a Stress to temporarily Hex a target within Far range. While Hexed, the target gains a penalty to their damage rolls and Difficulty equal to your tier. The maximum number of creatures you can Hex at one time is equal to your Spellcast trait."
      },
      {
        "name": "Commune",
        "summary": "Once per long rest during a moment of calm, you can commune with an ancestor, a deity, a spirit, or an otherworldly being. Ask them a question, then roll a number of d6s equal to your Spellcast trait. Choose one of the results and reference the chart below for the effect. Roll Effect 1–3 You taste a flavor, smell a scent, or feel a sensation relevant to the answer. 4–5 You hear sounds or see a vision relevant to the answer. 6 You psychically experience a scene relevant to the answer as if you were there."
      }
    ]
  },
  "class:wizard": {
    "hopeFeature": {
      "name": "Not This Time",
      "summary": "Spend 3 Hope to force an adversary within Far range to reroll an attack or damage roll."
    },
    "classFeatures": [
      {
        "name": "Prestidigitation",
        "summary": "You can perform harmless, subtle magical effects at will. For example, you can change an object’s color, create a smell, light a candle, cause a tiny object to float, illuminate a room, or repair a small object."
      },
      {
        "name": "Strange Patterns",
        "summary": "Choose a number between 1 and 12. When you roll that number on a Duality Die, gain a Hope or clear a Stress. You can change this number when you take a long rest."
      }
    ]
  }
};
