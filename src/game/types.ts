export type GameMode =
  | 'TITLE'
  | 'STAGE_SELECT'
  | 'PLAYING'
  | 'PAUSED'
  | 'SETTINGS'
  | 'STAGE_CLEAR'
  | 'STORY'
  | 'VICTORY';

export type StealthState = 'HIDDEN' | 'ROOFTOP' | 'SNEAK' | 'VISIBLE' | 'ALERT';

export type TimeOfDay = 'dawn' | 'morning' | 'noon' | 'afternoon' | 'dusk' | 'sunset';

export type PlatformKind = 'ground' | 'building' | 'balcony' | 'arch' | 'branch';

export interface PlatformDef {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: PlatformKind;
  oneWay?: boolean; // Can jump up through from below (balconies, branches, scaffolds)
  tint?: 'sandstone' | 'terracotta' | 'limestone' | 'wood';
}

export interface ClimbableDef {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'trellis' | 'ladder' | 'masonry' | 'sycamore';
}

export interface AwningDef {
  x: number;
  y: number;
  w: number;
  color: 'crimson' | 'gold' | 'teal';
  bounceVy?: number;
}

export interface HideSpotDef {
  id: string;
  x: number;
  y: number; // ground/floor baseline y
  kind: 'hay' | 'jars' | 'stall' | 'archway';
  label: string;
}

export interface RomanGuardDef {
  id: string;
  x0: number;
  x1: number;
  y: number; // floor baseline y
  speed: number;
  pause: number;
  range: number;
  startDir: 1 | -1;
}

export interface WatchArcherDef {
  id: string;
  x: number;
  y: number; // perched y
  minX: number;
  maxX: number;
  beamY: number;
  radius: number;
  period: number;
  phase: number;
}

export interface CoinDef {
  id: string;
  x: number;
  y: number;
}

export interface TipDef {
  id: string;
  x: number;
  text: string;
}

export interface StageData {
  id: number; // 1..12
  title: string;
  subtitle: string;
  scripture: string;
  timeOfDay: TimeOfDay;
  worldW: number;
  groundY: number;
  spawnX: number;
  spawnY: number;
  checkpointX?: number;
  checkpointY?: number;
  goalX: number;
  goalY: number;
  goalKind: 'gate' | 'sycamore';
  platforms: PlatformDef[];
  climbables: ClimbableDef[];
  awnings: AwningDef[];
  hides: HideSpotDef[];
  guards: RomanGuardDef[];
  archers: WatchArcherDef[];
  coins: CoinDef[];
  tips: TipDef[];
  hasCrowd?: boolean;
  hasJesus?: boolean;
}

export type StorySceneKey =
  | 'climb_tree'
  | 'jesus_stops'
  | 'calls_name'
  | 'descend_joy'
  | 'restitution'
  | 'salvation';

export interface StoryPage {
  scene: StorySceneKey;
  verse: string;
  text: string;
}

export type GamepadTheme = 'xbox' | 'playstation' | 'nintendo';

export interface StoneProjectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
}

export interface SoundRipple {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  radius: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  size: number;
  color: string;
  gravity: number;
}

export interface PlayerState {
  x: number;
  y: number; // feet position
  vx: number;
  vy: number;
  facing: 1 | -1;
  grounded: boolean;
  climbing: boolean;
  crouching: boolean;
  coyoteTimer: number;
  jumpBuffer: number;
  hiddenIn: HideSpotDef | null;
  nearbyHide: HideSpotDef | null;
  walkPhase: number;
  stepTimer: number;
  bounceFlash: number;
  dashTimer: number;
  dashCooldown: number;
  stoneCooldown: number;
  landSquash: number;
  throwAnim: number;
  stealthState: StealthState;
}

export type GuardAIState = 'patrol' | 'pause' | 'investigate' | 'suspicious' | 'alert';

export interface GuardRuntime extends RomanGuardDef {
  x: number;
  y: number;
  dir: 1 | -1;
  state: GuardAIState;
  pauseTimer: number;
  suspicion: number; // 0..1
  alertTimer: number;
  investigateX: number | null;
  investigateTimer: number;
  walkPhase: number;
  sawPlayer: boolean;
}

export interface ArcherRuntime extends WatchArcherDef {
  beamX: number;
  suspicion: number;
  alerting: boolean;
}

export interface FloatingPop {
  x: number;
  y: number;
  text: string;
  age: number;
  maxAge: number;
  color: string;
}

export interface StageClearRecord {
  cleared: boolean;
  bestTime: number | null;
  bestCoins: number;
  totalCoins: number;
  fewestAlerts: number | null;
}

export interface SavedProgress {
  highestUnlocked: number; // 1..12
  stages: Record<number, StageClearRecord>;
}

export interface InputState {
  // Keyboard
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  crouch: boolean;
  // Touch / On-screen Gamepad
  padUp: boolean;
  padDown: boolean;
  padLeft: boolean;
  padRight: boolean;
  padCrouch: boolean;
  // Physical Gamepad API
  gpUp: boolean;
  gpDown: boolean;
  gpLeft: boolean;
  gpRight: boolean;
  gpCrouch: boolean;
  lookX: number; // -1..1 Right Stick horizontal camera scroll-look
  lookY: number; // -1..1 Right Stick vertical camera scroll-look
  // Edge-triggered queues
  jumpQueued: boolean;
  jumpHeld: boolean;
  actQueued: boolean;
  throwQueued: boolean;
  dashQueued: boolean;
}

export interface GameRuntime {
  mode: GameMode;
  stageIndex: number; // 0..11
  time: number;
  elapsed: number;
  camX: number;
  camY: number;
  checkpointReached: boolean;
  caughtCount: number;
  caughtTimer: number;
  player: PlayerState;
  guards: GuardRuntime[];
  archers: ArcherRuntime[];
  stones: StoneProjectile[];
  ripples: SoundRipple[];
  particles: Particle[];
  collectedCoins: Set<string>;
  seenTips: Set<string>;
  pops: FloatingPop[];
  bannerText: string | null;
  bannerKind: 'tip' | 'checkpoint' | 'caught' | 'scripture';
  bannerTimer: number;
  storyIndex: number;
  storyPageAge: number;
  reduceMotion: boolean;
  showTips: boolean;
  difficulty: 'story' | 'normal' | 'master';
  shakeTimer: number;
}

export interface HudSnapshot {
  mode: GameMode;
  stageId: number;
  stageTitle: string;
  stageSubtitle: string;
  stageScripture: string;
  stealthState: StealthState;
  progressPct: number;
  coins: number;
  totalCoins: number;
  elapsed: number;
  caughtCount: number;
  bannerText: string | null;
  bannerKind: 'tip' | 'checkpoint' | 'caught' | 'scripture';
  nearPrompt: string | null;
  isHidden: boolean;
  isCrouching: boolean;
  isClimbing: boolean;
  stoneReady: boolean;
  dashReady: boolean;
  storyIndex: number;
  storyVerse: string;
  storyText: string;
}
