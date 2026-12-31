import type { DaggerheartAdversary } from './types';

/**
 * Adversary stat blocks imported from the Daggerheart SRD 2.0 (2026-08-25).
 * Mechanical text only; see the shared attribution notice for DPCGL terms.
 */
export const DAGGERHEART_ADVERSARIES: DaggerheartAdversary[] = [
  {
    "id": "adversary:acid-burrower",
    "slug": "acid-burrower",
    "name": "Acid Burrower",
    "tier": 1,
    "type": "Solo",
    "newInSrd20": false,
    "difficulty": 14,
    "thresholds": {
      "major": 8,
      "severe": 15
    },
    "hp": 8,
    "stress": 3,
    "attackModifier": "+3",
    "attack": {
      "name": "Claws",
      "range": "Very Close",
      "damage": "1d12+2 phy"
    },
    "intro": "A horse-sized insect with digging claws and acidic blood.",
    "experiences": [
      "Tremor Sense +2"
    ],
    "motives": "Burrow, drag away, feed, reposition",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Burrower can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Action",
        "name": "Earth Eruption",
        "text": "Mark a Stress to have the Burrower burst out of the ground. All creatures within Very Close range must succeed on an Agility Reaction Roll or be knocked over, making them Vulnerable until they next act."
      },
      {
        "kind": "Action",
        "name": "Spit Acid",
        "text": "Make an attack against all targets in front of the Burrower within Close range. Targets the Burrower succeeds against take 2d6 physical damage and must mark an Armor Slot without receiving its benefits (they can still use armor to reduce the damage). If they can’t mark an Armor Slot, they must mark an additional HP and you gain a Fear."
      },
      {
        "kind": "Reaction",
        "name": "Acid Bath",
        "text": "When the Burrower takes Severe damage, all creatures within Close range are bathed in their acidic blood, taking 1d10 physical damage. This splash covers the ground within Very Close range with blood, and all creatures other than the Burrower who move through it take 1d6 physical damage."
      }
    ]
  },
  {
    "id": "adversary:adult-flickerfly",
    "slug": "adult-flickerfly",
    "name": "Adult Flickerfly",
    "tier": 3,
    "type": "Solo",
    "newInSrd20": false,
    "difficulty": 17,
    "thresholds": {
      "major": 20,
      "severe": 35
    },
    "hp": 12,
    "stress": 6,
    "attackModifier": "+3",
    "attack": {
      "name": "Wing Slash",
      "range": "Very Close",
      "damage": "3d20 phy"
    },
    "intro": "A winged insect the size of a large house with iridescent scales and wings that move too fast to track.",
    "experiences": [],
    "motives": "Collect shiny things, hunt, nest, swoop",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (4)",
        "text": "The Flickerfly can be spotlighted up to four times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Never Misses",
        "text": "When the Flickerfly makes an attack, the target’s Evasion is halved against the attack."
      },
      {
        "kind": "Passive",
        "name": "Deadly Flight",
        "text": "While flying, the Flickerfly can move up to Far range instead of Close range before taking an action."
      },
      {
        "kind": "Action",
        "name": "Whirlwind",
        "text": "Spend a Fear to whirl, making an attack against all targets within Very Close range. Targets the Flickerfly succeeds against take 3d8 direct physical damage."
      },
      {
        "kind": "Action",
        "name": "Mind Dance",
        "text": "Mark a Stress to create a magically dazzling display that grapples the minds of nearby foes. All targets within Close range must make an Instinct Reaction Roll. For each target who failed, you gain a Fear and the Flickerfly learns one of the target’s fears."
      },
      {
        "kind": "Reaction",
        "name": "Hallucinatory Breath",
        "text": "Countdown (Loop 1d6). When the Flickerfly takes damage for the first time, activate the countdown. When it triggers, the Flickerfly breathes hallucinatory gas on all targets in front of them up to Far range. Targets must make an Instinct Reaction Roll or be tormented by fearful hallucinations. Targets whose fears are known to the Flickerfly have disadvantage on this roll. Targets who fail lose 2 Hope and take 3d8+3 direct magic damage."
      },
      {
        "kind": "Reaction",
        "name": "Uncanny Reflexes",
        "text": "When the Flickerfly takes damage from an attack within Close range, you can mark a Stress to take half damage."
      }
    ]
  },
  {
    "id": "adversary:ahuizotl",
    "slug": "ahuizotl",
    "name": "Ahuizotl",
    "tier": 1,
    "type": "Skulk",
    "newInSrd20": true,
    "difficulty": 12,
    "thresholds": {
      "major": 5,
      "severe": 9
    },
    "hp": 4,
    "stress": 3,
    "attackModifier": "+2",
    "attack": {
      "name": "Bite",
      "range": "Melee",
      "damage": "1d6+2 phy"
    },
    "intro": "A doglike ambush predator that has a clawed hand on the end of a long prehensile tail and drags victims into rivers to drown them.",
    "experiences": [
      "Stealth +2",
      "Swimming +2"
    ],
    "motives": "Ambush, drown, restrain",
    "features": [
      {
        "kind": "Passive",
        "name": "Aquatic Attacker",
        "text": "When the Ahuizotl attacks from the water, it has advantage on the attack and deals an extra 1d6 damage."
      },
      {
        "kind": "Action",
        "name": "Tail Swat",
        "text": "Mark a Stress to make an attack against a target within Very Close range. On a success, deal 1d8+2 physical damage."
      },
      {
        "kind": "Action",
        "name": "Drag and Bag",
        "text": "Spend a Fear to have the Ahuizotl grab a target within Close range with its tail, pull the target into Melee range, and temporarily Restrain them. The Ahuizotl has advantage on attacks against targets Restrained in this way."
      }
    ]
  },
  {
    "id": "adversary:apprentice-assassin",
    "slug": "apprentice-assassin",
    "name": "Apprentice Assassin",
    "tier": 2,
    "type": "Minion",
    "newInSrd20": false,
    "difficulty": 13,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "-1",
    "attack": {
      "name": "Thrown Dagger",
      "range": "Very Close",
      "damage": "4 phy"
    },
    "intro": "A young trainee eager to prove themselves.",
    "experiences": [
      "Intrusion +2"
    ],
    "motives": "Act reckless, kill, prove their worth, show off",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (6)",
        "text": "The Assassin is defeated when they take any damage. For every 6 damage a PC deals to the Assassin, defeat an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Apprentice Assassins within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 4 physical damage each. Combine this damage."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:arch-necromancer",
    "slug": "arch-necromancer",
    "name": "Arch-Necromancer",
    "tier": 4,
    "type": "Leader",
    "newInSrd20": false,
    "difficulty": 21,
    "thresholds": {
      "major": 33,
      "severe": 66
    },
    "hp": 9,
    "stress": 8,
    "attackModifier": "+6",
    "attack": {
      "name": "Necrotic Blast",
      "range": "Far",
      "damage": "4d12+8 mag"
    },
    "intro": "A decaying mage adorned in dark, tattered robes.",
    "experiences": [
      "Forbidden Knowledge +3",
      "Wisdom of Centuries +3"
    ],
    "motives": "Corrupt, decay, flee to fight another day, resurrect",
    "features": [
      {
        "kind": "Action",
        "name": "Dance of Death",
        "text": "Mark a Stress to spotlight 1d4 allies. Attacks they make while spotlighted in this way deal half damage, or full damage if you spend a Fear."
      },
      {
        "kind": "Action",
        "name": "Beam of Decay",
        "text": "Mark 2 Stress to cause all targets within Far range to make a Strength Reaction Roll. Targets who fail take 2d20+12 magic damage and you gain a Fear. Targets who succeed take half damage. A target who marks 2 or more HP must also mark 2 Stress and becomes Vulnerable until they roll with Hope."
      },
      {
        "kind": "Action",
        "name": "Open the Gates of Death",
        "text": "Spend a Fear to summon a Zombie Legion, which appears at Close range and immediately takes the spotlight."
      },
      {
        "kind": "Reaction",
        "name": "Not Today, My Dears",
        "text": "When the Necromancer has marked 7 or more of their HP, you can spend a Fear to have them teleport away to a safe location to recover. A PC who succeeds on an Instinct Roll can trace the teleportation magic to their destination."
      },
      {
        "kind": "Reaction",
        "name": "Your Life Is Mine",
        "text": "Countdown (Loop 2d6). When the Necromancer has marked 6 or more of their HP, activate the countdown. When it triggers, deal 2d10+6 direct magic damage to a target within Close range. The Necromancer then clears a number of Stress or HP equal to the number of HP marked by the target from this attack."
      }
    ]
  },
  {
    "id": "adversary:archer-guard",
    "slug": "archer-guard",
    "name": "Archer Guard",
    "tier": 1,
    "type": "Ranged",
    "newInSrd20": false,
    "difficulty": 10,
    "thresholds": {
      "major": 4,
      "severe": 8
    },
    "hp": 3,
    "stress": 2,
    "attackModifier": "+1",
    "attack": {
      "name": "Longbow",
      "range": "Far",
      "damage": "1d8+3 phy"
    },
    "intro": "A tall guard bearing a longbow and quiver with arrows fletched in the settlement’s colors.",
    "experiences": [
      "Local Knowledge +3"
    ],
    "motives": "Arrest, close gates, make it through the day, pin down",
    "features": [
      {
        "kind": "Action",
        "name": "Hobbling Shot",
        "text": "Make an attack against a target within Far range. On a success, mark a Stress to deal 1d12+3 physical damage. If the target marks HP from this attack, they have disadvantage on Agility Rolls until they clear at least 1 HP."
      }
    ]
  },
  {
    "id": "adversary:archer-squadron",
    "slug": "archer-squadron",
    "name": "Archer Squadron",
    "tier": 2,
    "type": "Horde (2/HP)",
    "newInSrd20": false,
    "difficulty": 13,
    "thresholds": {
      "major": 8,
      "severe": 16
    },
    "hp": 4,
    "stress": 3,
    "attackModifier": "+0",
    "attack": {
      "name": "Longbow",
      "range": "Far",
      "damage": "2d6+3 phy"
    },
    "intro": "A group of trained archers bearing massive bows.",
    "experiences": [],
    "motives": "Stick together, survive, volley fire",
    "features": [
      {
        "kind": "Passive",
        "name": "Horde (1d6+3)",
        "text": "When the Squadron has marked half or more of their HP, their standard attack deals 1d6+3 physical damage instead."
      },
      {
        "kind": "Action",
        "name": "Focused Volley",
        "text": "Spend a Fear to target a point within Far range. Make an attack with advantage against all targets within Close range of that point. Targets the Squadron succeeds against take 1d10+4 physical damage."
      },
      {
        "kind": "Action",
        "name": "Suppressing Fire",
        "text": "Mark a Stress to target a point within Far range. Until the next roll with Fear, a creature who moves within Close range of that point must make an Agility Reaction Roll. On a failure, they take 2d6+3 physical damage. On a success, they take half damage."
      }
    ],
    "hpNote": "Horde: 2 per HP"
  },
  {
    "id": "adversary:archmage",
    "slug": "archmage",
    "name": "Archmage",
    "tier": 3,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 18,
    "thresholds": {
      "major": 24,
      "severe": 45
    },
    "hp": 5,
    "stress": 8,
    "attackModifier": "+5",
    "attack": {
      "name": "Archmage’s Greatstaff",
      "range": "Far",
      "damage": "3d10 mag"
    },
    "intro": "A seeker of secret knowledge hidden away in a tome-filled tower.",
    "experiences": [
      "Esoterica +4"
    ],
    "motives": "Corrupt, destroy, overwhelm with evil power",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Archmage can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Orbiting Aegis",
        "text": "When the Archmage appears, they conjure six discs of magical energy that orbit around them. Place a d6 Aegis Die on this stat block with the 6 value facing up. When a PC makes a successful attack against the Archmage, roll a d6. If the result is equal to or less than the value of the Aegis Die, tick the Aegis Die down and ignore the damage. A PC can make a Knowledge Roll to tick down the Aegis Die by 1 on a success or by 2 on a success with Hope."
      },
      {
        "kind": "Action",
        "name": "Force Salvo",
        "text": "Spend any number of Fear and roll that many d4s. The Archmage unleashes a number of magical homing force bolts equal to the total result. For each bolt, a creature within Far range marks a HP. The same creature can be targeted by up to three force bolts."
      },
      {
        "kind": "Action",
        "name": "Fireball",
        "text": "Mark any number of Stress to target the same number of PCs within Far range. Each target must succeed on an Agility Reaction Roll or take 4d10 magic damage."
      },
      {
        "kind": "Reaction",
        "name": "Counterspell",
        "text": "When a PC succeeds on a Spellcast Roll, you can spend a Fear to have the Archmage make a reaction roll with a Difficulty equal to the Spellcast Roll’s result. On a success, the PC’s Spellcast Roll fails instead, and you place a token on this stat block. Using this feature again costs additional Fear equal to the number of tokens on this stat block. You can’t Counterspell a critical success."
      }
    ]
  },
  {
    "id": "adversary:assassin-poisoner",
    "slug": "assassin-poisoner",
    "name": "Assassin Poisoner",
    "tier": 2,
    "type": "Skulk",
    "newInSrd20": false,
    "difficulty": 14,
    "thresholds": {
      "major": 8,
      "severe": 16
    },
    "hp": 4,
    "stress": 4,
    "attackModifier": "+3",
    "attack": {
      "name": "Poisoned Throwing Dagger",
      "range": "Close",
      "damage": "2d8+1 phy"
    },
    "intro": "A cunning scoundrel skilled in both poisons and ambushing.",
    "experiences": [
      "Intrusion +2"
    ],
    "motives": "Anticipate, get paid, kill, taint food and water",
    "features": [
      {
        "kind": "Passive",
        "name": "Grindletooth Venom",
        "text": "Targets who mark HP from the Assassin’s attacks are Vulnerable until they clear a HP."
      },
      {
        "kind": "Passive",
        "name": "Out of Nowhere",
        "text": "The Assassin has advantage on attacks if they are Hidden."
      },
      {
        "kind": "Action",
        "name": "Fumigation",
        "text": "Drop a smoke bomb that fills the air within Close range with smoke, Dizzying all targets in this area. Dizzied targets have disadvantage on their next action roll, then clear the condition."
      }
    ]
  },
  {
    "id": "adversary:atototl",
    "slug": "atototl",
    "name": "Atototl",
    "tier": 1,
    "type": "Standard",
    "newInSrd20": true,
    "difficulty": 12,
    "thresholds": {
      "major": 8,
      "severe": 12
    },
    "hp": 5,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Talons",
      "range": "Melee",
      "damage": "1d8+1 phy"
    },
    "intro": "A majestic green water bird that has a ten-foot wingspan and is hunted for the fortune-telling stone inside their stomach.",
    "experiences": [
      "Flight +3",
      "Jungles +3"
    ],
    "motives": "Avoid, escape, misdirect",
    "features": [
      {
        "kind": "Passive",
        "name": "Wind Lord",
        "text": "While the Atototl is flying, attacks against it is made with disadvantage."
      },
      {
        "kind": "Passive",
        "name": "Stone of Omens",
        "text": "Inside the Atototl is a stone that foretells good or ill fortune, depending on its color. A PC who searches the Atototl’s remains finds the stone and makes a fate roll. On an even result, the PC gains Hope equal to half the result, which they can distribute among the PCs however they wish. On an odd result, you gain Fear equal to half the result."
      },
      {
        "kind": "Reaction",
        "name": "Archer’s Bane",
        "text": "When a creature beyond Very Close range would deal damage to the Atototl with a weapon attack, you can spend a Fear to make an attack roll against them. On a success, whirling winds reflect the attack and deal the attacker’s damage back to them."
      }
    ]
  },
  {
    "id": "adversary:banshee",
    "slug": "banshee",
    "name": "Banshee",
    "tier": 2,
    "type": "Skulk",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": {
      "major": 9,
      "severe": 18
    },
    "hp": 5,
    "stress": 3,
    "attackModifier": "+2",
    "attack": {
      "name": "Fingernails",
      "range": "Melee",
      "damage": "2d6+1 mag"
    },
    "intro": "A corrupted fey spirit that haunts the night in the form of a willowy specter wearing a luminous gossamer gown.",
    "experiences": [
      "Vain +3",
      "Wrathful +3"
    ],
    "motives": "Ambush from inside solid objects, frighten to death, mourn life and beauty lost, scream balefully",
    "features": [
      {
        "kind": "Passive",
        "name": "Specter",
        "text": "The Banshee has resistance to physical damage. Mark a Stress to move up to Close range through solid objects."
      },
      {
        "kind": "Passive",
        "name": "Terrifying",
        "text": "When the Banshee makes a successful attack, all PCs within Close range lose a Hope, and you gain a Fear."
      },
      {
        "kind": "Action",
        "name": "Scare Tactic",
        "text": "Up to three times per scene, spend a Fear to have the Banshee teleport up to Very Far range and scare a PC within Melee range. The PC marks 1d4 Stress. If this causes them to mark HP, they also lose a Hope."
      },
      {
        "kind": "Action",
        "name": "Wail of Despair",
        "text": "Mark a Stress to have the Banshee unleash a mournful scream of pain and anguish. Each PC within Close range must make a Presence Reaction Roll. Targets who succeed take 1d12+1 magic damage. Targets who fail take double damage and are knocked back to Close range."
      }
    ]
  },
  {
    "id": "adversary:basilisk",
    "slug": "basilisk",
    "name": "Basilisk",
    "tier": 2,
    "type": "Standard",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": {
      "major": 8,
      "severe": 19
    },
    "hp": 4,
    "stress": 4,
    "attackModifier": "+1",
    "attack": {
      "name": "Jaws & Claws",
      "range": "Melee",
      "damage": "2d6+4 phy"
    },
    "intro": "A six-legged monitor lizard that has the head of a vulture, a spiked backbone, and a petrifying gaze.",
    "experiences": [],
    "motives": "Move slow and steady, savor petrified prey, turn everyone to stone, watch and wait",
    "features": [
      {
        "kind": "Action",
        "name": "Petrify",
        "text": "Spend a Fear to force a PC within Far range to make an Instinct Reaction Roll. On a success, the target marks a Stress. On a failure, the target becomes Stiff. If the target is already Stiff, they become Petrified. While Stiff, the PC must mark a Stress each time they act until they take a rest or the Basilisk is defeated. While Petrified, the PC can’t act. The Petrified condition can be cleared only by applying Basilisk saliva to the target."
      },
      {
        "kind": "Action",
        "name": "CRONCH!",
        "text": "Mark a Stress to have the Basilisk chomp down on a Petrified PC within Melee range. The target must make a death move."
      }
    ]
  },
  {
    "id": "adversary:battle-box",
    "slug": "battle-box",
    "name": "Battle Box",
    "tier": 2,
    "type": "Solo",
    "newInSrd20": false,
    "difficulty": 15,
    "thresholds": {
      "major": 10,
      "severe": 20
    },
    "hp": 8,
    "stress": 6,
    "attackModifier": "+2",
    "attack": {
      "name": "Slam",
      "range": "Melee",
      "damage": "2d6+3 phy"
    },
    "intro": "A cube-shaped construct with a different rune on each of their six sides.",
    "experiences": [
      "Camouflage +2"
    ],
    "motives": "Change tactics, trample foes, wait in disguise",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (2)",
        "text": "The Box can be spotlighted up to two times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Action",
        "name": "Randomized Tactics",
        "text": "Mark a Stress and roll a d6. The Box uses the corresponding move:"
      },
      {
        "kind": "Reaction",
        "name": "Overcharge",
        "text": "Before rolling damage for the Box’s attack, you can mark a Stress to add a d6 to the damage roll. Additionally, you gain a Fear."
      },
      {
        "kind": "Reaction",
        "name": "Death Quake",
        "text": "When the Box marks their last HP, the magic powering them ruptures in an explosion of force. All targets within Close range must succeed on an Instinct Reaction Roll or take 2d8+1 magic damage."
      }
    ]
  },
  {
    "id": "adversary:bear",
    "slug": "bear",
    "name": "Bear",
    "tier": 1,
    "type": "Bruiser",
    "newInSrd20": false,
    "difficulty": 14,
    "thresholds": {
      "major": 9,
      "severe": 17
    },
    "hp": 7,
    "stress": 2,
    "attackModifier": "+1",
    "attack": {
      "name": "Claws",
      "range": "Melee",
      "damage": "1d8+3 phy"
    },
    "intro": "A large bear with thick fur and powerful claws.",
    "experiences": [
      "Ambusher +3",
      "Keen Senses +2"
    ],
    "motives": "Climb, defend territory, pummel, track",
    "features": [
      {
        "kind": "Passive",
        "name": "Overwhelming Force",
        "text": "Targets who mark HP from the Bear’s standard attack are knocked back to Very Close range."
      },
      {
        "kind": "Action",
        "name": "Bite",
        "text": "Mark a Stress to make an attack against a target within Melee range. On a success, deal 3d4+10 physical damage and the target is Restrained until they break free with a successful Strength Roll."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Bear makes a successful attack against a PC, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:berserker-alpha",
    "slug": "berserker-alpha",
    "name": "Berserker Alpha",
    "tier": 2,
    "type": "Leader",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": {
      "major": 13,
      "severe": 26
    },
    "hp": 6,
    "stress": 4,
    "attackModifier": "+3",
    "attack": {
      "name": "Tooth & Claw",
      "range": "Melee",
      "damage": "2d10+2 phy"
    },
    "intro": "A veteran commander who quaffs magic elixirs to change into a beast and lead their packmates on a hunt.",
    "experiences": [
      "Hunt +3",
      "Keen Senses +2"
    ],
    "motives": "Embrace the change, howl at the moon, lead the pack, run down enemies",
    "features": [
      {
        "kind": "Passive",
        "name": "Pack Fury",
        "text": "The Alpha gains a +1 bonus to their attack rolls for each ally within Very Close range of their attack’s target."
      },
      {
        "kind": "Action",
        "name": "Bark at the Moon",
        "text": "Once per scene, spend a Fear to have each ally within Close range of the Alpha clear a HP and a Stress."
      },
      {
        "kind": "Reaction",
        "name": "Berserker Rage",
        "text": "The first time in a scene the Alpha marks their last Stress, they gain a +6 bonus to damage rolls."
      }
    ]
  },
  {
    "id": "adversary:berserker-initiate",
    "slug": "berserker-initiate",
    "name": "Berserker Initiate",
    "tier": 2,
    "type": "Standard",
    "newInSrd20": true,
    "difficulty": 13,
    "thresholds": {
      "major": 9,
      "severe": 18
    },
    "hp": 4,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Tooth & Claw",
      "range": "Melee",
      "damage": "2d10 phy"
    },
    "intro": "A raging warrior who imbibes ritualistic concoctions to enhance their form with aspects of a predatory beast.",
    "experiences": [
      "Hunt +3"
    ],
    "motives": "Coordinate with packmates, dance around the fire, howl at the moon",
    "features": [
      {
        "kind": "Passive",
        "name": "Pack Fury",
        "text": "The Initiate gains a +1 bonus to their attack rolls for each ally within Very Close range of their attack’s target."
      },
      {
        "kind": "Reaction",
        "name": "Berserker Rage",
        "text": "The first time in a scene the Initiate marks their last Stress, they gain a +4 bonus to damage rolls."
      }
    ]
  },
  {
    "id": "adversary:bladed-guard",
    "slug": "bladed-guard",
    "name": "Bladed Guard",
    "tier": 1,
    "type": "Standard",
    "newInSrd20": false,
    "difficulty": 12,
    "thresholds": {
      "major": 5,
      "severe": 9
    },
    "hp": 5,
    "stress": 2,
    "attackModifier": "+1",
    "attack": {
      "name": "Longsword",
      "range": "Melee",
      "damage": "1d6+1 phy"
    },
    "intro": "An armored guard bearing a sword and shield painted in the settlement’s colors.",
    "experiences": [
      "Local Knowledge +3"
    ],
    "motives": "Arrest, close gates, make it through the day, pin down",
    "features": [
      {
        "kind": "Passive",
        "name": "Shield Wall",
        "text": "A creature who tries to move within Very Close range of the Guard must succeed on an Agility Roll. If additional Bladed Guards are standing in a line alongside the first, and each is within Melee range of another guard in the line, the Difficulty increases by the total number of guards in that line."
      },
      {
        "kind": "Action",
        "name": "Detain",
        "text": "Make an attack against a target within Very Close range. On a success, mark a Stress to Restrain the target until they break free with a successful attack, Finesse Roll, or Strength Roll."
      }
    ]
  },
  {
    "id": "adversary:brawny-zombie",
    "slug": "brawny-zombie",
    "name": "Brawny Zombie",
    "tier": 1,
    "type": "Bruiser",
    "newInSrd20": false,
    "difficulty": 10,
    "thresholds": {
      "major": 8,
      "severe": 15
    },
    "hp": 7,
    "stress": 4,
    "attackModifier": "+2",
    "attack": {
      "name": "Slam",
      "range": "Very Close",
      "damage": "1d12+3 phy"
    },
    "intro": "A large corpse, decay-bloated and angry.",
    "experiences": [
      "Collateral Damage +2",
      "Throw +4"
    ],
    "motives": "Crush, destroy, hail debris, slam",
    "features": [
      {
        "kind": "Passive",
        "name": "Slow",
        "text": "When you spotlight the Zombie and they don’t have a token on their stat block, they can’t act yet. Place a token on their stat block and describe what they’re preparing to do. When you spotlight the Zombie and they have a token on their stat block, clear the token and they can act."
      },
      {
        "kind": "Action",
        "name": "Rend Asunder",
        "text": "Make a standard attack with advantage against a target the Zombie has Restrained. On a success, the attack deals direct damage."
      },
      {
        "kind": "Reaction",
        "name": "Rip and Tear",
        "text": "When the Zombies makes a successful standard attack, you can mark a Stress to temporarily Restrain the target and force them to mark 2 Stress."
      }
    ]
  },
  {
    "id": "adversary:bugboar",
    "slug": "bugboar",
    "name": "Bugboar",
    "tier": 1,
    "type": "Bruiser",
    "newInSrd20": true,
    "difficulty": 13,
    "thresholds": {
      "major": 8,
      "severe": 15
    },
    "hp": 5,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Spiked Mace",
      "range": "Very Close",
      "damage": "1d8+6 phy"
    },
    "intro": "A large bipedal creature that has a tusked snout and coarse fur.",
    "experiences": [
      "Traps +3"
    ],
    "motives": "Ambush, bully, seek carnage and shiny things",
    "features": [
      {
        "kind": "Passive",
        "name": "Surprise!",
        "text": "If the Bugboar makes its first attack in a scene before it’s marked HP or Stress, it has advantage on the attack and deals an extra 1d8 damage."
      },
      {
        "kind": "Reaction",
        "name": "Brutal",
        "text": "When the Bugboar makes a successful standard attack, you can mark a Stress to deal an extra 1d6 damage."
      },
      {
        "kind": "Reaction",
        "name": "Warheart",
        "text": "When a condition would be imposed on the Bugboar, you can spend a Fear to negate it."
      }
    ]
  },
  {
    "id": "adversary:catrin",
    "slug": "catrin",
    "name": "Catrin",
    "tier": 3,
    "type": "Social",
    "newInSrd20": true,
    "difficulty": 17,
    "thresholds": {
      "major": 20,
      "severe": 32
    },
    "hp": 5,
    "stress": 6,
    "attackModifier": "+3",
    "attack": {
      "name": "Spirit Flame",
      "range": "Far",
      "damage": "3d8+5 mag"
    },
    "intro": "A lavishly adorned skeleton that has an endless appetite for gold.",
    "experiences": [
      "Opulence +2",
      "Storyteller +2"
    ],
    "motives": "Dominate the conversation, seek attention, steal everything",
    "features": [
      {
        "kind": "Passive",
        "name": "Attracted to Wealth",
        "text": "PCs carrying at least a bag of gold gain advantage on Presence Rolls made to influence the Catrin."
      },
      {
        "kind": "Action",
        "name": "The Weight of Opulence",
        "text": "Spend a Fear to turn the Catrin’s gaze toward the PC carrying the most gold. The target must succeed on an Instinct Reaction Roll or lose a Hope for each bag of gold they’re carrying. If the PC loses their last Hope or has no Hope to lose, they mark Stress instead."
      },
      {
        "kind": "Reaction",
        "name": "Expensive Failure",
        "text": "When a PC within Melee range fails an action roll, you can mark a Stress to have the Catrin brazenly steal a handful of gold from them."
      }
    ]
  },
  {
    "id": "adversary:cave-ogre",
    "slug": "cave-ogre",
    "name": "Cave Ogre",
    "tier": 1,
    "type": "Solo",
    "newInSrd20": false,
    "difficulty": 13,
    "thresholds": {
      "major": 8,
      "severe": 15
    },
    "hp": 8,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Club",
      "range": "Very Close",
      "damage": "1d10+2 phy"
    },
    "intro": "A massive humanoid who sees all sapient life as food.",
    "experiences": [
      "Throw +2"
    ],
    "motives": "Bite off heads, feast, rip limbs, stomp, throw enemies",
    "features": [
      {
        "kind": "Passive",
        "name": "Ramp Up",
        "text": "You must spend a Fear to spotlight the Ogre. While spotlighted, they can make their standard attack against all targets within range."
      },
      {
        "kind": "Passive",
        "name": "Bone Breaker",
        "text": "The Ogre’s attacks deal direct damage."
      },
      {
        "kind": "Action",
        "name": "Hail of Boulders",
        "text": "Mark a Stress to pick up heavy objects and throw them at all targets in front of the Ogre within Far range. Make an attack against these targets. Targets the Ogre succeeds against take 1d10+2 physical damage. If they succeed against more than one target, you gain a Fear."
      },
      {
        "kind": "Reaction",
        "name": "Rampaging Fury",
        "text": "When the Ogre marks 2 or more HP, they can rampage. Move the Ogre to a point within Close range and deal 2d6+3 direct physical damage to all targets in their path."
      }
    ]
  },
  {
    "id": "adversary:centaur-warden",
    "slug": "centaur-warden",
    "name": "Centaur Warden",
    "tier": 2,
    "type": "Ranged",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": {
      "major": 10,
      "severe": 19
    },
    "hp": 5,
    "stress": 3,
    "attackModifier": "+2",
    "attack": {
      "name": "Recurved Bow",
      "range": "Far",
      "damage": "2d8+4 phy"
    },
    "intro": "A half-human, half-horse guardian who patrols the borders of idyllic lands uncorrupted by the touch of civilization.",
    "experiences": [
      "Nature +2",
      "Philosophy +2"
    ],
    "motives": "Live in harmony with nature, protect the wilderness, use mobility and distance to drive offintruders",
    "features": [
      {
        "kind": "Passive",
        "name": "Flanking Maneuver",
        "text": "When the Warden makes a standard attack against a target within Melee range of one or more of the Warden’s allies, the Warden gains a +2 bonus to the attack roll."
      },
      {
        "kind": "Action",
        "name": "Eye of the Sage",
        "text": "Mark a Stress to make a standard attack. The Warden has advantage on the attack roll and critically succeeds on a roll of 19–20."
      },
      {
        "kind": "Action",
        "name": "Trample",
        "text": "Spend a Fear to have the Warden gallop up to Far range in a straight line. Each target in their path must make an Agility Reaction Roll. Targets who succeed take 1d6+2 physical damage. Targets who fail take double damage and must mark a Stress."
      },
      {
        "kind": "Reaction",
        "name": "Quick Volley",
        "text": "When the Warden makes a standard attack, you can mark any number of Stress to target an equal number of additional creatures within range."
      }
    ]
  },
  {
    "id": "adversary:cephilith-abomination",
    "slug": "cephilith-abomination",
    "name": "Cephilith Abomination",
    "tier": 4,
    "type": "Bruiser",
    "newInSrd20": true,
    "difficulty": 19,
    "thresholds": {
      "major": 35,
      "severe": 70
    },
    "hp": 7,
    "stress": 5,
    "attackModifier": "+4",
    "attack": {
      "name": "Meaty Fists",
      "range": "Melee",
      "damage": "4d10+10 phy"
    },
    "intro": "A lumbering, bog-grown frog beast that has tadpolelike leeches visibly wriggling underneath their translucent skin.",
    "experiences": [
      "Brute +3"
    ],
    "motives": "Do the heavy lifting, leap menacingly, move surprisingly fast, smash and grab",
    "features": [
      {
        "kind": "Passive",
        "name": "Toxic Skin",
        "text": "A PC who comes into physical contact with the Abomination must roll a d6. On a result of 3 or lower, the PC must mark an Armor Slot or 2 HP."
      },
      {
        "kind": "Action",
        "name": "Bear Hug",
        "text": "Mark a Stress to make a standard attack against a target within Melee range. On a success, the target takes standard damage and is Grappled until they escape with a successful Strength Roll. While Grappled, the target is Vulnerable and Restrained."
      },
      {
        "kind": "Action",
        "name": "Crunch!",
        "text": "Spend a Fear to deal 4d12 direct physical damage to a creature Grappled by the Abomination."
      },
      {
        "kind": "Action",
        "name": "Tongue Attack",
        "text": "Spend a Fear to have the Abomination pull a target within Far range into Melee range, then immediately spotlight the Abomination again."
      },
      {
        "kind": "Reaction",
        "name": "Burrowing Leechpoles",
        "text": "When the Abomination takes Major or greater damage, their skin erupts in an explosion of subcutaneous wrigglers. Each PC within Close range must make an Agility Reaction Roll. Targets who fail are covered in 2d4 leechpoles, which burrow under their skin. Until the leechpoles are dug out with a successful Finesse Roll (21), any damage the target takes gains a +1 bonus for each leechpole under their skin."
      }
    ]
  },
  {
    "id": "adversary:cephilith-hatchling",
    "slug": "cephilith-hatchling",
    "name": "Cephilith Hatchling",
    "tier": 4,
    "type": "Minion",
    "newInSrd20": true,
    "difficulty": 18,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "+3",
    "attack": {
      "name": "Barbed Suckers",
      "range": "Melee",
      "damage": "9 phy"
    },
    "intro": "A squidlike parasite that latches onto their prey’s skull, bathing the victim’s brain in extradimensional neurotoxins.",
    "experiences": [
      "Psychic +2"
    ],
    "motives": "Climb, feed, hatch, numb, scuttle",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (12)",
        "text": "The Hatchling is defeated when they take any damage. For every 12 damage a PC deals to the Hatchling, the PC defeats an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Comatize",
        "text": "Spend a Fear to have the Hatchling latch onto the head of a PC within Melee range. The PC must mark a Stress as the Hatchling injects the PC’s brain with psycho-chemicals, and they must mark an additional Stress each time any PC fails a roll with Fear. The PC can remove the Hatchling by spending a number of Hope equal to the number of Stress they have marked. If a PC marks their last Stress while the Hatchling is latched on, the PC must make a death move. If the PC dies, you can spend a Fear to resurrect them as a Cephilith Novitiate."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Cephilith Hatchlings within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 9 physical damage each. Combine this damage."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:cephilith-novitiate",
    "slug": "cephilith-novitiate",
    "name": "Cephilith Novitiate",
    "tier": 4,
    "type": "Minion",
    "newInSrd20": true,
    "difficulty": 16,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "+2",
    "attack": {
      "name": "Eldritch Might",
      "range": "Melee",
      "damage": "12 phy"
    },
    "intro": "A luminary of the Mortal Realm who has given their mind to extradimensional entities in exchange for eldritch abilities.",
    "experiences": [
      "Visions +2"
    ],
    "motives": "Help others see the Truth, make way for It, seek forbidden knowledge",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (12)",
        "text": "The Novitiate is defeated when they take any damage. For every 12 damage a PC deals to the Novitiate, the PC defeats an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Cephilith Novitiates within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 12 physical damage each. Combine this damage."
      },
      {
        "kind": "Action",
        "name": "Sacrifice Self",
        "text": "Spend a Fear to have the Novitiate charge at a target within Far range and melt into them. Deal 12 direct magic damage to the target and defeat the Novitiate."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:cephilith-priest",
    "slug": "cephilith-priest",
    "name": "Cephilith Priest",
    "tier": 4,
    "type": "Leader",
    "newInSrd20": true,
    "difficulty": 20,
    "thresholds": {
      "major": 37,
      "severe": 70
    },
    "hp": 7,
    "stress": 5,
    "attackModifier": "+8",
    "attack": {
      "name": "Psychic Strike",
      "range": "Far",
      "damage": "4d10+10 mag"
    },
    "intro": "A perpetually moist, faceless humanoid from the Outer Realms who has elongated fingers and translucent skin, under which one can see wriggling worms.",
    "experiences": [
      "Outer Realms +4"
    ],
    "motives": "Break the unbelievers’ minds, prepare this world for the Cephilith Titan’s arrival, sing its praises",
    "features": [
      {
        "kind": "Action",
        "name": "Psychic Blast",
        "text": "Spend a Fear to choose up to three PCs within Close range and force them to make a Knowledge Reaction Roll. Targets who succeed take 2d10+5 direct magic damage. Targets who fail take 4d10+10 direct magic damage and are Vulnerable until spotlighted."
      },
      {
        "kind": "Action",
        "name": "Cerebral Incursion",
        "text": "Spend a Fear to choose a Vulnerable target within Melee range. The Priest grabs the target and inserts their elongated fingers into the target’s ears, nose, and mouth. The target must succeed on a Strength Reaction Roll or mark 1d6 Stress, and the Priest clears an equal number of Stress."
      },
      {
        "kind": "Reaction",
        "name": "Telekinetic Grasp",
        "text": "When the Priest makes a successful standard attack against a PC, you can mark a Stress to Restrain the target until they spend a Hope."
      }
    ]
  },
  {
    "id": "adversary:cephilith-titan",
    "slug": "cephilith-titan",
    "name": "Cephilith Titan",
    "tier": 4,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 20,
    "thresholds": {
      "major": 38,
      "severe": 68
    },
    "hp": 10,
    "stress": 10,
    "attackModifier": "+8",
    "attack": {
      "name": "Pseudoclaw",
      "range": "Close",
      "damage": "4d8+10 mag"
    },
    "intro": "A transdimensional entity in the form of an impossibly large, winged humanoid with an octopus-shaped head and rows of glowing eyes.",
    "experiences": [
      "Chaos +5",
      "Psychic +5"
    ],
    "motives": "Call and consume followers, corrupt reality, invade the Mortal Realm, spew forth chaos",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (X)",
        "text": "The Titan can be spotlighted up to X times per GM turn, where X equals the number of PCs in the scene. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Terrifying",
        "text": "When the Titan makes a successful attack, all PCs within Close range lose a Hope, and you gain a Fear."
      },
      {
        "kind": "Passive",
        "name": "Merely a Projection",
        "text": "The Titan appears in the Mortal Realm as a psychic projection approximating their true form. They have immunity to physical damage and resistance to magic damage."
      },
      {
        "kind": "Action",
        "name": "Psychic Scream",
        "text": "Spend a Fear to have the Titan unleash a mind-shattering onslaught of nightmarish visions from the Outer Realms. Each PC within Far range must make an Instinct Reaction Roll (22). Targets who fail take 4d12 direct magic damage. Targets who succeed must mark a Stress."
      },
      {
        "kind": "Action",
        "name": "Summon Worshippers",
        "text": "Spend a Fear to summon 1d4 Cephilith Abominations, which appear within Far range, then choose one to immediately spotlight."
      }
    ]
  },
  {
    "id": "adversary:chaos-skull",
    "slug": "chaos-skull",
    "name": "Chaos Skull",
    "tier": 2,
    "type": "Ranged",
    "newInSrd20": false,
    "difficulty": 15,
    "thresholds": {
      "major": 8,
      "severe": 16
    },
    "hp": 5,
    "stress": 4,
    "attackModifier": "+2",
    "attack": {
      "name": "Energy Blast",
      "range": "Close",
      "damage": "2d8+3 mag"
    },
    "intro": "A floating humanoid skull animated by scintillating magic.",
    "experiences": [],
    "motives": "Cackle, consume magic, serve creator",
    "features": [
      {
        "kind": "Passive",
        "name": "Levitation",
        "text": "The Skull levitates several feet off the ground and can’t be Restrained."
      },
      {
        "kind": "Passive",
        "name": "Wards",
        "text": "The Skull is resistant to magic damage."
      },
      {
        "kind": "Action",
        "name": "Magic Burst",
        "text": "Mark a Stress to make an attack against all targets within Close range. Targets the Skull succeeds against take 2d6+4 magic damage."
      },
      {
        "kind": "Action",
        "name": "Siphon Magic",
        "text": "Spend a Fear to make an attack against a PC with a Spellcast trait within Very Close range. On a success, the target marks 1d4 Stress and the Skull clears that many Stress. Additionally, on a success, the Skull can immediately be spotlighted again."
      }
    ]
  },
  {
    "id": "adversary:chicken-foot-hut",
    "slug": "chicken-foot-hut",
    "name": "Chicken-Foot Hut",
    "tier": 2,
    "type": "Bruiser",
    "newInSrd20": true,
    "difficulty": 16,
    "thresholds": {
      "major": 14,
      "severe": 27
    },
    "hp": 8,
    "stress": 2,
    "attackModifier": "+2",
    "attack": {
      "name": "Clawed Feet",
      "range": "Very Close",
      "damage": "2d10+3 phy"
    },
    "intro": "A tall wooden shack that moves around on giant chicken legs.",
    "experiences": [
      "Forests +2"
    ],
    "motives": "Claw, protect master, run and jump, trample",
    "features": [
      {
        "kind": "Passive",
        "name": "Fast",
        "text": "The Hut can move up to Far range when spotlighted."
      },
      {
        "kind": "Action",
        "name": "Double Strike",
        "text": "Mark a Stress to make two standard attacks. If both attacks succeed against the same target, combine the damage."
      },
      {
        "kind": "Reaction",
        "name": "Pin",
        "text": "When the Hut makes a successful standard attack, you can mark a Stress to temporarily Restrain the target. The Hut drags the Restrained target when it moves."
      }
    ]
  },
  {
    "id": "adversary:chimera",
    "slug": "chimera",
    "name": "Chimera",
    "tier": 3,
    "type": "Bruiser",
    "newInSrd20": true,
    "difficulty": 17,
    "thresholds": {
      "major": 22,
      "severe": 40
    },
    "hp": 9,
    "stress": 5,
    "attackModifier": "+5",
    "attack": {
      "name": "Claws",
      "range": "Melee",
      "damage": "3d12 phy"
    },
    "intro": "A giant fire-breathing monster that has a lion’s head, a goat’s body, and a serpent’s tail.",
    "experiences": [
      "Predator +3"
    ],
    "motives": "Play with food, prowl territory, slay cattle",
    "features": [
      {
        "kind": "Passive",
        "name": "Rending Jaws",
        "text": "When the Chimera makes a successful attack against a PC, the target must mark 2 Armor Slots to reduce the severity by one threshold."
      },
      {
        "kind": "Action",
        "name": "Double Claw",
        "text": "Mark a Stress to make two standard attacks. If both attacks succeed against the same target, combine the damage."
      },
      {
        "kind": "Action",
        "name": "Breath of Fire",
        "text": "Spend a Fear to target up to three PCs in front of the Chimera within Close range. Each target must make an Agility Reaction Roll (20). Targets who fail take 3d12 magic damage. Targets who succeed must choose to mark either an Armor Slot or a Stress."
      },
      {
        "kind": "Reaction",
        "name": "Serpent Strike",
        "text": "When a PC within Close range targets the Chimera with an attack, you can mark a Stress to attack the PC first. On a success, deal 4d4+10 physical damage and Poison them until their next rest or they succeed on a Knowledge Roll (20). While Poisoned, the target must roll a d6 before they make an action roll. On a result of 3 or lower, they must mark a Stress."
      }
    ]
  },
  {
    "id": "adversary:cipactli",
    "slug": "cipactli",
    "name": "Cipactli",
    "tier": 4,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 20,
    "thresholds": {
      "major": 35,
      "severe": 60
    },
    "hp": 8,
    "stress": 5,
    "attackModifier": "+8",
    "attack": {
      "name": "Bite",
      "range": "Close",
      "damage": "4d8+12 phy"
    },
    "intro": "A gargantuan crocodile that has a body covered in a patchwork of fish scales, toad skin, and dozens of hungry mouths.",
    "experiences": [
      "Hungry +3",
      "Primordial +3"
    ],
    "motives": "Consume, reshape the land, trample",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Cipactli can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight it."
      },
      {
        "kind": "Action",
        "name": "Many Mouths",
        "text": "Mark a Stress to make a standard attack against all targets within Very Close range. Targets the Cipactli succeeds against must also mark a Stress."
      },
      {
        "kind": "Action",
        "name": "Frenzied Feeding",
        "text": "Spend a Fear to force all PCs within Close range to succeed on an Instinct Reaction Roll or take 4d6 direct physical damage. The Cipactli clears a HP for each creature who took Severe damage from this attack."
      },
      {
        "kind": "Action",
        "name": "Quaking Footfalls",
        "text": "Mark a Stress to force each PC within Far range to make an Agility Reaction Roll. Targets who fail must mark 2 Stress and are Vulnerable until they take damage. Targets who succeed must mark a Stress."
      },
      {
        "kind": "Reaction",
        "name": "Lifeblooded",
        "text": "When the Cipactli takes Severe damage, its blood splashes to the ground and instantly erupts into a jungle. All creatures within Close range are temporarily Restrained."
      },
      {
        "kind": "Reaction",
        "name": "Verdant Explosion",
        "text": "When the Cipactli marks its last HP, its body erupts into dense vegetation that overtakes the landscape."
      }
    ]
  },
  {
    "id": "adversary:cloud-titan",
    "slug": "cloud-titan",
    "name": "Cloud Titan",
    "tier": 4,
    "type": "Social",
    "newInSrd20": true,
    "difficulty": 18,
    "thresholds": {
      "major": 26,
      "severe": 42
    },
    "hp": 6,
    "stress": 5,
    "attackModifier": "+3",
    "attack": {
      "name": "Bejeweled Blade",
      "range": "Very Close",
      "damage": "4d6+8 phy"
    },
    "intro": "A devastatingly attractive, blue-skinned goliath dressed in the finest silks and dripping with jewelry. They luxuriate in the finer things and dwell in a sky palace filled with treasure.",
    "experiences": [
      "Luxury +3",
      "Nobility +3"
    ],
    "motives": "Acquire rare and valuable things, celebrate beauty, never pass up an interesting wager",
    "features": [
      {
        "kind": "Action",
        "name": "Lightning Strike",
        "text": "Mark a Stress to make an attack against a target within Far range. On a success, deal 4d10+14 magic damage and roll a d6. On a result of 4 or higher, the lightning bounces, and the Titan makes this attack against a different target within Very Close range of the previous target. Each time the lightning bounces, decrease the damage it deals by 1d10."
      },
      {
        "kind": "Action",
        "name": "Mist Weaver",
        "text": "Spend a Fear and choose a point within Far range. The Titan conjures a thick fog over the area within Close range of that point. The Titan is Hidden to enemies within and on the other side of the fog and has advantage on attacks against creatures inside it. The fog lasts until the Titan marks HP."
      },
      {
        "kind": "Action",
        "name": "Nebulous Transformation",
        "text": "Mark a Stress to have the Titan transform into a misty cloud that fills a Very Close area. While in this form, the Titan takes double magic damage and has immunity to physical damage. This form lasts until the Titan chooses to drop out of it or takes Severe damage."
      },
      {
        "kind": "Action",
        "name": "Unleash the Menagerie",
        "text": "Once per scene, mark any number of Stress to summon an equal number of Griffins, which appear at Close range."
      },
      {
        "kind": "Action",
        "name": "Wind Worker",
        "text": "Spend a Fear to have the Titan blast wind at a target within Close range. The target takes 4d6+8 physical damage and is pushed back to Far range from their current position."
      },
      {
        "kind": "Reaction",
        "name": "Double or Nothing",
        "text": "When you would gain a Fear from an attack against the Titan, you can roll a d6. On an odd result, you don’t gain the Fear. On an even result, you gain 2 Fear instead of 1."
      }
    ]
  },
  {
    "id": "adversary:common-ruffian",
    "slug": "common-ruffian",
    "name": "Common Ruffian",
    "tier": 1,
    "type": "Standard",
    "newInSrd20": true,
    "difficulty": 12,
    "thresholds": {
      "major": 6,
      "severe": 10
    },
    "hp": 4,
    "stress": 4,
    "attackModifier": "+0",
    "attack": {
      "name": "Improvised Weapon",
      "range": "Melee",
      "damage": "1d8 phy"
    },
    "intro": "A local laborer or artisan pushed by circumstances to assail others.",
    "experiences": [
      "Desperate +3"
    ],
    "motives": "Do violence, seek security and survival",
    "features": [
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Ruffians within Close range of them. The Ruffians move into Melee range of the target and make one shared attack roll. On a success, they deal 1d8 physical damage each. Combine this damage."
      },
      {
        "kind": "Reaction",
        "name": "Survival Instinct",
        "text": "When the Ruffi an marks half their HP, roll a d6. On a result of 4 or higher, the Ruffi an flees the scene. Otherwise, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:conscript",
    "slug": "conscript",
    "name": "Conscript",
    "tier": 2,
    "type": "Minion",
    "newInSrd20": false,
    "difficulty": 12,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "+0",
    "attack": {
      "name": "Spears",
      "range": "Very Close",
      "damage": "6 phy"
    },
    "intro": "A poorly trained civilian pressed into war.",
    "experiences": [],
    "motives": "Follow orders, gang up, survive",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (6)",
        "text": "The Conscript is defeated when they take any damage. For every 6 damage a PC deals to the Conscript, defeat an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Conscripts within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 6 physical damage each. Combine this damage."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:construct",
    "slug": "construct",
    "name": "Construct",
    "tier": 1,
    "type": "Solo",
    "newInSrd20": false,
    "difficulty": 13,
    "thresholds": {
      "major": 7,
      "severe": 15
    },
    "hp": 9,
    "stress": 4,
    "attackModifier": "+4",
    "attack": {
      "name": "Fist Slam",
      "range": "Melee",
      "damage": "1d20 phy"
    },
    "intro": "A roughly humanoid being of stone and steel, assembled and animated by magic.",
    "experiences": [],
    "motives": "Destroy environment, serve creator, smash target, trample groups",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (2)",
        "text": "The Construct can be spotlighted up to two times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Weak Structure",
        "text": "When the Construct marks HP from physical damage, they must mark an additional HP."
      },
      {
        "kind": "Action",
        "name": "Trample",
        "text": "Mark a Stress to make an attack against all targets in the Construct’s path when they move. Targets the Construct succeeds against take 1d8 physical damage."
      },
      {
        "kind": "Reaction",
        "name": "Overload",
        "text": "Before rolling damage for the Construct’s attack, you can mark a Stress to gain a +10 bonus to the damage roll. The Construct can then take the spotlight again."
      },
      {
        "kind": "Reaction",
        "name": "Death Quake",
        "text": "When the Construct marks their last HP, the magic powering them ruptures in an explosion of force. Make an attack with advantage against all targets within Very Close range. Targets the Construct succeeds against take 1d12+2 magic damage."
      }
    ]
  },
  {
    "id": "adversary:courtesan",
    "slug": "courtesan",
    "name": "Courtesan",
    "tier": 2,
    "type": "Social",
    "newInSrd20": false,
    "difficulty": 13,
    "thresholds": {
      "major": 7,
      "severe": 13
    },
    "hp": 3,
    "stress": 4,
    "attackModifier": "-3",
    "attack": {
      "name": "Dagger",
      "range": "Melee",
      "damage": "1d4+3 phy"
    },
    "intro": "An accomplished manipulator and master of the social arts.",
    "experiences": [
      "Manipulation +3",
      "Socialite +3"
    ],
    "motives": "Entice, maneuver, secure patrons",
    "features": [
      {
        "kind": "Reaction",
        "name": "Searing Glance",
        "text": "When a PC within Close range makes a Presence Roll, you can mark a Stress to cast a gaze toward the aftermath. On the target’s failure, they must mark 2 Stress and are Vulnerable until the scene ends or they succeed on a social action against the Courtesan. On the target’s success, they must mark a Stress."
      }
    ]
  },
  {
    "id": "adversary:courtier",
    "slug": "courtier",
    "name": "Courtier",
    "tier": 1,
    "type": "Social",
    "newInSrd20": false,
    "difficulty": 12,
    "thresholds": {
      "major": 4,
      "severe": 8
    },
    "hp": 3,
    "stress": 4,
    "attackModifier": "-4",
    "attack": {
      "name": "Daggers",
      "range": "Melee",
      "damage": "1d4+2 phy"
    },
    "intro": "An ambitious and ostentatiously dressed socialite.",
    "experiences": [
      "Socialite +3"
    ],
    "motives": "Discredit, gain favor, maneuver, scheme",
    "features": [
      {
        "kind": "Action",
        "name": "Mockery",
        "text": "Mark a Stress to say something mocking and force a target within Close range to make a Presence Reaction Roll (14) to see if they can save face. On a failure, the target must mark 2 Stress and is Vulnerable until the scene ends."
      },
      {
        "kind": "Action",
        "name": "Scapegoat",
        "text": "Spend a Fear and target a PC. The Courtier convinces a crowd or prominent individual that the target is the cause of their current conflict or misfortune."
      }
    ]
  },
  {
    "id": "adversary:crimson-lepus",
    "slug": "crimson-lepus",
    "name": "Crimson Lepus",
    "tier": 3,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 18,
    "thresholds": {
      "major": 20,
      "severe": 35
    },
    "hp": 10,
    "stress": 6,
    "attackModifier": "+3",
    "attack": {
      "name": "Leaping Bite",
      "range": "Very Close",
      "damage": "3d20 phy"
    },
    "intro": "A red-eyed rabbit that thinks only of murder.",
    "experiences": [
      "Vicious +4"
    ],
    "motives": "Be cute, go for the throat, hop around",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Lepus can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight it."
      },
      {
        "kind": "Passive",
        "name": "“Awww...”",
        "text": "When the Lepus first appears, it is Too Cute. To attack a Too Cute creature, a PC must succeed on an Instinct Reaction Roll (20). Clear the Too Cute condition if a PC deals damage to the Lepus or if the Lepus attacks a PC."
      },
      {
        "kind": "Passive",
        "name": "Terrifying",
        "text": "When the Lepus makes a successful attack, all PCs within Close range lose a Hope, and you gain a Fear."
      },
      {
        "kind": "Action",
        "name": "Leaping Jugular Strike",
        "text": "Spend a Fear to have the Lepus leap into Melee range of a target within Far range and make an attack against them. On a success, deal 3d20 direct physical damage. If the target marks HP from this attack, they become Vulnerable until they clear a HP."
      },
      {
        "kind": "Reaction",
        "name": "Evasive",
        "text": "When the Lepus would take damage, roll a d6. On a 4 or higher, halve the damage. If the damage was already halved, the Lepus takes no damage."
      },
      {
        "kind": "Reaction",
        "name": "“Run Away!”",
        "text": "When a PC with no Hope takes the spotlight within Very Far range of the Lepus, the PC must succeed on a Presence Reaction Roll or use their action to flee the battlefield until they spend a Hope to return."
      }
    ]
  },
  {
    "id": "adversary:cryptimoth",
    "slug": "cryptimoth",
    "name": "Cryptimoth",
    "tier": 3,
    "type": "Skulk",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": {
      "major": 16,
      "severe": 30
    },
    "hp": 5,
    "stress": 3,
    "attackModifier": "+2",
    "attack": {
      "name": "Claws",
      "range": "Melee",
      "damage": "3d8+5 phy"
    },
    "intro": "A large red-eyed moth creature that walks upright and portends mysterious or evil events.",
    "experiences": [
      "Dark Omens +3"
    ],
    "motives": "Echolocate, fly silently, melt into the shadows",
    "features": [
      {
        "kind": "Passive",
        "name": "Terrifying",
        "text": "When the Cryptimoth makes a successful attack, all PCs within Close range lose a Hope, and you gain a Fear."
      },
      {
        "kind": "Action",
        "name": "Psychic Screech",
        "text": "Spend 2 Fear to have the Cryptimoth unleash a burst of psychic energy that causes each PC within Far range to suffer visions of their horrifying fate. Each target must make an Instinct Reaction Roll (16). Targets who fail take 3d8 direct magic damage and become Vulnerable until their next rest. Targets who succeed must mark a Stress or take half damage."
      },
      {
        "kind": "Action",
        "name": "Shadow Swarm",
        "text": "Spend a Fear to have the Cryptimoth conjure a swarm of mothlike shadow creatures within Far range. The swarm fills a Close range area and blocks line of sight. Creatures that aren’t Cryptimoths are Vulnerable while inside that area and must mark a Stress to move through it. A PC can dispel the swarm with a successful Spellcast Roll (12)."
      },
      {
        "kind": "Action",
        "name": "Paranoia Glare",
        "text": "Spend a Fear to have the Cryptimoth gaze into the eyes of a PC within Close range and make them Paranoid. While Paranoid, the PC is suspicious of other PCs and can’t Help an Ally or take part in Tag Team Rolls. To clear this condition, the PC must succeed on an Instinct Roll (16) or participate in the Prepare downtime move with one or more members of their party during a rest."
      }
    ]
  },
  {
    "id": "adversary:cult-adept",
    "slug": "cult-adept",
    "name": "Cult Adept",
    "tier": 2,
    "type": "Support",
    "newInSrd20": false,
    "difficulty": 14,
    "thresholds": {
      "major": 9,
      "severe": 18
    },
    "hp": 4,
    "stress": 6,
    "attackModifier": "+2",
    "attack": {
      "name": "Rune-Covered Rod",
      "range": "Far",
      "damage": "2d4+3 mag"
    },
    "intro": "An experienced mage wielding shadow and fear.",
    "experiences": [
      "Fallen Lore +2",
      "Rituals +2"
    ],
    "motives": "Curry favor, hinder foes, uncover knowledge",
    "features": [
      {
        "kind": "Action",
        "name": "Enervating Blast",
        "text": "Spend a Fear to make a standard attack against a target within range. On a success, the target must mark a Stress."
      },
      {
        "kind": "Action",
        "name": "Shroud of the Fallen",
        "text": "Mark a Stress to wrap an ally within Close range in a shroud of Protection until the Adept marks their last HP. While Protected, the target has resistance to all damage."
      },
      {
        "kind": "Action",
        "name": "Shadow Shackles",
        "text": "Spend a Fear and choose a point within Far range. All targets within Close range of that point are Restrained in smoky chains until they break free with a successful Strength or Instinct Roll. A target Restrained by this feature must spend a Hope to make an action roll."
      },
      {
        "kind": "Reaction",
        "name": "Fear Is Fuel",
        "text": "Twice per scene, when a PC rolls a failure with Fear, clear a Stress."
      }
    ]
  },
  {
    "id": "adversary:cult-fang",
    "slug": "cult-fang",
    "name": "Cult Fang",
    "tier": 2,
    "type": "Skulk",
    "newInSrd20": false,
    "difficulty": 15,
    "thresholds": {
      "major": 9,
      "severe": 17
    },
    "hp": 4,
    "stress": 4,
    "attackModifier": "+2",
    "attack": {
      "name": "Long Knife",
      "range": "Melee",
      "damage": "2d8+4 phy"
    },
    "intro": "A professional killer-turned-cultist.",
    "experiences": [],
    "motives": "Capture sacrifices, isolate prey, rise in the ranks",
    "features": [
      {
        "kind": "Passive",
        "name": "Shadow’s Embrace",
        "text": "The Fang can climb and walk on vertical surfaces. Mark a Stress to move from one shadow to another within Far range."
      },
      {
        "kind": "Action",
        "name": "Pick Off the Straggler",
        "text": "Mark a Stress to cause a target within Melee range to make an Instinct Reaction Roll. On a failure, the target must mark 2 Stress and is teleported with the Fang to a shadow within Far range, making them temporarily Vulnerable. On a success, the target must mark a Stress."
      }
    ]
  },
  {
    "id": "adversary:cult-initiate",
    "slug": "cult-initiate",
    "name": "Cult Initiate",
    "tier": 2,
    "type": "Minion",
    "newInSrd20": false,
    "difficulty": 13,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "+0",
    "attack": {
      "name": "Ritual Dagger",
      "range": "Melee",
      "damage": "5 phy"
    },
    "intro": "A low-ranking cultist in simple robes, eager to gain power.",
    "experiences": [],
    "motives": "Follow orders, gain power, seek forbidden knowledge",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (6)",
        "text": "The Initiate is defeated when they take any damage. For every 6 damage a PC deals to the Initiate, defeat an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Cult Initiates within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 5 physical damage each. Combine this damage."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:cursed-merfolk",
    "slug": "cursed-merfolk",
    "name": "Cursed Merfolk",
    "tier": 3,
    "type": "Standard",
    "newInSrd20": true,
    "difficulty": 16,
    "thresholds": {
      "major": 18,
      "severe": 35
    },
    "hp": 5,
    "stress": 4,
    "attackModifier": "+3",
    "attack": {
      "name": "Chained Trident",
      "range": "Far",
      "damage": "3d6 phy"
    },
    "intro": "A half-fish, half-human creature psychically bound to serve the Deep Dwellers.",
    "experiences": [
      "Aquatic +3"
    ],
    "motives": "Separate enemies, strike from the shadows, use aquatic environment to advantage",
    "features": [
      {
        "kind": "Passive",
        "name": "Fish-Tailed",
        "text": "The Merfolk is Vulnerable out of the water."
      },
      {
        "kind": "Passive",
        "name": "Gang Up",
        "text": "The Merfolk gains a +2 bonus to attack rolls against targets within Melee range of one or more allies."
      },
      {
        "kind": "Reaction",
        "name": "“Get Over Here!”",
        "text": "When the Merfolk makes a successful standard attack against a target beyond Melee range, you can mark a Stress to pull them into Melee range. If you do, you can spend a Fear to make a standard attack with advantage against the target."
      }
    ]
  },
  {
    "id": "adversary:darkweave-crawler",
    "slug": "darkweave-crawler",
    "name": "Darkweave Crawler",
    "tier": 1,
    "type": "Minion",
    "newInSrd20": true,
    "difficulty": 10,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "-2",
    "attack": {
      "name": "Bite",
      "range": "Melee",
      "damage": "2 phy"
    },
    "intro": "A spider the size of a human head, woven out of shadow-silk.",
    "experiences": [
      "Darkness +3"
    ],
    "motives": "Hide in shadow, strike the unwary, wait for an opening",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (3)",
        "text": "The Crawler is defeated when it takes any damage. For every 3 damage a PC deals to the Crawler, the PC defeats an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Skin-Crawling",
        "text": "Spend a Fear to force all PCs within Melee range of the Crawler to mark a Stress."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Darkweave Crawlers within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 2 physical damage each. Combine this damage."
      },
      {
        "kind": "Reaction",
        "name": "Darkweave Venom",
        "text": "When the Crawler makes a successful attack, you can mark a Stress to Exhaust the target until they succeed on a Strength Roll (9). While Exhausted, the target must mark a Stress each time they make an action roll."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:darkweave-queen",
    "slug": "darkweave-queen",
    "name": "Darkweave Queen",
    "tier": 1,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": {
      "major": 8,
      "severe": 15
    },
    "hp": 9,
    "stress": 4,
    "attackModifier": "+3",
    "attack": {
      "name": "Spider Bite",
      "range": "Very Close",
      "damage": "1d12+4 phy"
    },
    "intro": "A wagon-sized spider woven from shadow-silk by a long-forgotten god. Each of her many eyes bears the face of a different victim.",
    "experiences": [
      "Giant-Sized +3",
      "Hunter +3"
    ],
    "motives": "Ambush prey, climb the walls and ceiling, misdirect, paralyze, stash bodies away for later, steal faces",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Queen can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight her."
      },
      {
        "kind": "Passive",
        "name": "Terrifying",
        "text": "When a PC fails an attack roll against the Queen, you gain a Fear."
      },
      {
        "kind": "Action",
        "name": "Den Mother",
        "text": "Once per scene, spend 2 Fear to summon up to two Darkweave adversaries (other than Darkweave Queens), who appear within Close range and immediately take the spotlight."
      },
      {
        "kind": "Action",
        "name": "Quicker Than She Looks",
        "text": "Spend a Fear to move up to Far range and make a standard attack with advantage."
      },
      {
        "kind": "Reaction",
        "name": "Darkfang Envenomation",
        "text": "When the Queen succeeds on a standard attack, you can spend a Fear to make the target Vulnerable and Restrained until they succeed on a Strength Roll (12) or take a rest."
      }
    ]
  },
  {
    "id": "adversary:darkweave-spinner",
    "slug": "darkweave-spinner",
    "name": "Darkweave Spinner",
    "tier": 1,
    "type": "Standard",
    "newInSrd20": true,
    "difficulty": 12,
    "thresholds": {
      "major": 6,
      "severe": 9
    },
    "hp": 4,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Fangs",
      "range": "Melee",
      "damage": "1d8+1 phy"
    },
    "intro": "A boar-sized arachnid woven from primordial shadow-silk.",
    "experiences": [
      "Holes +2",
      "Webs +2"
    ],
    "motives": "Bite, stick to the darkness",
    "features": [
      {
        "kind": "Action",
        "name": "Wrap in Shadow-Silk",
        "text": "Mark a Stress to make an attack against a target within Melee range. On a success, the target is Vulnerable and Restrained until they succeed on a Strength Roll (10)."
      },
      {
        "kind": "Reaction",
        "name": "Shadow Fang",
        "text": "When the Spinner makes a successful attack against a target within Melee range, you can spend a Fear to make the target Shaky until they succeed on an Instinct Roll (10). While Shaky, the target has disadvantage on attack rolls."
      }
    ]
  },
  {
    "id": "adversary:darkweave-swarmlings",
    "slug": "darkweave-swarmlings",
    "name": "Darkweave Swarmlings",
    "tier": 1,
    "type": "Horde (8/HP)",
    "newInSrd20": true,
    "difficulty": 9,
    "thresholds": {
      "major": 4,
      "severe": 8
    },
    "hp": 8,
    "stress": 4,
    "attackModifier": "+0",
    "attack": {
      "name": "Nibble",
      "range": "Melee",
      "damage": "1d8 phy"
    },
    "intro": "A teeming swarm of tiny spiders woven out of shadow-silk.",
    "experiences": [
      "Climb +2"
    ],
    "motives": "Burst out of holes, climb up legs, crawl into ears, scuttle under clothes",
    "features": [
      {
        "kind": "Passive",
        "name": "Horde (1d4)",
        "text": "When the Swarmlings have marked half or more of their HP, their standard attack deals 1d4 physical damage instead."
      },
      {
        "kind": "Reaction",
        "name": "“Get ’em Off, Get ’em Off !”",
        "text": "When an attack from the Swarmlings causes a target to mark HP, you can mark a Stress to make the target temporarily Covered in Spiders. While Covered in Spiders, the target must roll a d6 when they make an action roll. On a result of 4 or higher, they must mark a Stress or you gain a Fear."
      }
    ],
    "hpNote": "Horde: 8 per HP"
  },
  {
    "id": "adversary:deep-dweller",
    "slug": "deep-dweller",
    "name": "Deep Dweller",
    "tier": 3,
    "type": "Leader",
    "newInSrd20": true,
    "difficulty": 17,
    "thresholds": {
      "major": 22,
      "severe": 42
    },
    "hp": 6,
    "stress": 6,
    "attackModifier": "+5",
    "attack": {
      "name": "Teeth & Tentacles",
      "range": "Close",
      "damage": "3d10+4 phy"
    },
    "intro": "A huge psychic lamprey that has pitch-black eyes and toxic tentacles.",
    "experiences": [
      "Ancient Mysteries +2",
      "Dark Water +2"
    ],
    "motives": "Abuse power, seek worship, stalk sunken ruins",
    "features": [
      {
        "kind": "Action",
        "name": "Psychic Blast",
        "text": "Spend a Fear to choose up to three targets within Close range and force them to make an Instinct or Knowledge Reaction Roll. Targets who succeed mark a Stress. Targets who fail take 3d10+4 direct magic damage and are Vulnerable until spotlighted."
      },
      {
        "kind": "Action",
        "name": "Brain Drain",
        "text": "Mark a Stress to choose a Vulnerable PC within Very Close range. The target marks 1d4 Stress, and the Deep Dweller clears an equal number of HP."
      },
      {
        "kind": "Action",
        "name": "Call of the Deep",
        "text": "Spend 2 Fear to summon 1d4 Cursed Merfolk, who appear at Far range and immediately take the spotlight."
      },
      {
        "kind": "Action",
        "name": "Mucosal Contamination",
        "text": "Make an attack roll against a PC within Very Close range. On a success, the Deep Dweller uses its tentacles to immobilize the target, sliming them with toxic sludge. The target is Restrained until they break free or slip out with a successful Strength or Finesse Roll. Each time the Deep Dweller is spotlighted, all PCs Restrained in this way take 3d8 direct physical damage. The Deep Dweller releases all creatures Restrained by it when it’s defeated or takes Severe damage."
      }
    ]
  },
  {
    "id": "adversary:deeproot-defender",
    "slug": "deeproot-defender",
    "name": "Deeproot Defender",
    "tier": 1,
    "type": "Bruiser",
    "newInSrd20": false,
    "difficulty": 10,
    "thresholds": {
      "major": 8,
      "severe": 14
    },
    "hp": 7,
    "stress": 3,
    "attackModifier": "+2",
    "attack": {
      "name": "Vines",
      "range": "Close",
      "damage": "1d8+3 phy"
    },
    "intro": "A burly vegetable-person with grasping vines.",
    "experiences": [
      "Huge +3"
    ],
    "motives": "Ambush, grab, protect, pummel",
    "features": [
      {
        "kind": "Action",
        "name": "Ground Slam",
        "text": "Slam the ground, knocking all targets within Very Close range back to Far range. Each target knocked back this way must mark a Stress."
      },
      {
        "kind": "Action",
        "name": "Grab and Drag",
        "text": "Make an attack against a target within Close range. On a success, spend a Fear to pull them into Melee range, deal 1d6+2 physical damage, and Restrain them until the Defender takes Severe damage."
      }
    ]
  },
  {
    "id": "adversary:demon-lord-berzug",
    "slug": "demon-lord-berzug",
    "name": "Demon Lord Berzug",
    "tier": 4,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 20,
    "thresholds": {
      "major": 35,
      "severe": 70
    },
    "hp": 12,
    "stress": 8,
    "attackModifier": "+8",
    "attack": {
      "name": "Abyssal Claws",
      "range": "Close",
      "damage": "4d12+10 phy"
    },
    "intro": "The ruler of a deep circle in the Circles Below and a huge hybrid beast with a serpent’s tail, a lizard’s hind legs, a crab’s claw arms, and a two-faced wolf’s head.",
    "experiences": [
      "Infernal Knowledge +3"
    ],
    "motives": "Destroy goodness, sow chaos, unseat rivals",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "Berzug can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Action",
        "name": "Chaos Lash",
        "text": "Mark a Stress to have Berzug lash at up to three PCs within Close range and force each target to make an Agility Reaction Roll. Targets who fail take 4d20 physical damage. Targets who succeed take half damage."
      },
      {
        "kind": "Action",
        "name": "Gaze into the Abyss",
        "text": "Spend a Fear to have Berzug lock eyes with a PC within Far range. The target must succeed on a Presence Reaction Roll or gain one of the following conditions (roll a d6 and use the corresponding result): 1–2: Mesmerized. The target immediately moves into Melee range of Berzug and is Vulnerable and Restrained until they clear the condition with a successful Instinct Roll. 3–4: Confused. The target must mark a Stress each time they make an action roll until they clear the condition with a successful Knowledge Roll. 5–6: Enthralled. Until the PC makes a successful Presence Roll to clear the condition, you can spotlight them during a GM turn as if they were an adversary. When you do so, choose a target within Close range of the Enthralled PC. The Enthralled PC moves into Melee range of the target and makes a weapon attack against them using a d20 instead of Duality Dice."
      },
      {
        "kind": "Reaction",
        "name": "Crushing Strike",
        "text": "When a PC marks HP from Berzug’s standard attack, you can mark a Stress to force them to mark a number of Stress equal to the number of HP they marked. You gain a Fear."
      },
      {
        "kind": "Reaction",
        "name": "Horrifying",
        "text": "When a PC fails an attack against Berzug, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:demon-of-avarice",
    "slug": "demon-of-avarice",
    "name": "Demon of Avarice",
    "tier": 3,
    "type": "Support",
    "newInSrd20": false,
    "difficulty": 17,
    "thresholds": {
      "major": 15,
      "severe": 29
    },
    "hp": 6,
    "stress": 5,
    "attackModifier": "+2",
    "attack": {
      "name": "Hungry Maw",
      "range": "Melee",
      "damage": "3d6+5 mag"
    },
    "intro": "A regal cloaked monstrosity with circular horns adorned with treasure.",
    "experiences": [
      "Manipulation +3"
    ],
    "motives": "Consume, fuel greed, sow dissent",
    "features": [
      {
        "kind": "Passive",
        "name": "Money Talks",
        "text": "Attacks against the Demon are made with disadvantage unless the attacker spends a handful of gold. This Demon starts with a number of handfuls equal to the number of PCs. When a target marks HP from the Demon’s standard attack, they can spend a handful of gold instead of marking HP (1 handful per HP). Add a handful of gold to the Demon for each handful of gold spent by PCs on this feature."
      },
      {
        "kind": "Passive",
        "name": "Numbers Must Go Up",
        "text": "Add a bonus to the Demon’s attack rolls equal to the number of handfuls of gold they have."
      },
      {
        "kind": "Action",
        "name": "Money Is Time",
        "text": "Spend 3 handfuls of gold (or a Fear) to spotlight 1d4+1 allies."
      }
    ]
  },
  {
    "id": "adversary:demon-of-despair",
    "slug": "demon-of-despair",
    "name": "Demon of Despair",
    "tier": 3,
    "type": "Skulk",
    "newInSrd20": false,
    "difficulty": 17,
    "thresholds": {
      "major": 18,
      "severe": 35
    },
    "hp": 6,
    "stress": 5,
    "attackModifier": "+3",
    "attack": {
      "name": "Miasma Bolt",
      "range": "Far",
      "damage": "3d6+1 mag"
    },
    "intro": "A cloaked demon-creature with long limbs, seeping shadows.",
    "experiences": [
      "Manipulation +3"
    ],
    "motives": "Make fear contagious, stick to the shadows, undermine resolve",
    "features": [
      {
        "kind": "Passive",
        "name": "Depths of Despair",
        "text": "The Demon deals double damage to PCs with 0 Hope."
      },
      {
        "kind": "Action",
        "name": "Your Struggle Is Pointless",
        "text": "Spend a Fear to weigh down the spirits of all PCs within Far range. All targets affected replace their Hope Die with a d8 until they roll a success with Hope or their next rest."
      },
      {
        "kind": "Reaction",
        "name": "Your Friends Will Fail You",
        "text": "When a PC fails with Fear, you can mark a Stress to cause all other PCs within Close range to lose a Hope."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Demon makes a successful attack against a PC, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:demon-of-hubris",
    "slug": "demon-of-hubris",
    "name": "Demon of Hubris",
    "tier": 3,
    "type": "Leader",
    "newInSrd20": false,
    "difficulty": 18,
    "thresholds": {
      "major": 18,
      "severe": 36
    },
    "hp": 7,
    "stress": 5,
    "attackModifier": "+4",
    "attack": {
      "name": "Perfect Spear",
      "range": "Very Close",
      "damage": "3d10 phy"
    },
    "intro": "A perfectly beautiful and infinitely cruel demon with a gleaming spear and elegant robes.",
    "experiences": [
      "Manipulation +2"
    ],
    "motives": "Condescend, declare premature victory, prove superiority",
    "features": [
      {
        "kind": "Passive",
        "name": "Terrifying",
        "text": "When the Demon makes a successful attack, all PCs within Far range must lose a Hope and you gain a Fear."
      },
      {
        "kind": "Passive",
        "name": "Double or Nothing",
        "text": "When a PC within Far range fails a roll, they can choose to reroll their Fear Die and take the new result. If they still fail, they mark 2 Stress and the Demon clears a Stress."
      },
      {
        "kind": "Action",
        "name": "Unparalleled Skill",
        "text": "Mark a Stress to deal the Demon’s standard attack damage to a target within Close range."
      },
      {
        "kind": "Action",
        "name": "The Root of Villainy",
        "text": "Spend a Fear to spotlight two other Demons within Far range."
      },
      {
        "kind": "Reaction",
        "name": "You Pale in Comparison",
        "text": "When a PC fails a roll within Close range of the Demon, they must mark a Stress."
      }
    ]
  },
  {
    "id": "adversary:demon-of-jealousy",
    "slug": "demon-of-jealousy",
    "name": "Demon of Jealousy",
    "tier": 3,
    "type": "Ranged",
    "newInSrd20": false,
    "difficulty": 17,
    "thresholds": {
      "major": 17,
      "severe": 30
    },
    "hp": 6,
    "stress": 6,
    "attackModifier": "+4",
    "attack": {
      "name": "Psychic Assault",
      "range": "Far",
      "damage": "3d8+3 mag"
    },
    "intro": "A fickle creature of spindly limbs and insatiable desires.",
    "experiences": [
      "Manipulation +3"
    ],
    "motives": "Join in on others’ success, take what belongs to others, hold grudges",
    "features": [
      {
        "kind": "Passive",
        "name": "Unprotected Mind",
        "text": "The Demon’s standard attack deals direct damage."
      },
      {
        "kind": "Reaction",
        "name": "My Turn",
        "text": "When the Demon marks HP from an attack, spend a number of Fear equal to the HP marked by the Demon to cause the attacker to mark the same number of HP."
      },
      {
        "kind": "Reaction",
        "name": "Rivalry",
        "text": "When a creature within Close range takes damage from a different adversary, you can mark a Stress to add a d4 to the damage roll."
      },
      {
        "kind": "Reaction",
        "name": "What’s Yours Is Mine",
        "text": "When a PC takes Severe damage within Very Close range of the Demon, you can spend a Fear to cause the target to make a Finesse Reaction Roll. On a failure, the Demon seizes one item or consumable of their choice from the target’s inventory."
      }
    ]
  },
  {
    "id": "adversary:demon-of-wrath",
    "slug": "demon-of-wrath",
    "name": "Demon of Wrath",
    "tier": 3,
    "type": "Bruiser",
    "newInSrd20": false,
    "difficulty": 17,
    "thresholds": {
      "major": 22,
      "severe": 40
    },
    "hp": 7,
    "stress": 5,
    "attackModifier": "+3",
    "attack": {
      "name": "Fists",
      "range": "Very Close",
      "damage": "3d8+1 mag"
    },
    "intro": "A hulking demon with boulder-sized fists, driven by endless rage.",
    "experiences": [
      "Intimidation +2"
    ],
    "motives": "Fuel anger, impress rivals, wreak havoc",
    "features": [
      {
        "kind": "Passive",
        "name": "Anger Unrelenting",
        "text": "The Demon’s attacks deal direct damage."
      },
      {
        "kind": "Action",
        "name": "Battle Lust",
        "text": "Spend a Fear to boil the blood of all PCs within Far range. They use a d20 as their Fear Die until the end of the scene."
      },
      {
        "kind": "Reaction",
        "name": "Retaliation",
        "text": "When the Demon takes damage from an attack within Close range, you can mark a Stress to make a standard attack against the attacker."
      },
      {
        "kind": "Reaction",
        "name": "Blood and Souls",
        "text": "Countdown (Loop 6). Activate the first time an attack is made within sight of the Demon. It ticks down when a PC takes a violent action. When it triggers, summon 1d4 Minor Demons, who appear at Close range."
      }
    ]
  },
  {
    "id": "adversary:demonic-hound-pack",
    "slug": "demonic-hound-pack",
    "name": "Demonic Hound Pack",
    "tier": 2,
    "type": "Horde (1/HP)",
    "newInSrd20": false,
    "difficulty": 15,
    "thresholds": {
      "major": 11,
      "severe": 23
    },
    "hp": 6,
    "stress": 3,
    "attackModifier": "+0",
    "attack": {
      "name": "Claws and Fangs",
      "range": "Melee",
      "damage": "2d8+2 phy"
    },
    "intro": "Unnatural hounds lit from within by hellfire.",
    "experiences": [
      "Scent Tracking +3"
    ],
    "motives": "Cause fear, consume flesh, please masters",
    "features": [
      {
        "kind": "Passive",
        "name": "Horde (2d4+1)",
        "text": "When the Pack has marked half or more of their HP, their standard attack deals 2d4+1 physical damage instead."
      },
      {
        "kind": "Action",
        "name": "Dreadhowl",
        "text": "Mark a Stress to make all targets within Very Close range lose a Hope. If a target is not able to lose a Hope, they must instead mark 2 Stress."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Pack makes a successful attack against a PC, you gain a Fear."
      }
    ],
    "hpNote": "Horde: 1 per HP"
  },
  {
    "id": "adversary:dire-bat",
    "slug": "dire-bat",
    "name": "Dire Bat",
    "tier": 3,
    "type": "Skulk",
    "newInSrd20": false,
    "difficulty": 14,
    "thresholds": {
      "major": 16,
      "severe": 30
    },
    "hp": 5,
    "stress": 3,
    "attackModifier": "+2",
    "attack": {
      "name": "Claws and Teeth",
      "range": "Melee",
      "damage": "2d6+7 phy"
    },
    "intro": "A wide-winged pet endlessly loyal to their vampire owner.",
    "experiences": [
      "Bloodthirsty +3"
    ],
    "motives": "Dive-bomb, hide, protect leader",
    "features": [
      {
        "kind": "Passive",
        "name": "Flying",
        "text": "While flying, the Bat gains a +3 bonus to their Difficulty."
      },
      {
        "kind": "Action",
        "name": "Screech",
        "text": "Mark a Stress to send a high-pitch screech out toward all targets in front of the Bat within Far range. Those targets must mark 1d4 Stress."
      },
      {
        "kind": "Reaction",
        "name": "Guardian",
        "text": "When an allied Vampire marks HP, you can mark a Stress to fly into Melee range of the attacker and make an attack with advantage against them. On a success, deal 2d6+2 physical damage."
      }
    ]
  },
  {
    "id": "adversary:dire-pangolati",
    "slug": "dire-pangolati",
    "name": "Dire Pangolati",
    "tier": 2,
    "type": "Bruiser",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": {
      "major": 14,
      "severe": 28
    },
    "hp": 7,
    "stress": 4,
    "attackModifier": "+2",
    "attack": {
      "name": "Tail Slash",
      "range": "Very Close",
      "damage": "2d12+3 phy"
    },
    "intro": "A carriage-sized pangolin-coati hybrid covered in armor plating. It has a bladed tail it uses to fling razor-sharp scales.",
    "experiences": [
      "Climbing +3",
      "Scent Tracking +3"
    ],
    "motives": "Escape with a meal, slice and dice, wade into danger",
    "features": [
      {
        "kind": "Passive",
        "name": "Armor Eater",
        "text": "When the Pangolati makes a successful attack against a PC, that PC must mark an additional Armor Slot to reduce the severity of the damage."
      },
      {
        "kind": "Action",
        "name": "Blade Spin",
        "text": "Spend a Fear to have the Pangolati quickly spin in a circle. Each target within Very Close range must succeed on an Agility Reaction Roll or take 2d8 physical damage."
      },
      {
        "kind": "Action",
        "name": "Blade Fling",
        "text": "Mark a Stress to have the Pangolati flick its tail and fling a razor-edged armor plate. Make an attack against a target within Far range. On a success, the attack deals 2d6+10 physical damage."
      },
      {
        "kind": "Reaction",
        "name": "Keratin Scales",
        "text": "When the Pangolati would mark HP from an attack, you can mark a Stress to reduce the number of HP it marks by 1."
      }
    ]
  },
  {
    "id": "adversary:dire-wolf",
    "slug": "dire-wolf",
    "name": "Dire Wolf",
    "tier": 1,
    "type": "Skulk",
    "newInSrd20": false,
    "difficulty": 12,
    "thresholds": {
      "major": 5,
      "severe": 9
    },
    "hp": 4,
    "stress": 3,
    "attackModifier": "+2",
    "attack": {
      "name": "Claws",
      "range": "Melee",
      "damage": "1d6+2 phy"
    },
    "intro": "A large wolf with menacing teeth, seldom encountered alone.",
    "experiences": [
      "Keen Senses +3"
    ],
    "motives": "Defend territory, harry, protect pack, surround, trail",
    "features": [
      {
        "kind": "Passive",
        "name": "Pack Tactics",
        "text": "If the Wolf makes a successful standard attack and another Dire Wolf is within Melee range of the target, deal 1d6+5 physical damage instead of their standard damage and you gain a Fear."
      },
      {
        "kind": "Action",
        "name": "Hobbling Strike",
        "text": "Mark a Stress to make an attack against a target within Melee range. On a success, deal 3d4+10 direct physical damage and make them Vulnerable until they clear at least 1 HP."
      }
    ]
  },
  {
    "id": "adversary:doppelhound",
    "slug": "doppelhound",
    "name": "Doppelhound",
    "tier": 2,
    "type": "Skulk",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": {
      "major": 9,
      "severe": 17
    },
    "hp": 4,
    "stress": 5,
    "attackModifier": "+3",
    "attack": {
      "name": "Barbed Tail Whip",
      "range": "Very Close",
      "damage": "2d8+2 phy"
    },
    "intro": "A vicious magical canid that has glowing eyes and two barbed, whiplike tails. It confuses enemies by conjuring an illusory duplicate of itself.",
    "experiences": [
      "Shadows +3"
    ],
    "motives": "Ambush prey, kill for sport, play with food, trick and deceive",
    "features": [
      {
        "kind": "Passive",
        "name": "Blink Beast",
        "text": "When combat begins, place a duplicate within Close range of the Doppelhound. The Doppelhound occupies both its place and its duplicate’s. The duplicate can move when the Doppelhound is spotlighted, and the Doppelhound can target enemies with attacks as if it were in its duplicate’s place. When the Doppelhound or duplicate is attacked, the attacker rolls a d6. On an even result, they target the Doppelhound. On an odd result, they target the duplicate, and the attack fails. If an attack succeeds against the Doppelhound, the duplicate is dispelled until you spend a Fear to conjure it again."
      },
      {
        "kind": "Action",
        "name": "Double Strike",
        "text": "Mark a Stress to make two standard attacks. If both attacks succeed against the same target, combine the damage."
      }
    ]
  },
  {
    "id": "adversary:dragon-knight",
    "slug": "dragon-knight",
    "name": "Dragon Knight",
    "tier": 2,
    "type": "Bruiser",
    "newInSrd20": true,
    "difficulty": 15,
    "thresholds": {
      "major": 15,
      "severe": 30
    },
    "hp": 5,
    "stress": 3,
    "attackModifier": "+2",
    "attack": {
      "name": "Lance",
      "range": "Very Close",
      "damage": "2d12+3 phy"
    },
    "intro": "A knight clad in dragonplate armor and a helmet in the shape of a dragon’s head.",
    "experiences": [
      "Jousts +2"
    ],
    "motives": "Exploit an opening, get some distance, knock enemies off-balance, strike from above",
    "features": [
      {
        "kind": "Passive",
        "name": "High Ground",
        "text": "The Knight gains advantage on attacks made against targets below them."
      },
      {
        "kind": "Action",
        "name": "Leaping Strike",
        "text": "Mark a Stress to have the Knight leap into Melee range of a target within Far range and make a standard attack against them. On a success, the attack deals an extra 1d12 damage, and the target must mark an Armor Slot without receiving its benefits (they can still use armor to reduce the damage)."
      },
      {
        "kind": "Reaction",
        "name": "Comeback",
        "text": "When the Knight fails a standard attack, you can spend a Fear to reroll the attack with advantage."
      }
    ]
  },
  {
    "id": "adversary:dragon-mother-mitera",
    "slug": "dragon-mother-mitera",
    "name": "Dragon Mother Mitera",
    "tier": 4,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 16,
    "thresholds": {
      "major": 35,
      "severe": 65
    },
    "hp": 12,
    "stress": 10,
    "attackModifier": "+8",
    "attack": {
      "name": "Bite & Slash",
      "range": "Close",
      "damage": "4d10+10 phy"
    },
    "intro": "A gargantuan seven-headed dragon with dazzling diamond scales that shine with every color of the rainbow.",
    "experiences": [
      "Ancient +5"
    ],
    "motives": "Birth destruction, control the battlefield, fly, repel invaders, use all available options",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "Mitera can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight her."
      },
      {
        "kind": "Passive",
        "name": "Diamond Hide",
        "text": "Countdown (7). When Mitera first appears, activate the countdown. Mitera gains a bonus to her Difficulty equal to the countdown die’s current value. It ticks down from Mitera’s “Seven-Headed” feature. When the countdown triggers, Mitera becomes Vulnerable and gains a +2 bonus to attack rolls."
      },
      {
        "kind": "Action",
        "name": "Elemental Breath",
        "text": "Mark a Stress to have Mitera unleash elemental energy from one head of your choice:"
      },
      {
        "kind": "Action",
        "name": "Tail Swipe",
        "text": "Spend a Fear to attack all targets within Close range. Targets this attack succeeds against take 2d20+10 physical damage and are knocked back to Far range. Targets who mark HP from this attack become Vulnerable until they clear a HP. Targets this attack failed against must mark a Stress."
      },
      {
        "kind": "Reaction",
        "name": "Fearsome",
        "text": "When Mitera makes a successful attack roll against a PC or a PC fails a roll within Far range, you gain a Fear."
      },
      {
        "kind": "Reaction",
        "name": "Seven-Headed",
        "text": "When Mitera takes damage, roll a d8. Permanently remove the “Elemental Breath” option that corresponds to the result. On a result of 8, or if the corresponding option has already been removed, tick down the Diamond Hide countdown (see “Diamond Hide”)."
      }
    ]
  },
  {
    "id": "adversary:drake",
    "slug": "drake",
    "name": "Drake",
    "tier": 3,
    "type": "Skulk",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": {
      "major": 16,
      "severe": 30
    },
    "hp": 5,
    "stress": 3,
    "attackModifier": "+4",
    "attack": {
      "name": "Claws & Teeth",
      "range": "Melee",
      "damage": "3d8+5 phy"
    },
    "intro": "A clawed quadruped that has a scaled, serpentine body and a willingness to serve its cousins, the dragons.",
    "experiences": [
      "Vicious +3"
    ],
    "motives": "Coil and crush, protect master, slither around lairs and ruins, strike first",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (2)",
        "text": "The Drake can be spotlighted up to two times per GM turn. Spend Fear as usual to spotlight it."
      },
      {
        "kind": "Reaction",
        "name": "Guard Dog",
        "text": "When a PC would deal damage to a creature within Close range, you can mark a Stress to have the Drake move to intercept the attack and take the damage instead. If the attacker is within Melee range of the Drake’s new position, you can immediately spotlight the Drake without spending Fear."
      }
    ]
  },
  {
    "id": "adversary:dryad",
    "slug": "dryad",
    "name": "Dryad",
    "tier": 3,
    "type": "Leader",
    "newInSrd20": false,
    "difficulty": 16,
    "thresholds": {
      "major": 24,
      "severe": 38
    },
    "hp": 8,
    "stress": 5,
    "attackModifier": "+4",
    "attack": {
      "name": "Deadfall Shortbow",
      "range": "Far",
      "damage": "3d10+1 phy"
    },
    "intro": "A nature spirit in the form of a humanoid tree.",
    "experiences": [
      "Forest Knowledge +4"
    ],
    "motives": "Command, cultivate, drive out, preserve the forest",
    "features": [
      {
        "kind": "Action",
        "name": "Bramble Patch",
        "text": "Mark a Stress to target a point within Far range. Create a patch of thorns that covers an area within Close range of that point. All targets within that area take 2d6+2 physical damage when they act. A target must succeed on a Finesse Roll or deal more than 20 damage to the Dryad with an attack to leave the area."
      },
      {
        "kind": "Action",
        "name": "Grow Saplings",
        "text": "Spend a Fear to grow three Treant Sapling Minions, who appear at Close range and immediately take the spotlight."
      },
      {
        "kind": "Reaction",
        "name": "We Are All One",
        "text": "When an ally dies within Close range, you can spend a Fear to clear 2 HP and 2 Stress as the fallen ally’s life force is returned to the forest."
      }
    ]
  },
  {
    "id": "adversary:dullahan",
    "slug": "dullahan",
    "name": "Dullahan",
    "tier": 3,
    "type": "Bruiser",
    "newInSrd20": true,
    "difficulty": 17,
    "thresholds": {
      "major": 22,
      "severe": 40
    },
    "hp": 7,
    "stress": 4,
    "attackModifier": "+3",
    "attack": {
      "name": "Spine Whip",
      "range": "Very Close",
      "damage": "3d10+1 mag"
    },
    "intro": "A horse-mounted specter holding their own severed head in one hand and wielding a whip fashioned from a human spine in the other.",
    "experiences": [
      "Nocturnal +3"
    ],
    "motives": "Doom with a glance, gallop across water, kick with heavy hooves",
    "features": [
      {
        "kind": "Passive",
        "name": "Specter",
        "text": "The Dullahan has resistance to physical damage. Mark a Stress to move up to Close range through solid objects."
      },
      {
        "kind": "Passive",
        "name": "Spectral Mount",
        "text": "While atop their steed, the Dullahan can move up to Far range instead of Close range before taking an action. If the Dullahan is unhorsed, their mount disappears until you mark a Stress to summon it again. The Dullahan is Vulnerable while not on their horse."
      },
      {
        "kind": "Action",
        "name": "Bone Whip Strike",
        "text": "Mark a Stress to make an attack against a target within Melee range. On a success, the target takes 4d4+10 direct physical damage and is Vulnerable until they clear a HP."
      },
      {
        "kind": "Action",
        "name": "Death Glare",
        "text": "Spend a Fear to choose a PC within Far range. The target must make an Presence Reaction Roll (19). On a success, they mark a Stress. On a failure, they mark a HP and activate a Doom Countdown (4). It ticks down when the Dullahan is spotlighted. When it triggers, the target makes a death move. If the Dullahan is defeated or the PCs take a rest, all Doom Countdowns end."
      }
    ]
  },
  {
    "id": "adversary:electric-eels",
    "slug": "electric-eels",
    "name": "Electric Eels",
    "tier": 2,
    "type": "Horde (2/HP)",
    "newInSrd20": false,
    "difficulty": 14,
    "thresholds": {
      "major": 10,
      "severe": 20
    },
    "hp": 5,
    "stress": 3,
    "attackModifier": "+0",
    "attack": {
      "name": "Shocking Bite",
      "range": "Melee",
      "damage": "2d6+4 phy"
    },
    "intro": "A swarm of eels that encircle and electrocute.",
    "experiences": [],
    "motives": "Avoid larger predators, shock prey, tear apart",
    "features": [
      {
        "kind": "Passive",
        "name": "Horde (2d4+1)",
        "text": "When the Eels have marked half or more of their HP, their standard attack deals 2d4+1 physical damage instead."
      },
      {
        "kind": "Action",
        "name": "Paralyzing Shock",
        "text": "Mark a Stress to make a standard attack against all targets within Very Close range. You gain a Fear for each target that marks HP."
      }
    ],
    "hpNote": "Horde: 2 per HP"
  },
  {
    "id": "adversary:elemental-spark",
    "slug": "elemental-spark",
    "name": "Elemental Spark",
    "tier": 3,
    "type": "Minion",
    "newInSrd20": false,
    "difficulty": 15,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "+0",
    "attack": {
      "name": "Bursts of Fire",
      "range": "Close",
      "damage": "5 mag"
    },
    "intro": "A blazing mote of elemental fire.",
    "experiences": [],
    "motives": "Blast, consume, gain mass",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (9)",
        "text": "The Elemental is defeated when they take any damage. For every 9 damage a PC deals to the Elemental, defeat an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Elemental Sparks within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 5 physical damage each. Combine this damage."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:elephant",
    "slug": "elephant",
    "name": "Elephant",
    "tier": 2,
    "type": "Bruiser",
    "newInSrd20": true,
    "difficulty": 15,
    "thresholds": {
      "major": 14,
      "severe": 28
    },
    "hp": 6,
    "stress": 3,
    "attackModifier": "+3",
    "attack": {
      "name": "Feet & Tusks",
      "range": "Very Close",
      "damage": "2d12 phy"
    },
    "intro": "A huge pachyderm that has large ears and a prehensile trunk.",
    "experiences": [
      "Huge +2",
      "Never Forgets +2"
    ],
    "motives": "Eat vegetation, protect the herd, socialize",
    "features": [
      {
        "kind": "Action",
        "name": "Trample",
        "text": "Mark a Stress to have the Elephant charge up to Far range in a straight line. Each target in its path must succeed on an Agility Reaction Roll or take 2d10+3 physical damage."
      },
      {
        "kind": "Reaction",
        "name": "Toss",
        "text": "When the Elephant makes a successful standard attack, you can spend a Fear to have it toss the target to another location within Close range and deal an extra 1d12 damage."
      }
    ]
  },
  {
    "id": "adversary:elite-soldier",
    "slug": "elite-soldier",
    "name": "Elite Soldier",
    "tier": 2,
    "type": "Standard",
    "newInSrd20": false,
    "difficulty": 15,
    "thresholds": {
      "major": 9,
      "severe": 18
    },
    "hp": 4,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Spear",
      "range": "Very Close",
      "damage": "2d8+4 phy"
    },
    "intro": "An armored squire or experienced commoner looking to advance.",
    "experiences": [],
    "motives": "Gain glory, keep order, make alliances",
    "features": [
      {
        "kind": "Action",
        "name": "Reinforce",
        "text": "Mark a Stress to move into Melee range of an ally and make a standard attack against a target within Very Close range. On a success, deal 2d10+2 physical damage and the ally can clear a Stress."
      },
      {
        "kind": "Reaction",
        "name": "Vassal’s Loyalty",
        "text": "When the Soldier is within Very Close range of a knight or other noble who would take damage, you can mark a Stress to move into Melee range of them and take the damage instead."
      }
    ]
  },
  {
    "id": "adversary:elk",
    "slug": "elk",
    "name": "Elk",
    "tier": 1,
    "type": "Skulk",
    "newInSrd20": true,
    "difficulty": 13,
    "thresholds": {
      "major": 4,
      "severe": 8
    },
    "hp": 3,
    "stress": 2,
    "attackModifier": "+0",
    "attack": {
      "name": "Antlers",
      "range": "Melee",
      "damage": "1d8+1 phy"
    },
    "intro": "A large deer.",
    "experiences": [
      "Keen Senses +3",
      "Run +3"
    ],
    "motives": "Bound away, graze, rut, sense danger",
    "features": [
      {
        "kind": "Passive",
        "name": "Headbutt",
        "text": "When the Elk moves from Close range or farther before making a standard attack, it deals 1d12+2 physical damage instead of its standard damage."
      },
      {
        "kind": "Reaction",
        "name": "Bolt",
        "text": "When the Elk marks a HP or Stress, it must succeed on a Reaction Roll (10) or flee the scene."
      }
    ]
  },
  {
    "id": "adversary:entombed-cat-beast",
    "slug": "entombed-cat-beast",
    "name": "Entombed Cat Beast",
    "tier": 2,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 15,
    "thresholds": {
      "major": 12,
      "severe": 23
    },
    "hp": 7,
    "stress": 3,
    "attackModifier": "+2",
    "attack": {
      "name": "Razor Claws",
      "range": "Very Close",
      "damage": "2d12+2 phy"
    },
    "intro": "A large undead humanoid skeleton with a panther’s skull for a head.",
    "experiences": [
      "Feral +2"
    ],
    "motives": "Rush attack, shred, terrify",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Cat Beast can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Bloody Strike",
        "text": "A PC who marks 3 or more HP from an attack made by the Cat Beast must mark an additional HP."
      },
      {
        "kind": "Action",
        "name": "Screeching Caterwaul",
        "text": "Mark a Stress to force each PC within Far range of the Cat Beast to make a Presence Reaction Roll. Targets who fail become Rattled until they roll with Hope. When the Cat Beast makes a successful attack against a Rattled PC, roll damage twice and take the better result, then clear the Rattled condition from the target."
      },
      {
        "kind": "Reaction",
        "name": "I Alone",
        "text": "When the Cat Beast first appears, you can choose to have them absorb the essence of their allies. Immediately defeat any number of allies on the battlefield, and gain a Fear for each ally defeated this way."
      },
      {
        "kind": "Reaction",
        "name": "Vicious Reprisal",
        "text": "When the Cat Beast takes damage from an attack made by a PC within Very Close range, you can mark a Stress to make a standard attack against that PC."
      }
    ]
  },
  {
    "id": "adversary:entombed-elite-guard",
    "slug": "entombed-elite-guard",
    "name": "Entombed Elite Guard",
    "tier": 2,
    "type": "Standard",
    "newInSrd20": true,
    "difficulty": 15,
    "thresholds": {
      "major": 9,
      "severe": 18
    },
    "hp": 4,
    "stress": 3,
    "attackModifier": "+2",
    "attack": {
      "name": "Curved Blade",
      "range": "Melee",
      "damage": "2d10+2 phy"
    },
    "intro": "An elite undead soldier buried with their empress to defend the tomb from theft and desecration.",
    "experiences": [
      "Soldier +3"
    ],
    "motives": "Form up, protect the empress, strike as one",
    "features": [
      {
        "kind": "Passive",
        "name": "Battle Formation",
        "text": "The Guard gains a +1 bonus to their Difficulty for each ally within Very Close range."
      },
      {
        "kind": "Action",
        "name": "Javelin",
        "text": "Make an attack against a target within Very Far range. On a success, deal 2d6+2 physical damage."
      }
    ]
  },
  {
    "id": "adversary:entombed-empress",
    "slug": "entombed-empress",
    "name": "Entombed Empress",
    "tier": 2,
    "type": "Leader",
    "newInSrd20": true,
    "difficulty": 16,
    "thresholds": {
      "major": 12,
      "severe": 24
    },
    "hp": 6,
    "stress": 5,
    "attackModifier": "+2",
    "attack": {
      "name": "Swipe",
      "range": "Melee",
      "damage": "2d8+2 phy"
    },
    "intro": "The undead ruler of a forgotten realm. She’s been given blasphemous funeral rites to prevent her soul from moving on.",
    "experiences": [
      "Ruler +4",
      "Undead +2"
    ],
    "motives": "Command inferiors, curse the invaders",
    "features": [
      {
        "kind": "Passive",
        "name": "Empty Husk",
        "text": "The Empress has resistance to physical damage."
      },
      {
        "kind": "Passive",
        "name": "Missing Organs",
        "text": "The Empress’s internal organs have been removed and placed into six crystal containers hidden throughout her tomb. Each time the PCs find and destroy one, the Empress marks a HP."
      },
      {
        "kind": "Action",
        "name": "Grasping Chains",
        "text": "Mark a Stress to have the Empress target a creature within Close range and try to telekinetically bind them with her funeral chains. Make an attack against a target within Close range. On a success, the Empress pulls the target into Melee range, deals 2d8 physical damage, and temporarily Restrains them."
      },
      {
        "kind": "Action",
        "name": "Deathless Obedience",
        "text": "Up to three times per scene, you can spend a Fear to spotlight any number of allies within Close range. If any attacks succeed against the same target, combine the damage."
      },
      {
        "kind": "Reaction",
        "name": "Accursed Caress",
        "text": "When the Empress makes a successful standard attack against a PC, you can spend a Fear to activate a Doom Countdown (1d6+1) for that PC. It ticks down when a PC rolls with Fear. When it triggers, the PC marks all HP and makes a death move. If the Empress is defeated or the PCs take a rest, all Doom Countdowns end."
      },
      {
        "kind": "Reaction",
        "name": "Final Transformation (Phase Change)",
        "text": "When the Empress marks her last HP, replace her with the Entombed Cat Beast and immediately spotlight them."
      }
    ]
  },
  {
    "id": "adversary:entombed-necropriest",
    "slug": "entombed-necropriest",
    "name": "Entombed Necropriest",
    "tier": 2,
    "type": "Support",
    "newInSrd20": true,
    "difficulty": 13,
    "thresholds": {
      "major": 8,
      "severe": 16
    },
    "hp": 3,
    "stress": 7,
    "attackModifier": "+2",
    "attack": {
      "name": "Death Bolt",
      "range": "Far",
      "damage": "2d6+2 mag"
    },
    "intro": "A necromancer charged with preserving the empress’s life beyond death.",
    "experiences": [
      "Dark Magic +4",
      "Protect +2"
    ],
    "motives": "Boost allies, conquer time, hold down enemies, serve the empress, wield death as a weapon",
    "features": [
      {
        "kind": "Action",
        "name": "Invigorate",
        "text": "Mark a Stress to choose up to three allies within Far range. Each one gains advantage on their next attack roll."
      },
      {
        "kind": "Action",
        "name": "Last Grasp",
        "text": "Spend a Fear to choose a PC within Far range. Skeletal hands burst out of the ground at the PC’s feet and Restrain them until the PC breaks free with a successful Strength Roll. When a target Restrained in this way spends Hope, you gain a Fear."
      },
      {
        "kind": "Action",
        "name": "Chill Touch",
        "text": "Mark a Stress to make a standard attack against a target within Melee range. On a success, the target takes standard damage and must mark 1d4 Stress. If the target marks their last Stress from this attack, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:entombed-skin-beetles",
    "slug": "entombed-skin-beetles",
    "name": "Entombed Skin Beetles",
    "tier": 2,
    "type": "Horde (5/HP)",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": {
      "major": 10,
      "severe": 20
    },
    "hp": 5,
    "stress": 3,
    "attackModifier": "+0",
    "attack": {
      "name": "Pincers",
      "range": "Melee",
      "damage": "2d8+2 phy"
    },
    "intro": "Flesh-eating beetles that burrow beneath the skin.",
    "experiences": [
      "Tombs +3"
    ],
    "motives": "Carpet the ground, consume the living, crawl under clothing",
    "features": [
      {
        "kind": "Passive",
        "name": "Horde (2d4+1)",
        "text": "When the Beetles have marked half or more of their HP, their standard attack deals 2d4+1 physical damage instead."
      },
      {
        "kind": "Passive",
        "name": "Momentum",
        "text": "When the Beetles make a successful attack against a PC, you gain a Fear."
      },
      {
        "kind": "Action",
        "name": "Omophagous",
        "text": "Mark a HP to have 5 Beetles burrow under the skin of a PC within Melee range, forcing them to mark a Stress and Infecting them. While Infected, the target takes 6 direct physical damage every time they roll with Fear. This condition is cleared when the PC clears a HP or a Stress."
      }
    ],
    "hpNote": "Horde: 5 per HP"
  },
  {
    "id": "adversary:entombed-stonemason",
    "slug": "entombed-stonemason",
    "name": "Entombed Stonemason",
    "tier": 2,
    "type": "Minion",
    "newInSrd20": true,
    "difficulty": 12,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "-1",
    "attack": {
      "name": "Hammer and Chisel",
      "range": "Melee",
      "damage": "5 phy"
    },
    "intro": "An unfortunate undead laborer chosen by lottery to wall up their empress’s tomb from the inside.",
    "experiences": [
      "Builder +2"
    ],
    "motives": "Never stop working, sacrifice yourself for the empress",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (5)",
        "text": "The Stonemason is defeated when they take any damage. For every 5 damage a PC deals to the Stonemason, the PC defeats an additional Minion within range their attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Entombed Stonemasons within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 5 physical damage each. Combine this damage."
      },
      {
        "kind": "Reaction",
        "name": "The Work Never Ends",
        "text": "When the Stonemason is defeated by an attack that deals physical damage, you can spend a Fear to clear the Stonemason’s HP and Stress."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:failed-experiment",
    "slug": "failed-experiment",
    "name": "Failed Experiment",
    "tier": 2,
    "type": "Standard",
    "newInSrd20": false,
    "difficulty": 13,
    "thresholds": {
      "major": 12,
      "severe": 23
    },
    "hp": 3,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Bite and Claw",
      "range": "Melee",
      "damage": "2d6+5 phy"
    },
    "intro": "A magical necromantic experiment gone wrong, leaving them warped and ungainly.",
    "experiences": [
      "Copycat +3"
    ],
    "motives": "Devour, hunt, track",
    "features": [
      {
        "kind": "Passive",
        "name": "Warped Fortitude",
        "text": "The Experiment is resistant to physical damage."
      },
      {
        "kind": "Passive",
        "name": "Overwhelm",
        "text": "When a target the Experiment attacks has other adversaries within Very Close range, the Experiment deals double damage."
      },
      {
        "kind": "Action",
        "name": "Lurching Lunge",
        "text": "Mark a Stress to spotlight the Experiment as an additional GM move instead of spending Fear."
      }
    ]
  },
  {
    "id": "adversary:falcon",
    "slug": "falcon",
    "name": "Falcon",
    "tier": 1,
    "type": "Skulk",
    "newInSrd20": true,
    "difficulty": 12,
    "thresholds": {
      "major": 5,
      "severe": 8
    },
    "hp": 3,
    "stress": 3,
    "attackModifier": "+2",
    "attack": {
      "name": "Talons",
      "range": "Melee",
      "damage": "1d6+1 phy"
    },
    "intro": "A bird of prey that has long, pointed wings and a notched beak.",
    "experiences": [
      "Keen Senses +4",
      "Fly +3"
    ],
    "motives": "Circle, clutch, dive, spy",
    "features": [
      {
        "kind": "Passive",
        "name": "Nimble Flyer",
        "text": "While flying, the Falcon gains a +3 bonus to its Difficulty."
      },
      {
        "kind": "Action",
        "name": "Dive Bomb",
        "text": "Mark a Stress to make a standard attack against a target from above. The Falcon gains a +2 bonus to the attack and damage rolls."
      }
    ]
  },
  {
    "id": "adversary:fallen-shock-troop",
    "slug": "fallen-shock-troop",
    "name": "Fallen Shock Troop",
    "tier": 4,
    "type": "Minion",
    "newInSrd20": false,
    "difficulty": 18,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "+2",
    "attack": {
      "name": "Cursed Axe",
      "range": "Very Close",
      "damage": "12 phy"
    },
    "intro": "A cursed soul bound to the Fallen’s will.",
    "experiences": [],
    "motives": "Crush, dominate, earn relief, punish",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (12)",
        "text": "The Shock Troop is defeated when they take any damage. For every 12 damage a PC deals to the Shock Troop, defeat an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Passive",
        "name": "Aura of Doom",
        "text": "When a PC marks HP from an attack by the Shock Troop, they lose a Hope."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Fallen Shock Troops within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 12 physical damage each. Combine this damage."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:fallen-sorcerer",
    "slug": "fallen-sorcerer",
    "name": "Fallen Sorcerer",
    "tier": 4,
    "type": "Support",
    "newInSrd20": false,
    "difficulty": 19,
    "thresholds": {
      "major": 26,
      "severe": 42
    },
    "hp": 6,
    "stress": 5,
    "attackModifier": "+4",
    "attack": {
      "name": "Corrupted Staff",
      "range": "Far",
      "damage": "4d6+10 mag"
    },
    "intro": "A powerful mage bound by the bargains they made in life.",
    "experiences": [
      "Ancient Knowledge +2"
    ],
    "motives": "Acquire, dishearten, dominate, torment",
    "features": [
      {
        "kind": "Action",
        "name": "Conflagration",
        "text": "Spend a Fear to unleash an all-consuming firestorm and make an attack against all targets within Close range. Targets the Sorcerer succeeds against take 2d10+6 direct magic damage."
      },
      {
        "kind": "Action",
        "name": "Nightmare Tableau",
        "text": "Mark a Stress to trap a target within Far range in a powerful illusion of their worst fears. While trapped, the target is Restrained and Vulnerable until they break free, ending both conditions, with a successful Instinct Roll."
      },
      {
        "kind": "Reaction",
        "name": "Slippery",
        "text": "When the Sorcerer takes damage from an attack, they can teleport up to Far range."
      },
      {
        "kind": "Reaction",
        "name": "Shackles of Guilt",
        "text": "Countdown (Loop 2d6). When the Sorcerer is in the spotlight for the first time, activate the countdown. When it triggers, all targets within Far range become Vulnerable and must mark a Stress as they relive their greatest regrets. A target can break free from their regret with a successful Presence or Strength Roll. When a PC fails to break free, they lose a Hope."
      }
    ]
  },
  {
    "id": "adversary:fallen-warlord-realm-breaker",
    "slug": "fallen-warlord-realm-breaker",
    "name": "Fallen Warlord Realm-Breaker",
    "tier": 4,
    "type": "Solo",
    "newInSrd20": false,
    "difficulty": 20,
    "thresholds": {
      "major": 36,
      "severe": 66
    },
    "hp": 8,
    "stress": 5,
    "attackModifier": "+7",
    "attack": {
      "name": "Barbed Whip",
      "range": "Close",
      "damage": "4d8+7 phy"
    },
    "intro": "A Fallen God, wreathed in rage and resentment, bearing millennia of experience in breaking heroes’ spirits.",
    "experiences": [
      "Conquest +3",
      "History +2",
      "Intimidation +3"
    ],
    "motives": "Corrupt, dominate, punish, break the weak",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (2)",
        "text": "The Realm-Breaker can be spotlighted up to two times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Firespite Plate Armor",
        "text": "When the Realm-Breaker takes damage, reduce it by 2d10."
      },
      {
        "kind": "Action",
        "name": "Tormenting Lash",
        "text": "Mark a Stress to make a standard attack against all targets within Very Close range. When a target uses armor to reduce damage from this attack, they must mark 2 Armor Slots."
      },
      {
        "kind": "Reaction",
        "name": "All-Consuming Rage",
        "text": "Countdown (Decreasing 8). When the Realm-Breaker is in the spotlight for the first time, activate the countdown. When it triggers, create a torrent of incarnate rage that rends flesh from bone. All targets within Far range must make a Presence Reaction Roll. Targets who fail take 2d6+10 direct magic damage. Targets who succeed take half damage. For each HP marked from this damage, summon a Fallen Shock Troop within Very Close range of the target who marked that HP. If the countdown ever decreases its maximum value to 0, the Realm-Breaker marks their remaining HP and all targets within Far range must mark all remaining HP and make a death move."
      },
      {
        "kind": "Reaction",
        "name": "Doombringer",
        "text": "When a target marks HP from an attack by the Realm-Breaker, all PCs within Far range of the target must lose a Hope."
      },
      {
        "kind": "Reaction",
        "name": "I Have Never Known Defeat (Phase Change)",
        "text": "When the Realm-Breaker marks their last HP, replace them with the Undefeated Champion and immediately spotlight them."
      }
    ]
  },
  {
    "id": "adversary:fallen-warlord-undefeated-champion",
    "slug": "fallen-warlord-undefeated-champion",
    "name": "Fallen Warlord Undefeated Champion",
    "tier": 4,
    "type": "Solo",
    "newInSrd20": false,
    "difficulty": 18,
    "thresholds": {
      "major": 35,
      "severe": 58
    },
    "hp": 11,
    "stress": 5,
    "attackModifier": "+8",
    "attack": {
      "name": "Heart-Shattering Sword",
      "range": "Very Close",
      "damage": "4d12+13 phy"
    },
    "intro": "That which only the most feared have a chance to fear.",
    "experiences": [
      "Conquest +3",
      "History +2",
      "Intimidation +3"
    ],
    "motives": "Dispatch merciless death, punish the defiant, secure victory at any cost",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Undefeated Champion can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Faltering Armor",
        "text": "When the Undefeated Champion takes damage, reduce it by 1d10."
      },
      {
        "kind": "Action",
        "name": "Shattering Strike",
        "text": "Mark a Stress to make a standard attack against all targets within Very Close range. PCs the Champion succeeds against lose a number of Hope equal to the HP they marked from this attack."
      },
      {
        "kind": "Action",
        "name": "Endless Legions",
        "text": "Spend a Fear to summon a number of Fallen Shock Troops equal to twice the number of PCs. The Shock Troops appear at Far range."
      },
      {
        "kind": "Reaction",
        "name": "Circle of Defilement",
        "text": "Countdown (1d8). When the Undefeated Champion is in the spotlight for the first time, activate the countdown. When it triggers, activate a magical circle covering an area within Far range of the Champion. A target within that area is Vulnerable until they leave the circle. The circle can be removed by dealing Severe damage to the Undefeated Champion."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Undefeated Champion makes a successful attack against a PC, you gain a Fear."
      },
      {
        "kind": "Reaction",
        "name": "Doombringer",
        "text": "When a target marks HP from an attack by the Undefeated Champion, all PCs within Far range of the target lose a Hope."
      }
    ]
  },
  {
    "id": "adversary:fellmounted-shadow-king",
    "slug": "fellmounted-shadow-king",
    "name": "Fellmounted Shadow King",
    "tier": 3,
    "type": "Support",
    "newInSrd20": true,
    "difficulty": 15,
    "thresholds": {
      "major": 24,
      "severe": 38
    },
    "hp": 8,
    "stress": 5,
    "attackModifier": "+4",
    "attack": {
      "name": "Cursed Lance",
      "range": "Close",
      "damage": "3d10+6 mag"
    },
    "intro": "The shade of a forgotten ruler, cursed to patrol the skies atop a winged eel in the service of an even greater evil.",
    "experiences": [
      "Seeker +3"
    ],
    "motives": "Find magic items, inspire fear, patrol skies",
    "features": [
      {
        "kind": "Passive",
        "name": "Fellmount",
        "text": "While the Shadow King is on his mount, he gains a +2 bonus to his Difficulty. When the Shadow King takes Severe damage, he’s knocked from his mount. If the Shadow King is unmounted, his mount disappears until you mark a Stress to summon it again."
      },
      {
        "kind": "Passive",
        "name": "Light and Shadow",
        "text": "The Shadow King has advantage on attack rolls while in shadow or darkness and disadvantage on attack rolls while in bright light."
      },
      {
        "kind": "Passive",
        "name": "Relic Hunter",
        "text": "The Shadow King has advantage on attack rolls against PCs who have magic weapons or armor equipped."
      },
      {
        "kind": "Action",
        "name": "Hellsong",
        "text": "Spend 2 Fear to have the Shadow King’s mount unleash a spine-chilling screech that echoes over the battlefield. Each PC within Far range must make a Presence Reaction Roll (18). Targets who succeed must mark a Stress. Targets who fail must mark a Stress and lose a Hope. If a PC can’t lose a Hope, you gain 2 Fear."
      },
      {
        "kind": "Reaction",
        "name": "Air Support",
        "text": "Three times per scene, you can spend a Fear to have an ally within Far range reroll a failed attack with advantage."
      }
    ]
  },
  {
    "id": "adversary:fire-titan",
    "slug": "fire-titan",
    "name": "Fire Titan",
    "tier": 3,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 18,
    "thresholds": {
      "major": 19,
      "severe": 35
    },
    "hp": 10,
    "stress": 5,
    "attackModifier": "+3",
    "attack": {
      "name": "Greatsword",
      "range": "Close",
      "damage": "3d12+4 phy"
    },
    "intro": "An armor-clad goliath who has ash-gray skin and fiery hair and wields a masterwork greatsword crafted in their own smithy.",
    "experiences": [
      "Smithing +5",
      "Tactics +3"
    ],
    "motives": "Act valorously, make war, think tactically",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Titan can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Masterwork Armor",
        "text": "Countdown (3). When the Titan first appears, activate the countdown. It ticks down when the Titan takes Major or Severe damage. Until the countdown triggers, reduce incoming damage by 1d12. When it triggers, the Titan gains a +1 bonus to their Difficulty and attack rolls."
      },
      {
        "kind": "Passive",
        "name": "Momentum",
        "text": "When the Titan makes a successful attack against a PC, you gain a Fear."
      },
      {
        "kind": "Action",
        "name": "Hurl Rock",
        "text": "Mark a Stress to choose a point within Far range, then make an attack against all targets between the Titan and that point. Targets the Titan succeeds against take 3d12 physical damage."
      },
      {
        "kind": "Action",
        "name": "Skull Splitter",
        "text": "Mark a Stress to place a token on this stat block. The next time the Titan is spotlighted, you must spend the token from this stat block and make an attack against a PC within Close range. On a success, deal 3d20+5 direct physical damage. On a failure, the target marks a Stress."
      },
      {
        "kind": "Reaction",
        "name": "Blazing Heart",
        "text": "When the Titan marks half or more of their HP, you can spend a Fear and mark any number of Stress to clear a number of HP equal to the number of Stress marked."
      }
    ]
  },
  {
    "id": "adversary:fire-titan-warlord",
    "slug": "fire-titan-warlord",
    "name": "Fire Titan Warlord",
    "tier": 4,
    "type": "Leader",
    "newInSrd20": true,
    "difficulty": 21,
    "thresholds": {
      "major": 33,
      "severe": 66
    },
    "hp": 9,
    "stress": 8,
    "attackModifier": "+6",
    "attack": {
      "name": "Maul",
      "range": "Very Close",
      "damage": "4d10+10 phy"
    },
    "intro": "A smoldering, battle-obsessed goliath wearing bespoke armor and wielding a massive maul.",
    "experiences": [
      "Tactics +4"
    ],
    "motives": "Compete against rivals, conquer the weak, craft colossal war machines",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (2)",
        "text": "The Warlord can be spotlighted up to two times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Colossus Crafter",
        "text": "Countdown (6). When the Warlord enters the scene, activate the countdown. It ticks down when the Warlord is spotlighted. When it triggers, summon the Gargantuan War Machine, which appears at the edge of the battlefield and immediately takes the spotlight."
      },
      {
        "kind": "Action",
        "name": "Release the Hounds",
        "text": "Spend a Fear to have the Warlord summon two Demonic Hound Packs, which appear at Close range and immediately take the spotlight."
      },
      {
        "kind": "Action",
        "name": "Spinning Strike",
        "text": "Mark a Stress to make a standard attack against all targets within Very Close range and gain a Fear."
      },
      {
        "kind": "Action",
        "name": "Ground-Breaking",
        "text": "Spend a Fear to have the Warlord crack the earth with a downward swing of their maul and make an attack against a group within Close range. Targets the attack succeeds against take 4d10+10 direct damage. The area becomes rough terrain, and a PC must succeed on an Agility Reaction Roll (16) to move through it."
      }
    ]
  },
  {
    "id": "adversary:flock-of-feather-fiends",
    "slug": "flock-of-feather-fiends",
    "name": "Flock of Feather Fiends",
    "tier": 2,
    "type": "Horde (3/HP)",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": {
      "major": 10,
      "severe": 20
    },
    "hp": 5,
    "stress": 3,
    "attackModifier": "+0",
    "attack": {
      "name": "Peck and Claw",
      "range": "Melee",
      "damage": "2d6+2 mag"
    },
    "intro": "A flock of undead crow corpses, eyes aglow with necroplasmic light.",
    "experiences": [
      "Fly +2",
      "Swarm +2"
    ],
    "motives": "Caw incessantly, claw faces, flutter through the air, peck eyes",
    "features": [
      {
        "kind": "Passive",
        "name": "Horde (1d6+1)",
        "text": "When the Flock has marked half or more of its HP, its standard attack deals 1d6+1 magic damage instead."
      },
      {
        "kind": "Action",
        "name": "Maddening Cacophony",
        "text": "Mark a Stress to force each PC within Very Close range to make an Instinct Reaction Roll. Targets who fail must spend a Hope or become Vulnerable until they deal damage to the Flock or the Flock is defeated."
      }
    ],
    "hpNote": "Horde: 3 per HP"
  },
  {
    "id": "adversary:fowlbear",
    "slug": "fowlbear",
    "name": "Fowlbear",
    "tier": 2,
    "type": "Bruiser",
    "newInSrd20": true,
    "difficulty": 15,
    "thresholds": {
      "major": 14,
      "severe": 28
    },
    "hp": 7,
    "stress": 4,
    "attackModifier": "+3",
    "attack": {
      "name": "Goose Teeth & Bear Claws",
      "range": "Very Close",
      "damage": "2d12+2 phy"
    },
    "intro": "A grizzly bear with a feathery hide and the head of a giant goose.",
    "experiences": [
      "Keen Senses +3",
      "Ponds +3"
    ],
    "motives": "Drive prey into an ambush, fight to the death, hunt in pairs",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (2)",
        "text": "The Fowlbear can be spotlighted up to two times per GM turn. Spend Fear as usual to spotlight it."
      },
      {
        "kind": "Action",
        "name": "Double Strike",
        "text": "Mark a Stress to make two standard attacks. If both attacks succeed against the same target, combine the damage."
      },
      {
        "kind": "Action",
        "name": "Dread Honk",
        "text": "Spend a Fear to have the Fowlbear unleash a terrifying, ear-splitting goose honk. Each PC within Close range must make a Presence Reaction Roll. Targets who fail must mark a Stress, move away from the Fowlbear to Far range, and become Vulnerable until the Fowlbear deals damage to them. Targets who succeed must mark a Stress or move away from the Fowlbear to Far range."
      }
    ]
  },
  {
    "id": "adversary:frost-titan",
    "slug": "frost-titan",
    "name": "Frost Titan",
    "tier": 3,
    "type": "Bruiser",
    "newInSrd20": true,
    "difficulty": 17,
    "thresholds": {
      "major": 22,
      "severe": 40
    },
    "hp": 10,
    "stress": 4,
    "attackModifier": "+7",
    "attack": {
      "name": "Dual Axes",
      "range": "Very Close",
      "damage": "3d10+2 phy"
    },
    "intro": "A blue-skinned goliath who has rimed hair and wears trophies of past battles.",
    "experiences": [
      "Cold +3",
      "War +3"
    ],
    "motives": "Claim trophies, raid and pillage, test mettle",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (2)",
        "text": "The Titan can be spotlighted up to two times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Action",
        "name": "War Horn",
        "text": "Mark a Stress to force each PC within Far range to succeed on a Presence Reaction Roll or mark a Stress and become Vulnerable until after the next attack against them."
      },
      {
        "kind": "Action",
        "name": "Bull Rush",
        "text": "Mark a Stress to move up to Close range and make an attack roll against a target within Melee range. On a success, deal 4d10+2 physical damage and knock the target back to Close range."
      },
      {
        "kind": "Reaction",
        "name": "Cleaving Strike",
        "text": "When a PC marks HP from the Titan’s standard attack, you can mark a Stress to force another PC within Very Close range who the attack would have succeeded against to mark the same number of HP."
      },
      {
        "kind": "Reaction",
        "name": "Trophy Hunter",
        "text": "When the Titan defeats a PC, the Titan takes the PC’s most valuable possession as a trophy."
      }
    ]
  },
  {
    "id": "adversary:fungispunj-sporeling",
    "slug": "fungispunj-sporeling",
    "name": "Fungispunj Sporeling",
    "tier": 2,
    "type": "Minion",
    "newInSrd20": true,
    "difficulty": 13,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "-1",
    "attack": {
      "name": "Neuro Spore",
      "range": "Very Close",
      "damage": "4 mag"
    },
    "intro": "A halfling-sized mushroom creature that defends itself from attackers with tiny puffs of neurotoxic spores.",
    "experiences": [
      "Darkness +3"
    ],
    "motives": "Avoid violence, spray attackers",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (6)",
        "text": "The Sporeling is defeated when it takes any damage. For every 6 damage a PC deals to the Sporeling, the PC defeats an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Fungispunj Sporelings within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 4 magic damage each. Combine this damage."
      },
      {
        "kind": "Action",
        "name": "Form Up",
        "text": "Spend a Fear to combine three Sporelings within a Close area and replace them with a Fungispunj Sporophore."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:fungispunj-sporophore",
    "slug": "fungispunj-sporophore",
    "name": "Fungispunj Sporophore",
    "tier": 2,
    "type": "Leader",
    "newInSrd20": true,
    "difficulty": 16,
    "thresholds": {
      "major": 12,
      "severe": 24
    },
    "hp": 6,
    "stress": 5,
    "attackModifier": "+2",
    "attack": {
      "name": "Spongy Fist",
      "range": "Very Close",
      "damage": "2d8+4 phy"
    },
    "intro": "A giant mushroom creature that can command the dead.",
    "experiences": [
      "Commander +5",
      "Guardian +4"
    ],
    "motives": "Awaken the fallen, defend the colony, spread spores",
    "features": [
      {
        "kind": "Action",
        "name": "Neurotoxic Spore Cloud",
        "text": "Mark a Stress to have the Sporophore spray a cloud of spores on all targets within Close range. Each PC must succeed on a Agility Reaction Roll or become Poisoned until they spend a Hope to clear the condition. While Poisoned, a target must roll a d6 before they make an action roll. On a result of 4 or lower, they must mark a Stress."
      },
      {
        "kind": "Action",
        "name": "Reanimator",
        "text": "Spend a Fear to have the Sporophore spray a corpse within Very Close range with a cloud of psychic spores. The corpse clears all HP and Stress, then reanimates under the psychic control of the Sporophore. When the Sporophore is spotlighted, you can also spotlight all corpses it controls."
      },
      {
        "kind": "Action",
        "name": "Colony",
        "text": "Mark any number of Stress to have the Sporophore summon an equal number of Fungispunj Sporelings within Close range."
      },
      {
        "kind": "Reaction",
        "name": "Mind Meld",
        "text": "All Fungispunj can telepathically communicate with one another. When the Sporophore would be forced to mark Stress from an attack, it can cause Fungispunj allies in the scene to mark that Stress in its place, distributed among allies as it chooses."
      }
    ]
  },
  {
    "id": "adversary:gargantuan-sea-turtle",
    "slug": "gargantuan-sea-turtle",
    "name": "Gargantuan Sea Turtle",
    "tier": 3,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 18,
    "thresholds": {
      "major": 21,
      "severe": 41
    },
    "hp": 10,
    "stress": 6,
    "attackModifier": "+7",
    "attack": {
      "name": "Crushing Jaws",
      "range": "Very Close",
      "damage": "3d12+7 phy"
    },
    "intro": "A monstrous sea turtle that has an adamantine shell and beak.",
    "experiences": [
      "Open Sea +5"
    ],
    "motives": "Acquire riches, capsize trading vessels, lie in wait, use the waves as cover",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Turtle can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight it."
      },
      {
        "kind": "Passive",
        "name": "Piercing Bite",
        "text": "When the Turtle makes a successful standard attack against a PC, the PC must either mark an Armor Slot without receiving its benefit or take double damage."
      },
      {
        "kind": "Action",
        "name": "Tail Bash",
        "text": "Mark a Stress to make a standard attack against all PCs behind the Turtle within Very Close range. On a success, a target takes an extra 1d12 physical damage and is pushed away from the Turtle to Close range."
      },
      {
        "kind": "Action",
        "name": "Gigaton Splash",
        "text": "Spend a Fear to have the Turtle use its weight to unleash an unstoppable wall of water that targets all creatures within Far range. Each PC must make a Strength Reaction Roll to navigate the tide. Targets who fail are pushed away from the Turtle to Close range, take 4d8 physical damage, and become temporarily Vulnerable. Targets who succeed must mark a Stress. For each target who failed, you gain a Fear."
      },
      {
        "kind": "Action",
        "name": "Steam Breath",
        "text": "Spend 2 Fear to have the Turtle release a blast of superheated steam targeting all PCs in front of it within Close range. Each target must make an Agility Reaction Roll. Targets who fail take 4d8 magic damage and become temporarily Vulnerable. Targets who succeed must choose to either mark a Stress or take half damage."
      }
    ]
  },
  {
    "id": "adversary:gargantuan-war-machine",
    "slug": "gargantuan-war-machine",
    "name": "Gargantuan War Machine",
    "tier": 4,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 20,
    "thresholds": {
      "major": 48,
      "severe": 88
    },
    "hp": 10,
    "stress": 6,
    "attackModifier": "+7",
    "attack": {
      "name": "Fists of Iron",
      "range": "Close",
      "damage": "4d12+10 phy"
    },
    "intro": "A 100-foot-tall adamantine construct that has gemstone eyes, powered by a chest crucible of elemental flame.",
    "experiences": [
      "Unbreakable +3"
    ],
    "motives": "Crush, destroy",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Machine can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight it."
      },
      {
        "kind": "Passive",
        "name": "Awesome Size",
        "text": "When the Machine enters the battlefield, each PC must either lose a Hope or mark 1d4 Stress."
      },
      {
        "kind": "Action",
        "name": "Rocket Punch",
        "text": "Mark a Stress to make an attack against a PC within Close range. On a success, the target takes 4d12+10 direct physical damage and marks 2 Armor Slots without gaining their benefits."
      },
      {
        "kind": "Action",
        "name": "Ground-Breaking Stomp",
        "text": "Spend a Fear to choose a point within Close range and make an attack roll against all enemies within Close range of that point. Targets the attack succeeds against take 4d12 direct physical damage and are Vulnerable until they are spotlighted. Additionally, the entire area becomes rubble, and a PC must succeed on an Agility Reaction Roll (16) to move through it."
      },
      {
        "kind": "Reaction",
        "name": "Supercharged",
        "text": "Countdown (Loop 2d6). When the Machine is spotlighted for the first time, activate the countdown. It ticks down each time the Machine is spotlighted. When it triggers, place a token on this stat block as the Machine’s chest crucible flares with magical flame. For each token on this stat block, the Machine gains a +1 bonus to Difficulty and attack rolls, and its standard attack deals an extra 1d12 damage. Remove a token when the Machine takes Severe damage."
      }
    ]
  },
  {
    "id": "adversary:gargoyle",
    "slug": "gargoyle",
    "name": "Gargoyle",
    "tier": 2,
    "type": "Bruiser",
    "newInSrd20": true,
    "difficulty": 13,
    "thresholds": {
      "major": 14,
      "severe": 28
    },
    "hp": 8,
    "stress": 2,
    "attackModifier": "+2",
    "attack": {
      "name": "Stone Claws",
      "range": "Melee",
      "damage": "2d10+3 phy"
    },
    "intro": "A magically animated statue resembling a terrifying beast or demon.",
    "experiences": [
      "Camouflage +4",
      "Ruins +3"
    ],
    "motives": "Hide in plain sight, overwatch, swoop down",
    "features": [
      {
        "kind": "Passive",
        "name": "Unliving",
        "text": "The Gargoyle has resistance to magic damage."
      },
      {
        "kind": "Action",
        "name": "Swooping Strike",
        "text": "Choose a point within Far range. The Gargoyle moves to that point and makes a standard attack against one target along its path."
      },
      {
        "kind": "Reaction",
        "name": "Petrifying Slash",
        "text": "When the Gargoyle deals damage, the target must succeed on a Strength Reaction Roll or become Vulnerable. If the target is already Vulnerable, they become Restrained. If the target is already Vulnerable and Restrained, they must make a death move. The PC can spend a Hope per condition to clear it."
      }
    ]
  },
  {
    "id": "adversary:ghastly-legion",
    "slug": "ghastly-legion",
    "name": "Ghastly Legion",
    "tier": 4,
    "type": "Horde (10/HP)",
    "newInSrd20": true,
    "difficulty": 17,
    "thresholds": {
      "major": 25,
      "severe": 45
    },
    "hp": 8,
    "stress": 5,
    "attackModifier": "+2",
    "attack": {
      "name": "Spectral Armaments",
      "range": "Close",
      "damage": "4d6+10 mag"
    },
    "intro": "A teeming army of ghosts roused from dreamless slumber to fulfill their ancient oath.",
    "experiences": [
      "Tactics +2"
    ],
    "motives": "Overwhelm, serve, swarm",
    "features": [
      {
        "kind": "Passive",
        "name": "Horde (2d6+5)",
        "text": "When the Legion has marked half or more of its HP, its standard attack deals 2d6+5 magic damage instead."
      },
      {
        "kind": "Passive",
        "name": "Necroplasmic",
        "text": "The Legion is immune to physical damage and takes double magic damage."
      },
      {
        "kind": "Reaction",
        "name": "Final Act",
        "text": "When the Legion is defeated, it makes a standard attack against all targets within Close range before being dispelled."
      }
    ],
    "hpNote": "Horde: 10 per HP"
  },
  {
    "id": "adversary:giant-beastmaster",
    "slug": "giant-beastmaster",
    "name": "Giant Beastmaster",
    "tier": 2,
    "type": "Leader",
    "newInSrd20": false,
    "difficulty": 16,
    "thresholds": {
      "major": 12,
      "severe": 24
    },
    "hp": 6,
    "stress": 5,
    "attackModifier": "+2",
    "attack": {
      "name": "Longbow",
      "range": "Far",
      "damage": "2d8+4 phy"
    },
    "intro": "A leather-clad warrior bearing a whip and massive bow.",
    "experiences": [
      "Animal Handling +3"
    ],
    "motives": "Command, make a living, maneuver, pin down, protect companion animals",
    "features": [
      {
        "kind": "Passive",
        "name": "Two as One",
        "text": "When the Beastmaster is spotlighted, you can also spotlight a Tier 1 animal adversary currently under their control."
      },
      {
        "kind": "Action",
        "name": "Pinning Strike",
        "text": "Make a standard attack against a target. On a success, you can mark a Stress to pin them to a nearby surface. The pinned target is Restrained until they break free with a successful Finesse or Strength Roll."
      },
      {
        "kind": "Action",
        "name": "Deadly Companion",
        "text": "Twice per scene, summon a Bear, Dire Wolf, or similar Tier 1 animal adversary under the Beastmaster’s control. The adversary appears at Close range and is immediately spotlighted."
      }
    ]
  },
  {
    "id": "adversary:giant-brawler",
    "slug": "giant-brawler",
    "name": "Giant Brawler",
    "tier": 2,
    "type": "Bruiser",
    "newInSrd20": false,
    "difficulty": 15,
    "thresholds": {
      "major": 14,
      "severe": 28
    },
    "hp": 7,
    "stress": 4,
    "attackModifier": "+2",
    "attack": {
      "name": "Warhammer",
      "range": "Very Close",
      "damage": "2d12+3 phy"
    },
    "intro": "An especially muscular giant wielding a warhammer larger than a human.",
    "experiences": [
      "Intrusion +2"
    ],
    "motives": "Make a living, overwhelm, slam, topple",
    "features": [
      {
        "kind": "Action",
        "name": "Battering Ram",
        "text": "Mark a Stress to have the Brawler charge at an inanimate object within Close range they could feasibly smash (such as a wall, cart, or market stand) and destroy it. All targets within Very Close range of the object must succeed on an Agility Reaction Roll or take 2d4+3 physical damage from the shrapnel."
      },
      {
        "kind": "Reaction",
        "name": "Bloody Reprisal",
        "text": "When the Brawler marks 2 or more HP from an attack within Very Close range, you can make a standard attack against the attacker. On a success, the Brawler deals 2d6+15 physical damage instead of their standard damage."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Brawler makes a successful attack against a PC, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:giant-eagle",
    "slug": "giant-eagle",
    "name": "Giant Eagle",
    "tier": 2,
    "type": "Skulk",
    "newInSrd20": false,
    "difficulty": 14,
    "thresholds": {
      "major": 8,
      "severe": 19
    },
    "hp": 4,
    "stress": 4,
    "attackModifier": "+1",
    "attack": {
      "name": "Claws and Beak",
      "range": "Very Close",
      "damage": "2d6+3 phy"
    },
    "intro": "A giant bird of prey with blood-stained talons.",
    "experiences": [],
    "motives": "Hunt prey, stay mobile, strike decisively",
    "features": [
      {
        "kind": "Passive",
        "name": "Flight",
        "text": "While flying, the Eagle gains a +3 bonus to their Difficulty."
      },
      {
        "kind": "Action",
        "name": "Deadly Dive",
        "text": "Mark a Stress to attack a target within Far range. On a success, deal 2d10+2 physical damage and knock the target over, making them Vulnerable until they next act."
      },
      {
        "kind": "Action",
        "name": "Take Off",
        "text": "Make an attack against a target within Very Close range. On a success, deal 2d4+3 physical damage and the target must succeed on an Agility Reaction Roll or become temporarily Restrained within the Eagle’s massive talons. If the target is Restrained, the Eagle immediately lifts into the air to Very Far range above the battlefield while holding them."
      },
      {
        "kind": "Action",
        "name": "Deadly Drop",
        "text": "While flying, the Eagle can drop a Restrained target they are holding. When dropped, the target is no longer Restrained but starts falling. If their fall isn’t prevented during the PCs’ next action, the target takes 2d20 physical damage when they land."
      }
    ]
  },
  {
    "id": "adversary:giant-mosquitoes",
    "slug": "giant-mosquitoes",
    "name": "Giant Mosquitoes",
    "tier": 1,
    "type": "Horde (5/HP)",
    "newInSrd20": false,
    "difficulty": 10,
    "thresholds": {
      "major": 5,
      "severe": 9
    },
    "hp": 6,
    "stress": 3,
    "attackModifier": "-2",
    "attack": {
      "name": "Proboscis",
      "range": "Melee",
      "damage": "1d8+3 phy"
    },
    "intro": "Dozens of fist-sized mosquitoes, flying together for protection.",
    "experiences": [
      "Camouflage +2"
    ],
    "motives": "Fly away, harass, steal blood",
    "features": [
      {
        "kind": "Passive",
        "name": "Horde (1d4+1)",
        "text": "When the Mosquitoes have marked half or more of their HP, their standard attack deals 1d4+1 physical damage instead."
      },
      {
        "kind": "Passive",
        "name": "Flying",
        "text": "While flying, the Mosquitoes have a +2 bonus to their Difficulty."
      },
      {
        "kind": "Reaction",
        "name": "Bloodsucker",
        "text": "When the Mosquitoes’ attack causes a target to mark HP, you can mark a Stress to force the target to mark an additional HP."
      }
    ],
    "hpNote": "Horde: 5 per HP"
  },
  {
    "id": "adversary:giant-octopus",
    "slug": "giant-octopus",
    "name": "Giant Octopus",
    "tier": 2,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": {
      "major": 13,
      "severe": 26
    },
    "hp": 10,
    "stress": 5,
    "attackModifier": "+3",
    "attack": {
      "name": "Arm Whip",
      "range": "Close",
      "damage": "2d10 phy"
    },
    "intro": "A monstrous, aquatic mollusk that has eight sucker-bearing arms and a hard, beaklike jaw.",
    "experiences": [
      "Intelligent +3"
    ],
    "motives": "Crush and bite, grapple, harry sailing vessels, hunt prey",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Octopus can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight it."
      },
      {
        "kind": "Passive",
        "name": "Armed and Dangerous",
        "text": "When the Octopus first appears, place a d8 on this stat block with the 8 value facing up. When the Octopus makes a successful standard attack against a PC, you can add the die’s value to the damage dealt. After you add its value to a roll, decrease the die’s value by 1."
      },
      {
        "kind": "Action",
        "name": "Grapple",
        "text": "When the Octopus succeeds on a standard attack, you can spend a Fear to have the Octopus Grapple the target. While Grappled, the target is Restrained and Vulnerable until they break free with a successful Strength or Finesse Roll."
      },
      {
        "kind": "Action",
        "name": "Crush",
        "text": "Mark a Stress to deal 3d8 direct physical damage to a target Grappled by the Octopus."
      }
    ]
  },
  {
    "id": "adversary:giant-rat",
    "slug": "giant-rat",
    "name": "Giant Rat",
    "tier": 1,
    "type": "Minion",
    "newInSrd20": false,
    "difficulty": 10,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "-4",
    "attack": {
      "name": "Claws",
      "range": "Melee",
      "damage": "1 phy"
    },
    "intro": "A cat-sized rodent skilled at scavenging and survival.",
    "experiences": [
      "Keen Senses +3"
    ],
    "motives": "Burrow, hunger, scavenge, wear down",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (3)",
        "text": "The Rat is defeated when they take any damage. For every 3 damage a PC deals to the Rat, defeat an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Giant Rats within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 1 physical damage each. Combine this damage."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:giant-recruit",
    "slug": "giant-recruit",
    "name": "Giant Recruit",
    "tier": 2,
    "type": "Minion",
    "newInSrd20": false,
    "difficulty": 13,
    "thresholds": null,
    "hp": 1,
    "stress": 2,
    "attackModifier": "+1",
    "attack": {
      "name": "Warhammer",
      "range": "Very Close",
      "damage": "5 phy"
    },
    "intro": "A giant fighter wearing borrowed armor.",
    "experiences": [],
    "motives": "Batter, make a living, overwhelm, terrify",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (7)",
        "text": "The Recruit is defeated when they take any damage. For every 7 damage a PC deals to the Recruit, defeat an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Giant Recruits within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 5 physical damage each. Combine this damage."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:giant-scorpion",
    "slug": "giant-scorpion",
    "name": "Giant Scorpion",
    "tier": 1,
    "type": "Bruiser",
    "newInSrd20": false,
    "difficulty": 13,
    "thresholds": {
      "major": 7,
      "severe": 13
    },
    "hp": 6,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Pincers",
      "range": "Melee",
      "damage": "1d12+2 phy"
    },
    "intro": "A human-sized arachnid with tearing claws and a stinging tail.",
    "experiences": [
      "Camouflage +2"
    ],
    "motives": "Ambush, feed, grapple, poison",
    "features": [
      {
        "kind": "Action",
        "name": "Double Strike",
        "text": "Mark a Stress to make a standard attack against two targets within Melee range."
      },
      {
        "kind": "Action",
        "name": "Venomous Stinger",
        "text": "Make an attack against a target within Very Close range. On a success, spend a Fear to deal 1d4+4 physical damage and Poison them until their next rest or they succeed on a Knowledge Roll (16). While Poisoned, the target must roll a d6 before they make an action roll. On a result of 4 or lower, they must mark a Stress."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Scorpion makes a successful attack against a PC, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:glass-snake",
    "slug": "glass-snake",
    "name": "Glass Snake",
    "tier": 1,
    "type": "Standard",
    "newInSrd20": false,
    "difficulty": 14,
    "thresholds": {
      "major": 6,
      "severe": 10
    },
    "hp": 5,
    "stress": 3,
    "attackModifier": "+2",
    "attack": {
      "name": "Glass Fangs",
      "range": "Very Close",
      "damage": "1d8+2 phy"
    },
    "intro": "A clear serpent with a massive head that leaves behind a glass shard trail wherever they go.",
    "experiences": [],
    "motives": "Climb, feed, keep distance, scare",
    "features": [
      {
        "kind": "Passive",
        "name": "Armor-Shredding Shards",
        "text": "After a successful attack against the Snake within Melee range, the attacker must mark an Armor Slot. If they can’t mark an Armor Slot, they must mark an HP."
      },
      {
        "kind": "Action",
        "name": "Spinning Serpent",
        "text": "Mark a Stress to make an attack against all targets within Very Close range. Targets the Snake succeeds against take 1d6+1 physical damage."
      },
      {
        "kind": "Action",
        "name": "Spitter",
        "text": "Spend a Fear to introduce a d6 Spitter Die. When the Snake is in the spotlight, roll this die. On a result of 5 or higher, all targets in front of the Snake within Far range must succeed on an Agility Reaction Roll or take 1d4 physical damage. The Snake can take the spotlight a second time this GM turn."
      }
    ]
  },
  {
    "id": "adversary:gobstalker",
    "slug": "gobstalker",
    "name": "Gobstalker",
    "tier": 2,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 15,
    "thresholds": {
      "major": 10,
      "severe": 20
    },
    "hp": 8,
    "stress": 6,
    "attackModifier": "+2",
    "attack": {
      "name": "Mouth Tentacles",
      "range": "Very Close",
      "damage": "2d6+3 phy"
    },
    "intro": "A fleshy, floating ball of teeth that has numerous eyes and a bundle of questing mouth tentacles that shoot magic beams.",
    "experiences": [
      "Magic +3"
    ],
    "motives": "Ambush rivals, seek riches, shoot beams",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Gobstalker can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Anti-Mystica-Halitosis",
        "text": "The Gobstalker’s rancid breath creates an invisible, magic-negating miasma. An attack, an ability, or a spell that deals magic damage or creates a magic effect fails automatically if used within Close range of the Gobstalker."
      },
      {
        "kind": "Action",
        "name": "Tentacle Rays",
        "text": "Mark a Stress to attack a target within Far range. On a success, roll a d8 for a random beam attack or spend a Fear to choose instead:"
      },
      {
        "kind": "Reaction",
        "name": "Leech Lick",
        "text": "On a successful standard attack, you can spend a Fear to clear a number of Stress equal to the number of HP the target marked."
      }
    ]
  },
  {
    "id": "adversary:gorgon",
    "slug": "gorgon",
    "name": "Gorgon",
    "tier": 2,
    "type": "Solo",
    "newInSrd20": false,
    "difficulty": 15,
    "thresholds": {
      "major": 13,
      "severe": 25
    },
    "hp": 9,
    "stress": 3,
    "attackModifier": "+4",
    "attack": {
      "name": "Sunsear Shortbow",
      "range": "Far",
      "damage": "2d20+3 mag"
    },
    "intro": "A snake-headed, scaled humanoid with a gilded bow, enraged that their peace has been disturbed.",
    "experiences": [
      "Stealth +3"
    ],
    "motives": "Corner, hit-and-run, petrify, seek vengeance",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (2)",
        "text": "The Gorgon can be spotlighted up to two times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Sunsear Arrows",
        "text": "When the Gorgon makes a successful standard attack, the target Glows until the end of the scene and can’t become Hidden. Attack rolls made against a Glowing target have advantage."
      },
      {
        "kind": "Action",
        "name": "Crown of Serpents",
        "text": "Make an attack roll against a target within Melee range using the Gorgon’s protective snakes. On a success, mark a Stress to deal 2d10+4 physical damage and the target must mark a Stress."
      },
      {
        "kind": "Reaction",
        "name": "Petrifying Gaze",
        "text": "When the Gorgon takes damage from an attack within Close range, you can spend a Fear to force the attacker to make an Instinct Reaction Roll. On a failure, they begin to turn to stone, marking a HP and starting a Petrification Countdown (4). This countdown ticks down when the Gorgon is attacked. When it triggers, the target must make a death move. If the Gorgon is defeated, all petrification countdowns end."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Gorgon makes a successful attack against a PC, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:greater-earth-elemental",
    "slug": "greater-earth-elemental",
    "name": "Greater Earth Elemental",
    "tier": 3,
    "type": "Bruiser",
    "newInSrd20": false,
    "difficulty": 17,
    "thresholds": {
      "major": 22,
      "severe": 40
    },
    "hp": 10,
    "stress": 4,
    "attackModifier": "+7",
    "attack": {
      "name": "Boulder Fist",
      "range": "Very Close",
      "damage": "3d10+1 phy"
    },
    "intro": "A living landslide of boulders and dust, as large as a house.",
    "experiences": [],
    "motives": "Avalanche, knock over, pummel",
    "features": [
      {
        "kind": "Passive",
        "name": "Slow",
        "text": "When you spotlight the Elemental and they don’t have a token on their stat block, they can’t act yet. Place a token on their stat block and describe what they’re preparing to do. When you spotlight the Elemental and they have a token on their stat block, clear the token and they can act."
      },
      {
        "kind": "Passive",
        "name": "Crushing Blows",
        "text": "When the Elemental makes a successful attack, the target must mark an Armor Slot without receiving its benefits (they can still use armor to reduce the damage). If they can’t mark an Armor Slot, they must mark an additional HP."
      },
      {
        "kind": "Passive",
        "name": "Immovable Object",
        "text": "An attack that would move the Elemental moves them two fewer ranges (for example, Far becomes Very Close). When the Elemental takes physical damage, reduce it by 7."
      },
      {
        "kind": "Action",
        "name": "Rockslide",
        "text": "Mark a Stress to create a rockslide that buries the land in front of Elemental within Close range with rockfall. All targets in this area must make an Agility Reaction Roll (19). Targets who fail take 2d12+5 physical damage and become Vulnerable until their next roll with Hope. Targets who succeed take half damage."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Elemental makes a successful attack against a PC, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:greater-water-elemental",
    "slug": "greater-water-elemental",
    "name": "Greater Water Elemental",
    "tier": 3,
    "type": "Support",
    "newInSrd20": false,
    "difficulty": 17,
    "thresholds": {
      "major": 17,
      "severe": 34
    },
    "hp": 5,
    "stress": 5,
    "attackModifier": "+3",
    "attack": {
      "name": "Crashing Wave",
      "range": "Very Close",
      "damage": "3d4+1 mag"
    },
    "intro": "A huge living wave that crashes down upon enemies.",
    "experiences": [],
    "motives": "Deluge, disperse, drown",
    "features": [
      {
        "kind": "Action",
        "name": "Water Jet",
        "text": "Mark a Stress to attack a target within Very Close range. On a success, deal 2d4+7 physical damage and the target’s next action has disadvantage. On a failure, the target must mark a Stress."
      },
      {
        "kind": "Action",
        "name": "Drowning Embrace",
        "text": "Spend a Fear to make an attack against all targets within Very Close range. Targets the Elemental succeeds against become Restrained and Vulnerable as they begin drowning. A target can break free, ending both conditions, with a successful Strength or Instinct Roll."
      },
      {
        "kind": "Reaction",
        "name": "High Tide",
        "text": "When the Elemental makes a successful standard attack, you can mark a Stress to knock the target back to Close range."
      }
    ]
  },
  {
    "id": "adversary:green-ooze",
    "slug": "green-ooze",
    "name": "Green Ooze",
    "tier": 1,
    "type": "Skulk",
    "newInSrd20": false,
    "difficulty": 8,
    "thresholds": {
      "major": 5,
      "severe": 10
    },
    "hp": 5,
    "stress": 2,
    "attackModifier": "+1",
    "attack": {
      "name": "Ooze Appendage",
      "range": "Melee",
      "damage": "1d6+1 mag"
    },
    "intro": "A moving mound of translucent green slime.",
    "experiences": [
      "Camouflage +3"
    ],
    "motives": "Camouflage, consume and multiply, creep up, envelop",
    "features": [
      {
        "kind": "Passive",
        "name": "Slow",
        "text": "When you spotlight the Ooze and they don’t have a token on their stat block, they can’t act yet. Place a token on their stat block and describe what they’re preparing to do. When you spotlight the Ooze and they have a token on their stat block, clear the token and they can act."
      },
      {
        "kind": "Passive",
        "name": "Acidic Form",
        "text": "When the Ooze makes a successful attack, the target must mark an Armor Slot without receiving its benefits (they can still use armor to reduce the damage). If they can’t mark an Armor Slot, they must mark an additional HP."
      },
      {
        "kind": "Action",
        "name": "Envelop",
        "text": "Make a standard attack against a target within Melee range. On a success, the Ooze envelops them and the target must mark 2 Stress. The tar get must mark an additional Stress when they make an action roll. If the Ooze takes Severe damage, the target is freed."
      },
      {
        "kind": "Reaction",
        "name": "Split",
        "text": "When the Ooze has 3 or more HP marked, you can spend a Fear to split them into two Tiny Green Oozes (with no marked HP or Stress). Immediately spotlight both of them."
      }
    ]
  },
  {
    "id": "adversary:griffin",
    "slug": "griffin",
    "name": "Griffin",
    "tier": 4,
    "type": "Standard",
    "newInSrd20": true,
    "difficulty": 18,
    "thresholds": {
      "major": 30,
      "severe": 45
    },
    "hp": 6,
    "stress": 4,
    "attackModifier": "+4",
    "attack": {
      "name": "Beak & Talons",
      "range": "Very Close",
      "damage": "4d8+4 phy"
    },
    "intro": "A large leonine creature that has the head, talons, and wings of an eagle.",
    "experiences": [
      "Riches +5",
      "Keen Senses +3"
    ],
    "motives": "Hunt, look for an opening, swoop",
    "features": [
      {
        "kind": "Passive",
        "name": "Treasure Hoarder",
        "text": "When a PC would mark any number of HP from the Griffin’s attack, the PC can choose instead to give the Griffin an equal number of bags of gold."
      },
      {
        "kind": "Action",
        "name": "Swooping Slash",
        "text": "Move up to Far range and make a standard attack against a target along the way."
      }
    ]
  },
  {
    "id": "adversary:grimmling-warband",
    "slug": "grimmling-warband",
    "name": "Grimmling Warband",
    "tier": 1,
    "type": "Horde (4/HP)",
    "newInSrd20": true,
    "difficulty": 12,
    "thresholds": {
      "major": 5,
      "severe": 11
    },
    "hp": 3,
    "stress": 2,
    "attackModifier": "+1",
    "attack": {
      "name": "Tailor’s Shears",
      "range": "Melee",
      "damage": "1d8+2 phy"
    },
    "intro": "A cluster of small, strange creatures wearing armor fashioned from trash and stolen housewares.",
    "experiences": [
      "Traps +3"
    ],
    "motives": "Ambush, celebrate a little too early, hit and run, infight, sabotage, sow chaos",
    "features": [
      {
        "kind": "Passive",
        "name": "Horde (1d4+1)",
        "text": "When the Warband has marked half or more of its HP, its standard attack deals 1d4+1 physical damage instead."
      },
      {
        "kind": "Reaction",
        "name": "Cowardly",
        "text": "When the Warband marks its last Stress or an allied Leader is defeated, roll a d6. On a result of 2 or lower, the Warband flees the scene."
      }
    ],
    "hpNote": "Horde: 4 per HP"
  },
  {
    "id": "adversary:guahalan-alebrujo",
    "slug": "guahalan-alebrujo",
    "name": "Guahalan Alebrujo",
    "tier": 2,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": {
      "major": 13,
      "severe": 26
    },
    "hp": 6,
    "stress": 5,
    "attackModifier": "+3",
    "attack": {
      "name": "Tooth & Claw",
      "range": "Very Close",
      "damage": "2d10+4 mag"
    },
    "intro": "A huge, colorful, chimeric beast formed from many animals.",
    "experiences": [
      "Brutal +2",
      "Quick +2"
    ],
    "motives": "Destroy, give no quarter, ravage",
    "features": [
      {
        "kind": "Passive",
        "name": "The Beast Unleashed",
        "text": "The Alebrujo gains a bonus to damage rolls equal to the number of Fear you have."
      },
      {
        "kind": "Action",
        "name": "Guahalan Sacrifice",
        "text": "Spend a Fear to have the Alebrujo devour a Minion within Very Close range, then clear a HP or a Stress."
      },
      {
        "kind": "Action",
        "name": "Howl of the Guahala",
        "text": "Mark a Stress to have the Alebrujo emit a howl. Each PC within Far range must succeed on a Presence Reaction Roll or become temporarily Panicked. While Panicked, a PC must mark a Stress when they take the spotlight."
      },
      {
        "kind": "Action",
        "name": "Rip & Tear",
        "text": "Spend a Fear to make a standard attack with advantage. On a success, you can mark a Stress to make another standard attack against an additional target within range. You can continue marking Stress to make additional attacks until the Alebrujo fails an attack roll."
      },
      {
        "kind": "Reaction",
        "name": "Brutal Spectacle",
        "text": "When the Alebrujo deals Severe damage, you can spend a Fear to force all targets within Close range to mark a Stress."
      }
    ]
  },
  {
    "id": "adversary:guahalan-fang-lord",
    "slug": "guahalan-fang-lord",
    "name": "Guahalan Fang Lord",
    "tier": 2,
    "type": "Leader",
    "newInSrd20": true,
    "difficulty": 16,
    "thresholds": {
      "major": 12,
      "severe": 24
    },
    "hp": 6,
    "stress": 5,
    "attackModifier": "+2",
    "attack": {
      "name": "Spear",
      "range": "Very Close",
      "damage": "2d8+4 phy"
    },
    "intro": "A shapeshifting warlord who leads a group of warriors into battle.",
    "experiences": [
      "Ancient Knowledge +2",
      "Hunter +2"
    ],
    "motives": "Bolster allies, lead the pack, rally the troops",
    "features": [
      {
        "kind": "Passive",
        "name": "Pack Alpha",
        "text": "Pool. When the Fang Lord makes a successful attack, add a token to the Guahalan Pool. When a Guahalan ally within Close range makes an attack, you can spend a token from the Guahalan Pool to give them advantage on the roll."
      },
      {
        "kind": "Action",
        "name": "Unleash the Beast",
        "text": "Spend a Fear to have the Fang Lord adopt a bestial form. While in this form, they gain a bonus to attack and damage rolls equal to the number of Stress they have marked. Additionally, they can move up to Far range instead of Close range before taking an action."
      },
      {
        "kind": "Action",
        "name": "Call of the Guahala",
        "text": "Spend 2 Fear to spotlight all Guahalan Shifters within Close range. Each one makes a standard attack against a target within range. If any attacks succeed against the same target, combine their damage."
      },
      {
        "kind": "Reaction",
        "name": "Feral Form (Phase Change)",
        "text": "When the Fang Lord marks their last HP, replace them with the Guahalan Alebrujo and immediately spotlight them."
      }
    ]
  },
  {
    "id": "adversary:guahalan-shifter",
    "slug": "guahalan-shifter",
    "name": "Guahalan Shifter",
    "tier": 2,
    "type": "Standard",
    "newInSrd20": true,
    "difficulty": 15,
    "thresholds": {
      "major": 9,
      "severe": 18
    },
    "hp": 4,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Warclub",
      "range": "Melee",
      "damage": "2d8+4 phy"
    },
    "intro": "A shapeshifting masked warrior who has animalistic features.",
    "experiences": [
      "Hunter +2",
      "Trapper +2"
    ],
    "motives": "Escape, profit, throw smoke",
    "features": [
      {
        "kind": "Action",
        "name": "Unleash the Beast",
        "text": "Spend a Fear to have the Shifter adopt a more bestial form. While in this form, they gain a bonus to attack and damage rolls equal to the number of Stress they have marked. Additionally, they can move up to Far range instead of Close range before taking an action."
      },
      {
        "kind": "Action",
        "name": "Pack Attack",
        "text": "Mark a Stress to make a standard attack. On a success, the attack gains a bonus to damage equal to the number of other Shifters within Very Close range of the target."
      }
    ]
  },
  {
    "id": "adversary:guahalan-spirit-beast",
    "slug": "guahalan-spirit-beast",
    "name": "Guahalan Spirit Beast",
    "tier": 2,
    "type": "Minion",
    "newInSrd20": true,
    "difficulty": 13,
    "thresholds": null,
    "hp": 1,
    "stress": 2,
    "attackModifier": "+1",
    "attack": {
      "name": "Bite & Claw",
      "range": "Melee",
      "damage": "5 mag"
    },
    "intro": "A brightly colored spirit in the shape of an animal.",
    "experiences": [],
    "motives": "Protect, sacrifice, surround",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (5)",
        "text": "The Spirit Beast is defeated when it takes any damage. For every 5 damage a PC deals to the Spirit Beast, the PC defeats an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Passive",
        "name": "Ethereal Form",
        "text": "The Spirit Beast has resistance to physical damage."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Guahalan Spirit Beasts within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 5 magic damage each. Combine this damage."
      },
      {
        "kind": "Reaction",
        "name": "Beast Bomb",
        "text": "When the Spirit Beast is defeated, it explodes in white flame and deals 5 magic damage to creatures within Melee range."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:guahalan-spirit-singer",
    "slug": "guahalan-spirit-singer",
    "name": "Guahalan Spirit Singer",
    "tier": 2,
    "type": "Support",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": {
      "major": 9,
      "severe": 18
    },
    "hp": 4,
    "stress": 6,
    "attackModifier": "+2",
    "attack": {
      "name": "Spirit Flame",
      "range": "Close",
      "damage": "2d6+4 mag"
    },
    "intro": "A shapeshifting summoner who has animalistic features.",
    "experiences": [
      "Ritual +3",
      "Ancient History +2"
    ],
    "motives": "Abjure, bolster, summon",
    "features": [
      {
        "kind": "Action",
        "name": "Unleash the Beast",
        "text": "Spend a Fear to have the Spirit Singer adopt a more bestial form. While in this form, they gain a bonus to attack and damage rolls equal to the number of Stress they have marked. Additionally, they can move up to Far range instead of Close range before taking an action."
      },
      {
        "kind": "Action",
        "name": "Beast-Caller",
        "text": "Spend a Fear to have the Spirit Singer summon 2d4 Guahalan Spirit Beasts within Very Close range and immediately spotlight one."
      },
      {
        "kind": "Action",
        "name": "Rage of Spirits",
        "text": "Mark a Stress to spotlight any number of Guahalan Spirit Beasts within Very Close range and have each one move into Melee range with the nearest PC and make a standard attack. If any attacks succeed against the same target, combine their damage."
      },
      {
        "kind": "Reaction",
        "name": "Spiritual Sacrifice",
        "text": "When the Spirit Singer would take damage while within Very Close range of a Guahalan Spirit Beast, you can spend a Fear to sacrifice the Spirit Beast and negate the damage."
      }
    ]
  },
  {
    "id": "adversary:hallowed-archer",
    "slug": "hallowed-archer",
    "name": "Hallowed Archer",
    "tier": 4,
    "type": "Ranged",
    "newInSrd20": false,
    "difficulty": 19,
    "thresholds": {
      "major": 25,
      "severe": 45
    },
    "hp": 3,
    "stress": 2,
    "attackModifier": "+4",
    "attack": {
      "name": "Sanctified Longbow",
      "range": "Far",
      "damage": "4d8+8 phy"
    },
    "intro": "Spirit soldiers with sanctified bows.",
    "experiences": [],
    "motives": "Focus fire, obey, reposition, volley",
    "features": [
      {
        "kind": "Passive",
        "name": "Punish the Guilty",
        "text": "The Archer deals double damage to targets marked Guilty by a High Seraph."
      },
      {
        "kind": "Action",
        "name": "Divine Volley",
        "text": "Mark a Stress to make a standard attack against up to three targets."
      }
    ]
  },
  {
    "id": "adversary:hallowed-choir",
    "slug": "hallowed-choir",
    "name": "Hallowed Choir",
    "tier": 4,
    "type": "Horde (6/HP)",
    "newInSrd20": true,
    "difficulty": 17,
    "thresholds": {
      "major": 24,
      "severe": 48
    },
    "hp": 7,
    "stress": 6,
    "attackModifier": "+2",
    "attack": {
      "name": "Choral Blast",
      "range": "Far",
      "damage": "4d10 mag"
    },
    "intro": "A heavenly host of winged humanoids whose song calls forth tears of religious awe.",
    "experiences": [
      "Music +2"
    ],
    "motives": "Drown out disbelief, raise voices",
    "features": [
      {
        "kind": "Passive",
        "name": "Horde (2d10)",
        "text": "When the Choir has marked half or more of its HP, its standard attack deals 2d10 magic damage instead."
      },
      {
        "kind": "Passive",
        "name": "Celestial Coda",
        "text": "Countdown (Loop 3). The Choir’s divine song builds on itself with each refrain. When the Choir first appears, activate the countdown. It ticks down when a PC gains a Hope. When it triggers, place a token on this stat block. The Choir gains a bonus to its damage rolls equal to the number of tokens on this stat block."
      },
      {
        "kind": "Action",
        "name": "Aural Assault",
        "text": "The Choir unleashes its built-up divine energy in a single burst, clearing all tokens from this stat block. Deal 1d12 direct magic damage to each enemy within Close range for each token cleared."
      }
    ],
    "hpNote": "Horde: 6 per HP"
  },
  {
    "id": "adversary:hallowed-soldier",
    "slug": "hallowed-soldier",
    "name": "Hallowed Soldier",
    "tier": 4,
    "type": "Minion",
    "newInSrd20": false,
    "difficulty": 18,
    "thresholds": null,
    "hp": 1,
    "stress": 2,
    "attackModifier": "+2",
    "attack": {
      "name": "Sword and Shield",
      "range": "Melee",
      "damage": "10 phy"
    },
    "intro": "Souls of the faithful, lifted up with divine weaponry.",
    "experiences": [],
    "motives": "Obey, outmaneuver, punish, swarm",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (13)",
        "text": "The Soldier is defeated when they take any damage. For every 13 damage a PC deals to the Soldier, defeat an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Passive",
        "name": "Divine Flight",
        "text": "While the Soldier is flying, spend a Fear to move up to Far range instead of Close range before taking an action."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Hallowed Soldiers within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 10 physical damage each. Combine this damage."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:harbinger-of-death",
    "slug": "harbinger-of-death",
    "name": "Harbinger of Death",
    "tier": 4,
    "type": "Skulk",
    "newInSrd20": true,
    "difficulty": 18,
    "thresholds": {
      "major": 28,
      "severe": 52
    },
    "hp": 6,
    "stress": 6,
    "attackModifier": "+8",
    "attack": {
      "name": "Great Scythe",
      "range": "Close",
      "damage": "4d10+10 phy"
    },
    "intro": "A desiccated corpse riding atop a skeletal horse. Their eyes are sewn shut and their body is wrapped in a burial shroud of dust and ash.",
    "experiences": [
      "Judgment +3"
    ],
    "motives": "Bring judgment, cut them down, move swiftly, seek relentlessly, take souls",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Harbinger can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Mount",
        "text": "While the Harbinger is on their mount, they gain a +2 bonus to their Difficulty. When the Harbinger takes Severe damage, they’re knocked from their mount. If the Harbinger is unhorsed, their mount disappears until you mark a Stress to summon it again."
      },
      {
        "kind": "Passive",
        "name": "Fear the Reaper",
        "text": "When a creature is defeated within Far range of the Harbinger, you gain a Fear."
      },
      {
        "kind": "Action",
        "name": "Decapitate",
        "text": "Spend 2 Fear to have the Harbinger make an attack roll against a PC within Melee range. On a success, roll a d6. On a result of 6, the target marks all HP and must make a death move."
      },
      {
        "kind": "Action",
        "name": "Wake the Fallen",
        "text": "Spend a Fear and mark any number of Stress to have the Harbinger resurrect a defeated ally within Far range. The resurrected ally clears a number of HP equal to the number of Stress marked. Immediately spotlight the ally."
      },
      {
        "kind": "Reaction",
        "name": "Ashes to Ashes, Dust to Dust",
        "text": "When the Harbinger would mark HP, you can mark a Stress to have an ally within Far range mark the HP instead."
      }
    ]
  },
  {
    "id": "adversary:harbinger-of-famine",
    "slug": "harbinger-of-famine",
    "name": "Harbinger of Famine",
    "tier": 4,
    "type": "Support",
    "newInSrd20": true,
    "difficulty": 18,
    "thresholds": {
      "major": 26,
      "severe": 42
    },
    "hp": 6,
    "stress": 5,
    "attackModifier": "+4",
    "attack": {
      "name": "Barbed Lash",
      "range": "Close",
      "damage": "4d8+10 phy"
    },
    "intro": "A dried-out husk of a body riding atop a withered white horse. They are covered in mouths and surrounded by swarming flies.",
    "experiences": [
      "Hunger +2",
      "Thirst +2"
    ],
    "motives": "Drain, impoverish, weaken, wither",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (2)",
        "text": "The Harbinger can be spotlighted up to two times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Mount",
        "text": "While the Harbinger is on their mount, they gain a +2 bonus to their Difficulty. When the Harbinger takes Severe damage, they’re knocked from their mount. If the Harbinger is unhorsed, their mount disappears until you mark a Stress to summon it again."
      },
      {
        "kind": "Passive",
        "name": "Hunger Pangs",
        "text": "Countdown (Decreasing 6). When the Harbinger appears, activate the countdown. It ticks down when the Harbinger is spotlighted. When it triggers, all PCs within Far range mark a Stress and become Ravenous. While Ravenous, a PC can’t spend Hope until they clear the condition with a successful Instinct Roll."
      },
      {
        "kind": "Action",
        "name": "Drain Essence",
        "text": "Spend a Fear to choose up to three PCs. Each target takes 4d6 magic damage."
      },
      {
        "kind": "Action",
        "name": "Too Many Mouths",
        "text": "Mark a Stress to attack a PC within Melee range. On a success, the Harbinger grabs the target and bites them, dealing 4d6 physical damage and Restraining the target until they break free with a successful Strength Roll."
      },
      {
        "kind": "Action",
        "name": "Withering Touch",
        "text": "Spend a Fear to have the Harbinger caress the face of a Restrained PC within Melee range. The target marks 2 Stress and either loses a Hope or marks 1d4 HP."
      }
    ]
  },
  {
    "id": "adversary:harbinger-of-pestilence",
    "slug": "harbinger-of-pestilence",
    "name": "Harbinger of Pestilence",
    "tier": 4,
    "type": "Leader",
    "newInSrd20": true,
    "difficulty": 18,
    "thresholds": {
      "major": 37,
      "severe": 70
    },
    "hp": 7,
    "stress": 8,
    "attackModifier": "+8",
    "attack": {
      "name": "Touch of Corruption",
      "range": "Melee",
      "damage": "4d10+10 mag"
    },
    "intro": "A bloated and rotting agglomeration of wriggling insects and slugs formed into a single humanoid mass riding a worm-eaten horse.",
    "experiences": [
      "Rot +3"
    ],
    "motives": "Corrupt the pure, infect the weak, summon plague and disease",
    "features": [
      {
        "kind": "Passive",
        "name": "Halo of Contagion",
        "text": "The Harbinger is Contagious. When a PC within Very Close range of a Contagious creature takes an action, the PC rolls a d6. On a result of 1, the PC becomes Contagious. While Contagious, a PC has disadvantage on action rolls until they spend 3 Hope to clear the condition. Contagious adversaries are unaffected by the condition."
      },
      {
        "kind": "Passive",
        "name": "Mount",
        "text": "While the Harbinger is on their mount, they gain a +2 bonus to their Difficulty. When the Harbinger takes Severe damage, they’re knocked from their mount. If the Harbinger is unhorsed, their mount disappears until you mark a Stress to summon it again."
      },
      {
        "kind": "Action",
        "name": "Locust Swarm",
        "text": "Spend 2 Fear to have the Harbinger conjure a swarm of locusts at a point within Very Far range. Each PC within Close range of that point must either mark an Armor Slot or take 4d10 direct physical damage and roll a d6. On a result of 1–2, the PC becomes Contagious."
      },
      {
        "kind": "Action",
        "name": "Frog Spawn",
        "text": "Spend a Fear to have the Harbinger conjure a clutch of diseased frogs inside the mouths of up to three PCs within Close range. Each PC must succeed on a Presence Reaction Roll or take 4d12 magic damage and roll a d6. On a result of 1–3, the PC becomes Contagious."
      },
      {
        "kind": "Action",
        "name": "Plague Bringer",
        "text": "M ark any number of Stress up to the number of PCs in the scene. For each Stress you mark, the Harbinger summons 1d4 Contagious Zombie Legions within Far range and immediately spotlights one of them."
      }
    ]
  },
  {
    "id": "adversary:harbinger-of-war",
    "slug": "harbinger-of-war",
    "name": "Harbinger of War",
    "tier": 4,
    "type": "Bruiser",
    "newInSrd20": true,
    "difficulty": 21,
    "thresholds": {
      "major": 40,
      "severe": 70
    },
    "hp": 9,
    "stress": 4,
    "attackModifier": "+5",
    "attack": {
      "name": "Battle Axe",
      "range": "Very Close",
      "damage": "4d20 phy"
    },
    "intro": "A warrior clad in black armor and a horned helmet and bearing a bloody banner.",
    "experiences": [
      "Heavy Armor +3"
    ],
    "motives": "Destroy utterly, fight honorably, relish combat, shield-bash, strike powerfully",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (2)",
        "text": "The Harbinger can be spotlighted up to two times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Mount",
        "text": "While the Harbinger is on their mount, they gain a +2 bonus to their Difficulty. When the Harbinger takes Severe damage, they’re knocked from their mount. If the Harbinger is unhorsed, their mount disappears until you mark a Stress to summon it again."
      },
      {
        "kind": "Action",
        "name": "Iron Dice",
        "text": "Mark a Stress to have the Harbinger attempt a risky all-out attack. Make a standard attack with advantage. On a success, the target marks an additional HP. On a failure, the Harbinger becomes Vulnerable until they take or deal damage."
      },
      {
        "kind": "Action",
        "name": "Supreme Commander",
        "text": "Once per scene, spend a Fear to summon 1d6 Hallowed Soldiers within Close range and immediately spotlight one of them."
      },
      {
        "kind": "Reaction",
        "name": "Battering Ram",
        "text": "When a PC fails an action roll within Close range, you can spend a Fear to move into Melee range with the PC and make a standard attack with advantage against them. On a success, the PC takes standard damage and is Vulnerable until they are spotlighted."
      }
    ]
  },
  {
    "id": "adversary:harpy",
    "slug": "harpy",
    "name": "Harpy",
    "tier": 1,
    "type": "Skulk",
    "newInSrd20": true,
    "difficulty": 12,
    "thresholds": {
      "major": 3,
      "severe": 7
    },
    "hp": 3,
    "stress": 3,
    "attackModifier": "+0",
    "attack": {
      "name": "Talons",
      "range": "Melee",
      "damage": "1d8+1 phy"
    },
    "intro": "A fierce and foul-smelling bird with an eight-foot wingspan and the upper body and face of a human.",
    "experiences": [
      "Islands +3"
    ],
    "motives": "Defend nest, drop enemies from a great height, maraud from the air, screech incessantly",
    "features": [
      {
        "kind": "Passive",
        "name": "Toxic Aura",
        "text": "The Harpy emits a foul stench that renders all non-Harpies Vulnerable while within Very Close range."
      },
      {
        "kind": "Action",
        "name": "Swooping Attack",
        "text": "Mark a Stress to have the Harpy move in a straight line to a point within Far range and make an attack against a target in the Harpy’s path. On a success, the Harpy deals 3d6 physical damage."
      }
    ]
  },
  {
    "id": "adversary:harrier",
    "slug": "harrier",
    "name": "Harrier",
    "tier": 1,
    "type": "Standard",
    "newInSrd20": false,
    "difficulty": 12,
    "thresholds": {
      "major": 5,
      "severe": 9
    },
    "hp": 3,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Javelin",
      "range": "Close",
      "damage": "1d6+2 phy"
    },
    "intro": "A nimble fighter armed with javelins.",
    "experiences": [
      "Camouflage +2"
    ],
    "motives": "Flank, harry, kite, profit",
    "features": [
      {
        "kind": "Passive",
        "name": "Maintain Distance",
        "text": "After making a standard attack, the Harrier can move anywhere within Far range."
      },
      {
        "kind": "Reaction",
        "name": "Fall Back",
        "text": "When a creature moves into Melee range to make an attack, you can mark a Stress before the attack roll to move anywhere within Close range and make an attack against that creature. On a success, deal 1d10+2 physical damage."
      }
    ]
  },
  {
    "id": "adversary:head-guard",
    "slug": "head-guard",
    "name": "Head Guard",
    "tier": 1,
    "type": "Leader",
    "newInSrd20": false,
    "difficulty": 15,
    "thresholds": {
      "major": 7,
      "severe": 13
    },
    "hp": 7,
    "stress": 3,
    "attackModifier": "+4",
    "attack": {
      "name": "Mace",
      "range": "Melee",
      "damage": "1d10+4 phy"
    },
    "intro": "A seasoned guard with a mace, a whistle, and a bellowing voice.",
    "experiences": [
      "Commander +2",
      "Local Knowledge +2"
    ],
    "motives": "Arrest, close gates, pin down, seek glory",
    "features": [
      {
        "kind": "Action",
        "name": "Rally Guards",
        "text": "Spend 2 Fear to spotlight the Head Guard and up to 2d4 allies within Far range."
      },
      {
        "kind": "Reaction",
        "name": "On My Signal",
        "text": "Countdown (5). When the Head Guard is in the spotlight for the first time, activate the countdown. It ticks down when a PC makes an attack roll. When it triggers, all Archer Guards within Far range make a standard attack with advantage against the nearest target within their range. If any attacks succeed on the same target, combine their damage."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Head Guard makes a successful attack against a PC, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:head-vampire",
    "slug": "head-vampire",
    "name": "Head Vampire",
    "tier": 3,
    "type": "Leader",
    "newInSrd20": false,
    "difficulty": 17,
    "thresholds": {
      "major": 22,
      "severe": 42
    },
    "hp": 6,
    "stress": 6,
    "attackModifier": "+5",
    "attack": {
      "name": "Rapier",
      "range": "Melee",
      "damage": "2d20+4 phy"
    },
    "intro": "A captivating undead dressed in aristocratic finery.",
    "experiences": [
      "Aristocrat +3"
    ],
    "motives": "Create thralls, charm, command, fly, intimidate",
    "features": [
      {
        "kind": "Passive",
        "name": "Terrifying",
        "text": "When the Vampire makes a successful attack, all PCs within Far range lose a Hope and you gain a Fear."
      },
      {
        "kind": "Passive",
        "name": "Look into My Eyes",
        "text": "A creature who moves into Melee range of the Vampire must make an Instinct Reaction Roll. On a failure, you gain 1d4 Fear."
      },
      {
        "kind": "Action",
        "name": "Feed on Followers",
        "text": "When the Vampire is within Melee range of an ally, they can cause the ally to mark a HP. The Vampire then clears a HP."
      },
      {
        "kind": "Action",
        "name": "The Hunt Is On",
        "text": "Spend 2 Fear to summon 1d4 Vampires, who appear at Far range and immediately take the spotlight."
      },
      {
        "kind": "Reaction",
        "name": "Lifesuck",
        "text": "When the Vampire is spotlighted, roll a d8. On a result of 6 or higher, all targets within Very Close range must mark a HP."
      }
    ]
  },
  {
    "id": "adversary:high-seraph",
    "slug": "high-seraph",
    "name": "High Seraph",
    "tier": 4,
    "type": "Leader",
    "newInSrd20": false,
    "difficulty": 20,
    "thresholds": {
      "major": 37,
      "severe": 70
    },
    "hp": 7,
    "stress": 5,
    "attackModifier": "+8",
    "attack": {
      "name": "Holy Sword",
      "range": "Very Close",
      "damage": "4d10+10 phy"
    },
    "intro": "A divine champion, head of a hallowed host of warriors who enforce their god’s will.",
    "experiences": [
      "Divine Knowledge +3"
    ],
    "motives": "Enforce dogma, fly, pronounce judgment, smite",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Seraph can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Divine Flight",
        "text": "While the Seraph is flying, spend a Fear to move up to Far range instead of Close range before taking an action."
      },
      {
        "kind": "Action",
        "name": "Judgment",
        "text": "Spend a Fear to make a target Guilty in the eyes of the Seraph’s god until the Seraph is defeated. While Guilty, the target doesn’t gain Hope on a result with Hope. When the Seraph succeeds on a standard attack against a Guilty target, they deal Severe damage instead of their standard damage. The Seraph can only mark one target at a time."
      },
      {
        "kind": "Action",
        "name": "God Rays",
        "text": "Mark a Stress to reflect a sliver of divinity as a searing beam of light that hits up to twenty targets within Very Far range. Targets must make a Presence Reaction Roll, with disadvantage if they are marked Guilty. Targets who fail take 4d6+12 magic damage. Targets who succeed take half damage."
      },
      {
        "kind": "Action",
        "name": "We Are One",
        "text": "Once per scene, spend a Fear to spotlight all other adversaries within Far range. Attacks they make while spotlighted in this way deal half damage."
      }
    ]
  },
  {
    "id": "adversary:hill-titan",
    "slug": "hill-titan",
    "name": "Hill Titan",
    "tier": 2,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": {
      "major": 13,
      "severe": 26
    },
    "hp": 10,
    "stress": 5,
    "attackModifier": "+3",
    "attack": {
      "name": "Tree Stump",
      "range": "Very Close",
      "damage": "2d10+4 phy"
    },
    "intro": "A goliath clad in animal skins and surrounded by a swarm of insects.",
    "experiences": [
      "Survival +3",
      "Vengeful +3"
    ],
    "motives": "Eat, make a mess, patrol stomping grounds",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Titan can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Momentum",
        "text": "When the Titan makes a successful attack against a PC, you gain a Fear."
      },
      {
        "kind": "Passive",
        "name": "Gullible",
        "text": "PCs have advantage on action rolls to trick or emotionally manipulate the Titan."
      },
      {
        "kind": "Passive",
        "name": "Bug Swarm",
        "text": "PCs are Vulnerable while within Very Close range."
      },
      {
        "kind": "Action",
        "name": "Mighty Swing",
        "text": "Spend a Fear to make a standard attack against all targets within Very Close range."
      }
    ]
  },
  {
    "id": "adversary:hive-walker",
    "slug": "hive-walker",
    "name": "Hive Walker",
    "tier": 2,
    "type": "Standard",
    "newInSrd20": true,
    "difficulty": 12,
    "thresholds": {
      "major": 11,
      "severe": 24
    },
    "hp": 3,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Rotting Fist",
      "range": "Melee",
      "damage": "2d6+3 phy"
    },
    "intro": "A corpse filled with and puppeted by a colony of carrion-eating bees.",
    "experiences": [
      "Meat Eater +2"
    ],
    "motives": "Encase prey in honey, protect the hive",
    "features": [
      {
        "kind": "Action",
        "name": "Blood Honey",
        "text": "The Walker disgorges thick crimson honey at all targets between it and a point within Close range. Each target in that line must succeed on an Agility Reaction Roll or take 2d8 magic damage and become temporarily Restrained as the honey hardens on them."
      },
      {
        "kind": "Reaction",
        "name": "Bee-Ruption",
        "text": "When the Walker marks HP, vengeful bees erupt from its body to protect it. Each target within Very Close range must succeed on an Instinct Reaction Roll or take 1d8 direct physical damage for each HP the Hive Walker has marked. Restrained targets automatically fail the reaction roll."
      }
    ]
  },
  {
    "id": "adversary:huge-green-ooze",
    "slug": "huge-green-ooze",
    "name": "Huge Green Ooze",
    "tier": 3,
    "type": "Skulk",
    "newInSrd20": false,
    "difficulty": 15,
    "thresholds": {
      "major": 15,
      "severe": 30
    },
    "hp": 7,
    "stress": 4,
    "attackModifier": "+3",
    "attack": {
      "name": "Ooze Appendage",
      "range": "Melee",
      "damage": "3d8+1 mag"
    },
    "intro": "A translucent green mound of acid taller than most humans.",
    "experiences": [
      "Blend In +3"
    ],
    "motives": "Camouflage, creep up, envelop, multiply",
    "features": [
      {
        "kind": "Passive",
        "name": "Slow",
        "text": "When you spotlight the Ooze and they don’t have a token on their stat block, they can’t act yet. Place a token on their stat block and describe what they’re preparing to do. When you spotlight the Ooze and they have a token on their stat block, clear the token and they can act."
      },
      {
        "kind": "Passive",
        "name": "Acidic Form",
        "text": "When the Ooze makes a successful attack, the target must mark an Armor Slot without receiving its benefits (they can still use armor to reduce the damage). If they can’t mark an Armor Slot, they must mark an additional HP."
      },
      {
        "kind": "Action",
        "name": "Envelop",
        "text": "Make an attack against a target within Melee range. On a success, the Ooze Envelops them and the target must mark 2 Stress. While Enveloped, the target must mark an additional Stress every time they make an action roll. When the Ooze takes Severe damage, all Enveloped targets are freed and the condition is cleared."
      },
      {
        "kind": "Reaction",
        "name": "Split",
        "text": "When the Ooze has 4 or more HP marked, you can spend a Fear to split them into two Green Oozes (with no marked HP or Stress). Immediately spotlight both of them."
      }
    ]
  },
  {
    "id": "adversary:hydra",
    "slug": "hydra",
    "name": "Hydra",
    "tier": 3,
    "type": "Solo",
    "newInSrd20": false,
    "difficulty": 18,
    "thresholds": {
      "major": 19,
      "severe": 35
    },
    "hp": 10,
    "stress": 5,
    "attackModifier": "+3",
    "attack": {
      "name": "Bite",
      "range": "Close",
      "damage": "2d12+2 phy"
    },
    "intro": "A quadrupedal scaled beast with multiple long-necked heads, each filled with menacing fangs.",
    "experiences": [],
    "motives": "Devour, regenerate, terrify",
    "features": [
      {
        "kind": "Passive",
        "name": "Many-Headed Menace",
        "text": "The Hydra begins with three heads and can have up to five. When the Hydra takes Major or greater damage, they lose a head."
      },
      {
        "kind": "Passive",
        "name": "Relentless (X)",
        "text": "The Hydra can be spotlighted X times per GM turn, where X is the Hydra’s number of heads. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Action",
        "name": "Regeneration",
        "text": "If the Hydra has any marked HP, spend a Fear to clear a HP and grow two heads."
      },
      {
        "kind": "Action",
        "name": "Terrifying Chorus",
        "text": "All PCs within Far range lose 2 Hope."
      },
      {
        "kind": "Reaction",
        "name": "Magical Weakness",
        "text": "When the Hydra takes magic damage, they become Dazed until the next roll with Fear. While Dazed, they can’t use their Regeneration action but are immune to magic damage."
      }
    ]
  },
  {
    "id": "adversary:jack-o-lantern",
    "slug": "jack-o-lantern",
    "name": "Jack-O’-Lantern",
    "tier": 2,
    "type": "Minion",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "+2",
    "attack": {
      "name": "Chomp",
      "range": "Melee",
      "damage": "6 phy"
    },
    "intro": "A floating pumpkin or other gourd that has a face carved into it. The soul trapped within it emits an eerie glow.",
    "experiences": [],
    "motives": "Bite, float, laugh, tell spooky stories",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (4)",
        "text": "The Jack-o’-Lantern is defeated when it takes any damage. For every 4 damage a PC deals to the Jack-o’- Lantern, the PC defeats an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Jack-o’-Lanterns within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 6 physical damage each. Combine this damage."
      },
      {
        "kind": "Reaction",
        "name": "Spine-Chilling Cackle",
        "text": "When a PC within Very Close range rolls with Fear, you can mark a Stress to gain an additional Fear."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:jagged-knife-bandit",
    "slug": "jagged-knife-bandit",
    "name": "Jagged Knife Bandit",
    "tier": 1,
    "type": "Standard",
    "newInSrd20": false,
    "difficulty": 12,
    "thresholds": {
      "major": 8,
      "severe": 14
    },
    "hp": 5,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Daggers",
      "range": "Melee",
      "damage": "1d8+1 phy"
    },
    "intro": "A cunning criminal in a cloak bearing one of the gang’s iconic knives.",
    "experiences": [
      "Thief +2"
    ],
    "motives": "Escape, profit, steal, throw smoke",
    "features": [
      {
        "kind": "Passive",
        "name": "Climber",
        "text": "The Bandit climbs just as easily as they run."
      },
      {
        "kind": "Passive",
        "name": "From Above",
        "text": "When the Bandit succeeds on a standard attack from above a target, they deal 1d10+1 physical damage instead of their standard damage."
      }
    ]
  },
  {
    "id": "adversary:jagged-knife-hexer",
    "slug": "jagged-knife-hexer",
    "name": "Jagged Knife Hexer",
    "tier": 1,
    "type": "Support",
    "newInSrd20": false,
    "difficulty": 13,
    "thresholds": {
      "major": 5,
      "severe": 9
    },
    "hp": 4,
    "stress": 4,
    "attackModifier": "+2",
    "attack": {
      "name": "Staff",
      "range": "Far",
      "damage": "1d6+2 mag"
    },
    "intro": "A staff-wielding bandit in a cloak adorned with magical paraphernalia, using curses to vex their foes.",
    "experiences": [
      "Magical Knowledge +2"
    ],
    "motives": "Command, hex, profit",
    "features": [
      {
        "kind": "Action",
        "name": "Curse",
        "text": "Choose a target within Far range and temporarily Curse them. While the target is Cursed, you can mark a Stress when that target rolls with Hope to make the roll be with Fear instead."
      },
      {
        "kind": "Action",
        "name": "Chaotic Flux",
        "text": "Make an attack against up to three targets within Very Close range. Mark a Stress to deal 2d6+3 magic damage to targets the Hexer succeeded against."
      }
    ]
  },
  {
    "id": "adversary:jagged-knife-kneebreaker",
    "slug": "jagged-knife-kneebreaker",
    "name": "Jagged Knife Kneebreaker",
    "tier": 1,
    "type": "Bruiser",
    "newInSrd20": false,
    "difficulty": 12,
    "thresholds": {
      "major": 7,
      "severe": 14
    },
    "hp": 7,
    "stress": 4,
    "attackModifier": "-3",
    "attack": {
      "name": "Club",
      "range": "Melee",
      "damage": "1d4+6 phy"
    },
    "intro": "An imposing brawler carrying a large club.",
    "experiences": [
      "Thief +2",
      "Unveiled Threats +3"
    ],
    "motives": "Grapple, intimidate, profit, steal",
    "features": [
      {
        "kind": "Passive",
        "name": "I’ve Got ’Em",
        "text": "Creatures Restrained by the Kneebreaker take double damage from attacks by other adversaries."
      },
      {
        "kind": "Action",
        "name": "Hold Them Down",
        "text": "Make an attack against a target within Melee range. On a success, the target takes no damage but is Restrained and Vulnerable. The target can break free, clearing both conditions, with a successful Strength Roll or is freed automatically if the Kneebreaker takes Major or greater damage."
      }
    ]
  },
  {
    "id": "adversary:jagged-knife-lackey",
    "slug": "jagged-knife-lackey",
    "name": "Jagged Knife Lackey",
    "tier": 1,
    "type": "Minion",
    "newInSrd20": false,
    "difficulty": 9,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "-2",
    "attack": {
      "name": "Daggers",
      "range": "Melee",
      "damage": "2 phy"
    },
    "intro": "A thief with simple clothes and small daggers, eager to prove themselves.",
    "experiences": [
      "Thief +2"
    ],
    "motives": "Escape, profit, throw smoke",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (3)",
        "text": "The Lackey is defeated when they take any damage. For every 3 damage a PC deals to the Lackey, defeat an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Jagged Knife Lackeys within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 2 physical damage each. Combine this damage."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:jagged-knife-lieutenant",
    "slug": "jagged-knife-lieutenant",
    "name": "Jagged Knife Lieutenant",
    "tier": 1,
    "type": "Leader",
    "newInSrd20": false,
    "difficulty": 13,
    "thresholds": {
      "major": 7,
      "severe": 14
    },
    "hp": 6,
    "stress": 3,
    "attackModifier": "+2",
    "attack": {
      "name": "Javelin",
      "range": "Close",
      "damage": "1d8+3 phy"
    },
    "intro": "A seasoned bandit in quality leathers with a strong voice and cunning eyes.",
    "experiences": [
      "Local Knowledge +2"
    ],
    "motives": "Bully, command, profit, reinforce",
    "features": [
      {
        "kind": "Action",
        "name": "Tactician",
        "text": "When you spotlight the Lieutenant, mark a Stress to also spotlight two allies within Close range."
      },
      {
        "kind": "Action",
        "name": "More Where That Came From",
        "text": "Summon three Jagged Knife Lackeys, who appear at Far range."
      },
      {
        "kind": "Action",
        "name": "Coup de Grace",
        "text": "Spend a Fear to make an attack against a Vulnerable target within Close range. On a success, deal 2d6+12 physical damage and the target must mark a Stress."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Lieutenant makes a successful attack against a PC, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:jagged-knife-shadow",
    "slug": "jagged-knife-shadow",
    "name": "Jagged Knife Shadow",
    "tier": 1,
    "type": "Skulk",
    "newInSrd20": false,
    "difficulty": 12,
    "thresholds": {
      "major": 4,
      "severe": 8
    },
    "hp": 3,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Daggers",
      "range": "Melee",
      "damage": "1d4+4 phy"
    },
    "intro": "A nimble scoundrel bearing a wicked knife and utilizing shadow magic to isolate targets.",
    "experiences": [
      "Intrusion +3"
    ],
    "motives": "Ambush, conceal, divide, profit",
    "features": [
      {
        "kind": "Passive",
        "name": "Backstab",
        "text": "When the Shadow succeeds on a standard attack that has advantage, they deal 1d6+6 physical damage instead of their standard damage."
      },
      {
        "kind": "Action",
        "name": "Cloaked",
        "text": "Become Hidden until after the Shadow’s next attack. Attacks made while Hidden from this feature have advantage."
      }
    ]
  },
  {
    "id": "adversary:jagged-knife-sniper",
    "slug": "jagged-knife-sniper",
    "name": "Jagged Knife Sniper",
    "tier": 1,
    "type": "Ranged",
    "newInSrd20": false,
    "difficulty": 13,
    "thresholds": {
      "major": 4,
      "severe": 7
    },
    "hp": 3,
    "stress": 2,
    "attackModifier": "-1",
    "attack": {
      "name": "Shortbow",
      "range": "Far",
      "damage": "1d10+2 phy"
    },
    "intro": "A lanky bandit striking from cover with a shortbow.",
    "experiences": [
      "Stealth +2"
    ],
    "motives": "Ambush, hide, profit, reposition",
    "features": [
      {
        "kind": "Passive",
        "name": "Unseen Strike",
        "text": "If the Sniper is Hidden when they make a successful standard attack against a target, they deal 1d10+4 physical damage instead of their standard damage."
      }
    ]
  },
  {
    "id": "adversary:juvenile-flickerfly",
    "slug": "juvenile-flickerfly",
    "name": "Juvenile Flickerfly",
    "tier": 2,
    "type": "Solo",
    "newInSrd20": false,
    "difficulty": 14,
    "thresholds": {
      "major": 13,
      "severe": 26
    },
    "hp": 10,
    "stress": 5,
    "attackModifier": "+3",
    "attack": {
      "name": "Wing Slash",
      "range": "Very Close",
      "damage": "2d10+4 phy"
    },
    "intro": "A horse-sized insect with iridescent scales and crystalline wings moving faster than the eye can see.",
    "experiences": [],
    "motives": "Collect shiny things, hunt, swoop",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Flickerfly can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Peerless Accuracy",
        "text": "Before the Flickerfly makes an attack, roll a d6. On a result of 4 or higher, the target’s Evasion is halved against this attack."
      },
      {
        "kind": "Action",
        "name": "Mind Dance",
        "text": "Mark a Stress to create a magically dazzling display that grapples the minds of nearby foes. All targets within Close range must make an Instinct Reaction Roll. For each target who failed, you gain a Fear and the Flickerfly learns one of the target’s fears."
      },
      {
        "kind": "Reaction",
        "name": "Hallucinatory Breath",
        "text": "Countdown (Loop 1d6). When the Flickerfly takes damage for the first time, activate the countdown. When it triggers, the Flickerfly breathes hallucinatory gas on all targets in front of them up to Far range. Targets must succeed on an Instinct Reaction Roll or be tormented by fearful hallucinations. Targets whose fears are known to the Flickerfly have disadvantage on this roll. Targets who fail must mark a Stress and lose a Hope."
      }
    ]
  },
  {
    "id": "adversary:kelpie",
    "slug": "kelpie",
    "name": "Kelpie",
    "tier": 1,
    "type": "Skulk",
    "newInSrd20": true,
    "difficulty": 12,
    "thresholds": {
      "major": 4,
      "severe": 8
    },
    "hp": 3,
    "stress": 5,
    "attackModifier": "-2",
    "attack": {
      "name": "Hooves",
      "range": "Very Close",
      "damage": "1d8+2 phy"
    },
    "intro": "A river-dwelling shapeshifter who prefers an enchanting equine form in and out of the water.",
    "experiences": [
      "Entanglement +3",
      "Mind Reader +3"
    ],
    "motives": "Adopt an attractive or useful shape, drown and devour, entice unwary travelers",
    "features": [
      {
        "kind": "Passive",
        "name": "Captivating",
        "text": "A PC must mark a Stress to move out of the Kelpie’s Melee range."
      },
      {
        "kind": "Passive",
        "name": "Heart’s Desire",
        "text": "After the Kelpie interacts with or watches a creature for at least a hundred heartbeats, the Kelpie knows the physical form that creature would find most pleasing or alluring."
      },
      {
        "kind": "Action",
        "name": "Shapeshifter",
        "text": "Mark a Stress to change the Kelpie’s physical form into any creature or object smaller than a wagon. A creature has disadvantage on rolls against the Kelpie while the Kelpie is in a form the creature finds pleasing or alluring."
      },
      {
        "kind": "Action",
        "name": "Enchant",
        "text": "Spend a Fear to have the Kelpie beguile a PC within Close range. The PC must succeed on an Instinct Reaction Roll or become Enchanted until they take damage. While Enchanted, the PC perceives the Kelpie as a trusted friend or ally and will do what the Kelpie says unless it contradicts the PC’s most deeply held morals."
      }
    ]
  },
  {
    "id": "adversary:knight-of-the-realm",
    "slug": "knight-of-the-realm",
    "name": "Knight of the Realm",
    "tier": 2,
    "type": "Leader",
    "newInSrd20": false,
    "difficulty": 15,
    "thresholds": {
      "major": 13,
      "severe": 26
    },
    "hp": 6,
    "stress": 4,
    "attackModifier": "+4",
    "attack": {
      "name": "Longsword",
      "range": "Melee",
      "damage": "2d10+4 phy"
    },
    "intro": "A decorated soldier with heavy armor and a powerful steed.",
    "experiences": [
      "Ancient Knowledge +3",
      "High Society +2",
      "Tactics +2"
    ],
    "motives": "Run down, seek glory, show dominance",
    "features": [
      {
        "kind": "Passive",
        "name": "Chevalier",
        "text": "While the Knight is on a mount, they gain a +2 bonus to their Difficulty. When they take Severe damage, they’re knocked from their mount and lose this benefit until they’re next spotlighted."
      },
      {
        "kind": "Passive",
        "name": "Heavily Armored",
        "text": "When the Knight takes physical damage, reduce it by 3."
      },
      {
        "kind": "Action",
        "name": "Cavalry Charge",
        "text": "If the Knight is mounted, move up to Far range and make a standard attack against a target. On a success, deal 2d8+4 physical damage and the target must mark a Stress."
      },
      {
        "kind": "Action",
        "name": "For the Realm!",
        "text": "Mark a Stress to spotlight 1d4+1 allies. Attacks they make while spotlighted in this way deal half damage."
      }
    ]
  },
  {
    "id": "adversary:kraken",
    "slug": "kraken",
    "name": "Kraken",
    "tier": 4,
    "type": "Solo",
    "newInSrd20": false,
    "difficulty": 20,
    "thresholds": {
      "major": 35,
      "severe": 70
    },
    "hp": 11,
    "stress": 8,
    "attackModifier": "+7",
    "attack": {
      "name": "Tentacles",
      "range": "Close",
      "damage": "4d12+10 phy"
    },
    "intro": "A legendary beast of the sea, bigger than the largest galleon, with sucker-laden tentacles and a terrifying maw.",
    "experiences": [
      "Swimming +3"
    ],
    "motives": "Consume, crush, drown, grapple",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Kraken can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Many Tentacles",
        "text": "While the Kraken has 7 or fewer marked HP, they can make their standard attack against two targets within range."
      },
      {
        "kind": "Action",
        "name": "Grapple and Drown",
        "text": "Make an attack roll against a target within Close range. On a success, mark a Stress to grab them with a tentacle and drag them beneath the water. The target is Restrained and Vulnerable until they break free with a successful Strength Roll or the Kraken takes Major or greater damage. While Restrained and Vulnerable in this way, a target must mark a Stress when they make an action roll."
      },
      {
        "kind": "Action",
        "name": "Boiling Blast",
        "text": "Spend a Fear to spew a line of boiling water at any number of targets in a line up to Far range. All targets must succeed on an Agility Reaction Roll or take 4d6+9 physical damage. If a target marks an Armor Slot to reduce the damage, they must also mark a Stress."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Kraken makes a successful attack against a PC, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:lamia",
    "slug": "lamia",
    "name": "Lamia",
    "tier": 3,
    "type": "Skulk",
    "newInSrd20": true,
    "difficulty": 17,
    "thresholds": {
      "major": 18,
      "severe": 35
    },
    "hp": 6,
    "stress": 5,
    "attackModifier": "+3",
    "attack": {
      "name": "Curved Dagger",
      "range": "Melee",
      "damage": "3d8+4 phy"
    },
    "intro": "A snake-tailed humanoid monster who stalks the night to absorb the life energy of sleeping people.",
    "experiences": [
      "Snaky +3"
    ],
    "motives": "Attack the unaware, avoid sunlight, leech life force, put to sleep, slither through tall grass",
    "features": [
      {
        "kind": "Action",
        "name": "Constriction",
        "text": "Mark a Stress to have the Lamia wrap their tail around a PC within Melee range and squeeze. The target must succeed on a Finesse Reaction Roll or become Constricted until the Lamia moves or takes Major or greater damage. While Constricted, the target is Restrained and must mark a Stress when the Lamia takes the spotlight."
      },
      {
        "kind": "Action",
        "name": "Life Leech",
        "text": "Mark a Stress to force a Vulnerable or Restrained target within Melee range to mark 1d4−1 HP. The Lamia then clears an equal number of HP."
      },
      {
        "kind": "Reaction",
        "name": "Sleep Toxin",
        "text": "When the Lamia makes a successful standard attack against a PC, you can spend a Fear to make them Vulnerable until they succeed on a Instinct Roll (19)."
      }
    ]
  },
  {
    "id": "adversary:lamplight-beguiler",
    "slug": "lamplight-beguiler",
    "name": "Lamplight Beguiler",
    "tier": 3,
    "type": "Skulk",
    "newInSrd20": true,
    "difficulty": 16,
    "thresholds": {
      "major": 16,
      "severe": 32
    },
    "hp": 6,
    "stress": 5,
    "attackModifier": "+3",
    "attack": {
      "name": "Jaws",
      "range": "Melee",
      "damage": "3d8+2 phy"
    },
    "intro": "A huge aquatic creature that lures unwary prey into eating range with its dangling, shapeshifting head stalk.",
    "experiences": [
      "Charm +3",
      "Secrets +3"
    ],
    "motives": "Entice with secret knowledge, snap the trap shut, speak through a shapeshifted head stalk",
    "features": [
      {
        "kind": "Action",
        "name": "Doppel-Dangler",
        "text": "The membranous cluster at the end of the Beguiler’s head stalk can shapeshift into any humanoid form. Mark a Stress to choose a PC within Close range. Their player must tell you who their PC would find most trustworthy. The Beguiler’s head stalk transforms into that person and gains the ability to speak in their voice."
      },
      {
        "kind": "Action",
        "name": "Entice",
        "text": "Spend a Fear to have the Beguiler make an alluring overture to a PC within Close range. The PC must succeed on a Presence Reaction Roll (18) or move into Melee range with the Beguiler. If the Beguiler’s head stalk is transformed into a person the PC would find trustworthy, they have disadvantage on the reaction roll."
      },
      {
        "kind": "Reaction",
        "name": "Gulp",
        "text": "When a PC moves within Melee range, you can spend a Fear to make an attack roll against them. On a successful attack, the target takes 3d6 physical damage and is Swallowed. While Swallowed, the target is Restrained and takes 3d6 physical damage when the Beguiler takes the spotlight. The Beguiler disgorges all Swallowed creatures when it takes Major or Severe damage."
      }
    ]
  },
  {
    "id": "adversary:landshark",
    "slug": "landshark",
    "name": "Landshark",
    "tier": 2,
    "type": "Bruiser",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": {
      "major": 14,
      "severe": 25
    },
    "hp": 7,
    "stress": 3,
    "attackModifier": "+2",
    "attack": {
      "name": "Toothy Maw",
      "range": "Very Close",
      "damage": "2d10+2 phy"
    },
    "intro": "A quadrupedal shark that swims through the ground.",
    "experiences": [
      "Subterranean +3",
      "Bloodthirsty +2"
    ],
    "motives": "Burrow, burst out of the ground, circle prey",
    "features": [
      {
        "kind": "Passive",
        "name": "Burrowing",
        "text": "The Landshark can move through the ground as easily as over it. When the Landshark moves, it can choose to burrow or surface. While underground, the Landshark has resistance to all damage but can’t attack."
      },
      {
        "kind": "Passive",
        "name": "Thick-Skinned",
        "text": "When the Landshark would be forced to mark any number of HP, you can mark an equal number of Stress instead."
      },
      {
        "kind": "Reaction",
        "name": "Rending Chomp",
        "text": "When the Landshark makes a successful attack against a PC within Melee range, you can spend a Fear to force the target to mark an Armor Slot without receiving its benefits (they can still use armor to reduce the damage)."
      }
    ]
  },
  {
    "id": "adversary:landshark-behemoth",
    "slug": "landshark-behemoth",
    "name": "Landshark Behemoth",
    "tier": 2,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 15,
    "thresholds": {
      "major": 15,
      "severe": 28
    },
    "hp": 10,
    "stress": 4,
    "attackModifier": "+2",
    "attack": {
      "name": "Toothy Maw",
      "range": "Very Close",
      "damage": "2d12+6 phy"
    },
    "intro": "A landshark that’s lived long enough to become a large burrowing monstrosity with steely hide and razor-sharp teeth.",
    "experiences": [
      "Subterranean +4",
      "Bloodthirsty +3"
    ],
    "motives": "Bite, burrow, burst out of the ground",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Behemoth can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight it."
      },
      {
        "kind": "Passive",
        "name": "Deep Diver",
        "text": "The Behemoth can move through the ground as easily as over it. When the Behemoth moves, it can choose to burrow or surface. While underground, the Behemoth is immune to damage but can’t attack."
      },
      {
        "kind": "Passive",
        "name": "Steel-Skinned",
        "text": "All damage dealt to the Behemoth is reduced by one threshold."
      },
      {
        "kind": "Action",
        "name": "Forceful Eruption",
        "text": "The Behemoth erupts from the ground, forcing each PC within Very Close range to succeed on an Agility Reaction Roll or be knocked over, becoming Vulnerable until they make an action roll. For each PC made Vulnerable in this way, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:manticore",
    "slug": "manticore",
    "name": "Manticore",
    "tier": 3,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 17,
    "thresholds": {
      "major": 20,
      "severe": 35
    },
    "hp": 12,
    "stress": 6,
    "attackModifier": "+6",
    "attack": {
      "name": "Teeth & Claws",
      "range": "Very Close",
      "damage": "3d12+6 phy"
    },
    "intro": "A legendary beast that has a human’s face, lion’s body, scorpion’s tail, and dragon’s wings.",
    "experiences": [
      "Overgrowth +3",
      "Riddles +3"
    ],
    "motives": "Bite, claw, pounce, riddle, swipe, swoop, trick",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Manticore can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Riddle Me This",
        "text": "The Manticore is obsessed with puzzles and can be distracted by brain teasers, word games, or other semi-intellectual diversions."
      },
      {
        "kind": "Passive",
        "name": "Winged",
        "text": "While airborne, the Manticore gains a +2 bonus to their Difficulty and attack rolls."
      },
      {
        "kind": "Action",
        "name": "Pouncing Attack",
        "text": "Spend a Fear to have the Manticore pounce into Melee range of a target within Far range and make an attack against them. On a success, deal 3d20+6 physical damage, and the target becomes Shaky until they spend a Hope. While Shaky, the target makes attack rolls with disadvantage."
      },
      {
        "kind": "Action",
        "name": "Paralyzing Tail Spike",
        "text": "Mark a Stress to make an attack roll against a target within Close range. On a success, the target takes 3d8 physical damage and becomes Restrained until they overcome the toxin with a successful Strength Roll."
      },
      {
        "kind": "Reaction",
        "name": "Locking Jaws",
        "text": "When the Manticore succeeds on a standard attack against a target within Melee range, you can mark a Stress to lock their jaws onto the target, making the target Restrained and Vulnerable until they escape with a successful Strength Roll (19)."
      }
    ]
  },
  {
    "id": "adversary:masked-thief",
    "slug": "masked-thief",
    "name": "Masked Thief",
    "tier": 2,
    "type": "Skulk",
    "newInSrd20": false,
    "difficulty": 14,
    "thresholds": {
      "major": 8,
      "severe": 17
    },
    "hp": 4,
    "stress": 5,
    "attackModifier": "+3",
    "attack": {
      "name": "Backsword",
      "range": "Melee",
      "damage": "2d8+3 phy"
    },
    "intro": "A cunning thief with acrobatic skill and a flair for the dramatic.",
    "experiences": [
      "Acrobatics +3"
    ],
    "motives": "Evade, hide, pilfer, profit",
    "features": [
      {
        "kind": "Action",
        "name": "Quick Hands",
        "text": "Make an attack against a target within Melee range. On a success, deal 1d8+2 physical damage and the Thief steals one item or consumable from the target’s inventory."
      },
      {
        "kind": "Action",
        "name": "Escape Plan",
        "text": "Mark a Stress to reveal a snare trap set anywhere on the battlefield by the Thief. All targets within Very Close range of the trap must succeed on an Agility Reaction Roll (13) or be pulled off their feet and suspended upside down. A target is Restrained and Vulnerable until they break free, ending both conditions, with a successful Finesse or Strength Roll (13)."
      }
    ]
  },
  {
    "id": "adversary:masque-muerte",
    "slug": "masque-muerte",
    "name": "Masque Muerte",
    "tier": 1,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 13,
    "thresholds": {
      "major": 7,
      "severe": 14
    },
    "hp": 8,
    "stress": 4,
    "attackModifier": "+4",
    "attack": {
      "name": "Open-Handed Strike",
      "range": "Melee",
      "damage": "1d12+2 mag"
    },
    "intro": "The raging soul of a villainous masked wrestler.",
    "experiences": [
      "Grappler +3",
      "Showboat +3"
    ],
    "motives": "Call out, embarrass, energize the audience, pin opponents to the ground",
    "features": [
      {
        "kind": "Passive",
        "name": "Libre",
        "text": "The Masque Muerte can’t be Restrained."
      },
      {
        "kind": "Action",
        "name": "Heel Turn",
        "text": "Mark a Stress to make an attack against a PC within Close range. On a success, the target must mark a Stress and is temporarily Vulnerable as the Masque Muerte assaults them with a string of insulting taunts."
      },
      {
        "kind": "Action",
        "name": "Spectral Suplex",
        "text": "Spend a Fear to have the Masque Muerte suplex a Restrained PC, dealing 1d10+6 magic damage to them."
      },
      {
        "kind": "Action",
        "name": "Unmasking Death",
        "text": "Spend a Fear to have the Masque Muerte momentarily remove their mask, revealing their horrifying face underneath. Each PC within Close range must succeed on a Presence Reaction Roll or mark a Stress."
      },
      {
        "kind": "Reaction",
        "name": "Tag Team",
        "text": "When the Masque Muerte deals damage to a PC, you can spend a Fear to have a spectral wrestler appear and Pin the target until they escape with a successful Strength Roll. While Pinned, the target is Restrained and takes an extra 1d12 magic damage from the Masque Muerte’s attacks."
      }
    ]
  },
  {
    "id": "adversary:master-assassin",
    "slug": "master-assassin",
    "name": "Master Assassin",
    "tier": 2,
    "type": "Leader",
    "newInSrd20": false,
    "difficulty": 15,
    "thresholds": {
      "major": 12,
      "severe": 25
    },
    "hp": 7,
    "stress": 5,
    "attackModifier": "+5",
    "attack": {
      "name": "Serrated Dagger",
      "range": "Close",
      "damage": "2d10+2 phy"
    },
    "intro": "A seasoned killer with a threatening voice and a deadly blade.",
    "experiences": [
      "Command +3",
      "Intrusion +3"
    ],
    "motives": "Ambush, get out alive, kill, prepare for all scenarios",
    "features": [
      {
        "kind": "Passive",
        "name": "Won’t See It Coming",
        "text": "The Assassin deals direct damage while they’re Hidden."
      },
      {
        "kind": "Action",
        "name": "Strike as One",
        "text": "Mark a Stress to spotlight a number of other Assassins equal to the Assassin’s unmarked Stress."
      },
      {
        "kind": "Reaction",
        "name": "The Subtle Blade",
        "text": "When the Assassin successfully makes a standard attack against a Vulnerable target, you can spend a Fear to deal Severe damage instead of their standard damage."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Assassin makes a successful attack against a PC, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:mechanorb",
    "slug": "mechanorb",
    "name": "Mechanorb",
    "tier": 1,
    "type": "Standard",
    "newInSrd20": true,
    "difficulty": 12,
    "thresholds": {
      "major": 5,
      "severe": 10
    },
    "hp": 4,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Needle",
      "range": "Melee",
      "damage": "1d10+1 phy"
    },
    "intro": "A floating clockwork sphere that has telescoping limbs and comes from a realm of machines and metal.",
    "experiences": [
      "Machines +2"
    ],
    "motives": "Coordinate, (dis)assemble, move orthogonally, speak in binary",
    "features": [
      {
        "kind": "Passive",
        "name": "Hive Mind",
        "text": "The Mechanorb gains a +1 bonus to their Difficulty for each other Mechanorb within Close range."
      },
      {
        "kind": "Passive",
        "name": "Adaptive Tactics",
        "text": "Pool. When the Mechanorb fails an attack roll, add a token to the Mechanorb Pool. All Mechanorbs in the scene gain a bonus to attack rolls equal to the number of tokens in the Mechanorb Pool. Clear all tokens when any Mechanorb takes Severe damage or is defeated."
      }
    ]
  },
  {
    "id": "adversary:merchant",
    "slug": "merchant",
    "name": "Merchant",
    "tier": 1,
    "type": "Social",
    "newInSrd20": false,
    "difficulty": 12,
    "thresholds": {
      "major": 4,
      "severe": 8
    },
    "hp": 3,
    "stress": 3,
    "attackModifier": "-4",
    "attack": {
      "name": "Club",
      "range": "Melee",
      "damage": "1d4+1 phy"
    },
    "intro": "A finely dressed trader with a keen eye for financial gain.",
    "experiences": [
      "Shrewd Negotiator +3"
    ],
    "motives": "Buy low and sell high, create demand, inflate prices, seek profit",
    "features": [
      {
        "kind": "Passive",
        "name": "Preferential Treatment",
        "text": "A PC who succeeds on a Presence Roll against the Merchant gains a discount on purchases. A PC who fails on a Presence Roll against the Merchant must pay more and has disadvantage on future Presence Rolls against the Merchant."
      },
      {
        "kind": "Passive",
        "name": "The Runaround",
        "text": "When a PC rolls a 14 or lower on a Presence Roll made against the Merchant, they must mark a Stress."
      }
    ]
  },
  {
    "id": "adversary:merchant-baron",
    "slug": "merchant-baron",
    "name": "Merchant Baron",
    "tier": 2,
    "type": "Social",
    "newInSrd20": false,
    "difficulty": 15,
    "thresholds": {
      "major": 9,
      "severe": 19
    },
    "hp": 5,
    "stress": 3,
    "attackModifier": "-2",
    "attack": {
      "name": "Rapier",
      "range": "Melee",
      "damage": "1d6+2 phy"
    },
    "intro": "An accomplished merchant with a large operation under their command.",
    "experiences": [
      "Nobility +2",
      "Trade +2"
    ],
    "motives": "Abuse power, gather resources, mobilize minions",
    "features": [
      {
        "kind": "Action",
        "name": "Everyone Has a Price",
        "text": "Spend a Fear to offer a target a dangerous bargain for something they want or need. If used on a PC, they must make a Presence Reaction Roll (17). On a failure, they must mark 2 Stress or tak e the deal."
      },
      {
        "kind": "Action",
        "name": "The Best Muscle Money Can Buy",
        "text": "Once per scene, mark a Stress to summon 1d4+1 Tier 1 adversaries, who appear at Far range, to enforce the Baron’s will."
      }
    ]
  },
  {
    "id": "adversary:minor-chaos-elemental",
    "slug": "minor-chaos-elemental",
    "name": "Minor Chaos Elemental",
    "tier": 1,
    "type": "Solo",
    "newInSrd20": false,
    "difficulty": 14,
    "thresholds": {
      "major": 7,
      "severe": 14
    },
    "hp": 7,
    "stress": 3,
    "attackModifier": "+3",
    "attack": {
      "name": "Warp Blast",
      "range": "Close",
      "damage": "1d12+6 mag"
    },
    "intro": "A coruscating mass of uncontrollable magic.",
    "experiences": [],
    "motives": "Confound, destabilize, transmogrify",
    "features": [
      {
        "kind": "Passive",
        "name": "Arcane Form",
        "text": "The Elemental is resistant to magic damage."
      },
      {
        "kind": "Action",
        "name": "Sickening Flux",
        "text": "Mark a HP to force all targets within Close range to mark a Stress and become Vulnerable until their next rest or they clear a HP."
      },
      {
        "kind": "Action",
        "name": "Remake Reality",
        "text": "Spend a Fear to transform the area within Very Close range into a different biome. All targets within this area take 2d6+3 direct magic damage."
      },
      {
        "kind": "Reaction",
        "name": "Magical Reflection",
        "text": "When the Elemental takes damage from an attack within Close range, deal an amount of damage to the attacker equal to half the damage they dealt."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Elemental makes a successful attack against a PC, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:minor-demon",
    "slug": "minor-demon",
    "name": "Minor Demon",
    "tier": 1,
    "type": "Solo",
    "newInSrd20": false,
    "difficulty": 14,
    "thresholds": {
      "major": 8,
      "severe": 15
    },
    "hp": 8,
    "stress": 4,
    "attackModifier": "+3",
    "attack": {
      "name": "Claws",
      "range": "Melee",
      "damage": "1d8+6 phy"
    },
    "intro": "A crimson-hued creature from the Circles Below, consumed by rage against all mortals.",
    "experiences": [],
    "motives": "Act erratically, corral targets, relish pain, torment",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (2)",
        "text": "The Demon can be spotlighted up to two times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "All Must Fall",
        "text": "When a PC rolls a failure with Fear while within Close range of the Demon, they lose a Hope."
      },
      {
        "kind": "Action",
        "name": "Hellfire",
        "text": "Spend a Fear to rain down hellfire within Far range. All targets within the area must make an Agility Reaction Roll. Targets who fail take 1d20+3 magic damage. Targets who succeed take half damage."
      },
      {
        "kind": "Reaction",
        "name": "Reaper",
        "text": "Before rolling damage for the Demon’s attack, you can mark a Stress to gain a bonus to the damage roll equal to the Demon’s current number of marked HP."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Demon makes a successful attack against a PC, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:minor-fire-elemental",
    "slug": "minor-fire-elemental",
    "name": "Minor Fire Elemental",
    "tier": 1,
    "type": "Solo",
    "newInSrd20": false,
    "difficulty": 13,
    "thresholds": {
      "major": 7,
      "severe": 15
    },
    "hp": 9,
    "stress": 3,
    "attackModifier": "+3",
    "attack": {
      "name": "Elemental Blast",
      "range": "Far",
      "damage": "1d10+4 mag"
    },
    "intro": "A living flame the size of a large bonfire.",
    "experiences": [],
    "motives": "Encircle enemies, grow in size, intimidate, start fires",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (2)",
        "text": "The Elemental can be spotlighted up to two times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Action",
        "name": "Scorched Earth",
        "text": "Mark a Stress to choose a point within Far range. The ground within Very Close range of that point immediately bursts into flames. All creatures within this area must make an Agility Reaction Roll. Targets who fail take 2d8 magic damage from the flames. Targets who succeed take half damage."
      },
      {
        "kind": "Action",
        "name": "Explosion",
        "text": "Spend a Fear to erupt in a fiery explosion. Make an attack against all targets within Close range. Targets the Elemental succeeds against take 1d8 magic damage and are knocked back to Far range."
      },
      {
        "kind": "Reaction",
        "name": "Consume Kindling",
        "text": "Three times per scene, when the Elemental moves onto objects that are highly flammable, consume them to clear a HP or a Stress."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Elemental makes a successful attack against a PC, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:minor-treant",
    "slug": "minor-treant",
    "name": "Minor Treant",
    "tier": 1,
    "type": "Minion",
    "newInSrd20": false,
    "difficulty": 10,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "-2",
    "attack": {
      "name": "Clawed Branch",
      "range": "Melee",
      "damage": "4 phy"
    },
    "intro": "An ambulatory sapling rising up to defend their forest.",
    "experiences": [],
    "motives": "Crush, overwhelm, protect",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (5)",
        "text": "The Treant is defeated when they take any damage. For every 5 damage a PC deals to the Treant, defeat an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Minor Treants within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 4 physical damage each. Combine this damage."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:minotaur-wrecker",
    "slug": "minotaur-wrecker",
    "name": "Minotaur Wrecker",
    "tier": 2,
    "type": "Bruiser",
    "newInSrd20": false,
    "difficulty": 16,
    "thresholds": {
      "major": 14,
      "severe": 27
    },
    "hp": 7,
    "stress": 5,
    "attackModifier": "+2",
    "attack": {
      "name": "Battleaxe",
      "range": "Very Close",
      "damage": "2d8+5 phy"
    },
    "intro": "A massive bull-headed firbolg with a quick temper.",
    "experiences": [
      "Navigation +2"
    ],
    "motives": "Consume, gore, navigate, overpower, pursue",
    "features": [
      {
        "kind": "Passive",
        "name": "Ramp Up",
        "text": "You must spend a Fear to spotlight the Minotaur. While spotlighted, they can make their standard attack against all targets within range."
      },
      {
        "kind": "Action",
        "name": "Charging Bull",
        "text": "Mark a Stress to charge through a group within Close range and make an attack against all targets in the Minotaur’s path. Targets the Minotaur succeeds against take 2d6+8 physical damage and are knocked back to Very Far range. If a target is knocked into a solid object or another creature, they take an extra 1d6 damage (combine the damage)."
      },
      {
        "kind": "Action",
        "name": "Gore",
        "text": "Make an attack against a target within Very Close range, moving the Minotaur into Melee range of them. On a success, deal 2d8 direct physical damage."
      }
    ]
  },
  {
    "id": "adversary:monarch",
    "slug": "monarch",
    "name": "Monarch",
    "tier": 3,
    "type": "Social",
    "newInSrd20": false,
    "difficulty": 16,
    "thresholds": {
      "major": 16,
      "severe": 32
    },
    "hp": 6,
    "stress": 5,
    "attackModifier": "+0",
    "attack": {
      "name": "Warhammer",
      "range": "Melee",
      "damage": "3d6+3 phy"
    },
    "intro": "The sovereign ruler of a nation, wreathed in the privilege of tradition and wielding unmatched power in their domain.",
    "experiences": [
      "History +3",
      "Nobility +3"
    ],
    "motives": "Control vassals, destroy rivals, forge a legacy",
    "features": [
      {
        "kind": "Action",
        "name": "Execute Them!",
        "text": "Spend a Fear per PC in the party to have the group condemned for crimes real or imagined. A PC who succeeds on a Presence Roll can demand trial by combat or another special form of trial."
      },
      {
        "kind": "Action",
        "name": "Crownsguard",
        "text": "Once per scene, mark a Stress to summon six Tier 3 Minions, who appear at Close range to enforce the Monarch’s will."
      },
      {
        "kind": "Reaction",
        "name": "Casus Belli",
        "text": "Long-Term Countdown (8). Spend a Fear to activate after the Monarch’s desire for war is first revealed. When it triggers, the Monarch has a reason to rally the nation to war and the support to act on that reason. You gain 1d4 Fear."
      }
    ]
  },
  {
    "id": "adversary:mortal-hunter",
    "slug": "mortal-hunter",
    "name": "Mortal Hunter",
    "tier": 2,
    "type": "Leader",
    "newInSrd20": false,
    "difficulty": 16,
    "thresholds": {
      "major": 15,
      "severe": 27
    },
    "hp": 6,
    "stress": 4,
    "attackModifier": "+5",
    "attack": {
      "name": "Tear at Flesh",
      "range": "Very Close",
      "damage": "2d12+1 phy"
    },
    "intro": "An undead figure wearing a heavy leather coat, with searching eyes and a casually cruel demeanor.",
    "experiences": [
      "Bloodhound +3"
    ],
    "motives": "Devour, hunt, track",
    "features": [
      {
        "kind": "Passive",
        "name": "Terrifying",
        "text": "When the Hunter makes a successful attack, all PCs within Far range lose a Hope and you gain a Fear."
      },
      {
        "kind": "Action",
        "name": "Deathlock",
        "text": "Spend a Fear to curse a target within Very Close range with a necrotic Deathlock until the end of the scene. Attacks made by the Hunter against a Deathlocked target deal direct damage. The Hunter can only maintain one Deathlock at a time."
      },
      {
        "kind": "Action",
        "name": "Inevitable Death",
        "text": "Mark a Stress to spotlight 1d4 allies. Attacks they make while spotlighted in this way deal half damage."
      },
      {
        "kind": "Reaction",
        "name": "Rampage",
        "text": "Countdown (Loop 1d6). When the Hunter is in the spotlight for the first time, activate the countdown. When it triggers, move the Hunter in a straight line to a point within Far range and make an attack against all targets in their path. Targets the Hunter succeeds against take 2d8+2 physical damage."
      }
    ]
  },
  {
    "id": "adversary:mountain-troll",
    "slug": "mountain-troll",
    "name": "Mountain Troll",
    "tier": 1,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": {
      "major": 8,
      "severe": 15
    },
    "hp": 8,
    "stress": 3,
    "attackModifier": "+2",
    "attack": {
      "name": "Skull Flail",
      "range": "Very Close",
      "damage": "1d8+1 phy"
    },
    "intro": "A hideous giant born out of a massive rock. They wear purloined armor and a belt of severed heads or skulls.",
    "experiences": [
      "Mountains +4"
    ],
    "motives": "Ambush, bellow, hurl large boulders, smash, stomp",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Troll can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Stolen Armor",
        "text": "Countdown. When combat begins, activate a countdown with a value equal to the number of PCs. When the Troll takes damage, reduce the severity by one threshold, then tick down the countdown. When it triggers, the Troll evolves (see “Enraged Mountain Troll”)."
      },
      {
        "kind": "Action",
        "name": "Flail Swipe",
        "text": "Mark a Stress to make an attack against all targets in front of the Troll within Very Close range. Targets the Troll succeeds against take 2d8+2 physical damage."
      },
      {
        "kind": "Action",
        "name": "Enraged Mountain Troll - Evolution",
        "text": "The Troll loses their “Stolen Armor” and “Flail Swipe” features, then gains a +1 bonus to their Difficulty. Additionally, they gain the “Double Swipe” feature and replace “Skull Flail” with the following standard attack: Claw Swipe: Very Close | 1d10+3 phy"
      }
    ]
  },
  {
    "id": "adversary:night-children",
    "slug": "night-children",
    "name": "Night Children",
    "tier": 3,
    "type": "Horde (2/HP)",
    "newInSrd20": true,
    "difficulty": 16,
    "thresholds": {
      "major": 17,
      "severe": 32
    },
    "hp": 7,
    "stress": 4,
    "attackModifier": "+1",
    "attack": {
      "name": "Fangs & Claws",
      "range": "Melee",
      "damage": "3d6+8 phy"
    },
    "intro": "A teeming assortment of nocturnal fiends under the thrall of an ancient evil.",
    "experiences": [
      "Terrorize +3"
    ],
    "motives": "Carry victims back to master, overrun settlements, slither through shadow",
    "features": [
      {
        "kind": "Passive",
        "name": "Horde (2d6+2)",
        "text": "When the Night Children have marked half or more of their HP, their standard attack deals 2d6+2 physical damage instead."
      },
      {
        "kind": "Action",
        "name": "Swell Ranks",
        "text": "Once per scene, mark any number of Stress to have the Night Children open a portal that spews forth reinforcements, refilling the Horde’s ranks. Clear a number of HP equal to the number of Stress marked."
      },
      {
        "kind": "Reaction",
        "name": "Overwhelm",
        "text": "When the Night Children mark HP from an attack within Melee range, you can mark a Stress to make a standard attack against the attacker."
      }
    ],
    "hpNote": "Horde: 2 per HP"
  },
  {
    "id": "adversary:oak-treant",
    "slug": "oak-treant",
    "name": "Oak Treant",
    "tier": 3,
    "type": "Bruiser",
    "newInSrd20": false,
    "difficulty": 17,
    "thresholds": {
      "major": 22,
      "severe": 40
    },
    "hp": 7,
    "stress": 4,
    "attackModifier": "+2",
    "attack": {
      "name": "Branch",
      "range": "Very Close",
      "damage": "3d8+2 phy"
    },
    "intro": "A sturdy animate old-growth tree.",
    "experiences": [
      "Forest Knowledge +3"
    ],
    "motives": "Hide in plain sight, preserve the forest, root down, swing branches",
    "features": [
      {
        "kind": "Passive",
        "name": "Just a Tree",
        "text": "Before they make their first attack in a fight or after they become Hidden, the Treant is indistinguishable from other trees until they next act or a PC succeeds on an Instinct Roll to identify them."
      },
      {
        "kind": "Action",
        "name": "Seed Barrage",
        "text": "Mark a Stress and make an attack against up to three targets within Close range, pummeling them with giant acorns. Targets the Treant succeeds against take 2d10+5 physical damage."
      },
      {
        "kind": "Action",
        "name": "Take Root",
        "text": "Mark a Stress to Root the Treant in place. The Treant is Restrained while Rooted, and can end this effect instead of moving while they are spotlighted. While Rooted, the Treant has resistance to physical damage."
      }
    ]
  },
  {
    "id": "adversary:octopus",
    "slug": "octopus",
    "name": "Octopus",
    "tier": 1,
    "type": "Skulk",
    "newInSrd20": true,
    "difficulty": 12,
    "thresholds": null,
    "hp": 2,
    "stress": 3,
    "attackModifier": "-1",
    "attack": {
      "name": "Beak",
      "range": "Melee",
      "damage": "1d6 phy"
    },
    "intro": "An aquatic, soft-bodied mollusk that has eight sucker-bearing arms and a hard, beaklike jaw.",
    "experiences": [
      "Dexterity +3",
      "Water +3"
    ],
    "motives": "Crawl along the ocean floor, eat fish, squirt ink to escape",
    "features": [
      {
        "kind": "Action",
        "name": "Grapple",
        "text": "Make an attack roll against a target within Close range. On a success, the target becomes Restrained and Vulnerable until they escape with a successful Strength Roll."
      },
      {
        "kind": "Action",
        "name": "Squirt Ink",
        "text": "Mark a Stress to have the Octopus squirt ink. On land, the ink covers the ground within Very Close range. Each creature who moves through that area must succeed on an Agility Reaction Roll or slip and fall, becoming Vulnerable until they exit the area. If this feature is used while the Octopus is underwater, it instead creates a cloud of darkness that fills an area within Very Close range and blocks line of sight."
      }
    ]
  },
  {
    "id": "adversary:oracle-of-doom",
    "slug": "oracle-of-doom",
    "name": "Oracle of Doom",
    "tier": 4,
    "type": "Solo",
    "newInSrd20": false,
    "difficulty": 20,
    "thresholds": {
      "major": 38,
      "severe": 68
    },
    "hp": 11,
    "stress": 10,
    "attackModifier": "+8",
    "attack": {
      "name": "Psychic Attack",
      "range": "Far",
      "damage": "4d8+9 mag"
    },
    "intro": "A towering immortal and incarnation of fate, cursed to only see bad outcomes.",
    "experiences": [
      "Boundless Knowledge +4"
    ],
    "motives": "Change environment, condemn, dishearten, toss aside",
    "features": [
      {
        "kind": "Passive",
        "name": "Terrifying",
        "text": "When the Oracle makes a successful attack, all PCs within Far range lose a Hope and you gain a Fear."
      },
      {
        "kind": "Passive",
        "name": "Walls Closing In",
        "text": "When a creature rolls a failure while within Very Far range of the Oracle, they must mark a Stress."
      },
      {
        "kind": "Action",
        "name": "Pronounce Fate",
        "text": "Spend a Fear to present a target within Far range with a vision of their personal nightmare. The target must make a Knowledge Reaction Roll. On a failure, they lose all Hope and take 2d20+4 direct magic damage. On a success, they take half damage and lose a Hope."
      },
      {
        "kind": "Action",
        "name": "Summon Tormentors",
        "text": "Once per day, spend 2 Fear to summon 2d4 Tier 2 or below Minions relevant to one of the PC’s personal nightmares. They appear at Close range relative to that PC."
      },
      {
        "kind": "Reaction",
        "name": "Ominous Knowledge",
        "text": "When the Oracle sees a mortal creature, they instantly know one of their personal nightmares."
      },
      {
        "kind": "Reaction",
        "name": "Vengeful Fate",
        "text": "When the Oracle marks HP from an attack within Very Close range, you can mark a Stress to knock the attacker back to Far range and deal 2d10+4 physical damage."
      }
    ]
  },
  {
    "id": "adversary:outer-realms-abomination",
    "slug": "outer-realms-abomination",
    "name": "Outer Realms Abomination",
    "tier": 4,
    "type": "Bruiser",
    "newInSrd20": false,
    "difficulty": 19,
    "thresholds": {
      "major": 35,
      "severe": 71
    },
    "hp": 7,
    "stress": 5,
    "attackModifier": "+2d4",
    "attack": {
      "name": "Massive Pseudopod",
      "range": "Very Close",
      "damage": "4d6+13 mag"
    },
    "intro": "A chaotic mockery of life, constantly in flux.",
    "experiences": [],
    "motives": "Demolish, devour, undermine",
    "features": [
      {
        "kind": "Passive",
        "name": "Chaotic Form",
        "text": "When the Abomination attacks, roll 2d4 and use the result as their attack modifier."
      },
      {
        "kind": "Passive",
        "name": "Disorienting Presence",
        "text": "When a target takes damage from the Abomination, they must make an Instinct Reaction Roll. On a failure, they gain disadvantage on their next action roll and you gain a Fear."
      },
      {
        "kind": "Action",
        "name": "Reality Quake",
        "text": "Spend a Fear to rattle the edges of reality within Far range of the Abomination. All targets within that area must succeed on a Knowledge Reaction Roll or become Unstuck from reality until the end of the scene. When an Unstuck target spends Hope or marks Armor Slots, HP, or Stress, they must double the amount spent or marked."
      },
      {
        "kind": "Reaction",
        "name": "Unreal Form",
        "text": "When the Abomination takes damage, reduce it by 1d20. If the Abomination marks 1 or fewer Hit Points from a successful attack against them, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:outer-realms-corrupter",
    "slug": "outer-realms-corrupter",
    "name": "Outer Realms Corrupter",
    "tier": 4,
    "type": "Support",
    "newInSrd20": false,
    "difficulty": 19,
    "thresholds": {
      "major": 27,
      "severe": 47
    },
    "hp": 4,
    "stress": 3,
    "attackModifier": "+7",
    "attack": {
      "name": "Corroding Pseudopod",
      "range": "Very Close",
      "damage": "4d8+5 mag"
    },
    "intro": "A shifting, formless mass seemingly made of chromatic light.",
    "experiences": [],
    "motives": "Confuse, distract, overwhelm",
    "features": [
      {
        "kind": "Passive",
        "name": "Will-Shattering Touch",
        "text": "When a PC takes damage from the Corrupter, they lose a Hope."
      },
      {
        "kind": "Action",
        "name": "Disgorge Reality Flotsam",
        "text": "Mark a Stress to spew partially digested portions of consumed realities at all targets within Close range. Targets must succeed on a Knowledge Reaction Roll or mark 2 Stress."
      }
    ]
  },
  {
    "id": "adversary:outer-realms-thrall",
    "slug": "outer-realms-thrall",
    "name": "Outer Realms Thrall",
    "tier": 4,
    "type": "Minion",
    "newInSrd20": false,
    "difficulty": 17,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "+3",
    "attack": {
      "name": "Claws and Teeth",
      "range": "Very Close",
      "damage": "11 phy"
    },
    "intro": "A vaguely humanoid form stripped of memory and identity.",
    "experiences": [],
    "motives": "Destroy, disgust, disorient, intimidate",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (13)",
        "text": "The Thrall is defeated when they take any damage. For every 13 damage a PC deals to the Thrall, defeat an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Outer Realm Thralls within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 11 physical damage each. Combine this damage."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:owl-witch",
    "slug": "owl-witch",
    "name": "Owl Witch",
    "tier": 4,
    "type": "Support",
    "newInSrd20": true,
    "difficulty": 19,
    "thresholds": {
      "major": 27,
      "severe": 47
    },
    "hp": 4,
    "stress": 3,
    "attackModifier": "+7",
    "attack": {
      "name": "Razor Talons",
      "range": "Very Close",
      "damage": "4d8+5 phy"
    },
    "intro": "A giant, vengeful barn owl that has a 15-foot wingspan and a human face.",
    "experiences": [
      "Magic +2",
      "Night Stalker +2"
    ],
    "motives": "Consume essence, curse, predict death",
    "features": [
      {
        "kind": "Passive",
        "name": "Ill Omen",
        "text": "When a PC within Close range makes an action roll, their Fear Die gains a bonus equal to the amount of Fear you have."
      },
      {
        "kind": "Passive",
        "name": "Witch Barrier",
        "text": "The Owl Witch has resistance to magic damage."
      },
      {
        "kind": "Action",
        "name": "Voice Mimicry",
        "text": "Spend a Fear to have the Owl Witch beckon with the voice of a beloved figure to a creature within earshot. The target must succeed on an Instinct Reaction Roll or move up to Far range toward the Owl Witch."
      },
      {
        "kind": "Action",
        "name": "Nightmare Stare",
        "text": "Spend a Fear to have the Owl Witch Afflict a PC within Far range with waking nightmares unless the target succeeds on a Knowledge Reaction Roll. While Afflicted, the target can’t clear HP or Stress. The condition is cleared when another PC uses a downtime move to comfort the Afflicted creature."
      },
      {
        "kind": "Reaction",
        "name": "Visions of a Violent End",
        "text": "When the Owl Witch is targeted by an attack, you can spend a Fear to force the attacker to make a Presence Reaction Roll. On a failure, they must mark 1d4 Stress as their mind is flooded with harrowing imagery."
      }
    ]
  },
  {
    "id": "adversary:pain-priest",
    "slug": "pain-priest",
    "name": "Pain Priest",
    "tier": 3,
    "type": "Social",
    "newInSrd20": true,
    "difficulty": 16,
    "thresholds": {
      "major": 16,
      "severe": 32
    },
    "hp": 6,
    "stress": 5,
    "attackModifier": "+0",
    "attack": {
      "name": "Torture Implements",
      "range": "Melee",
      "damage": "3d6+4 phy"
    },
    "intro": "A member of an other-dimensional religious order devoted to exploring the boundaries of mortal suffering and ecstasy.",
    "experiences": [
      "Experimentation +4"
    ],
    "motives": "Feed on emotions, locate the innocent or curious, tempt them with their deepest desires",
    "features": [
      {
        "kind": "Action",
        "name": "Walk Between Worlds",
        "text": "Mark a Stress to place the Priest anywhere within Very Far range and immediately spotlight them again."
      },
      {
        "kind": "Reaction",
        "name": "Pleasure and Pain",
        "text": "When a PC within Close range of the Priest gains a Hope or marks HP, roll a d8. On a result of 8, the Priest opens a portal to their original dimension and flees there with the closest party member. You gain 1d6 Fear. The portal remains open until the Priest is defeated or spotlighted again."
      }
    ]
  },
  {
    "id": "adversary:panther",
    "slug": "panther",
    "name": "Panther",
    "tier": 1,
    "type": "Skulk",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": {
      "major": 5,
      "severe": 10
    },
    "hp": 4,
    "stress": 3,
    "attackModifier": "+2",
    "attack": {
      "name": "Teeth and Claws",
      "range": "Melee",
      "damage": "1d8+1 phy"
    },
    "intro": "A large feline predator that stalks its prey from the shadows.",
    "experiences": [
      "Keen Senses +3",
      "Slink +3"
    ],
    "motives": "Climb trees, pounce, stalk",
    "features": [
      {
        "kind": "Passive",
        "name": "Shadow Stalker",
        "text": "While Hidden, the Panther gains a +2 bonus to its attack rolls."
      },
      {
        "kind": "Action",
        "name": "Pouncing Strike",
        "text": "Mark a Stress to have the Panther leap into Melee range of a target within Far range and make an attack against them. On a success, deal 1d12+2 physical damage."
      }
    ]
  },
  {
    "id": "adversary:patchwork-zombie-hulk",
    "slug": "patchwork-zombie-hulk",
    "name": "Patchwork Zombie Hulk",
    "tier": 1,
    "type": "Solo",
    "newInSrd20": false,
    "difficulty": 13,
    "thresholds": {
      "major": 8,
      "severe": 15
    },
    "hp": 10,
    "stress": 3,
    "attackModifier": "+4",
    "attack": {
      "name": "Too Many Arms",
      "range": "Very Close",
      "damage": "1d20 phy"
    },
    "intro": "A towering gestalt of corpses moving as one, with torso-sized limbs and fists as large as a grown halfling.",
    "experiences": [
      "Intimidation +2",
      "Tear Things Apart +2"
    ],
    "motives": "Absorb corpses, flail, hunger, terrify",
    "features": [
      {
        "kind": "Passive",
        "name": "Destructible",
        "text": "When the Zombie takes Major or greater damage, they mark an additional HP."
      },
      {
        "kind": "Passive",
        "name": "Flailing Limbs",
        "text": "When the Zombie makes a standard attack, they can attack all targets within Very Close range."
      },
      {
        "kind": "Action",
        "name": "Another for the Pile",
        "text": "When the Zombie is within Very Close range of a corpse, they can incorporate it into themselves, clearing a HP and a Stress."
      },
      {
        "kind": "Action",
        "name": "Tormented Screams",
        "text": "Mark a Stress to cause all PCs within Far range to make a Presence Reaction Roll (13). Targets who fail lose a Hope and you gain a Fear for each. Targets who succeed must mark a Stress."
      }
    ]
  },
  {
    "id": "adversary:perfected-zombie",
    "slug": "perfected-zombie",
    "name": "Perfected Zombie",
    "tier": 4,
    "type": "Bruiser",
    "newInSrd20": false,
    "difficulty": 20,
    "thresholds": {
      "major": 40,
      "severe": 70
    },
    "hp": 9,
    "stress": 4,
    "attackModifier": "+4",
    "attack": {
      "name": "Greataxe",
      "range": "Very Close",
      "damage": "4d12+15 phy"
    },
    "intro": "A towering, muscular zombie with magically infused strength and skill.",
    "experiences": [],
    "motives": "Consume, hound, maim, terrify",
    "features": [
      {
        "kind": "Passive",
        "name": "Terrifying",
        "text": "When the Zombie makes a successful attack, all PCs within Far range lose a Hope and you gain a Fear."
      },
      {
        "kind": "Passive",
        "name": "Fearsome Presence",
        "text": "PCs can’t spend Hope to use features against the Zombie."
      },
      {
        "kind": "Action",
        "name": "Perfect Strike",
        "text": "Mark a Stress to make a standard attack against all targets within Very Close range. Targets the Zombie succeeds against are Vulnerable until their next rest."
      },
      {
        "kind": "Reaction",
        "name": "Skilled Opportunist",
        "text": "When another adversary deals damage to a target within Very Close range of the Zombie, you can spend a Fear to add the Zombie’s standard attack damage to the damage roll."
      }
    ]
  },
  {
    "id": "adversary:petty-noble",
    "slug": "petty-noble",
    "name": "Petty Noble",
    "tier": 1,
    "type": "Social",
    "newInSrd20": false,
    "difficulty": 14,
    "thresholds": {
      "major": 6,
      "severe": 10
    },
    "hp": 3,
    "stress": 5,
    "attackModifier": "-3",
    "attack": {
      "name": "Rapier",
      "range": "Melee",
      "damage": "1d6+1 phy"
    },
    "intro": "A richly dressed and adorned aristocrat brimming with hubris.",
    "experiences": [
      "Aristocrat +3"
    ],
    "motives": "Abuse power, gather resources, mobilize minions",
    "features": [
      {
        "kind": "Passive",
        "name": "My Land, My Rules",
        "text": "All social actions made against the Noble on their land have disadvantage."
      },
      {
        "kind": "Action",
        "name": "Guards, Seize Them!",
        "text": "Once per scene, mark a Stress to summon 1d4 Bladed Guards, who appear at Far range to enforce the Noble’s will."
      },
      {
        "kind": "Action",
        "name": "Exile",
        "text": "Spend a Fear and target a PC. The Noble proclaims that the target and their allies are exiled from the noble’s territory. While exiled, the target and their allies have disadvantage during social situations within the Noble’s domain."
      }
    ]
  },
  {
    "id": "adversary:phantom",
    "slug": "phantom",
    "name": "Phantom",
    "tier": 1,
    "type": "Standard",
    "newInSrd20": true,
    "difficulty": 11,
    "thresholds": null,
    "hp": 2,
    "stress": 1,
    "attackModifier": "-1",
    "attack": {
      "name": "Chill Touch",
      "range": "Melee",
      "damage": "1d6+2 mag"
    },
    "intro": "The echo of a lost soul in the form of an ectoplasmic shadow.",
    "experiences": [
      "Spooky +3"
    ],
    "motives": "Create cold spots, swoop through the air, whisper dark tidings",
    "features": [
      {
        "kind": "Passive",
        "name": "Incorporeal",
        "text": "The Phantom has resistance to physical damage and can move through solid objects."
      },
      {
        "kind": "Passive",
        "name": "Fear Aura",
        "text": "A PC who takes the spotlight within Very Close range of the Phantom must succeed on a Presence Reaction Roll (10) or mark a Stress."
      },
      {
        "kind": "Reaction",
        "name": "Lingering Haunt",
        "text": "Countdown (1d6). When the Phantom is defeated, you can spend a Fear to activate the countdown. It ticks down when a PC rolls with Fear. When it triggers, clear the Phantom’s HP and immediately spotlight them."
      }
    ]
  },
  {
    "id": "adversary:phoenix",
    "slug": "phoenix",
    "name": "Phoenix",
    "tier": 3,
    "type": "Ranged",
    "newInSrd20": true,
    "difficulty": 18,
    "thresholds": {
      "major": 19,
      "severe": 30
    },
    "hp": 6,
    "stress": 6,
    "attackModifier": "+4",
    "attack": {
      "name": "Fire Bolt",
      "range": "Very Far",
      "damage": "3d10+3 mag"
    },
    "intro": "A huge eagle that’s made of magical flame, impossible to kill, and hunted for its healing plumage.",
    "experiences": [
      "Bright +4",
      "Legendary +3"
    ],
    "motives": "Flee pursuers, live brilliantly, soar through the heavens, wield light and flame",
    "features": [
      {
        "kind": "Passive",
        "name": "Purifying Aura",
        "text": "Any PC who takes an action within the Phoenix’s Melee range can spend a Hope to purify themself in its healing warmth, clearing a HP or a Stress and all conditions."
      },
      {
        "kind": "Reaction",
        "name": "Fireseed",
        "text": "The Phoenix bleeds magic fire. When the Phoenix marks a HP, summon one Minor Fire Elemental within Very Close range."
      }
    ]
  },
  {
    "id": "adversary:pirate-captain",
    "slug": "pirate-captain",
    "name": "Pirate Captain",
    "tier": 1,
    "type": "Leader",
    "newInSrd20": false,
    "difficulty": 14,
    "thresholds": {
      "major": 7,
      "severe": 14
    },
    "hp": 7,
    "stress": 5,
    "attackModifier": "+4",
    "attack": {
      "name": "Cutlass",
      "range": "Melee",
      "damage": "1d12+2 phy"
    },
    "intro": "A charismatic sea dog with an impressive hat, eager to raid and plunder.",
    "experiences": [
      "Commander +2",
      "Sailor +3"
    ],
    "motives": "Command, make ’em walk the plank, plunder, raid",
    "features": [
      {
        "kind": "Passive",
        "name": "Swashbuckler",
        "text": "When the Captain marks 2 or fewer HP from an attack within Melee range, the attacker must mark a Stress."
      },
      {
        "kind": "Action",
        "name": "Reinforcements",
        "text": "Once per scene, mark a Stress to summon a Pirate Raiders Horde, which appears at Far range."
      },
      {
        "kind": "Action",
        "name": "No Quarter",
        "text": "Spend a Fear to choose a target who has three or more Pirates within Melee range of them. The Captain leads the Pirates in hurling threats and promises of a watery grave. The target must make a Presence Reaction Roll. On a failure, the target marks 1d4+1 Stress. On a success, they must mark a Stress."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Captain makes a successful attack against a PC, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:pirate-raiders",
    "slug": "pirate-raiders",
    "name": "Pirate Raiders",
    "tier": 1,
    "type": "Horde (3/HP)",
    "newInSrd20": false,
    "difficulty": 12,
    "thresholds": {
      "major": 5,
      "severe": 11
    },
    "hp": 4,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Cutlass",
      "range": "Melee",
      "damage": "1d8+2 phy"
    },
    "intro": "Seafaring scoundrels moving in a ravaging pack.",
    "experiences": [
      "Sailor +3"
    ],
    "motives": "Gang up, plunder, raid",
    "features": [
      {
        "kind": "Passive",
        "name": "Horde (1d4+1)",
        "text": "When the Raiders have marked half or more of their HP, their standard attack deals 1d4+1 physical damage instead."
      },
      {
        "kind": "Passive",
        "name": "Swashbuckler",
        "text": "When the Raiders mark 2 or fewer HP from an attack within Melee range, the attacker must mark a Stress."
      }
    ],
    "hpNote": "Horde: 3 per HP"
  },
  {
    "id": "adversary:pirate-tough",
    "slug": "pirate-tough",
    "name": "Pirate Tough",
    "tier": 1,
    "type": "Bruiser",
    "newInSrd20": false,
    "difficulty": 13,
    "thresholds": {
      "major": 8,
      "severe": 15
    },
    "hp": 5,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Massive Fists",
      "range": "Melee",
      "damage": "2d6 phy"
    },
    "intro": "A thickly muscled and tattooed pirate with melon-sized fists.",
    "experiences": [
      "Sailor +2"
    ],
    "motives": "Plunder, raid, smash, terrorize",
    "features": [
      {
        "kind": "Passive",
        "name": "Swashbuckler",
        "text": "When the Tough marks 2 or fewer HP from an attack within Melee range, the attacker must mark a Stress."
      },
      {
        "kind": "Action",
        "name": "Clear the Decks",
        "text": "Make an attack against a target within Very Close range. On a success, mark a Stress to move into Melee range of the target, dealing 3d4 physical damage and knocking the target back to Close range."
      }
    ]
  },
  {
    "id": "adversary:plesiosaurus",
    "slug": "plesiosaurus",
    "name": "Plesiosaurus",
    "tier": 3,
    "type": "Standard",
    "newInSrd20": true,
    "difficulty": 16,
    "thresholds": {
      "major": 18,
      "severe": 35
    },
    "hp": 7,
    "stress": 5,
    "attackModifier": "+2",
    "attack": {
      "name": "Bite",
      "range": "Very Close",
      "damage": "3d8+5 phy"
    },
    "intro": "A canoe-length marine lizard that has a long neck and four flippers.",
    "experiences": [
      "Lochs +3"
    ],
    "motives": "Dive deeper, eat fish, swim peacefully",
    "features": [
      {
        "kind": "Passive",
        "name": "Only a Rumor",
        "text": "While deep underwater, the Plesiosaurus can’t be located or targeted."
      },
      {
        "kind": "Action",
        "name": "Wall of Water",
        "text": "Mark a Stress to have the Plesiosaurus breach and crash, sending a wall of water from one side of its body. Each PC within Far range on that side of the Plesiosaurus must succeed on an Agility Reaction Roll (18) or take 3d10 physical damage and be pushed back to Far range."
      }
    ]
  },
  {
    "id": "adversary:poltergeist",
    "slug": "poltergeist",
    "name": "Poltergeist",
    "tier": 1,
    "type": "Ranged",
    "newInSrd20": true,
    "difficulty": 9,
    "thresholds": null,
    "hp": 2,
    "stress": 2,
    "attackModifier": "-1",
    "attack": {
      "name": "Thrown Object",
      "range": "Far",
      "damage": "1d6+3 phy"
    },
    "intro": "A baleful, translucent spirit that possesses inanimate objects.",
    "experiences": [
      "Spooky +3"
    ],
    "motives": "Flicker candles, rattle chains, shake windows, throw people around the room",
    "features": [
      {
        "kind": "Passive",
        "name": "Specter",
        "text": "The Poltergeist has resistance to physical damage. Mark a Stress to move up to Close range through solid objects."
      },
      {
        "kind": "Action",
        "name": "Possessor",
        "text": "Mark a Stress to have the Poltergeist inhabit a nonmagical object that is entirely within Close range, infusing the object with a ghostly glow. The next time the Poltergeist would take damage, the object is destroyed instead, and the Poltergeist is expelled from it."
      },
      {
        "kind": "Action",
        "name": "Ghost Storm",
        "text": "Spend a Fear to have the Poltergeist pull all unequipped nonmagical objects within Very Close range into a violent vortex. Each target in that area must make an Agility Reaction Roll. Targets who fail take 1d12+2 physical damage. Targets who succeed take half damage."
      }
    ]
  },
  {
    "id": "adversary:rabble-mawb",
    "slug": "rabble-mawb",
    "name": "Rabble Mawb",
    "tier": 1,
    "type": "Horde (3/HP)",
    "newInSrd20": true,
    "difficulty": 8,
    "thresholds": {
      "major": 4,
      "severe": 8
    },
    "hp": 4,
    "stress": 2,
    "attackModifier": "-2",
    "attack": {
      "name": "Chomp",
      "range": "Melee",
      "damage": "1d6+3 phy"
    },
    "intro": "These cat-sized balls of hair, limbs, and teeth travel in a “mawb” of a dozen.",
    "experiences": [
      "Underground +2"
    ],
    "motives": "Chitter and chew, clump together, roll around",
    "features": [
      {
        "kind": "Passive",
        "name": "Horde (1d4+1)",
        "text": "When the Rabble Mawb has marked half or more of its HP, its standard attack deals 1d4+1 physical damage instead."
      },
      {
        "kind": "Reaction",
        "name": "Come Back Worse",
        "text": "When the Rabble Mawb is defeated, you can spend a Fear to bring it back to life, clearing all HP and Stress. The Rabble Mawb gains a bonus to all rolls equal to the number of times this feature has been used by this Rabble Mawb."
      }
    ],
    "hpNote": "Horde: 3 per HP"
  },
  {
    "id": "adversary:ravenous-mockery",
    "slug": "ravenous-mockery",
    "name": "Ravenous Mockery",
    "tier": 2,
    "type": "Standard",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": {
      "major": 8,
      "severe": 19
    },
    "hp": 4,
    "stress": 4,
    "attackModifier": "+1",
    "attack": {
      "name": "Gnashing Teeth",
      "range": "Melee",
      "damage": "2d6+4 phy"
    },
    "intro": "A shapeshifting predator that assumes the appearance of inanimate objects to lure unwary prey into its threat range.",
    "experiences": [
      "Mimicry +5",
      "Hungry +3"
    ],
    "motives": "Ambush, lie in wait, swallow without chewing, take on an unassuming shape",
    "features": [
      {
        "kind": "Action",
        "name": "Tongue Attack",
        "text": "Mark a Stress to attack a creature within Close range. On a success, the target is pulled into Melee range with the Mockery and Restrained until they escape with a successful Strength Roll, and you can spend a Fear to activate the Mockery’s Devour feature against the target."
      },
      {
        "kind": "Action",
        "name": "Devour",
        "text": "Attack a target within Melee range. On a success, the Mockery Swallows the target. While Swallowed, the target is Restrained and marks a HP when the Mockery is spotlighted. The Mockery disgorges all Swallowed creatures when it takes Major or Severe damage."
      },
      {
        "kind": "Action",
        "name": "Never Just One",
        "text": "Spend a Fear to reveal that another object on the battlefield has been a Ravenous Mockery the whole time, then immediately spotlight it."
      }
    ]
  },
  {
    "id": "adversary:red-ooze",
    "slug": "red-ooze",
    "name": "Red Ooze",
    "tier": 1,
    "type": "Skulk",
    "newInSrd20": false,
    "difficulty": 10,
    "thresholds": {
      "major": 6,
      "severe": 11
    },
    "hp": 5,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Ooze Appendage",
      "range": "Melee",
      "damage": "1d8+3 mag"
    },
    "intro": "A moving mound of translucent flaming red slime.",
    "experiences": [
      "Camouflage +3"
    ],
    "motives": "Camouflage, consume and multiply, ignite, start fires",
    "features": [
      {
        "kind": "Passive",
        "name": "Creeping Fire",
        "text": "The Ooze can only move within Very Close range as their normal movement. They light any flammable object they touch on fire."
      },
      {
        "kind": "Action",
        "name": "Ignite",
        "text": "Make an attack against a target within Very Close range. On a success, the target takes 1d8 magic damage and is Ignited until they’re extinguished with a successful Finesse Roll (14). While Ignited, the target takes 1d4 magic damage when they make an action roll."
      },
      {
        "kind": "Reaction",
        "name": "Split",
        "text": "When the Ooze has 3 or more HP marked, you can spend a Fear to split them into two Tiny Red Oozes (with no marked HP or Stress). Immediately spotlight both of them."
      }
    ]
  },
  {
    "id": "adversary:redcap-biters",
    "slug": "redcap-biters",
    "name": "Redcap Biters",
    "tier": 1,
    "type": "Horde (3/HP)",
    "newInSrd20": true,
    "difficulty": 10,
    "thresholds": {
      "major": 6,
      "severe": 11
    },
    "hp": 5,
    "stress": 3,
    "attackModifier": "-1",
    "attack": {
      "name": "Gnash",
      "range": "Melee",
      "damage": "1d8+4 phy"
    },
    "intro": "A troop of fist-sized fey creatures who have needle-sharp teeth and conical red caps sealed on their heads with candle wax.",
    "experiences": [
      "Nooks and Crannies +3"
    ],
    "motives": "Bring ’em down, celebrate tiny victories, giggle and chitter, scamper between the walls",
    "features": [
      {
        "kind": "Passive",
        "name": "Horde (1d4+2)",
        "text": "When the Biters have marked half or more of their HP, their standard attack deals 1d4+2 physical damage instead."
      },
      {
        "kind": "Passive",
        "name": "Ankle Weights",
        "text": "A PC must mark a Stress to move out of the Biters’ Melee range."
      }
    ],
    "hpNote": "Horde: 3 per HP"
  },
  {
    "id": "adversary:redcap-breaker",
    "slug": "redcap-breaker",
    "name": "Redcap Breaker",
    "tier": 1,
    "type": "Bruiser",
    "newInSrd20": true,
    "difficulty": 13,
    "thresholds": {
      "major": 8,
      "severe": 15
    },
    "hp": 6,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Wooden Mallet",
      "range": "Melee",
      "damage": "1d12+2 phy"
    },
    "intro": "A large, brutish fey creature who has a conical red cap sealed on their head with candle wax.",
    "experiences": [
      "Bones +2"
    ],
    "motives": "Beat chest and bellow, ragdoll puny enemies, rush forward recklessly",
    "features": [
      {
        "kind": "Action",
        "name": "Backbreaker",
        "text": "Mark a Stress to make an attack against a target within Melee range. On a success, deal 3d4+10 physical damage. A target who marks HP from this attack is Restrained until they clear a HP."
      },
      {
        "kind": "Reaction",
        "name": "Kneecapper",
        "text": "When the Breaker makes a successful standard attack, you can spend a Fear to make the target temporarily Vulnerable."
      }
    ]
  },
  {
    "id": "adversary:redcap-butcher",
    "slug": "redcap-butcher",
    "name": "Redcap Butcher",
    "tier": 1,
    "type": "Standard",
    "newInSrd20": true,
    "difficulty": 12,
    "thresholds": {
      "major": 5,
      "severe": 10
    },
    "hp": 4,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Meat Cleaver",
      "range": "Melee",
      "damage": "1d8+1 phy"
    },
    "intro": "A halfling-sized fey creature who hacks their victims apart with a variety of cutting implements. They wear a conical red hat sealed on their head with candle wax.",
    "experiences": [
      "Scurry +2"
    ],
    "motives": "Grin disconcertingly, hack and slash, scramble",
    "features": [
      {
        "kind": "Action",
        "name": "Chop Happy",
        "text": "Mark a Stress to make a standard attack against up to three targets. For each target who marks HP, you gain a Fear."
      },
      {
        "kind": "Action",
        "name": "Knife Thrower",
        "text": "Mark a Stress to make a standard attack against a target within Far range. If the Butcher is Hidden, they make the attack with advantage."
      }
    ]
  },
  {
    "id": "adversary:redcap-candlemaker",
    "slug": "redcap-candlemaker",
    "name": "Redcap Candlemaker",
    "tier": 1,
    "type": "Leader",
    "newInSrd20": true,
    "difficulty": 13,
    "thresholds": {
      "major": 7,
      "severe": 13
    },
    "hp": 6,
    "stress": 3,
    "attackModifier": "+3",
    "attack": {
      "name": "Burning Candlestick",
      "range": "Very Close",
      "damage": "1d10+2 mag"
    },
    "intro": "A pale, gaunt cult leader wearing a conical red cap sealed on their head with candle wax. They wield a long rod with a candle atop it made from a hanged criminal’s hand.",
    "experiences": [
      "Vigilance +3"
    ],
    "motives": "Cast long shadows, keep out of the fray, show them the light",
    "features": [
      {
        "kind": "Passive",
        "name": "Hand of Glory",
        "text": "When the Candlemaker appears, place 5 tokens on this stat block. Remove a token whenever the Candlemaker marks a HP. While this stat block has 1 or more tokens on it, the Candlemaker is Hidden."
      },
      {
        "kind": "Passive",
        "name": "Torchbearer",
        "text": "The light of the Candlemaker’s Hand of Glory inspires bloodlust in their allies. While this stat block has 1 or more tokens on it, each Redcap adversary within Close range gains a +1 bonus to their damage rolls."
      },
      {
        "kind": "Action",
        "name": "Dance in the Flames",
        "text": "Spend a token from this stat block. The Candlemaker conjures a ball of fire on a group of PCs within Far range. Each target must make an Agility Reaction Roll. Targets who fail take 2d10 magic damage. Targets who succeed take half damage."
      }
    ]
  },
  {
    "id": "adversary:redcap-skinner",
    "slug": "redcap-skinner",
    "name": "Redcap Skinner",
    "tier": 1,
    "type": "Minion",
    "newInSrd20": true,
    "difficulty": 9,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "-1",
    "attack": {
      "name": "Razor",
      "range": "Melee",
      "damage": "2 phy"
    },
    "intro": "A cat-sized fey creature wielding a straight razor and wearing a conical red cap sealed on their head with candle wax.",
    "experiences": [
      "Leatherwork +3"
    ],
    "motives": "Flense, giggle, scrape, slice",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (4)",
        "text": "The Skinner is defeated when they take any damage. For every 4 damage a PC deals to the Skinner, the PC defeats an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Passive",
        "name": "Shallow Cuts",
        "text": "When a PC fails a roll, they take 1 physical damage for each Skinner within Melee range of them. Combine this damage."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Redcap Skinners within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 2 physical damage each. Combine this damage."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:roc",
    "slug": "roc",
    "name": "Roc",
    "tier": 3,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 18,
    "thresholds": {
      "major": 20,
      "severe": 35
    },
    "hp": 12,
    "stress": 6,
    "attackModifier": "+3",
    "attack": {
      "name": "Beak & Talons",
      "range": "Very Close",
      "damage": "3d12+8 phy"
    },
    "intro": "A giant falcon that nests in the mountains and unleashes storms.",
    "experiences": [
      "Craggy Peaks +3"
    ],
    "motives": "Breathe lightning and speak thunder, protect eggs, rake with talons, spy from afar",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Roc can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight it."
      },
      {
        "kind": "Passive",
        "name": "Bird of Prey",
        "text": "Once per GM turn, the Roc can move up to Very Far range before or after it takes an action."
      },
      {
        "kind": "Action",
        "name": "Here Comes the Boom",
        "text": "Spend a Fear to have the Roc unleash a storm of lightning and thunder. Make an attack roll against 1d4+1 targets within Far range. Targets the Roc succeeds against take 3d12 magic damage. Then each target within Far range of the Roc must make an Agility Reaction Roll (20). Targets who fail take 3d8 physical damage and are pushed back to Close range. Targets who succeed must mark a Stress."
      },
      {
        "kind": "Reaction",
        "name": "Crushing Grasp",
        "text": "When the Roc makes a successful standard attack, you can mark a Stress to have the Roc crush the target with its talons, forcing them to mark 1d4 Stress and Restraining them until they succeed on a Strength Roll (20)."
      },
      {
        "kind": "Passive",
        "name": "Nest Warden - Evolution",
        "text": "When the Roc’s eggs are threatened, it gains the following features:"
      },
      {
        "kind": "Passive",
        "name": "Electrifying Aura",
        "text": "The Roc has resistance to magic damage. PCs who fail a roll within Very Close range must spend a Hope or mark 1d4 Stress."
      }
    ]
  },
  {
    "id": "adversary:rotted-zombie",
    "slug": "rotted-zombie",
    "name": "Rotted Zombie",
    "tier": 1,
    "type": "Minion",
    "newInSrd20": false,
    "difficulty": 8,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "-3",
    "attack": {
      "name": "Bite",
      "range": "Melee",
      "damage": "2 phy"
    },
    "intro": "A decaying corpse ambling toward their prey.",
    "experiences": [],
    "motives": "Eat flesh, hunger, maul, surround",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (3)",
        "text": "The Zombie is defeated when they take any damage. For every 3 damage a PC deals to the Zombie, defeat an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Rotted Zombies within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 2 physical damage each. Combine this damage."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:royal-advisor",
    "slug": "royal-advisor",
    "name": "Royal Advisor",
    "tier": 2,
    "type": "Social",
    "newInSrd20": false,
    "difficulty": 14,
    "thresholds": {
      "major": 8,
      "severe": 15
    },
    "hp": 3,
    "stress": 3,
    "attackModifier": "-3",
    "attack": {
      "name": "Wand",
      "range": "Far",
      "damage": "1d4+3 phy"
    },
    "intro": "A high-ranking courtier with the ear of the local nobility.",
    "experiences": [
      "Administration +3",
      "Courtier +3"
    ],
    "motives": "Curry favor, manufacture evidence, scheme",
    "features": [
      {
        "kind": "Passive",
        "name": "Devastating Retort",
        "text": "A PC who rolls less than 17 on an action roll targeting the Advisor must mark a Stress."
      },
      {
        "kind": "Action",
        "name": "Bend Ears",
        "text": "Mark a Stress to influence an NPC within Melee range with whispered words. That target’s opinion on one matter shifts toward the Advisor’s preference unless it is in direct opposition to the target’s motives."
      },
      {
        "kind": "Action",
        "name": "Scapegoat",
        "text": "Spend a Fear to convince a crowd or notable individual that one person or group is responsible for some problem facing the target. The target becomes hostile to the scapegoat until convinced of their innocence with a successful Presence Roll (17)."
      }
    ]
  },
  {
    "id": "adversary:ruby-dragon",
    "slug": "ruby-dragon",
    "name": "Ruby Dragon",
    "tier": 4,
    "type": "Standard",
    "newInSrd20": true,
    "difficulty": 19,
    "thresholds": {
      "major": 30,
      "severe": 50
    },
    "hp": 6,
    "stress": 4,
    "attackModifier": "+6",
    "attack": {
      "name": "Tooth & Claw",
      "range": "Close",
      "damage": "4d10+8 phy"
    },
    "intro": "A huge winged dragon that has visible flames beneath its glittering, gem-encrusted scales. Its body heat melts stone.",
    "experiences": [
      "Mountains +4"
    ],
    "motives": "Crack the earth, melt, protect treasure",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Dragon can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight it."
      },
      {
        "kind": "Passive",
        "name": "Fearsome",
        "text": "When the Dragon succeeds on an attack against a PC or a PC within Far range fails an action roll, you gain a Fear."
      },
      {
        "kind": "Action",
        "name": "Melting Breath",
        "text": "Mark a Stress to have the Dragon unleash a blast of fire on all PCs in front of it within Close range. Each target must succeed on an Agility Reaction Roll or take 4d12+10 magic damage and mark an Armor Slot without gaining its benefits (they can still use armor to reduce the damage)."
      },
      {
        "kind": "Action",
        "name": "Volcanic Fissure",
        "text": "Spend a Fear to have the Dragon snap its tail against the ground, opening a lava rift that flows over the area within Close range. Each PC within that area must make an Agility Reaction Roll. Targets who succeed immediately move out of the area. Targets who fail take 4d8+5 magic damage. Until the Dragon is defeated, a creature who enters the area takes 4d8+5 magic damage."
      },
      {
        "kind": "Reaction",
        "name": "Hot-Blooded",
        "text": "When a creature makes a successful attack against the Dragon within Very Close range, the Dragon’s blood erupts from the wound and burns the attacker, forcing them to mark an Armor Slot. If they can’t mark an Armor Slot, they mark 1d4 HP."
      }
    ]
  },
  {
    "id": "adversary:rugaru",
    "slug": "rugaru",
    "name": "Rugaru",
    "tier": 1,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": {
      "major": 7,
      "severe": 14
    },
    "hp": 8,
    "stress": 4,
    "attackModifier": "+4",
    "attack": {
      "name": "Snapping Jaws",
      "range": "Melee",
      "damage": "2d8+4 phy"
    },
    "intro": "A wolf-headed humanoid cursed by the gods to prowl the swamps in search of blood.",
    "experiences": [
      "Swamps +3"
    ],
    "motives": "Blaspheme, go for the throat, stalk, terrorize",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Rugaru can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Child of Night",
        "text": "While in moonlight, the Rugaru gains a +2 bonus to their Difficulty."
      },
      {
        "kind": "Passive",
        "name": "Bloodthirsty",
        "text": "When a PC marks HP from the Rugaru’s standard attack, add a token to this stat block. The Rugaru gains a bonus to attack rolls equal to the number of tokens on this stat block. Clear all tokens when the Rugaru takes Severe damage."
      },
      {
        "kind": "Action",
        "name": "Howl at the Moon",
        "text": "Mark a Stress to force each PC within Far range to make a Presence Reaction Roll (15). Targets who fail lose a Hope. Gain a Fear for each Hope lost. If a PC has no Hope, they must mark a Stress and become Vulnerable until they roll with Hope."
      },
      {
        "kind": "Action",
        "name": "Flesh Ripper",
        "text": "Mark a Stress to make an attack against a target within Melee range. On a success, deal 1d12+2 direct physical damage."
      }
    ]
  },
  {
    "id": "adversary:rust-eater",
    "slug": "rust-eater",
    "name": "Rust Eater",
    "tier": 2,
    "type": "Standard",
    "newInSrd20": true,
    "difficulty": 12,
    "thresholds": {
      "major": 10,
      "severe": 18
    },
    "hp": 5,
    "stress": 2,
    "attackModifier": "+1",
    "attack": {
      "name": "Bite",
      "range": "Melee",
      "damage": "2d6+4 phy"
    },
    "intro": "A pony-sized cockroach coated in a corrosive chitin that turns metal into rust.",
    "experiences": [
      "Snuffle +3"
    ],
    "motives": "Avoid detection, eat rust, sniffout metal",
    "features": [
      {
        "kind": "Passive",
        "name": "Stifling Pheromones",
        "text": "A PC who makes an action roll within Very Close range of the Rust Eater must succeed on an Instinct Reaction Roll or mark a Stress."
      },
      {
        "kind": "Passive",
        "name": "Rust Touch",
        "text": "The Rust Eater’s carapace is coated in a corrosive acid that pits and rusts metal. When a PC within Melee range of the Rust Easter succeeds on an attack against it with a metal weapon, reduce the weapon’s damage die by one step (for example, d8 to d6 or d6 to d4). If a weapon’s damage die is reduced below a d4, the weapon crumbles into rust. The Rust Eater then devours the rust pile and clears a HP."
      }
    ]
  },
  {
    "id": "adversary:sandwyrm",
    "slug": "sandwyrm",
    "name": "Sandwyrm",
    "tier": 3,
    "type": "Bruiser",
    "newInSrd20": true,
    "difficulty": 17,
    "thresholds": {
      "major": 21,
      "severe": 40
    },
    "hp": 6,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Bite",
      "range": "Very Close",
      "damage": "3d8+4 phy"
    },
    "intro": "A gargantuan burrowing worm that has armor plating and gnashing jaws. This intelligent and opportunistic hunter can swim through sand as quickly as a cheetah runs on land.",
    "experiences": [
      "Tremor Sense +4"
    ],
    "motives": "Ambush from below, eat and leave, tunnel and erupt, use both ends",
    "features": [
      {
        "kind": "Action",
        "name": "Venomous Tail Stinger",
        "text": "Mark a Stress to attack a target within Close range. On a success, the target takes 3d10+2 physical damage and must succeed on a Strength Reaction Roll or become Restrained and Vulnerable until they roll with Hope."
      },
      {
        "kind": "Action",
        "name": "Devour",
        "text": "Make an attack against a target within Melee range. On a success, the Sandwyrm Swallows the target. While Swallowed, the target is Restrained and marks a HP when the Sandwyrm is spotlighted. The Sandwyrm disgorges all Swallowed creatures when it takes Major or greater damage."
      },
      {
        "kind": "Reaction",
        "name": "Hungry, Not Stupid",
        "text": "When the Sandwyrm marks half its HP or Swallows a creature, roll a d6. On a result of 3 or lower, the Sandwyrm retreats to safety."
      }
    ]
  },
  {
    "id": "adversary:sawtoothed-gillbeast",
    "slug": "sawtoothed-gillbeast",
    "name": "Sawtoothed Gillbeast",
    "tier": 1,
    "type": "Standard",
    "newInSrd20": true,
    "difficulty": 12,
    "thresholds": {
      "major": 5,
      "severe": 10
    },
    "hp": 4,
    "stress": 2,
    "attackModifier": "+1",
    "attack": {
      "name": "Waterlogged Weaponry",
      "range": "Close",
      "damage": "1d8+1 phy"
    },
    "intro": "A stocky fish creature that has rows of razor-sharp teeth.",
    "experiences": [
      "Aquatic +2"
    ],
    "motives": "Clamber ashore, hit and run, peek above the waterline",
    "features": [
      {
        "kind": "Action",
        "name": "Ka-Chomp",
        "text": "Mark a Stress to attack a target within Melee range. On a success, the target takes 1d12 physical damage and must mark an Armor Slot without gaining its benefit (they can still use armor to reduce the damage)."
      },
      {
        "kind": "Reaction",
        "name": "Feeding Frenzy",
        "text": "When a creature marks HP, you can spend a Fear to spotlight all Sawtoothed Gillbeasts within Very Close range of them. Those Gillbeasts move into Melee range of the creature and each make a standard attack against them. If any attacks succeed, combine their damage."
      },
      {
        "kind": "Reaction",
        "name": "Scaly",
        "text": "When the Gillbeast would mark any number of HP, roll a d6. On a result of 6, you can mark a Stress instead."
      }
    ]
  },
  {
    "id": "adversary:scarecrow",
    "slug": "scarecrow",
    "name": "Scarecrow",
    "tier": 2,
    "type": "Standard",
    "newInSrd20": true,
    "difficulty": 15,
    "thresholds": {
      "major": 7,
      "severe": 15
    },
    "hp": 4,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Sickle",
      "range": "Melee",
      "damage": "2d6+1 phy"
    },
    "intro": "A bundle of straw bound into a humanoid shape, clothed in rags, and animated by a trapped soul.",
    "experiences": [
      "Birds +2",
      "Fields +2"
    ],
    "motives": "Pull yourself together, scratch and claw",
    "features": [
      {
        "kind": "Passive",
        "name": "Made of Straw",
        "text": "The Scarecrow has resistance to physical damage but takes double damage from fire."
      },
      {
        "kind": "Action",
        "name": "Terror Vision",
        "text": "Spend a Fear to have the Scarecrow lock eyes with a PC within Very Close range, dealing 2d8 magic damage and making them Vulnerable until they roll with Hope."
      }
    ]
  },
  {
    "id": "adversary:secret-keeper",
    "slug": "secret-keeper",
    "name": "Secret-Keeper",
    "tier": 2,
    "type": "Leader",
    "newInSrd20": false,
    "difficulty": 16,
    "thresholds": {
      "major": 13,
      "severe": 26
    },
    "hp": 7,
    "stress": 4,
    "attackModifier": "+3",
    "attack": {
      "name": "Sigil-laden Staff",
      "range": "Far",
      "damage": "2d12 mag"
    },
    "intro": "A clandestine leader with a direct channel to the Fallen Gods.",
    "experiences": [
      "Coercion +2",
      "Fallen Lore +2"
    ],
    "motives": "Amass great power, plot, take command",
    "features": [
      {
        "kind": "Action",
        "name": "Seize Your Moment",
        "text": "Spend 2 Fear to spotlight 1d4 allies. Attacks they make while spotlighted in this way deal half damage."
      },
      {
        "kind": "Reaction",
        "name": "Our Master’s Will",
        "text": "When you spotlight an ally within Far range, mark a Stress to gain a Fear."
      },
      {
        "kind": "Reaction",
        "name": "Summoning Ritual",
        "text": "Countdown (6). When the Secret-Keeper is in the spotlight for the first time, activate the countdown. When they mark HP, tick down this countdown by the number of HP marked. When it triggers, summon a Minor Demon who appears at Close range."
      },
      {
        "kind": "Reaction",
        "name": "Fallen Hounds",
        "text": "Once per scene, when the Secret-Keeper marks 2 or more HP, you can mark a Stress to summon a Demonic Hound Pack, which appears at Close range and is immediately spotlighted."
      }
    ]
  },
  {
    "id": "adversary:sellsword",
    "slug": "sellsword",
    "name": "Sellsword",
    "tier": 1,
    "type": "Minion",
    "newInSrd20": false,
    "difficulty": 10,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "+3",
    "attack": {
      "name": "Longsword",
      "range": "Melee",
      "damage": "3 phy"
    },
    "intro": "An armed mercenary testing their luck.",
    "experiences": [],
    "motives": "Charge, lacerate, overwhelm, profit",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (4)",
        "text": "The Sellsword is defeated when they take any damage. For every 4 damage a PC deals to the Sellsword, defeat an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Sellswords within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 3 physical damage each. Combine this damage."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:severed-shadow",
    "slug": "severed-shadow",
    "name": "Severed Shadow",
    "tier": 4,
    "type": "Minion",
    "newInSrd20": true,
    "difficulty": 19,
    "thresholds": null,
    "hp": 1,
    "stress": 2,
    "attackModifier": "+3",
    "attack": {
      "name": "Strangle",
      "range": "Close",
      "damage": "10 mag"
    },
    "intro": "A two-dimensional living shadow bound to flat planes and surfaces.",
    "experiences": [],
    "motives": "Curse the light, slip between the cracks, split and reform",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (12)",
        "text": "The Shadow is defeated when it takes any damage. For every 12 damage a PC deals to the Shadow, the PC defeats an additional Minion within range that the attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Shadow Grapple",
        "text": "Mark a Stress to make an attack against a target within Close range. On a success, the target becomes Vulnerable and must mark a Stress when they take an action until the Shadow is defeated."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Severed Shadows within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 10 magic damage each. Combine this damage."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:shambling-zombie",
    "slug": "shambling-zombie",
    "name": "Shambling Zombie",
    "tier": 1,
    "type": "Standard",
    "newInSrd20": false,
    "difficulty": 10,
    "thresholds": {
      "major": 4,
      "severe": 6
    },
    "hp": 4,
    "stress": 1,
    "attackModifier": "+0",
    "attack": {
      "name": "Bite",
      "range": "Melee",
      "damage": "1d6+1 phy"
    },
    "intro": "An animated corpse that moves shakily, driven only by hunger.",
    "experiences": [],
    "motives": "Devour, hungry, mob enemy, shred flesh",
    "features": [
      {
        "kind": "Passive",
        "name": "Too Many to Handle",
        "text": "When the Zombie is within Melee range of a creature and at least one other Zombie is within Close range, all attacks against that creature have advantage."
      },
      {
        "kind": "Passive",
        "name": "Horrifying",
        "text": "Targets who mark HP from the Zombie’s attacks must also mark a Stress."
      }
    ]
  },
  {
    "id": "adversary:shapeshifting-fiend",
    "slug": "shapeshifting-fiend",
    "name": "Shapeshifting Fiend",
    "tier": 3,
    "type": "Social",
    "newInSrd20": true,
    "difficulty": 17,
    "thresholds": {
      "major": 20,
      "severe": 32
    },
    "hp": 4,
    "stress": 8,
    "attackModifier": "+3",
    "attack": {
      "name": "Hidden Blade",
      "range": "Melee",
      "damage": "3d8+3 phy"
    },
    "intro": "An evil entity who impersonates a trusted figure.",
    "experiences": [
      "Manipulate +3",
      "Mimic +2"
    ],
    "motives": "Impersonate, sow discord, tempt betrayal",
    "features": [
      {
        "kind": "Passive",
        "name": "Fiendish Nature",
        "text": "The Fiend has resistance to magic damage and can’t be fooled by magic illusions."
      },
      {
        "kind": "Action",
        "name": "Impersonate",
        "text": "Spend a Fear to have the Fiend magically transform into a humanoid they have previously interacted with. A PC who targets the Fiend while they’re in the form of a person the PC cares for must succeed on an Instinct Reaction Roll or the attack fails and the PC must mark a Stress."
      },
      {
        "kind": "Action",
        "name": "Turn Invisible",
        "text": "Mark a Stress to make the Fiend Hidden until they make an action roll or take damage."
      },
      {
        "kind": "Reaction",
        "name": "Backhanded Guidance",
        "text": "When a PC makes an action roll while the Fiend is in the scene, you can mark a Stress to add 1d6 to the result of their Fear Die."
      },
      {
        "kind": "Reaction",
        "name": "Exposed! (Phase Change)",
        "text": "When the Fiend is defeated or the PCs discover its true identity, replace the Fiend with Shapeshifting Fiend Revealed and immediately spotlight them."
      }
    ]
  },
  {
    "id": "adversary:shapeshifting-fiend-revealed",
    "slug": "shapeshifting-fiend-revealed",
    "name": "Shapeshifting Fiend Revealed",
    "tier": 3,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 17,
    "thresholds": {
      "major": 20,
      "severe": 32
    },
    "hp": 10,
    "stress": 8,
    "attackModifier": "+3",
    "attack": {
      "name": "Mantis Claws",
      "range": "Very Close",
      "damage": "3d12+5 phy"
    },
    "intro": "A towering humanoid who has an insectile head and multiple sets of glowing red eyes.",
    "experiences": [
      "Hellbound +3",
      "Immortal +2"
    ],
    "motives": "Claim souls, confuse and misdirect, escape to the Circles Below, teleport",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Fiend can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Fiendish Resistance",
        "text": "The Fiend has resistance to magic damage and can’t be fooled by magic illusions."
      },
      {
        "kind": "Action",
        "name": "Demonic Rage",
        "text": "Spend a Fear to make a standard attack with a bonus to the attack roll equal the amount of Stress the Fiend has marked. On a success, the attack deals direct damage."
      },
      {
        "kind": "Action",
        "name": "Hall of Mirrors",
        "text": "Mark 2 Stress to have the Fiend summon four illusory duplicates and activate a Duplicate Countdown (4). When the Fiend is targeted by an attack, they gain a bonus to their Difficulty equal to the countdown die’s current value. The countdown ticks down when a PC fails an attack against the Fiend. When it triggers, the duplicates vanish."
      },
      {
        "kind": "Action",
        "name": "Flash Claw",
        "text": "Spend a Fear to have the Fiend unleash an arc of magical energy. Make an attack roll against all targets within Close range. Targets the attack succeeds against take 3d20 magic damage."
      },
      {
        "kind": "Reaction",
        "name": "Mind Games",
        "text": "When an attack targeting the Fiend from beyond Very Close range succeeds with Fear, you can mark a Stress to have the Fiend instantly switch places with a PC within Very Close range. The PC takes the damage instead."
      }
    ]
  },
  {
    "id": "adversary:shark",
    "slug": "shark",
    "name": "Shark",
    "tier": 2,
    "type": "Bruiser",
    "newInSrd20": false,
    "difficulty": 14,
    "thresholds": {
      "major": 14,
      "severe": 28
    },
    "hp": 7,
    "stress": 3,
    "attackModifier": "+2",
    "attack": {
      "name": "Toothy Maw",
      "range": "Very Close",
      "damage": "2d12+1 phy"
    },
    "intro": "A large aquatic predator, always on the move.",
    "experiences": [
      "Sense of Smell +3"
    ],
    "motives": "Find the blood, isolate prey, target the weak",
    "features": [
      {
        "kind": "Passive",
        "name": "Terrifying",
        "text": "When the Shark makes a successful attack, all PCs within Far range lose a Hope and you gain a Fear."
      },
      {
        "kind": "Passive",
        "name": "Rending Bite",
        "text": "When the Shark makes a successful attack, the target must mark an Armor Slot without receiving its benefits (they can still use armor to reduce the damage). If they can’t mark an Armor Slot, they must mark an additional HP."
      },
      {
        "kind": "Reaction",
        "name": "Blood in the Water",
        "text": "When a creature within Close range of the Shark marks HP from another creature’s attack, you can mark a Stress to immediately spotlight the Shark, moving them into Melee range of the target and making a standard attack."
      }
    ]
  },
  {
    "id": "adversary:siren",
    "slug": "siren",
    "name": "Siren",
    "tier": 2,
    "type": "Skulk",
    "newInSrd20": false,
    "difficulty": 14,
    "thresholds": {
      "major": 9,
      "severe": 18
    },
    "hp": 5,
    "stress": 3,
    "attackModifier": "+2",
    "attack": {
      "name": "Distended Jaw Bite",
      "range": "Melee",
      "damage": "2d6+3 phy"
    },
    "intro": "A half-fish person with shimmering scales and an irresistible voice.",
    "experiences": [
      "Song Repertoire +3"
    ],
    "motives": "Consume, lure prey, subdue with song",
    "features": [
      {
        "kind": "Passive",
        "name": "Captive Audience",
        "text": "If the Siren makes a standard attack against a target Entranced by their song, the attack deals 2d10+1 damage instead of their standard damage."
      },
      {
        "kind": "Action",
        "name": "Enchanting Song",
        "text": "Spend a Fear to sing a song that affects all targets within Close range. Targets must succeed on an Instinct Reaction Roll or become Entranced until they mark 2 Stress. Other Sirens within Close range of the target can mark a Stress to each add a +1 bonus to the Difficulty of the reaction roll. While Entranced, a target can’t act and is Vulnerable."
      }
    ]
  },
  {
    "id": "adversary:skeleton-archer",
    "slug": "skeleton-archer",
    "name": "Skeleton Archer",
    "tier": 1,
    "type": "Ranged",
    "newInSrd20": false,
    "difficulty": 9,
    "thresholds": {
      "major": 4,
      "severe": 7
    },
    "hp": 3,
    "stress": 2,
    "attackModifier": "+2",
    "attack": {
      "name": "Shortbow",
      "range": "Far",
      "damage": "1d8+1 phy"
    },
    "intro": "A fragile skeleton with a shortbow and arrows.",
    "experiences": [],
    "motives": "Perforate distracted targets, play dead, steal skin",
    "features": [
      {
        "kind": "Passive",
        "name": "Opportunist",
        "text": "When two or more adversaries are within Very Close range of a creature, all damage the Archer deals to that creature is doubled."
      },
      {
        "kind": "Action",
        "name": "Deadly Shot",
        "text": "Make an attack against a Vulnerable target within Far range. On a success, mark a Stress to deal 3d4+8 physical damage."
      }
    ]
  },
  {
    "id": "adversary:skeleton-dredge",
    "slug": "skeleton-dredge",
    "name": "Skeleton Dredge",
    "tier": 1,
    "type": "Minion",
    "newInSrd20": false,
    "difficulty": 8,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "-1",
    "attack": {
      "name": "Bone Claws",
      "range": "Melee",
      "damage": "1 phy"
    },
    "intro": "A clattering pile of bones.",
    "experiences": [],
    "motives": "Fall apart, overwhelm, play dead, steal skin",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (4)",
        "text": "The Dredge is defeated when they take any damage. For every 4 damage a PC deals to the Dredge, defeat an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Dredges within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 1 physical damage each. Combine this damage."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:skeleton-knight",
    "slug": "skeleton-knight",
    "name": "Skeleton Knight",
    "tier": 1,
    "type": "Bruiser",
    "newInSrd20": false,
    "difficulty": 13,
    "thresholds": {
      "major": 7,
      "severe": 13
    },
    "hp": 5,
    "stress": 2,
    "attackModifier": "+2",
    "attack": {
      "name": "Rusty Greatsword",
      "range": "Melee",
      "damage": "1d10+2 phy"
    },
    "intro": "A large armored skeleton with a huge blade.",
    "experiences": [],
    "motives": "Cut down the living, steal skin, wreak havoc",
    "features": [
      {
        "kind": "Passive",
        "name": "Terrifying",
        "text": "When the Knight makes a successful attack, all PCs within Close range lose a Hope and you gain a Fear."
      },
      {
        "kind": "Action",
        "name": "Cut to the Bone",
        "text": "Mark a Stress to make an attack against all targets within Very Close range. Targets the Knight succeeds against take 1d8+2 physical damage and must mark a Stress."
      },
      {
        "kind": "Reaction",
        "name": "Dig Two Graves",
        "text": "When the Knight is defeated, they make an attack against a target within Very Close range (prioritizing the creature who killed them). On a success, the target takes 1d4+8 physical damage and loses 1d4 Hope."
      }
    ]
  },
  {
    "id": "adversary:skeleton-warrior",
    "slug": "skeleton-warrior",
    "name": "Skeleton Warrior",
    "tier": 1,
    "type": "Standard",
    "newInSrd20": false,
    "difficulty": 10,
    "thresholds": {
      "major": 4,
      "severe": 8
    },
    "hp": 3,
    "stress": 2,
    "attackModifier": "+0",
    "attack": {
      "name": "Sword",
      "range": "Melee",
      "damage": "1d6+2 phy"
    },
    "intro": "A dirt-covered skeleton armed with a rusted blade.",
    "experiences": [],
    "motives": "Feign death, gang up, steal skin",
    "features": [
      {
        "kind": "Passive",
        "name": "Only Bones",
        "text": "The Warrior is resistant to physical damage."
      },
      {
        "kind": "Reaction",
        "name": "Won’t Stay Dead",
        "text": "When the Warrior is defeated, you can spotlight them and roll a d6. On a result of 6, if there are other adversaries on the battlefield, the Warrior re-forms with no marked HP."
      }
    ]
  },
  {
    "id": "adversary:soul-shattered-mage",
    "slug": "soul-shattered-mage",
    "name": "Soul-Shattered Mage",
    "tier": 1,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 12,
    "thresholds": {
      "major": 8,
      "severe": 15
    },
    "hp": 6,
    "stress": 5,
    "attackModifier": "+2",
    "attack": {
      "name": "Wormwood Staff",
      "range": "Far",
      "damage": "1d12 mag"
    },
    "intro": "A spellcaster with a psyche broken by knowledge best left hidden.",
    "experiences": [
      "Forbidden Knowledge +2"
    ],
    "motives": "Babble in an unknown language, laugh unsettlingly, wield power beyond control",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Mage can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Action",
        "name": "Broken Magic",
        "text": "Mark a Stress to roll a d6. The Mage uses the corresponding move: 1–2: Dimension Rift. Choose a target within Far range. The target teleports to a point you choose within Close range of their original position and takes 2d6 direct magic damage as their body and mind reassemble. 3–4: Time Dilation. Choose a group of PCs within Far range. Each target is Slowed until they roll with Hope. While Slowed, a target is Vulnerable and must mark a Stress when they move. 5–6: Discordant Visions. Make an attack against up to three targets within Close range. Targets the Mage succeeds against take 2d8 direct magic damage."
      },
      {
        "kind": "Reaction",
        "name": "Feel My Pain",
        "text": "When the Mage marks HP, roll a number of d6s equal to the number of Stress the Mage has marked. The Mage deals direct magic damage equal to the total result to all PCs within Very Close range."
      }
    ]
  },
  {
    "id": "adversary:spectral-archer",
    "slug": "spectral-archer",
    "name": "Spectral Archer",
    "tier": 2,
    "type": "Ranged",
    "newInSrd20": false,
    "difficulty": 13,
    "thresholds": {
      "major": 6,
      "severe": 14
    },
    "hp": 3,
    "stress": 3,
    "attackModifier": "+3",
    "attack": {
      "name": "Longbow",
      "range": "Far",
      "damage": "2d10+2 phy"
    },
    "intro": "A ghostly fighter with an ethereal bow, unable to move on while their charge is vulnerable.",
    "experiences": [
      "Ancient Knowledge +2"
    ],
    "motives": "Move through solid objects, stay out of the fray, rehash old battles",
    "features": [
      {
        "kind": "Passive",
        "name": "Ghost",
        "text": "The Archer has resistance to physical damage. Mark a Stress to move up to Close range through solid objects."
      },
      {
        "kind": "Action",
        "name": "Pick Your Target",
        "text": "Spend a Fear to make an attack within Far range against a PC who is within Very Close range of at least two other PCs. On a success, the target takes 2d8+12 physical damage."
      }
    ]
  },
  {
    "id": "adversary:spectral-captain",
    "slug": "spectral-captain",
    "name": "Spectral Captain",
    "tier": 2,
    "type": "Leader",
    "newInSrd20": false,
    "difficulty": 16,
    "thresholds": {
      "major": 13,
      "severe": 26
    },
    "hp": 6,
    "stress": 4,
    "attackModifier": "+3",
    "attack": {
      "name": "Longbow",
      "range": "Far",
      "damage": "2d10+3 phy"
    },
    "intro": "A ghostly commander leading their troops beyond death.",
    "experiences": [
      "Ancient Knowledge +3"
    ],
    "motives": "Move through solid objects, rally troops, rehash old battles",
    "features": [
      {
        "kind": "Passive",
        "name": "Ghost",
        "text": "The Captain has resistance to physical damage. Mark a Stress to move up to Close range through solid objects."
      },
      {
        "kind": "Action",
        "name": "Unending Battle",
        "text": "Spend 2 Fear to return up to 1d4+1 defeated Spectral allies to the battle at the points where they first appeared (with no marked HP or Stress)."
      },
      {
        "kind": "Reaction",
        "name": "Hold Fast",
        "text": "When the Captain’s Spectral allies are forced to make a reaction roll, you can mark a Stress to give those allies a +2 bonus to the roll."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Captain makes a successful attack against a PC, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:spectral-guardian",
    "slug": "spectral-guardian",
    "name": "Spectral Guardian",
    "tier": 2,
    "type": "Standard",
    "newInSrd20": false,
    "difficulty": 15,
    "thresholds": {
      "major": 7,
      "severe": 15
    },
    "hp": 4,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Spear",
      "range": "Very Close",
      "damage": "2d8+1 phy"
    },
    "intro": "A ghostly fighter with spears and swords, anchored by duty.",
    "experiences": [
      "Ancient Knowledge +2"
    ],
    "motives": "Move through solid objects, protect treasure, rehash old battles",
    "features": [
      {
        "kind": "Passive",
        "name": "Ghost",
        "text": "The Guardian has resistance to physical damage. Mark a Stress to move up to Close range through solid objects."
      },
      {
        "kind": "Action",
        "name": "Grave Blade",
        "text": "Spend a Fear to make an attack against a target within Very Close range. On a success, deal 2d10+6 physical damage and the target must mark a Stress."
      }
    ]
  },
  {
    "id": "adversary:spellblade",
    "slug": "spellblade",
    "name": "Spellblade",
    "tier": 1,
    "type": "Leader",
    "newInSrd20": false,
    "difficulty": 14,
    "thresholds": {
      "major": 8,
      "severe": 14
    },
    "hp": 6,
    "stress": 3,
    "attackModifier": "+3",
    "attack": {
      "name": "Empowered Longsword",
      "range": "Melee",
      "damage": "1d8+4 phy/mag"
    },
    "intro": "A mercenary combining swordplay and magic to deadly effect.",
    "experiences": [
      "Magical Knowledge +2"
    ],
    "motives": "Blast, command, endure",
    "features": [
      {
        "kind": "Passive",
        "name": "Arcane Steel",
        "text": "Damage dealt by the Spellblade’s standard attack is considered both physical and magic."
      },
      {
        "kind": "Action",
        "name": "Suppressing Blast",
        "text": "Mark a Stress and target a group within Far range. All targets must succeed on an Agility Reaction Roll or take 1d8+2 magic damage. You gain a Fear for each target who marked HP from this attack."
      },
      {
        "kind": "Action",
        "name": "Move as a Unit",
        "text": "Spend 2 Fear to spotlight up to five allies within Far range."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Spellblade makes a successful attack against a PC, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:spellbound-armor",
    "slug": "spellbound-armor",
    "name": "Spellbound Armor",
    "tier": 1,
    "type": "Bruiser",
    "newInSrd20": true,
    "difficulty": 10,
    "thresholds": {
      "major": 9,
      "severe": 17
    },
    "hp": 6,
    "stress": null,
    "attackModifier": "+0",
    "attack": {
      "name": "Zweihänder",
      "range": "Very Close",
      "damage": "1d10+1 phy"
    },
    "intro": "An empty suit of full plate armor that glows with a faint corona of ghostly light.",
    "experiences": [
      "Guardian +2"
    ],
    "motives": "Clank noisily, move like clockwork, watch silently",
    "features": [
      {
        "kind": "Passive",
        "name": "Tireless",
        "text": "The Armor can’t be forced to mark Stress. When an effect would cause it to mark Stress, the Armor ignores that part of the effect."
      },
      {
        "kind": "Reaction",
        "name": "Clatter & Recombobulate",
        "text": "Once per scene when the Armor is defeated, you can spend a Fear to reactivate it. Clear 2 HP and immediately spotlight it."
      }
    ]
  },
  {
    "id": "adversary:sprite",
    "slug": "sprite",
    "name": "Sprite",
    "tier": 2,
    "type": "Minion",
    "newInSrd20": true,
    "difficulty": 13,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "+0",
    "attack": {
      "name": "Needle-Sharp Arrows",
      "range": "Close",
      "damage": "5 phy"
    },
    "intro": "A tiny winged warrior that attacks trespassers with poison-tipped arrows.",
    "experiences": [
      "Stealth +2",
      "Vengeance +2"
    ],
    "motives": "Avoid detection, let the poison do its work, protect the wilderness",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (5)",
        "text": "The Sprite is defeated when they take any damage. For every 5 damage a PC deals to the Sprite, the PC defeats an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Art of Invisibility",
        "text": "Spend a Fear to make the Sprite Hidden until they attack."
      },
      {
        "kind": "Action",
        "name": "Dream Petal Poison",
        "text": "When the Sprite succeeds on a standard attack, you can spend a Fear to make the target Sleepy until the target takes damage. While Sleepy, the target must make a Presence Reaction Roll before they make an action roll. On a failure, they must mark 2 Stress or fall asleep until they take damage."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:spy",
    "slug": "spy",
    "name": "Spy",
    "tier": 2,
    "type": "Social",
    "newInSrd20": false,
    "difficulty": 15,
    "thresholds": {
      "major": 8,
      "severe": 17
    },
    "hp": 4,
    "stress": 3,
    "attackModifier": "-2",
    "attack": {
      "name": "Dagger",
      "range": "Melee",
      "damage": "2d6+3 phy"
    },
    "intro": "A skilled espionage agent with a knack for being in the right place to overhear secrets.",
    "experiences": [
      "Espionage +3"
    ],
    "motives": "Cut and run, disguise appearance, eavesdrop",
    "features": [
      {
        "kind": "Action",
        "name": "Gathering Secrets",
        "text": "Spend a Fear to describe how the Spy knows a secret about a PC in the scene."
      },
      {
        "kind": "Reaction",
        "name": "Fly on the Wall",
        "text": "When a PC or group is discussing something sensitive, you can mark a Stress to reveal that the Spy is present in the scene, observing them. If the Spy escapes the scene to report their findings, you gain 1d4 Fear."
      }
    ]
  },
  {
    "id": "adversary:stag-knight",
    "slug": "stag-knight",
    "name": "Stag Knight",
    "tier": 3,
    "type": "Standard",
    "newInSrd20": false,
    "difficulty": 17,
    "thresholds": {
      "major": 19,
      "severe": 36
    },
    "hp": 7,
    "stress": 5,
    "attackModifier": "+3",
    "attack": {
      "name": "Bramble Sword",
      "range": "Melee",
      "damage": "3d8+3 phy"
    },
    "intro": "A knight with huge, majestic antlers wearing armor made of dangerous thorns.",
    "experiences": [
      "Forest Knowledge +3"
    ],
    "motives": "Isolate, maneuver, protect the forest, weed the unwelcome",
    "features": [
      {
        "kind": "Passive",
        "name": "From Above",
        "text": "When the Knight succeeds on a standard attack from above a target, they deal 3d12+3 physical damage instead of their standard damage."
      },
      {
        "kind": "Action",
        "name": "Blade of the Forest",
        "text": "Spend a Fear to make an attack against all targets within Very Close range. Targets the Knight succeeds against take physical damage equal to 3d4 + the target’s Major threshold."
      },
      {
        "kind": "Reaction",
        "name": "Thorny Armor",
        "text": "When the Knight takes damage from an attack within Melee range, you can mark a Stress to deal 1d10+5 physical damage to the attacker."
      }
    ]
  },
  {
    "id": "adversary:stone-titan",
    "slug": "stone-titan",
    "name": "Stone Titan",
    "tier": 2,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 17,
    "thresholds": {
      "major": 17,
      "severe": 32
    },
    "hp": 5,
    "stress": 5,
    "attackModifier": "+3",
    "attack": {
      "name": "Stone Hammer",
      "range": "Very Close",
      "damage": "3d6+8 phy"
    },
    "intro": "A gray-skinned goliath who lives underground and specializes in crafting powerful items inlaid with magical runes.",
    "experiences": [
      "Crafting +3",
      "Runes +3"
    ],
    "motives": "Blend into the rocks, craft and contemplate, pursue prophecy and solitude",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Titan can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Skillful Strike",
        "text": "Before the Titan makes an attack, you can mark a Stress and roll a d6. On a result of 3 or higher, the target’s Evasion is halved against this attack."
      },
      {
        "kind": "Passive",
        "name": "Sunlight Sickness",
        "text": "When the Titan first appears above ground, roll a d4. Mark a number of Stress equal to the result. The Titan gains a bonus to their attack and damage rolls equal to the number of Stress marked."
      },
      {
        "kind": "Action",
        "name": "Hammer Smash",
        "text": "When a PC marks HP from the Titan’s standard attack, you can spend a Fear to force the target to mark an Armor Slot without gaining its benefits (they can still use armor to reduce the damage)."
      }
    ]
  },
  {
    "id": "adversary:stonewraith",
    "slug": "stonewraith",
    "name": "Stonewraith",
    "tier": 2,
    "type": "Skulk",
    "newInSrd20": false,
    "difficulty": 13,
    "thresholds": {
      "major": 11,
      "severe": 22
    },
    "hp": 6,
    "stress": 3,
    "attackModifier": "+3",
    "attack": {
      "name": "Bite and Claws",
      "range": "Melee",
      "damage": "2d8+6 phy"
    },
    "intro": "A prowling hunter, like a slinking mountain lion, with a slate-gray stone body.",
    "experiences": [
      "Stonesense +3"
    ],
    "motives": "Defend territory, isolate prey, stalk",
    "features": [
      {
        "kind": "Passive",
        "name": "Stonestrider",
        "text": "The Stonewraith can move through stone and earth as easily as air. While within stone or earth, they are Hidden and immune to all damage."
      },
      {
        "kind": "Action",
        "name": "Rocky Ambush",
        "text": "While Hidden, mark a Stress to leap into Melee range with a target within Very Close range. The target must succeed on an Agility or Instinct Reaction Roll (15) or take 2d8 physical damage and become temporarily Restrained."
      },
      {
        "kind": "Action",
        "name": "Avalanche Roar",
        "text": "Spend a Fear to roar while within a cave and cause a cave-in. All targets within Close range must succeed on an Agility Reaction Roll (14) or take 2d10 physical damage. The rubble can be cleared with a Progress Countdown (8)."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Stonewraith makes a successful attack against a PC, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:storm-titan",
    "slug": "storm-titan",
    "name": "Storm Titan",
    "tier": 3,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 20,
    "thresholds": {
      "major": 35,
      "severe": 70
    },
    "hp": 11,
    "stress": 8,
    "attackModifier": "+7",
    "attack": {
      "name": "Lightning Bolt",
      "range": "Far",
      "damage": "3d20+10 mag"
    },
    "intro": "An ancient, wise, and temperamental goliath who has hair made of mist and electricity crackling across their skin.",
    "experiences": [
      "Power of the Storm +3"
    ],
    "motives": "Erupt violently, wait, watch",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Titan can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Momentum",
        "text": "When the Titan makes a successful attack against a PC, you gain a Fear."
      },
      {
        "kind": "Action",
        "name": "Ball Lightning",
        "text": "Spend a Fear to have the Titan conjure 1d4 spheres of electrical energy within Close range. When the Titan is spotlighted, they can move each sphere up to Close range. When a sphere moves within Very Close range of a PC, the PC takes 4d6 magic damage, and the sphere disappears. Each sphere has the same Difficulty as the Titan and disappears if a creature deals magic damage to it."
      },
      {
        "kind": "Action",
        "name": "Storm Bringer",
        "text": "Mark a Stress to have the Titan conjure a raging storm. Each PC within Close range of the Titan must make a Strength Reaction Roll. Targets who fail take 3d12 magic damage and are Vulnerable until they are spotlighted. Targets who succeed take half damage."
      },
      {
        "kind": "Action",
        "name": "Thunderclap",
        "text": "Spend a Fear to target up to three PCs in front of the Titan within Close range. Each target marks a Stress and becomes Vulnerable until they roll with Hope."
      }
    ]
  },
  {
    "id": "adversary:supreme-demiurge-adonix",
    "slug": "supreme-demiurge-adonix",
    "name": "Supreme Demiurge Adonix",
    "tier": 4,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 20,
    "thresholds": {
      "major": 35,
      "severe": 70
    },
    "hp": 12,
    "stress": 10,
    "attackModifier": "+8",
    "attack": {
      "name": "Wing Strike",
      "range": "Close",
      "damage": "4d12+10 phy"
    },
    "intro": "The four-faced angel from the Hallows Above who manifests in the Mortal Realm as a floating tetrahedron with numerous eyes and multiple sets of metallic feathered wings.",
    "experiences": [
      "Omnipotence +10",
      "Be Not Afraid +5"
    ],
    "motives": "Establish dominion, exile from reality, float above it all, speak into being",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (4)",
        "text": "Adonix can be spotlighted up to four times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Action",
        "name": "Elemental Archon",
        "text": "Mark a Stress to roll a d4. Adonix activates the corresponding effect:"
      },
      {
        "kind": "Action",
        "name": "Alpha to Omega - Evolution",
        "text": "When Adonix is defeated, they resurrect in Omega form with all HP and Stress cleared. Each PC within Very Far range must succeed on a Presence Reaction Roll or lose a Hope. You gain a Fear for each Hope lost in this way. Adonix gains the following features in this form:"
      },
      {
        "kind": "Reaction",
        "name": "Armageddon",
        "text": "When Adonix is defeated again, they unleash a reality storm that shakes the realms to their foundations. Roll a d6. On a result of 5–6, each PC must make a death move."
      }
    ]
  },
  {
    "id": "adversary:swarm-of-rats",
    "slug": "swarm-of-rats",
    "name": "Swarm of Rats",
    "tier": 1,
    "type": "Horde (10/HP)",
    "newInSrd20": false,
    "difficulty": 10,
    "thresholds": {
      "major": 6,
      "severe": 10
    },
    "hp": 6,
    "stress": 2,
    "attackModifier": "-3",
    "attack": {
      "name": "Claws",
      "range": "Melee",
      "damage": "1d8+2 phy"
    },
    "intro": "A skittering mass of ordinary rodents moving as one like a ravenous wave.",
    "experiences": [],
    "motives": "Consume, obscure, swarm",
    "features": [
      {
        "kind": "Passive",
        "name": "Horde (1d4+1)",
        "text": "When the Swarm has marked half or more of their HP, their standard attack deals 1d4+1 physical damage instead."
      },
      {
        "kind": "Passive",
        "name": "In Your Face",
        "text": "All targets within Melee range have disadvantage on attacks against targets other than the Swarm."
      }
    ],
    "hpNote": "Horde: 10 per HP"
  },
  {
    "id": "adversary:sylvan-soldier",
    "slug": "sylvan-soldier",
    "name": "Sylvan Soldier",
    "tier": 1,
    "type": "Standard",
    "newInSrd20": false,
    "difficulty": 11,
    "thresholds": {
      "major": 6,
      "severe": 11
    },
    "hp": 4,
    "stress": 2,
    "attackModifier": "+0",
    "attack": {
      "name": "Scythe",
      "range": "Melee",
      "damage": "1d8+1 phy"
    },
    "intro": "A faerie warrior adorned in armor made of leaves and bark.",
    "experiences": [
      "Tracker +2"
    ],
    "motives": "Ambush, hide, overwhelm, protect, trail",
    "features": [
      {
        "kind": "Passive",
        "name": "Pack Tactics",
        "text": "If the Soldier makes a standard attack and another Sylvan Soldier is within Melee range of the target, deal 1d8+5 physical damage instead of their standard damage."
      },
      {
        "kind": "Action",
        "name": "Forest Control",
        "text": "Spend a Fear to pull down a tree within Close range. A creature hit by the tree must succeed on an Agility Reaction Roll (15) or take 1d10 physical damage."
      },
      {
        "kind": "Reaction",
        "name": "Blend In",
        "text": "When the Soldier makes a successful attack, you can mark a Stress to become Hidden until the Soldier’s next attack or a PC succeeds on an Instinct Roll (14) to find them."
      }
    ]
  },
  {
    "id": "adversary:tangle-bramble",
    "slug": "tangle-bramble",
    "name": "Tangle Bramble",
    "tier": 1,
    "type": "Minion",
    "newInSrd20": false,
    "difficulty": 11,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "-1",
    "attack": {
      "name": "Thorns",
      "range": "Melee",
      "damage": "2 phy"
    },
    "intro": "An animate, blood-drinking tumbleweed.",
    "experiences": [],
    "motives": "Combine, drain, entangle",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (4)",
        "text": "The Bramble is defeated when they take any damage. For every 4 damage a PC deals to the Tangle Bramble, defeat an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Tangle Brambles within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 2 physical damage each. Combine this damage."
      },
      {
        "kind": "Reaction",
        "name": "Drain and Multiply",
        "text": "When an attack from the Bramble causes a target to mark HP and there are three or more Tangle Bramble Minions within Close range, you can combine the Minions into a Tangle Bramble Swarm Horde. The Horde’s HP is equal to the number of Minions combined."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:tangle-bramble-swarm",
    "slug": "tangle-bramble-swarm",
    "name": "Tangle Bramble Swarm",
    "tier": 1,
    "type": "Horde (3/HP)",
    "newInSrd20": false,
    "difficulty": 12,
    "thresholds": {
      "major": 6,
      "severe": 11
    },
    "hp": 6,
    "stress": 3,
    "attackModifier": "+0",
    "attack": {
      "name": "Thorns",
      "range": "Melee",
      "damage": "1d6+3 phy"
    },
    "intro": "A cluster of animate, blood-drinking tumbleweeds, each the size of a large gourd.",
    "experiences": [
      "Camouflage +2"
    ],
    "motives": "Digest, entangle, immobilize",
    "features": [
      {
        "kind": "Passive",
        "name": "Horde (1d4+2)",
        "text": "When the Swarm has marked half or more of their HP, their standard attack deals 1d4+2 physical damage instead."
      },
      {
        "kind": "Action",
        "name": "Crush",
        "text": "Mark a Stress to deal 2d6+8 direct physical damage to a target with 3 or more bramble tokens."
      },
      {
        "kind": "Reaction",
        "name": "Encumber",
        "text": "When the Swarm succeeds on an attack, give the target a bramble token. If a target has any bramble tokens, they are Restrained. If a target has 3 or more bramble tokens, they are also Vulnerable. All bramble tokens can be removed by succeeding on a Finesse Roll (12 + the number of bramble tokens) or dealing Major or greater damage to the Swarm. If bramble tokens are removed from a target using a Finesse Roll, a number of Tangle Bramble Minions spawn within Melee range equal to the number of tokens removed."
      }
    ],
    "hpNote": "Horde: 3 per HP"
  },
  {
    "id": "adversary:temporal-enforcer",
    "slug": "temporal-enforcer",
    "name": "Temporal Enforcer",
    "tier": 4,
    "type": "Bruiser",
    "newInSrd20": true,
    "difficulty": 20,
    "thresholds": {
      "major": 42,
      "severe": 68
    },
    "hp": 8,
    "stress": 5,
    "attackModifier": "+4",
    "attack": {
      "name": "Adamantine Hammer",
      "range": "Very Close",
      "damage": "40 direct phy"
    },
    "intro": "A giant mechanical being from a dimension outside time, built by the Time Keepers to preserve the Holy Continuum.",
    "experiences": [
      "Temporal Anomalies +3"
    ],
    "motives": "Repair the timeline, seek out temporal heretics, serve the Lords of Continuity",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (2)",
        "text": "The Enforcer can be spotlighted up to two times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Time Looper",
        "text": "Countdown (Loop 2d6). When the Enforcer first appears, activate the countdown. It ticks down when the Enforcer is spotlighted. When it triggers, the Enforcer clears all HP, Stress, and conditions. Reroll the countdown when the Enforcer takes Severe damage."
      },
      {
        "kind": "Action",
        "name": "Move Between Moments",
        "text": "Mark a Stress to have the Enforcer teleport to a point within Very Far range, then spotlight them again."
      },
      {
        "kind": "Reaction",
        "name": "Instant Rewind",
        "text": "When the Enforcer fails an attack, you can spend a Fear to reroll the die."
      },
      {
        "kind": "Reaction",
        "name": "Invert Polarity",
        "text": "Up to three times per scene, you can spend a Fear to flip any die rolled onto its obverse result. This effect can’t be used to alter a critical success."
      }
    ]
  },
  {
    "id": "adversary:tiny-green-ooze",
    "slug": "tiny-green-ooze",
    "name": "Tiny Green Ooze",
    "tier": 1,
    "type": "Skulk",
    "newInSrd20": false,
    "difficulty": 14,
    "thresholds": null,
    "hp": 2,
    "stress": 1,
    "attackModifier": "-1",
    "attack": {
      "name": "Ooze Appendage",
      "range": "Melee",
      "damage": "1d4+1 mag"
    },
    "intro": "A small moving mound of translucent green slime.",
    "experiences": [],
    "motives": "Camouflage, creep up",
    "features": [
      {
        "kind": "Passive",
        "name": "Acidic Form",
        "text": "When the Ooze makes a successful attack, the target must mark an Armor Slot without receiving its benefits (they can still use armor to reduce the damage). If they can’t mark an Armor Slot, they must mark an additional HP."
      }
    ]
  },
  {
    "id": "adversary:tiny-red-ooze",
    "slug": "tiny-red-ooze",
    "name": "Tiny Red Ooze",
    "tier": 1,
    "type": "Skulk",
    "newInSrd20": false,
    "difficulty": 11,
    "thresholds": null,
    "hp": 2,
    "stress": 1,
    "attackModifier": "-1",
    "attack": {
      "name": "Ooze Appendage",
      "range": "Melee",
      "damage": "1d4+2 mag"
    },
    "intro": "A small moving mound of translucent flaming red slime",
    "experiences": [],
    "motives": "Blaze, camouflage",
    "features": [
      {
        "kind": "Reaction",
        "name": "Burning",
        "text": "When a creature within Melee range deals damage to the Ooze, they take 1d6 direct magic damage."
      }
    ]
  },
  {
    "id": "adversary:treant-sapling",
    "slug": "treant-sapling",
    "name": "Treant Sapling",
    "tier": 3,
    "type": "Minion",
    "newInSrd20": false,
    "difficulty": 14,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "+0",
    "attack": {
      "name": "Branches",
      "range": "Melee",
      "damage": "8 phy"
    },
    "intro": "A small, sentient tree sapling.",
    "experiences": [],
    "motives": "Blend in, preserve the forest, pummel, surround",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (6)",
        "text": "The Sapling is defeated when they take any damage. For every 6 damage a PC deals to the Sapling, defeat an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Treant Saplings within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 8 physical damage each. Combine this damage."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:triceratops",
    "slug": "triceratops",
    "name": "Triceratops",
    "tier": 2,
    "type": "Bruiser",
    "newInSrd20": true,
    "difficulty": 15,
    "thresholds": {
      "major": 14,
      "severe": 28
    },
    "hp": 7,
    "stress": 5,
    "attackModifier": "+2",
    "attack": {
      "name": "Horns",
      "range": "Very Close",
      "damage": "2d10+4 phy"
    },
    "intro": "A large dinosaur that has an armored frill and three horns.",
    "experiences": [
      "Defender +3"
    ],
    "motives": "Eat ferns, move in herds for protection, patrol the watering hole",
    "features": [
      {
        "kind": "Passive",
        "name": "Leathery Hide",
        "text": "When the Triceratops would be forced to mark HP, you can mark any number of Stress instead of an equal number of HP."
      },
      {
        "kind": "Action",
        "name": "Tail Swipe",
        "text": "Mark a Stress to choose up to three targets within Very Close range. Each target must make an Agility Reaction Roll. Targets who fail take 5d6 physical damage. Targets who succeed take half damage."
      },
      {
        "kind": "Action",
        "name": "Bull Rush",
        "text": "Mark a Stress to choose a target within Close range. The Triceratops moves into Melee range with the target and makes an attack. On a success, deal 3d10 direct physical damage."
      }
    ]
  },
  {
    "id": "adversary:tyrannosaurus",
    "slug": "tyrannosaurus",
    "name": "Tyrannosaurus",
    "tier": 2,
    "type": "Bruiser",
    "newInSrd20": true,
    "difficulty": 15,
    "thresholds": {
      "major": 14,
      "severe": 28
    },
    "hp": 7,
    "stress": 5,
    "attackModifier": "+2",
    "attack": {
      "name": "Mighty Jaws",
      "range": "Very Close",
      "damage": "2d10+4 phy"
    },
    "intro": "A huge carnivorous dinosaur that walks on two legs.",
    "experiences": [
      "Predator +3"
    ],
    "motives": "Break through the treeline, eat, stomp around",
    "features": [
      {
        "kind": "Action",
        "name": "Earth-Shaking Roar",
        "text": "Spend a Fear to force each PC within Close range to make a Presence Reaction Roll. On a failure, they must choose to lose a Hope or mark 1d4 Stress."
      },
      {
        "kind": "Action",
        "name": "Stomp",
        "text": "Mark a Stress to attack a target within Melee range. On a success, the target takes 3d12 direct physical damage."
      },
      {
        "kind": "Reaction",
        "name": "Crushing Bite",
        "text": "When the Tyrannosaurus makes a successful standard attack, you can spend a Fear to force the target to mark an additional HP."
      }
    ]
  },
  {
    "id": "adversary:unicorn",
    "slug": "unicorn",
    "name": "Unicorn",
    "tier": 3,
    "type": "Standard",
    "newInSrd20": true,
    "difficulty": 17,
    "thresholds": {
      "major": 19,
      "severe": 36
    },
    "hp": 7,
    "stress": 5,
    "attackModifier": "+3",
    "attack": {
      "name": "Hoof & Horn",
      "range": "Melee",
      "damage": "3d10+3 mag"
    },
    "intro": "A celestial avatar of goodness in the form of a preternaturally beautiful horse with a long, spiraled horn emerging from its head.",
    "experiences": [
      "Magic +3",
      "Nature +3"
    ],
    "motives": "Keep evil at bay, protect the sacred, sense emotions and intent",
    "features": [
      {
        "kind": "Passive",
        "name": "Celestial Lance",
        "text": "The Unicorn’s standard attack deals double damage to a creature that has dealt damage to it."
      },
      {
        "kind": "Action",
        "name": "Healing Touch",
        "text": "The Unicorn touches its horn to an ally within Melee range and channels healing energy into them. Mark any number of Stress to clear an equal number of the ally’s HP."
      },
      {
        "kind": "Action",
        "name": "Protective Aura",
        "text": "Mark a Stress to have the Unicorn conjure a sparkling magical aura. While the aura is in effect, attack rolls made against the Unicorn or an ally within Very Close range are made with disadvantage. This effect lasts until the Unicorn takes damage."
      },
      {
        "kind": "Action",
        "name": "Teleport",
        "text": "Mark a Stress to have the Unicorn teleport up to Very Far range. The Unicorn can bring up to three allies within Very Close range with it."
      }
    ]
  },
  {
    "id": "adversary:urco",
    "slug": "urco",
    "name": "Urco",
    "tier": 2,
    "type": "Standard",
    "newInSrd20": true,
    "difficulty": 15,
    "thresholds": {
      "major": 9,
      "severe": 18
    },
    "hp": 4,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Black Fang",
      "range": "Melee",
      "damage": "2d8+4 mag"
    },
    "intro": "A black-furred hound from beyond the veil of death that portends death and feeds on fear.",
    "experiences": [
      "Omens +3",
      "Stealth +3"
    ],
    "motives": "Feed, frighten, hunt",
    "features": [
      {
        "kind": "Passive",
        "name": "Fearmonger",
        "text": "When a PC within Very Close range fails with Hope, you gain a Fear."
      },
      {
        "kind": "Passive",
        "name": "Terror-Fueled",
        "text": "The Urco gains a bonus to attack and damage rolls equal to the number of Fear you have."
      },
      {
        "kind": "Action",
        "name": "Fear Eater",
        "text": "Spend any number of Fear to clear the same number of Stress. If the Urco has no marked Stress, you can spend any number of Fear to clear the same number of HP."
      },
      {
        "kind": "Reaction",
        "name": "Baleful Gaze",
        "text": "When the Urco takes damage from an attack, you can spend a Fear to cause the attacker’s damage thresholds to gain a −1 penalty until the end of the scene. This effect can stack."
      }
    ]
  },
  {
    "id": "adversary:valdenhax",
    "slug": "valdenhax",
    "name": "Valdenhax",
    "tier": 2,
    "type": "Leader",
    "newInSrd20": true,
    "difficulty": 16,
    "thresholds": {
      "major": 12,
      "severe": 24
    },
    "hp": 6,
    "stress": 4,
    "attackModifier": "+2",
    "attack": {
      "name": "Giant Stone Pestle",
      "range": "Melee",
      "damage": "2d8+2 phy"
    },
    "intro": "A malevolent forest hag who has long, mossy hair and flies through the air with an oversized mortar and pestle.",
    "experiences": [
      "Witchcraft +3"
    ],
    "motives": "Collect souls, fly, vex trespassers",
    "features": [
      {
        "kind": "Action",
        "name": "To Me, My Pretties",
        "text": "Once per scene, summon 2d4 Tier 2 Hordes, which appear at Far range. You gain a Fear for each Horde summoned in this way."
      },
      {
        "kind": "Action",
        "name": "Shadow Strangler",
        "text": "Mark a Stress to attack a target within Far range. On a success, the shadow of the Valdenhax’s hand stretches across the ground until it grasps the target’s shadow and drains their essence. The target marks 1d4 Stress, and you gain an equal number of Fear."
      },
      {
        "kind": "Action",
        "name": "Corpse Whisperer",
        "text": "Spend a Fear to have the Valdenhax call out to the lingering spirit of a fallen ally within Close range. Roll a d6. On an even result, the Valdenhax resurrects the ally with half its HP cleared. On an odd result, the Valdenhax absorbs the dregs of its life force and clears a Stress."
      },
      {
        "kind": "Reaction",
        "name": "Vexing Word",
        "text": "After a PC makes a roll, you can mark a Stress to force them to reroll it. This feature can’t be used if the PC critically succeeds."
      }
    ]
  },
  {
    "id": "adversary:vampire",
    "slug": "vampire",
    "name": "Vampire",
    "tier": 3,
    "type": "Standard",
    "newInSrd20": false,
    "difficulty": 16,
    "thresholds": {
      "major": 18,
      "severe": 35
    },
    "hp": 5,
    "stress": 4,
    "attackModifier": "+3",
    "attack": {
      "name": "Rapier",
      "range": "Melee",
      "damage": "3d8 phy"
    },
    "intro": "An intelligent undead with blood-stained lips and a predator’s smile.",
    "experiences": [
      "Nocturnal Hunter +3"
    ],
    "motives": "Bite, charm, deceive, feed, intimidate",
    "features": [
      {
        "kind": "Action",
        "name": "Draining Bite",
        "text": "Make an attack against a target within Melee range. On a success, deal 5d4 physical damage. A target who marks HP from this attack loses a Hope and must mark a Stress. The Vampire then clears a HP."
      },
      {
        "kind": "Reaction",
        "name": "Mistform",
        "text": "When the Vampire takes physical damage, you can spend a Fear to take half damage."
      }
    ]
  },
  {
    "id": "adversary:vampire-bat-swarm",
    "slug": "vampire-bat-swarm",
    "name": "Vampire Bat Swarm",
    "tier": 3,
    "type": "Horde (5/HP)",
    "newInSrd20": true,
    "difficulty": 15,
    "thresholds": {
      "major": 16,
      "severe": 30
    },
    "hp": 8,
    "stress": 3,
    "attackModifier": "+1",
    "attack": {
      "name": "Fangs",
      "range": "Melee",
      "damage": "3d6+6 phy"
    },
    "intro": "A cloud of blood-sucking bats.",
    "experiences": [
      "Blood +3"
    ],
    "motives": "Blot out the moon, murmur, spread disease",
    "features": [
      {
        "kind": "Passive",
        "name": "Horde (2d6)",
        "text": "When the Swarm has marked half or more of its HP, its standard attack deals 2d6 physical damage instead."
      },
      {
        "kind": "Passive",
        "name": "Blinding Multitude",
        "text": "The Swarm is so thick it blocks the vision of anyone it interacts with. Creatures within Melee range have disadvantage on attacks made against adversaries other than the Swarm."
      },
      {
        "kind": "Reaction",
        "name": "Bloodsuckers",
        "text": "When the Swarm deals damage to a target, you can mark a Stress to have the Swarm feed. The target marks an additional HP, and the Swarm clears a HP."
      }
    ],
    "hpNote": "Horde: 5 per HP"
  },
  {
    "id": "adversary:vampire-lord",
    "slug": "vampire-lord",
    "name": "Vampire Lord",
    "tier": 3,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 18,
    "thresholds": {
      "major": 24,
      "severe": 45
    },
    "hp": 7,
    "stress": 7,
    "attackModifier": "+5",
    "attack": {
      "name": "Claws",
      "range": "Melee",
      "damage": "3d10+2 phy"
    },
    "intro": "A cruel vampire lord from a long-lost age, cursed with immortality.",
    "experiences": [
      "Evil +3",
      "Noble +3"
    ],
    "motives": "Corrupt, destroy, overwhelm with evil power",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Vampire Lord can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Midnight Heart",
        "text": "Long-Term Countdown (6). The Vampire Lord keeps their heart hidden in a safe place. If it’s destroyed, the Vampire Lord dies. Otherwise, when the Vampire Lord is defeated, activate the countdown. It ticks down each time the PCs finish a long rest. When it triggers, the Vampire Lord revives within Close range of the heart with all HP and Stress cleared."
      },
      {
        "kind": "Passive",
        "name": "Terrifying",
        "text": "When the Vampire Lord makes a successful attack roll, all PCs within Close range lose a Hope, and you gain a Fear."
      },
      {
        "kind": "Action",
        "name": "Unleash Hellfire",
        "text": "Mark a Stress to have the Vampire Lord momentarily conjure 1d4 bursts of hellfire within Far range. Each burst deals 3d6 magic damage to each target within Very Close range. If a target takes damage from multiple bursts, combine the damage."
      },
      {
        "kind": "Reaction",
        "name": "Resurgence",
        "text": "When a PC within Very Close range rolls with Hope, you can spend a Fear to clear a HP or a Stress."
      },
      {
        "kind": "Reaction",
        "name": "Melt into Shadow",
        "text": "When a PC would deal damage to the Vampire Lord, you can spend a Fear to roll a d6. On a result of 5 or higher, negate the damage, then teleport the Vampire Lord to a point within Far range."
      },
      {
        "kind": "Passive",
        "name": "Hellwing - Evolution",
        "text": "When the Vampire Lord marks half their HP, they transform into the Hellwing: a towering, demonic bat creature. They gain the “On Crimson Wings” and “Bloodbath” features and replace their standard attack with the following standard attack: Claws: Close | 3d12+6 phy"
      },
      {
        "kind": "Reaction",
        "name": "Bloodbath",
        "text": "When the Hellwing takes Major or greater damage, the ground within Very Close range is covered with blood, dealing 3d10 magic damage to all other creatures in the area. When the Hellwing takes the spotlight on subsequent GM turns, all other creatures in that area take 3d6 magic damage."
      }
    ]
  },
  {
    "id": "adversary:vault-guardian-gaoler",
    "slug": "vault-guardian-gaoler",
    "name": "Vault Guardian Gaoler",
    "tier": 3,
    "type": "Support",
    "newInSrd20": false,
    "difficulty": 16,
    "thresholds": {
      "major": 19,
      "severe": 33
    },
    "hp": 5,
    "stress": 3,
    "attackModifier": "+2",
    "attack": {
      "name": "Body Bash",
      "range": "Very Close",
      "damage": "3d6+2 phy"
    },
    "intro": "A boxy, dust-covered construct with thick metallic swinging doors on their torso.",
    "experiences": [],
    "motives": "Carry away, entrap, protect, pummel",
    "features": [
      {
        "kind": "Passive",
        "name": "Blocking Shield",
        "text": "Creatures within Melee range of the Gaoler have disadvantage on attack rolls against them. Creatures trapped inside the Gaoler are immune to this feature."
      },
      {
        "kind": "Action",
        "name": "Lock Up",
        "text": "Mark a Stress to make an attack against a target within Very Close range. On a success, the target is Restrained within the Gaoler until freed with a successful Strength Roll (18). While Restrained, the target can only attack the Gaoler."
      }
    ]
  },
  {
    "id": "adversary:vault-guardian-sentinel",
    "slug": "vault-guardian-sentinel",
    "name": "Vault Guardian Sentinel",
    "tier": 3,
    "type": "Bruiser",
    "newInSrd20": false,
    "difficulty": 17,
    "thresholds": {
      "major": 21,
      "severe": 40
    },
    "hp": 6,
    "stress": 3,
    "attackModifier": "+3",
    "attack": {
      "name": "Charged Mace",
      "range": "Very Close",
      "damage": "2d12+1 phy"
    },
    "intro": "A dust-covered golden construct with boxy limbs and a huge mace for a hand.",
    "experiences": [],
    "motives": "Destroy at any cost, expunge, protect",
    "features": [
      {
        "kind": "Passive",
        "name": "Kinetic Slam",
        "text": "Targets who take damage from the Sentinel’s standard attack are knocked back to Very Close range."
      },
      {
        "kind": "Action",
        "name": "Box In",
        "text": "Mark a Stress to choose a target within Very Close range to focus on. That target has disadvantage on attack rolls when they’re within Very Close range of the Sentinel. The Sentinel can only focus on one target at a time."
      },
      {
        "kind": "Action",
        "name": "Mana Bolt",
        "text": "Spend a Fear to lob explosive magic at a point within Far range. All targets within Very Close range of that point must make an Agility Reaction Roll. Targets who fail take 2d8+20 magic damage and are knocked back to Close range. Targets who succeed take half damage and aren’t knocked back."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Sentinel makes a successful attack against a PC, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:vault-guardian-turret",
    "slug": "vault-guardian-turret",
    "name": "Vault Guardian Turret",
    "tier": 3,
    "type": "Ranged",
    "newInSrd20": false,
    "difficulty": 16,
    "thresholds": {
      "major": 20,
      "severe": 32
    },
    "hp": 5,
    "stress": 4,
    "attackModifier": "+3",
    "attack": {
      "name": "Magitech Cannon",
      "range": "Far",
      "damage": "3d10+3 mag"
    },
    "intro": "A massive living turret with reinforced armor and twelve piston-driven mechanical legs.",
    "experiences": [],
    "motives": "Concentrate fire, lock down, mark, protect",
    "features": [
      {
        "kind": "Passive",
        "name": "Slow Firing",
        "text": "When you spotlight the Turret and they don’t have a token on their stat block, they can’t make a standard attack. Place a token on their stat block and describe what they’re preparing to do. When you spotlight the Turret and they have a token on their stat block, clear the token and they can attack."
      },
      {
        "kind": "Action",
        "name": "Mark Target",
        "text": "Spend a Fear to Mark a target within Far range until the Turret is destroyed or the Marked target becomes Hidden. While the target is Marked, their Evasion is halved."
      },
      {
        "kind": "Reaction",
        "name": "Concentrate Fire",
        "text": "When another adversary deals damage to a target within Far range of the Turret, you can mark a Stress to add the Turret’s standard attack damage to the damage roll."
      },
      {
        "kind": "Reaction",
        "name": "Detonation",
        "text": "When the Turret is destroyed, they explode. All targets within Close range must make an Agility Reaction Roll. Targets who fail take 3d20 physical damage. Targets who succeed take half damage."
      }
    ]
  },
  {
    "id": "adversary:viper",
    "slug": "viper",
    "name": "Viper",
    "tier": 1,
    "type": "Minion",
    "newInSrd20": true,
    "difficulty": 11,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "+3",
    "attack": {
      "name": "Bite",
      "range": "Melee",
      "damage": "1 phy"
    },
    "intro": "A small serpent that envenomates its prey with hinged fangs.",
    "experiences": [
      "Grounded +4"
    ],
    "motives": "Lie in wait, slither, strike",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (4)",
        "text": "The Viper is defeated when it takes any damage. For every 4 damage a PC deals to the Viper, the PC defeats an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Passive",
        "name": "Venomous",
        "text": "When the Viper makes a successful standard attack, the target becomes temporarily Envenomated. While Envenomated, the target must mark a Stress whenever they make an action roll."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Vipers within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 1 physical damage each. Combine this damage."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:viscera-sucker",
    "slug": "viscera-sucker",
    "name": "Viscera Sucker",
    "tier": 3,
    "type": "Skulk",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": {
      "major": 16,
      "severe": 30
    },
    "hp": 5,
    "stress": 3,
    "attackModifier": "+2",
    "attack": {
      "name": "Long Nails",
      "range": "Melee",
      "damage": "2d6+7 phy"
    },
    "intro": "A vampiric demon whose upper body detaches at sundown to fly through nearby villages in search of victims. It has a winged upper body with hanging entrails.",
    "experiences": [
      "Flying +3"
    ],
    "motives": "Clamp onto prey, suck blood, tear in half",
    "features": [
      {
        "kind": "Passive",
        "name": "Join or Die",
        "text": "The Viscera Sucker dies if it hasn’t reconnected its upper and lower halves by dawn."
      },
      {
        "kind": "Action",
        "name": "Entangling Entrails",
        "text": "Spend a Fear to have the Viscera Sucker latch onto a target within Very Close range, Restraining them until they escape with a successful Strength Roll (16)."
      },
      {
        "kind": "Action",
        "name": "Lifesuck",
        "text": "Mark a Stress to have the Viscera Sucker drink blood from a Restrained target within Melee range. The target marks a HP, and the Viscera Sucker clears a HP."
      }
    ]
  },
  {
    "id": "adversary:volcanic-dragon-ashen-tyrant",
    "slug": "volcanic-dragon-ashen-tyrant",
    "name": "Volcanic Dragon Ashen Tyrant",
    "tier": 4,
    "type": "Solo",
    "newInSrd20": false,
    "difficulty": 18,
    "thresholds": {
      "major": 29,
      "severe": 55
    },
    "hp": 8,
    "stress": 5,
    "attackModifier": "+10",
    "attack": {
      "name": "Claws and Teeth",
      "range": "Close",
      "damage": "4d12+15 phy"
    },
    "intro": "No enemy has ever had the insolence to wound the dragon so. As the lava settles, it’s ground to ash like the dragon’s past foes.",
    "experiences": [
      "Hunt from Above +5"
    ],
    "motives": "Choke, fly, intimidate, kill or be killed",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (4)",
        "text": "The Ashen Tyrant can be spotlighted up to four times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Cornered",
        "text": "Mark a Stress instead of spending a Fear to spotlight the Ashen Tyrant."
      },
      {
        "kind": "Passive",
        "name": "Injured Wings",
        "text": "While flying, the Ashen Tyrant gains a +1 bonus to their Difficulty."
      },
      {
        "kind": "Passive",
        "name": "Ashes to Ashes",
        "text": "When a PC rolls a failure while within Close range of the Ashen Tyrant, they lose a Hope and you gain a Fear. If the PC can’t lose a Hope, they must mark a HP."
      },
      {
        "kind": "Action",
        "name": "Desperate Rampage",
        "text": "Mark a Stress to make an attack against all targets within Close range. Targets the Ashen Tyrant succeeds against take 2d20+2 physical damage, are knocked back to Close range of where they were, and must mark a Stress."
      },
      {
        "kind": "Action",
        "name": "Ashen Cloud",
        "text": "Spend a Fear to smash the ground and kick up ash within Far range. While within the ash cloud, a target has disadvantage on action rolls. The ash cloud clears the next time an adversary is spotlighted."
      },
      {
        "kind": "Action",
        "name": "Apocalyptic Thrashing",
        "text": "Countdown (1d12). Spend a Fear to activate. It ticks down when a PC rolls with Fear. When it triggers, the Ashen Tyrant thrashes about, causing environmental damage (such as an earthquake, avalanche, or collapsing walls). All targets within Far range must make a Strength Reaction Roll. Targets who fail take 2d10+10 physical damage and are Restrained by the rubble until they break free with a successful Strength Roll. Targets who succeed take half damage. If the Ashen Tyrant is defeated while this countdown is active, trigger the countdown immediately as the destruction caused by their death throes."
      }
    ]
  },
  {
    "id": "adversary:volcanic-dragon-molten-scourge",
    "slug": "volcanic-dragon-molten-scourge",
    "name": "Volcanic Dragon Molten Scourge",
    "tier": 4,
    "type": "Solo",
    "newInSrd20": false,
    "difficulty": 20,
    "thresholds": {
      "major": 30,
      "severe": 58
    },
    "hp": 7,
    "stress": 5,
    "attackModifier": "+9",
    "attack": {
      "name": "Lava-Coated Claws",
      "range": "Close",
      "damage": "4d12+4 phy"
    },
    "intro": "Enraged by their wounds, the dragon bursts into molten lava.",
    "experiences": [
      "Hunt from Above +5"
    ],
    "motives": "Douse with lava, incinerate, repel Invaders, reposition",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Molten Scourge can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Cracked Scales",
        "text": "When the Molten Scourge takes damage, roll a number of d6s equal to HP marked. For each result of 4 or higher, you gain a Fear."
      },
      {
        "kind": "Action",
        "name": "Shattering Might",
        "text": "Mark a Stress to make an attack against a target within Very Close range. On a success, the target takes 4d8+1 physical damage, loses a Hope, and is knocked back to Close range. The Molten Scourge clears a Stress."
      },
      {
        "kind": "Action",
        "name": "Eruption",
        "text": "Spend a Fear to erupt lava from beneath the Molten Scourge’s scales, filling the area within Very Close range with molten lava. All targets in that area must succeed on an Agility Reaction Roll or take 4d6+6 physical damage and be knocked back to Close range. This area remains lava. When a creature other than the Molten Scourge enters that area or acts while inside of it, they must mark 6 HP."
      },
      {
        "kind": "Reaction",
        "name": "Volcanic Breath",
        "text": "When the Molten Scourge takes Major damage, roll a d10. On a result of 8 or higher, the Molten Scourge breathes a flow of lava in front of them within Far range. All targets in that area must make an Agility Reaction Roll. Targets who fail take 2d10+4 physical damage, mark 1d4 Stress, and are Vulnerable until they clear a Stress. Targets who succeed take half damage and must mark a Stress."
      },
      {
        "kind": "Reaction",
        "name": "Lava Splash",
        "text": "When the Molten Scourge takes Severe damage from an attack within Very Close range, molten blood gushes from the wound and deals 2d10+4 direct physical damage to the attacker."
      },
      {
        "kind": "Reaction",
        "name": "Ashen Vengeance (Phase Change)",
        "text": "When the Molten Scourge marks their last HP, replace them with the Ashen Tyrant and immediately spotlight them."
      }
    ]
  },
  {
    "id": "adversary:volcanic-dragon-obsidian-predator",
    "slug": "volcanic-dragon-obsidian-predator",
    "name": "Volcanic Dragon Obsidian Predator",
    "tier": 4,
    "type": "Solo",
    "newInSrd20": false,
    "difficulty": 19,
    "thresholds": {
      "major": 33,
      "severe": 65
    },
    "hp": 6,
    "stress": 5,
    "attackModifier": "+8",
    "attack": {
      "name": "Obsidian Claws",
      "range": "Close",
      "damage": "4d10+4 phy"
    },
    "intro": "A massive winged creature with obsidian scales and impossibly sharp claws.",
    "experiences": [
      "Hunt from Above +5"
    ],
    "motives": "Defend lair, dive-bomb, fly, hunt, intimidate",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (2)",
        "text": "The Obsidian Predator can be spotlighted up to two times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Flying",
        "text": "While flying, the Obsidian Predator gains a +3 bonus to their Difficulty."
      },
      {
        "kind": "Passive",
        "name": "Obsidian Scales",
        "text": "The Obsidian Predator is resistant to physical damage."
      },
      {
        "kind": "Action",
        "name": "Avalanche Tail",
        "text": "Mark a Stress to make an attack against all targets within Close range. Targets the Obsidian Predator succeeds against take 4d6+4 physical damage and are knocked back to Far range and Vulnerable until their next roll with Hope."
      },
      {
        "kind": "Action",
        "name": "Dive-Bomb",
        "text": "If the Obsidian Predator is flying, mark a Stress to choose a point within Far range. Move to that point and make an attack against all targets within Very Close range. Targets the Obsidian Predator succeeds against take 2d10+6 physical damage and must mark a Stress and lose a Hope."
      },
      {
        "kind": "Reaction",
        "name": "Erupting Rage (Phase Change)",
        "text": "When the Obsidian Predator marks their last HP, replace them with the Molten Scourge and immediately spotlight them."
      }
    ]
  },
  {
    "id": "adversary:war-wizard",
    "slug": "war-wizard",
    "name": "War Wizard",
    "tier": 2,
    "type": "Ranged",
    "newInSrd20": false,
    "difficulty": 16,
    "thresholds": {
      "major": 11,
      "severe": 23
    },
    "hp": 5,
    "stress": 6,
    "attackModifier": "+4",
    "attack": {
      "name": "Staff",
      "range": "Far",
      "damage": "2d10+4 mag"
    },
    "intro": "A battle-hardened mage trained in destructive magic.",
    "experiences": [
      "Magical Knowledge +2",
      "Strategize +2"
    ],
    "motives": "Develop new spells, seek power, shatter formations",
    "features": [
      {
        "kind": "Passive",
        "name": "Battle Teleport",
        "text": "Before or after making a standard attack, you can mark a Stress to teleport to a location within Far range."
      },
      {
        "kind": "Action",
        "name": "Refresh Warding Sphere",
        "text": "Mark a Stress to refresh the Wizard’s “Warding Sphere” reaction."
      },
      {
        "kind": "Action",
        "name": "Eruption",
        "text": "Spend a Fear and choose a point within Far range. A Very Close area around that point erupts into impassable terrain. All targets within that area must make an Agility Reaction Roll (14). Targets who fail take 2d10 physical damage and are thrown out of the area. Targets who succeed take half damage and aren’t moved."
      },
      {
        "kind": "Action",
        "name": "Arcane Artillery",
        "text": "Spend a Fear to unleash a precise hail of magical blasts. All targets in the scene must make an Agility Reaction Roll. Targets who fail take 2d12 magic damage. Targets who succeed take half damage."
      },
      {
        "kind": "Reaction",
        "name": "Warding Sphere",
        "text": "When the Wizard takes damage from an attack within Close range, deal 2d6 magic damage to the attacker. This reaction can’t be used again until the Wizard refreshes it with their “Refresh Warding Sphere” action."
      }
    ]
  },
  {
    "id": "adversary:water-mother",
    "slug": "water-mother",
    "name": "Water Mother",
    "tier": 4,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 20,
    "thresholds": {
      "major": 40,
      "severe": 70
    },
    "hp": 12,
    "stress": 8,
    "attackModifier": "+8",
    "attack": {
      "name": "Bite",
      "range": "Very Close",
      "damage": "4d10+5 phy"
    },
    "intro": "A colossal fur-covered snake that hunts in large bodies of water.",
    "experiences": [
      "Rivers +4"
    ],
    "motives": "Constrict the world, control the battlefield, draw enemies into the water",
    "features": [
      {
        "kind": "Passive",
        "name": "Segmented",
        "text": "The Water Mother’s body is divided into three segments: Head, Center, and Tail. The Water Mother always moves from the Head first, pulling the Center and then Tail behind it. A creature can target the Water Mother with an attack as long as at least one of her segments is within range, but the Water Mother can make a standard attack only against a target within range of her Head. If an attack deals damage to the Water Mother and her Head is within range, the attack deals an extra 1d10 damage."
      },
      {
        "kind": "Action",
        "name": "Eat the World",
        "text": "Spend a Fear to have the Water Mother inhale sharply. Each PC within Close range of her Head must succeed on a Strength Reaction Roll or mark a Stress and be pulled within Melee range of the Head. The Water Mother then makes a standard attack against all targets within Melee range of her Head."
      },
      {
        "kind": "Action",
        "name": "Constrict",
        "text": "Mark a Stress to make an attack against all targets within Melee range of the Center segment. Targets the attack succeeds against take 4d8+8 physical damage and are temporarily Restrained. At the beginning of each GM turn, you can mark a Stress to force all targets Restrained by the Water Mother to mark a HP."
      },
      {
        "kind": "Reaction",
        "name": "Venom Surge",
        "text": "When the Water Mother makes a successful standard attack, you can spend a Fear to make the target Vulnerable until the end of the scene."
      }
    ]
  },
  {
    "id": "adversary:waxwork-creation",
    "slug": "waxwork-creation",
    "name": "Waxwork Creation",
    "tier": 1,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 13,
    "thresholds": {
      "major": 8,
      "severe": 15
    },
    "hp": 10,
    "stress": 3,
    "attackModifier": "+2",
    "attack": {
      "name": "Fists",
      "range": "Very Close",
      "damage": "1d20 phy"
    },
    "intro": "A ten-foot-tall, semisolid (and semisentient) candle wax construct.",
    "experiences": [
      "Giant-Sized +2"
    ],
    "motives": "Lumber menacingly, moan with the pain of unlife, smother",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (2)",
        "text": "The Creation can be spotlighted up to two times per GM turn. Spend Fear as usual to spotlight it."
      },
      {
        "kind": "Passive",
        "name": "No Vital Organs",
        "text": "The Creation doesn’t take extra damage from attacks that critically succeed against it."
      },
      {
        "kind": "Action",
        "name": "Wax Ball",
        "text": "Mark a Stress to have the Creation throw a ball of wax at a target within Far range. Make an attack against the target. On a success, the target takes 1d12+2 physical damage and becomes Restrained until they succeed on a Strength Roll (15)."
      },
      {
        "kind": "Reaction",
        "name": "Splutch!",
        "text": "When a PC within Melee range of the Creation makes a weapon attack against it, roll a d6. On a 5 or higher, the attacker’s weapon gets stuck in the Creation and can be removed only with a successful Strength Roll (15)."
      },
      {
        "kind": "Reaction",
        "name": "Smothering Grapple",
        "text": "When the Creation makes a successful standard attack against a target within Melee range, you can spend a Fear to Trap the target inside the Creation’s wax body. While Trapped, the target is Restrained and must mark a Stress and move with the Creation each time it’s spotlighted. A Trapped creature is freed when the Creation takes Major or greater damage."
      }
    ]
  },
  {
    "id": "adversary:weaponmaster",
    "slug": "weaponmaster",
    "name": "Weaponmaster",
    "tier": 1,
    "type": "Bruiser",
    "newInSrd20": false,
    "difficulty": 14,
    "thresholds": {
      "major": 8,
      "severe": 15
    },
    "hp": 6,
    "stress": 3,
    "attackModifier": "+2",
    "attack": {
      "name": "Claymore",
      "range": "Very Close",
      "damage": "1d12+2 phy"
    },
    "intro": "A master-at-arms wielding a sword twice their size.",
    "experiences": [],
    "motives": "Act first, aim for the weakest, intimidate",
    "features": [
      {
        "kind": "Action",
        "name": "Goading Strike",
        "text": "Make a standard attack against a target. On a success, mark a Stress to Taunt the target until their next successful attack. The next time the Taunted target attacks, they have disadvantage against targets other than the Weaponmaster."
      },
      {
        "kind": "Action",
        "name": "Adrenaline Burst",
        "text": "Once per scene, spend a Fear to clear 2 HP and 2 Stress."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Weaponmaster makes a successful attack against a PC, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:whisper-wraith",
    "slug": "whisper-wraith",
    "name": "Whisper Wraith",
    "tier": 3,
    "type": "Skulk",
    "newInSrd20": true,
    "difficulty": 16,
    "thresholds": {
      "major": 20,
      "severe": 32
    },
    "hp": 6,
    "stress": 6,
    "attackModifier": "+4",
    "attack": {
      "name": "Shadow Touch",
      "range": "Melee",
      "damage": "3d8+4 mag"
    },
    "intro": "The echoes of broken promises and dreams unfulfilled, manifesting as a floating, translucent shroud of tattered black velvet in a vaguely humanoid shape.",
    "experiences": [
      "Dreams +4"
    ],
    "motives": "Bind limbs, drop from a great height, lift off the ground, swirl through the air, wrap around heads",
    "features": [
      {
        "kind": "Passive",
        "name": "Greater Specter",
        "text": "The Wraith has resistance to physical damage and can move through solid objects."
      },
      {
        "kind": "Passive",
        "name": "Spooky",
        "text": "When the Wraith makes a successful attack, all PCs within Close range must mark a Stress, and you gain a Fear."
      },
      {
        "kind": "Action",
        "name": "Nightmare Shroud",
        "text": "Spend a Fear to have the Wraith wrap itself around a PC within Melee range, Shrouding the target until they succeed on a Strength Roll to dislodge the Wraith or the Wraith takes Major or greater damage. While Shrouded, the target has disadvantage on attack rolls and marks a Stress when they roll with Fear. Additionally, damage that would be dealt to the Wraith is split evenly between the Wraith and the Shrouded target."
      }
    ]
  },
  {
    "id": "adversary:will-o-the-wisps",
    "slug": "will-o-the-wisps",
    "name": "Will-O’-The-Wisps",
    "tier": 1,
    "type": "Horde (8/HP)",
    "newInSrd20": true,
    "difficulty": 9,
    "thresholds": {
      "major": 5,
      "severe": 9
    },
    "hp": 4,
    "stress": 2,
    "attackModifier": "-3",
    "attack": {
      "name": "Flash",
      "range": "Close",
      "damage": "1d4+2 mag"
    },
    "intro": "Lazily floating orbs of color-shifting werelight.",
    "experiences": [
      "Darkness +3"
    ],
    "motives": "Dazzle and distract, disorient, lead astray",
    "features": [
      {
        "kind": "Passive",
        "name": "Horde (1d4−1)",
        "text": "When the Will-o’-the-Wisps have marked half or more of their HP, their standard attack deals 1d4−1 magic damage instead."
      },
      {
        "kind": "Passive",
        "name": "Kaleidoscopic",
        "text": "The Will-o’-the-Wisps pulse and dance in hypnotic, color-changing patterns that entrance any creature who looks upon them. All targets within Very Close range of the Will-o’-the-Wisps are Vulnerable."
      },
      {
        "kind": "Action",
        "name": "Fascinating",
        "text": "Spend a Fear to have the Will-o’-the-Wisps trace looping light trails through the air, leaving afterimages that beg to be deciphered. Each PC within Far range must succeed on an Instinct Reaction Roll (13) or mark a Stress and move up to Close range toward the Will-o’-the-Wisps."
      }
    ],
    "hpNote": "Horde: 8 per HP"
  },
  {
    "id": "adversary:wyrmfiend",
    "slug": "wyrmfiend",
    "name": "Wyrmfiend",
    "tier": 4,
    "type": "Minion",
    "newInSrd20": true,
    "difficulty": 17,
    "thresholds": null,
    "hp": 1,
    "stress": 1,
    "attackModifier": "+3",
    "attack": {
      "name": "Weapons from the Hoard",
      "range": "Melee",
      "damage": "11 phy"
    },
    "intro": "A reptilian biped created by mysterious and ancient dragon magic. Wyrmfiends exist more as extensions of their draconic master’s will than as individual beings.",
    "experiences": [
      "Dragon Bond +2"
    ],
    "motives": "Hold the line, sacrifice, serve, swarm",
    "features": [
      {
        "kind": "Passive",
        "name": "Minion (13)",
        "text": "The Wyrmfiend is defeated when it takes any damage. For every 13 damage a PC deals to the Wyrmfiend, the PC defeats an additional Minion within range the attack would succeed against."
      },
      {
        "kind": "Action",
        "name": "Venomous Bite",
        "text": "Spend a Fear to make an attack against a PC within Melee range. On a success, deal 4d4+4 physical damage and Poison the target until they succeed on a Strength Roll (20). While Poisoned, the target must roll a d6 before they make an action roll. On a result of 4 or lower, the target must mark a Stress."
      },
      {
        "kind": "Action",
        "name": "Group Attack",
        "text": "Spend a Fear to choose a target and spotlight all Wyrmfiends within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal 11 physical damage each. Combine this damage."
      }
    ],
    "thresholdsNote": "Minion: any damage defeats it"
  },
  {
    "id": "adversary:wyrmlings",
    "slug": "wyrmlings",
    "name": "Wyrmlings",
    "tier": 4,
    "type": "Horde (3/HP)",
    "newInSrd20": true,
    "difficulty": 17,
    "thresholds": {
      "major": 25,
      "severe": 45
    },
    "hp": 8,
    "stress": 5,
    "attackModifier": "+2",
    "attack": {
      "name": "Tiny Jaws & Claws",
      "range": "Melee",
      "damage": "4d6+10 phy"
    },
    "intro": "A clutch of newly hatched dragons. As newborns, they’re furious, hungry, and stupid.",
    "experiences": [
      "Dragon Bond +2"
    ],
    "motives": "Consume, shred, swarm",
    "features": [
      {
        "kind": "Passive",
        "name": "Horde (2d6+5)",
        "text": "When the Wyrmlings have marked half or more of their HP, their standard attack deals 2d6+5 physical damage instead."
      },
      {
        "kind": "Reaction",
        "name": "Ravenous",
        "text": "Once per GM turn when a PC marks a HP from an attack made by the Wyrmlings, you can spend a Fear to spotlight the Wyrmlings again."
      },
      {
        "kind": "Reaction",
        "name": "Overwhelm",
        "text": "When the Wyrmlings take Minor damage from an attack within Melee range, you can mark a Stress to make a standard attack with advantage against the attacker."
      }
    ],
    "hpNote": "Horde: 3 per HP"
  },
  {
    "id": "adversary:wyvern",
    "slug": "wyvern",
    "name": "Wyvern",
    "tier": 3,
    "type": "Standard",
    "newInSrd20": true,
    "difficulty": 16,
    "thresholds": {
      "major": 18,
      "severe": 35
    },
    "hp": 7,
    "stress": 5,
    "attackModifier": "+2",
    "attack": {
      "name": "Teeth & Claws",
      "range": "Very Close",
      "damage": "3d8+5 phy"
    },
    "intro": "A two-legged dragon that flies from its mountaintop aerie to devour livestock.",
    "experiences": [
      "Death from Above +4"
    ],
    "motives": "Cast a long shadow, snatch and grab, wheel through the air",
    "features": [
      {
        "kind": "Action",
        "name": "Double Strike",
        "text": "Mark a Stress to have the Wyvern make two standard attacks. If both attacks succeed against the same target, combine the damage."
      },
      {
        "kind": "Action",
        "name": "Terrifying Shriek",
        "text": "Spend a Fear to have the Wyvern let out a spine-chilling screech. All PCs within Far range are Terrified until they succeed on a Presence Roll (18) to clear the condition or the Wyvern is defeated. While Terrified, a PC doesn’t gain a Hope when they roll with Hope."
      },
      {
        "kind": "Reaction",
        "name": "Clutch",
        "text": "When the Wyvern makes a successful attack against a PC, you can spend a Fear to have the Wyvern Restrain the target in its claws until the PC succeeds on a Strength Roll (18) or the Wyvern takes Major or greater damage. While Restrained in this way, the PC has disadvantage on attack rolls."
      }
    ]
  },
  {
    "id": "adversary:xero-the-castle-killer",
    "slug": "xero-the-castle-killer",
    "name": "Xero the Castle Killer",
    "tier": 4,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 20,
    "thresholds": {
      "major": 35,
      "severe": 70
    },
    "hp": 12,
    "stress": 10,
    "attackModifier": "+8",
    "attack": {
      "name": "Tail Swipe",
      "range": "Close",
      "damage": "4d12+6 phy"
    },
    "intro": "A castle-sized, bipedal reptile.",
    "experiences": [
      "Destruction +5"
    ],
    "motives": "Leave a wake of destruction, level buildings, stomp through settlements",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (X)",
        "text": "Xero can be spotlighted up to X times per GM turn, where X is the number of PCs in the scene. Spend Fear as usual to spotlight it."
      },
      {
        "kind": "Passive",
        "name": "Collateral Damage",
        "text": "Xero’s movement can’t be hindered, impeded, or affected by anything other than natural terrain. All destructible terrain or obstacles in Xero’s path are destroyed when Xero moves through them."
      },
      {
        "kind": "Action",
        "name": "Gigaton Stomp",
        "text": "Spend a Fear to have Xero bring its foot down hard, creating a localized earthquake. Each PC within Melee range takes 4d12 physical damage and is Restrained until they wriggle out with a successful Finesse Roll. Each creature beyond Melee range but within Close range must succeed on an Instinct Reaction Roll or be knocked back to Far range. If a target is knocked back, they must either mark an Armor Slot or take 4d12 physical damage as they land."
      },
      {
        "kind": "Action",
        "name": "Power Slide",
        "text": "Mark a Stress to move up to Close range. Each PC Xero moves through must succeed on a Strength Reaction Roll or choose to either mark 2 Armor Slots or take Severe damage."
      },
      {
        "kind": "Action",
        "name": "Radioactive Breath",
        "text": "Spend a Fear to have Xero charge up a nuclear beam. Place a token on this stat block. The next time Xero is spotlighted, you can spend this token and unleash a beam to Very Far range. The beam has a width of Close range. Each PC in this area must make an Agility Reaction Roll. Targets who fail take 4d12+12 direct magic damage. Targets who succeed take half damage. Xero can’t use this feature again until it takes Severe damage."
      },
      {
        "kind": "Action",
        "name": "Regeneration",
        "text": "Up to three times per scene, spend any number of Fear to clear an equal number of HP."
      }
    ]
  },
  {
    "id": "adversary:young-dryad",
    "slug": "young-dryad",
    "name": "Young Dryad",
    "tier": 1,
    "type": "Leader",
    "newInSrd20": false,
    "difficulty": 11,
    "thresholds": {
      "major": 6,
      "severe": 11
    },
    "hp": 6,
    "stress": 2,
    "attackModifier": "+0",
    "attack": {
      "name": "Scythe",
      "range": "Melee",
      "damage": "1d8+5 phy"
    },
    "intro": "An imperious tree-person leading their forest’s defenses.",
    "experiences": [
      "Leadership +3"
    ],
    "motives": "Command, nurture, prune the unwelcome",
    "features": [
      {
        "kind": "Action",
        "name": "Voice of the Forest",
        "text": "Mark a Stress to spotlight 1d4 allies within range of a target they can attack without moving. On a success, their attacks deal half damage."
      },
      {
        "kind": "Action",
        "name": "Thorny Cage",
        "text": "Spend a Fear to form a cage around a target within Very Close range and Restrain them until they’re freed with a successful Strength Roll. When a creature makes an action roll against the cage, they must mark a Stress."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Dryad makes a successful attack against a PC, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:young-fire-dragon",
    "slug": "young-fire-dragon",
    "name": "Young Fire Dragon",
    "tier": 3,
    "type": "Solo",
    "newInSrd20": true,
    "difficulty": 18,
    "thresholds": {
      "major": 21,
      "severe": 34
    },
    "hp": 10,
    "stress": 6,
    "attackModifier": "+7",
    "attack": {
      "name": "Bite & Claws",
      "range": "Close",
      "damage": "4d10 phy"
    },
    "intro": "A crimson dragon with four powerful limbs and smoldering wings.",
    "experiences": [
      "Burning Rage +3"
    ],
    "motives": "Burn, defend lair, erupt, fly, shred, take",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Dragon can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight it."
      },
      {
        "kind": "Passive",
        "name": "Intimidating",
        "text": "When you spend a Fear to spotlight the Dragon, all PCs within Close range must mark a Stress or lose a Hope."
      },
      {
        "kind": "Action",
        "name": "Flame Breath",
        "text": "Spend a Fear to have the Dragon unleash a blast of flame against all targets in front of it within Close range. Each target must make an Agility Reaction Roll. Targets who fail take 4d8+3 magic damage. Targets who succeed must mark a Stress or take half damage. A target who marks HP from this attack also becomes Vulnerable until they clear a HP."
      },
      {
        "kind": "Action",
        "name": "Eruption",
        "text": "Spend a Fear to have the Dragon crack the earth open with its tail, unleashing an explosion of lava. Choose a point within Far range. Each PC on the line between the Dragon and the chosen point must succeed on an Agility Reaction Roll or get burned, becoming Vulnerable until their next rest. You gain a Fear for each PC who fails."
      },
      {
        "kind": "Reaction",
        "name": "Blazing Scales",
        "text": "When a creature within Very Close range attacks the Dragon, the attacker must mark a Stress."
      },
      {
        "kind": "Reaction",
        "name": "Slash and Burn",
        "text": "When the Dragon makes a successful standard attack, you gain a Fear and can mark a Stress to have the attack deal an extra 10 magic damage."
      }
    ]
  },
  {
    "id": "adversary:young-ice-dragon",
    "slug": "young-ice-dragon",
    "name": "Young Ice Dragon",
    "tier": 3,
    "type": "Solo",
    "newInSrd20": false,
    "difficulty": 18,
    "thresholds": {
      "major": 21,
      "severe": 41
    },
    "hp": 10,
    "stress": 6,
    "attackModifier": "+7",
    "attack": {
      "name": "Bite and Claws",
      "range": "Close",
      "damage": "4d10 phy"
    },
    "intro": "A glacier-blue dragon with four powerful limbs and frost-tinged wings.",
    "experiences": [
      "Protect What Is Mine +3"
    ],
    "motives": "Avalanche, defend lair, fly, freeze, defend what is mine, maul",
    "features": [
      {
        "kind": "Passive",
        "name": "Relentless (3)",
        "text": "The Dragon can be spotlighted up to three times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Passive",
        "name": "Rend and Crush",
        "text": "If a target damaged by the Dragon doesn’t mark an Armor Slot to reduce the damage, they must mark a Stress."
      },
      {
        "kind": "Passive",
        "name": "No Hope",
        "text": "When a PC rolls with Fear while within Far range of the Dragon, they lose a Hope."
      },
      {
        "kind": "Action",
        "name": "Blizzard Breath",
        "text": "Spend 2 Fear to release an icy whorl in front of the Dragon within Close range. All targets in this area must make an Agility Reaction Roll. Targets who fail take 4d6+5 magic damage and are Restrained by ice until they break free with a successful Strength Roll. Targets who succeed must mark 2 Stress or take half damage."
      },
      {
        "kind": "Action",
        "name": "Avalanche",
        "text": "Spend a Fear to have the Dragon unleash a huge downfall of snow and ice, covering all other creatures within Far range. All targets within this area must succeed on an Instinct Reaction Roll or be buried in snow and rocks, becoming Vulnerable until they dig themselves out from the debris. For each PC that fails the reaction roll, you gain a Fear."
      },
      {
        "kind": "Reaction",
        "name": "Frozen Scales",
        "text": "When a creature makes a successful attack against the Dragon from within Very Close range, they must mark a Stress and become Chilled until their next rest or they clear a Stress. While they are Chilled, they have disadvantage on attack rolls."
      },
      {
        "kind": "Reaction",
        "name": "Momentum",
        "text": "When the Dragon makes a successful attack against a PC, you gain a Fear."
      }
    ]
  },
  {
    "id": "adversary:yufo",
    "slug": "yufo",
    "name": "Yufo",
    "tier": 1,
    "type": "Social",
    "newInSrd20": true,
    "difficulty": 14,
    "thresholds": {
      "major": 6,
      "severe": 10
    },
    "hp": 3,
    "stress": 5,
    "attackModifier": "-3",
    "attack": {
      "name": "Tentacle Lash",
      "range": "Very Close",
      "damage": "1d6+3 phy"
    },
    "intro": "A large, interdimensional jellyfishlike creature that floats in and out of the timestream.",
    "experiences": [
      "Secrets +3",
      "Floating Oddity +3"
    ],
    "motives": "Exchange information about possible timelines, feed on heightened emotions, watch from the shadows",
    "features": [
      {
        "kind": "Passive",
        "name": "Telepathic",
        "text": "The Yufo can mentally communicate with creatures within Very Far range."
      },
      {
        "kind": "Passive",
        "name": "Psychic Strongbox",
        "text": "The Yufo is immune to abilities and features that would affect or alter its thoughts or emotions."
      },
      {
        "kind": "Action",
        "name": "Glitch Wave",
        "text": "Spend a Fear and choose up to three targets within Close range. Each target must succeed on a Instinct Reaction Roll or become desynced from reality and have disadvantage on Instinct Rolls until they use a downtime move to ground their psyches in the now."
      },
      {
        "kind": "Reaction",
        "name": "Temporal Corrosion",
        "text": "When the Yufo succeeds on a standard attack, you can mark a Stress to have the Yufo excrete an entropic acid through its skin, giving the target a −2 penalty to their damage thresholds until they use a downtime move to repair their armor."
      }
    ]
  },
  {
    "id": "adversary:zombie-legion",
    "slug": "zombie-legion",
    "name": "Zombie Legion",
    "tier": 4,
    "type": "Horde (3/HP)",
    "newInSrd20": false,
    "difficulty": 17,
    "thresholds": {
      "major": 25,
      "severe": 45
    },
    "hp": 8,
    "stress": 5,
    "attackModifier": "+2",
    "attack": {
      "name": "Undead Hands",
      "range": "Close",
      "damage": "4d6+10 phy"
    },
    "intro": "A large pack of undead, still powerful despite their rotting flesh.",
    "experiences": [],
    "motives": "Consume brain, shred flesh, surround",
    "features": [
      {
        "kind": "Passive",
        "name": "Horde (2d6+5)",
        "text": "When the Legion has marked half or more of their HP, their standard attack deals 2d6+5 physical damage instead."
      },
      {
        "kind": "Passive",
        "name": "Unyielding",
        "text": "The Legion has resistance to physical damage."
      },
      {
        "kind": "Passive",
        "name": "Relentless (2)",
        "text": "The Legion can be spotlighted up to two times per GM turn. Spend Fear as usual to spotlight them."
      },
      {
        "kind": "Reaction",
        "name": "Overwhelm",
        "text": "When the Legion takes Minor damage from an attack within Melee range, you can mark a Stress to make a standard attack with advantage against the attacker."
      }
    ],
    "hpNote": "Horde: 3 per HP"
  },
  {
    "id": "adversary:zombie-pack",
    "slug": "zombie-pack",
    "name": "Zombie Pack",
    "tier": 1,
    "type": "Horde (2/HP)",
    "newInSrd20": false,
    "difficulty": 8,
    "thresholds": {
      "major": 6,
      "severe": 12
    },
    "hp": 6,
    "stress": 3,
    "attackModifier": "-1",
    "attack": {
      "name": "Bite",
      "range": "Melee",
      "damage": "1d10+2 phy"
    },
    "intro": "A group of shambling corpses instinctively moving together.",
    "experiences": [],
    "motives": "Consume flesh, hunger, maul",
    "features": [
      {
        "kind": "Passive",
        "name": "Horde (1d4+2)",
        "text": "When the Zombies have marked half or more of their HP, their standard attack deals 1d4+2 physical damage instead."
      },
      {
        "kind": "Reaction",
        "name": "Overwhelm",
        "text": "When the Zombies mark HP from an attack within Melee range, you can mark a Stress to make a standard attack against the attacker."
      }
    ],
    "hpNote": "Horde: 2 per HP"
  }
];
