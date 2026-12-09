import type { GamepadTheme } from './types';

export interface ConsoleOSVisualTheme {
  id: GamepadTheme;
  brandName: string;
  osName: string;
  startMenuTitle: string;
  settingsTitle: string;
  // Outer page & hardware chassis silhouette with crisp light/shadow bevels
  pageBg: string;
  shellBg: string;
  shellRadius: string;
  chassisBorder: string;
  bezelBorder: string;
  leftWingBg: string;
  rightWingBg: string;
  mobileWingBg: string;
  centerBezelBg: string;
  topBarBg: string;
  topBarText: string;
  topBarSubText: string;
  // Inner Fake Console OS surfaces (crisp beveled cards & boxes)
  overlayBg: string;
  homeBg: string;
  cardBg: string;
  cardBorder: string;
  cardHover: string;
  cardRadius: string;
  // Focus rings & accents
  accentText: string;
  accentSoftText: string;
  focusCard: string;
  railActive: string;
  railFocused: string;
  rowFocused: string;
  primaryBtn: string;
  primaryBtnFocused: string;
  segmentedActive: string;
  toggleOn: string;
  sliderFill: string;
  progressFill: string;
  actionButtonTint: string;
  // System buttons below screen
  selectBtnColor: string;
  restartBtnColor: string;
  startBtnColor: string;
}

export const CONSOLE_OS_THEMES: Record<GamepadTheme, ConsoleOSVisualTheme> = {
  playstation: {
    id: 'playstation',
    brandName: 'PlayStation 5',
    osName: 'Sistema PS5',
    startMenuTitle: 'Centro de Controle · PS5',
    settingsTitle: 'Configurações · PS5',
    pageBg: 'bg-[radial-gradient(ellipse_at_top,#182a52_0%,#080c16_58%,#03050a_100%)]',
    shellBg: 'bg-gradient-to-b from-[#111622] via-[#0b0f18] to-[#06090f]',
    shellRadius: 'rounded-[34px] sm:rounded-[48px]',
    chassisBorder:
      'border-2 border-[#a8c4eb]/70 ring-1 ring-inset ring-white/35 shadow-[0_30px_70px_rgba(0,0,0,0.9),0_0_0_1px_rgba(12,19,34,0.95),inset_0_2px_1px_rgba(255,255,255,0.45),inset_0_-3px_6px_rgba(0,0,0,0.75)]',
    bezelBorder:
      'border-2 border-[#6baeff]/85 shadow-[inset_0_3px_14px_rgba(0,0,0,0.95),0_1px_0_rgba(160,208,255,0.38),0_0_0_2px_rgba(6,10,18,0.95)]',
    leftWingBg:
      'bg-gradient-to-b from-[#f8faff] via-[#e5ebf5] to-[#c7d2e4] text-[#141c2c] shadow-[inset_0_2px_0_rgba(255,255,255,0.95),inset_0_-3px_8px_rgba(20,34,64,0.28),inset_-2px_0_6px_rgba(15,28,58,0.16)]',
    rightWingBg:
      'bg-gradient-to-b from-[#f8faff] via-[#e5ebf5] to-[#c7d2e4] text-[#141c2c] shadow-[inset_0_2px_0_rgba(255,255,255,0.95),inset_0_-3px_8px_rgba(20,34,64,0.28),inset_2px_0_6px_rgba(15,28,58,0.16)]',
    mobileWingBg:
      'bg-gradient-to-b from-[#f1f5fc] via-[#dde4f1] to-[#c4cfe2] text-[#141c2c] shadow-[inset_0_2px_0_rgba(255,255,255,0.92),inset_0_-4px_10px_rgba(15,28,58,0.25)]',
    centerBezelBg:
      'bg-gradient-to-b from-[#0c111d] via-[#090d16] to-[#060910] shadow-[inset_0_2px_0_rgba(126,178,255,0.2),inset_0_-2px_8px_rgba(0,0,0,0.9)]',
    topBarBg:
      'bg-gradient-to-b from-[#141d32] to-[#0c111f] border-b-2 border-[#5ca2ff]/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_6px_rgba(0,0,0,0.5)]',
    topBarText: 'text-[#f3f7ff]',
    topBarSubText: 'text-[#a3b6d6]',
    overlayBg: 'bg-gradient-to-br from-[#080d19]/96 via-[#0e1629]/96 to-[#12111d]/96',
    homeBg: 'bg-gradient-to-br from-[#080d19]/92 via-[#0f172b]/88 to-[#1a130e]/90',
    cardBg:
      'bg-[#131c31]/88 shadow-[inset_0_1px_0_rgba(186,216,255,0.22),0_4px_10px_rgba(0,0,0,0.45)]',
    cardBorder: 'border-[#7ca6e8]/45',
    cardHover:
      'hover:border-[#9bc7ff]/75 hover:bg-[#1b2844]/92 hover:shadow-[inset_0_1px_0_rgba(216,236,255,0.34),0_6px_14px_rgba(0,0,0,0.55)]',
    cardRadius: 'rounded-xl',
    accentText: 'text-[#70b8ff]',
    accentSoftText: 'text-[#b2d8ff]',
    focusCard:
      'border-white bg-white/18 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_0_0_2px_rgba(112,184,255,0.68),0_8px_22px_rgba(0,0,0,0.55)]',
    railActive:
      'border-[#70b8ff]/80 bg-[#182847] text-white shadow-[inset_0_1px_0_rgba(190,224,255,0.32),0_3px_8px_rgba(0,0,0,0.4)]',
    railFocused:
      'border-white bg-white text-[#091021] shadow-[0_0_0_2px_rgba(112,184,255,0.7),0_4px_12px_rgba(0,0,0,0.45)]',
    rowFocused:
      'border-white/90 bg-[#1c2e50]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.32),0_0_0_1px_rgba(112,184,255,0.72),0_6px_14px_rgba(0,0,0,0.45)]',
    primaryBtn:
      'rounded-full bg-white text-[#0b101b] hover:bg-white/95 shadow-[0_4px_0_#9eb6d9,0_6px_14px_rgba(0,0,0,0.45)] active:translate-y-[2px]',
    primaryBtnFocused:
      'rounded-full bg-white text-[#0b101b] ring-2 ring-[#70b8ff] shadow-[0_4px_0_#6ba6e8,0_0_22px_rgba(112,184,255,0.55)] active:translate-y-[2px]',
    segmentedActive: 'bg-[#2a7de1] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_2px_5px_rgba(0,0,0,0.4)]',
    toggleOn: 'border-[#70b8ff] bg-[#2a7de1]',
    sliderFill: 'bg-[#70b8ff]',
    progressFill: 'bg-[#70b8ff]',
    actionButtonTint:
      'border-[#70b8ff]/65 bg-[#152947] text-[#c2e1ff] hover:bg-[#1e3a63] shadow-[inset_0_1px_0_rgba(180,220,255,0.28)]',
    selectBtnColor: 'text-[#9acaff]',
    restartBtnColor: 'text-[#70b8ff]',
    startBtnColor: 'text-[#9acaff]',
  },

  xbox: {
    id: 'xbox',
    brandName: 'Xbox Series',
    osName: 'Painel Xbox',
    startMenuTitle: 'Guia Xbox · START',
    settingsTitle: 'Configurações · Xbox',
    pageBg: 'bg-[radial-gradient(ellipse_at_top,#122d1a_0%,#080c09_58%,#040605_100%)]',
    shellBg: 'bg-gradient-to-b from-[#232824] via-[#151916] to-[#0c0f0d]',
    shellRadius: 'rounded-[24px] sm:rounded-[34px]',
    chassisBorder:
      'border-2 border-[#4d6354] ring-1 ring-inset ring-white/18 shadow-[0_30px_70px_rgba(0,0,0,0.92),0_0_0_1px_rgba(4,8,5,0.98),inset_0_2px_0_rgba(176,220,188,0.22),inset_0_-3px_6px_rgba(0,0,0,0.85)]',
    bezelBorder:
      'border-2 border-[#3fd160]/80 shadow-[inset_0_3px_14px_rgba(0,0,0,0.95),0_1px_0_rgba(116,245,146,0.28),0_0_0_2px_rgba(6,10,7,0.95)]',
    leftWingBg:
      'bg-gradient-to-b from-[#252b27] via-[#171c19] to-[#0f1210] text-[#eaf2ec] shadow-[inset_0_2px_0_rgba(255,255,255,0.14),inset_0_-3px_8px_rgba(0,0,0,0.75),inset_-2px_0_6px_rgba(0,0,0,0.55)]',
    rightWingBg:
      'bg-gradient-to-b from-[#252b27] via-[#171c19] to-[#0f1210] text-[#eaf2ec] shadow-[inset_0_2px_0_rgba(255,255,255,0.14),inset_0_-3px_8px_rgba(0,0,0,0.75),inset_2px_0_6px_rgba(0,0,0,0.55)]',
    mobileWingBg:
      'bg-gradient-to-b from-[#212723] via-[#161b18] to-[#0e110f] text-[#eaf2ec] shadow-[inset_0_2px_0_rgba(255,255,255,0.14),inset_0_-4px_10px_rgba(0,0,0,0.8)]',
    centerBezelBg:
      'bg-gradient-to-b from-[#0d120e] via-[#0a0e0b] to-[#060907] shadow-[inset_0_2px_0_rgba(76,230,112,0.16),inset_0_-2px_8px_rgba(0,0,0,0.92)]',
    topBarBg:
      'bg-gradient-to-b from-[#162019] to-[#0d140f] border-b-2 border-[#38d45c]/45 shadow-[inset_0_1px_0_rgba(180,255,196,0.18),0_2px_6px_rgba(0,0,0,0.55)]',
    topBarText: 'text-[#f2f8f3]',
    topBarSubText: 'text-[#9fb5a5]',
    overlayBg: 'bg-gradient-to-br from-[#0a100c]/97 via-[#101913]/96 to-[#0c110d]/97',
    homeBg: 'bg-gradient-to-br from-[#0a110c]/92 via-[#111c14]/88 to-[#17140d]/90',
    cardBg:
      'bg-[#162119]/90 shadow-[inset_0_1px_0_rgba(158,245,178,0.2),0_4px_10px_rgba(0,0,0,0.5)]',
    cardBorder: 'border-[#45c962]/42',
    cardHover:
      'hover:border-[#62eb80]/75 hover:bg-[#1d2e22]/94 hover:shadow-[inset_0_1px_0_rgba(188,255,204,0.32),0_6px_14px_rgba(0,0,0,0.6)]',
    cardRadius: 'rounded-lg',
    accentText: 'text-[#4ce670]',
    accentSoftText: 'text-[#a8f7ba]',
    focusCard:
      'border-[#5ef080] bg-[#1a3822]/94 shadow-[inset_0_1px_0_rgba(190,255,205,0.38),0_0_0_2px_rgba(76,230,112,0.62),0_8px_22px_rgba(0,0,0,0.55)]',
    railActive:
      'border-[#4ce670]/80 bg-[#15301c] text-white shadow-[inset_0_1px_0_rgba(170,255,190,0.28),0_3px_8px_rgba(0,0,0,0.45)]',
    railFocused:
      'border-[#7cf798] bg-[#169c32] text-white shadow-[0_0_0_2px_rgba(76,230,112,0.72),0_4px_12px_rgba(0,0,0,0.45)]',
    rowFocused:
      'border-[#5ef080] bg-[#193521]/95 shadow-[inset_0_1px_0_rgba(180,255,198,0.3),0_0_0_1px_rgba(76,230,112,0.68),0_6px_14px_rgba(0,0,0,0.5)]',
    primaryBtn:
      'rounded-md bg-[#169c32] text-white hover:bg-[#1cb53c] shadow-[0_4px_0_#0d5c1e,0_6px_14px_rgba(0,0,0,0.5)] active:translate-y-[2px]',
    primaryBtnFocused:
      'rounded-md bg-[#1cb53c] text-white ring-2 ring-[#73f591] shadow-[0_4px_0_#0e6b22,0_0_22px_rgba(76,230,112,0.55)] active:translate-y-[2px]',
    segmentedActive:
      'bg-[#169c32] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_5px_rgba(0,0,0,0.4)]',
    toggleOn: 'border-[#4ce670] bg-[#169c32]',
    sliderFill: 'bg-[#4ce670]',
    progressFill: 'bg-[#4ce670]',
    actionButtonTint:
      'border-[#4ce670]/65 bg-[#142e1b] text-[#b3fac3] hover:bg-[#1c4025] shadow-[inset_0_1px_0_rgba(170,255,190,0.25)]',
    selectBtnColor: 'text-[#b7dec0]',
    restartBtnColor: 'text-[#4ce670]',
    startBtnColor: 'text-[#b7dec0]',
  },

  nintendo: {
    id: 'nintendo',
    brandName: 'Nintendo Switch',
    osName: 'Menu HOME · Switch',
    startMenuTitle: 'Menu Rápido · Switch',
    settingsTitle: 'Configurações · Switch',
    pageBg: 'bg-[radial-gradient(ellipse_at_top,#212834_0%,#11151b_60%,#090b0f_100%)]',
    shellBg: 'bg-[#14171d]',
    shellRadius: 'rounded-[38px] sm:rounded-[58px]',
    chassisBorder:
      'border-2 border-[#6a758a]/75 ring-1 ring-inset ring-white/25 shadow-[0_30px_70px_rgba(0,0,0,0.92),0_0_0_2px_rgba(8,10,14,0.96),inset_0_2px_0_rgba(255,255,255,0.32),inset_0_-3px_6px_rgba(0,0,0,0.8)]',
    bezelBorder:
      'border-2 border-[#68758a] shadow-[inset_0_3px_14px_rgba(0,0,0,0.95),0_1px_0_rgba(210,224,245,0.24),0_0_0_2px_rgba(7,9,13,0.96)]',
    leftWingBg:
      'bg-gradient-to-b from-[#09c7f5] via-[#00a8d6] to-[#0086b3] text-[#051a24] shadow-[inset_2px_2px_0_rgba(180,244,255,0.55),inset_0_-4px_8px_rgba(0,48,74,0.45),inset_-3px_0_6px_rgba(0,38,60,0.35)]',
    rightWingBg:
      'bg-gradient-to-b from-[#ff5e5e] via-[#f03e3e] to-[#cf2327] text-[#260708] shadow-[inset_-2px_2px_0_rgba(255,205,205,0.5),inset_0_-4px_8px_rgba(92,8,12,0.48),inset_3px_0_6px_rgba(80,6,10,0.35)]',
    mobileWingBg:
      'bg-gradient-to-r from-[#00a6d4] via-[#1c2028] to-[#e8383c] text-white shadow-[inset_0_2px_0_rgba(255,255,255,0.35),inset_0_-4px_10px_rgba(0,0,0,0.5)]',
    centerBezelBg:
      'bg-gradient-to-b from-[#181c24] via-[#12151b] to-[#0d1015] shadow-[inset_0_2px_0_rgba(255,255,255,0.12),inset_0_-2px_8px_rgba(0,0,0,0.92)]',
    topBarBg:
      'bg-gradient-to-b from-[#232934] to-[#161a22] border-b-2 border-[#4d5669]/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_6px_rgba(0,0,0,0.55)]',
    topBarText: 'text-[#f4f6fa]',
    topBarSubText: 'text-[#a5b0c4]',
    overlayBg: 'bg-gradient-to-br from-[#1b1f26]/97 via-[#232830]/97 to-[#181b21]/97',
    homeBg: 'bg-gradient-to-br from-[#1c2028]/94 via-[#252a33]/90 to-[#1f1c1b]/92',
    cardBg:
      'bg-[#2b323e]/92 shadow-[inset_0_1px_0_rgba(220,235,255,0.18),0_4px_10px_rgba(0,0,0,0.45)]',
    cardBorder: 'border-[#6d7a91]/55',
    cardHover:
      'hover:border-[#49dfff]/85 hover:bg-[#343d4c]/95 hover:shadow-[inset_0_1px_0_rgba(190,245,255,0.32),0_6px_14px_rgba(0,0,0,0.55)]',
    cardRadius: 'rounded-lg',
    accentText: 'text-[#32d7ff]',
    accentSoftText: 'text-[#a6f0ff]',
    focusCard:
      'border-[#49dfff] bg-[#303d4f] shadow-[inset_0_1px_0_rgba(190,245,255,0.38),0_0_0_2px_rgba(50,215,255,0.72),0_8px_20px_rgba(0,0,0,0.5)]',
    railActive:
      'border-[#32d7ff]/85 bg-[#24394a] text-[#a6f0ff] shadow-[inset_0_1px_0_rgba(180,244,255,0.28),0_3px_8px_rgba(0,0,0,0.4)]',
    railFocused:
      'border-[#6be3ff] bg-[#00b4d8] text-[#07131a] shadow-[0_0_0_2px_rgba(50,215,255,0.75),0_4px_12px_rgba(0,0,0,0.45)]',
    rowFocused:
      'border-[#49dfff] bg-[#2a3b4d] shadow-[inset_0_1px_0_rgba(185,244,255,0.3),0_0_0_1px_rgba(50,215,255,0.72),0_6px_14px_rgba(0,0,0,0.48)]',
    primaryBtn:
      'rounded-lg bg-[#e60012] text-white hover:bg-[#ff1c2e] shadow-[0_4px_0_#8a000b,0_6px_14px_rgba(0,0,0,0.48)] active:translate-y-[2px]',
    primaryBtnFocused:
      'rounded-lg bg-[#e60012] text-white ring-2 ring-[#32d7ff] shadow-[0_4px_0_#8a000b,0_0_20px_rgba(50,215,255,0.5)] active:translate-y-[2px]',
    segmentedActive:
      'bg-[#00b4d8] text-[#07131a] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_2px_5px_rgba(0,0,0,0.35)]',
    toggleOn: 'border-[#32d7ff] bg-[#00b4d8]',
    sliderFill: 'bg-[#32d7ff]',
    progressFill: 'bg-[#32d7ff]',
    actionButtonTint:
      'border-[#32d7ff]/70 bg-[#1c3444] text-[#b2f2ff] hover:bg-[#244458] shadow-[inset_0_1px_0_rgba(180,244,255,0.26)]',
    selectBtnColor: 'text-[#32d7ff]',
    restartBtnColor: 'text-[#d9e1ed]',
    startBtnColor: 'text-[#ff6368]',
  },
};
