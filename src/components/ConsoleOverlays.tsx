import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Coins,
  Download,
  FolderOpen,
  Gamepad2,
  Grid,
  Home,
  LifeBuoy,
  LogIn,
  LogOut,
  Monitor,
  Music,
  Play,
  RefreshCw,
  RotateCcw,
  Save,
  Settings,
  SlidersHorizontal,
  Trash2,
  Vibrate,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CONSOLE_OS_THEMES } from '../game/consoleTheme';
import type { DifficultyMode, PlayerSettings, ScreenFilterMode } from '../game/settings';
import type { GamepadTheme, HudSnapshot } from '../game/types';
import type { UpdateStatus } from '../hooks/useAppUpdater';
import { BuildInfo } from './BuildInfo';
import { CONSOLE_THEMES } from './ConsoleShell';
import { ControllerTraceIcon } from './ControllerTraceIcon';
import { abrirSuporte } from '../gileade';
import { openInstaller, PWAInstallButton, useInstalled } from './PWAInstallButton';

export type SettingsCategoryId = 'audio' | 'controls' | 'display' | 'gameplay' | 'updates';

export const SETTINGS_CATEGORIES: {
  id: SettingsCategoryId;
  label: string;
}[] = [
  { id: 'audio', label: 'Áudio' },
  { id: 'controls', label: 'Controles' },
  { id: 'display', label: 'Tela' },
  { id: 'gameplay', label: 'Jogo' },
  { id: 'updates', label: 'Atualizações' },
];

export const SETTINGS_ROW_COUNTS: Record<SettingsCategoryId, number> = {
  audio: 5,
  controls: 3,
  display: 4,
  gameplay: 7,
  updates: 1,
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

/* ==================== 1. CONSOLE HOME HUB (CLEAN, 1 PRIMARY ACTION) ==================== */
interface PS5HomeHubProps {
  focusIndex: number; // 0 = Jogar/Continuar, 1 = Fases, 2 = Configurações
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
  const osTheme = CONSOLE_OS_THEMES[gamepadTheme];

  return (
    <div
      data-gamepad-scroll-target="home"
      className={`scroll-region absolute inset-0 flex flex-col justify-between gap-2 sm:gap-3 ${osTheme.homeBg} p-2.5 sm:p-5 backdrop-blur-[3px] transition-colors duration-300`}
    >
      {/* Minimal Top Status Strip */}
      <div className="flex shrink-0 items-center justify-end gap-2 text-[10px] sm:text-[11px] text-[#b7c2d6]">
        <div className="flex items-center gap-2.5">
          {gamepadName && (
            <span
              role="img"
              aria-label="Controle conectado"
              title="Controle conectado"
              className={`inline-flex items-center ${osTheme.accentText}`}
            >
              <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          )}
          <span className="font-mono tabular-nums text-white/90">{clock}</span>
        </div>
      </div>

      {/* Focused Hero: Icon + Title + 1 Primary Action + 2 Secondary Actions */}
      <div className="my-auto flex flex-row items-center gap-3 sm:gap-5">
        <div
          className={`h-14 w-14 sm:h-22 sm:w-22 shrink-0 overflow-hidden ${osTheme.cardRadius} border ${osTheme.cardBorder} bg-[#1a130e] shadow-[0_10px_24px_rgba(0,0,0,0.6)]`}
        >
          <img
            src="/pwa-192x192.png"
            alt="Zaqueu: Os Telhados de Jericó"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="min-w-0 flex-1 text-left">
          <h2 className="font-display text-lg sm:text-3xl font-bold tracking-tight text-white leading-tight">
            Zaqueu
          </h2>
          <p className="mt-0.5 text-[11px] sm:text-xs text-[#b8c4d9] font-mono tabular-nums truncate">
            Fase {String(nextStageIndex + 1).padStart(2, '0')} · {nextStageTitle}
          </p>

          {/* 1 Primary CTA + 2 Quiet Secondary Buttons */}
          <div className="mt-2.5 sm:mt-4 flex flex-wrap items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onMouseEnter={() => onFocusChange(0)}
              onClick={onStartContinue}
              className={`inline-flex min-h-[44px] items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                focusIndex === 0 ? osTheme.primaryBtnFocused : osTheme.primaryBtn
              }`}
            >
              <Play className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-current" />
              <span>{clearedCount > 0 ? 'Continuar' : 'Jogar'}</span>
            </button>

            <button
              type="button"
              onMouseEnter={() => onFocusChange(1)}
              onClick={onOpenStages}
              className={`inline-flex min-h-[44px] items-center gap-1.5 ${osTheme.cardRadius} border px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                focusIndex === 1
                  ? `${osTheme.focusCard} text-white`
                  : `${osTheme.cardBorder} ${osTheme.cardBg} text-[#dce4f2] ${osTheme.cardHover}`
              }`}
            >
              <Grid className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${focusIndex === 1 ? osTheme.accentText : 'text-[#9aa8c0]'}`} />
              <span>Fases</span>
            </button>

            <button
              type="button"
              onMouseEnter={() => onFocusChange(2)}
              onClick={onOpenSettings}
              className={`inline-flex min-h-[44px] items-center gap-1.5 ${osTheme.cardRadius} border px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                focusIndex === 2
                  ? `${osTheme.focusCard} text-white`
                  : `${osTheme.cardBorder} ${osTheme.cardBg} text-[#dce4f2] ${osTheme.cardHover}`
              }`}
            >
              <Settings className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${focusIndex === 2 ? osTheme.accentText : 'text-[#9aa8c0]'}`} />
              <span>Configurações</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quiet Progress Footer */}
      <div className="flex shrink-0 items-center justify-end text-[10px] sm:text-[11px] font-mono tabular-nums text-[#9aa6bc]">
        <span className="text-[#f2ca6b]">{medalsEarned}/{medalsTotal} medalhas</span>
      </div>
    </div>
  );
};

/* ==================== 2. CONSOLE START MENU (STREAMLINED) ==================== */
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
  onSave: () => void;
  onReturn: () => void;
  /** Convidado joga sem salvar. */
  guest: boolean;
  onToggleSetting: (key: 'musicEnabled' | 'sfxEnabled' | 'rumbleEnabled') => void;
  onCycleFilter: () => void;
}

export const PS5ControlCenter: React.FC<PS5ControlCenterProps> = ({
  hud,
  focusIndex,
  onFocusChange,
  settings,
  gamepadTheme,
  onThemeChange,
  onResume,
  onRestart,
  onOpenStages,
  onOpenSettings,
  onGoHome,
  onSave,
  onReturn,
  guest,
  onToggleSetting,
  onCycleFilter,
}) => {
  const osTheme = CONSOLE_OS_THEMES[gamepadTheme];

  const filterLabel =
    settings.screenFilter === 'crt'
      ? 'CRT'
      : settings.screenFilter === 'warm'
      ? 'Quente'
      : 'Nítido';

  const actions = [
    { id: 0, label: 'Continuar', Icon: Play, onClick: onResume, primary: true },
    { id: 1, label: 'Reiniciar', Icon: RotateCcw, onClick: onRestart, primary: false },
    { id: 2, label: 'Fases', Icon: Grid, onClick: onOpenStages, primary: false },
    { id: 3, label: 'Configurações', Icon: Settings, onClick: onOpenSettings, primary: false },
    { id: 4, label: 'Início', Icon: Home, onClick: onGoHome, primary: false },
  ];

  return (
    <div
      data-gamepad-scroll-target="pause"
      className={`scroll-region absolute inset-0 flex flex-col justify-between gap-1.5 sm:gap-2.5 ${osTheme.overlayBg} p-2 sm:p-4 backdrop-blur-sm transition-colors duration-300`}
    >
      {/* Clean Single-Line Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 pb-1.5 sm:pb-2">
        <h2 className="font-display text-xs sm:text-base font-bold text-white truncate">
          Fase {String(hud.stageId).padStart(2, '0')} · {hud.stageTitle}
        </h2>
        <div className="flex items-center gap-2.5 text-[10px] sm:text-[11px] font-mono tabular-nums text-[#d6dfee] shrink-0">
          <span className="inline-flex items-center gap-1 text-[#f2ca6b]">
            <Coins className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            {hud.coins}/{hud.totalCoins}
          </span>
          <span>{formatSeconds(hud.elapsed)}</span>
        </div>
      </div>

      {/* Main Actions (Primary + 4 Secondary) */}
      <div className="my-auto flex flex-col items-center gap-2 sm:gap-3">
        <div className="grid w-full max-w-lg grid-cols-5 gap-1 sm:gap-2">
          {actions.map((act) => {
            const active = focusIndex === act.id;
            const Icon = act.Icon;
            return (
              <button
                key={act.id}
                type="button"
                onMouseEnter={() => onFocusChange(act.id)}
                onClick={act.onClick}
                className={`flex min-h-[42px] sm:min-h-[48px] flex-col items-center justify-center gap-0.5 sm:gap-1 ${osTheme.cardRadius} border px-1 py-1 sm:px-1.5 sm:py-2 transition-all duration-150 cursor-pointer ${
                  active
                    ? `${osTheme.focusCard} text-white scale-[1.03]`
                    : act.primary
                    ? `${osTheme.actionButtonTint} font-semibold`
                    : `${osTheme.cardBorder} ${osTheme.cardBg} text-[#dce4f2] ${osTheme.cardHover}`
                }`}
              >
                <Icon className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${active ? osTheme.accentText : ''}`} />
                <span className="text-[9px] sm:text-[11px] font-semibold whitespace-nowrap">
                  {act.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Padrão Gileade: slot e as três opções de salvar; o convidado recebe o convite para entrar */}
        <button
          type="button"
          onMouseEnter={() => onFocusChange(5)}
          onClick={onSave}
          className={`flex min-h-[40px] w-full max-w-lg items-center justify-center gap-2 ${osTheme.cardRadius} border px-2 py-1.5 text-[11px] sm:text-xs font-semibold transition-all duration-150 cursor-pointer ${
            focusIndex === 5
              ? `${osTheme.focusCard} text-white`
              : `${osTheme.cardBorder} ${osTheme.cardBg} text-[#dce4f2] ${osTheme.cardHover}`
          }`}
        >
          <Save className={`h-3.5 w-3.5 ${focusIndex === 5 ? osTheme.accentText : ''}`} />
          {guest ? 'Login para salvar' : 'Salvar'}
        </button>
        {guest && (
          <button
            type="button"
            onClick={onReturn}
            className={`flex min-h-[40px] w-full max-w-lg items-center justify-center gap-2 ${osTheme.cardRadius} border px-2 py-1.5 text-[11px] sm:text-xs font-semibold transition-all duration-150 cursor-pointer ${osTheme.cardBorder} ${osTheme.cardBg} text-[#dce4f2] ${osTheme.cardHover}`}
          >
            <LogOut className="h-3.5 w-3.5" />
            Retornar à Gileade Games
          </button>
        )}

        {/* Visual Style Selector (Centered Controller Traces Only) */}
        <div
          role="group"
          aria-label="Estilo do controle"
          className="grid w-full max-w-lg grid-cols-3 gap-1.5 sm:gap-2"
        >
          {(['nintendo', 'playstation', 'xbox'] as GamepadTheme[]).map((id) => {
            const active = gamepadTheme === id;
            const styleLabel = CONSOLE_THEMES[id].name;
            return (
              <button
                key={id}
                type="button"
                aria-label={styleLabel}
                title={styleLabel}
                aria-pressed={active}
                onClick={() => onThemeChange(id)}
                className={`group flex min-h-[40px] sm:min-h-[46px] items-center justify-center ${osTheme.cardRadius} border px-2 py-1 sm:py-1.5 transition-all duration-150 cursor-pointer ${
                  active
                    ? `${osTheme.focusCard} text-white`
                    : `${osTheme.cardBorder} ${osTheme.cardBg} text-[#9aa8c0] ${osTheme.cardHover} hover:text-white`
                }`}
              >
                <div className="flex h-7 w-14 sm:h-9 sm:w-16 shrink-0 items-center justify-center rounded-md border border-white/10 bg-black/45 p-0.5">
                  <ControllerTraceIcon
                    theme={id}
                    active={active}
                    className="h-full w-full transition-transform duration-200 group-hover:scale-105"
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Compact Quick Toggles (1-Word Labels, Visual On/Off State) */}
        <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5">
          <button
            type="button"
            aria-pressed={settings.musicEnabled}
            onClick={() => onToggleSetting('musicEnabled')}
            className={`inline-flex min-h-[36px] sm:min-h-[40px] items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] sm:text-[11px] font-medium transition-colors cursor-pointer ${
              settings.musicEnabled
                ? osTheme.actionButtonTint
                : 'border-white/12 bg-white/5 text-[#7f8ea8]'
            }`}
          >
            <Music className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            <span>Música</span>
          </button>

          <button
            type="button"
            aria-pressed={settings.sfxEnabled}
            onClick={() => onToggleSetting('sfxEnabled')}
            className={`inline-flex min-h-[36px] sm:min-h-[40px] items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] sm:text-[11px] font-medium transition-colors cursor-pointer ${
              settings.sfxEnabled
                ? osTheme.actionButtonTint
                : 'border-white/12 bg-white/5 text-[#7f8ea8]'
            }`}
          >
            {settings.sfxEnabled ? (
              <Volume2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            ) : (
              <VolumeX className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            )}
            <span>Som</span>
          </button>

          <button
            type="button"
            aria-pressed={settings.rumbleEnabled}
            onClick={() => onToggleSetting('rumbleEnabled')}
            className={`inline-flex min-h-[36px] sm:min-h-[40px] items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] sm:text-[11px] font-medium transition-colors cursor-pointer ${
              settings.rumbleEnabled
                ? osTheme.actionButtonTint
                : 'border-white/12 bg-white/5 text-[#7f8ea8]'
            }`}
          >
            <Vibrate className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            <span>Vibração</span>
          </button>

          <button
            type="button"
            onClick={onCycleFilter}
            className={`inline-flex min-h-[36px] sm:min-h-[40px] items-center gap-1 rounded-lg border ${osTheme.cardBorder} ${osTheme.cardBg} px-2.5 py-1 text-[10px] sm:text-[11px] font-medium text-[#dce4f2] ${osTheme.cardHover} transition-colors cursor-pointer`}
          >
            <Monitor className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${osTheme.accentText}`} />
            <span>{filterLabel}</span>
          </button>

          <PWAInstallButton />
        </div>
      </div>

      <div className="h-0.5 shrink-0" aria-hidden="true" />
    </div>
  );
};

/* ==================== 3. CONSOLE TWO-PANE SETTINGS MENU (ZERO FILLER COPY) ==================== */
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
  /** Nome da conta; null = convidado. */
  accountName: string | null;
  onAccount: () => void;
  onLoad: () => void;
  updateStatus: UpdateStatus;
  updateMessage: string | null;
  isCheckingUpdate: boolean;
  onCheckForUpdates: () => void;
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
  confirmResetArmed,
  rumbleTested,
  onUpdateSettings,
  onThemeChange,
  onTestRumble,
  onRestoreDefaults,
  onRequestClearProgress,
  accountName,
  onAccount,
  onLoad,
  updateStatus,
  updateMessage,
  isCheckingUpdate,
  onCheckForUpdates,
  onClose,
}) => {
  const installed = useInstalled();
  const themeSpec = CONSOLE_THEMES[gamepadTheme];
  const osTheme = CONSOLE_OS_THEMES[gamepadTheme];
  const confirmGlyph = themeSpec.faceButtons.find((b) => b.action === 'jump')?.label ?? 'A';
  const backGlyph = themeSpec.faceButtons.find((b) => b.action === 'crouch')?.label ?? 'B';
  const throwGlyph = themeSpec.faceButtons.find((b) => b.action === 'throw')?.label ?? 'Y';
  const hideGlyph = themeSpec.faceButtons.find((b) => b.action === 'hide')?.label ?? 'X';

  const railRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const behavior: ScrollBehavior = settings.reduceMotion ? 'auto' : 'smooth';
    const catIdx = SETTINGS_CATEGORIES.findIndex((c) => c.id === category);
    const railItem = railRef.current?.children[catIdx] as HTMLElement | undefined;
    railItem?.scrollIntoView({ block: 'nearest', behavior });

    if (paneFocus === 'panel') {
      const rowItem = panelRef.current?.children[rowFocus] as HTMLElement | undefined;
      rowItem?.scrollIntoView({ block: 'nearest', behavior });
    }
  }, [category, rowFocus, paneFocus, settings.reduceMotion]);

  const catIcons: Record<SettingsCategoryId, React.FC<{ className?: string }>> = {
    audio: Volume2,
    controls: Gamepad2,
    display: Monitor,
    gameplay: SlidersHorizontal,
    updates: RefreshCw,
  };

  const rowClass = (idx: number) =>
    `flex min-h-[44px] items-center justify-between gap-3 ${osTheme.cardRadius} border px-3 py-2 transition-all duration-150 ${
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
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
        checked ? osTheme.toggleOn : 'border-white/25 bg-black/45'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 rounded-full bg-white transition-transform duration-150 ${
          checked ? 'translate-x-5.5' : 'translate-x-1'
        }`}
      />
    </button>
  );

  const renderVolumeRow = (
    idx: number,
    title: string,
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
      <span className={`text-xs font-semibold ${disabled ? 'text-[#7c889e]' : 'text-white'}`}>
        {title}
      </span>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => onChange(Math.max(0, value - 10))}
          aria-label={`Diminuir ${title}`}
          className="flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-black/30 text-white hover:bg-white/15 cursor-pointer"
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
        <span className="w-8 text-right font-mono text-[11px] tabular-nums text-[#dce5f5]">
          {value}%
        </span>
        <button
          type="button"
          onClick={() => onChange(Math.min(100, value + 10))}
          aria-label={`Aumentar ${title}`}
          className="flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-black/30 text-white hover:bg-white/15 cursor-pointer"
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
      {/* Clean Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 pb-1.5 sm:pb-2">
        <div className="flex items-center gap-2 min-w-0">
          <Settings className={`h-4 w-4 shrink-0 ${osTheme.accentText}`} />
          <h2 className="font-display text-sm sm:text-base font-bold text-white truncate">
            Configurações
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="min-h-[38px] sm:min-h-[42px] rounded-lg border border-white/20 bg-white/8 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/16 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Voltar
        </button>
      </div>

      {/* Two-Pane Body */}
      <div className="mt-2 grid min-h-0 flex-1 grid-cols-[106px_minmax(0,1fr)] sm:grid-cols-[152px_minmax(0,1fr)] gap-2 sm:gap-3.5">
        {/* Left Category Rail (5 Clean Items) */}
        <nav ref={railRef} aria-label="Categorias" className="scroll-region flex flex-col gap-1 sm:gap-1.5 pr-0.5">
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
                className={`flex min-h-[30px] sm:min-h-[38px] items-center gap-1.5 sm:gap-2 ${osTheme.cardRadius} border px-2 sm:px-2.5 py-1 sm:py-1.5 text-left transition-all duration-150 cursor-pointer ${
                  railFocused
                    ? osTheme.railFocused
                    : active
                    ? osTheme.railActive
                    : 'border-transparent bg-white/4 text-[#9fb0ca] hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                <span className="text-[10px] sm:text-xs font-semibold truncate">{cat.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Options Panel */}
        <div
          ref={panelRef}
          data-gamepad-scroll-target="settings"
          className="scroll-region flex min-h-0 flex-col pr-1 space-y-1.5 sm:space-y-2"
        >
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
                <span className="text-xs font-semibold text-white">Efeitos</span>
                {renderToggle(
                  settings.sfxEnabled,
                  () => onUpdateSettings({ sfxEnabled: !settings.sfxEnabled }),
                  'Efeitos'
                )}
              </div>

              {renderVolumeRow(
                1,
                'Volume SFX',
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
                <span className="text-xs font-semibold text-white">Música</span>
                {renderToggle(
                  settings.musicEnabled,
                  () => onUpdateSettings({ musicEnabled: !settings.musicEnabled }),
                  'Música'
                )}
              </div>

              {renderVolumeRow(
                3,
                'Volume música',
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
                <span className="text-xs font-semibold text-white">Som menu</span>
                {renderToggle(
                  settings.menuSounds,
                  () => onUpdateSettings({ menuSounds: !settings.menuSounds }),
                  'Som menu'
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
                className={`flex flex-col gap-2 ${osTheme.cardRadius} border px-3 py-2.5 transition-all duration-150 ${
                  paneFocus === 'panel' && rowFocus === 0
                    ? osTheme.rowFocused
                    : `${osTheme.cardBorder} ${osTheme.cardBg} ${osTheme.cardHover}`
                }`}
              >
                <span className="text-xs font-semibold text-white">Console</span>

                <div className="grid grid-cols-3 gap-2">
                  {(['playstation', 'xbox', 'nintendo'] as GamepadTheme[]).map((t) => {
                    const active = gamepadTheme === t;
                    const styleLabel = CONSOLE_THEMES[t].name;
                    return (
                      <button
                        key={t}
                        type="button"
                        aria-label={styleLabel}
                        title={styleLabel}
                        aria-pressed={active}
                        onClick={() => onThemeChange(t)}
                        className={`group flex min-h-[48px] items-center justify-center overflow-hidden rounded-lg border p-2 transition-all cursor-pointer ${
                          active
                            ? osTheme.focusCard
                            : 'border-white/15 bg-black/35 hover:border-white/35'
                        }`}
                      >
                        <div className="flex aspect-[16/10] w-full items-center justify-center">
                          <ControllerTraceIcon
                            theme={t}
                            active={active}
                            className="h-full w-full transition-transform duration-200 group-hover:scale-105"
                          />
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
                <span className="text-xs font-semibold text-white">Vibração</span>
                {renderToggle(
                  settings.rumbleEnabled,
                  () => onUpdateSettings({ rumbleEnabled: !settings.rumbleEnabled }),
                  'Vibração'
                )}
              </div>

              <div
                onMouseEnter={() => {
                  onPaneFocusChange('panel');
                  onRowFocusChange(2);
                }}
                className={rowClass(2)}
              >
                <span className="text-xs font-semibold text-white">
                  {rumbleTested ? 'Enviado' : 'Pulso'}
                </span>
                <button
                  type="button"
                  onClick={onTestRumble}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${osTheme.actionButtonTint}`}
                >
                  <Vibrate className="h-3.5 w-3.5" />
                  <span>Testar</span>
                </button>
              </div>

              {/* Compact Button Map + Active Trace */}
              <div
                className={`flex items-center gap-3 ${osTheme.cardRadius} border ${osTheme.cardBorder} bg-black/35 px-3 py-2 text-[10px] text-[#c5d1e6]`}
              >
                <div className="hidden sm:flex h-12 w-20 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-black/45 p-1">
                  <ControllerTraceIcon theme={gamepadTheme} active className="h-full w-full" />
                </div>
                <div className="grid flex-1 grid-cols-2 gap-x-3 gap-y-1 font-mono">
                  <span>{confirmGlyph} · Pular</span>
                  <span>{throwGlyph} · Pedra</span>
                  <span>{hideGlyph} · Esconder</span>
                  <span>{backGlyph} · Agachar</span>
                  <span>{themeSpec.rLabel} · Rolar</span>
                  <span>Esc · Menu</span>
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
                <span className="text-xs font-semibold text-white">Filtro</span>
                <div className="inline-flex items-center rounded-lg border border-white/15 bg-black/40 p-0.5 shrink-0">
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
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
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
                <span className="text-xs font-semibold text-white">Dicas</span>
                {renderToggle(
                  settings.showTips,
                  () => onUpdateSettings({ showTips: !settings.showTips }),
                  'Dicas'
                )}
              </div>

              <div
                onMouseEnter={() => {
                  onPaneFocusChange('panel');
                  onRowFocusChange(2);
                }}
                className={rowClass(2)}
              >
                <span className="text-xs font-semibold text-white">HUD</span>
                {renderToggle(
                  settings.showHudBar,
                  () => onUpdateSettings({ showHudBar: !settings.showHudBar }),
                  'HUD'
                )}
              </div>

              <div
                onMouseEnter={() => {
                  onPaneFocusChange('panel');
                  onRowFocusChange(3);
                }}
                className={rowClass(3)}
              >
                <span className="text-xs font-semibold text-white">Menos movimento</span>
                {renderToggle(
                  settings.reduceMotion,
                  () => onUpdateSettings({ reduceMotion: !settings.reduceMotion }),
                  'Menos movimento'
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
                <span className="text-xs font-semibold text-white">Dificuldade</span>
                <div className="inline-flex items-center rounded-lg border border-white/15 bg-black/40 p-0.5 shrink-0">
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
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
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
                <span className="text-xs font-semibold text-white">Padrões</span>
                <button
                  type="button"
                  onClick={onRestoreDefaults}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${osTheme.actionButtonTint}`}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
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
                  <span className="text-xs font-semibold text-white">Progresso</span>
                  {confirmResetArmed && (
                    <div className="text-[10px] text-[#ffb3b3]">
                      Toque de novo para apagar
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onRequestClearProgress}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    confirmResetArmed
                      ? 'border-[#ff6b6b] bg-[#a82424] text-white'
                      : 'border-[#ff6b6b]/45 bg-[#3a1616] text-[#ffb3b3] hover:bg-[#521d1d]'
                  }`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{confirmResetArmed ? 'Confirmar' : 'Apagar'}</span>
                </button>
              </div>

              <div
                onMouseEnter={() => {
                  onPaneFocusChange('panel');
                  onRowFocusChange(3);
                }}
                className={rowClass(3)}
              >
                <span className="text-xs font-semibold text-white">{accountName ? `Conta: ${accountName}` : 'Convidado: não salva'}</span>
                <button
                  type="button"
                  data-sem-tela-cheia
                  onClick={onAccount}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${osTheme.actionButtonTint}`}
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>{accountName ? 'Sair da conta' : 'Login'}</span>
                </button>
              </div>

              <div
                onMouseEnter={() => {
                  onPaneFocusChange('panel');
                  onRowFocusChange(4);
                }}
                className={rowClass(4)}
              >
                <span className="text-xs font-semibold text-white">Partidas salvas</span>
                <button
                  type="button"
                  onClick={onLoad}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${osTheme.actionButtonTint}`}
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  <span>Carregar</span>
                </button>
              </div>

              <div
                onMouseEnter={() => {
                  onPaneFocusChange('panel');
                  onRowFocusChange(5);
                }}
                className={rowClass(5)}
              >
                <span className="text-xs font-semibold text-white">Aplicativo</span>
                {installed ? (
                  <span className="text-xs text-[#dce4f2]">Instalado</span>
                ) : (
                  <button
                  type="button"
                  onClick={openInstaller}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${osTheme.actionButtonTint}`}
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Instalar o jogo</span>
                </button>
                )}
              </div>

              <div
                onMouseEnter={() => {
                  onPaneFocusChange('panel');
                  onRowFocusChange(6);
                }}
                className={rowClass(6)}
              >
                <span className="text-xs font-semibold text-white">Ajuda e suporte</span>
                <button
                  type="button"
                  onClick={() => abrirSuporte('o Zaqueu')}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${osTheme.actionButtonTint}`}
                >
                  <LifeBuoy className="h-3.5 w-3.5" />
                  <span>Abrir</span>
                </button>
              </div>

              <p className="py-1 text-center text-[11px] text-[#dce4f2]">
                Developed by{' '}
                <a href="https://gileadehub.com.br/" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#7cbcff]">
                  Gileade HUB
                </a>
              </p>
            </>
          )}

          {/* ---------- UPDATES ---------- */}
          {category === 'updates' && (
            <div
              onMouseEnter={() => {
                onPaneFocusChange('panel');
                onRowFocusChange(0);
              }}
              className={`flex flex-col gap-2.5 ${osTheme.cardRadius} border p-3 sm:p-4 transition-all duration-150 ${
                paneFocus === 'panel' && rowFocus === 0
                  ? osTheme.rowFocused
                  : `${osTheme.cardBorder} ${osTheme.cardBg}`
              }`}
            >
              <button
                type="button"
                disabled={isCheckingUpdate}
                aria-busy={isCheckingUpdate}
                onClick={onCheckForUpdates}
                className={`inline-flex min-h-[44px] w-full sm:w-auto self-start items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer disabled:opacity-70 disabled:cursor-wait ${
                  paneFocus === 'panel' && rowFocus === 0
                    ? osTheme.primaryBtnFocused
                    : osTheme.primaryBtn
                }`}
              >
                <RefreshCw className={`h-4 w-4 ${isCheckingUpdate ? 'animate-spin' : ''}`} />
                <span>Procurar Atualizações</span>
              </button>

              <BuildInfo />

              {updateMessage && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`rounded-lg border px-3 py-2 text-[11px] sm:text-xs font-medium ${
                    updateStatus === 'updated' || updateStatus === 'up_to_date'
                      ? 'border-[#59c282]/50 bg-[#112419]/85 text-[#bff7d3]'
                      : updateStatus === 'error'
                      ? 'border-[#ff6b6b]/50 bg-[#2d1212]/85 text-[#ffc7c7]'
                      : 'border-white/15 bg-black/40 text-[#dce6f7]'
                  }`}
                >
                  {updateMessage}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
