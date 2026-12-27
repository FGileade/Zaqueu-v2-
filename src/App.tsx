import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  Coins,
  Eye,
  EyeOff,
  Grid,
  Mountain,
  RotateCcw,
  Shield,
  Timer,
  Trophy,
} from 'lucide-react';
import {
  PS5ControlCenter,
  PS5HomeHub,
  PS5SettingsMenu,
  SETTINGS_CATEGORIES,
  SETTINGS_ROW_COUNTS,
  type SettingsCategoryId,
} from './components/ConsoleOverlays';
import {
  ConsoleShell,
  EMPTY_PRESSED_BUTTONS,
  type ConsoleButtonId,
  type PressedButtonsState,
} from './components/ConsoleShell';
import { EntryGate } from './components/EntryGate';
import { OfflineIndicator, openInstaller } from './components/PWAInstallButton';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, iniciarLogin, ssoPronto } from './sso';
import { activeSlot, listSlots, loadSlot, saveToSlot } from './cloudSave';
import {
  abrirCarregar, abrirSalvar, abrirSuporte, iniciarTela, iniciarVoltar, irParaPlataforma, jogoInstalado,
} from './gileade';
import { gameAudio } from './game/audio';
import { CONSOLE_OS_THEMES } from './game/consoleTheme';
import { GamepadController } from './game/gamepad';
import {
  CH,
  countTotalMedals,
  CW,
  evaluateRunMedals,
  getStageMedals,
  JESUS_ENCOUNTER_PAGES,
  loadProgress,
  STAGES,
} from './game/levels';
import {
  advanceStory,
  applyRuntimeSettings,
  buildHudSnapshot,
  createInitialRuntime,
  createInputState,
  loadStage,
  stepGame,
} from './game/platformEngine';
import { PlatformRenderer } from './game/platformRenderer';
import {
  getDefaultSettings,
  loadPlayerSettings,
  resetSavedProgress,
  savePlayerSettings,
  type DifficultyMode,
  type PlayerSettings,
  type ScreenFilterMode,
} from './game/settings';
import { ensureSpritesLoaded } from './game/sprites';
import { ensureTilesetsLoaded } from './game/tilesets';
import { useAppUpdater } from './hooks/useAppUpdater';
import type {
  GameMode,
  GamepadTheme,
  GameRuntime,
  HudSnapshot,
  SavedProgress,
  StealthState,
} from './game/types';

const THEME_STORAGE_KEY = 'zaqueu_gamepad_theme_v1';
const THEME_VERSION_KEY = 'zaqueu_gamepad_theme_v';

function loadSavedTheme(): GamepadTheme {
  if (typeof window === 'undefined') return 'xbox';
  try {
    // Padrão Xbox: quem já jogava passa uma vez; a escolha feita depois é respeitada.
    if (window.localStorage.getItem(THEME_VERSION_KEY) !== '2') {
      window.localStorage.setItem(THEME_STORAGE_KEY, 'xbox');
      window.localStorage.setItem(THEME_VERSION_KEY, '2');
    }
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'nintendo' || raw === 'playstation' || raw === 'xbox') {
      return raw;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'xbox';
}

function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

const STEALTH_META: Record<
  StealthState,
  { label: string; color: string; Icon: React.FC<{ className?: string }> }
> = {
  HIDDEN: { label: 'Escondido', color: 'text-[#74dc9b]', Icon: EyeOff },
  ROOFTOP: { label: 'Telhado', color: 'text-[#89c9f0]', Icon: Mountain },
  SNEAK: { label: 'Agachado', color: 'text-[#e8c674]', Icon: Shield },
  VISIBLE: { label: 'Visível', color: 'text-[#d9cbb8]', Icon: Eye },
  ALERT: { label: 'Alerta', color: 'text-[#ff7066]', Icon: AlertTriangle },
};

type MenuAction = 'up' | 'down' | 'left' | 'right' | 'confirm' | 'back';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<PlatformRenderer | null>(null);
  const runtimeRef = useRef<GameRuntime | null>(null);
  const inputRef = useRef(createInputState());
  const keyJumpHeldRef = useRef(false);
  const touchJumpHeldRef = useRef(false);
  const gamepadRef = useRef<GamepadController | null>(null);

  const [settings, setSettings] = useState<PlayerSettings>(() => loadPlayerSettings());
  const settingsRef = useRef<PlayerSettings>(settings);
  settingsRef.current = settings;

  if (!runtimeRef.current) {
    const initial = createInitialRuntime(settings.reduceMotion);
    applyRuntimeSettings(initial, {
      reduceMotion: settings.reduceMotion,
      showTips: settings.showTips,
      difficulty: settings.difficulty,
    });
    runtimeRef.current = initial;
  }

  const [hud, setHud] = useState<HudSnapshot>(() => buildHudSnapshot(runtimeRef.current!));
  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());
  const [gamepadTheme, setGamepadTheme] = useState<GamepadTheme>(() => loadSavedTheme());
  const [gamepadName, setGamepadName] = useState<string | null>(null);
  const [pressedButtons, setPressedButtons] = useState<PressedButtonsState>(EMPTY_PRESSED_BUTTONS);
  const keyPressedRef = useRef<PressedButtonsState>({ ...EMPTY_PRESSED_BUTTONS });
  const gpPressedRef = useRef<PressedButtonsState>({ ...EMPTY_PRESSED_BUTTONS });
  const pulsePressedRef = useRef<PressedButtonsState>({ ...EMPTY_PRESSED_BUTTONS });
  const lastMergedPressedRef = useRef<PressedButtonsState>({ ...EMPTY_PRESSED_BUTTONS });
  const pulseTimersRef = useRef<Partial<Record<ConsoleButtonId, number>>>({});

  const syncPressedButtons = useCallback(() => {
    const k = keyPressedRef.current;
    const g = gpPressedRef.current;
    const p = pulsePressedRef.current;
    const prev = lastMergedPressedRef.current;
    let changed = false;
    const next = { ...prev };

    (Object.keys(EMPTY_PRESSED_BUTTONS) as ConsoleButtonId[]).forEach((id) => {
      const val = Boolean(k[id] || g[id] || p[id]);
      if (prev[id] !== val) {
        next[id] = val;
        changed = true;
      }
    });

    if (changed) {
      lastMergedPressedRef.current = next;
      setPressedButtons(next);
    }
  }, []);

  const pulseConsoleButton = useCallback(
    (id: ConsoleButtonId, durationMs = 145) => {
      pulsePressedRef.current[id] = true;
      syncPressedButtons();
      const existing = pulseTimersRef.current[id];
      if (existing != null) {
        window.clearTimeout(existing);
      }
      pulseTimersRef.current[id] = window.setTimeout(() => {
        pulsePressedRef.current[id] = false;
        delete pulseTimersRef.current[id];
        syncPressedButtons();
      }, durationMs);
    },
    [syncPressedButtons]
  );

  useEffect(() => {
    return () => {
      Object.values(pulseTimersRef.current).forEach((t) => {
        if (t != null) window.clearTimeout(t);
      });
    };
  }, []);

  // PS5 Console Navigation Focus States
  const [homeFocus, setHomeFocus] = useState(0);
  const [pauseFocus, setPauseFocus] = useState(0);
  // Entrada padrão Gileade: Login ou Jogar como convidado (escolha vale nesta aba).
  const [entryOpen, setEntryOpen] = useState(false);
  const [entryFocus, setEntryFocus] = useState(0);
  const entryOpenRef = useRef(false);
  entryOpenRef.current = entryOpen;
  const [accountName, setAccountName] = useState<string | null>(null);
  useEffect(() => {
    let stop: (() => void) | undefined;
    let alive = true;
    void Promise.all([auth.authStateReady(), ssoPronto]).then(() => {
      if (!alive) return;
      stop = onAuthStateChanged(auth, (user) => {
        setAccountName(user ? user.displayName || user.email || 'Gileade Games' : null);
        setEntryOpen(!user && sessionStorage.getItem('gge_entrada') !== 'convidado');
      });
    });
    return () => {
      alive = false;
      stop?.();
    };
  }, []);
  const chooseGuest = useCallback(() => {
    sessionStorage.setItem('gge_entrada', 'convidado');
    gameAudio.play('ui');
    setEntryOpen(false);
  }, []);
  const chooseLogin = useCallback(() => {
    void iniciarLogin();
  }, []);
  const [stageFocus, setStageFocus] = useState(0);
  const [settingsCategory, setSettingsCategory] = useState<SettingsCategoryId>('audio');
  const [settingsRow, setSettingsRow] = useState(0);
  const [settingsPane, setSettingsPane] = useState<'rail' | 'panel'>('panel');
  const [confirmResetArmed, setConfirmResetArmed] = useState(false);
  const [rumbleTested, setRumbleTested] = useState(false);
  const updater = useAppUpdater();

  useEffect(() => {
    if (!updater.justUpdated) return;
    const t = window.setTimeout(() => updater.dismissToast(), 5000);
    return () => window.clearTimeout(t);
  }, [updater.justUpdated, updater.dismissToast]);
  const settingsReturnModeRef = useRef<GameMode>('TITLE');
  const stageReturnModeRef = useRef<GameMode>('TITLE');
  const pauseReturnModeRef = useRef<GameMode>('PLAYING');
  const stageCardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const syncHudNow = useCallback(() => {
    if (!runtimeRef.current) return;
    setHud(buildHudSnapshot(runtimeRef.current));
  }, []);

  const refreshProgress = useCallback(() => {
    setProgress(loadProgress());
  }, []);

  // Progresso trazido da nuvem
  useEffect(() => {
    window.addEventListener('zaqueu:progress', refreshProgress);
    return () => window.removeEventListener('zaqueu:progress', refreshProgress);
  }, [refreshProgress]);

  // Keep Audio engine & Simulation runtime synced with PlayerSettings
  useEffect(() => {
    savePlayerSettings(settings);
    gameAudio.applySettings({
      sfxEnabled: settings.sfxEnabled,
      sfxVolume: settings.sfxVolume,
      musicEnabled: settings.musicEnabled,
      musicVolume: settings.musicVolume,
      menuSounds: settings.menuSounds,
    });
    if (runtimeRef.current) {
      applyRuntimeSettings(runtimeRef.current, {
        reduceMotion: settings.reduceMotion,
        showTips: settings.showTips,
        difficulty: settings.difficulty,
      });
    }
  }, [settings]);

  const updateSettings = useCallback((patch: Partial<PlayerSettings>) => {
    gameAudio.unlock();
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleThemeChange = useCallback((next: GamepadTheme) => {
    setGamepadTheme(next);
    gameAudio.unlock();
    gameAudio.play('ui');
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage write errors
      }
    }
  }, []);

  // Compute recommended next stage index from saved progress
  const nextStageIndex = React.useMemo(() => {
    for (let i = 0; i < STAGES.length; i++) {
      if (!progress.stages[STAGES[i].id]?.cleared) {
        return i;
      }
    }
    return STAGES.length - 1;
  }, [progress]);

  const startStage = useCallback(
    (index: number) => {
      const state = runtimeRef.current;
      if (!state) return;
      gameAudio.unlock();
      gameAudio.play('ui');
      loadStage(state, index, true);
      applyRuntimeSettings(state, {
        reduceMotion: settingsRef.current.reduceMotion,
        showTips: settingsRef.current.showTips,
        difficulty: settingsRef.current.difficulty,
      });
      syncHudNow();
    },
    [syncHudNow]
  );

  const openHomeHub = useCallback(() => {
    const state = runtimeRef.current;
    if (!state) return;
    gameAudio.unlock();
    gameAudio.play('navBack');
    state.mode = 'TITLE';
    setHomeFocus(0);
    refreshProgress();
    syncHudNow();
  }, [refreshProgress, syncHudNow]);

  const openStageSelect = useCallback(() => {
    const state = runtimeRef.current;
    if (!state) return;
    gameAudio.unlock();
    if (state.mode === 'STAGE_SELECT') {
      gameAudio.play('navBack');
      state.mode = stageReturnModeRef.current;
    } else {
      gameAudio.play('ui');
      stageReturnModeRef.current =
        state.mode === 'TITLE' || state.mode === 'PAUSED' ? state.mode : 'PLAYING';
      setStageFocus(state.mode === 'TITLE' ? nextStageIndex : state.stageIndex);
      state.mode = 'STAGE_SELECT';
    }
    refreshProgress();
    syncHudNow();
  }, [nextStageIndex, refreshProgress, syncHudNow]);

  const openSettings = useCallback(() => {
    const state = runtimeRef.current;
    if (!state) return;
    gameAudio.unlock();
    setConfirmResetArmed(false);
    setRumbleTested(false);
    if (state.mode === 'SETTINGS') {
      gameAudio.play('navBack');
      state.mode = settingsReturnModeRef.current;
    } else {
      gameAudio.play('ui');
      settingsReturnModeRef.current =
        state.mode === 'PLAYING' ? 'PAUSED' : state.mode === 'STAGE_SELECT' ? 'TITLE' : state.mode;
      setSettingsPane('panel');
      setSettingsRow(0);
      state.mode = 'SETTINGS';
    }
    syncHudNow();
  }, [syncHudNow]);

  const closeSettings = useCallback(() => {
    const state = runtimeRef.current;
    if (!state || state.mode !== 'SETTINGS') return;
    gameAudio.play('navBack');
    setConfirmResetArmed(false);
    state.mode = settingsReturnModeRef.current;
    syncHudNow();
  }, [syncHudNow]);

  const togglePause = useCallback(() => {
    const state = runtimeRef.current;
    if (!state) return;
    gameAudio.unlock();
    if (state.mode === 'SETTINGS') {
      closeSettings();
      return;
    }
    if (state.mode === 'STAGE_SELECT') {
      gameAudio.play('navBack');
      state.mode = stageReturnModeRef.current;
      syncHudNow();
      return;
    }
    if (state.mode === 'PLAYING' || state.mode === 'TITLE') {
      pauseReturnModeRef.current = state.mode;
      state.mode = 'PAUSED';
      setPauseFocus(0);
      gameAudio.play('ui');
      syncHudNow();
    } else if (state.mode === 'PAUSED') {
      state.mode = pauseReturnModeRef.current;
      gameAudio.play('navBack');
      syncHudNow();
    }
  }, [closeSettings, syncHudNow]);

  const restartCurrentStage = useCallback(() => {
    const state = runtimeRef.current;
    if (!state) return;
    gameAudio.unlock();
    gameAudio.play('ui');
    loadStage(state, state.stageIndex, true);
    applyRuntimeSettings(state, {
      reduceMotion: settingsRef.current.reduceMotion,
      showTips: settingsRef.current.showTips,
      difficulty: settingsRef.current.difficulty,
    });
    syncHudNow();
  }, [syncHudNow]);

  const handleAdvanceStory = useCallback(() => {
    const state = runtimeRef.current;
    if (!state) return;
    gameAudio.unlock();
    advanceStory(state);
    refreshProgress();
    syncHudNow();
  }, [refreshProgress, syncHudNow]);

  const handleSave = useCallback(() => {
    gameAudio.unlock();
    abrirSalvar({
      conta: Boolean(auth.currentUser),
      listar: listSlots,
      slotEmUso: activeSlot,
      gravar: saveToSlot,
      nota: 'O save guarda as fases concluídas. A fase em andamento recomeça do início.',
      aoContinuar: () => {
        if (runtimeRef.current?.mode === 'PAUSED') togglePause();
      },
      aoSair: openHomeHub,
      aoEntrar: chooseLogin,
    });
  }, [chooseLogin, openHomeHub, togglePause]);

  const handleLoad = useCallback(() => {
    if (!auth.currentUser) return handleSave(); // convidado: convite para entrar
    abrirCarregar({ listar: listSlots, carregar: loadSlot, aoCarregar: openHomeHub });
  }, [handleSave, openHomeHub]);

  const handleAccount = useCallback(() => {
    if (!auth.currentUser) return chooseLogin();
    sessionStorage.removeItem('gge_entrada');
    openHomeHub();
    void signOut(auth);
  }, [chooseLogin, openHomeHub]);

  const handleTestRumble = useCallback(() => {
    gameAudio.unlock();
    gameAudio.play('ui');
    gamepadRef.current?.rumble(180, 0.55, 0.75);
    setRumbleTested(true);
    window.setTimeout(() => setRumbleTested(false), 1800);
  }, []);

  const handleRestoreDefaults = useCallback(() => {
    gameAudio.unlock();
    gameAudio.play('ui');
    setConfirmResetArmed(false);
    setSettings(getDefaultSettings());
  }, []);

  const handleRequestClearProgress = useCallback(() => {
    gameAudio.unlock();
    if (!confirmResetArmed) {
      gameAudio.play('navMove');
      setConfirmResetArmed(true);
      return;
    }
    gameAudio.play('navBack');
    resetSavedProgress();
    setConfirmResetArmed(false);
    refreshProgress();
  }, [confirmResetArmed, refreshProgress]);

  const handleCycleFilter = useCallback(() => {
    const order: ScreenFilterMode[] = ['crisp', 'crt', 'warm'];
    gameAudio.unlock();
    gameAudio.play('navMove');
    setSettings((prev) => {
      const next = order[(order.indexOf(prev.screenFilter) + 1) % order.length];
      return { ...prev, screenFilter: next };
    });
  }, []);

  // Unified PS5 Menu Navigation Controller (Keyboard + Gamepad + Handheld D-Pad)
  const menuNavRef = useRef<(action: MenuAction) => void>(() => {});
  menuNavRef.current = (action: MenuAction) => {
    const state = runtimeRef.current;
    if (entryOpenRef.current) {
      if (action === 'confirm') {
        if (entryFocus === 0) chooseLogin();
        else chooseGuest();
      } else if (action !== 'back') {
        gameAudio.play('navMove');
        setEntryFocus((prev) => (prev + 1) % 2);
      }
      return;
    }
    if (!state || state.mode === 'PLAYING') return;
    gameAudio.unlock();

    if (state.mode === 'TITLE') {
      if (action === 'left' || action === 'up') {
        gameAudio.play('navMove');
        setHomeFocus((prev) => (prev + 2) % 3);
      } else if (action === 'right' || action === 'down') {
        gameAudio.play('navMove');
        setHomeFocus((prev) => (prev + 1) % 3);
      } else if (action === 'confirm') {
        if (homeFocus === 0) startStage(nextStageIndex);
        else if (homeFocus === 1) openStageSelect();
        else openSettings();
      }
      return;
    }

    if (state.mode === 'PAUSED') {
      if (action === 'left') {
        gameAudio.play('navMove');
        setPauseFocus((prev) => (prev + 5) % 6);
      } else if (action === 'right') {
        gameAudio.play('navMove');
        setPauseFocus((prev) => (prev + 1) % 6);
      } else if (action === 'back') {
        togglePause();
      } else if (action === 'confirm') {
        if (pauseFocus === 0) togglePause();
        else if (pauseFocus === 1) restartCurrentStage();
        else if (pauseFocus === 2) openStageSelect();
        else if (pauseFocus === 3) openSettings();
        else if (pauseFocus === 4) openHomeHub();
        else handleSave();
      }
      return;
    }

    if (state.mode === 'STAGE_SELECT') {
      const cols = typeof window !== 'undefined' && window.innerWidth < 640 ? 2 : 3;
      if (action === 'left') {
        gameAudio.play('navMove');
        setStageFocus((prev) => (prev + STAGES.length - 1) % STAGES.length);
      } else if (action === 'right') {
        gameAudio.play('navMove');
        setStageFocus((prev) => (prev + 1) % STAGES.length);
      } else if (action === 'up') {
        gameAudio.play('navMove');
        setStageFocus((prev) => (prev + STAGES.length - cols) % STAGES.length);
      } else if (action === 'down') {
        gameAudio.play('navMove');
        setStageFocus((prev) => (prev + cols) % STAGES.length);
      } else if (action === 'confirm') {
        startStage(stageFocus);
      } else if (action === 'back') {
        gameAudio.play('navBack');
        state.mode = stageReturnModeRef.current;
        syncHudNow();
      }
      return;
    }

    if (state.mode === 'SETTINGS') {
      const catIndex = SETTINGS_CATEGORIES.findIndex((c) => c.id === settingsCategory);
      const maxRows = SETTINGS_ROW_COUNTS[settingsCategory];

      if (action === 'back') {
        if (confirmResetArmed) {
          setConfirmResetArmed(false);
          gameAudio.play('navBack');
        } else {
          closeSettings();
        }
        return;
      }

      if (settingsPane === 'rail') {
        if (action === 'up') {
          const next = SETTINGS_CATEGORIES[(catIndex + SETTINGS_CATEGORIES.length - 1) % SETTINGS_CATEGORIES.length];
          setSettingsCategory(next.id);
          setSettingsRow(0);
          setConfirmResetArmed(false);
          gameAudio.play('navMove');
        } else if (action === 'down') {
          const next = SETTINGS_CATEGORIES[(catIndex + 1) % SETTINGS_CATEGORIES.length];
          setSettingsCategory(next.id);
          setSettingsRow(0);
          setConfirmResetArmed(false);
          gameAudio.play('navMove');
        } else if (action === 'right' || action === 'confirm') {
          setSettingsPane('panel');
          gameAudio.play('navMove');
        }
        return;
      }

      // settingsPane === 'panel'
      if (action === 'up') {
        setSettingsRow((prev) => (prev + maxRows - 1) % maxRows);
        setConfirmResetArmed(false);
        gameAudio.play('navMove');
        return;
      }
      if (action === 'down') {
        setSettingsRow((prev) => (prev + 1) % maxRows);
        setConfirmResetArmed(false);
        gameAudio.play('navMove');
        return;
      }

      const delta = action === 'left' ? -1 : action === 'right' ? 1 : 0;

      // Left on a non-slider/selector row moves focus to category rail cleanly
      if (settingsCategory === 'audio') {
        if (settingsRow === 0 && action === 'confirm') {
          updateSettings({ sfxEnabled: !settings.sfxEnabled });
          gameAudio.play('ui');
        } else if (settingsRow === 1 && delta !== 0) {
          const next = Math.max(0, Math.min(100, settings.sfxVolume + delta * 10));
          updateSettings({ sfxVolume: next, sfxEnabled: next > 0 });
          gameAudio.play('navMove');
        } else if (settingsRow === 2 && action === 'confirm') {
          updateSettings({ musicEnabled: !settings.musicEnabled });
          gameAudio.play('ui');
        } else if (settingsRow === 3 && delta !== 0) {
          const next = Math.max(0, Math.min(100, settings.musicVolume + delta * 10));
          updateSettings({ musicVolume: next, musicEnabled: next > 0 });
          gameAudio.play('navMove');
        } else if (settingsRow === 4 && action === 'confirm') {
          updateSettings({ menuSounds: !settings.menuSounds });
        } else if (action === 'left') {
          setSettingsPane('rail');
          gameAudio.play('navMove');
        }
        return;
      }

      if (settingsCategory === 'controls') {
        const themes: GamepadTheme[] = ['playstation', 'xbox', 'nintendo'];
        if (settingsRow === 0 && (delta !== 0 || action === 'confirm')) {
          const step = delta === 0 ? 1 : delta;
          const next = themes[(themes.indexOf(gamepadTheme) + themes.length + step) % themes.length];
          handleThemeChange(next);
        } else if (settingsRow === 1 && action === 'confirm') {
          updateSettings({ rumbleEnabled: !settings.rumbleEnabled });
          gameAudio.play('ui');
        } else if (settingsRow === 2 && action === 'confirm') {
          handleTestRumble();
        } else if (action === 'left') {
          setSettingsPane('rail');
          gameAudio.play('navMove');
        }
        return;
      }

      if (settingsCategory === 'display') {
        const filters: ScreenFilterMode[] = ['crisp', 'crt', 'warm'];
        if (settingsRow === 0 && (delta !== 0 || action === 'confirm')) {
          const step = delta === 0 ? 1 : delta;
          const next = filters[(filters.indexOf(settings.screenFilter) + filters.length + step) % filters.length];
          updateSettings({ screenFilter: next });
          gameAudio.play('navMove');
        } else if (settingsRow === 1 && action === 'confirm') {
          updateSettings({ showTips: !settings.showTips });
          gameAudio.play('ui');
        } else if (settingsRow === 2 && action === 'confirm') {
          updateSettings({ showHudBar: !settings.showHudBar });
          gameAudio.play('ui');
        } else if (settingsRow === 3 && action === 'confirm') {
          updateSettings({ reduceMotion: !settings.reduceMotion });
          gameAudio.play('ui');
        } else if (action === 'left') {
          setSettingsPane('rail');
          gameAudio.play('navMove');
        }
        return;
      }

      if (settingsCategory === 'gameplay') {
        const diffs: DifficultyMode[] = ['story', 'normal', 'master'];
        if (settingsRow === 0 && (delta !== 0 || action === 'confirm')) {
          const step = delta === 0 ? 1 : delta;
          const next = diffs[(diffs.indexOf(settings.difficulty) + diffs.length + step) % diffs.length];
          updateSettings({ difficulty: next });
          gameAudio.play('navMove');
        } else if (settingsRow === 1 && action === 'confirm') {
          handleRestoreDefaults();
        } else if (settingsRow === 2 && action === 'confirm') {
          handleRequestClearProgress();
        } else if (settingsRow === 3 && action === 'confirm') {
          handleAccount();
        } else if (settingsRow === 4 && action === 'confirm') {
          handleLoad();
        } else if (settingsRow === 5 && action === 'confirm') {
          if (!jogoInstalado()) openInstaller();
        } else if (settingsRow === 6 && action === 'confirm') {
          abrirSuporte('o Zaqueu');
        } else if (action === 'left') {
          setSettingsPane('rail');
          gameAudio.play('navMove');
        }
        return;
      }

      if (settingsCategory === 'updates') {
        if (settingsRow === 0 && action === 'confirm') {
          void updater.checkForUpdates();
        } else if (action === 'left') {
          setSettingsPane('rail');
          gameAudio.play('navMove');
        }
      }
      return;
    }

    if (state.mode === 'STAGE_CLEAR') {
      if (action === 'confirm') {
        if (state.stageIndex + 1 < STAGES.length) startStage(state.stageIndex + 1);
        else openStageSelect();
      } else if (action === 'back') {
        openStageSelect();
      }
      return;
    }

    if (state.mode === 'STORY') {
      if (action === 'confirm') handleAdvanceStory();
      return;
    }

    if (state.mode === 'VICTORY') {
      if (action === 'confirm' || action === 'back') openStageSelect();
    }
  };

  const handlePrimaryJumpDown = useCallback(() => {
    const state = runtimeRef.current;
    if (!state) return;
    gameAudio.unlock();

    if (state.mode !== 'PLAYING') {
      menuNavRef.current('confirm');
      return;
    }
    inputRef.current.jumpQueued = true;
    touchJumpHeldRef.current = true;
  }, []);

  const handlePrimaryJumpUp = useCallback(() => {
    touchJumpHeldRef.current = false;
  }, []);

  const handleHidePress = useCallback(() => {
    const state = runtimeRef.current;
    if (!state) return;
    gameAudio.unlock();
    if (state.mode === 'STORY') {
      handleAdvanceStory();
      return;
    }
    if (state.mode === 'PLAYING') {
      inputRef.current.actQueued = true;
    }
  }, [handleAdvanceStory]);

  const handleThrowStonePress = useCallback(() => {
    const state = runtimeRef.current;
    if (!state) return;
    gameAudio.unlock();
    if (state.mode === 'PLAYING') {
      inputRef.current.throwQueued = true;
    }
  }, []);

  const handleDashPress = useCallback(() => {
    const state = runtimeRef.current;
    if (!state) return;
    gameAudio.unlock();
    if (state.mode === 'PLAYING') {
      inputRef.current.dashQueued = true;
    }
  }, []);

  // Viewport scroll lock: block outer page scroll/wheel/pull-to-refresh while preserving internal .scroll-region scrolling
  useEffect(() => {
    const preventOuterTouchMove = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('.scroll-region')) {
        return;
      }
      e.preventDefault();
    };
    const preventOuterWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('.scroll-region')) {
        return;
      }
      e.preventDefault();
    };
    const resetViewportScroll = () => {
      if (window.scrollX !== 0 || window.scrollY !== 0) {
        window.scrollTo(0, 0);
      }
    };

    document.addEventListener('touchmove', preventOuterTouchMove, { passive: false });
    document.addEventListener('wheel', preventOuterWheel, { passive: false });
    window.addEventListener('scroll', resetViewportScroll, { passive: true });
    window.addEventListener('resize', resetViewportScroll);
    window.addEventListener('orientationchange', resetViewportScroll);
    return () => {
      document.removeEventListener('touchmove', preventOuterTouchMove);
      document.removeEventListener('wheel', preventOuterWheel);
      window.removeEventListener('scroll', resetViewportScroll);
      window.removeEventListener('resize', resetViewportScroll);
      window.removeEventListener('orientationchange', resetViewportScroll);
    };
  }, []);

  // Padrão Gileade Games: tela cheia, controle e botão voltar olham para o estado atual.
  const shellRef = useRef({ pause: () => {}, back: () => false as boolean });
  shellRef.current = {
    pause: () => {
      if (runtimeRef.current?.mode === 'PLAYING') togglePause();
    },
    back: () => {
      const mode = runtimeRef.current?.mode;
      if (entryOpen || !mode || mode === 'TITLE') return false;
      if (mode === 'PLAYING') togglePause();
      else if (mode === 'STORY') openHomeHub();
      else menuNavRef.current('back');
      return true;
    },
  };
  useEffect(() => {
    iniciarTela({
      pausar: () => shellRef.current.pause(),
      pausado: () => runtimeRef.current?.mode === 'PAUSED',
    });
    return iniciarVoltar(() => shellRef.current.back());
  }, []);

  // Auto-scroll focused stage card into view when navigating Stage Select with Gamepad / D-Pad / Keyboard
  useEffect(() => {
    if (hud.mode !== 'STAGE_SELECT') return;
    const card = stageCardRefs.current[stageFocus];
    card?.scrollIntoView({
      block: 'nearest',
      behavior: settings.reduceMotion ? 'auto' : 'smooth',
    });
  }, [hud.mode, stageFocus, settings.reduceMotion]);

  // Sync Jericho soundtrack mood with current game mode & stage
  useEffect(() => {
    if (
      hud.mode === 'STORY' ||
      hud.mode === 'VICTORY' ||
      (hud.mode === 'PLAYING' && hud.stageId === 12)
    ) {
      gameAudio.setMusicMood('sanctuary');
    } else if (
      hud.mode === 'PLAYING' ||
      hud.mode === 'PAUSED' ||
      hud.mode === 'STAGE_CLEAR'
    ) {
      gameAudio.setMusicMood('explore');
    } else {
      gameAudio.setMusicMood('title');
    }
  }, [hud.mode, hud.stageId]);

  // Keyboard bindings (Gameplay + PS5 Console Menu Navigation)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const state = runtimeRef.current;
      if (!state) return;
      const inp = inputRef.current;
      const key = e.key;

      if (
        [
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
          ' ',
          'Spacebar',
          'PageUp',
          'PageDown',
          'Home',
          'End',
        ].includes(key)
      ) {
        e.preventDefault();
      }

      gameAudio.unlock();

      if (state.mode !== 'PLAYING') {
        if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
          pulseConsoleButton('left', 120);
          menuNavRef.current('left');
        } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
          pulseConsoleButton('right', 120);
          menuNavRef.current('right');
        } else if (key === 'ArrowUp' || key === 'w' || key === 'W') {
          pulseConsoleButton('up', 120);
          menuNavRef.current('up');
        } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
          pulseConsoleButton('down', 120);
          menuNavRef.current('down');
        } else if (key === 'Enter' || key === ' ' || key === 'Spacebar') {
          pulseConsoleButton('jump', 140);
          menuNavRef.current('confirm');
        } else if (key === 'Escape' || key === 'Backspace' || key === 'p' || key === 'P') {
          pulseConsoleButton(key === 'Escape' || key === 'p' || key === 'P' ? 'start' : 'crouch', 140);
          menuNavRef.current('back');
        }
        return;
      }

      if (key === 'Escape' || key === 'p' || key === 'P') {
        pulseConsoleButton('start', 145);
        togglePause();
        return;
      }

      if (key === 'r' || key === 'R') {
        pulseConsoleButton('restart', 145);
        restartCurrentStage();
        return;
      }

      if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
        inp.left = true;
        keyPressedRef.current.left = true;
      }
      if (key === 'ArrowRight' || key === 'd' || key === 'D') {
        inp.right = true;
        keyPressedRef.current.right = true;
      }
      if (key === 'ArrowUp' || key === 'w' || key === 'W') {
        inp.up = true;
        keyPressedRef.current.up = true;
      }
      if (key === 'ArrowDown' || key === 's' || key === 'S') {
        inp.down = true;
        keyPressedRef.current.down = true;
      }
      if (key === 'Shift' || key === 'c' || key === 'C') {
        inp.crouch = true;
        keyPressedRef.current.crouch = true;
        keyPressedRef.current.lShoulder = true;
      }

      // Jump: Space / Z
      if (key === ' ' || key === 'Spacebar' || key === 'z' || key === 'Z') {
        if (!e.repeat) inp.jumpQueued = true;
        keyJumpHeldRef.current = true;
        keyPressedRef.current.jump = true;
      }

      // Hide / Interact: E / X
      if (key === 'e' || key === 'E' || key === 'x' || key === 'X') {
        if (!e.repeat) {
          inp.actQueued = true;
          pulseConsoleButton('hide', 145);
        }
      }

      // Throw Stone: Y / F
      if (key === 'y' || key === 'Y' || key === 'f' || key === 'F') {
        if (!e.repeat) {
          inp.throwQueued = true;
          pulseConsoleButton('throw', 145);
        }
      }

      // Agile Roll / Dash: Q / K
      if (key === 'q' || key === 'Q' || key === 'k' || key === 'K') {
        if (!e.repeat) {
          inp.dashQueued = true;
          pulseConsoleButton('dash', 145);
        }
      }

      syncPressedButtons();
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const inp = inputRef.current;
      const key = e.key;
      if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
        inp.left = false;
        keyPressedRef.current.left = false;
      }
      if (key === 'ArrowRight' || key === 'd' || key === 'D') {
        inp.right = false;
        keyPressedRef.current.right = false;
      }
      if (key === 'ArrowUp' || key === 'w' || key === 'W') {
        inp.up = false;
        keyPressedRef.current.up = false;
      }
      if (key === 'ArrowDown' || key === 's' || key === 'S') {
        inp.down = false;
        keyPressedRef.current.down = false;
      }
      if (key === 'Shift' || key === 'c' || key === 'C') {
        inp.crouch = false;
        keyPressedRef.current.crouch = false;
        keyPressedRef.current.lShoulder = false;
      }
      if (key === ' ' || key === 'Spacebar' || key === 'z' || key === 'Z') {
        keyJumpHeldRef.current = false;
        keyPressedRef.current.jump = false;
      }
      syncPressedButtons();
    };

    const onBlur = () => {
      const inp = inputRef.current;
      inp.up = false;
      inp.down = false;
      inp.left = false;
      inp.right = false;
      inp.crouch = false;
      keyJumpHeldRef.current = false;
      touchJumpHeldRef.current = false;
      inp.jumpHeld = false;
      keyPressedRef.current = { ...EMPTY_PRESSED_BUTTONS };
      syncPressedButtons();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [pulseConsoleButton, restartCurrentStage, syncPressedButtons, togglePause]);

  // Main 60fps simulation + physical Web Gamepad API loop
  useEffect(() => {
    ensureSpritesLoaded();
    ensureTilesetsLoaded();

    if (!rendererRef.current) {
      rendererRef.current = new PlatformRenderer();
    }

    const gp = new GamepadController((connected, name) => {
      setGamepadName(connected ? name ?? 'Conectado' : null);
    });
    gp.attach();
    gamepadRef.current = gp;

    if (canvasRef.current && runtimeRef.current) {
      rendererRef.current.render(canvasRef.current, runtimeRef.current);
    }

    let rafId = 0;
    let lastTs = performance.now();
    let hudAccum = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const state = runtimeRef.current!;
      const inp = inputRef.current;

      const pad = gp.poll(dt);
      inp.gpUp = pad.up;
      inp.gpDown = pad.down;
      inp.gpLeft = pad.left;
      inp.gpRight = pad.right;
      inp.gpCrouch = pad.crouch;
      inp.lookX = state.mode === 'PLAYING' ? pad.lookX : 0;
      inp.lookY = state.mode === 'PLAYING' ? pad.lookY : 0;

      gpPressedRef.current.up = pad.up;
      gpPressedRef.current.down = pad.down;
      gpPressedRef.current.left = pad.left;
      gpPressedRef.current.right = pad.right;
      gpPressedRef.current.jump = pad.jumpHeld;
      gpPressedRef.current.crouch = pad.crouch;
      gpPressedRef.current.lShoulder = pad.crouch;

      if (pad.connected) {
        if (state.mode !== 'PLAYING') {
          // Right analog stick scrolls active menu container smoothly
          if (Math.abs(pad.lookY) > 0.01) {
            const scrollTarget = document.querySelector(
              '[data-gamepad-scroll-target]'
            ) as HTMLElement | null;
            if (scrollTarget) {
              scrollTarget.scrollTop += pad.lookY * 320 * dt;
            }
          }

          if (pad.upPressed) {
            pulseConsoleButton('up', 120);
            menuNavRef.current('up');
          } else if (pad.downPressed) {
            pulseConsoleButton('down', 120);
            menuNavRef.current('down');
          } else if (pad.leftPressed) {
            pulseConsoleButton('left', 120);
            menuNavRef.current('left');
          } else if (pad.rightPressed) {
            pulseConsoleButton('right', 120);
            menuNavRef.current('right');
          } else if (pad.jumpPressed) {
            pulseConsoleButton('jump', 140);
            menuNavRef.current('confirm');
          } else if (pad.backPressed) {
            pulseConsoleButton('crouch', 140);
            menuNavRef.current('back');
          } else if (pad.pausePressed) {
            pulseConsoleButton('start', 145);
            togglePause();
          } else if (pad.selectPressed) {
            pulseConsoleButton('select', 145);
            openStageSelect();
          }
        } else {
          if (pad.pausePressed) {
            pulseConsoleButton('start', 145);
            togglePause();
          } else if (pad.selectPressed) {
            pulseConsoleButton('select', 145);
            openStageSelect();
          } else {
            if (pad.jumpPressed) {
              gameAudio.unlock();
              inp.jumpQueued = true;
            }
            if (pad.actPressed) {
              gameAudio.unlock();
              inp.actQueued = true;
              pulseConsoleButton('hide', 145);
            }
            if (pad.throwPressed) {
              gameAudio.unlock();
              inp.throwQueued = true;
              pulseConsoleButton('throw', 145);
            }
            if (pad.dashPressed) {
              gameAudio.unlock();
              inp.dashQueued = true;
              pulseConsoleButton('dash', 145);
            }
          }
        }
      }

      syncPressedButtons();

      inp.jumpHeld = keyJumpHeldRef.current || touchJumpHeldRef.current || pad.jumpHeld;

      const events = stepGame(state, inp, dt);

      if (settingsRef.current.rumbleEnabled) {
        if (events.bounced) gp.rumble(70, 0.35, 0.15);
        if (events.dashed) gp.rumble(45, 0.25, 0.1);
        if (events.stoneLanded) gp.rumble(40, 0.2, 0.08);
        if (events.checkpoint) gp.rumble(120, 0.3, 0.35);
        if (events.caught) gp.rumble(260, 0.65, 0.9);
        if (events.stageCleared || events.storyStarted) gp.rumble(220, 0.4, 0.55);
      }

      if (events.stageCleared || events.storyStarted) {
        refreshProgress();
      }

      if (canvasRef.current && rendererRef.current) {
        rendererRef.current.render(canvasRef.current, state);
      }

      hudAccum += dt;
      if (
        hudAccum >= 0.08 ||
        events.stageCleared ||
        events.storyStarted ||
        events.caught ||
        events.checkpoint ||
        events.coinCollected ||
        events.stoneLanded
      ) {
        hudAccum = 0;
        setHud(buildHudSnapshot(state));
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      gp.detach();
    };
  }, [openStageSelect, pulseConsoleButton, refreshProgress, syncPressedButtons, togglePause]);

  const stealthInfo = STEALTH_META[hud.stealthState];
  const StealthIcon = stealthInfo.Icon;
  const activeStage = STAGES[Math.max(0, hud.stageId - 1)] ?? STAGES[0];
  const clearedCount = Object.values(progress.stages).filter((r) => r.cleared).length;
  const medalTotals = countTotalMedals(progress);
  const currentRunMedals = evaluateRunMedals(
    activeStage,
    hud.elapsed,
    hud.coins,
    hud.caughtCount
  );
  const osTheme = CONSOLE_OS_THEMES[gamepadTheme];

  return (
    <>
      <ConsoleShell
        theme={gamepadTheme}
        inputRef={inputRef}
        stageLabel={`Fase ${hud.stageId}/12 · ${hud.stageTitle}`}
        isHidden={hud.isHidden}
        isCrouching={hud.isCrouching}
        stoneReady={hud.stoneReady}
        dashReady={hud.dashReady}
        reduceMotion={settings.reduceMotion}
        pressedButtons={pressedButtons}
        isGamepadConnected={Boolean(gamepadName)}
        onJumpDown={handlePrimaryJumpDown}
        onJumpUp={handlePrimaryJumpUp}
        onHidePress={handleHidePress}
        onThrowPress={handleThrowStonePress}
        onDashPress={handleDashPress}
        onCrouchChange={(held) => {
          inputRef.current.padCrouch = held;
        }}
        onSelectPress={openStageSelect}
        onStartPress={togglePause}
        onRestartPress={restartCurrentStage}
        onNavDir={(dir) => {
          if (runtimeRef.current && runtimeRef.current.mode !== 'PLAYING') {
            menuNavRef.current(dir);
          }
        }}
        onBackPress={() => {
          if (runtimeRef.current && runtimeRef.current.mode !== 'PLAYING') {
            menuNavRef.current('back');
          }
        }}
      >
        {/* Compact Screen-Top HUD Strip (toggleable in Console Settings) */}
        {settings.showHudBar && (
          <div className="gg-hud mb-1 shrink-0 flex flex-wrap items-center justify-between gap-x-2.5 gap-y-0.5 px-0.5 text-[10px] sm:text-xs">
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1 font-semibold ${stealthInfo.color}`}>
                <StealthIcon className="h-3.5 w-3.5" />
                <span>{stealthInfo.label}</span>
              </span>
              <span className="text-white/20">·</span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#f2ca6b]">
                <Coins className="h-3.5 w-3.5" />
                <span>
                  {hud.coins}/{hud.totalCoins}
                </span>
              </span>
              <span className="text-white/20">·</span>
              <span className="font-mono tabular-nums text-[#c4ccd9]">
                {formatClock(hud.elapsed)}
              </span>
            </div>
          </div>
        )}

        {/* 3:2 Recessed LCD Handheld Screen (auto-constrained to fit 100dvh on portrait, landscape & desktop) */}
        <div
          className={`gg-tela relative mx-auto w-full aspect-[3/2] max-h-full md:max-w-[calc((100dvh-148px)*1.5)] overflow-hidden rounded-xl bg-[#0b0908] transition-colors duration-300 ${osTheme.bezelBorder}`}
        >
          <canvas
            ref={canvasRef}
            width={CW}
            height={CH}
            className={`pixel-canvas block h-full w-full ${
              settings.screenFilter === 'warm' ? 'sepia-[0.22] saturate-[1.15]' : ''
            }`}
          />

          {/* Subtle CRT Scanlines Filter Overlay */}
          {settings.screenFilter === 'crt' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(0deg, rgba(0,0,0,0.55) 0px, rgba(0,0,0,0.55) 1px, transparent 1px, transparent 3px)',
                boxShadow: 'inset 0 0 36px rgba(0,0,0,0.65)',
              }}
            />
          )}

          {/* In-game contextual tip / checkpoint / caught banner */}
          {hud.mode === 'PLAYING' && hud.bannerText && (
            <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex justify-center">
              <div
                className={`max-w-[94%] rounded-md border px-2.5 py-1 text-center text-[11px] sm:text-xs font-medium backdrop-blur-sm ${
                  hud.bannerKind === 'caught'
                    ? 'border-[#d6453d]/70 bg-[#2b100f]/92 text-[#ffd5d1]'
                    : hud.bannerKind === 'checkpoint'
                    ? 'border-[#59c282]/70 bg-[#112419]/92 text-[#cdf8dc]'
                    : 'border-[#e8b24f]/50 bg-[#16110c]/92 text-[#f7e7c8]'
                }`}
              >
                {hud.bannerText}
              </div>
            </div>
          )}

          {/* Proximity action prompt */}
          {hud.mode === 'PLAYING' && hud.nearPrompt && (
            <div className="pointer-events-none absolute inset-x-0 bottom-2.5 flex justify-center">
              <div className="rounded-md border border-[#e8b24f]/60 bg-[#140f0b]/92 px-2.5 py-1 text-[11px] font-medium text-[#fde6b0]">
                {hud.nearPrompt}
              </div>
            </div>
          )}

          {/* ==================== 1. PS5-STYLE CONSOLE HOME HUB ==================== */}
          {hud.mode === 'TITLE' && (
            <PS5HomeHub
              focusIndex={homeFocus}
              onFocusChange={setHomeFocus}
              nextStageIndex={nextStageIndex}
              nextStageTitle={STAGES[nextStageIndex]?.title ?? STAGES[0].title}
              clearedCount={clearedCount}
              medalsEarned={medalTotals.earned}
              medalsTotal={medalTotals.total}
              gamepadTheme={gamepadTheme}
              gamepadName={gamepadName}
              onStartContinue={() => startStage(nextStageIndex)}
              onOpenStages={openStageSelect}
              onOpenSettings={openSettings}
            />
          )}

          {/* ==================== 2. 12-STAGE SELECTOR (CLEAN GRID) ==================== */}
          {hud.mode === 'STAGE_SELECT' && (
            <div
              data-gamepad-scroll-target="stages"
              className={`scroll-region absolute inset-0 flex flex-col p-2.5 sm:p-4 backdrop-blur-md transition-colors duration-300 ${osTheme.overlayBg}`}
            >
              <div className="flex shrink-0 items-center justify-between gap-2 pb-1.5 sm:pb-2 border-b border-white/10">
                <div className="flex items-baseline gap-2 min-w-0">
                  <h2 className="font-display text-sm sm:text-base font-bold text-white">
                    Fases
                  </h2>
                  <span className="text-[10px] sm:text-xs font-mono tabular-nums text-[#9ca9bf] truncate">
                    {clearedCount}/12 ·{' '}
                    <span className="text-[#f2ca6b]">
                      {medalTotals.earned}/{medalTotals.total}
                    </span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => menuNavRef.current('back')}
                  className={`min-h-[40px] border px-3 py-1 text-xs font-semibold text-white bg-white/8 hover:bg-white/16 whitespace-nowrap shrink-0 cursor-pointer ${osTheme.cardRadius} ${osTheme.cardBorder}`}
                >
                  Voltar
                </button>
              </div>

              <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-1.5 sm:gap-2 pb-1">
                {STAGES.map((st, idx) => {
                  const rec = progress.stages[st.id];
                  const medals = getStageMedals(st, rec);
                  const isFocused = idx === stageFocus;
                  return (
                    <button
                      key={st.id}
                      ref={(el) => {
                        stageCardRefs.current[idx] = el;
                      }}
                      type="button"
                      onMouseEnter={() => setStageFocus(idx)}
                      onClick={() => startStage(idx)}
                      className={`flex min-h-[48px] flex-col items-start justify-between border p-2 text-left transition-all duration-150 cursor-pointer ${osTheme.cardRadius} ${
                        isFocused
                          ? osTheme.focusCard
                          : `${osTheme.cardBorder} ${osTheme.cardBg} ${osTheme.cardHover}`
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-1">
                        <span className={`font-mono text-[10px] font-semibold ${osTheme.accentText}`}>
                          {String(st.id).padStart(2, '0')}
                        </span>
                        {rec?.cleared ? (
                          <span className="inline-flex items-center gap-0.5 text-[10px] text-[#74dc9b]">
                            <Check className="h-2.5 w-2.5" />
                            <span>{rec.bestTime != null ? formatClock(rec.bestTime) : 'OK'}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 shrink-0">
                            <span
                              title="Furtivo: 0 alertas"
                              aria-label="Medalha Furtivo"
                              className={medals.stealth ? 'text-[#74dc9b]' : 'text-[#3a4354]'}
                            >
                              <EyeOff className="h-3 w-3" />
                            </span>
                            <span
                              title="Colecionador: todas as moedas"
                              aria-label="Medalha Colecionador"
                              className={medals.collector ? 'text-[#f2ca6b]' : 'text-[#3a4354]'}
                            >
                              <Coins className="h-3 w-3" />
                            </span>
                            <span
                              title={`Veloz: até ${formatClock(medals.parTime)}`}
                              aria-label="Medalha Veloz"
                              className={medals.speed ? 'text-[#6ec2f7]' : 'text-[#3a4354]'}
                            >
                              <Timer className="h-3 w-3" />
                            </span>
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex w-full items-center justify-between gap-1">
                        <span className="text-[11px] font-semibold text-white line-clamp-1">
                          {st.title}
                        </span>
                        {rec?.cleared && (
                          <span className="inline-flex items-center gap-1 shrink-0">
                            <span
                              title="Furtivo: 0 alertas"
                              aria-label="Medalha Furtivo"
                              className={medals.stealth ? 'text-[#74dc9b]' : 'text-[#3a4354]'}
                            >
                              <EyeOff className="h-3 w-3" />
                            </span>
                            <span
                              title="Colecionador: todas as moedas"
                              aria-label="Medalha Colecionador"
                              className={medals.collector ? 'text-[#f2ca6b]' : 'text-[#3a4354]'}
                            >
                              <Coins className="h-3 w-3" />
                            </span>
                            <span
                              title={`Veloz: até ${formatClock(medals.parTime)}`}
                              aria-label="Medalha Veloz"
                              className={medals.speed ? 'text-[#6ec2f7]' : 'text-[#3a4354]'}
                            >
                              <Timer className="h-3 w-3" />
                            </span>
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {entryOpen && (
            <EntryGate
              focusIndex={entryFocus}
              onFocusChange={setEntryFocus}
              gamepadTheme={gamepadTheme}
              onLogin={chooseLogin}
              onGuest={chooseGuest}
            />
          )}

          {/* Logomarca oficial da plataforma: entrada e tela inicial */}
          {hud.mode === 'TITLE' && (
            <img
              src="/brand/logo-oficial-azul-transparente-v1.png"
              alt="Gileade Games"
              width={455}
              height={497}
              className="pointer-events-none absolute left-1.5 top-1.5 z-50 h-[14%] max-h-14 min-h-10 w-auto object-contain drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]"
            />
          )}

          {/* ==================== 3. PS5 CONTROL CENTER (START MENU) ==================== */}
          {hud.mode === 'PAUSED' && (
            <PS5ControlCenter
              hud={hud}
              focusIndex={pauseFocus}
              onFocusChange={setPauseFocus}
              settings={settings}
              gamepadTheme={gamepadTheme}
              gamepadName={gamepadName}
              onThemeChange={handleThemeChange}
              onResume={togglePause}
              onRestart={restartCurrentStage}
              onOpenStages={openStageSelect}
              onOpenSettings={openSettings}
              onGoHome={openHomeHub}
              onSave={handleSave}
              onReturn={irParaPlataforma}
              guest={!accountName}
              onToggleSetting={(key) => {
                updateSettings({ [key]: !settings[key] });
                gameAudio.play('ui');
              }}
              onCycleFilter={handleCycleFilter}
            />
          )}

          {/* ==================== 4. PS5-STYLE SETTINGS MENU ==================== */}
          {hud.mode === 'SETTINGS' && (
            <PS5SettingsMenu
              category={settingsCategory}
              onCategoryChange={setSettingsCategory}
              rowFocus={settingsRow}
              onRowFocusChange={setSettingsRow}
              paneFocus={settingsPane}
              onPaneFocusChange={setSettingsPane}
              settings={settings}
              gamepadTheme={gamepadTheme}
              gamepadName={gamepadName}
              confirmResetArmed={confirmResetArmed}
              rumbleTested={rumbleTested}
              onUpdateSettings={updateSettings}
              onThemeChange={handleThemeChange}
              onTestRumble={handleTestRumble}
              onRestoreDefaults={handleRestoreDefaults}
              onRequestClearProgress={handleRequestClearProgress}
              accountName={accountName}
              onAccount={handleAccount}
              onLoad={handleLoad}
              updateStatus={updater.status}
              updateMessage={updater.message}
              isCheckingUpdate={updater.isBusy}
              onCheckForUpdates={() => void updater.checkForUpdates()}
              onClose={closeSettings}
            />
          )}

          {/* ==================== 5. STAGE CLEAR OVERLAY ==================== */}
          {hud.mode === 'STAGE_CLEAR' && (
            <div
              className={`scroll-region absolute inset-0 flex flex-col items-center justify-center p-2.5 sm:p-4 text-center backdrop-blur-sm transition-colors duration-300 ${osTheme.overlayBg}`}
            >
              <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-widest text-[#74dc9b]">
                Fase {hud.stageId} Concluída
              </p>
              <h2 className="mt-0.5 font-display text-lg sm:text-2xl font-bold text-white">
                {hud.stageTitle}
              </h2>
              <p className="mt-1 max-w-md text-[10px] sm:text-[11px] italic text-[#d8c4a4] line-clamp-2">
                {hud.stageScripture}
              </p>

              <div className="mt-2 sm:mt-3 flex items-center gap-3 text-[10px] sm:text-[11px] font-mono tabular-nums text-[#dce5f5]">
                <span>{formatClock(hud.elapsed)}</span>
                <span className="text-white/20">·</span>
                <span className="text-[#f2ca6b]">
                  {hud.coins}/{hud.totalCoins} moedas
                </span>
                <span className="text-white/20">·</span>
                <span>{hud.caughtCount} alertas</span>
              </div>

              {/* 3 Performance Medals Strip */}
              <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 text-[10px] font-semibold">
                <span
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 ${
                    currentRunMedals.stealth
                      ? 'border-[#74dc9b]/60 bg-[#142c1d] text-[#8ef0b2]'
                      : 'border-white/10 bg-white/5 text-[#758299]'
                  }`}
                >
                  <EyeOff className="h-3 w-3" />
                  <span>Furtivo</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 ${
                    currentRunMedals.collector
                      ? 'border-[#f2ca6b]/60 bg-[#2d2210] text-[#ffe18c]'
                      : 'border-white/10 bg-white/5 text-[#758299]'
                  }`}
                >
                  <Coins className="h-3 w-3" />
                  <span>Colecionador</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 ${
                    currentRunMedals.speed
                      ? 'border-[#6ec2f7]/60 bg-[#122533] text-[#9ad8ff]'
                      : 'border-white/10 bg-white/5 text-[#758299]'
                  }`}
                >
                  <Timer className="h-3 w-3" />
                  <span>Veloz ≤ {formatClock(currentRunMedals.parTime)}</span>
                </span>
              </div>

              <div className="mt-3 sm:mt-4 flex flex-wrap items-center justify-center gap-2">
                {hud.stageId < STAGES.length && (
                  <button
                    type="button"
                    onClick={() => startStage(hud.stageId)}
                    className={`inline-flex min-h-[42px] sm:min-h-[44px] items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all ${osTheme.primaryBtnFocused}`}
                  >
                    <span>Próxima</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={restartCurrentStage}
                  className={`inline-flex min-h-[42px] sm:min-h-[44px] items-center gap-1.5 border bg-white/8 px-3.5 py-2 text-xs sm:text-sm font-medium text-white hover:bg-white/16 whitespace-nowrap shrink-0 cursor-pointer ${osTheme.cardRadius} ${osTheme.cardBorder}`}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Repetir</span>
                </button>
              </div>
            </div>
          )}

          {/* ==================== 6. STAGE 12 BIBLICAL CUTSCENE ==================== */}
          {hud.mode === 'STORY' && (
            <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-[#0b0e16] via-[#0b0e16]/95 to-transparent px-2.5 pt-2.5 pb-6 sm:px-3 sm:pt-3 sm:pb-8">
              <div
                className={`mx-auto max-w-lg border border-[#5a432b] bg-[#16110c]/95 p-2.5 sm:p-3 ${osTheme.cardRadius}`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#e8b24f]">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>{hud.storyVerse}</span>
                  </span>
                  <span className="font-mono tabular-nums text-[#a89580]">
                    {hud.storyIndex + 1}/{JESUS_ENCOUNTER_PAGES.length}
                  </span>
                </div>
                <p className="mt-1 text-[11px] sm:text-xs leading-relaxed text-[#f5ebd9]">
                  {hud.storyText}
                </p>
                <div className="mt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={handleAdvanceStory}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all ${osTheme.primaryBtnFocused}`}
                  >
                    <span>
                      {hud.storyIndex + 1 < JESUS_ENCOUNTER_PAGES.length ? 'Continuar' : 'Concluir'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 7. FINAL VICTORY OVERLAY ==================== */}
          {hud.mode === 'VICTORY' && (
            <div
              className={`scroll-region absolute inset-0 flex flex-col items-center justify-center p-3 sm:p-4 text-center backdrop-blur-sm transition-colors duration-300 ${osTheme.overlayBg}`}
            >
              <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-widest text-[#e8b24f]">
                Lucas 19:9–10
              </p>
              <h2 className="mt-1 font-display text-lg sm:text-2xl font-bold text-white">
                “Hoje houve salvação nesta casa”
              </h2>
              <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-md border border-[#e8b24f]/40 bg-[#22190f] px-3 py-1 text-[11px] font-semibold text-[#f5cf72]">
                <Trophy className="h-3.5 w-3.5" />
                <span>
                  {medalTotals.earned}/{medalTotals.total} medalhas
                </span>
              </div>
              <div className="mt-3 sm:mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => startStage(0)}
                  className={`inline-flex min-h-[42px] sm:min-h-[44px] items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all ${osTheme.primaryBtnFocused}`}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Rejogar</span>
                </button>
                <button
                  type="button"
                  onClick={openStageSelect}
                  className={`inline-flex min-h-[42px] sm:min-h-[44px] items-center gap-1.5 border bg-white/8 px-3.5 py-2 text-xs sm:text-sm font-medium text-white hover:bg-white/16 whitespace-nowrap shrink-0 cursor-pointer ${osTheme.cardRadius} ${osTheme.cardBorder}`}
                >
                  <Grid className={`h-3.5 w-3.5 ${osTheme.accentText}`} />
                  <span>Fases</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </ConsoleShell>
      {updater.justUpdated && (
        <button
          type="button"
          onClick={updater.dismissToast}
          role="status"
          aria-live="polite"
          className="fixed bottom-3 right-3 z-50 flex items-center gap-2 rounded-lg border border-[#59c282]/60 bg-[#112419]/95 px-3.5 py-2 text-xs font-semibold text-[#cdf8dc] shadow-xl backdrop-blur-sm cursor-pointer"
        >
          <span>✅ Aplicação atualizada com sucesso.</span>
        </button>
      )}
      <OfflineIndicator />
    </>
  );
}
