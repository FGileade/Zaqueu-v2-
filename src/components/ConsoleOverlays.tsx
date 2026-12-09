import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Coins,
  Gamepad2,
  Grid,
  Home,
  Monitor,
  Music,
  Play,
  RotateCcw,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Vibrate,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CONSOLE_OS_THEMES } from '../game/consoleTheme';
import type { DifficultyMode, PlayerSettings, ScreenFilterMode } from '../game/settings';
import type { GamepadTheme, HudSnapshot } from '../game/types';
import { CONSOLE_THEMES } from './ConsoleShell';
import { ControllerTraceIcon } from './ControllerTraceIcon';
import { PWAInstallButton } from './PWAInstallButton';

export type SettingsCategoryId = 'audio' | 'controls' | 'display' | 'gameplay';

export const SETTINGS_CATEGORIES: {
  id: SettingsCategoryId;
  label: string;
  subtitle: string;
}[] = [
  { id: 'audio', label: 'Áudio', subtitle: 'Efeitos, música de Jericó e som dos menus' },
  { id: 'controls', label: 'Controles', subtitle: 'Estilo do gamepad, vibração e mapa de botões' },
  { id: 'display', label: 'Tela e Visual', subtitle: 'Filtro retrô, dicas e conforto visual' },
  { id: 'gameplay', label: 'Jogo e Dados', subtitle: 'Dificuldade dos guardas e progresso salvo' },
];

export const SETTINGS_ROW_COUNTS: Record<SettingsCategoryId, number> = {
  audio: 5,
  controls: 3,
  display: 4,
  gameplay: 3,
};

function useLocalClock(): string {
  const [clock, setClock] = useState(() => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      const d = new Date();
      setClock(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`);
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  return clock;
}

function formatSeconds(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

/* ==================== 1. CONSOLE HOME HUB (PS5 / XBOX / SWITCH) ==================== */
interface PS5HomeHubProps {
  focusIndex: number; // 0 = Play/Continue, 1 = Stages, 2 = Settings
  onFocusChange: (idx: number) => void;
  nextStageIndex: number;
  nextStageTitle: string;
  clearedCount: number;
  medalsEarned: number;
  medalsTotal: number;
  gamepadTheme: GamepadTheme;
  gamepadName: string | null;
  onStartContinue: () => void;
  onOpenStages: () => void;
  onOpenSettings: () => void;
}

export const PS5HomeHub: React.FC<PS5HomeHubProps> = ({
  focusIndex,
  onFocusChange,
  nextStageIndex,
  nextStageTitle,
  clearedCount,
  medalsEarned,
  medalsTotal,
  gamepadTheme,
  gamepadName,
  onStartContinue,
  onOpenStages,
  onOpenSettings,
}) => {
  const clock = useLocalClock();
  const themeSpec = CONSOLE_THEMES[gamepadTheme];
  const osTheme = CONSOLE_OS_THEMES[gamepadTheme];
  const confirmGlyph = themeSpec.faceButtons.find((b) => b.action === 'jump')?.label ?? 'A';
  const throwGlyph = themeSpec.faceButtons.find((b) => b.action === 'throw')?.label ?? 'Y';
  const hideGlyph = themeSpec.faceButtons.find((b) => b.action === 'hide')?.label ?? 'X';

  const cards = [
    {
      id: 0,
      kicker: clearedCount > 0 ? 'Continuar Jornada' : 'Iniciar Jornada',
      title: `Fase ${String(nextStageIndex + 1).padStart(2, '0')} · ${nextStageTitle}`,
      meta: 'Lucas 19:1–10',
      Icon: Play,
      onClick: onStartContinue,
    },
    {
      id: 1,
      kicker: 'Mapa de Jericó',
      title: 'Selecionar Fase (1–12)',
      meta: `${clearedCount}/12 concluídas · ${medalsEarned}/${medalsTotal} medalhas`,
      Icon: Grid,
      onClick: onOpenStages,
    },
    {
      id: 2,
      kicker: osTheme.osName,
      title: 'Configurações',
      meta: 'Áudio · Controles · Tela · Dificuldade',
      Icon: Settings,
      onClick: onOpenSettings,
    },
  ];

  return (
    <div
      className={`absolute inset-0 flex flex-col justify-between gap-2 overflow-y-auto ${osTheme.homeBg} p-2.5 sm:p-5 backdrop-blur-[3px] transition-colors duration-300`}
    >
      {/* Top Console System Strip */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
        <div className="flex items-center gap-4 text-[11px] sm:text-xs font-medium">
          <button
            type="button"
            onClick={() => {
              onFocusChange(0);
              onStartContinue();
            }}
            className={`transition-colors cursor-pointer whitespace-nowrap ${
              focusIndex === 0
                ? `${osTheme.accentText} font-semibold`
                : 'text-[#9aa6bc] hover:text-white'
            }`}
          >
            Jogar
          </button>
          <button
            type="button"
            onClick={() => {
              onFocusChange(1);
              onOpenStages();
            }}
            className={`transition-colors cursor-pointer whitespace-nowrap ${
              focusIndex === 1
                ? `${osTheme.accentText} font-semibold`
                : 'text-[#9aa6bc] hover:text-white'
            }`}
          >
            Fases
          </button>
          <button
            type="button"
            onClick={() => {
              onFocusChange(2);
              onOpenSettings();
            }}
            className={`transition-colors cursor-pointer whitespace-nowrap ${
              focusIndex === 2
                ? `${osTheme.accentText} font-semibold`
                : 'text-[#9aa6bc] hover:text-white'
            }`}
          >
            Configurações
          </button>
        </div>

        <div className="flex items-center gap-2.5 text-[11px] text-[#b7c2d6]">
          {gamepadName && (
            <span className={`hidden sm:inline-flex items-center gap-1 ${osTheme.accentText}`}>
              <Gamepad2 className="h-3.5 w-3.5" />
              <span className="max-w-[110px] truncate">{gamepadName}</span>
            </span>
          )}
          <span className={`hidden md:inline text-[10px] font-semibold ${osTheme.accentSoftText}`}>
            {osTheme.brandName}
          </span>
          <button
            type="button"
            onClick={onOpenSettings}
            title={osTheme.settingsTitle}
            aria-label={osTheme.settingsTitle}
            className="rounded-md p-1 text-[#b7c2d6] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <Settings className={`h-3.5 w-3.5 ${osTheme.accentText}`} />
          </button>
          <span className="font-mono tabular-nums text-white/90">{clock}</span>
        </div>
      </div>

      {/* Hero Game Showcase */}
      <div className="my-auto flex items-center gap-3 sm:gap-5 py-1.5">
        <div
          className={`hidden sm:block h-20 w-20 md:h-24 md:w-24 shrink-0 overflow-hidden ${osTheme.cardRadius} border border-white/20 bg-[#1a130e] shadow-[0_10px_28px_rgba(0,0,0,0.6)]`}
        >
          <img
            src="/pwa-192x192.png"
            alt="Ícone de Zaqueu: Os Telhados de Jericó"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="min-w-0 flex-1 text-left">
          <p className={`text-[10px] sm:text-xs font-medium ${osTheme.accentSoftText}`}>
            Gileade Games · {osTheme.osName}
          </p>
          <h2 className="mt-0.5 font-display text-xl sm:text-3xl font-bold tracking-tight text-white leading-tight">
            Zaqueu: Os Telhados de Jericó
          </h2>
          <p className="mt-1 max-w-md text-[11px] sm:text-xs leading-relaxed text-[#c6d0e0] line-clamp-2">
            Atravesse os mercados e telhados, distraia soldados romanos com pedras ({throwGlyph}) e suba no sicômoro até encontrar Jesus.
          </p>

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onMouseEnter={() => onFocusChange(0)}
              onClick={onStartContinue}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                focusIndex === 0 ? osTheme.primaryBtnFocused : osTheme.primaryBtn
              }`}
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{clearedCount > 0 ? `Continuar Fase ${nextStageIndex + 1}` : 'Iniciar Jogo'}</span>
            </button>

            <span className="text-[10px] sm:text-[11px] text-[#a5b2c7] font-mono tabular-nums">
              {clearedCount}/12 fases · {medalsEarned}/{medalsTotal} medalhas
            </span>
          </div>
        </div>
      </div>

      {/* Horizontal Console Activity Cards */}
      <div className="space-y-2">
        <div className="grid grid-cols-3 gap-2">
          {cards.map((card) => {
            const active = focusIndex === card.id;
            const CardIcon = card.Icon;
            return (
              <button
                key={card.id}
                type="button"
                onMouseEnter={() => onFocusChange(card.id)}
                onClick={card.onClick}
                className={`group flex flex-col justify-between ${osTheme.cardRadius} border p-2 sm:p-2.5 text-left transition-all duration-150 cursor-pointer ${
                  active
                    ? `${osTheme.focusCard} -translate-y-0.5`
                    : `${osTheme.cardBorder} ${osTheme.cardBg} ${osTheme.cardHover}`
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[9px] sm:text-[10px] text-[#9eb0cc]">
                  <span className="truncate">{card.kicker}</span>
                  <CardIcon
                    className={`h-3 w-3 shrink-0 ${active ? osTheme.accentText : 'text-[#7e8ca6]'}`}
                  />
                </div>
                <div className="mt-1 text-[10px] sm:text-xs font-semibold text-white line-clamp-1">
                  {card.title}
                </div>
                <div className="mt-0.5 hidden sm:block text-[9px] text-[#a7b3c7] truncate">
                  {card.meta}
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Console Navigation Prompts */}
        <div className="flex items-center justify-between gap-2 text-[9px] sm:text-[10px] text-[#9aa6bc]">
          <div className="flex items-center gap-2.5">
            <span>◄► Navegar</span>
            <span>·</span>
            <span>{confirmGlyph} Confirmar</span>
          </div>
          <div className="hidden sm:flex items-center gap-2.5">
            <span>{throwGlyph} Pedra</span>
            <span>·</span>
            <span>{hideGlyph} Ocultar</span>
            <span>·</span>
            <span>{themeSpec.rLabel} Rolar</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ==================== 2. CONSOLE START MENU (PS5 / XBOX / SWITCH) ==================== */
interface PS5ControlCenterProps {
  hud: HudSnapshot;
  focusIndex: number; // 0..4
  onFocusChange: (idx: number) => void;
  settings: PlayerSettings;
  gamepadTheme: GamepadTheme;
  gamepadName: string | null;
  onThemeChange: (theme: GamepadTheme) => void;
  onResume: () => void;
  onRestart: () => void;
  onOpenStages: () => void;
  onOpenSettings: () => void;
  onGoHome: () => void;
  onToggleSetting: (key: 'musicEnabled' | 'sfxEnabled' | 'rumbleEnabled') => void;
  onCycleFilter: () => void;
}

export const PS5ControlCenter: React.FC<PS5ControlCenterProps> = ({
  hud,
  focusIndex,
  onFocusChange,
  settings,
  gamepadTheme,
  gamepadName,
  onThemeChange,
  onResume,
  onRestart,
  onOpenStages,
  onOpenSettings,
  onGoHome,
  onToggleSetting,
  onCycleFilter,
}) => {
  const clock = useLocalClock();
  const themeSpec = CONSOLE_THEMES[gamepadTheme];
  const osTheme = CONSOLE_OS_THEMES[gamepadTheme];
  const confirmGlyph = themeSpec.faceButtons.find((b) => b.action === 'jump')?.label ?? 'A';
  const backGlyph = themeSpec.faceButtons.find((b) => b.action === 'crouch')?.label ?? 'B';

  const diffLabel =
    settings.difficulty === 'story'
      ? 'História'
      : settings.difficulty === 'master'
      ? 'Mestre'
      : 'Padrão';

  const filterLabel =
    settings.screenFilter === 'crt'
      ? 'CRT'
      : settings.screenFilter === 'warm'
      ? 'Quente'
      : 'Nítido';

  const actions = [
    { id: 0, label: 'Continuar', Icon: Play, onClick: onResume },
    { id: 1, label: 'Reiniciar', Icon: RotateCcw, onClick: onRestart },
    { id: 2, label: 'Fases', Icon: Grid, onClick: onOpenStages },
    { id: 3, label: 'Ajustes', Icon: Settings, onClick: onOpenSettings },
    { id: 4, label: 'Início', Icon: Home, onClick: onGoHome },
  ];

  return (
    <div
      className={`absolute inset-0 flex flex-col justify-between gap-2 overflow-y-auto ${osTheme.overlayBg} p-2.5 sm:p-4 backdrop-blur-sm transition-colors duration-300`}
    >
      {/* Top Activity Card */}
      <div
        className={`flex items-center justify-between gap-2 ${osTheme.cardRadius} border ${osTheme.cardBorder} ${osTheme.cardBg} px-3 py-2 sm:px-4`}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[10px] text-[#9eb0cc]">
            <span className={`font-semibold ${osTheme.accentSoftText}`}>
              {osTheme.startMenuTitle}
            </span>
            <span>·</span>
            <span>Dificuldade {diffLabel}</span>
            {gamepadName && (
              <>
                <span className="hidden sm:inline">·</span>
                <span className={`hidden sm:inline truncate max-w-[130px] ${osTheme.accentText}`}>
                  USB/BT: {gamepadName}
                </span>
              </>
            )}
          </div>
          <h2 className="font-display text-sm sm:text-base font-bold text-white truncate">
            Fase {String(hud.stageId).padStart(2, '0')} · {hud.stageTitle}
          </h2>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-mono tabular-nums text-[#d6dfee] shrink-0">
          <span className="inline-flex items-center gap-1 text-[#f2ca6b]">
            <Coins className="h-3.5 w-3.5" />
            {hud.coins}/{hud.totalCoins}
          </span>
          <span>{formatSeconds(hud.elapsed)}</span>
          <span className="hidden sm:inline text-[#8c9ab2]">{clock}</span>
        </div>
      </div>

      {/* Center Action Dock + Console Options */}
      <div className="my-auto flex flex-col items-center gap-2.5">
        <div className="grid w-full max-w-lg grid-cols-5 gap-1.5 sm:gap-2">
          {actions.map((act) => {
            const active = focusIndex === act.id;
            const Icon = act.Icon;
            return (
              <button
                key={act.id}
                type="button"
                onMouseEnter={() => onFocusChange(act.id)}
                onClick={act.onClick}
                className={`flex flex-col items-center justify-center gap-1 ${osTheme.cardRadius} border px-1.5 py-2 sm:py-2.5 transition-all duration-150 cursor-pointer ${
                  active
                    ? `${osTheme.focusCard} text-white scale-[1.03]`
                    : `${osTheme.cardBorder} ${osTheme.cardBg} text-[#dce4f2] ${osTheme.cardHover}`
                }`}
              >
                <Icon className={`h-4 w-4 sm:h-4.5 sm:w-4.5 ${active ? osTheme.accentText : ''}`} />
                <span className="text-[10px] sm:text-[11px] font-semibold whitespace-nowrap">
                  {act.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Visual Console & Controller Switcher (Nintendo / PlayStation / Xbox) + Install App */}
        <div className="w-full max-w-lg flex flex-col items-center gap-2">
          <div
            role="group"
            aria-label="Escolher estilo do console"
            className="grid w-full grid-cols-3 gap-1.5 sm:gap-2"
          >
            {(['nintendo', 'playstation', 'xbox'] as GamepadTheme[]).map((id) => {
              const active = gamepadTheme === id;
              const shortName =
                id === 'nintendo' ? 'Nintendo' : id === 'playstation' ? 'PlayStation 5' : 'Xbox';
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onThemeChange(id)}
                  className={`group flex items-center gap-1.5 sm:gap-2 ${osTheme.cardRadius} border px-1.5 py-1 sm:px-2 sm:py-1.5 text-left transition-all duration-150 cursor-pointer ${
                    active
                      ? `${osTheme.focusCard} text-white`
                      : `${osTheme.cardBorder} ${osTheme.cardBg} text-[#9aa8c0] ${osTheme.cardHover} hover:text-white`
                  }`}
                >
                  <div className="flex h-8 w-12 sm:h-9 sm:w-14 shrink-0 items-center justify-center rounded-md border border-white/10 bg-black/45 p-0.5">
                    <ControllerTraceIcon
                      theme={id}
                      active={active}
                      className="h-full w-full transition-transform duration-200 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] sm:text-[11px] font-semibold leading-tight truncate">
                      {shortName}
                    </div>
                    <div
                      className={`text-[8px] sm:text-[9px] truncate ${
                        active ? osTheme.accentSoftText : 'text-[#7f8ea8]'
                      }`}
                    >
                      {active ? 'Ativo' : 'Selecionar'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <PWAInstallButton />
        </div>

        {/* Quick Console Switches */}
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleSetting('musicEnabled')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[10px] sm:text-[11px] font-medium transition-colors cursor-pointer ${
              settings.musicEnabled
                ? osTheme.actionButtonTint
                : 'border-white/10 bg-white/5 text-[#8c9ab2]'
            }`}
          >
            <Music className="h-3 w-3" />
            <span>Música: {settings.musicEnabled ? 'Lig.' : 'Desl.'}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSetting('sfxEnabled')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[10px] sm:text-[11px] font-medium transition-colors cursor-pointer ${
              settings.sfxEnabled
                ? osTheme.actionButtonTint
                : 'border-white/10 bg-white/5 text-[#8c9ab2]'
            }`}
          >
            {settings.sfxEnabled ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
            <span>Som: {settings.sfxEnabled ? 'Lig.' : 'Desl.'}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSetting('rumbleEnabled')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[10px] sm:text-[11px] font-medium transition-colors cursor-pointer ${
              settings.rumbleEnabled
                ? osTheme.actionButtonTint
                : 'border-white/10 bg-white/5 text-[#8c9ab2]'
            }`}
          >
            <Vibrate className="h-3 w-3" />
            <span>Vibração: {settings.rumbleEnabled ? 'Lig.' : 'Desl.'}</span>
          </button>

          <button
            type="button"
            onClick={onCycleFilter}
            className={`inline-flex items-center gap-1.5 rounded-lg border ${osTheme.cardBorder} ${osTheme.cardBg} px-2.5 py-1 text-[10px] sm:text-[11px] font-medium text-[#dce4f2] ${osTheme.cardHover} transition-colors cursor-pointer`}
          >
            <Monitor className={`h-3 w-3 ${osTheme.accentText}`} />
            <span>Tela: {filterLabel}</span>
          </button>
        </div>
      </div>

      {/* Bottom Prompt Legend */}
      <div className="flex items-center justify-between text-[9px] sm:text-[10px] text-[#9aa6bc]">
        <span>◄► Escolher ação</span>
        <span>
          {confirmGlyph} Confirmar · {backGlyph} Retomar
        </span>
      </div>
    </div>
  );
};

/* ==================== 3. CONSOLE TWO-PANE SETTINGS MENU ==================== */
interface PS5SettingsMenuProps {
  category: SettingsCategoryId;
  onCategoryChange: (cat: SettingsCategoryId) => void;
  rowFocus: number;
  onRowFocusChange: (row: number) => void;
  paneFocus: 'rail' | 'panel';
  onPaneFocusChange: (pane: 'rail' | 'panel') => void;
  settings: PlayerSettings;
  gamepadTheme: GamepadTheme;
  gamepadName: string | null;
  confirmResetArmed: boolean;
  rumbleTested: boolean;
  onUpdateSettings: (patch: Partial<PlayerSettings>) => void;
  onThemeChange: (theme: GamepadTheme) => void;
  onTestRumble: () => void;
  onRestoreDefaults: () => void;
  onRequestClearProgress: () => void;
  onClose: () => void;
}

export const PS5SettingsMenu: React.FC<PS5SettingsMenuProps> = ({
  category,
  onCategoryChange,
  rowFocus,
  onRowFocusChange,
  paneFocus,
  onPaneFocusChange,
  settings,
  gamepadTheme,
  gamepadName,
  confirmResetArmed,
  rumbleTested,
  onUpdateSettings,
  onThemeChange,
  onTestRumble,
  onRestoreDefaults,
  onRequestClearProgress,
  onClose,
}) => {
  const clock = useLocalClock();
  const themeSpec = CONSOLE_THEMES[gamepadTheme];
  const osTheme = CONSOLE_OS_THEMES[gamepadTheme];
  const confirmGlyph = themeSpec.faceButtons.find((b) => b.action === 'jump')?.label ?? 'A';
  const backGlyph = themeSpec.faceButtons.find((b) => b.action === 'crouch')?.label ?? 'B';
  const throwGlyph = themeSpec.faceButtons.find((b) => b.action === 'throw')?.label ?? 'Y';
  const hideGlyph = themeSpec.faceButtons.find((b) => b.action === 'hide')?.label ?? 'X';

  const catIcons: Record<SettingsCategoryId, React.FC<{ className?: string }>> = {
    audio: Volume2,
    controls: Gamepad2,
    display: Monitor,
    gameplay: SlidersHorizontal,
  };

  const activeCategoryMeta =
    SETTINGS_CATEGORIES.find((c) => c.id === category) ?? SETTINGS_CATEGORIES[0];

  const rowClass = (idx: number) =>
    `flex items-center justify-between gap-3 ${osTheme.cardRadius} border px-3 py-2 transition-all duration-150 ${
      paneFocus === 'panel' && rowFocus === idx
        ? osTheme.rowFocused
        : `${osTheme.cardBorder} ${osTheme.cardBg} ${osTheme.cardHover}`
    }`;

  const renderToggle = (checked: boolean, onToggle: () => void, label: string) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`relative inline-flex h-5 w-10 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
        checked ? osTheme.toggleOn : 'border-white/20 bg-black/45'
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform duration-150 ${
          checked ? 'translate-x-5' : 'translate-x-1'
        }`}
      />
    </button>
  );

  const renderVolumeRow = (
    idx: number,
    title: string,
    desc: string,
    value: number,
    disabled: boolean,
    onChange: (next: number) => void
  ) => (
    <div
      onMouseEnter={() => {
        onPaneFocusChange('panel');
        onRowFocusChange(idx);
      }}
      className={rowClass(idx)}
    >
      <div className="min-w-0">
        <div className={`text-[11px] sm:text-xs font-semibold ${disabled ? 'text-[#7c889e]' : 'text-white'}`}>
          {title}
        </div>
        <div className="text-[9px] sm:text-[10px] text-[#95a3ba]">{desc}</div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => onChange(Math.max(0, value - 10))}
          aria-label={`Diminuir ${title}`}
          className="flex h-6 w-6 items-center justify-center rounded-md border border-white/15 bg-black/30 text-white hover:bg-white/15 cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
        <div className="w-16 sm:w-20 h-1.5 overflow-hidden rounded-full bg-white/15">
          <div
            className={`h-full transition-[width] duration-150 ${
              disabled ? 'bg-[#5c6678]' : osTheme.sliderFill
            }`}
            style={{ width: `${value}%` }}
          />
        </div>
        <span className="w-8 text-right font-mono text-[10px] tabular-nums text-[#dce5f5]">
          {value}%
        </span>
        <button
          type="button"
          onClick={() => onChange(Math.min(100, value + 10))}
          aria-label={`Aumentar ${title}`}
          className="flex h-6 w-6 items-center justify-center rounded-md border border-white/15 bg-black/30 text-white hover:bg-white/15 cursor-pointer"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );

  return (
    <div
      className={`absolute inset-0 flex flex-col ${osTheme.overlayBg} p-2.5 sm:p-4 backdrop-blur-md transition-colors duration-300`}
    >
      {/* Top Settings Header */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
        <div className="flex items-center gap-2 min-w-0">
          <Settings className={`h-4 w-4 shrink-0 ${osTheme.accentText}`} />
          <h2 className="font-display text-sm sm:text-base font-bold text-white truncate">
            {osTheme.settingsTitle}
          </h2>
          <span className="hidden sm:inline text-white/20">·</span>
          <span className="hidden sm:inline text-xs text-[#9aa8c0] truncate">
            {activeCategoryMeta.label}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden sm:inline font-mono text-[11px] tabular-nums text-[#9aa8c0]">
            {clock}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/15 bg-white/8 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/16 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Voltar ({backGlyph})
          </button>
        </div>
      </div>

      {/* Two-Pane Body */}
      <div className="mt-2.5 grid min-h-0 flex-1 grid-cols-[120px_minmax(0,1fr)] sm:grid-cols-[164px_minmax(0,1fr)] gap-2.5 sm:gap-3.5">
        {/* Left Category Rail */}
        <nav
          aria-label="Categorias de configuração"
          className="flex flex-col gap-1 overflow-y-auto pr-0.5"
        >
          {SETTINGS_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            const railFocused = paneFocus === 'rail' && active;
            const Icon = catIcons[cat.id];
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  onCategoryChange(cat.id);
                  onRowFocusChange(0);
                  onPaneFocusChange('panel');
                }}
                className={`flex items-center gap-2 ${osTheme.cardRadius} border px-2.5 py-2 text-left transition-all duration-150 cursor-pointer ${
                  railFocused
                    ? osTheme.railFocused
                    : active
                    ? osTheme.railActive
                    : 'border-transparent bg-white/4 text-[#9fb0ca] hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                <span className="text-[11px] sm:text-xs font-semibold truncate">{cat.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Options Panel */}
        <div className="flex min-h-0 flex-col overflow-y-auto pr-1 space-y-1.5">
          <p className="text-[10px] sm:text-[11px] text-[#95a3ba] pb-0.5">
            {activeCategoryMeta.subtitle}
          </p>

          {/* ---------- AUDIO ---------- */}
          {category === 'audio' && (
            <>
              <div
                onMouseEnter={() => {
                  onPaneFocusChange('panel');
                  onRowFocusChange(0);
                }}
                className={rowClass(0)}
              >
                <div>
                  <div className="text-[11px] sm:text-xs font-semibold text-white">
                    Efeitos Sonoros (SFX)
                  </div>
                  <div className="text-[9px] sm:text-[10px] text-[#95a3ba]">
                    Passos, pulos, pedras, moedas e alertas romanos
                  </div>
                </div>
                {renderToggle(
                  settings.sfxEnabled,
                  () => onUpdateSettings({ sfxEnabled: !settings.sfxEnabled }),
                  'Efeitos Sonoros'
                )}
              </div>

              {renderVolumeRow(
                1,
                'Volume dos Efeitos',
                'Intensidade dos efeitos sonoros do jogo',
                settings.sfxVolume,
                !settings.sfxEnabled,
                (sfxVolume) => onUpdateSettings({ sfxVolume, sfxEnabled: sfxVolume > 0 })
              )}

              <div
                onMouseEnter={() => {
                  onPaneFocusChange('panel');
                  onRowFocusChange(2);
                }}
                className={rowClass(2)}
              >
                <div>
                  <div className="text-[11px] sm:text-xs font-semibold text-white">
                    Música de Jericó
                  </div>
                  <div className="text-[9px] sm:text-[10px] text-[#95a3ba]">
                    Trilha retrô 16-bit de exploração e do sicômoro
                  </div>
                </div>
                {renderToggle(
                  settings.musicEnabled,
                  () => onUpdateSettings({ musicEnabled: !settings.musicEnabled }),
                  'Música de Jericó'
                )}
              </div>

              {renderVolumeRow(
                3,
                'Volume da Música',
                'Equilíbrio da trilha de fundo durante o parkour',
                settings.musicVolume,
                !settings.musicEnabled,
                (musicVolume) => onUpdateSettings({ musicVolume, musicEnabled: musicVolume > 0 })
              )}

              <div
                onMouseEnter={() => {
                  onPaneFocusChange('panel');
                  onRowFocusChange(4);
                }}
                className={rowClass(4)}
              >
                <div>
                  <div className="text-[11px] sm:text-xs font-semibold text-white">
                    Sons de Navegação
                  </div>
                  <div className="text-[9px] sm:text-[10px] text-[#95a3ba]">
                    Cliques suaves ao navegar nos menus do console
                  </div>
                </div>
                {renderToggle(
                  settings.menuSounds,
                  () => onUpdateSettings({ menuSounds: !settings.menuSounds }),
                  'Sons de Navegação'
                )}
              </div>
            </>
          )}

          {/* ---------- CONTROLS ---------- */}
          {category === 'controls' && (
            <>
              <div
                onMouseEnter={() => {
                  onPaneFocusChange('panel');
                  onRowFocusChange(0);
                }}
                className={`flex flex-col gap-2 ${osTheme.cardRadius} border px-3 py-2 transition-all duration-150 ${
                  paneFocus === 'panel' && rowFocus === 0
                    ? osTheme.rowFocused
                    : `${osTheme.cardBorder} ${osTheme.cardBg} ${osTheme.cardHover}`
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] sm:text-xs font-semibold text-white">
                      Estilo do Console / Gamepad
                    </div>
                    <div className="text-[9px] sm:text-[10px] text-[#95a3ba]">
                      Transforma todo o sistema, menus e botões (PS5, Xbox ou Switch)
                    </div>
                  </div>
                  <span className={`text-[10px] font-semibold whitespace-nowrap ${osTheme.accentSoftText}`}>
                    {osTheme.brandName}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                  {(['playstation', 'xbox', 'nintendo'] as GamepadTheme[]).map((t) => {
                    const active = gamepadTheme === t;
                    const lbl = t === 'playstation' ? 'PS5' : t === 'xbox' ? 'Xbox' : 'Nintendo';
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => onThemeChange(t)}
                        className={`group flex flex-col overflow-hidden rounded-lg border transition-all cursor-pointer ${
                          active
                            ? osTheme.focusCard
                            : 'border-white/12 bg-black/35 hover:border-white/30'
                        }`}
                      >
                        <div className="flex aspect-[16/10] w-full items-center justify-center bg-black/45 p-1.5">
                          <ControllerTraceIcon
                            theme={t}
                            active={active}
                            className="h-full w-full transition-transform duration-200 group-hover:scale-105"
                          />
                        </div>
                        <div
                          className={`px-1.5 py-1 text-center text-[10px] font-semibold ${
                            active ? 'text-white' : 'text-[#9aa8c0] group-hover:text-white'
                          }`}
                        >
                          {lbl}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                onMouseEnter={() => {
                  onPaneFocusChange('panel');
                  onRowFocusChange(1);
                }}
                className={rowClass(1)}
              >
                <div>
                  <div className="text-[11px] sm:text-xs font-semibold text-white">
                    Vibração do Controle
                  </div>
                  <div className="text-[9px] sm:text-[10px] text-[#95a3ba]">
                    {gamepadName
                      ? `Controle ativo: ${gamepadName}`
                      : 'Resposta tátil em toldos, marcos e alertas'}
                  </div>
                </div>
                {renderToggle(
                  settings.rumbleEnabled,
                  () => onUpdateSettings({ rumbleEnabled: !settings.rumbleEnabled }),
                  'Vibração do Controle'
                )}
              </div>

              <div
                onMouseEnter={() => {
                  onPaneFocusChange('panel');
                  onRowFocusChange(2);
                }}
                className={rowClass(2)}
              >
                <div>
                  <div className="text-[11px] sm:text-xs font-semibold text-white">
                    Testar Vibração
                  </div>
                  <div className="text-[9px] sm:text-[10px] text-[#95a3ba]">
                    {rumbleTested
                      ? 'Pulso enviado ao controle conectado!'
                      : 'Envia um pulso curto para testar o controle USB/BT'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onTestRumble}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] sm:text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${osTheme.actionButtonTint}`}
                >
                  <Vibrate className="h-3 w-3" />
                  <span>Testar</span>
                </button>
              </div>

              {/* Active Controller Vector Trace + Clean Button Legend Card */}
              <div
                className={`flex items-center gap-3 ${osTheme.cardRadius} border ${osTheme.cardBorder} bg-black/35 px-3 py-2 text-[10px] text-[#b8c4d9]`}
              >
                <div className="hidden sm:flex h-14 w-22 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-black/45 p-1">
                  <ControllerTraceIcon theme={gamepadTheme} active className="h-full w-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className={`font-semibold mb-1 ${osTheme.accentSoftText}`}>
                    Mapa de Botões ({osTheme.brandName})
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 font-mono">
                    <span>{confirmGlyph} / Espaço · Pular</span>
                    <span>{throwGlyph} / Y · Jogar Pedra</span>
                    <span>{hideGlyph} / E · Esconder</span>
                    <span>{backGlyph} / {themeSpec.lLabel} · Agachar</span>
                    <span>{themeSpec.rLabel} / Q · Rolar</span>
                    <span>Esc / Start · Menu</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ---------- DISPLAY ---------- */}
          {category === 'display' && (
            <>
              <div
                onMouseEnter={() => {
                  onPaneFocusChange('panel');
                  onRowFocusChange(0);
                }}
                className={rowClass(0)}
              >
                <div>
                  <div className="text-[11px] sm:text-xs font-semibold text-white">
                    Filtro de Tela
                  </div>
                  <div className="text-[9px] sm:text-[10px] text-[#95a3ba]">
                    Visual pixel perfeito, linhas CRT ou tom quente de Jericó
                  </div>
                </div>
                <div className="inline-flex items-center rounded-lg border border-white/12 bg-black/40 p-0.5 shrink-0">
                  {(
                    [
                      { id: 'crisp', label: 'Nítido' },
                      { id: 'crt', label: 'CRT' },
                      { id: 'warm', label: 'Quente' },
                    ] as { id: ScreenFilterMode; label: string }[]
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => onUpdateSettings({ screenFilter: f.id })}
                      className={`rounded-md px-2 py-1 text-[10px] font-semibold transition-colors cursor-pointer ${
                        settings.screenFilter === f.id
                          ? osTheme.segmentedActive
                          : 'text-[#9aa8c0] hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div
                onMouseEnter={() => {
                  onPaneFocusChange('panel');
                  onRowFocusChange(1);
                }}
                className={rowClass(1)}
              >
                <div>
                  <div className="text-[11px] sm:text-xs font-semibold text-white">
                    Dicas Contextuais
                  </div>
                  <div className="text-[9px] sm:text-[10px] text-[#95a3ba]">
                    Mostra lembretes de parkour e furtividade durante as fases
                  </div>
                </div>
                {renderToggle(
                  settings.showTips,
                  () => onUpdateSettings({ showTips: !settings.showTips }),
                  'Dicas Contextuais'
                )}
              </div>

              <div
                onMouseEnter={() => {
                  onPaneFocusChange('panel');
                  onRowFocusChange(2);
                }}
                className={rowClass(2)}
              >
                <div>
                  <div className="text-[11px] sm:text-xs font-semibold text-white">
                    Barra Superior (HUD)
                  </div>
                  <div className="text-[9px] sm:text-[10px] text-[#95a3ba]">
                    Exibe furtividade, moedas, relógio e progresso acima da tela
                  </div>
                </div>
                {renderToggle(
                  settings.showHudBar,
                  () => onUpdateSettings({ showHudBar: !settings.showHudBar }),
                  'Barra Superior'
                )}
              </div>

              <div
                onMouseEnter={() => {
                  onPaneFocusChange('panel');
                  onRowFocusChange(3);
                }}
                className={rowClass(3)}
              >
                <div>
                  <div className="text-[11px] sm:text-xs font-semibold text-white">
                    Reduzir Movimento
                  </div>
                  <div className="text-[9px] sm:text-[10px] text-[#95a3ba]">
                    Desativa tremor de câmera e reduz partículas para conforto visual
                  </div>
                </div>
                {renderToggle(
                  settings.reduceMotion,
                  () => onUpdateSettings({ reduceMotion: !settings.reduceMotion }),
                  'Reduzir Movimento'
                )}
              </div>
            </>
          )}

          {/* ---------- GAMEPLAY & DATA ---------- */}
          {category === 'gameplay' && (
            <>
              <div
                onMouseEnter={() => {
                  onPaneFocusChange('panel');
                  onRowFocusChange(0);
                }}
                className={rowClass(0)}
              >
                <div>
                  <div className="text-[11px] sm:text-xs font-semibold text-white">
                    Dificuldade dos Guardas
                  </div>
                  <div className="text-[9px] sm:text-[10px] text-[#95a3ba]">
                    {settings.difficulty === 'story'
                      ? 'História: guardas levam mais tempo para detectar Zaqueu'
                      : settings.difficulty === 'master'
                      ? 'Mestre: patrulhas muito atentas para desafio extra'
                      : 'Padrão: equilíbrio clássico entre parkour e furtividade'}
                  </div>
                </div>
                <div className="inline-flex items-center rounded-lg border border-white/12 bg-black/40 p-0.5 shrink-0">
                  {(
                    [
                      { id: 'story', label: 'História' },
                      { id: 'normal', label: 'Padrão' },
                      { id: 'master', label: 'Mestre' },
                    ] as { id: DifficultyMode; label: string }[]
                  ).map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => onUpdateSettings({ difficulty: d.id })}
                      className={`rounded-md px-2 py-1 text-[10px] font-semibold transition-colors cursor-pointer ${
                        settings.difficulty === d.id
                          ? osTheme.segmentedActive
                          : 'text-[#9aa8c0] hover:text-white'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div
                onMouseEnter={() => {
                  onPaneFocusChange('panel');
                  onRowFocusChange(1);
                }}
                className={rowClass(1)}
              >
                <div>
                  <div className="text-[11px] sm:text-xs font-semibold text-white">
                    Restaurar Ajustes Padrão
                  </div>
                  <div className="text-[9px] sm:text-[10px] text-[#95a3ba]">
                    Volta áudio, tela e dificuldade para os valores originais
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onRestoreDefaults}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] sm:text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${osTheme.actionButtonTint}`}
                >
                  <Sparkles className="h-3 w-3" />
                  <span>Restaurar</span>
                </button>
              </div>

              <div
                onMouseEnter={() => {
                  onPaneFocusChange('panel');
                  onRowFocusChange(2);
                }}
                className={rowClass(2)}
              >
                <div>
                  <div className="text-[11px] sm:text-xs font-semibold text-white">
                    Apagar Progresso Salvo
                  </div>
                  <div className="text-[9px] sm:text-[10px] text-[#95a3ba]">
                    {confirmResetArmed
                      ? 'Clique novamente para zerar fases concluídas e medalhas'
                      : 'Zera tempos, moedas e as 36 medalhas salvas neste aparelho'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onRequestClearProgress}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] sm:text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    confirmResetArmed
                      ? 'border-[#ff6b6b] bg-[#a82424] text-white'
                      : 'border-[#ff6b6b]/40 bg-[#3a1616] text-[#ffb3b3] hover:bg-[#521d1d]'
                  }`}
                >
                  <Trash2 className="h-3 w-3" />
                  <span>{confirmResetArmed ? 'Confirmar?' : 'Apagar'}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Bottom Action Legend */}
      <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-1.5 text-[9px] sm:text-[10px] text-[#9aa8c0]">
        <span>▲▼ Navegar · ◄► Trocar/Ajustar</span>
        <span>
          {confirmGlyph} Selecionar · {backGlyph} Voltar
        </span>
      </div>
    </div>
  );
};
