import type {
  DaggerheartAncestry,
  DaggerheartArmor,
  DaggerheartCatalog,
  DaggerheartClass,
  DaggerheartCommunity,
  DaggerheartDomain,
  DaggerheartDomainCard,
  DaggerheartSubclass,
  PhaseOneCatalog,
} from './types';

/**
 * A curated first slice of the Daggerheart SRD 2.0 catalog.
 *
 * The full SRD is larger. Expanding the creator means adding entries and
 * enabling their ids in `PHASE_ONE_CATALOG`; the form and database shapes do not
 * change. Summaries are short paraphrases for the app, not verbatim rules text.
 */
export const DAGGERHEART_CATALOG: DaggerheartCatalog = {
  classes: [
    {
      id: 'class:bard',
      name: 'Bard',
      ruleset: 'core',
      summary:
        'A charismatic performer who inspires allies and bends social situations with music, wit, and story.',
      domains: ['domain:codex', 'domain:grace'],
      startingEvasion: 10,
      startingHp: 5,
      suggestedTraits: {
        agility: 0,
        strength: -1,
        finesse: 1,
        instinct: 0,
        presence: 2,
        knowledge: 1,
      },
      subclassIds: ['subclass:bard:troubadour', 'subclass:bard:wordsmith'],
      hopeFeature: {
        name: 'Make a Scene',
        summary:
          'Spend 3 Hope to distract a target within Close range, giving it a -2 penalty to Difficulty.',
      },
      classFeatures: [
        {
          name: 'Rally',
          summary:
            'Once per session, grant allies a Rally Die they can add to a roll or use to clear Stress.',
        },
      ],
      armorId: 'armor:gambeson',
      suggestedEquipment: {
        primaryWeapon: 'Rapier',
        secondaryWeapon: 'Small Dagger',
        armor: 'Gambeson Armor',
      },
    },
    {
      id: 'class:guardian',
      name: 'Guardian',
      ruleset: 'core',
      summary:
        'A steadfast defender who protects allies and endures punishment that would drop anyone else.',
      domains: ['domain:blade', 'domain:valor'],
      startingEvasion: 9,
      startingHp: 7,
      suggestedTraits: {
        agility: 1,
        strength: 2,
        finesse: -1,
        instinct: 0,
        presence: 1,
        knowledge: 0,
      },
      subclassIds: ['subclass:guardian:stalwart', 'subclass:guardian:vengeance'],
      hopeFeature: {
        name: 'Frontline Tank',
        summary: 'Spend 3 Hope to clear 2 Armor Slots.',
      },
      classFeatures: [
        {
          name: 'Unstoppable',
          summary:
            'Once per long rest, gain an Unstoppable Die that reduces physical damage and adds to damage rolls.',
        },
      ],
      armorId: 'armor:chainmail',
      suggestedEquipment: {
        primaryWeapon: 'Mace',
        secondaryWeapon: 'Round Shield',
        armor: 'Chainmail Armor',
      },
    },
    {
      id: 'class:witch',
      name: 'Witch',
      ruleset: 'hope-and-fear',
      summary:
        'A spellcaster who communes with nature and otherworldly powers through craft and ritual.',
      domains: ['domain:dread', 'domain:sage'],
      startingEvasion: 10,
      startingHp: 6,
      suggestedTraits: {
        agility: 0,
        strength: -1,
        finesse: 0,
        instinct: 2,
        presence: 1,
        knowledge: 1,
      },
      subclassIds: ['subclass:witch:hedge', 'subclass:witch:moon'],
      hopeFeature: {
        name: "Witch's Charm",
        summary:
          'When you or an ally within Far range fails an action roll, spend 3 Hope to change it into a success with Fear.',
      },
      classFeatures: [
        {
          name: 'Hex',
          summary:
            'Mark a Stress to Hex a target within Far range, penalizing its damage and Difficulty.',
        },
        {
          name: 'Commune',
          summary:
            'Once per long rest, ask an otherworldly being a question and roll d6s equal to your Spellcast trait for guidance.',
        },
      ],
      armorId: 'armor:mage-robes',
      suggestedEquipment: {
        primaryWeapon: 'Dualstaff',
        secondaryWeapon: null,
        armor: 'Mage Robes',
      },
    },
    {
      id: 'class:warlock',
      name: 'Warlock',
      ruleset: 'hope-and-fear',
      summary:
        'A mortal bound to a supernatural patron in exchange for power, favors, and dangerous magic.',
      domains: ['domain:dread', 'domain:grace'],
      startingEvasion: 11,
      startingHp: 5,
      suggestedTraits: {
        agility: 1,
        strength: -1,
        finesse: 0,
        instinct: 1,
        presence: 2,
        knowledge: 0,
      },
      subclassIds: [
        'subclass:warlock:pact-of-the-endless',
        'subclass:warlock:pact-of-the-wrathful',
      ],
      hopeFeature: {
        name: "Patron's Boon",
        summary: 'When you fail a roll, spend 3 Hope to reroll with advantage.',
      },
      classFeatures: [
        {
          name: "Patron's Pact",
          summary:
            'Call on your patron within its sphere of influence to add a Patron Die to an action roll.',
        },
        {
          name: 'Favor',
          summary:
            'Start with 3 Favor; gain more through tribute or by choosing Favor instead of Hope on a success with Hope.',
        },
      ],
      armorId: 'armor:leather',
      suggestedEquipment: {
        primaryWeapon: 'Scepter',
        secondaryWeapon: null,
        armor: 'Leather Armor',
      },
    },
  ],
  subclasses: [
    {
      id: 'subclass:bard:troubadour',
      classId: 'class:bard',
      name: 'Troubadour',
      summary: 'Play music to bolster your allies.',
    },
    {
      id: 'subclass:bard:wordsmith',
      classId: 'class:bard',
      name: 'Wordsmith',
      summary: 'Use clever wordplay and captivate crowds.',
    },
    {
      id: 'subclass:guardian:stalwart',
      classId: 'class:guardian',
      name: 'Stalwart',
      summary: 'Take heavy blows and keep fighting.',
    },
    {
      id: 'subclass:guardian:vengeance',
      classId: 'class:guardian',
      name: 'Vengeance',
      summary: 'Strike down enemies who harm you or your allies.',
    },
    {
      id: 'subclass:witch:hedge',
      classId: 'class:witch',
      name: 'Hedge',
      summary: 'Use your craft to empower yourself and your party.',
    },
    {
      id: 'subclass:witch:moon',
      classId: 'class:witch',
      name: 'Moon',
      summary: 'Embody celestial power to amplify your magic.',
    },
    {
      id: 'subclass:warlock:pact-of-the-endless',
      classId: 'class:warlock',
      name: 'Pact of the Endless',
      summary: 'Stand strong against enemies and avoid death.',
    },
    {
      id: 'subclass:warlock:pact-of-the-wrathful',
      classId: 'class:warlock',
      name: 'Pact of the Wrathful',
      summary: 'Destroy those who act against you.',
    },
  ],
  ancestries: [
    {
      id: 'ancestry:human',
      name: 'Human',
      ruleset: 'core',
      summary:
        'Adaptable and enduring people with a broad range of builds and cultures.',
      features: [
        {
          name: 'High Stamina',
          summary: 'Gain an additional Stress slot at character creation.',
        },
        {
          name: 'Adaptability',
          summary:
            'When you fail a roll that used one of your Experiences, mark a Stress to reroll.',
        },
      ],
    },
    {
      id: 'ancestry:elf',
      name: 'Elf',
      ruleset: 'core',
      summary:
        'Tall, keen-sensed people who enter a celestial trance instead of sleeping.',
      features: [
        {
          name: 'Quick Reactions',
          summary: 'Mark a Stress to gain advantage on a reaction roll.',
        },
        {
          name: 'Celestial Trance',
          summary:
            'During a rest, drop into a trance to choose an additional downtime move.',
        },
      ],
    },
    {
      id: 'ancestry:dwarf',
      name: 'Dwarf',
      ruleset: 'core',
      summary:
        'Short, broad, and resilient people with dense musculature and thick hair.',
      features: [
        {
          name: 'Thick Skin',
          summary:
            'When you take Minor damage, mark 2 Stress instead of marking a Hit Point.',
        },
        {
          name: 'Increased Fortitude',
          summary: 'Spend 3 Hope to halve incoming physical damage.',
        },
      ],
    },
    {
      id: 'ancestry:aetheris',
      name: 'Aetheris',
      ruleset: 'hope-and-fear',
      summary:
        'Winged descendants of angels, marked by sacred sigils and a hallowed aura.',
      features: [
        {
          name: 'Hallowed Aura',
          summary:
            "Once per long rest, change an ally's roll with Fear within Close range into a roll with Hope.",
        },
        {
          name: 'Celestial Wings',
          summary:
            'You can fly; once per scene while flying, spend a Hope instead of marking an Armor Slot.',
        },
      ],
    },
    {
      id: 'ancestry:gnome',
      name: 'Gnome',
      ruleset: 'hope-and-fear',
      summary:
        'Small, long-armed people with conical heads and a short-range teleport.',
      features: [
        {
          name: 'Nimble Fingers',
          summary:
            'When you make a Finesse Roll, spend 2 Hope to reroll your Hope Die.',
        },
        {
          name: 'Flicker Step',
          summary:
            'Once per scene, teleport to another point you can see within Far range.',
        },
      ],
    },
    {
      id: 'ancestry:skykin',
      name: 'Skykin',
      ruleset: 'hope-and-fear',
      summary:
        'Air-touched people whose skin and hair shift like weather and clouds.',
      features: [
        {
          name: 'Gale Force',
          summary:
            'Mark a Stress to carry yourself or a Very Close ally up to Very Far range; you always control your fall.',
        },
        {
          name: 'Eye of the Storm',
          summary:
            'Spend 2 Hope to give yourself or an ally within Melee range +1 Evasion until you take Severe damage.',
        },
      ],
    },
  ],
  communities: [
    {
      id: 'community:highborne',
      name: 'Highborne',
      ruleset: 'core',
      summary:
        'A life of elegance, opulence, and prestige among the upper echelons of society.',
      features: [
        {
          name: 'Privilege',
          summary:
            'Gain advantage on rolls to consort with nobles, negotiate prices, or leverage your reputation.',
        },
      ],
    },
    {
      id: 'community:wanderborne',
      name: 'Wanderborne',
      ruleset: 'core',
      summary:
        'A nomadic life defined by travel, diverse cultures, and unwavering loyalty.',
      features: [
        {
          name: 'Nomadic Pack',
          summary:
            'Once per session, spend a Hope to pull a useful mundane item from your Nomadic Pack.',
        },
      ],
    },
    {
      id: 'community:duneborne',
      name: 'Duneborne',
      ruleset: 'hope-and-fear',
      summary:
        'A desert home built on adaptation, shared resources, and close family bonds.',
      features: [
        {
          name: 'Oasis',
          summary:
            'During a short rest, you or an ally can reroll a downtime die and take the higher result.',
        },
      ],
    },
    {
      id: 'community:hearthborne',
      name: 'Hearthborne',
      ruleset: 'hope-and-fear',
      summary:
        'Humble village origins, close-knit neighbors, and a welcoming hearth.',
      features: [
        {
          name: 'Close-Knit',
          summary:
            'Once per long rest, spend any number of Hope to give an ally within Far range an equal number of Hope.',
        },
      ],
    },
  ],
  domains: [
    {
      id: 'domain:codex',
      name: 'Codex',
      ruleset: 'core',
      summary:
        'The domain of intensive magical study, expressed through grimoires and versatile spells.',
    },
    {
      id: 'domain:grace',
      name: 'Grace',
      ruleset: 'core',
      summary:
        'The domain of charisma, persuasion, and bending perception to your will.',
    },
    {
      id: 'domain:blade',
      name: 'Blade',
      ruleset: 'core',
      summary: 'The domain of weapon mastery and martial skill.',
    },
    {
      id: 'domain:valor',
      name: 'Valor',
      ruleset: 'core',
      summary: 'The domain of protection and defending allies in battle.',
    },
    {
      id: 'domain:sage',
      name: 'Sage',
      ruleset: 'core',
      summary: 'The domain of the natural world and its raw, untamed magic.',
    },
    {
      id: 'domain:dread',
      name: 'Dread',
      ruleset: 'hope-and-fear',
      summary:
        'The domain of nightmares and fear, added in Daggerheart SRD 2.0.',
    },
  ],
  cards: [
    {
      id: 'card:book-of-ava',
      name: 'Book of Ava',
      domainId: 'domain:codex',
      level: 1,
      recallCost: 2,
      type: 'grimoire',
      summary:
        'A grimoire of force and frost: push a foe, grant armor, or raise an ice spike.',
    },
    {
      id: 'card:book-of-illiat',
      name: 'Book of Illiat',
      domainId: 'domain:codex',
      level: 1,
      recallCost: 2,
      type: 'grimoire',
      summary:
        'A grimoire of sleep, arcane bolts, and telepathic speech.',
    },
    {
      id: 'card:book-of-tyfar',
      name: 'Book of Tyfar',
      domainId: 'domain:codex',
      level: 1,
      recallCost: 2,
      type: 'grimoire',
      summary:
        'A grimoire of flame, a conjured hand, and obscuring mist.',
    },
    {
      id: 'card:deft-deceiver',
      name: 'Deft Deceiver',
      domainId: 'domain:grace',
      level: 1,
      recallCost: 0,
      type: 'ability',
      summary: 'Spend a Hope to gain advantage on a lie or deception.',
    },
    {
      id: 'card:enrapture',
      name: 'Enrapture',
      domainId: 'domain:grace',
      level: 1,
      recallCost: 0,
      type: 'spell',
      summary:
        "Fix a target's attention on you; mark a Stress to make them mark Stress too.",
    },
    {
      id: 'card:inspirational-words',
      name: 'Inspirational Words',
      domainId: 'domain:grace',
      level: 1,
      recallCost: 1,
      type: 'ability',
      summary:
        'After a long rest, hold Presence tokens to help allies clear Stress or HP, or gain Hope.',
    },
    {
      id: 'card:get-back-up',
      name: 'Get Back Up',
      domainId: 'domain:blade',
      level: 1,
      recallCost: 1,
      type: 'ability',
      summary:
        'Mark a Stress when taking Severe damage to reduce its severity by one threshold.',
    },
    {
      id: 'card:not-good-enough',
      name: 'Not Good Enough',
      domainId: 'domain:blade',
      level: 1,
      recallCost: 1,
      type: 'ability',
      summary: 'Reroll any 1s or 2s on your damage dice.',
    },
    {
      id: 'card:whirlwind',
      name: 'Whirlwind',
      domainId: 'domain:blade',
      level: 1,
      recallCost: 0,
      type: 'ability',
      summary:
        'Spend a Hope after a close hit to attack other nearby foes for half damage.',
    },
    {
      id: 'card:bare-bones',
      name: 'Bare Bones',
      domainId: 'domain:valor',
      level: 1,
      recallCost: 0,
      type: 'ability',
      summary:
        'Fight unarmored with an Armor Score of 3 + Strength and fixed damage thresholds.',
    },
    {
      id: 'card:forceful-push',
      name: 'Forceful Push',
      domainId: 'domain:valor',
      level: 1,
      recallCost: 0,
      type: 'ability',
      summary:
        'Attack to deal damage and push a foe back; spend a Hope to make them Vulnerable.',
    },
    {
      id: 'card:i-am-your-shield',
      name: 'I Am Your Shield',
      domainId: 'domain:valor',
      level: 1,
      recallCost: 1,
      type: 'ability',
      summary:
        "Mark a Stress to intercept an ally's incoming attack and use Armor Slots on the damage.",
    },
    {
      id: 'card:gifted-tracker',
      name: 'Gifted Tracker',
      domainId: 'domain:sage',
      level: 1,
      recallCost: 0,
      type: 'ability',
      summary:
        'Spend Hope to ask questions about tracks and gain +1 Evasion against tracked creatures.',
    },
    {
      id: 'card:natures-tongue',
      name: "Nature's Tongue",
      domainId: 'domain:sage',
      level: 1,
      recallCost: 0,
      type: 'ability',
      summary:
        'Speak with plants and animals; spend a Hope in nature for +2 to a Spellcast Roll.',
    },
    {
      id: 'card:vicious-entangle',
      name: 'Vicious Entangle',
      domainId: 'domain:sage',
      level: 1,
      recallCost: 1,
      type: 'spell',
      summary:
        'Roots deal damage and Restrain a target; spend a Hope to Restrain another nearby foe.',
    },
    {
      id: 'card:blighting-strike',
      name: 'Blighting Strike',
      domainId: 'domain:dread',
      level: 1,
      recallCost: 1,
      type: 'spell',
      summary:
        'A dread attack that deals more damage on Fear and halves the target’s next attack.',
    },
    {
      id: 'card:umbral-veil',
      name: 'Umbral Veil',
      domainId: 'domain:dread',
      level: 1,
      recallCost: 1,
      type: 'spell',
      summary:
        'Mark a Stress to gain shadow tokens that penalize attacks against you.',
    },
    {
      id: 'card:voice-of-dread',
      name: 'Voice of Dread',
      domainId: 'domain:dread',
      level: 1,
      recallCost: 0,
      type: 'spell',
      summary:
        'Spellcast to make a creature mark a Stress and become Restrained with terror.',
    },
  ],
  armor: [
    {
      id: 'armor:gambeson',
      name: 'Gambeson Armor',
      baseScore: 3,
      majorThreshold: 5,
      severeThreshold: 11,
      feature: 'Flexible: +1 to Evasion.',
    },
    {
      id: 'armor:chainmail',
      name: 'Chainmail Armor',
      baseScore: 4,
      majorThreshold: 7,
      severeThreshold: 15,
      feature: 'Heavy: -1 to Evasion.',
    },
    {
      id: 'armor:mage-robes',
      name: 'Mage Robes',
      baseScore: 2,
      majorThreshold: 4,
      severeThreshold: 10,
      feature: 'Enchanted: Add your Spellcast trait to your damage thresholds.',
    },
    {
      id: 'armor:leather',
      name: 'Leather Armor',
      baseScore: 3,
      majorThreshold: 6,
      severeThreshold: 13,
      feature: null,
    },
  ],
};

export const PHASE_ONE_CATALOG: PhaseOneCatalog = {
  classIds: ['class:bard', 'class:guardian', 'class:witch', 'class:warlock'],
  ancestryIds: [
    'ancestry:human',
    'ancestry:elf',
    'ancestry:dwarf',
    'ancestry:aetheris',
    'ancestry:gnome',
    'ancestry:skykin',
  ],
  communityIds: [
    'community:highborne',
    'community:wanderborne',
    'community:duneborne',
    'community:hearthborne',
  ],
  domainIds: [
    'domain:codex',
    'domain:grace',
    'domain:blade',
    'domain:valor',
    'domain:sage',
    'domain:dread',
  ],
  cardIds: [
    'card:book-of-ava',
    'card:book-of-illiat',
    'card:book-of-tyfar',
    'card:deft-deceiver',
    'card:enrapture',
    'card:inspirational-words',
    'card:get-back-up',
    'card:not-good-enough',
    'card:whirlwind',
    'card:bare-bones',
    'card:forceful-push',
    'card:i-am-your-shield',
    'card:gifted-tracker',
    'card:natures-tongue',
    'card:vicious-entangle',
    'card:blighting-strike',
    'card:umbral-veil',
    'card:voice-of-dread',
  ],
  armorIds: [
    'armor:gambeson',
    'armor:chainmail',
    'armor:mage-robes',
    'armor:leather',
  ],
};

export function findClass(id: string): DaggerheartClass | undefined {
  return DAGGERHEART_CATALOG.classes.find((entry) => entry.id === id);
}

export function findSubclass(id: string): DaggerheartSubclass | undefined {
  return DAGGERHEART_CATALOG.subclasses.find((entry) => entry.id === id);
}

export function findAncestry(id: string): DaggerheartAncestry | undefined {
  return DAGGERHEART_CATALOG.ancestries.find((entry) => entry.id === id);
}

export function findCommunity(id: string): DaggerheartCommunity | undefined {
  return DAGGERHEART_CATALOG.communities.find((entry) => entry.id === id);
}

export function findDomain(id: string): DaggerheartDomain | undefined {
  return DAGGERHEART_CATALOG.domains.find((entry) => entry.id === id);
}

export function findCard(id: string): DaggerheartDomainCard | undefined {
  return DAGGERHEART_CATALOG.cards.find((entry) => entry.id === id);
}

export function findArmor(id: string): DaggerheartArmor | undefined {
  return DAGGERHEART_CATALOG.armor.find((entry) => entry.id === id);
}
