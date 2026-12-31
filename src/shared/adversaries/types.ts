export type AdversaryFeatureKind = 'Passive' | 'Action' | 'Reaction';

export interface AdversaryFeature {
  kind: AdversaryFeatureKind;
  name: string;
  text: string;
}

export interface AdversaryAttack {
  name: string;
  range: string;
  damage: string;
}

export interface AdversaryThresholds {
  major: number;
  severe: number;
}

/** One Daggerheart SRD 2.0 adversary stat block. */
export interface DaggerheartAdversary {
  /** Stable id, e.g. `adversary:acid-burrower`. */
  id: string;
  slug: string;
  name: string;
  tier: 1 | 2 | 3 | 4;
  /** Solo, Bruiser, Horde (2/HP), Social, etc. */
  type: string;
  newInSrd20: boolean;
  difficulty: number;
  /** Null when the stat block prints None (e.g. Minions) or omits thresholds. */
  thresholds: AdversaryThresholds | null;
  thresholdsNote?: string;
  hp: number;
  hpNote?: string;
  /** Null when the stat block prints None (e.g. Spellbound Armor). */
  stress: number | null;
  /** Usually +N/-N, but some adversaries roll dice such as +2d4. */
  attackModifier: string;
  attack: AdversaryAttack;
  intro: string;
  experiences: string[];
  motives: string;
  features: AdversaryFeature[];
}
