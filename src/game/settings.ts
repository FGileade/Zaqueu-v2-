export type DifficultyMode = 'story' | 'normal' | 'master';
export type ScreenFilterMode = 'crisp' | 'crt' | 'warm';

export interface PlayerSettings {
  sfxEnabled: boolean;
  sfxVolume: number; // 0..100
  musicEnabled: boolean;
  musicVolume: number; // 0..100
  menuSounds: boolean;
  rumbleEnabled: boolean;
  screenFilter: ScreenFilterMode;
  showTips: boolean;
  showHudBar: boolean;
  reduceMotion: boolean;
  difficulty: DifficultyMode;
}

const SETTINGS_STORAGE_KEY = 'zaqueu_console_settings_v1';
const PROGRESS_STORAGE_KEY = 'zaqueu_jerico_progress_v1';

export function getDefaultSettings(): PlayerSettings {
  const prefersReduced =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  return {
    sfxEnabled: true,
    sfxVolume: 85,
    musicEnabled: true,
    musicVolume: 70,
    menuSounds: true,
    rumbleEnabled: true,
    screenFilter: 'crisp',
    showTips: true,
    showHudBar: true,
    reduceMotion: prefersReduced,
    difficulty: 'normal',
  };
}

export function loadPlayerSettings(): PlayerSettings {
  const defaults = getDefaultSettings();
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PlayerSettings>;
    return {
      sfxEnabled: typeof parsed.sfxEnabled === 'boolean' ? parsed.sfxEnabled : defaults.sfxEnabled,
      sfxVolume: clampVolume(parsed.sfxVolume, defaults.sfxVolume),
      musicEnabled:
        typeof parsed.musicEnabled === 'boolean' ? parsed.musicEnabled : defaults.musicEnabled,
      musicVolume: clampVolume(parsed.musicVolume, defaults.musicVolume),
      menuSounds: typeof parsed.menuSounds === 'boolean' ? parsed.menuSounds : defaults.menuSounds,
      rumbleEnabled:
        typeof parsed.rumbleEnabled === 'boolean' ? parsed.rumbleEnabled : defaults.rumbleEnabled,
      screenFilter:
        parsed.screenFilter === 'crisp' ||
        parsed.screenFilter === 'crt' ||
        parsed.screenFilter === 'warm'
          ? parsed.screenFilter
          : defaults.screenFilter,
      showTips: typeof parsed.showTips === 'boolean' ? parsed.showTips : defaults.showTips,
      showHudBar: typeof parsed.showHudBar === 'boolean' ? parsed.showHudBar : defaults.showHudBar,
      reduceMotion:
        typeof parsed.reduceMotion === 'boolean' ? parsed.reduceMotion : defaults.reduceMotion,
      difficulty:
        parsed.difficulty === 'story' ||
        parsed.difficulty === 'normal' ||
        parsed.difficulty === 'master'
          ? parsed.difficulty
          : defaults.difficulty,
    };
  } catch {
    return defaults;
  }
}

export function savePlayerSettings(settings: PlayerSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetSavedProgress(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
    window.dispatchEvent(new Event('zaqueu:reset'));
  } catch {
    // Ignore storage errors
  }
}

function clampVolume(val: unknown, fallback: number): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return fallback;
  return Math.max(0, Math.min(100, Math.round(val)));
}
