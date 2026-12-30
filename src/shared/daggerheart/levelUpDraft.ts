import type {
  AdvancementChoice,
  AdvancementKind,
  CharacterTrait,
} from './types';

export type LevelUpWizardStep = 0 | 1 | 2 | 3;

export interface LevelUpActiveOption {
  kind: AdvancementKind;
  tier: 2 | 3 | 4;
}

export interface LevelUpDomainDraft {
  cardId: string;
  location: 'loadout' | 'vault';
}

export interface LevelUpMulticlassDraft {
  classId: string;
  domainId: string;
  subclassId: string;
}

export interface LevelUpDraft {
  level: number;
  step: LevelUpWizardStep;
  newExperienceName: string;
  advancements: AdvancementChoice[];
  activeOption: LevelUpActiveOption | null;
  traitDraft: CharacterTrait[];
  experienceDraft: string[];
  domainDraft: LevelUpDomainDraft;
  multiclassDraft: LevelUpMulticlassDraft;
  acquiredCardId: string;
  acquiredCardLocation: 'loadout' | 'vault';
  movedToVaultCardIds: string[];
  exchangeEnabled: boolean;
  exchangeRemovedId: string;
  exchangeAddedId: string;
}

export interface SharedLevelUpDraft extends LevelUpDraft {
  revision: number;
  updatedAt: number;
  updatedBy: 'player' | 'gm';
}

export interface LevelUpStatePayload {
  characterId: string;
  state: SharedLevelUpDraft | null;
}

export function createDefaultLevelUpDraft(level: number): LevelUpDraft {
  return {
    level,
    step: 0,
    newExperienceName: '',
    advancements: [],
    activeOption: null,
    traitDraft: [],
    experienceDraft: [],
    domainDraft: { cardId: '', location: 'vault' },
    multiclassDraft: { classId: '', domainId: '', subclassId: '' },
    acquiredCardId: '',
    acquiredCardLocation: 'loadout',
    movedToVaultCardIds: [],
    exchangeEnabled: false,
    exchangeRemovedId: '',
    exchangeAddedId: '',
  };
}
