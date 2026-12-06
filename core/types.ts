// ── Plugin data types ──────────────────────────────────────────

export interface PetInstance {
	id: string;
	type: string;
	name: string;
}

/** How the plugin picks its interface language. `auto` follows Obsidian. */
export type UiLanguagePreference = "auto" | "zh" | "en";

export interface PetPluginData {
	pets: PetInstance[];
	nextPetIdCounters: Record<string, number>;
	petSize: number;
	petSpeed: number;
	overlayMode: boolean;
	openAiApiKey: string;   // SecretStorage name, not the raw key
	openAiBaseUrl: string;
	pageRantEnabled: boolean;
	/** Average automatic speech bubbles per hour (Poisson-spaced). */
	pageRantPerHour: number;
	pageRantContextChars: number;
	pageRantOnlyWhenFocused?: boolean;
	selectedModel?: string;
	useChinesePrompt?: boolean;
	npcSpeechEnabled: boolean;
	/** Villagers arrive/leave automatically on their own daily schedule. */
	npcScheduleEnabled: boolean;
	/** Max villagers present at once in schedule mode. */
	maxVisitors: number;
	/** Allow two villagers to walk up to each other and chat. */
	banterEnabled: boolean;
	/** Percentage (0–100) of speech ticks that become villager conversations. */
	banterPercent: number;
	/** Let villagers form long-term memories about the user's notes. */
	memoryEnabled: boolean;
	/** Per-NPC core memories, keyed by NPC species type. */
	npcMemories: Record<string, string[]>;
	/** Interface language override; `auto` follows the Obsidian UI language. */
	uiLanguage?: UiLanguagePreference;
	/** Highest onboarding version the user has seen (prevents repeat auto-prompts). */
	onboardingVersion?: number;
	/** Set after a successful DeepSeek connection test. */
	deepseekSetupComplete?: boolean;
	firstRunComplete?: boolean;
	/** Set after the one-time mobile gesture tip has been shown. */
	mobileGestureTipSeen?: boolean;
}

// ── UI types ───────────────────────────────────────────────────

export interface SelectorOption {
	value: string;
	label: string;
	requiresName?: boolean;
	/** Greyed-out in the selector; clicking does nothing. */
	disabled?: boolean;
	/** Shown under the label when disabled (e.g. "Already in town"). */
	disabledReason?: string;
	/** When present the modal renders as an animated sprite grid instead of text buttons. */
	spriteData?: {
		url: string;
		scale: number;
		frameWidth: number;
		frameHeight: number;
		variantOffset?: [number, number];
		moveFrames: StardewFrame[];
		fps: number;
	};
}

// ── Species / animation types ──────────────────────────────────

export type StardewFrame = [number, number];

export type StardewAnimation = {
	frames: StardewFrame[];
	fps: number;
	loop?: boolean;
	flip?: boolean;
	/**
	 * Multi-cell frame region, in cells. Some NPC actions are drawn across
	 * adjacent cells instead of one frame: fishing rods extend one cell right
	 * (2x1, Elliott), mop/line dangles one cell below (1x2, Pam/Willy).
	 * Frame coords reference the region's TOP-LEFT cell.
	 * anchorX/anchorY say which cell holds the character's body (default 0,0)
	 * so the renderer can keep the character pinned to the pet's position
	 * instead of centering the whole region.
	 */
	span?: { w: 1 | 2; h: 1 | 2; anchorX?: 0 | 1; anchorY?: 0 | 1 };
	/**
	 * "reverse": when switching away from this animation, first play its
	 * frames backwards once (e.g. stand back up from a crouch-down sequence)
	 * instead of snapping straight into the next animation's first frame.
	 */
	transitionOut?: "reverse";
};

export type StardewPersona = {
	identity: string;
	temperament: string;
	rantStyle: string;
};

export type StardewSpeciesDefinition = {
	id: string;
	label: string;
	sprite: string;
	frameSize?: number;
	frameWidth?: number;
	frameHeight?: number;
	scale: number;
	moveDist: number;
	animations: Record<string, StardewAnimation | StardewAnimation[]>;
	persona: StardewPersona;
	variantOffset?: [number, number];
	/**
	 * Identity shared by outfit variants of the same villager, e.g. Shane and
	 * Shane_JojaMart. Entries with the same key are the same person and must
	 * never be in town at the same time. Defaults to the species id.
	 */
	personKey?: string;
	/** Daily visiting window [startHour, endHour]; may wrap past midnight (e.g. [20, 2]). NPCs only. */
	visitHours?: [number, number];
};

// ── NPC helpers ────────────────────────────────────────────────

export const NPC_TYPE_PREFIX = "stardew/npc/";

export function isNpcSpeciesType(type: string): boolean {
	return type.startsWith(NPC_TYPE_PREFIX);
}

// ── LLM action channel ─────────────────────────────────────────

/** Body actions the model may attach to its speech; must match animation
 *  keys in each species' animations record. */
export type NpcAction = "gesture" | "rest" | "activity";

/** A rant line plus the optional body action to play while saying it. */
export interface RantResult {
	text: string;
	action?: NpcAction;
}
