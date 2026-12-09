import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  Coins,
  Eye,
  EyeOff,
  Gamepad2,
  Grid,
  Mountain,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { TouchControls } from './components/TouchControls';
import { gameAudio } from './game/audio';
import { GamepadController } from './game/gamepad';
import {
  CH,
  CW,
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
import type { GameRuntime, HudSnapshot, SavedProgress, StealthState } from './game/types';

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
  ROOFTOP: { label: 'No Telhado', color: 'text-[#89c9f0]', Icon: Mountain },
  SNEAK: { label: 'Agachado', color: 'text-[#e8c674]', Icon: Shield },
  VISIBLE: { label: 'Visível', color: 'text-[#d9cbb8]', Icon: Eye },
  ALERT: { label: 'Em Alerta', color: 'text-[#ff7066]', Icon: AlertTriangle },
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
  const [muted, setMuted] = useState(false);
  const [gamepadName, setGamepadName] = useState<string | null>(null);
  const [showTouchPad, setShowTouchPad] = useState(false);

  const syncHudNow = useCallback(() => {
    if (!runtimeRef.current) return;
    setHud(buildHudSnapshot(runtimeRef.current));
  }, []);

  const refreshProgress = useCallback(() => {
    setProgress(loadProgress());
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
    state.mode = 'STAGE_SELECT';
    refreshProgress();
    syncHudNow();
  }, [refreshProgress, syncHudNow]);

  const togglePause = useCallback(() => {
    const state = runtimeRef.current;
    if (!state) return;
    if (state.mode === 'PLAYING') {
      state.mode = 'PAUSED';
      gameAudio.play('ui');
      syncHudNow();
    } else if (state.mode === 'PAUSED') {
      state.mode = 'PLAYING';
      gameAudio.play('ui');
      syncHudNow();
    }
  }, [syncHudNow]);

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

  const handleToggleMute = useCallback(() => {
    const nextMuted = gameAudio.toggleMute();
    setMuted(nextMuted);
    if (!nextMuted) {
      gameAudio.unlock();
      gameAudio.play('ui');
    }
  }, []);

  // Detect coarse pointer (touch devices) automatically
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const coarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (coarse) setShowTouchPad(true);
  }, []);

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

      // Overlay confirmations
      if (state.mode === 'TITLE') {
        if (key === 'Enter' || key === ' ') {
          startStage(0);
        }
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
        if (key === 'Enter' || key === ' ') {
          openStageSelect();
        }
        return;
      }

      if (key === 'Escape' || key === 'p' || key === 'P') {
        if (state.mode === 'STAGE_SELECT') {
          state.mode = 'TITLE';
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
      if (key === 'ArrowUp' || key === 'w' || key === 'W') {
        inp.up = true;
      }
      if (key === 'ArrowDown' || key === 's' || key === 'S') inp.down = true;
      if (key === 'Shift' || key === 'c' || key === 'C') inp.crouch = true;

      if (key === ' ' || key === 'Spacebar' || key === 'k' || key === 'K' || key === 'z' || key === 'Z') {
        if (!e.repeat) {
          inp.jumpQueued = true;
        }
        keyJumpHeldRef.current = true;
      }

      if (key === 'e' || key === 'E' || key === 'x' || key === 'X' || key === 'j' || key === 'J') {
        if (!e.repeat) {
          inp.actQueued = true;
        }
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
      if (key === ' ' || key === 'Spacebar' || key === 'k' || key === 'K' || key === 'z' || key === 'Z') {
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

  // Main simulation + Gamepad API + 60fps render loop
  useEffect(() => {
    ensureSpritesLoaded();
    ensureTilesetsLoaded();

    if (!rendererRef.current) {
      rendererRef.current = new PlatformRenderer();
    }

    const gp = new GamepadController((connected, name) => {
      setGamepadName(connected ? name ?? 'Controle conectado' : null);
    });
    gp.attach();
    gamepadRef.current = gp;

    // Immediate first frame draw on mount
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

      // Poll Web Gamepad API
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
        } else if (state.mode === 'PLAYING' || state.mode === 'PAUSED') {
          if (pad.pausePressed) {
            togglePause();
          } else if (pad.restartPressed && state.mode === 'PLAYING') {
            restartCurrentStage();
          } else if (state.mode === 'PLAYING') {
            if (pad.jumpPressed) {
              gameAudio.unlock();
              inp.jumpQueued = true;
            }
            if (pad.actPressed) {
              gameAudio.unlock();
              inp.actQueued = true;
            }
          }
        }
      }

      inp.jumpHeld = keyJumpHeldRef.current || touchJumpHeldRef.current || pad.jumpHeld;

      const events = stepGame(state, inp, dt);

      // Haptic rumble feedback for connected controllers
      if (events.bounced) gp.rumble(70, 0.35, 0.15);
      if (events.checkpoint) gp.rumble(120, 0.3, 0.35);
      if (events.caught) gp.rumble(260, 0.65, 0.9);
      if (events.stageCleared || events.storyStarted) {
        gp.rumble(220, 0.4, 0.55);
        refreshProgress();
      }

      // Render crisp 3x pixel canvas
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
        events.coinCollected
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
  }, [handleAdvanceStory, openStageSelect, refreshProgress, restartCurrentStage, startStage, togglePause]);

  const stealthInfo = STEALTH_META[hud.stealthState];
  const StealthIcon = stealthInfo.Icon;
  const activeStage = STAGES[Math.max(0, hud.stageId - 1)] ?? STAGES[0];
  const clearedCount = Object.values(progress.stages).filter((r) => r.cleared).length;

  return (
    <div className="min-h-screen w-full bg-[#120d0a] text-[#f3e9d8] flex flex-col items-center justify-between px-3 py-3 sm:px-6 sm:py-4">
      {/* Top Bar */}
      <header className="w-full max-w-[820px] flex items-center justify-between gap-3 pb-2.5 border-b border-[#2c2118]">
        <div className="min-w-0">
          <h1 className="font-display text-base sm:text-lg font-bold tracking-wide text-[#f7e7c8] truncate">
            Zaqueu: Os Telhados de Jericó
          </h1>
          <p className="text-xs text-[#a89580] truncate">
            Fase {hud.stageId}/12 · {hud.stageTitle}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={openStageSelect}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#3a2c20] bg-[#1c140f] px-2.5 py-1.5 text-xs font-medium text-[#ebd9bc] hover:bg-[#2a1f17] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Grid className="h-3.5 w-3.5 text-[#e8b24f]" />
            <span>Fases</span>
          </button>

          {hud.mode === 'PLAYING' && (
            <>
              <button
                type="button"
                onClick={restartCurrentStage}
                title="Reiniciar fase (R)"
                className="inline-flex items-center gap-1 rounded-md border border-[#3a2c20] bg-[#1c140f] px-2.5 py-1.5 text-xs font-medium text-[#ebd9bc] hover:bg-[#2a1f17] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reiniciar</span>
              </button>

              <button
                type="button"
                onClick={togglePause}
                title="Pausar (P / Esc)"
                className="inline-flex items-center gap-1 rounded-md border border-[#3a2c20] bg-[#1c140f] px-2.5 py-1.5 text-xs font-medium text-[#ebd9bc] hover:bg-[#2a1f17] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Pause className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Pausar</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? 'Ativar som' : 'Silenciar som'}
            className="inline-flex items-center justify-center rounded-md border border-[#3a2c20] bg-[#1c140f] p-1.5 text-[#ebd9bc] hover:bg-[#2a1f17] transition-colors shrink-0 cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4 text-[#a89580]" /> : <Volume2 className="h-4 w-4 text-[#e8b24f]" />}
          </button>
        </div>
      </header>

      {/* Main Stage Viewport */}
      <main className="w-full max-w-[820px] flex-1 flex flex-col justify-center py-2.5">
        {/* Compact In-Game HUD Strip */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-xs">
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center gap-1.5 font-semibold ${stealthInfo.color}`}>
              <StealthIcon className="h-3.5 w-3.5" />
              <span>{stealthInfo.label}</span>
            </span>

            <span className="text-[#4a392a]">·</span>

            <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#f2ca6b]">
              <Coins className="h-3.5 w-3.5" />
              <span>
                {hud.coins}/{hud.totalCoins}
              </span>
            </span>

            <span className="text-[#4a392a]">·</span>

            <span className="font-mono tabular-nums text-[#cbbba6]">
              {formatClock(hud.elapsed)}
            </span>
          </div>

          <div className="flex items-center gap-2 min-w-[140px]">
            <span className="text-[11px] text-[#a89580] whitespace-nowrap">
              {activeStage.goalKind === 'sycamore' ? 'Sicômoro' : 'Portão'}
            </span>
            <div className="h-1.5 w-24 sm:w-32 overflow-hidden rounded-full bg-[#261c15]">
              <div
                className="h-full bg-[#e8b24f] transition-[width] duration-150"
                style={{ width: `${hud.progressPct}%` }}
              />
            </div>
            <span className="font-mono text-[11px] tabular-nums text-[#d6c4ab] w-8 text-right">
              {hud.progressPct}%
            </span>
          </div>
        </div>

        {/* 3:2 Pixel Canvas Frame */}
        <div className="relative w-full aspect-[3/2] overflow-hidden rounded-lg border border-[#3c2d20] bg-[#0e0a07] shadow-2xl">
          <canvas
            ref={canvasRef}
            width={CW}
            height={CH}
            className="pixel-canvas block h-full w-full"
          />

          {/* In-game contextual tip / checkpoint / caught banner */}
          {hud.mode === 'PLAYING' && hud.bannerText && (
            <div className="pointer-events-none absolute inset-x-3 top-3 flex justify-center">
              <div
                className={`max-w-[92%] rounded-md border px-3 py-1.5 text-center text-xs sm:text-sm font-medium backdrop-blur-sm ${
                  hud.bannerKind === 'caught'
                    ? 'border-[#d6453d]/70 bg-[#2b100f]/90 text-[#ffd5d1]'
                    : hud.bannerKind === 'checkpoint'
                    ? 'border-[#59c282]/70 bg-[#112419]/90 text-[#cdf8dc]'
                    : 'border-[#e8b24f]/50 bg-[#1a130d]/90 text-[#f7e7c8]'
                }`}
              >
                {hud.bannerText}
              </div>
            </div>
          )}

          {/* Contextual proximity action hint */}
          {hud.mode === 'PLAYING' && hud.nearPrompt && (
            <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
              <div className="rounded-md border border-[#e8b24f]/60 bg-[#16100b]/90 px-3 py-1 text-xs font-medium text-[#fde6b0]">
                {hud.nearPrompt}
              </div>
            </div>
          )}

          {/* ==================== TITLE OVERLAY ==================== */}
          {hud.mode === 'TITLE' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#120d0a]/72 p-5 text-center backdrop-blur-[2px]">
              <p className="text-xs font-medium tracking-widest uppercase text-[#e8b24f]">
                Lucas 19:1–10 · Jericó
              </p>
              <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#fff3da]">
                Zaqueu
              </h2>
              <p className="font-display text-sm sm:text-base text-[#e3cca6]">
                Os Telhados de Jericó
              </p>
              <p className="mt-3 max-w-md text-xs sm:text-sm leading-relaxed text-[#d9cbb8]">
                Corra pelos mercados, salte sobre toldos, escale torres evitando os soldados romanos e suba no sicômoro até o encontro com Jesus.
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => startStage(0)}
                  className="inline-flex items-center gap-2 rounded-md bg-[#e8b24f] px-5 py-2.5 text-sm font-semibold text-[#17110b] hover:bg-[#f3c46b] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Iniciar Jornada</span>
                </button>
                <button
                  type="button"
                  onClick={openStageSelect}
                  className="inline-flex items-center gap-2 rounded-md border border-[#5a4532] bg-[#1f1711]/90 px-4 py-2.5 text-sm font-medium text-[#f2e4cc] hover:bg-[#2d2118] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Grid className="h-4 w-4 text-[#e8b24f]" />
                  <span>Selecionar Fase (1–12)</span>
                </button>
              </div>
            </div>
          )}

          {/* ==================== 12-STAGE SELECTOR OVERLAY ==================== */}
          {hud.mode === 'STAGE_SELECT' && (
            <div className="absolute inset-0 flex flex-col bg-[#120d0a]/94 p-3 sm:p-5 overflow-y-auto">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#2e2218]">
                <div>
                  <h2 className="font-display text-base sm:text-lg font-bold text-[#fae8c7]">
                    Jornada por Jericó · 12 Fases
                  </h2>
                  <p className="text-[11px] sm:text-xs text-[#a89580]">
                    {clearedCount}/12 concluídas · Escolha qualquer fase para jogar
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
                  className="rounded-md border border-[#443325] bg-[#1e1610] px-3 py-1.5 text-xs font-medium text-[#eadac0] hover:bg-[#2c2017] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Voltar
                </button>
              </div>

              <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
                {STAGES.map((st, idx) => {
                  const rec = progress.stages[st.id];
                  const isCurrent = idx === hud.stageId - 1;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => startStage(idx)}
                      className={`group flex flex-col items-start rounded-md border p-2.5 text-left transition-colors cursor-pointer ${
                        isCurrent
                          ? 'border-[#e8b24f] bg-[#291e14]'
                          : 'border-[#33261b] bg-[#1a130e] hover:border-[#6e5238] hover:bg-[#231912]'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-1">
                        <span className="font-mono text-[11px] font-semibold text-[#e8b24f]">
                          Fase {String(st.id).padStart(2, '0')}
                        </span>
                        {rec?.cleared ? (
                          <span className="inline-flex items-center gap-0.5 text-[11px] text-[#74dc9b]">
                            <Check className="h-3 w-3" />
                            <span>{rec.bestTime != null ? formatClock(rec.bestTime) : 'OK'}</span>
                          </span>
                        ) : (
                          <span className="text-[10px] text-[#8d7c69]">
                            {st.id === 1 ? 'Intro' : st.id === 12 ? 'Final' : ''}
                          </span>
                        )}
                      </div>
                      <span className="mt-1 text-xs font-semibold text-[#f5ead7] line-clamp-1">
                        {st.title}
                      </span>
                      <span className="mt-0.5 text-[10px] text-[#9e8c78] line-clamp-1">
                        {st.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== PAUSE OVERLAY ==================== */}
          {hud.mode === 'PAUSED' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#120d0a]/82 p-5 text-center backdrop-blur-[2px]">
              <h2 className="font-display text-2xl font-bold text-[#fae8c7]">Pausado</h2>
              <p className="mt-1 text-xs text-[#b5a38e]">
                Fase {hud.stageId} · {hud.stageTitle}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={togglePause}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#e8b24f] px-4 py-2 text-sm font-semibold text-[#17110b] hover:bg-[#f3c46b] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Continuar</span>
                </button>
                <button
                  type="button"
                  onClick={restartCurrentStage}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#4a3828] bg-[#1f1711] px-4 py-2 text-sm font-medium text-[#f2e4cc] hover:bg-[#2d2118] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Reiniciar</span>
                </button>
                <button
                  type="button"
                  onClick={openStageSelect}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#4a3828] bg-[#1f1711] px-4 py-2 text-sm font-medium text-[#f2e4cc] hover:bg-[#2d2118] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Grid className="h-4 w-4" />
                  <span>Fases</span>
                </button>
              </div>
            </div>
          )}

          {/* ==================== STAGE CLEAR OVERLAY ==================== */}
          {hud.mode === 'STAGE_CLEAR' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#120d0a]/86 p-5 text-center backdrop-blur-[2px]">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#74dc9b]">
                Fase {hud.stageId} Concluída
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#fff2d6]">
                {hud.stageTitle}
              </h2>
              <p className="mt-2 max-w-md text-xs italic text-[#d8c4a4]">
                {hud.stageScripture}
              </p>

              <div className="mt-4 flex items-center gap-5 text-xs font-mono tabular-nums text-[#e6d7c3]">
                <span>Tempo {formatClock(hud.elapsed)}</span>
                <span className="text-[#4f3d2d]">·</span>
                <span className="text-[#f2ca6b]">
                  Moedas {hud.coins}/{hud.totalCoins}
                </span>
                <span className="text-[#4f3d2d]">·</span>
                <span>Alertas {hud.caughtCount}</span>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                {hud.stageId < STAGES.length && (
                  <button
                    type="button"
                    onClick={() => startStage(hud.stageId)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#e8b24f] px-5 py-2.5 text-sm font-semibold text-[#17110b] hover:bg-[#f3c46b] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Próxima Fase</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={restartCurrentStage}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#4a3828] bg-[#1f1711] px-4 py-2.5 text-sm font-medium text-[#f2e4cc] hover:bg-[#2d2118] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Repetir</span>
                </button>
              </div>
            </div>
          )}

          {/* ==================== STAGE 12 BIBLICAL CUTSCENE ==================== */}
          {hud.mode === 'STORY' && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#120d0a] via-[#120d0a]/95 to-transparent px-4 pb-4 pt-10">
              <div className="mx-auto max-w-xl rounded-md border border-[#5a432b] bg-[#18110c]/95 p-3.5 sm:p-4">
                <div className="flex items-center justify-between gap-2 text-xs text-[#e8b24f]">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>{hud.storyVerse}</span>
                  </span>
                  <span className="font-mono tabular-nums text-[#a89580]">
                    {hud.storyIndex + 1}/{JESUS_ENCOUNTER_PAGES.length}
                  </span>
                </div>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#f5ebd9]">
                  {hud.storyText}
                </p>
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={handleAdvanceStory}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#e8b24f] px-4 py-1.5 text-xs sm:text-sm font-semibold text-[#17110b] hover:bg-[#f3c46b] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>
                      {hud.storyIndex + 1 < JESUS_ENCOUNTER_PAGES.length
                        ? 'Continuar'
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
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#120d0a]/88 p-5 text-center backdrop-blur-[2px]">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#e8b24f]">
                Lucas 19:9–10
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#fff4dc]">
                “Hoje houve salvação nesta casa”
              </h2>
              <p className="mt-2.5 max-w-md text-xs sm:text-sm leading-relaxed text-[#dfd1be]">
                Zaqueu atravessou Jericó, subiu no sicômoro e foi chamado pelo nome por Jesus. Uma jornada de agilidade, coragem e transformação.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => startStage(0)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#e8b24f] px-5 py-2.5 text-sm font-semibold text-[#17110b] hover:bg-[#f3c46b] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Jogar Novamente</span>
                </button>
                <button
                  type="button"
                  onClick={openStageSelect}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#5a4532] bg-[#1f1711] px-4 py-2.5 text-sm font-medium text-[#f2e4cc] hover:bg-[#2d2118] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Grid className="h-4 w-4 text-[#e8b24f]" />
                  <span>Todas as 12 Fases</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Touch Gamepad (shown on touch screens or toggled manually) */}
        {showTouchPad && hud.mode === 'PLAYING' && (
          <TouchControls
            inputRef={inputRef}
            isHidden={hud.isHidden}
            isCrouching={hud.isCrouching}
            nearPrompt={hud.nearPrompt}
            onJumpDown={() => {
              gameAudio.unlock();
              inputRef.current.jumpQueued = true;
              touchJumpHeldRef.current = true;
            }}
            onJumpUp={() => {
              touchJumpHeldRef.current = false;
            }}
            onAction={() => {
              gameAudio.unlock();
              inputRef.current.actQueued = true;
            }}
          />
        )}
      </main>

      {/* Clean Controls Footer */}
      <footer className="w-full max-w-[820px] flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#2c2118] text-[11px] text-[#9e8c78]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>Mover / Escalar: WASD ou Setas</span>
          <span className="text-[#4a392a]">·</span>
          <span>Pular: Espaço</span>
          <span className="text-[#4a392a]">·</span>
          <span>Esconder: E</span>
          <span className="text-[#4a392a]">·</span>
          <span>Agachar: Shift / ↓</span>
        </div>

        <div className="flex items-center gap-3">
          {gamepadName && (
            <span className="inline-flex items-center gap-1 text-[#74dc9b]">
              <Gamepad2 className="h-3.5 w-3.5" />
              <span>{gamepadName}</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowTouchPad((v) => !v)}
            className="text-[#cbbba6] hover:text-[#f5c768] transition-colors cursor-pointer whitespace-nowrap"
          >
            {showTouchPad ? 'Ocultar controle na tela' : 'Controle na tela'}
          </button>
        </div>
      </footer>
    </div>
  );
}
