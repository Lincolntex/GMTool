import type { PublicCharacterSummary } from './daggerheart/types';

export type {
  CharacterListItem,
  GmCharacterListItem,
  PublicCharacterSummary,
} from './daggerheart/types';

export type Role = 'gm' | 'player';

export type SpotlightMode = 'players' | 'gm';

export type PresetId = 'snow' | 'grass' | 'sand' | 'mountain' | 'ocean';

export type SceneBackground =
  | { type: 'upload'; url: string }
  | { type: 'preset'; preset: PresetId };

export interface GridSettings {
  cellsAcross: number;
  offsetX: number;
  offsetY: number;
  /** Background image aspect ratio used for server-side row bounds. */
  aspect?: number;
}

export interface SceneInfo {
  title: string;
  background: SceneBackground;
  grid: GridSettings | null;
}

export interface CampaignScene extends SceneInfo {
  id: string;
  tokens: TokenInfo[];
}

export type TokenKind = 'player' | 'enemy' | 'npc';

export type PlayerShape =
  | 'circle'
  | 'square'
  | 'diamond'
  | 'hexagon'
  | 'star'
  | 'heart'
  | 'teardrop';

export type TokenShape = PlayerShape | 'triangle-up' | 'triangle-down';

export interface TokenCell {
  col: number;
  row: number;
}

export interface TokenInfo {
  id: string;
  kind: TokenKind;
  label: string;
  color: string;
  shape: TokenShape;
  ownerId: string | null;
  cell: TokenCell | null;
  hidden: boolean;
  /** GM-only linked SRD adversary; omitted from player-facing token payloads. */
  adversaryId?: string | null;
  adversaryHpCurrent?: number | null;
  adversaryStressCurrent?: number | null;
}

export interface Campaign {
  id: string;
  name: string;
  /** Shared GM Fear pool (0–12), persisted across sessions. */
  fear: number;
  scenes: CampaignScene[];
  createdAt: number;
  updatedAt: number;
}

export interface CampaignSummary {
  id: string;
  name: string;
  sceneCount: number;
  updatedAt: number;
}

export interface PublicParticipant {
  id: string;
  name: string;
  color: string;
  shape: PlayerShape;
  connected: boolean;
  character: PublicCharacterSummary | null;
}

export interface SceneSummary {
  title: string;
  hasGrid: boolean;
}

export interface PublicRoom {
  id: string;
  title: string;
  scene: SceneInfo;
  sceneList: SceneSummary[];
  sceneCount: number;
  activeSceneIndex: number;
  gridVisible: boolean;
  spotlight: SpotlightMode;
  combat: boolean;
  rest: boolean;
  /** Shared GM Fear pool (0–12), visible to all participants. */
  fear: number;
  tokens: TokenInfo[];
  participants: PublicParticipant[];
  gmConnected: boolean;
  createdAt: number;
}

export interface PointerInfo {
  participantId: string;
  name: string;
  color: string;
  shape: TokenShape;
  x: number;
  y: number;
}

export interface PingInfo extends PointerInfo {
  id: string;
}

export interface RoomState {
  room: PublicRoom;
  pointers: Record<string, PointerInfo>;
  participantId?: string;
}

export interface SocketAck {
  ok: boolean;
  error?: string;
  token?: TokenInfo;
}

export interface ParticipantsUpdate {
  participants: PublicParticipant[];
  gmConnected: boolean;
}

export interface RoomWithPin {
  room: PublicRoom;
  pin: string;
}
