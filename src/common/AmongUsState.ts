import type { SnrMeeting } from './SnrMeeting';
export const outfitSlots = ['hatBack', 'hat2Back', 'base', 'skin', 'bodyMask', 'hat2', 'visor2', 'hat', 'visor'] as const;
export type OutfitSlot = typeof outfitSlots[number];
export type ObsOutfit = Partial<Record<OutfitSlot, { key: string; top?: string; width?: string; left?: string }>>;

export interface OverlayState {
	gameState: GameState;
	players: overlayPlayer[];
	hideNames?: boolean;

}

export interface overlayPlayer {
	id: number;
	clientId: number;
	inVent: boolean;
	isDead: boolean;
	name: string;
	colorId: number;
	hatId: string;
	petId: string;
	skinId: string;
	skinSource?: string;
	bodyMaskSource?: string;
	visorId: string;
	disconnected: boolean;
	isLocal: boolean;
	bugged: boolean;
	connected: boolean;
	realColor: string[];
	nosColor?: string;
	shiftedColor: number;
	discordAvatarKey?: string;
	outfit?: ObsOutfit;
	hideVoice?: boolean;
}

export enum GameState {
	LOBBY,
	TASKS,
	DISCUSSION,
	MENU,
	UNKNOWN,
}

export interface OtherTalking {
	[playerId: number]: boolean; // isTalking
}


export interface VoiceState {
	snrMeeting?: SnrMeeting;
	discordPrimary?: boolean;
	discordImages?: Record<string, string>;
	outfitImages?: Record<string, string>;
	oldMeetingHud?: boolean;
	assetSession?: string;
	overlayState: OverlayState
	otherTalking: OtherTalking;
	otherDead: OtherTalking;
	localTalking: boolean;
	localIsAlive: boolean;
	mod: ModsType;
}


export type ModsType =
	| 'NONE'
	| 'SUPER_NEW_ROLES'
	| 'TOWN_OF_IMPOSTORS'
	| 'TOWN_OF_US'
	| 'THE_OTHER_ROLES'
	| 'EXTRA_ROLES'
	| 'POLUS_GG'
	| 'NoS'
	| 'OTHER';
