import React from 'react';
import {
  Gamepad2,
  Grid,
  Menu,
  Music,
  RotateCcw,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GamepadTheme, InputState } from '../game/types';
import { PWAInstallButton } from './PWAInstallButton';

export type FaceAction = 'jump' | 'throw' | 'hide' | 'crouch';

interface FaceButtonSpec {
  pos: 'top' | 'left' | 'right' | 'bottom';
  label: string;
  action: FaceAction;
  actionHint: string;
  textColor: string;
  ringColor: string;
}

interface ConsoleThemeSpec {
  id: GamepadTheme;
  name: string;
  shellBg: string;
  wingBg: string;
  bezelBorder: string;
  lLabel: string;
  rLabel: string;
  dpadArrowColor: string;
  dpadStyle: 'cross' | 'separate';
  accentText: string;
  faceButtons: FaceButtonSpec[];
}

export const CONSOLE_THEMES: Record<GamepadTheme, ConsoleThemeSpec> = {
  xbox: {
    id: 'xbox',
    name: 'Xbox',
    shellBg: 'bg-gradient-to-b from-[#23262e] via-[#171920] to-[#111318]',
    wingBg: 'bg-gradient-to-b from-[#242830] to-[#15171d]',
    bezelBorder: 'border-[#333947]',
    lLabel: 'LB',
    rLabel: 'RB',
    dpadArrowColor: 'text-[#6be07b]',
    dpadStyle: 'cross',
    accentText: 'text-[#6be07b]',
    faceButtons: [
      {
        pos: 'top',
        label: 'Y',
        action: 'throw',
        actionHint: 'Pedra',
        textColor: 'text-[#f5cf58]',
        ringColor: 'border-[#f5cf58]/40 active:border-[#f5cf58]',
      },
      {
        pos: 'left',
        label: 'X',
        action: 'hide',
        actionHint: 'Ocultar',
        textColor: 'text-[#55aaff]',
        ringColor: 'border-[#55aaff]/40 active:border-[#55aaff]',
      },
      {
        pos: 'right',
        label: 'B',
        action: 'crouch',
        actionHint: 'Agachar',
        textColor: 'text-[#f2605c]',
        ringColor: 'border-[#f2605c]/40 active:border-[#f2605c]',
      },
      {
        pos: 'bottom',
        label: 'A',
        action: 'jump',
        actionHint: 'Pular',
        textColor: 'text-[#62de74]',
        ringColor: 'border-[#62de74]/40 active:border-[#62de74]',
      },
    ],
  },
  playstation: {
    id: 'playstation',
    name: 'PlayStation',
    shellBg: 'bg-gradient-to-b from-[#212634] via-[#151924] to-[#0f121a]',
    wingBg: 'bg-gradient-to-b from-[#232938] to-[#141824]',
    bezelBorder: 'border-[#394563]',
    lLabel: 'L1',
    rLabel: 'R1',
    dpadArrowColor: 'text-[#9cb8eb]',
    dpadStyle: 'cross',
    accentText: 'text-[#63a9ff]',
    faceButtons: [
      {
        pos: 'top',
        label: '△',
        action: 'throw',
        actionHint: 'Pedra',
        textColor: 'text-[#42deb0]',
        ringColor: 'border-[#42deb0]/45 active:border-[#42deb0]',
      },
      {
        pos: 'left',
        label: '□',
        action: 'hide',
        actionHint: 'Ocultar',
        textColor: 'text-[#f083bd]',
        ringColor: 'border-[#f083bd]/45 active:border-[#f083bd]',
      },
      {
        pos: 'right',
        label: '○',
        action: 'crouch',
        actionHint: 'Agachar',
        textColor: 'text-[#ff7575]',
        ringColor: 'border-[#ff7575]/45 active:border-[#ff7575]',
      },
      {
        pos: 'bottom',
        label: '✕',
        action: 'jump',
        actionHint: 'Pular',
        textColor: 'text-[#63a9ff]',
        ringColor: 'border-[#63a9ff]/45 active:border-[#63a9ff]',
      },
    ],
  },
  nintendo: {
    id: 'nintendo',
    name: 'Nintendo',
    shellBg: 'bg-gradient-to-b from-[#333840] via-[#252930] to-[#1b1e24]',
    wingBg: 'bg-gradient-to-b from-[#3d434d] to-[#2b3038]',
    bezelBorder: 'border-[#4b525e]',
    lLabel: 'L',
    rLabel: 'R',
    dpadArrowColor: 'text-[#e5e9f0]',
    dpadStyle: 'separate',
    accentText: 'text-[#ff6b57]',
    faceButtons: [
      {
        pos: 'top',
        label: 'X',
        action: 'hide',
        actionHint: 'Ocultar',
        textColor: 'text-[#f0f3f7]',
        ringColor: 'border-[#7c8594]/50 active:border-[#e8eef7]',
      },
      {
        pos: 'left',
        label: 'Y',
        action: 'throw',
        actionHint: 'Pedra',
        textColor: 'text-[#ffd45e]',
        ringColor: 'border-[#ffd45e]/50 active:border-[#ffd45e]',
      },
      {
        pos: 'right',
        label: 'A',
        action: 'crouch',
        actionHint: 'Agachar',
        textColor: 'text-[#ff786b]',
        ringColor: 'border-[#ff786b]/50 active:border-[#ff786b]',
      },
      {
        pos: 'bottom',
        label: 'B',
        action: 'jump',
        actionHint: 'Pular',
        textColor: 'text-[#74e08a]',
        ringColor: 'border-[#74e08a]/50 active:border-[#74e08a]',
      },
    ],
  },
};

interface ConsoleShellProps {
  theme: GamepadTheme;
  onThemeChange: (theme: GamepadTheme) => void;
  inputRef: React.MutableRefObject<InputState>;
  muted: boolean;
  onToggleMute: () => void;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  gamepadName: string | null;
  stageLabel: string;
  isHidden: boolean;
  isCrouching: boolean;
  stoneReady: boolean;
  dashReady: boolean;
  onJumpDown: () => void;
  onJumpUp: () => void;
  onHidePress: () => void;
  onThrowPress: () => void;
  onDashPress: () => void;
  onCrouchChange: (held: boolean) => void;
  onSelectPress: () => void;
  onStartPress: () => void;
  onRestartPress: () => void;
  onSettingsPress: () => void;
  onNavDir?: (dir: 'up' | 'down' | 'left' | 'right') => void;
  onBackPress?: () => void;
  children: React.ReactNode;
}

export const ConsoleShell: React.FC<ConsoleShellProps> = ({
  theme,
  onThemeChange,
  inputRef,
  muted,
  onToggleMute,
  musicEnabled,
  onToggleMusic,
  gamepadName,
  stageLabel,
  isHidden,
  isCrouching,
  stoneReady,
  dashReady,
  onJumpDown,
  onJumpUp,
  onHidePress,
  onThrowPress,
  onDashPress,
  onCrouchChange,
  onSelectPress,
  onStartPress,
  onRestartPress,
  onSettingsPress,
  onNavDir,
  onBackPress,
  children,
}) => {
  const spec = CONSOLE_THEMES[theme];

  const bindDir = (
    field: 'padUp' | 'padDown' | 'padLeft' | 'padRight',
    navDir: 'up' | 'down' | 'left' | 'right'
  ) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      inputRef.current[field] = true;
      onNavDir?.(navDir);
    },
    onPointerUp: (e: React.PointerEvent) => {
      e.preventDefault();
      inputRef.current[field] = false;
    },
    onPointerCancel: () => {
      inputRef.current[field] = false;
    },
    onPointerLeave: () => {
      inputRef.current[field] = false;
    },
  });

  const bindFaceAction = (action: FaceAction) => {
    if (action === 'jump') {
      return {
        onPointerDown: (e: React.PointerEvent) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
          onJumpDown();
        },
        onPointerUp: (e: React.PointerEvent) => {
          e.preventDefault();
          onJumpUp();
        },
        onPointerCancel: () => onJumpUp(),
        onPointerLeave: () => onJumpUp(),
      };
    }
    if (action === 'crouch') {
      return {
        onPointerDown: (e: React.PointerEvent) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
          onCrouchChange(true);
          onBackPress?.();
        },
        onPointerUp: (e: React.PointerEvent) => {
          e.preventDefault();
          onCrouchChange(false);
        },
        onPointerCancel: () => onCrouchChange(false),
        onPointerLeave: () => onCrouchChange(false),
      };
    }
    if (action === 'throw') {
      return {
        onPointerDown: (e: React.PointerEvent) => {
          e.preventDefault();
          onThrowPress();
        },
      };
    }
    return {
      onPointerDown: (e: React.PointerEvent) => {
        e.preventDefault();
        onHidePress();
      },
    };
  };

  const renderFaceButton = (btn: FaceButtonSpec) => {
    const isActiveHighlight =
      (btn.action === 'crouch' && isCrouching) ||
      (btn.action === 'hide' && isHidden);
    const isCooling = btn.action === 'throw' && !stoneReady;

    return (
      <button
        key={btn.pos}
        type="button"
        title={`${btn.label} · ${btn.actionHint}`}
        aria-label={`${btn.label} - ${btn.actionHint}`}
        {...bindFaceAction(btn.action)}
        className={`group relative flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-full border-2 bg-gradient-to-b from-[#2b303a] to-[#12151b] shadow-[0_4px_10px_rgba(0,0,0,0.65),inset_0_1px_1px_rgba(255,255,255,0.16)] active:translate-y-[1px] active:shadow-[0_2px_4px_rgba(0,0,0,0.8)] touch-none select-none cursor-pointer transition-all ${
          btn.ringColor
        } ${isActiveHighlight ? 'ring-2 ring-[#e8b24f]/70' : ''} ${
          isCooling ? 'opacity-60' : ''
        }`}
      >
        <span className={`font-sans text-lg sm:text-xl font-bold leading-none ${btn.textColor}`}>
          {btn.label}
        </span>
      </button>
    );
  };

  const topBtn = spec.faceButtons.find((b) => b.pos === 'top')!;
  const leftBtn = spec.faceButtons.find((b) => b.pos === 'left')!;
  const rightBtn = spec.faceButtons.find((b) => b.pos === 'right')!;
  const bottomBtn = spec.faceButtons.find((b) => b.pos === 'bottom')!;

  return (
    <div className="min-h-screen w-full bg-[#090b0f] text-[#eceef2] flex flex-col items-center justify-center p-1.5 sm:p-3 lg:p-5 select-none">
      {/* Handheld Console Chassis */}
      <div
        className={`relative w-full max-w-[1160px] rounded-[28px] sm:rounded-[40px] border ${spec.bezelBorder} ${spec.shellBg} shadow-[0_24px_60px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(255,255,255,0.12)] overflow-hidden`}
      >
        {/* Top Console Status & Gamepad Switcher Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 bg-black/25 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-2 min-w-0">
            <Gamepad2 className={`h-4 w-4 shrink-0 ${spec.accentText}`} />
            <span className="font-display text-xs sm:text-sm font-bold tracking-wide text-[#f6ead3] truncate">
              Zaqueu · Jericó
            </span>
            <span className="hidden md:inline text-white/20">·</span>
            <span className="hidden md:inline text-xs text-[#a9b3c4] truncate">
              {stageLabel}
            </span>
          </div>

          {/* Console Selector: Nintendo / PlayStation / Xbox */}
          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Escolher estilo do gamepad"
              className="inline-flex items-center rounded-lg border border-white/10 bg-black/40 p-0.5"
            >
              {(['nintendo', 'playstation', 'xbox'] as GamepadTheme[]).map((id) => {
                const active = theme === id;
                const label =
                  id === 'nintendo' ? 'Nintendo' : id === 'playstation' ? 'PlayStation' : 'Xbox';
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onThemeChange(id)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-white/15 text-white shadow-sm'
                        : 'text-[#9aa3b2] hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {gamepadName && (
              <span className="hidden lg:inline text-[11px] text-[#74dc9b] whitespace-nowrap">
                USB/BT: {gamepadName}
              </span>
            )}

            <PWAInstallButton />

            <button
              type="button"
              onClick={onSettingsPress}
              title="Configurações do Console"
              aria-label="Configurações do Console"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-black/35 text-[#cfd6e3] hover:bg-white/10 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <Settings className="h-3.5 w-3.5 text-[#70b8ff]" />
            </button>

            <button
              type="button"
              onClick={onToggleMusic}
              title={musicEnabled ? 'Desligar música de Jericó' : 'Ligar música de Jericó'}
              aria-label={musicEnabled ? 'Desligar música' : 'Ligar música'}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-black/35 text-[#cfd6e3] hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <Music
                className={`h-3.5 w-3.5 ${
                  musicEnabled && !muted ? 'text-[#74dc9b]' : 'text-[#6c7585] opacity-55'
                }`}
              />
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? 'Ativar áudio' : 'Silenciar áudio'}
              aria-label={muted ? 'Ativar áudio' : 'Silenciar áudio'}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-black/35 text-[#cfd6e3] hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5 text-[#8c95a6]" /> : <Volume2 className="h-3.5 w-3.5 text-[#f0c766]" />}
            </button>
          </div>
        </div>

        {/* Main Handheld Body: Left Grip | Center Screen | Right Grip */}
        <div className="grid grid-cols-1 lg:grid-cols-[190px_minmax(0,1fr)_190px] xl:grid-cols-[216px_minmax(0,1fr)_216px] items-stretch">
          {/* ==================== LEFT GRIP (Desktop / Landscape) ==================== */}
          <div
            className={`hidden lg:flex flex-col items-center justify-between border-r border-white/8 ${spec.wingBg} px-4 py-5`}
          >
            {/* L Shoulder Bumper */}
            <button
              type="button"
              title={`${spec.lLabel} · Furtivo`}
              aria-label={`${spec.lLabel} - Segurar para agachar`}
              onPointerDown={(e) => {
                e.preventDefault();
                (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
                onCrouchChange(true);
              }}
              onPointerUp={(e) => {
                e.preventDefault();
                onCrouchChange(false);
              }}
              onPointerCancel={() => onCrouchChange(false)}
              onPointerLeave={() => onCrouchChange(false)}
              className={`flex h-10 w-32 items-center justify-center rounded-xl border border-white/15 bg-gradient-to-b from-[#343a46] to-[#171b22] shadow-[0_5px_12px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.2)] active:translate-y-[1px] touch-none cursor-pointer transition-all ${
                isCrouching ? 'ring-2 ring-[#e8b24f]' : ''
              }`}
            >
              <span className="font-mono text-sm font-bold text-white leading-none">
                {spec.lLabel}
              </span>
            </button>

            {/* Brand Emblem + Sculpted Circular D-Pad */}
            <div className="flex flex-col items-center gap-4 my-auto">
              <span className={`font-display text-xs font-bold tracking-widest uppercase ${spec.accentText}`}>
                {spec.name}
              </span>

              <div
                className="relative flex h-36 w-36 items-center justify-center rounded-full border border-white/10 bg-gradient-to-b from-[#171a21] to-[#262b36] shadow-[inset_0_4px_12px_rgba(0,0,0,0.75)]"
                aria-label="Direcional D-Pad"
              >
                <div className="grid grid-cols-3 grid-rows-3 gap-1">
                  <div />
                  <button
                    type="button"
                    aria-label="Subir ou escalar"
                    {...bindDir('padUp', 'up')}
                    className={`flex h-10 w-10 items-center justify-center border border-white/12 bg-gradient-to-b from-[#343944] to-[#1b1f26] shadow-[0_3px_6px_rgba(0,0,0,0.65)] active:translate-y-[1px] touch-none cursor-pointer ${
                      spec.dpadStyle === 'separate' ? 'rounded-full' : 'rounded-t-md'
                    }`}
                  >
                    <span className={`text-xs ${spec.dpadArrowColor}`}>▲</span>
                  </button>
                  <div />

                  <button
                    type="button"
                    aria-label="Esquerda"
                    {...bindDir('padLeft', 'left')}
                    className={`flex h-10 w-10 items-center justify-center border border-white/12 bg-gradient-to-b from-[#343944] to-[#1b1f26] shadow-[0_3px_6px_rgba(0,0,0,0.65)] active:translate-y-[1px] touch-none cursor-pointer ${
                      spec.dpadStyle === 'separate' ? 'rounded-full' : 'rounded-l-md'
                    }`}
                  >
                    <span className={`text-xs ${spec.dpadArrowColor}`}>◄</span>
                  </button>
                  <div className="flex h-10 w-10 items-center justify-center">
                    <div className="h-4 w-4 rounded-full bg-[#13161c] shadow-inner" />
                  </div>
                  <button
                    type="button"
                    aria-label="Direita"
                    {...bindDir('padRight', 'right')}
                    className={`flex h-10 w-10 items-center justify-center border border-white/12 bg-gradient-to-b from-[#343944] to-[#1b1f26] shadow-[0_3px_6px_rgba(0,0,0,0.65)] active:translate-y-[1px] touch-none cursor-pointer ${
                      spec.dpadStyle === 'separate' ? 'rounded-full' : 'rounded-r-md'
                    }`}
                  >
                    <span className={`text-xs ${spec.dpadArrowColor}`}>►</span>
                  </button>

                  <div />
                  <button
                    type="button"
                    aria-label="Baixo ou agachar"
                    {...bindDir('padDown', 'down')}
                    className={`flex h-10 w-10 items-center justify-center border border-white/12 bg-gradient-to-b from-[#343944] to-[#1b1f26] shadow-[0_3px_6px_rgba(0,0,0,0.65)] active:translate-y-[1px] touch-none cursor-pointer ${
                      spec.dpadStyle === 'separate' ? 'rounded-full' : 'rounded-b-md'
                    }`}
                  >
                    <span className={`text-xs ${spec.dpadArrowColor}`}>▼</span>
                  </button>
                  <div />
                </div>
              </div>
            </div>

            <div className="h-4" aria-hidden="true" />
          </div>

          {/* ==================== CENTER SCREEN BEZEL ==================== */}
          <div className="flex flex-col items-center justify-between bg-[#0f1116] px-2.5 py-2.5 sm:px-5 sm:py-4">
            <div className="w-full max-w-[740px]">{children}</div>

            {/* Center Bottom Handheld System Buttons (Select / Restart / Start) */}
            <div className="mt-3 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={onSelectPress}
                title="Fases (1–12)"
                aria-label="Selecionar Fase"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-gradient-to-b from-[#2f3542] to-[#161921] text-[#6be07b] shadow-[0_4px_10px_rgba(0,0,0,0.65)] active:translate-y-[1px] hover:border-white/30 transition-all cursor-pointer"
              >
                <Grid className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onRestartPress}
                title="Reiniciar fase (R)"
                aria-label="Reiniciar fase"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-gradient-to-b from-[#2a2f3a] to-[#14171e] text-[#f0c766] shadow-[0_3px_8px_rgba(0,0,0,0.65)] active:translate-y-[1px] hover:border-white/30 transition-all cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={onStartPress}
                title="Pausar / Menu (Esc)"
                aria-label="Pausar ou abrir menu"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-gradient-to-b from-[#2f3542] to-[#161921] text-[#63a9ff] shadow-[0_4px_10px_rgba(0,0,0,0.65)] active:translate-y-[1px] hover:border-white/30 transition-all cursor-pointer"
              >
                <Menu className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* ==================== RIGHT GRIP (Desktop / Landscape) ==================== */}
          <div
            className={`hidden lg:flex flex-col items-center justify-between border-l border-white/8 ${spec.wingBg} px-4 py-5`}
          >
            {/* R Shoulder Bumper = Agile Roll / Dash */}
            <button
              type="button"
              title={`${spec.rLabel} · Rolar`}
              aria-label={`${spec.rLabel} - Rolamento rápido`}
              onPointerDown={(e) => {
                e.preventDefault();
                onDashPress();
              }}
              className={`flex h-10 w-32 items-center justify-center rounded-xl border border-white/15 bg-gradient-to-b from-[#343a46] to-[#171b22] shadow-[0_5px_12px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.2)] active:translate-y-[1px] touch-none cursor-pointer transition-all ${
                dashReady ? '' : 'opacity-55'
              }`}
            >
              <span className="font-mono text-sm font-bold text-white leading-none">
                {spec.rLabel}
              </span>
            </button>

            {/* Speaker Grille Accent + 4-Button Diamond */}
            <div className="flex flex-col items-center gap-4 my-auto">
              {/* Subtle console speaker vents */}
              <div className="flex flex-col gap-1 opacity-40" aria-hidden="true">
                <div className="h-1 w-10 -rotate-12 rounded-full bg-black" />
                <div className="h-1 w-10 -rotate-12 rounded-full bg-black" />
                <div className="h-1 w-10 -rotate-12 rounded-full bg-black" />
              </div>

              <div className="grid grid-cols-3 grid-rows-3 place-items-center gap-1">
                <div />
                {renderFaceButton(topBtn)}
                <div />

                {renderFaceButton(leftBtn)}
                <div className="h-3 w-3 rounded-full bg-black/30" />
                {renderFaceButton(rightBtn)}

                <div />
                {renderFaceButton(bottomBtn)}
                <div />
              </div>
            </div>

            <div className="h-4" aria-hidden="true" />
          </div>

          {/* ==================== COMPACT BOTTOM GAMEPAD (Mobile / Tablet Portrait) ==================== */}
          <div
            className={`lg:hidden border-t border-white/10 ${spec.wingBg} px-3 py-3 sm:px-6`}
          >
            {/* L & R Shoulders row */}
            <div className="mb-3 flex items-center justify-between gap-4">
              <button
                type="button"
                title={`${spec.lLabel} · Furtivo`}
                aria-label={`${spec.lLabel} - Segurar para agachar`}
                onPointerDown={(e) => {
                  e.preventDefault();
                  (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
                  onCrouchChange(true);
                }}
                onPointerUp={(e) => {
                  e.preventDefault();
                  onCrouchChange(false);
                }}
                onPointerCancel={() => onCrouchChange(false)}
                onPointerLeave={() => onCrouchChange(false)}
                className={`flex h-9 w-24 items-center justify-center rounded-lg border border-white/15 bg-gradient-to-b from-[#343a46] to-[#171b22] text-xs font-semibold text-white touch-none ${
                  isCrouching ? 'ring-2 ring-[#e8b24f]' : ''
                }`}
              >
                <span className="font-mono font-bold">{spec.lLabel}</span>
              </button>

              <button
                type="button"
                title={`${spec.rLabel} · Rolar`}
                aria-label={`${spec.rLabel} - Rolamento rápido`}
                onPointerDown={(e) => {
                  e.preventDefault();
                  onDashPress();
                }}
                className={`flex h-9 w-24 items-center justify-center rounded-lg border border-white/15 bg-gradient-to-b from-[#343a46] to-[#171b22] text-xs font-semibold text-white touch-none ${
                  dashReady ? '' : 'opacity-55'
                }`}
              >
                <span className="font-mono font-bold">{spec.rLabel}</span>
              </button>
            </div>

            {/* D-Pad Left + Face Buttons Diamond Right */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex h-32 w-32 items-center justify-center rounded-full border border-white/10 bg-[#15181f] shadow-inner">
                <div className="grid grid-cols-3 grid-rows-3 gap-0.5">
                  <div />
                  <button
                    type="button"
                    aria-label="Subir"
                    {...bindDir('padUp', 'up')}
                    className="flex h-9 w-9 items-center justify-center rounded-t-md border border-white/12 bg-[#2b303a] active:bg-[#3f4654] touch-none"
                  >
                    <span className={`text-xs ${spec.dpadArrowColor}`}>▲</span>
                  </button>
                  <div />
                  <button
                    type="button"
                    aria-label="Esquerda"
                    {...bindDir('padLeft', 'left')}
                    className="flex h-9 w-9 items-center justify-center rounded-l-md border border-white/12 bg-[#2b303a] active:bg-[#3f4654] touch-none"
                  >
                    <span className={`text-xs ${spec.dpadArrowColor}`}>◄</span>
                  </button>
                  <div className="h-9 w-9" />
                  <button
                    type="button"
                    aria-label="Direita"
                    {...bindDir('padRight', 'right')}
                    className="flex h-9 w-9 items-center justify-center rounded-r-md border border-white/12 bg-[#2b303a] active:bg-[#3f4654] touch-none"
                  >
                    <span className={`text-xs ${spec.dpadArrowColor}`}>►</span>
                  </button>
                  <div />
                  <button
                    type="button"
                    aria-label="Baixo"
                    {...bindDir('padDown', 'down')}
                    className="flex h-9 w-9 items-center justify-center rounded-b-md border border-white/12 bg-[#2b303a] active:bg-[#3f4654] touch-none"
                  >
                    <span className={`text-xs ${spec.dpadArrowColor}`}>▼</span>
                  </button>
                  <div />
                </div>
              </div>

              <div className="grid grid-cols-3 grid-rows-3 place-items-center gap-0.5">
                <div />
                {renderFaceButton(topBtn)}
                <div />
                {renderFaceButton(leftBtn)}
                <div className="h-2 w-2" />
                {renderFaceButton(rightBtn)}
                <div />
                {renderFaceButton(bottomBtn)}
                <div />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
