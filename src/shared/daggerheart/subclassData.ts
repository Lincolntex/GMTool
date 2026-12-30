import type { DaggerheartSubclass } from './types';

/**
 * Subclass Foundation, Specialization, and Mastery features and Spellcast traits
 * imported from the Daggerheart SRD 2.0 (2026-08-25). Subclasses without a
 * Spellcast trait are martial subclasses.
 */
export const DAGGERHEART_SUBCLASSES: DaggerheartSubclass[] = [
  {
    "id": "subclass:assassin:executioners-guild",
    "classId": "class:assassin",
    "name": "Executioners Guild",
    "summary": "Play the Executioners Guild if you want to strike down your targets with lethal precision.",
    "ruleset": "hope-and-fear",
    "spellcastTrait": "agility",
    "foundationFeatures": [
      {
        "name": "First Strike",
        "summary": "The first time in a scene you succeed on an attack, you deal double damage."
      },
      {
        "name": "Ambush",
        "summary": "Your “Marked for Death” feature uses d6s instead of d4s."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Death Strike",
        "summary": "When you deal Severe damage to a creature, you can mark a Stress to force them to mark an additional Hit Point."
      },
      {
        "name": "Scorpion’s Poise",
        "summary": "You gain a +2 bonus to your Evasion against attacks made by a creature you’ve Marked for Death."
      }
    ],
    "masteryFeatures": [
      {
        "name": "True Strike",
        "summary": "Once per long rest when you fail an attack, you can spend a Hope to make it a success instead."
      },
      {
        "name": "Backstab",
        "summary": "Your “Marked for Death” feature uses d8s instead of d6s."
      }
    ]
  },
  {
    "id": "subclass:assassin:poisoners-guild",
    "classId": "class:assassin",
    "name": "Poisoners Guild",
    "summary": "Play the Poisoners Guild if you want to debilitate your targets with punishing afflictions.",
    "ruleset": "hope-and-fear",
    "spellcastTrait": "knowledge",
    "foundationFeatures": [
      {
        "name": "Toxic Concoctions",
        "summary": "Mark a Stress to place 1d4+1 tokens on this card. When you make a successful weapon attack, you can spend a token to afflict the target with a poison. You know these poisons:\n◦Ghost Petal: The target becomes temporarily Vulnerable.\n◦Grave Spore: The target must also mark a Stress.\n◦Leech Weed: You deal an extra 1d6 damage on this attack. When you take a long rest, clear all unspent tokens."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Poison Compendium",
        "summary": "You also know these poisons:\n◦Midnight Vine: The target has disadvantage on attack rolls until it marks a Stress to clear this condition.\n◦Gorgon Root: The target becomes temporarily Restrained."
      },
      {
        "name": "Twin Fang",
        "summary": "When you afflict a target Marked for Death with a poison you know, you can spend an additional token to also inflict the effect of a second poison you know."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Venomancer",
        "summary": "You also know these poisons:\n◦Blight Seed: The target gains a −3 penalty to their damage thresholds until the end of the scene. This effect can’t stack.\n◦Fear Leaf: You deal extra damage equal to the result of your Fear Die on this attack.\n◦Corpse Thorn: The target gains disadvantage on reaction rolls until the end of the scene."
      },
      {
        "name": "Adder’s Blessing",
        "summary": "You are immune to poisons and other toxins."
      }
    ]
  },
  {
    "id": "subclass:bard:troubadour",
    "classId": "class:bard",
    "name": "Troubadour",
    "summary": "Play the Troubadour if you want to play music to bolster your allies.",
    "ruleset": "core",
    "spellcastTrait": "presence",
    "foundationFeatures": [
      {
        "name": "Gifted Performer",
        "summary": "You can play three different types of songs, once each per long rest; describe how you perform for others to gain the listed benefit:\n◦Relaxing Song: You and all allies within Close range clear a Hit Point.\n◦Epic Song: Make a target within Close range temporarily Vulnerable.\n◦Heartbreaking Song: You and all allies within Close range gain a Hope."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Maestro",
        "summary": "Your rallying songs steel the courage of those who listen. When you give a Rally Die to an ally, they can gain a Hope or clear a Stress."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Virtuoso",
        "summary": "You are among the greatest of your craft and your skill is boundless. You can perform each of your “Gifted Performer” feature’s songs twice per long rest."
      }
    ]
  },
  {
    "id": "subclass:bard:wordsmith",
    "classId": "class:bard",
    "name": "Wordsmith",
    "summary": "Play the Wordsmith if you want to use clever wordplay and captivate crowds.",
    "ruleset": "core",
    "spellcastTrait": "presence",
    "foundationFeatures": [
      {
        "name": "Rousing Speech",
        "summary": "Once per long rest, you can give a heartfelt, inspiring speech. All allies within Far range clear 2 Stress."
      },
      {
        "name": "Heart of a Poet",
        "summary": "After you make an action roll to impress, persuade, or offend someone, you can spend a Hope to add a d4 to the roll."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Eloquent",
        "summary": "Your moving words boost morale. Once per session, when you encourage an ally, you can do one of the following:\n◦Allow them to find a mundane object or tool they need.\n◦Help an Ally without spending Hope.\n◦Give them an additional downtime move during their next rest."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Epic Poetry",
        "summary": "Your Rally Die increases to a d10. Additionally, when you Help an Ally, you can narrate the moment as if you were writing the tale of their heroism in a memoir. When you do, roll a d10 as your advantage die."
      }
    ]
  },
  {
    "id": "subclass:brawler:juggernaut",
    "classId": "class:brawler",
    "name": "Juggernaut",
    "summary": "Play the Juggernaut if you want to pulverize your opponents with crushing blows.",
    "ruleset": "hope-and-fear",
    "spellcastTrait": null,
    "foundationFeatures": [
      {
        "name": "Rugged",
        "summary": "Gain a permanent +3 bonus to your Severe damage threshold."
      },
      {
        "name": "Overwhelm",
        "summary": "When you succeed on an attack against a target, you can spend a Hope to throw the target within Close range or to force them to mark a Stress."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Surrounded",
        "summary": "When you make an attack with a Melee weapon, you can spend any number of Hope to target an equal number of additional creatures within Melee range."
      },
      {
        "name": "Eye for an Eye",
        "summary": "Once per rest when an adversary within Melee range forces you to mark any number of Hit Points, you can mark a Stress to force them to mark the same number of Hit Points."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Pummeljoy",
        "summary": "When you critically succeed on a Melee weapon attack, you gain an additional Hope, clear an additional Stress, and gain a +1 bonus to your Proficiency for that attack."
      },
      {
        "name": "Not Done Yet",
        "summary": "When you take Severe damage, you can gain a Hope or clear a Stress."
      }
    ]
  },
  {
    "id": "subclass:brawler:martial-artist",
    "classId": "class:brawler",
    "name": "Martial Artist",
    "summary": "Play the Martial Artist if you want to use a variety of fighting styles to eliminate your foes.",
    "ruleset": "hope-and-fear",
    "spellcastTrait": null,
    "foundationFeatures": [
      {
        "name": "Stance Fighter",
        "summary": "You can channel your inner resolve to shift into martial stances that grant you special benefits in combat. Take the Martial Stances sheet and choose two martial stances from Tier 1. Each time you level up your character, choose an additional stance from your tier or lower."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Keen Defenses",
        "summary": "When you’re targeted by an attack, you can spend a Focus to gain a bonus to your Evasion equal to your tier against the attack."
      },
      {
        "name": "Focus Cannon",
        "summary": "Spend a Focus to make an Instinct Roll against an adversary within Far range. On a success, deal d20+3 magic damage using your Proficiency."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Limit Breaker",
        "summary": "Once per rest, you can perform an unbelievable feat of athletic prowess, such as running across water, leaping between distant rooftops, or scaling a building without needing to roll. When you do, gain a Hope and clear a Stress."
      },
      {
        "name": "Flow State",
        "summary": "You can mark a Stress instead of spending a Focus to shift into a different stance. Additionally, you can spend a Focus instead of marking a Stress to start a combo strike."
      }
    ]
  },
  {
    "id": "subclass:druid:warden-of-the-elements",
    "classId": "class:druid",
    "name": "Warden of the Elements",
    "summary": "Play the Warden of the Elements if you want to embody the natural elements of the wild.",
    "ruleset": "core",
    "spellcastTrait": "instinct",
    "foundationFeatures": [
      {
        "name": "Elemental Incarnation",
        "summary": "Mark a Stress to Channel one of the following elements until you take Severe damage or until your next rest:\n◦Fire: When an adversary within Melee range deals damage to you, they take 1d10 magic damage.\n◦Earth: Gain a bonus to your damage thresholds equal to your Proficiency.\n◦Water: When you deal damage to an adversary within Melee range, all other adversaries within Very Close range must mark a Stress.\n◦Air: You can hover, gaining advantage on Agility Rolls."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Elemental Aura",
        "summary": "Once per rest while Channeling, you can assume an aura matching your element. The aura affects targets within Close range until your Channeling ends.\n◦Fire: When an adversary marks 1 or more Hit Points, they must also mark a Stress.\n◦Earth: Your allies gain a +1 bonus to Strength.\n◦Water: When an adversary deals damage to you, you can mark a Stress to move them anywhere within Very Close range of where they are.\n◦Air: When you or an ally takes damage from an attack beyond Melee range, reduce the damage by 1d8."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Elemental Dominion",
        "summary": "You further embody your element. While Channeling, you gain the following benefit:\n◦Fire: You gain a +1 bonus to your Proficiency for attacks and spells that deal damage.\n◦Earth: When you would mark Hit Points, roll a d6 per Hit Point marked. For each result of 6, reduce the number of Hit Points you mark by 1.\n◦Water: When an attack against you succeeds, you can mark a Stress to make the attacker temporarily Vulnerable.\n◦Air: You gain a +1 bonus to your Evasion and can fly."
      }
    ]
  },
  {
    "id": "subclass:druid:warden-of-renewal",
    "classId": "class:druid",
    "name": "Warden of Renewal",
    "summary": "Play the Warden of Renewal if you want to use powerful magic to heal your party.",
    "ruleset": "core",
    "spellcastTrait": "instinct",
    "foundationFeatures": [
      {
        "name": "Clarity of Nature",
        "summary": "Once per long rest, you can create a space of natural serenity within Close range. When you spend a few minutes resting within the space, clear Stress equal to your Instinct, distributed as you choose between you and your allies."
      },
      {
        "name": "Regeneration",
        "summary": "Touch a creature and spend 3 Hope. That creature clears 1d4 Hit Points."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Regenerative Reach",
        "summary": "You can target creatures within Very Close range with your “Regeneration” feature."
      },
      {
        "name": "Warden’s Protection",
        "summary": "Once per long rest, spend 2 Hope to clear 2 Hit Points on 1d4 allies within Close range."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Defender",
        "summary": "Your animal transformation embodies a healing guardian spirit. When you’re in Beastform and an ally within Close range marks 2 or more Hit Points, you can mark a Stress to reduce the number of Hit Points they mark by 1."
      }
    ]
  },
  {
    "id": "subclass:guardian:stalwart",
    "classId": "class:guardian",
    "name": "Stalwart",
    "summary": "Play the Stalwart if you want to take heavy blows and keep fighting.",
    "ruleset": "core",
    "spellcastTrait": null,
    "foundationFeatures": [
      {
        "name": "Unwavering",
        "summary": "Gain a permanent +1 bonus to your damage thresholds."
      },
      {
        "name": "Iron Will",
        "summary": "When you take physical damage, you can mark an additional Armor Slot to reduce the severity."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Unrelenting",
        "summary": "Gain a permanent +2 bonus to your damage thresholds."
      },
      {
        "name": "Partners-in-Arms",
        "summary": "When an ally within Very Close range takes damage, you can mark an Armor Slot to reduce the severity by one threshold."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Undaunted",
        "summary": "Gain a permanent +3 bonus to your damage thresholds."
      },
      {
        "name": "Loyal Protector",
        "summary": "When an ally within Close range has 2 or fewer Hit Points and would take damage, you can mark a Stress to sprint to their side and take the damage instead."
      }
    ]
  },
  {
    "id": "subclass:guardian:vengeance",
    "classId": "class:guardian",
    "name": "Vengeance",
    "summary": "Play the Vengeance if you want to strike down enemies who harm you or your allies.",
    "ruleset": "core",
    "spellcastTrait": null,
    "foundationFeatures": [
      {
        "name": "At Ease",
        "summary": "Gain an additional Stress slot."
      },
      {
        "name": "Revenge",
        "summary": "When an adversary within Melee range succeeds on an attack against you, you can mark 2 Stress to force the attacker to mark a Hit Point."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Act of Reprisal",
        "summary": "When an adversary damages an ally within Melee range, you gain a +1 bonus to your Proficiency for the next successful attack you make against that adversary."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Nemesis",
        "summary": "Spend 2 Hope to Prioritize an adversary until your next rest. When you make an attack against your Prioritized adversary, you can swap the results of your Hope and Fear Dice. You can only Prioritize one adversary at a time."
      }
    ]
  },
  {
    "id": "subclass:ranger:beastbound",
    "classId": "class:ranger",
    "name": "Beastbound",
    "summary": "Play the Beastbound if you want to form a deep bond with an animal ally.",
    "ruleset": "core",
    "spellcastTrait": "agility",
    "foundationFeatures": [
      {
        "name": "Companion",
        "summary": "You have an animal companion of your choice (at the GM’s discretion). They stay by your side unless you tell them otherwise. Take the Ranger Companion sheet. When you level up your character, choose a level-up option for your companion from this sheet as well."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Expert Training",
        "summary": "Choose an additional level-up option for your companion."
      },
      {
        "name": "Battle-Bonded",
        "summary": "When an adversary attacks you while they’re within your companion’s Melee range, you gain a +2 bonus to your Evasion against the attack."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Advanced Training",
        "summary": "Choose two additional level-up options for your companion."
      },
      {
        "name": "Loyal Friend",
        "summary": "Once per long rest, when the damage from an attack would mark your companion’s last Stress or your last Hit Point and you’re within Close range of each other, you or your companion can rush to the other’s side and take that damage instead."
      }
    ]
  },
  {
    "id": "subclass:ranger:wayfinder",
    "classId": "class:ranger",
    "name": "Wayfinder",
    "summary": "Play the Wayfinder if you want to hunt your prey and strike with deadly force.",
    "ruleset": "core",
    "spellcastTrait": "agility",
    "foundationFeatures": [
      {
        "name": "Ruthless Predator",
        "summary": "When you make a damage roll, you can mark a Stress to gain a +1 bonus to your Proficiency. Additionally, when you deal Severe damage to an adversary, they must mark a Stress."
      },
      {
        "name": "Path Forward",
        "summary": "When you’re traveling to a place you’ve previously visited or you carry an object that has been at the location before, you can identify the shortest, most direct path to your destination."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Elusive Predator",
        "summary": "When your Focus makes an attack against you, you gain a +2 bonus to your Evasion against the attack."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Apex Predator",
        "summary": "Before you make an attack roll against your Focus, you can spend a Hope. On a successful attack, you remove a Fear from the GM’s Fear pool."
      }
    ]
  },
  {
    "id": "subclass:rogue:nightwalker",
    "classId": "class:rogue",
    "name": "Nightwalker",
    "summary": "Play the Nightwalker if you want to manipulate shadows to maneuver through the environment.",
    "ruleset": "core",
    "spellcastTrait": "finesse",
    "foundationFeatures": [
      {
        "name": "Shadow Stepper",
        "summary": "You can move from shadow to shadow. When you move into an area of darkness or a shadow cast by another creature or object, you can mark a Stress to disappear from where you are and reappear inside another shadow within Far range. When you reappear, you are Cloaked."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Dark Cloud",
        "summary": "Make a Spellcast Roll (15). On a success, create a temporary dark cloud that covers any area within Close range. Anyone in this cloud can’t see outside of it, and anyone outside of it can’t see in. You’re considered Cloaked from any adversary for whom the cloud blocks line of sight."
      },
      {
        "name": "Adrenaline",
        "summary": "While you're Vulnerable, add your level to your damage rolls."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Fleeting Shadow",
        "summary": "Gain a permanent +1 bonus to your Evasion. You can use your “Shadow Stepper” feature to move within Very Far range."
      },
      {
        "name": "Vanishing Act",
        "summary": "Mark a Stress to become Cloaked at any time. When Cloaked from this feature, you automatically clear the Restrained condition if you have it. You remain Cloaked in this way until you roll with Fear or until your next rest."
      }
    ]
  },
  {
    "id": "subclass:rogue:syndicate",
    "classId": "class:rogue",
    "name": "Syndicate",
    "summary": "Play the Syndicate if you want to have a web of contacts everywhere you go.",
    "ruleset": "core",
    "spellcastTrait": "finesse",
    "foundationFeatures": [
      {
        "name": "Well-Connected",
        "summary": "When you arrive in a prominent town or environment, you know somebody who calls this place home. Give them a name, note how you think they could be useful, and choose one fact from the following list:\n◦They owe me a favor, but they’ll be hard to find.\n◦They’re going to ask for something in exchange.\n◦They’re always in a great deal of trouble.\n◦We used to be together. It’s a long story.\n◦We didn’t part on great terms."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Contacts Everywhere",
        "summary": "Once per session, you can briefly call on a shady contact. Choose one of the following benefits and describe what brought them here to help you in this moment:\n◦They provide 1 handful of gold, a unique tool, or a mundane object that the situation requires.\n◦On your next action roll, their help provides a +3 bonus to the result of your Hope or Fear Die.\n◦The next time you deal damage, they snipe from the shadows, adding 2d8 to your damage roll."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Reliable Backup",
        "summary": "You can use your “Contacts Everywhere” feature three times per session. The following options are added to the list of benefits you can choose from when you use that feature:\n◦When you mark 1 or more Hit Points, they can rush out to shield you, reducing the Hit Points marked by 1.\n◦When you make a Presence Roll in conversation, they back you up. You can roll a d20 as your Hope Die."
      }
    ]
  },
  {
    "id": "subclass:seraph:divine-wielder",
    "classId": "class:seraph",
    "name": "Divine Wielder",
    "summary": "Play the Divine Wielder if you want to dominate the battlefield with a legendary weapon.",
    "ruleset": "core",
    "spellcastTrait": "strength",
    "foundationFeatures": [
      {
        "name": "Spirit Weapon",
        "summary": "When you have an equipped weapon with a range of Melee or Very Close, it can fly from your hand to attack an adversary within Close range and then return to you. You can mark a Stress to target an additional adversary within range with the same attack roll."
      },
      {
        "name": "Sparing Touch",
        "summary": "Once per long rest, touch a creature and clear 2 Hit Points or 2 Stress from them."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Devout",
        "summary": "When you roll your Prayer Dice, you can roll an additional die and discard the lowest result. Additionally, you can use your “Sparing Touch” feature twice instead of once per long rest."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Sacred Resonance",
        "summary": "When you roll damage for your “Spirit Weapon” feature, if any of the die results match, double the value of each matching die. For example, if you roll two 5s, they count as two 10s."
      }
    ]
  },
  {
    "id": "subclass:seraph:winged-sentinel",
    "classId": "class:seraph",
    "name": "Winged Sentinel",
    "summary": "Play the Winged Sentinel if you want to take flight and strike crushing blows from the sky.",
    "ruleset": "core",
    "spellcastTrait": "strength",
    "foundationFeatures": [
      {
        "name": "Wings of Light",
        "summary": "You can fly. While flying, you can do the following:\n• Mark a Stress to pick up and carry another willing creature approximately your size or smaller.\n• Spend a Hope to deal an extra 1d8 damage on a successful attack."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Ethereal Visage",
        "summary": "Your supernatural visage strikes awe and fear. While flying, you have advantage on Presence Rolls. When you succeed with Hope on a Presence Roll, you can remove a Fear from the GM’s Fear pool instead of gaining Hope."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Ascendant",
        "summary": "Gain a permanent +4 bonus to your Severe damage threshold."
      },
      {
        "name": "Power of the Gods",
        "summary": "While flying, you deal an extra 1d12 damage instead of 1d8 from your “Wings of Light” feature."
      }
    ]
  },
  {
    "id": "subclass:sorcerer:elemental-origin",
    "classId": "class:sorcerer",
    "name": "Elemental Origin",
    "summary": "Play the Elemental Origin if you want to channel raw magic to take the shape of a particular element.",
    "ruleset": "core",
    "spellcastTrait": "instinct",
    "foundationFeatures": [
      {
        "name": "Elementalist",
        "summary": "Choose one of the following elements at character creation: air, earth, fire, lightning, water. You can shape this element into harmless effects. Additionally, spend a Hope and describe how your control over this element helps an action roll you’re about to make, then either gain a +2 bonus to the roll or a +3 bonus to the roll’s damage."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Natural Evasion",
        "summary": "You can call forth your element to protect you from harm. When an attack roll against you succeeds, you can mark a Stress and describe how you use your element to defend you. When you do, roll a d6 and add its result to your Evasion against the attack."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Transcendence",
        "summary": "Once per long rest, you can transform into a physical manifestation of your element. When you do, describe your transformation and choose two of the following benefits to gain until your next rest:\n◦+4 bonus to your Severe threshold\n◦+1 bonus to a character trait of your choice\n◦+1 bonus to your Proficiency\n◦+2 bonus to your Evasion"
      }
    ]
  },
  {
    "id": "subclass:sorcerer:primal-origin",
    "classId": "class:sorcerer",
    "name": "Primal Origin",
    "summary": "Play the Primal Origin if you want to extend the versatility of your spells in powerful ways.",
    "ruleset": "core",
    "spellcastTrait": "instinct",
    "foundationFeatures": [
      {
        "name": "Manipulate Magic",
        "summary": "Your primal origin allows you to modify the essence of magic itself. After you cast a spell or make an attack using a weapon that deals magic damage, you can mark a Stress to do one of the following:\n◦Extend the spell or attack’s reach by one range\n◦Gain a +2 bonus to the action roll’s result\n◦Double a damage die of your choice\n◦Hit an additional target within range"
      }
    ],
    "specializationFeatures": [
      {
        "name": "Enchanted Aid",
        "summary": "You can enhance the magic of others with your essence. When you Help an Ally with a Spellcast Roll, you can roll a d8 as your advantage die. Once per long rest, after an ally has made a Spellcast Roll with your help, you can swap the results of their Duality Dice."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Arcane Charge",
        "summary": "You can gather magical energy to enhance your capabilities. When you take magic damage, you become Charged. Alternatively, you can spend 2 Hope to become Charged. When you successfully make an attack that deals magic damage while Charged, you can clear your Charge to either gain a +10 bonus to the damage roll or gain a +3 bonus to the Difficulty of a reaction roll the spell causes the target to make. You stop being Charged at your next long rest."
      }
    ]
  },
  {
    "id": "subclass:warlock:pact-of-the-endless",
    "classId": "class:warlock",
    "name": "Pact of the Endless",
    "summary": "Play the Pact of the Endless if you want to stand strong against enemies and avoid death.",
    "ruleset": "hope-and-fear",
    "spellcastTrait": "presence",
    "foundationFeatures": [
      {
        "name": "Patron’s Mantle",
        "summary": "Spend a Favor to cloak yourself in a terrifying aspect of your Patron that lasts until you take Severe damage or the scene ends. While this effect is active, you gain a bonus to your damage thresholds equal to your tier and have advantage on action rolls to intimidate a target."
      },
      {
        "name": "Deathless Embrace",
        "summary": "Once per rest, spend any number of Favor to roll an equal number of Patron Dice. For each result of 4 or higher, clear a Hit Point."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Harrowing Invocation",
        "summary": "When an adversary targets you or an ally within Very Close range with an attack, you can spend a Favor to give them disadvantage on the roll. If the adversary fails the roll, they must also mark a Stress."
      },
      {
        "name": "Damage Sink",
        "summary": "Once per rest, you can spend a Favor to halve incoming damage."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Dark Aegis",
        "summary": "Once per long rest when you would take damage, you can spend a Favor instead of marking Hit Points."
      },
      {
        "name": "Draining Bane",
        "summary": "When an adversary targets you or an ally within Very Close range with an attack, you can spend a Favor to Drain them. When you do, they must mark a Stress, and you can clear a Stress. While Drained, the target uses a d12 instead of a d20 for attack rolls (including for advantage or disadvantage) until they fail a roll."
      }
    ]
  },
  {
    "id": "subclass:warlock:pact-of-the-wrathful",
    "classId": "class:warlock",
    "name": "Pact of the Wrathful",
    "summary": "Play the Pact of the Wrathful if you want to destroy those who act against you.",
    "ruleset": "hope-and-fear",
    "spellcastTrait": "presence",
    "foundationFeatures": [
      {
        "name": "Patron’s Fury",
        "summary": "Spend a Favor to imbue your attacks with your Patron’s power until you deal Severe damage or the scene ends. When you roll damage while this effect is active, you also roll a number of Patron Dice equal to your tier and add their total to the damage dealt."
      },
      {
        "name": "Deadly Vengeance",
        "summary": "When you mark any number of Hit Points from an attack, you can spend a Favor to roll an equal number of Patron Dice. For each result of 4 or higher, the attacker marks a Hit Point."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Menacing Reach",
        "summary": "Spend a Favor to increase the range of your primary weapon by one step (such as Melee to Very Close or Very Close to Close) to a maximum of Very Far range. This effect ends when you make a successful attack with that weapon."
      },
      {
        "name": "Diminish My Foes",
        "summary": "When you succeed with Hope on an action roll against a target, you can spend any number of Favor to force the target to mark an equal number of Stress."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Fearsome Attack",
        "summary": "Spend a Favor to reroll any number of your damage dice. You can continue spending Favor to use this feature on the same damage roll."
      },
      {
        "name": "Otherworldly Ire",
        "summary": "Once per rest when you take damage, you can spend any number of Favor to roll that many Patron Dice and target a number of creatures within Close range equal to the highest result. Each target must mark a Hit Point."
      }
    ]
  },
  {
    "id": "subclass:warrior:call-of-the-brave",
    "classId": "class:warrior",
    "name": "Call of the Brave",
    "summary": "Play the Call of the Brave if you want to use the might of your enemies to fuel your own power.",
    "ruleset": "core",
    "spellcastTrait": null,
    "foundationFeatures": [
      {
        "name": "Courage",
        "summary": "When you fail a roll with Fear, you gain a Hope."
      },
      {
        "name": "Battle Ritual",
        "summary": "Once per long rest, before you attempt something incredibly dangerous or face off against a foe who clearly outmatches you, describe what ritual you perform or preparations you make. When you do, clear 2 Stress and gain 2 Hope."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Rise to the Challenge",
        "summary": "You are vigilant in the face of mounting danger. While you have 2 or fewer Hit Points unmarked, you can roll a d20 as your Hope Die."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Camaraderie",
        "summary": "Your unwavering bravery is a rallying point for your allies. You can initiate a Tag Team Roll one additional time per session. Additionally, when an ally initiates a Tag Team Roll with you, they only need to spend 2 Hope to do so."
      }
    ]
  },
  {
    "id": "subclass:warrior:call-of-the-slayer",
    "classId": "class:warrior",
    "name": "Call of the Slayer",
    "summary": "Play the Call of the Slayer if you want to strike down adversaries with immense force.",
    "ruleset": "core",
    "spellcastTrait": null,
    "foundationFeatures": [
      {
        "name": "Slayer",
        "summary": "You gain a pool of dice called Slayer Dice. On a roll with Hope, you can place a d6 on this card instead of gaining a Hope, adding the die to the pool. You can store a number of Slayer Dice equal to your Proficiency. When you make an attack roll or damage roll, you can spend any number of these Slayer Dice, rolling them and adding their result to the roll. At the end of each session, clear any unspent Slayer Dice on this card and gain a Hope per die cleared."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Weapon Specialist",
        "summary": "You can wield multiple weapons with dangerous ease. When you succeed on an attack, you can spend a Hope to add one of the damage dice from your secondary weapon to the damage roll. Additionally, once per long rest when you roll your Slayer Dice, reroll any 1s."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Martial Preparation",
        "summary": "You’re an inspirational warrior to all who travel with you. Your party gains access to the Martial Preparation downtime move. To use this move during a rest, describe how you instruct and train with your party. You and each ally who chooses this downtime move gain a d6 Slayer Die. A PC with a Slayer Die can spend it to roll the die and add the result to an attack or damage roll of their choice."
      }
    ]
  },
  {
    "id": "subclass:witch:hedge",
    "classId": "class:witch",
    "name": "Hedge",
    "summary": "Play the Hedge if you want to use your craft to empower yourself and your party.",
    "ruleset": "hope-and-fear",
    "spellcastTrait": "knowledge",
    "foundationFeatures": [
      {
        "name": "Herbal Remedies",
        "summary": "When you or an ally in the scene clears 1 or more Hit Points or Stress as the result of using a consumable, increase the number cleared by 1."
      },
      {
        "name": "Enchanted Talisman",
        "summary": "Once per rest, you can imbue a small item with your protective essence. Spend any number of Hope to place an equal number of tokens on this card. When the person holding the talisman takes damage, spend a token to reduce the number of Hit Points they mark by one. Clear all tokens from this card when you take a rest."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Walk Between Worlds",
        "summary": "During a moment of calm, make a Spellcast Roll (13). Once per rest on a success, you can mark a Stress to step beyond the veil of death and converse with any nearby spirits. Place a number of tokens equal to your Spellcast trait on this card and remove one each time a spirit answers a question. When the last token is removed or at the end of the scene, you return to the Mortal Realm in the same spot you left it."
      },
      {
        "name": "Vexing Malison",
        "summary": "You have advantage on attacks against Hexed creatures."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Circle of Power",
        "summary": "Once per rest, mark a circle on the ground outlining a Very Close area around you, and place a number of tokens equal to your Spellcast trait on this card. While within this circle, you and your allies gain a +2 bonus to damage thresholds, attack rolls, and Evasion. Remove a token each time you or an ally within the circle makes an action roll or evades an attack. This spell lasts until the last token is removed or you exit the circle."
      }
    ]
  },
  {
    "id": "subclass:witch:moon",
    "classId": "class:witch",
    "name": "Moon",
    "summary": "Play the Moon if you want to embody celestial power to amplify your magic.",
    "ruleset": "hope-and-fear",
    "spellcastTrait": "instinct",
    "foundationFeatures": [
      {
        "name": "Night’s Glamour",
        "summary": "Make a Spellcast Roll (13) to Glamour yourself in a bewitching facade. While Glamoured, you have advantage on rolls that leverage your illusory appearance. Additionally, adversaries within Close range must mark a Stress to attack you. Unless you mark a Stress to maintain your Glamour, it drops when you mark a Hit Point or deal damage."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Moonbeam",
        "summary": "Once per session, you can conjure a column of moonlight that illuminates the area within Close range until the end of the scene. While bathed in this moonlight, you and your allies gain a +1 bonus to Spellcast Rolls and can see through illusions."
      },
      {
        "name": "Ire of Pale Light",
        "summary": "When a Hexed creature within Very Far range fails an attack, they must mark a Stress."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Lunar Phases",
        "summary": "At the beginning of each session, roll a d6 and place it on this card. You gain the matching effect until the end of session. Roll Phase Effect 1 New Spend a Hope to negate Minor damage. 2–3 Waxing +2 to damage rolls 4 Full +3 to damage thresholds 5–6 Waning +1 to Evasion Once per rest, you can spend a Hope to increase the value of this die by one. If you increase the value of a 6, it becomes a 1."
      }
    ]
  },
  {
    "id": "subclass:wizard:school-of-knowledge",
    "classId": "class:wizard",
    "name": "School of Knowledge",
    "summary": "Play the School of Knowledge if you want a keen understanding of the world around you.",
    "ruleset": "core",
    "spellcastTrait": "knowledge",
    "foundationFeatures": [
      {
        "name": "Prepared",
        "summary": "Take an additional domain card of your level or lower from a domain you have access to."
      },
      {
        "name": "Adept",
        "summary": "When you Utilize an Experience, you can mark a Stress instead of spending a Hope. If you do, double your Experience modifier for that roll."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Accomplished",
        "summary": "Take an additional domain card of your level or lower from a domain you have access to."
      },
      {
        "name": "Perfect Recall",
        "summary": "Once per rest, when you recall a domain card in your vault, you can reduce its Recall Cost by 1."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Brilliant",
        "summary": "Take an additional domain card of your level or lower from a domain you have access to."
      },
      {
        "name": "Honed Expertise",
        "summary": "When you use an Experience, roll a d6. On a result of 5 or higher, you can use it without spending Hope."
      }
    ]
  },
  {
    "id": "subclass:wizard:school-of-war",
    "classId": "class:wizard",
    "name": "School of War",
    "summary": "Play the School of War if you want to utilize trained magic for violence.",
    "ruleset": "core",
    "spellcastTrait": "knowledge",
    "foundationFeatures": [
      {
        "name": "Battlemage",
        "summary": "You’ve focused your studies on becoming an unconquerable force on the battlefield. Gain an additional Hit Point slot."
      },
      {
        "name": "Face Your Fear",
        "summary": "When you succeed with Fear on an attack roll, you deal an extra 1d10 magic damage."
      }
    ],
    "specializationFeatures": [
      {
        "name": "Conjure Shield",
        "summary": "You can maintain a protective barrier of magic. While you have at least 2 Hope, you add your Proficiency to your Evasion."
      },
      {
        "name": "Fueled by Fear",
        "summary": "The extra magic damage from your “Face Your Fear” feature increases to 2d10."
      }
    ],
    "masteryFeatures": [
      {
        "name": "Thrive in Chaos",
        "summary": "When you succeed on an attack, you can mark a Stress after rolling damage to force the target to mark an additional Hit Point."
      },
      {
        "name": "Have No Fear",
        "summary": "The extra magic damage from your “Face Your Fear” feature increases to 3d10."
      }
    ]
  }
];
