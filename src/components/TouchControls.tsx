import React from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import type { InputState } from '../game/types';

interface TouchControlsProps {
  inputRef: React.MutableRefObject<InputState>;
  isHidden: boolean;
  isCrouching: boolean;
  nearPrompt: string | null;
  onJumpDown: () => void;
  onJumpUp: () => void;
  onAction: () => void;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  inputRef,
  isHidden,
  isCrouching,
  nearPrompt,
  onJumpDown,
  onJumpUp,
  onAction,
}) => {
  const bindHold = (field: 'padUp' | 'padDown' | 'padLeft' | 'padRight' | 'padCrouch') => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      inputRef.current[field] = true;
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

  const dpadBtn =
    'flex h-11 w-11 items-center justify-center rounded-md border border-[#3d2e22] bg-[#1d1510] text-[#ede1d0] active:bg-[#332419] active:text-[#f5c768] touch-none select-none transition-colors';

  return (
    <div className="flex w-full items-center justify-between gap-3 pt-3 select-none">
      {/* Directional D-Pad (Move + Climb Up/Down) */}
      <div className="grid grid-cols-3 grid-rows-3 gap-1" aria-label="Controles direcionais">
        <div />
        <button type="button" className={dpadBtn} aria-label="Subir ou escalar" {...bindHold('padUp')}>
          <ArrowUp className="h-4 w-4" />
        </button>
        <div />
        <button type="button" className={dpadBtn} aria-label="Mover para esquerda" {...bindHold('padLeft')}>
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex h-11 w-11 items-center justify-center rounded-md border border-[#2c2118] bg-[#140f0c]">
          <div className="h-2 w-2 rounded-sm bg-[#463628]" />
        </div>
        <button type="button" className={dpadBtn} aria-label="Mover para direita" {...bindHold('padRight')}>
          <ArrowRight className="h-4 w-4" />
        </button>
        <div />
        <button type="button" className={dpadBtn} aria-label="Descer ou agachar" {...bindHold('padDown')}>
          <ArrowDown className="h-4 w-4" />
        </button>
        <div />
      </div>

      {/* Action Buttons: Crouch, Hide/Act (E), Jump (A) */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          {...bindHold('padCrouch')}
          aria-label="Agachar"
          className={`flex h-13 w-14 flex-col items-center justify-center rounded-lg border text-xs font-semibold touch-none transition-colors ${
            isCrouching
              ? 'border-[#e8b24f] bg-[#e8b24f]/20 text-[#ffe6ad]'
              : 'border-[#3d2e22] bg-[#1d1510] text-[#dfd1be] active:bg-[#332419]'
          }`}
        >
          <span className="font-mono text-xs font-bold">B</span>
          <span className="text-[10px] font-normal text-[#a89580]">Agachar</span>
        </button>

        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            onAction();
          }}
          aria-label="Esconder ou interagir"
          className={`flex h-13 w-14 flex-col items-center justify-center rounded-lg border text-xs font-semibold touch-none transition-colors ${
            nearPrompt || isHidden
              ? 'border-[#59c282] bg-[#59c282]/20 text-[#c9f7da]'
              : 'border-[#3d2e22] bg-[#1d1510] text-[#dfd1be] active:bg-[#332419]'
          }`}
        >
          <span className="font-mono text-xs font-bold">E</span>
          <span className="text-[10px] font-normal text-[#c5b5a1]">
            {isHidden ? 'Sair' : 'Ocultar'}
          </span>
        </button>

        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
            onJumpDown();
          }}
          onPointerUp={(e) => {
            e.preventDefault();
            onJumpUp();
          }}
          onPointerCancel={onJumpUp}
          onPointerLeave={onJumpUp}
          aria-label="Pular"
          className="flex h-14 w-16 flex-col items-center justify-center rounded-lg border border-[#e8b24f] bg-[#e8b24f] text-[#17110c] active:bg-[#f4c772] text-xs font-semibold touch-none transition-colors"
        >
          <span className="font-mono text-sm font-bold">A</span>
          <span className="text-[10px] font-semibold">Pular</span>
        </button>
      </div>
    </div>
  );
};
