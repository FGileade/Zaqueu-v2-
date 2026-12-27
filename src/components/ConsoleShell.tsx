import React, { useState } from 'react';
import {
  Copy,
  Gamepad2,
  Menu,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { CONSOLE_OS_THEMES } from '../game/consoleTheme';
import type { GamepadTheme, InputState } from '../game/types';

export type FaceAction = 'jump' | 'throw' | 'hide' | 'crouch';

export type ConsoleButtonId =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'jump'
  | 'crouch'
  | 'hide'
  | 'throw'
  | 'dash'
  | 'lShoulder'
  | 'select'
  | 'restart'
  | 'start';

export type PressedButtonsState = Record<ConsoleButtonId, boolean>;

export const EMPTY_PRESSED_BUTTONS: PressedButtonsState = {
  up: false,
  down: false,
  left: false,
  right: false,
  jump: false,
  crouch: false,
  hide: false,
  throw: false,
  dash: false,
  lShoulder: false,
  select: false,
  restart: false,
  start: false,
};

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
  lLabel: string;
  rLabel: string;
  dpadArrowColor: string;
  dpadStyle: 'segmented-ps' | 'hybrid-xbox' | 'separate-switch';
  faceStyle: 'crystal-ps' | 'dome-xbox' | 'matte-switch';
  accentText: string;
  faceButtons: FaceButtonSpec[];
}

export const CONSOLE_THEMES: Record<GamepadTheme, ConsoleThemeSpec> = {
  xbox: {
    id: 'xbox',
    name: 'Verde-escuro',
    lLabel: 'LB',
    rLabel: 'RB',
    dpadArrowColor: 'text-[#84eb95]',
    dpadStyle: 'hybrid-xbox',
    faceStyle: 'dome-xbox',
    accentText: 'text-[#4ce670]',
    faceButtons: [
      {
        pos: 'top',
        label: 'Y',
        action: 'throw',
        actionHint: 'Pedra',
        textColor: 'text-[#f7cf46]',
        ringColor: 'border-[#f7cf46]/55',
      },
      {
        pos: 'left',
        label: 'X',
        action: 'hide',
        actionHint: 'Ocultar',
        textColor: 'text-[#4ea8ff]',
        ringColor: 'border-[#4ea8ff]/55',
      },
      {
        pos: 'right',
        label: 'B',
        action: 'crouch',
        actionHint: 'Agachar',
        textColor: 'text-[#f25550]',
        ringColor: 'border-[#f25550]/55',
      },
      {
        pos: 'bottom',
        label: 'A',
        action: 'jump',
        actionHint: 'Pular',
        textColor: 'text-[#5be36f]',
        ringColor: 'border-[#5be36f]/55',
      },
    ],
  },
  playstation: {
    id: 'playstation',
    name: 'Claro',
    lLabel: 'L1',
    rLabel: 'R1',
    dpadArrowColor: 'text-[#2b3b57]',
    dpadStyle: 'segmented-ps',
    faceStyle: 'crystal-ps',
    accentText: 'text-[#1e63cc]',
    faceButtons: [
      {
        pos: 'top',
        label: '△',
        action: 'throw',
        actionHint: 'Pedra',
        textColor: 'text-[#0a916b]',
        ringColor: 'border-[#9fb2cf]',
      },
      {
        pos: 'left',
        label: '□',
        action: 'hide',
        actionHint: 'Ocultar',
        textColor: 'text-[#bf3d86]',
        ringColor: 'border-[#9fb2cf]',
      },
      {
        pos: 'right',
        label: '○',
        action: 'crouch',
        actionHint: 'Agachar',
        textColor: 'text-[#cf3a3a]',
        ringColor: 'border-[#9fb2cf]',
      },
      {
        pos: 'bottom',
        label: '✕',
        action: 'jump',
        actionHint: 'Pular',
        textColor: 'text-[#1c6be0]',
        ringColor: 'border-[#9fb2cf]',
      },
    ],
  },
  nintendo: {
    id: 'nintendo',
    name: 'Azul e vermelho',
    lLabel: 'L',
    rLabel: 'R',
    dpadArrowColor: 'text-[#e3eaf5]',
    dpadStyle: 'separate-switch',
    faceStyle: 'matte-switch',
    accentText: 'text-[#071924]',
    faceButtons: [
      {
        pos: 'top',
        label: 'X',
        action: 'hide',
        actionHint: 'Ocultar',
        textColor: 'text-white',
        ringColor: 'border-[#090c10]',
      },
      {
        pos: 'left',
        label: 'Y',
        action: 'throw',
        actionHint: 'Pedra',
        textColor: 'text-white',
        ringColor: 'border-[#090c10]',
      },
      {
        pos: 'right',
        label: 'A',
        action: 'crouch',
        actionHint: 'Agachar',
        textColor: 'text-white',
        ringColor: 'border-[#090c10]',
      },
      {
        pos: 'bottom',
        label: 'B',
        action: 'jump',
        actionHint: 'Pular',
        textColor: 'text-white',
        ringColor: 'border-[#090c10]',
      },
    ],
  },
};

/** Crisp geometric SVG glyphs for PlayStation face buttons (Triangle, Square, Circle, Cross) */
const PlayStationSymbol: React.FC<{ pos: FaceButtonSpec['pos']; className: string }> = ({
  pos,
  className,
}) => {
  if (pos === 'top') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={`h-5 w-5 ${className}`} aria-hidden="true">
        <path d="M12 5L19.5 18H4.5L12 5Z" stroke="currentColor" strokeWidth="2.35" strokeLinejoin="round" />
      </svg>
    );
  }
  if (pos === 'left') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={`h-5 w-5 ${className}`} aria-hidden="true">
        <rect x="5.5" y="5.5" width="13" height="13" rx="1.4" stroke="currentColor" strokeWidth="2.35" />
      </svg>
    );
  }
  if (pos === 'right') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={`h-5 w-5 ${className}`} aria-hidden="true">
        <circle cx="12" cy="12" r="6.8" stroke="currentColor" strokeWidth="2.35" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`h-5 w-5 ${className}`} aria-hidden="true">
      <path d="M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5" stroke="currentColor" strokeWidth="2.45" strokeLinecap="round" />
    </svg>
  );
};

interface ConsoleShellProps {
  theme: GamepadTheme;
  inputRef: React.MutableRefObject<InputState>;
  stageLabel: string;
  isHidden: boolean;
  isCrouching: boolean;
  stoneReady: boolean;
  dashReady: boolean;
  reduceMotion?: boolean;
  pressedButtons?: PressedButtonsState;
  isGamepadConnected?: boolean;
  onJumpDown: () => void;
  onJumpUp: () => void;
  onHidePress: () => void;
  onThrowPress: () => void;
  onDashPress: () => void;
  onCrouchChange: (held: boolean) => void;
  onSelectPress: () => void;
  onStartPress: () => void;
  onRestartPress: () => void;
  onNavDir?: (dir: 'up' | 'down' | 'left' | 'right') => void;
  onBackPress?: () => void;
  children: React.ReactNode;
}

export const ConsoleShell: React.FC<ConsoleShellProps> = ({
  theme,
  inputRef,
  stageLabel,
  isHidden,
  isCrouching,
  stoneReady,
  dashReady,
  reduceMotion = false,
  pressedButtons,
  onJumpDown,
  onJumpUp,
  onHidePress,
  onThrowPress,
  onDashPress,
  onCrouchChange,
  onSelectPress,
  onStartPress,
  onRestartPress,
  onNavDir,
  onBackPress,
  isGamepadConnected = false,
  children,
}) => {
  const spec = CONSOLE_THEMES[theme];
  const osTheme = CONSOLE_OS_THEMES[theme];
  const [localPressed, setLocalPressed] = useState<Partial<PressedButtonsState>>({});

  const setLocal = (id: ConsoleButtonId, down: boolean) => {
    setLocalPressed((prev) => (prev[id] === down ? prev : { ...prev, [id]: down }));
  };

  const isDown = (id: ConsoleButtonId) => Boolean(localPressed[id] || pressedButtons?.[id]);

  // Crisp firm travel + quick elastic rebound (respects reduceMotion accessibility setting)
  const springCls = reduceMotion
    ? 'transition-[transform,box-shadow] duration-75 ease-out'
    : 'transition-[transform,box-shadow,filter] duration-[145ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]';

  const bindDir = (
    field: 'padUp' | 'padDown' | 'padLeft' | 'padRight',
    navDir: 'up' | 'down' | 'left' | 'right'
  ) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      inputRef.current[field] = true;
      setLocal(navDir, true);
      onNavDir?.(navDir);
    },
    onPointerUp: (e: React.PointerEvent) => {
      e.preventDefault();
      inputRef.current[field] = false;
      setLocal(navDir, false);
    },
    onPointerCancel: () => {
      inputRef.current[field] = false;
      setLocal(navDir, false);
    },
    onPointerLeave: () => {
      inputRef.current[field] = false;
      setLocal(navDir, false);
    },
  });

  const bindFaceAction = (action: FaceAction) => {
    if (action === 'jump') {
      return {
        onPointerDown: (e: React.PointerEvent) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
          setLocal('jump', true);
          onJumpDown();
        },
        onPointerUp: (e: React.PointerEvent) => {
          e.preventDefault();
          setLocal('jump', false);
          onJumpUp();
        },
        onPointerCancel: () => {
          setLocal('jump', false);
          onJumpUp();
        },
        onPointerLeave: () => {
          setLocal('jump', false);
          onJumpUp();
        },
      };
    }
    if (action === 'crouch') {
      return {
        onPointerDown: (e: React.PointerEvent) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
          setLocal('crouch', true);
          onCrouchChange(true);
          onBackPress?.();
        },
        onPointerUp: (e: React.PointerEvent) => {
          e.preventDefault();
          setLocal('crouch', false);
          onCrouchChange(false);
        },
        onPointerCancel: () => {
          setLocal('crouch', false);
          onCrouchChange(false);
        },
        onPointerLeave: () => {
          setLocal('crouch', false);
          onCrouchChange(false);
        },
      };
    }
    if (action === 'throw') {
      return {
        onPointerDown: (e: React.PointerEvent) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
          setLocal('throw', true);
          onThrowPress();
        },
        onPointerUp: (e: React.PointerEvent) => {
          e.preventDefault();
          setLocal('throw', false);
        },
        onPointerCancel: () => setLocal('throw', false),
        onPointerLeave: () => setLocal('throw', false),
      };
    }
    return {
      onPointerDown: (e: React.PointerEvent) => {
        e.preventDefault();
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
        setLocal('hide', true);
        onHidePress();
      },
      onPointerUp: (e: React.PointerEvent) => {
        e.preventDefault();
        setLocal('hide', false);
      },
      onPointerCancel: () => setLocal('hide', false),
      onPointerLeave: () => setLocal('hide', false),
    };
  };

  /* ==================== BRAND-SPECIFIC FACE BUTTON WITH SOCKET + 3D PRESS ==================== */
  const renderFaceButton = (btn: FaceButtonSpec, compact = false) => {
    const pressed = isDown(btn.action);
    const isActiveHighlight =
      (btn.action === 'crouch' && isCrouching) ||
      (btn.action === 'hide' && isHidden);
    const isCooling = btn.action === 'throw' && !stoneReady;
    const sizeCls = compact ? 'h-11 w-11' : 'h-12 w-12 sm:h-13 sm:w-13';

    if (spec.faceStyle === 'crystal-ps') {
      return (
        <div
          key={btn.pos}
          className="rounded-full bg-[#b4c3da] p-[3px] shadow-[inset_0_2px_5px_rgba(12,24,48,0.48),0_1px_0_rgba(255,255,255,0.95)]"
        >
          <button
            type="button"
            title={`${btn.label} · ${btn.actionHint}`}
            aria-label={`${btn.label} - ${btn.actionHint}`}
            {...bindFaceAction(btn.action)}
            className={`group relative flex ${sizeCls} items-center justify-center rounded-full border bg-gradient-to-b from-white via-[#eef3fb] to-[#cfd9ea] touch-none select-none cursor-pointer ${springCls} ${
              btn.ringColor
            } ${
              pressed
                ? 'translate-y-[3.5px] scale-[0.95] brightness-[0.93] shadow-[0_0px_0_#92a6c4,inset_0_3px_7px_rgba(12,24,48,0.42),0_0_0_1.5px_rgba(42,125,225,0.65)]'
                : 'translate-y-0 scale-100 shadow-[0_4px_0_#92a6c4,0_7px_12px_rgba(14,24,46,0.34),inset_0_2px_2px_rgba(255,255,255,0.98)]'
            } ${isActiveHighlight ? 'ring-2 ring-[#2a7de1]' : ''} ${
              isCooling ? 'opacity-60' : ''
            }`}
          >
            <span className="pointer-events-none absolute inset-[3px] rounded-full border border-white/85" />
            <PlayStationSymbol pos={btn.pos} className={btn.textColor} />
          </button>
        </div>
      );
    }

    if (spec.faceStyle === 'dome-xbox') {
      return (
        <div
          key={btn.pos}
          className="rounded-full bg-[#060807] p-[3px] shadow-[inset_0_3px_6px_rgba(0,0,0,0.95),0_1px_0_rgba(255,255,255,0.16)]"
        >
          <button
            type="button"
            title={`${btn.label} · ${btn.actionHint}`}
            aria-label={`${btn.label} - ${btn.actionHint}`}
            {...bindFaceAction(btn.action)}
            className={`group relative flex ${sizeCls} items-center justify-center rounded-full border-2 bg-[radial-gradient(circle_at_34%_26%,#424a45_0%,#181c19_54%,#090b0a_100%)] touch-none select-none cursor-pointer ${springCls} ${
              btn.ringColor
            } ${
              pressed
                ? 'translate-y-[3.5px] scale-[0.95] brightness-[0.86] shadow-[0_0px_0_#030504,inset_0_4px_9px_rgba(0,0,0,0.94),0_0_10px_rgba(76,230,112,0.35)]'
                : 'translate-y-0 scale-100 shadow-[0_4px_0_#030504,0_8px_14px_rgba(0,0,0,0.86),inset_0_2px_3px_rgba(255,255,255,0.3)]'
            } ${isActiveHighlight ? 'ring-2 ring-[#4ce670]' : ''} ${
              isCooling ? 'opacity-60' : ''
            }`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1 left-2.5 h-2.5 w-5 rounded-full bg-white/16 blur-[1px]"
            />
            <span
              className={`font-sans text-lg sm:text-xl font-extrabold leading-none drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] ${btn.textColor}`}
            >
              {btn.label}
            </span>
          </button>
        </div>
      );
    }

    // Nintendo Switch matte-black flat circular Joy-Con button in recessed socket
    return (
      <div
        key={btn.pos}
        className="rounded-full bg-black/48 p-[3px] shadow-[inset_0_2px_5px_rgba(0,0,0,0.72),0_1px_0_rgba(255,255,255,0.36)]"
      >
        <button
          type="button"
          title={`${btn.label} · ${btn.actionHint}`}
          aria-label={`${btn.label} - ${btn.actionHint}`}
          {...bindFaceAction(btn.action)}
          className={`group relative flex ${sizeCls} items-center justify-center rounded-full border bg-gradient-to-b from-[#333842] to-[#15181e] touch-none select-none cursor-pointer ${springCls} ${
            btn.ringColor
          } ${
            pressed
              ? 'translate-y-[3.5px] scale-[0.95] brightness-[0.84] shadow-[0_0px_0_#090b0f,inset_0_4px_8px_rgba(0,0,0,0.92)]'
              : 'translate-y-0 scale-100 shadow-[0_4px_0_#090b0f,0_7px_12px_rgba(0,0,0,0.54),inset_0_1.5px_1px_rgba(255,255,255,0.22)]'
          } ${isActiveHighlight ? 'ring-2 ring-white/85' : ''} ${
            isCooling ? 'opacity-60' : ''
          }`}
        >
          <span className={`font-sans text-base sm:text-lg font-bold leading-none ${btn.textColor}`}>
            {btn.label}
          </span>
        </button>
      </div>
    );
  };

  /* ==================== BRAND-SPECIFIC D-PAD WITH 3D PRESS & SHADING ==================== */
  const renderDPad = (compact = false) => {
    const outerSize = compact ? 'h-34 w-34' : 'h-38 w-38';
    const btnSize = compact ? 'h-10 w-10' : 'h-11 w-11';
    const upDown = isDown('up');
    const downDown = isDown('down');
    const leftDown = isDown('left');
    const rightDown = isDown('right');

    if (spec.dpadStyle === 'segmented-ps') {
      const psKeyState = (down: boolean) =>
        down
          ? 'translate-y-[3px] scale-[0.93] brightness-[0.9] bg-gradient-to-b from-[#dce5f2] to-[#c4d1e4] shadow-[inset_0_3px_6px_rgba(14,24,46,0.42)]'
          : 'translate-y-0 scale-100 bg-gradient-to-b from-white to-[#d2dceb] shadow-[0_3px_0_#95a8c4,0_5px_9px_rgba(15,23,42,0.28)]';

      return (
        <div
          className={`relative flex ${outerSize} items-center justify-center rounded-full border-2 border-[#b2c2db] bg-[#cfd9ea] shadow-[inset_0_4px_12px_rgba(16,28,56,0.34),0_1.5px_0_rgba(255,255,255,0.95)]`}
          aria-label="Direcional"
        >
          <div className="grid grid-cols-3 grid-rows-3 place-items-center gap-0.5">
            <div />
            <button
              type="button"
              aria-label="Subir ou escalar"
              {...bindDir('padUp', 'up')}
              style={{ clipPath: 'polygon(12% 0%, 88% 0%, 100% 72%, 50% 100%, 0% 72%)' }}
              className={`flex ${btnSize} items-start justify-center pt-2 touch-none cursor-pointer ${springCls} ${psKeyState(upDown)}`}
            >
              <span className={`text-[10px] leading-none ${spec.dpadArrowColor}`}>▲</span>
            </button>
            <div />

            <button
              type="button"
              aria-label="Esquerda"
              {...bindDir('padLeft', 'left')}
              style={{ clipPath: 'polygon(0% 12%, 72% 0%, 100% 50%, 72% 100%, 0% 88%)' }}
              className={`flex ${btnSize} items-center justify-start pl-2 touch-none cursor-pointer ${springCls} ${psKeyState(leftDown)}`}
            >
              <span className={`text-[10px] leading-none ${spec.dpadArrowColor}`}>◄</span>
            </button>
            <div className="h-5 w-5 rounded-full border border-[#9db0cc] bg-[#bccae0] shadow-inner" />
            <button
              type="button"
              aria-label="Direita"
              {...bindDir('padRight', 'right')}
              style={{ clipPath: 'polygon(28% 0%, 100% 12%, 100% 88%, 28% 100%, 0% 50%)' }}
              className={`flex ${btnSize} items-center justify-end pr-2 touch-none cursor-pointer ${springCls} ${psKeyState(rightDown)}`}
            >
              <span className={`text-[10px] leading-none ${spec.dpadArrowColor}`}>►</span>
            </button>

            <div />
            <button
              type="button"
              aria-label="Baixo ou agachar"
              {...bindDir('padDown', 'down')}
              style={{ clipPath: 'polygon(50% 0%, 100% 28%, 88% 100%, 12% 100%, 0% 28%)' }}
              className={`flex ${btnSize} items-end justify-center pb-2 touch-none cursor-pointer ${springCls} ${psKeyState(downDown)}`}
            >
              <span className={`text-[10px] leading-none ${spec.dpadArrowColor}`}>▼</span>
            </button>
            <div />
          </div>
        </div>
      );
    }

    if (spec.dpadStyle === 'hybrid-xbox') {
      const xboxArmState = (down: boolean) =>
        down
          ? 'translate-y-[3px] scale-[0.94] bg-[#1a3320] border-[#4ce670]/65 shadow-[inset_0_3px_8px_rgba(0,0,0,0.95)]'
          : 'translate-y-0 scale-100 border-white/18 bg-gradient-to-b from-[#343c37] to-[#1a1f1c] shadow-[0_3px_0_#080a09,0_5px_9px_rgba(0,0,0,0.75)]';

      return (
        <div
          className={`relative flex ${outerSize} items-center justify-center rounded-full border-2 border-[#39453c] bg-[#080a09] shadow-[inset_0_6px_16px_rgba(0,0,0,0.96),0_1.5px_0_rgba(255,255,255,0.14)]`}
          aria-label="Direcional"
        >
          {/* Faceted Octagonal Dish */}
          <div
            style={{
              clipPath:
                'polygon(30% 4%, 70% 4%, 96% 30%, 96% 70%, 70% 96%, 30% 96%, 4% 70%, 4% 30%)',
            }}
            className="flex h-[88%] w-[88%] items-center justify-center bg-[radial-gradient(circle_at_50%_45%,#1b211d_0%,#2d3631_68%,#111513_100%)] shadow-[inset_0_3px_10px_rgba(0,0,0,0.9)]"
          >
            <div className="grid grid-cols-3 grid-rows-3 place-items-center">
              <div />
              <button
                type="button"
                aria-label="Subir ou escalar"
                {...bindDir('padUp', 'up')}
                className={`flex ${btnSize} items-center justify-center rounded-t-md border touch-none cursor-pointer ${springCls} ${xboxArmState(upDown)}`}
              >
                <span className={`text-[11px] ${spec.dpadArrowColor}`}>▲</span>
              </button>
              <div />

              <button
                type="button"
                aria-label="Esquerda"
                {...bindDir('padLeft', 'left')}
                className={`flex ${btnSize} items-center justify-center rounded-l-md border touch-none cursor-pointer ${springCls} ${xboxArmState(leftDown)}`}
              >
                <span className={`text-[11px] ${spec.dpadArrowColor}`}>◄</span>
              </button>
              <div className="flex h-8 w-8 items-center justify-center bg-[#151a17]">
                <div className="h-3.5 w-3.5 rounded-full border border-white/10 bg-[#0a0d0b] shadow-inner" />
              </div>
              <button
                type="button"
                aria-label="Direita"
                {...bindDir('padRight', 'right')}
                className={`flex ${btnSize} items-center justify-center rounded-r-md border touch-none cursor-pointer ${springCls} ${xboxArmState(rightDown)}`}
              >
                <span className={`text-[11px] ${spec.dpadArrowColor}`}>►</span>
              </button>

              <div />
              <button
                type="button"
                aria-label="Baixo ou agachar"
                {...bindDir('padDown', 'down')}
                className={`flex ${btnSize} items-center justify-center rounded-b-md border touch-none cursor-pointer ${springCls} ${xboxArmState(downDown)}`}
              >
                <span className={`text-[11px] ${spec.dpadArrowColor}`}>▼</span>
              </button>
              <div />
            </div>
          </div>
        </div>
      );
    }

    // Nintendo Switch: 4 separate independent matte-black circular buttons, each in its own recessed socket
    const swBtnSize = compact ? 'h-10 w-10' : 'h-11 w-11';
    const renderSwDirBtn = (
      field: 'padUp' | 'padDown' | 'padLeft' | 'padRight',
      dir: 'up' | 'down' | 'left' | 'right',
      label: string,
      glyph: string,
      pressed: boolean
    ) => (
      <div className="rounded-full bg-black/48 p-[3px] shadow-[inset_0_2px_5px_rgba(0,0,0,0.72),0_1px_0_rgba(180,244,255,0.42)]">
        <button
          type="button"
          aria-label={label}
          {...bindDir(field, dir)}
          className={`flex ${swBtnSize} items-center justify-center rounded-full border border-[#090c10] bg-gradient-to-b from-[#333842] to-[#15181e] touch-none cursor-pointer ${springCls} ${
            pressed
              ? 'translate-y-[3.5px] scale-[0.94] brightness-[0.84] shadow-[0_0px_0_#090b0f,inset_0_4px_8px_rgba(0,0,0,0.92)]'
              : 'translate-y-0 scale-100 shadow-[0_4px_0_#090b0f,0_6px_10px_rgba(0,0,0,0.48),inset_0_1.5px_1px_rgba(255,255,255,0.22)]'
          }`}
        >
          <span className={`text-[11px] ${spec.dpadArrowColor}`}>{glyph}</span>
        </button>
      </div>
    );

    return (
      <div className="grid grid-cols-3 grid-rows-3 place-items-center gap-0.5" aria-label="Direcional">
        <div />
        {renderSwDirBtn('padUp', 'up', 'Subir ou escalar', '▲', upDown)}
        <div />
        {renderSwDirBtn('padLeft', 'left', 'Esquerda', '◄', leftDown)}
        <div className="h-3 w-3" />
        {renderSwDirBtn('padRight', 'right', 'Direita', '►', rightDown)}
        <div />
        {renderSwDirBtn('padDown', 'down', 'Baixo ou agachar', '▼', downDown)}
        <div />
      </div>
    );
  };

  /* ==================== BRAND-SPECIFIC SHOULDER TRIGGERS WITH 3D PRESS ==================== */
  const renderShoulderButton = (side: 'left' | 'right', compact = false) => {
    const isLeft = side === 'left';
    const pressed = isLeft ? isDown('lShoulder') || isDown('crouch') : isDown('dash');
    const sizeCls = compact ? 'h-11 w-24 text-xs' : 'h-11 w-32 text-sm';

    const shapeCls =
      theme === 'playstation'
        ? 'rounded-full border border-white/22 bg-gradient-to-b from-[#2c3442] to-[#11161f] text-white'
        : theme === 'xbox'
        ? isLeft
          ? 'rounded-tl-2xl rounded-tr-md rounded-bl-md rounded-br-xl border border-white/20 bg-gradient-to-b from-[#343c37] to-[#161b18] text-[#eaf7ee]'
          : 'rounded-tr-2xl rounded-tl-md rounded-br-md rounded-bl-xl border border-white/20 bg-gradient-to-b from-[#343c37] to-[#161b18] text-[#eaf7ee]'
        : isLeft
        ? 'rounded-tl-[26px] rounded-tr-md rounded-bl-md rounded-br-lg border border-[#090c10] bg-gradient-to-b from-[#313742] to-[#14171d] text-white'
        : 'rounded-tr-[26px] rounded-tl-md rounded-br-md rounded-bl-lg border border-[#090c10] bg-gradient-to-b from-[#313742] to-[#14171d] text-white';

    const socketCls =
      theme === 'playstation'
        ? 'rounded-full bg-[#aebed8] p-[3px] shadow-[inset_0_2px_5px_rgba(14,24,46,0.45),0_1px_0_rgba(255,255,255,0.95)]'
        : theme === 'xbox'
        ? `${isLeft ? 'rounded-tl-2xl rounded-br-xl rounded-tr-md rounded-bl-md' : 'rounded-tr-2xl rounded-bl-xl rounded-tl-md rounded-br-md'} bg-[#060807] p-[3px] shadow-[inset_0_2px_6px_rgba(0,0,0,0.95),0_1px_0_rgba(255,255,255,0.14)]`
        : `${isLeft ? 'rounded-tl-[28px] rounded-br-lg rounded-tr-md rounded-bl-md' : 'rounded-tr-[28px] rounded-bl-lg rounded-tl-md rounded-br-md'} bg-black/45 p-[3px] shadow-[inset_0_2px_5px_rgba(0,0,0,0.68),0_1px_0_rgba(255,255,255,0.34)]`;

    const pressCls = pressed
      ? 'translate-y-[3.5px] scale-[0.96] brightness-[0.86] shadow-[0_0px_0_#07090d,inset_0_3px_8px_rgba(0,0,0,0.85)]'
      : 'translate-y-0 scale-100 shadow-[0_4px_0_#07090d,0_7px_12px_rgba(0,0,0,0.52),inset_0_1.5px_1px_rgba(255,255,255,0.24)]';

    if (isLeft) {
      return (
        <div className={socketCls}>
          <button
            type="button"
            title={`${spec.lLabel} · Furtivo`}
            aria-label={`${spec.lLabel} - Segurar para agachar`}
            onPointerDown={(e) => {
              e.preventDefault();
              (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
              setLocal('lShoulder', true);
              onCrouchChange(true);
            }}
            onPointerUp={(e) => {
              e.preventDefault();
              setLocal('lShoulder', false);
              onCrouchChange(false);
            }}
            onPointerCancel={() => {
              setLocal('lShoulder', false);
              onCrouchChange(false);
            }}
            onPointerLeave={() => {
              setLocal('lShoulder', false);
              onCrouchChange(false);
            }}
            className={`flex ${sizeCls} items-center justify-center touch-none cursor-pointer ${springCls} ${shapeCls} ${pressCls} ${
              isCrouching ? 'ring-2 ring-[#e8b24f]' : ''
            }`}
          >
            <span className="font-mono font-bold leading-none">{spec.lLabel}</span>
          </button>
        </div>
      );
    }

    return (
      <div className={socketCls}>
        <button
          type="button"
          title={`${spec.rLabel} · Rolar`}
          aria-label={`${spec.rLabel} - Rolamento rápido`}
          onPointerDown={(e) => {
            e.preventDefault();
            (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
            setLocal('dash', true);
            onDashPress();
          }}
          onPointerUp={(e) => {
            e.preventDefault();
            setLocal('dash', false);
          }}
          onPointerCancel={() => setLocal('dash', false)}
          onPointerLeave={() => setLocal('dash', false)}
          className={`flex ${sizeCls} items-center justify-center touch-none cursor-pointer ${springCls} ${shapeCls} ${pressCls} ${
            dashReady ? '' : 'opacity-60'
          }`}
        >
          <span className="font-mono font-bold leading-none">{spec.rLabel}</span>
        </button>
      </div>
    );
  };

  /* ==================== BRAND-SPECIFIC CENTER SYSTEM BUTTONS WITH 3D PRESS ==================== */
  const bindSystem = (id: 'select' | 'restart' | 'start', handler: () => void) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      setLocal(id, true);
      handler();
    },
    onPointerUp: (e: React.PointerEvent) => {
      e.preventDefault();
      setLocal(id, false);
    },
    onPointerCancel: () => setLocal(id, false),
    onPointerLeave: () => setLocal(id, false),
  });

  const renderSystemButtons = () => {
    const selectDown = isDown('select');
    const restartDown = isDown('restart');
    const startDown = isDown('start');

    if (theme === 'playstation') {
      return (
        <div className="gg-carcaca mt-2 shrink-0 flex items-center justify-center gap-6">
          <button
            type="button"
            {...bindSystem('select', onSelectPress)}
            title="Fases (1–12)"
            aria-label="Selecionar Fase"
            className="flex h-11 w-11 items-center justify-center cursor-pointer group"
          >
            <span className="rounded-full bg-[#04060c] p-[2px] shadow-[inset_0_2px_4px_rgba(0,0,0,0.95),0_1px_0_rgba(128,184,255,0.22)]">
              <span
                className={`flex h-7 w-3.5 items-center justify-center rounded-full border border-[#74b2ff]/60 bg-gradient-to-b from-[#313c54] to-[#141a27] ${springCls} ${
                  selectDown
                    ? 'translate-y-[2.5px] scale-[0.94] shadow-[0_0px_0_#070a12,inset_0_2px_5px_rgba(0,0,0,0.9)]'
                    : 'translate-y-0 shadow-[0_3px_0_#070a12,0_5px_10px_rgba(0,0,0,0.65)] group-hover:border-white'
                }`}
              >
                <span className="h-3 w-0.5 rounded-full bg-[#9ad0ff]" />
              </span>
            </span>
          </button>

          <div className="rounded-full bg-[#04060c] p-[3px] shadow-[inset_0_2px_5px_rgba(0,0,0,0.95),0_1px_0_rgba(128,184,255,0.25)]">
            <button
              type="button"
              {...bindSystem('restart', onRestartPress)}
              title="Reiniciar fase (R)"
              aria-label="Reiniciar fase"
              className={`flex h-10 w-10 items-center justify-center rounded-full border border-[#6ebbff]/75 bg-gradient-to-b from-[#23314d] to-[#0e1526] text-[#85c8ff] cursor-pointer ${springCls} ${
                restartDown
                  ? 'translate-y-[3px] scale-[0.94] shadow-[0_0px_0_#070a12,inset_0_3px_7px_rgba(0,0,0,0.9)]'
                  : 'translate-y-0 shadow-[0_3.5px_0_#070a12,0_0_14px_rgba(64,152,255,0.45)] hover:border-white'
              }`}
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            {...bindSystem('start', onStartPress)}
            title="Menu START / Opções (Esc)"
            aria-label="Abrir menu START"
            className="flex h-11 w-11 items-center justify-center cursor-pointer group"
          >
            <span className="rounded-full bg-[#04060c] p-[2px] shadow-[inset_0_2px_4px_rgba(0,0,0,0.95),0_1px_0_rgba(128,184,255,0.22)]">
              <span
                className={`flex h-7 w-3.5 items-center justify-center rounded-full border border-[#74b2ff]/60 bg-gradient-to-b from-[#313c54] to-[#141a27] ${springCls} ${
                  startDown
                    ? 'translate-y-[2.5px] scale-[0.94] shadow-[0_0px_0_#070a12,inset_0_2px_5px_rgba(0,0,0,0.9)]'
                    : 'translate-y-0 shadow-[0_3px_0_#070a12,0_5px_10px_rgba(0,0,0,0.65)] group-hover:border-white'
                }`}
              >
                <span className="flex flex-col gap-0.5">
                  <span className="h-0.5 w-1.5 rounded-full bg-[#9ad0ff]" />
                  <span className="h-0.5 w-1.5 rounded-full bg-[#9ad0ff]" />
                  <span className="h-0.5 w-1.5 rounded-full bg-[#9ad0ff]" />
                </span>
              </span>
            </span>
          </button>
        </div>
      );
    }

    if (theme === 'xbox') {
      return (
        <div className="gg-carcaca mt-2 shrink-0 flex items-center justify-center gap-5">
          <div className="rounded-full bg-[#050706] p-[3px] shadow-[inset_0_2px_5px_rgba(0,0,0,0.95),0_1px_0_rgba(255,255,255,0.14)]">
            <button
              type="button"
              {...bindSystem('select', onSelectPress)}
              title="Fases (1–12)"
              aria-label="Selecionar Fase"
              className={`flex h-10 w-10 items-center justify-center rounded-full border border-white/22 bg-gradient-to-b from-[#2f3631] to-[#141916] text-[#d6f0dc] cursor-pointer ${springCls} ${
                selectDown
                  ? 'translate-y-[3px] scale-[0.94] shadow-[0_0px_0_#040605,inset_0_3px_7px_rgba(0,0,0,0.95)]'
                  : 'translate-y-0 shadow-[0_3.5px_0_#040605,0_6px_12px_rgba(0,0,0,0.7)] hover:border-[#4ce670]/70'
              }`}
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>

          <div className="rounded-full bg-[#050706] p-[3px] shadow-[inset_0_2px_5px_rgba(0,0,0,0.95),0_1px_0_rgba(76,230,112,0.22)]">
            <button
              type="button"
              {...bindSystem('restart', onRestartPress)}
              title="Reiniciar fase (R)"
              aria-label="Reiniciar fase"
              className={`flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#4ce670]/85 bg-[radial-gradient(circle_at_35%_28%,#315c3c_0%,#15291a_60%,#0a120c_100%)] text-[#78f596] cursor-pointer ${springCls} ${
                restartDown
                  ? 'translate-y-[3px] scale-[0.94] shadow-[0_0px_0_#040605,inset_0_3px_7px_rgba(0,0,0,0.95)]'
                  : 'translate-y-0 shadow-[0_3.5px_0_#040605,0_0_16px_rgba(76,230,112,0.5)] hover:border-[#8bffa6]'
              }`}
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <div className="rounded-full bg-[#050706] p-[3px] shadow-[inset_0_2px_5px_rgba(0,0,0,0.95),0_1px_0_rgba(255,255,255,0.14)]">
            <button
              type="button"
              {...bindSystem('start', onStartPress)}
              title="Menu START (Esc)"
              aria-label="Abrir menu START"
              className={`flex h-10 w-10 items-center justify-center rounded-full border border-white/22 bg-gradient-to-b from-[#2f3631] to-[#141916] text-[#d6f0dc] cursor-pointer ${springCls} ${
                startDown
                  ? 'translate-y-[3px] scale-[0.94] shadow-[0_0px_0_#040605,inset_0_3px_7px_rgba(0,0,0,0.95)]'
                  : 'translate-y-0 shadow-[0_3.5px_0_#040605,0_6px_12px_rgba(0,0,0,0.7)] hover:border-[#4ce670]/70'
              }`}
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      );
    }

    // Nintendo Switch: Minus (-), Center Restart Circle, Plus (+)
    return (
      <div className="gg-carcaca mt-2 shrink-0 flex items-center justify-center gap-5">
        <div className="rounded-xl bg-[#07090d] p-[3px] shadow-[inset_0_2px_5px_rgba(0,0,0,0.95),0_1px_0_rgba(255,255,255,0.14)]">
          <button
            type="button"
            {...bindSystem('select', onSelectPress)}
            title="Fases (1–12)"
            aria-label="Selecionar Fase"
            className={`flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-gradient-to-b from-[#333945] to-[#16191f] text-[#32d7ff] cursor-pointer ${springCls} ${
              selectDown
                ? 'translate-y-[3px] scale-[0.94] shadow-[0_0px_0_#090b0f,inset_0_3px_7px_rgba(0,0,0,0.95)]'
                : 'translate-y-0 shadow-[0_3.5px_0_#090b0f,0_6px_10px_rgba(0,0,0,0.65)] hover:border-[#32d7ff]/70'
            }`}
          >
            <Minus className="h-4 w-4 stroke-[2.75]" />
          </button>
        </div>

        <div className="rounded-full bg-[#07090d] p-[3px] shadow-[inset_0_2px_5px_rgba(0,0,0,0.95),0_1px_0_rgba(255,255,255,0.16)]">
          <button
            type="button"
            {...bindSystem('restart', onRestartPress)}
            title="Reiniciar fase (R)"
            aria-label="Reiniciar fase"
            className={`flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#5b6678] bg-gradient-to-b from-[#333945] to-[#15181e] text-[#edf2fa] cursor-pointer ${springCls} ${
              restartDown
                ? 'translate-y-[3px] scale-[0.94] shadow-[0_0px_0_#090b0f,inset_0_3px_7px_rgba(0,0,0,0.95)]'
                : 'translate-y-0 shadow-[0_3.5px_0_#090b0f,0_6px_10px_rgba(0,0,0,0.65)] hover:border-white/75'
            }`}
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        <div className="rounded-xl bg-[#07090d] p-[3px] shadow-[inset_0_2px_5px_rgba(0,0,0,0.95),0_1px_0_rgba(255,255,255,0.14)]">
          <button
            type="button"
            {...bindSystem('start', onStartPress)}
            title="Menu START / Rápido (Esc)"
            aria-label="Abrir Menu Rápido"
            className={`flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-gradient-to-b from-[#333945] to-[#16191f] text-[#ff5c61] cursor-pointer ${springCls} ${
              startDown
                ? 'translate-y-[3px] scale-[0.94] shadow-[0_0px_0_#090b0f,inset_0_3px_7px_rgba(0,0,0,0.95)]'
                : 'translate-y-0 shadow-[0_3.5px_0_#090b0f,0_6px_10px_rgba(0,0,0,0.65)] hover:border-[#ff5c61]/70'
            }`}
          >
            <Plus className="h-4 w-4 stroke-[2.75]" />
          </button>
        </div>
      </div>
    );
  };

  const topBtn = spec.faceButtons.find((b) => b.pos === 'top')!;
  const leftBtn = spec.faceButtons.find((b) => b.pos === 'left')!;
  const rightBtn = spec.faceButtons.find((b) => b.pos === 'right')!;
  const bottomBtn = spec.faceButtons.find((b) => b.pos === 'bottom')!;

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      className={`gg-shell h-[100dvh] w-full overflow-hidden touch-none ${osTheme.pageBg} text-[#eceef2] flex flex-col items-center justify-center p-1 sm:p-2.5 lg:p-4 select-none transition-colors duration-300`}
    >
      {/* Handheld Console Chassis with Crisp Beveled Light/Shadow Outer Lines */}
      <div
        className={`gg-casco relative flex flex-col w-full max-w-[1160px] h-full md:h-auto md:max-h-full ${osTheme.shellRadius} ${osTheme.chassisBorder} ${osTheme.shellBg} overflow-hidden transition-all duration-300`}
      >
        {/* Top Console Status Bar */}
        <div
          className={`gg-carcaca shrink-0 flex items-center justify-between gap-2 px-3 py-1.5 sm:px-6 sm:py-2 transition-colors duration-300 ${osTheme.topBarBg}`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Gamepad2 className={`h-4 w-4 shrink-0 ${osTheme.accentText}`} />
            <span className={`font-display text-xs sm:text-sm font-bold tracking-wide truncate ${osTheme.topBarText}`}>
              Zaqueu · Jericó
            </span>
          </div>
        </div>

        {/* Main Handheld Body: Left Grip | Center Screen | Right Grip */}
        <div className={`flex-1 min-h-0 flex flex-col ${isGamepadConnected ? 'grid-cols-1' : 'md:grid md:grid-cols-[176px_minmax(0,1fr)_176px] lg:grid-cols-[198px_minmax(0,1fr)_198px] xl:grid-cols-[224px_minmax(0,1fr)_224px]'} items-stretch`}>
          {/* ==================== LEFT GRIP (Desktop / Landscape) ==================== */}
          {!isGamepadConnected && (
            <div
              className={`gg-carcaca relative hidden md:flex flex-col items-center justify-between ${
                theme === 'nintendo'
                  ? 'border-r-[3px] border-[#06080c]'
                  : theme === 'playstation'
                  ? 'border-r-2 border-[#3b82f6]/75'
                  : 'border-r-2 border-[#3c4d41]'
              } ${osTheme.leftWingBg} px-2.5 py-3 lg:px-4 lg:py-5 transition-colors duration-300`}
            >
              {/* PS5 DualSense Luminous Blue Vertical LED Seam */}
              {theme === 'playstation' && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-7 bottom-7 right-0 w-[3px] rounded-full bg-gradient-to-b from-transparent via-[#49a3ff] to-transparent shadow-[0_0_14px_rgba(59,153,255,0.95)]"
                />
              )}

              {renderShoulderButton('left', false)}

              <div className="flex flex-col items-center gap-4 my-auto">
                {theme === 'nintendo' && (
                  <div className="flex w-full items-center justify-end pr-1" aria-hidden="true">
                    <span className="h-1.5 w-4 rounded-full bg-[#12161c]/90 shadow-[inset_0_1px_2px_rgba(0,0,0,0.8),0_1px_0_rgba(180,244,255,0.45)]" />
                  </div>
                )}

                {renderDPad(false)}

                {theme === 'nintendo' && (
                  <div className="flex w-full justify-end pr-2" aria-hidden="true">
                    <div className="h-4 w-4 rounded-[3px] bg-[#16191f]/90 border border-black/60 shadow-[inset_0_1px_2px_rgba(0,0,0,0.85),0_1px_0_rgba(180,244,255,0.4)]" />
                  </div>
                )}
                {theme === 'playstation' && (
                  <div
                    className="h-1.5 w-11 rounded-full bg-[#aebed8] shadow-[inset_0_1px_2px_rgba(15,25,50,0.4),0_1px_0_rgba(255,255,255,0.95)]"
                    aria-hidden="true"
                  />
                )}
                {theme === 'xbox' && (
                  <div
                    className="h-1.5 w-11 rounded-full bg-[#243d2b] border border-[#4ce670]/45 shadow-inner"
                    aria-hidden="true"
                  />
                )}
              </div>

              <div className="h-3" aria-hidden="true" />
            </div>
          )}

          {/* ==================== CENTER SCREEN BEZEL ==================== */}
          <div
            className={`gg-moldura flex-1 min-h-0 flex flex-col items-center justify-center md:justify-between ${osTheme.centerBezelBg} px-2 py-1.5 sm:px-4 sm:py-3 transition-colors duration-300`}
          >
            <div className="gg-palco w-full max-w-[740px] flex-1 min-h-0 flex flex-col justify-center">
              {children}
            </div>
            {renderSystemButtons()}
          </div>

          {/* ==================== RIGHT GRIP (Desktop / Landscape) ==================== */}
          {!isGamepadConnected && (
            <div
              className={`gg-carcaca relative hidden md:flex flex-col items-center justify-between ${
                theme === 'nintendo'
                  ? 'border-l-[3px] border-[#06080c]'
                  : theme === 'playstation'
                  ? 'border-l-2 border-[#3b82f6]/75'
                  : 'border-l-2 border-[#3c4d41]'
              } ${osTheme.rightWingBg} px-2.5 py-3 lg:px-4 lg:py-5 transition-colors duration-300`}
            >
              {/* PS5 DualSense Luminous Blue Vertical LED Seam */}
              {theme === 'playstation' && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-7 bottom-7 left-0 w-[3px] rounded-full bg-gradient-to-b from-transparent via-[#49a3ff] to-transparent shadow-[0_0_14px_rgba(59,153,255,0.95)]"
                />
              )}

              {renderShoulderButton('right', false)}

              <div className="flex flex-col items-center gap-4 my-auto">
                {theme === 'nintendo' ? (
                  <div className="flex w-full items-center justify-start pl-1" aria-hidden="true">
                    <Plus className="h-4 w-4 text-[#12161c]/90 stroke-[3] drop-shadow-[0_1px_0_rgba(255,205,205,0.45)]" />
                  </div>
                ) : (
                  <div
                    className={`flex flex-col gap-1 ${theme === 'playstation' ? 'opacity-35' : 'opacity-50'}`}
                    aria-hidden="true"
                  >
                    <div className={`h-1 w-10 -rotate-12 rounded-full ${theme === 'playstation' ? 'bg-[#33415c] shadow-[0_1px_0_rgba(255,255,255,0.9)]' : 'bg-black shadow-[0_1px_0_rgba(255,255,255,0.12)]'}`} />
                    <div className={`h-1 w-10 -rotate-12 rounded-full ${theme === 'playstation' ? 'bg-[#33415c] shadow-[0_1px_0_rgba(255,255,255,0.9)]' : 'bg-black shadow-[0_1px_0_rgba(255,255,255,0.12)]'}`} />
                    <div className={`h-1 w-10 -rotate-12 rounded-full ${theme === 'playstation' ? 'bg-[#33415c] shadow-[0_1px_0_rgba(255,255,255,0.9)]' : 'bg-black shadow-[0_1px_0_rgba(255,255,255,0.12)]'}`} />
                  </div>
                )}

                <div className="grid grid-cols-3 grid-rows-3 place-items-center gap-0.5">
                  <div />
                  {renderFaceButton(topBtn, false)}
                  <div />

                  {renderFaceButton(leftBtn, false)}
                  <div className="h-2.5 w-2.5" />
                  {renderFaceButton(rightBtn, false)}

                  <div />
                  {renderFaceButton(bottomBtn, false)}
                  <div />
                </div>

                {theme === 'nintendo' && (
                  <div className="flex w-full justify-start pl-2" aria-hidden="true">
                    <div className="h-4 w-4 rounded-full bg-[#16191f]/90 border-2 border-[#4d5563] shadow-[inset_0_1px_2px_rgba(0,0,0,0.85),0_1px_0_rgba(255,205,205,0.4)]" />
                  </div>
                )}
                {theme === 'playstation' && (
                  <div
                    className="h-1.5 w-11 rounded-full bg-[#aebed8] shadow-[inset_0_1px_2px_rgba(15,25,50,0.4),0_1px_0_rgba(255,255,255,0.95)]"
                    aria-hidden="true"
                  />
                )}
                {theme === 'xbox' && (
                  <div
                    className="h-1.5 w-11 rounded-full bg-[#243d2b] border border-[#4ce670]/45 shadow-inner"
                    aria-hidden="true"
                  />
                )}
              </div>

              <div className="h-3" aria-hidden="true" />
            </div>
          )}

          {/* ==================== COMPACT BOTTOM GAMEPAD (Mobile / Tablet Portrait) ==================== */}
          {!isGamepadConnected && (
            <div
              className={`gg-carcaca relative shrink-0 md:hidden border-t-2 ${
                theme === 'playstation'
                  ? 'border-[#3b82f6]/70'
                  : theme === 'xbox'
                  ? 'border-[#3c4d41]'
                  : 'border-[#06080c]'
              } ${osTheme.mobileWingBg} px-3 py-2 sm:px-6 sm:py-3 transition-colors duration-300`}
            >
              {theme === 'playstation' && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-10 right-10 h-[2px] bg-gradient-to-r from-transparent via-[#49a3ff] to-transparent shadow-[0_0_10px_rgba(59,153,255,0.9)]"
                />
              )}

              <div className="mb-2 sm:mb-3 flex items-center justify-between gap-4">
                {renderShoulderButton('left', true)}
                {renderShoulderButton('right', true)}
              </div>

              <div className="flex items-center justify-between gap-2">
                {renderDPad(true)}

                <div className="grid grid-cols-3 grid-rows-3 place-items-center gap-0.5">
                  <div />
                  {renderFaceButton(topBtn, true)}
                  <div />
                  {renderFaceButton(leftBtn, true)}
                  <div className="h-2 w-2" />
                  {renderFaceButton(rightBtn, true)}
                  <div />
                  {renderFaceButton(bottomBtn, true)}
                  <div />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
