import React from 'react';
import { LogIn, UserRound } from 'lucide-react';
import { CONSOLE_OS_THEMES } from '../game/consoleTheme';
import type { GamepadTheme } from '../game/types';

// Padrão Gileade Games: na entrada, "Login" (salva na conta) ou "Jogar como convidado" (não salva).
interface EntryGateProps {
  focusIndex: number; // 0 = Login, 1 = convidado
  onFocusChange: (idx: number) => void;
  gamepadTheme: GamepadTheme;
  onLogin: () => void;
  onGuest: () => void;
}

export const EntryGate: React.FC<EntryGateProps> = ({ focusIndex, onFocusChange, gamepadTheme, onLogin, onGuest }) => {
  const osTheme = CONSOLE_OS_THEMES[gamepadTheme];
  const options = [
    { id: 0, label: 'Login', detail: 'Conta Gileade Games', Icon: LogIn, onClick: onLogin },
    { id: 1, label: 'Jogar como convidado', detail: 'Entra direto no jogo', Icon: UserRound, onClick: onGuest },
  ];
  return (
    <div
      role="dialog"
      aria-label="Como você quer jogar?"
      className={`absolute inset-0 z-40 flex flex-col items-center justify-center gap-3 ${osTheme.overlayBg} p-3 sm:p-5 backdrop-blur-sm`}
    >
      <h2 className="font-display text-base sm:text-2xl font-bold text-white">Zaqueu</h2>
      <div className="flex w-full max-w-sm flex-col gap-2">
        {options.map(({ id, label, detail, Icon, onClick }) => {
          const active = focusIndex === id;
          return (
            <button
              key={id}
              type="button"
              autoFocus={id === 0}
              data-sem-tela-cheia={id === 0 ? '' : undefined}
              onMouseEnter={() => onFocusChange(id)}
              onFocus={() => onFocusChange(id)}
              onClick={onClick}
              className={`flex min-h-[48px] items-center gap-3 ${osTheme.cardRadius} border px-3 py-2 text-left transition-all duration-150 cursor-pointer ${
                active ? `${osTheme.focusCard} text-white` : `${osTheme.cardBorder} ${osTheme.cardBg} text-[#dce4f2]`
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${active ? osTheme.accentText : ''}`} />
              <span className="flex flex-col">
                <span className="text-sm font-semibold">{label}</span>
                <span className="text-[11px] text-[#b8c4d9]">{detail}</span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="max-w-sm text-center text-[11px] sm:text-xs text-[#dce4f2]">
        Login salva o progresso na sua conta Gileade Games. Convidado joga sem salvar.
      </p>
    </div>
  );
};
