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
  Play,
  RotateCcw,
  Shield,
  Timer,
  Trophy,
} from 'lucide-react';
import { CONSOLE_THEMES, ConsoleShell } from './components/ConsoleShell';
import { OfflineIndicator } from './components/PWAInstallButton';
import { gameAudio } from './game/audio';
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
  buildHudSnapshot,
  createInitialRuntime,
  createInputState,
  loadStage,
  stepGame,
} from './game/platformEngine';
import { PlatformRenderer } from './game/platformRenderer';
import { ensureSpritesLoaded } from './game/sprites';
import { ensureTilesetsLoaded } from './game/tilesets';
import type {
  GamepadTheme,
  GameRuntime,
  HudSnapshot,
  SavedProgress,
  StealthState,
} from './game/types';

const THEME_STORAGE_KEY = 'zaqueu_gamepad_theme_v1';

function loadSavedTheme(): GamepadTheme {
  if (typeof window === 'undefined') return 'xbox';
  try {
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

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<PlatformRenderer | null>(null);
  const runtimeRef = useRef<GameRuntime | null>(null);
  const inputRef = useRef(createInputState());
  const keyJumpHeldRef = useRef(false);
  const touchJumpHeldRef = useRef(false);
  const gamepadRef = useRef<GamepadController | null>(null);

  if (!runtimeRef.current) {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    runtimeRef.current = createInitialRuntime(Boolean(prefersReduced));
  }

  const [hud, setHud] = useState<HudSnapshot>(() => buildHudSnapshot(runtimeRef.current!));
  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());
  const [gamepadTheme, setGamepadTheme] = useState<GamepadTheme>(() => loadSavedTheme());
  const [muted, setMuted] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(() => gameAudio.isMusicEnabled());
  const [gamepadName, setGamepadName] = useState<string | null>(null);

  const syncHudNow = useCallback(() => {
    if (!runtimeRef.current) return;
    setHud(buildHudSnapshot(runtimeRef.current));
  }, []);

  const refreshProgress = useCallback(() => {
    setProgress(loadProgress());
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

  const startStage = useCallback(
    (index: number) => {
      const state = runtimeRef.current;
      if (!state) return;
      gameAudio.unlock();
      gameAudio.play('ui');
      loadStage(state, index, true);
      syncHudNow();
    },
    [syncHudNow]
  );

  const openStageSelect = useCallback(() => {
    const state = runtimeRef.current;
    if (!state) return;
    gameAudio.unlock();
    gameAudio.play('ui');
    if (state.mode === 'STAGE_SELECT') {
      state.mode = 'PLAYING';
    } else {
      state.mode = 'STAGE_SELECT';
    }
    refreshProgress();
    syncHudNow();
  }, [refreshProgress, syncHudNow]);

  const togglePause = useCallback(() => {
    const state = runtimeRef.current;
    if (!state) return;
    gameAudio.unlock();
    if (state.mode === 'TITLE') {
      startStage(0);
      return;
    }
    if (state.mode === 'STAGE_SELECT') {
      state.mode = 'PLAYING';
      gameAudio.play('ui');
      syncHudNow();
      return;
    }
    if (state.mode === 'PLAYING') {
      state.mode = 'PAUSED';
      gameAudio.play('ui');
      syncHudNow();
    } else if (state.mode === 'PAUSED') {
      state.mode = 'PLAYING';
      gameAudio.play('ui');
      syncHudNow();
    }
  }, [startStage, syncHudNow]);

  const restartCurrentStage = useCallback(() => {
    const state = runtimeRef.current;
    if (!state) return;
    gameAudio.unlock();
    gameAudio.play('ui');
    loadStage(state, state.stageIndex, true);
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

  const handlePrimaryJumpDown = useCallback(() => {
    const state = runtimeRef.current;
    if (!state) return;
    gameAudio.unlock();

    if (state.mode === 'TITLE') {
      startStage(0);
      return;
    }
    if (state.mode === 'STAGE_CLEAR') {
      if (state.stageIndex + 1 < STAGES.length) {
        startStage(state.stageIndex + 1);
      } else {
        openStageSelect();
      }
      return;
    }
    if (state.mode === 'STORY') {
      handleAdvanceStory();
      return;
    }
    if (state.mode === 'VICTORY') {
      openStageSelect();
      return;
    }
    if (state.mode === 'PAUSED') {
      togglePause();
      return;
    }
    if (state.mode === 'PLAYING') {
      inputRef.current.jumpQueued = true;
      touchJumpHeldRef.current = true;
    }
  }, [handleAdvanceStory, openStageSelect, startStage, togglePause]);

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

  const handleToggleMute = useCallback(() => {
    const nextMuted = gameAudio.toggleMute();
    setMuted(nextMuted);
    if (!nextMuted) {
      gameAudio.unlock();
      gameAudio.play('ui');
    }
  }, []);

  const handleToggleMusic = useCallback(() => {
    const nextMusic = gameAudio.toggleMusic();
    setMusicEnabled(nextMusic);
    gameAudio.play('ui');
  }, []);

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

  // Keyboard bindings
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const state = runtimeRef.current;
      if (!state) return;
      const inp = inputRef.current;
      const key = e.key;

      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Spacebar'].includes(key)
      ) {
        e.preventDefault();
      }

      gameAudio.unlock();

      if (state.mode === 'TITLE') {
        if (key === 'Enter' || key === ' ') startStage(0);
        return;
      }

      if (state.mode === 'STAGE_CLEAR') {
        if (key === 'Enter' || key === ' ') {
          if (state.stageIndex + 1 < STAGES.length) {
            startStage(state.stageIndex + 1);
          } else {
            openStageSelect();
          }
        }
        return;
      }

      if (state.mode === 'STORY') {
        if (key === 'Enter' || key === ' ' || key === 'e' || key === 'E') {
          handleAdvanceStory();
        }
        return;
      }

      if (state.mode === 'VICTORY') {
        if (key === 'Enter' || key === ' ') openStageSelect();
        return;
      }

      if (key === 'Escape' || key === 'p' || key === 'P') {
        if (state.mode === 'STAGE_SELECT') {
          state.mode = 'PLAYING';
          syncHudNow();
        } else {
          togglePause();
        }
        return;
      }

      if (state.mode !== 'PLAYING') return;

      if (key === 'r' || key === 'R') {
        restartCurrentStage();
        return;
      }

      if (key === 'ArrowLeft' || key === 'a' || key === 'A') inp.left = true;
      if (key === 'ArrowRight' || key === 'd' || key === 'D') inp.right = true;
      if (key === 'ArrowUp' || key === 'w' || key === 'W') inp.up = true;
      if (key === 'ArrowDown' || key === 's' || key === 'S') inp.down = true;
      if (key === 'Shift' || key === 'c' || key === 'C') inp.crouch = true;

      // Jump: Space / Z
      if (key === ' ' || key === 'Spacebar' || key === 'z' || key === 'Z') {
        if (!e.repeat) inp.jumpQueued = true;
        keyJumpHeldRef.current = true;
      }

      // Hide / Interact: E / X
      if (key === 'e' || key === 'E' || key === 'x' || key === 'X') {
        if (!e.repeat) inp.actQueued = true;
      }

      // Throw Stone: Y / F
      if (key === 'y' || key === 'Y' || key === 'f' || key === 'F') {
        if (!e.repeat) inp.throwQueued = true;
      }

      // Agile Roll / Dash: Q / K
      if (key === 'q' || key === 'Q' || key === 'k' || key === 'K') {
        if (!e.repeat) inp.dashQueued = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const inp = inputRef.current;
      const key = e.key;
      if (key === 'ArrowLeft' || key === 'a' || key === 'A') inp.left = false;
      if (key === 'ArrowRight' || key === 'd' || key === 'D') inp.right = false;
      if (key === 'ArrowUp' || key === 'w' || key === 'W') inp.up = false;
      if (key === 'ArrowDown' || key === 's' || key === 'S') inp.down = false;
      if (key === 'Shift' || key === 'c' || key === 'C') inp.crouch = false;
      if (key === ' ' || key === 'Spacebar' || key === 'z' || key === 'Z') {
        keyJumpHeldRef.current = false;
      }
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
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [handleAdvanceStory, openStageSelect, restartCurrentStage, startStage, syncHudNow, togglePause]);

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

      const pad = gp.poll();
      inp.gpUp = pad.up;
      inp.gpDown = pad.down;
      inp.gpLeft = pad.left;
      inp.gpRight = pad.right;
      inp.gpCrouch = pad.crouch;

      if (pad.connected) {
        if (state.mode === 'TITLE' && (pad.jumpPressed || pad.pausePressed)) {
          gameAudio.unlock();
          startStage(0);
        } else if (state.mode === 'STAGE_CLEAR' && (pad.jumpPressed || pad.pausePressed)) {
          if (state.stageIndex + 1 < STAGES.length) {
            startStage(state.stageIndex + 1);
          } else {
            openStageSelect();
          }
        } else if (state.mode === 'STORY' && (pad.jumpPressed || pad.actPressed || pad.pausePressed)) {
          handleAdvanceStory();
        } else if (state.mode === 'VICTORY' && (pad.jumpPressed || pad.pausePressed)) {
          openStageSelect();
        } else if (state.mode === 'PLAYING' || state.mode === 'PAUSED' || state.mode === 'STAGE_SELECT') {
          if (pad.pausePressed) {
            togglePause();
          } else if (pad.selectPressed) {
            openStageSelect();
          } else if (state.mode === 'PLAYING') {
            if (pad.jumpPressed) {
              gameAudio.unlock();
              inp.jumpQueued = true;
            }
            if (pad.actPressed) {
              gameAudio.unlock();
              inp.actQueued = true;
            }
            if (pad.throwPressed) {
              gameAudio.unlock();
              inp.throwQueued = true;
            }
            if (pad.dashPressed) {
              gameAudio.unlock();
              inp.dashQueued = true;
            }
          }
        }
      }

      inp.jumpHeld = keyJumpHeldRef.current || touchJumpHeldRef.current || pad.jumpHeld;

      const events = stepGame(state, inp, dt);

      if (events.bounced) gp.rumble(70, 0.35, 0.15);
      if (events.dashed) gp.rumble(45, 0.25, 0.1);
      if (events.stoneLanded) gp.rumble(40, 0.2, 0.08);
      if (events.checkpoint) gp.rumble(120, 0.3, 0.35);
      if (events.caught) gp.rumble(260, 0.65, 0.9);
      if (events.stageCleared || events.storyStarted) {
        gp.rumble(220, 0.4, 0.55);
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
  }, [handleAdvanceStory, openStageSelect, refreshProgress, startStage, togglePause]);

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
  const themeSpec = CONSOLE_THEMES[gamepadTheme];
  const jumpGlyph = themeSpec.faceButtons.find((b) => b.action === 'jump')?.label ?? 'A';
  const throwGlyph = themeSpec.faceButtons.find((b) => b.action === 'throw')?.label ?? 'Y';
  const hideGlyph = themeSpec.faceButtons.find((b) => b.action === 'hide')?.label ?? 'X';

  return (
    <>
    <ConsoleShell
      theme={gamepadTheme}
      onThemeChange={handleThemeChange}
      inputRef={inputRef}
      muted={muted}
      onToggleMute={handleToggleMute}
      musicEnabled={musicEnabled}
      onToggleMusic={handleToggleMusic}
      gamepadName={gamepadName}
      stageLabel={`Fase ${hud.stageId}/12 · ${hud.stageTitle}`}
      isHidden={hud.isHidden}
      isCrouching={hud.isCrouching}
      stoneReady={hud.stoneReady}
      dashReady={hud.dashReady}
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
    >
      {/* Compact Screen-Top HUD Strip */}
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-0.5 text-[11px] sm:text-xs">
        <div className="flex items-center gap-2.5">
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

        <div className="flex items-center gap-2">
          <span className="text-[10px] sm:text-[11px] text-[#98a2b3] whitespace-nowrap">
            {activeStage.goalKind === 'sycamore' ? 'Sicômoro' : `Fase ${hud.stageId}/12`}
          </span>
          <div className="h-1.5 w-20 sm:w-28 overflow-hidden rounded-full bg-[#222733]">
            <div
              className="h-full bg-[#e8b24f] transition-[width] duration-150"
              style={{ width: `${hud.progressPct}%` }}
            />
          </div>
          <span className="font-mono text-[10px] sm:text-[11px] tabular-nums text-[#d3dae6] w-7 text-right">
            {hud.progressPct}%
          </span>
        </div>
      </div>

      {/* 3:2 Recessed LCD Handheld Screen */}
      <div className="relative w-full aspect-[3/2] overflow-hidden rounded-xl border-2 border-[#2d3340] bg-[#0b0908] shadow-[inset_0_2px_12px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.06)]">
        <canvas
          ref={canvasRef}
          width={CW}
          height={CH}
          className="pixel-canvas block h-full w-full"
        />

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

        {/* ==================== TITLE OVERLAY ==================== */}
        {hud.mode === 'TITLE' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#100c09]/76 p-4 text-center backdrop-blur-[2px]">
            <p className="text-[11px] font-medium tracking-widest uppercase text-[#e8b24f]">
              Lucas 19:1–10 · Jericó
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-4xl font-bold text-[#fff3da]">
              Zaqueu
            </h2>
            <p className="font-display text-xs sm:text-base text-[#e3cca6]">
              Os Telhados de Jericó
            </p>
            <p className="mt-2.5 max-w-md text-[11px] sm:text-xs leading-relaxed text-[#d9cbb8]">
              Salte sobre toldos, escale torres, jogue pedras ({throwGlyph}) para distrair soldados romanos e suba no sicômoro até Jesus.
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => startStage(0)}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#e8b24f] px-4 py-2 text-xs sm:text-sm font-semibold text-[#17110b] hover:bg-[#f3c46b] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Iniciar ({jumpGlyph})</span>
              </button>
              <button
                type="button"
                onClick={openStageSelect}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#5a4532] bg-[#1f1711]/92 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#f2e4cc] hover:bg-[#2d2118] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Grid className="h-3.5 w-3.5 text-[#e8b24f]" />
                <span>Fases (1–12)</span>
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] text-[#cbbca8]">
              <span>{jumpGlyph} Pular</span>
              <span>·</span>
              <span>{throwGlyph} Jogar Pedra</span>
              <span>·</span>
              <span>{hideGlyph} Ocultar</span>
              <span>·</span>
              <span>{themeSpec.rLabel} Rolar</span>
            </div>
          </div>
        )}

        {/* ==================== 12-STAGE SELECTOR OVERLAY ==================== */}
        {hud.mode === 'STAGE_SELECT' && (
          <div className="absolute inset-0 flex flex-col bg-[#110d0a]/95 p-3 sm:p-4 overflow-y-auto">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#2e2218]">
              <div>
                <h2 className="font-display text-sm sm:text-base font-bold text-[#fae8c7]">
                  Jornada por Jericó · 12 Fases
                </h2>
                <p className="text-[10px] sm:text-xs text-[#a89580]">
                  {clearedCount}/12 concluídas ·{' '}
                  <span className="text-[#f2ca6b]">
                    {medalTotals.earned}/{medalTotals.total} medalhas
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (runtimeRef.current) {
                    runtimeRef.current.mode = 'PLAYING';
                    syncHudNow();
                  }
                }}
                className="rounded-md border border-[#443325] bg-[#1e1610] px-2.5 py-1 text-xs font-medium text-[#eadac0] hover:bg-[#2c2017] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Voltar
              </button>
            </div>

            <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-3 gap-1.5 sm:gap-2">
              {STAGES.map((st, idx) => {
                const rec = progress.stages[st.id];
                const medals = getStageMedals(st, rec);
                const isCurrent = idx === hud.stageId - 1;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => startStage(idx)}
                    className={`flex flex-col items-start rounded-md border p-2 text-left transition-colors cursor-pointer ${
                      isCurrent
                        ? 'border-[#e8b24f] bg-[#291e14]'
                        : 'border-[#33261b] bg-[#1a130e] hover:border-[#6e5238] hover:bg-[#231912]'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className="font-mono text-[10px] font-semibold text-[#e8b24f]">
                        Fase {String(st.id).padStart(2, '0')}
                      </span>
                      {rec?.cleared ? (
                        <span className="inline-flex items-center gap-0.5 text-[10px] text-[#74dc9b]">
                          <Check className="h-2.5 w-2.5" />
                          <span>{rec.bestTime != null ? formatClock(rec.bestTime) : 'OK'}</span>
                        </span>
                      ) : (
                        <span className="text-[9px] text-[#8d7c69]">
                          {st.id === 1 ? 'Intro' : st.id === 12 ? 'Final' : ''}
                        </span>
                      )}
                    </div>
                    <span className="mt-0.5 text-[11px] font-semibold text-[#f5ead7] line-clamp-1">
                      {st.title}
                    </span>
                    <div className="mt-1 flex w-full items-center justify-between gap-1">
                      <span className="text-[9px] text-[#9e8c78] line-clamp-1">
                        {st.subtitle}
                      </span>
                      <span className="inline-flex items-center gap-1 shrink-0">
                        <span
                          title="Medalha Furtivo: 0 alertas"
                          className={medals.stealth ? 'text-[#74dc9b]' : 'text-[#433528]'}
                        >
                          <EyeOff className="h-3 w-3" />
                        </span>
                        <span
                          title="Medalha Colecionador: todas as moedas"
                          className={medals.collector ? 'text-[#f2ca6b]' : 'text-[#433528]'}
                        >
                          <Coins className="h-3 w-3" />
                        </span>
                        <span
                          title={`Medalha Veloz: até ${formatClock(medals.parTime)}`}
                          className={medals.speed ? 'text-[#6ec2f7]' : 'text-[#433528]'}
                        >
                          <Timer className="h-3 w-3" />
                        </span>
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== PAUSE OVERLAY ==================== */}
        {hud.mode === 'PAUSED' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#100c09]/84 p-4 text-center backdrop-blur-[2px]">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#fae8c7]">
              Pausado
            </h2>
            <p className="mt-1 text-xs text-[#b5a38e]">
              Fase {hud.stageId} · {hud.stageTitle}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={togglePause}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#e8b24f] px-4 py-2 text-xs sm:text-sm font-semibold text-[#17110b] hover:bg-[#f3c46b] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Continuar ({jumpGlyph})</span>
              </button>
              <button
                type="button"
                onClick={restartCurrentStage}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#4a3828] bg-[#1f1711] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#f2e4cc] hover:bg-[#2d2118] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reiniciar</span>
              </button>
              <button
                type="button"
                onClick={openStageSelect}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#4a3828] bg-[#1f1711] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#f2e4cc] hover:bg-[#2d2118] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Grid className="h-3.5 w-3.5" />
                <span>Fases</span>
              </button>
            </div>
          </div>
        )}

        {/* ==================== STAGE CLEAR OVERLAY ==================== */}
        {hud.mode === 'STAGE_CLEAR' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#100c09]/88 p-4 text-center backdrop-blur-[2px]">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#74dc9b]">
              Fase {hud.stageId} Concluída
            </p>
            <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#fff2d6]">
              {hud.stageTitle}
            </h2>
            <p className="mt-1.5 max-w-md text-[11px] italic text-[#d8c4a4]">
              {hud.stageScripture}
            </p>

            <div className="mt-3 flex items-center gap-4 text-[11px] font-mono tabular-nums text-[#e6d7c3]">
              <span>Tempo {formatClock(hud.elapsed)}</span>
              <span className="text-[#4f3d2d]">·</span>
              <span className="text-[#f2ca6b]">
                Moedas {hud.coins}/{hud.totalCoins}
              </span>
              <span className="text-[#4f3d2d]">·</span>
              <span>Alertas {hud.caughtCount}</span>
            </div>

            {/* 3 Performance Medals Strip */}
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 text-[10px] font-semibold">
              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 ${
                  currentRunMedals.stealth
                    ? 'border-[#74dc9b]/60 bg-[#142c1d] text-[#8ef0b2]'
                    : 'border-[#33271d] bg-[#19130e] text-[#6d5c4c]'
                }`}
              >
                <EyeOff className="h-3 w-3" />
                <span>Furtivo</span>
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 ${
                  currentRunMedals.collector
                    ? 'border-[#f2ca6b]/60 bg-[#2d2210] text-[#ffe18c]'
                    : 'border-[#33271d] bg-[#19130e] text-[#6d5c4c]'
                }`}
              >
                <Coins className="h-3 w-3" />
                <span>Colecionador</span>
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 ${
                  currentRunMedals.speed
                    ? 'border-[#6ec2f7]/60 bg-[#122533] text-[#9ad8ff]'
                    : 'border-[#33271d] bg-[#19130e] text-[#6d5c4c]'
                }`}
              >
                <Timer className="h-3 w-3" />
                <span>Veloz ≤ {formatClock(currentRunMedals.parTime)}</span>
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {hud.stageId < STAGES.length && (
                <button
                  type="button"
                  onClick={() => startStage(hud.stageId)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#e8b24f] px-4 py-2 text-xs sm:text-sm font-semibold text-[#17110b] hover:bg-[#f3c46b] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Próxima Fase ({jumpGlyph})</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={restartCurrentStage}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#4a3828] bg-[#1f1711] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#f2e4cc] hover:bg-[#2d2118] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Repetir</span>
              </button>
            </div>
          </div>
        )}

        {/* ==================== STAGE 12 BIBLICAL CUTSCENE ==================== */}
        {hud.mode === 'STORY' && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#120d0a] via-[#120d0a]/95 to-transparent px-3 pb-3 pt-8">
            <div className="mx-auto max-w-lg rounded-md border border-[#5a432b] bg-[#18110c]/95 p-3">
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#e8b24f]">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>{hud.storyVerse}</span>
                </span>
                <span className="font-mono tabular-nums text-[#a89580]">
                  {hud.storyIndex + 1}/{JESUS_ENCOUNTER_PAGES.length}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] sm:text-xs leading-relaxed text-[#f5ebd9]">
                {hud.storyText}
              </p>
              <div className="mt-2.5 flex justify-end">
                <button
                  type="button"
                  onClick={handleAdvanceStory}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#e8b24f] px-3.5 py-1.5 text-xs font-semibold text-[#17110b] hover:bg-[#f3c46b] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>
                    {hud.storyIndex + 1 < JESUS_ENCOUNTER_PAGES.length
                      ? `Continuar (${jumpGlyph})`
                      : 'Concluir Encontro'}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== FINAL VICTORY OVERLAY ==================== */}
        {hud.mode === 'VICTORY' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#100c09]/88 p-4 text-center backdrop-blur-[2px]">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e8b24f]">
              Lucas 19:9–10
            </p>
            <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#fff4dc]">
              “Hoje houve salvação nesta casa”
            </h2>
            <p className="mt-2 max-w-md text-[11px] sm:text-xs leading-relaxed text-[#dfd1be]">
              Zaqueu atravessou Jericó, subiu no sicômoro e foi chamado pelo nome por Jesus.
            </p>
            <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-md border border-[#e8b24f]/40 bg-[#22190f] px-3 py-1 text-[11px] font-semibold text-[#f5cf72]">
              <Trophy className="h-3.5 w-3.5" />
              <span>
                {medalTotals.earned}/{medalTotals.total} medalhas conquistadas em Jericó
              </span>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => startStage(0)}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#e8b24f] px-4 py-2 text-xs sm:text-sm font-semibold text-[#17110b] hover:bg-[#f3c46b] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Jogar Novamente</span>
              </button>
              <button
                type="button"
                onClick={openStageSelect}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#5a4532] bg-[#1f1711] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#f2e4cc] hover:bg-[#2d2118] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Grid className="h-3.5 w-3.5 text-[#e8b24f]" />
                <span>Todas as 12 Fases</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </ConsoleShell>
    <OfflineIndicator />
    </>
  );
}
