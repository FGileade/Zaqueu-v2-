import React from 'react';
import type { GamepadTheme } from '../game/types';

interface ControllerTraceIconProps {
  theme: GamepadTheme;
  active?: boolean;
  className?: string;
}

/**
 * Minimalist thin-stroke SVG controller traces with luminous brand accents
 * for PlayStation 5 (DualSense), Xbox Series, and Nintendo Switch (Joy-Con).
 */
export const ControllerTraceIcon: React.FC<ControllerTraceIconProps> = ({
  theme,
  active = false,
  className = 'h-full w-full',
}) => {
  const baseStroke = active ? 'rgba(255,255,255,0.92)' : 'rgba(220,230,245,0.62)';
  const subtleStroke = active ? 'rgba(255,255,255,0.48)' : 'rgba(200,214,235,0.28)';

  if (theme === 'playstation') {
    const accent = active ? '#66b8ff' : '#4a94db';
    return (
      <svg
        viewBox="0 0 120 76"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Traço do controle PlayStation 5 DualSense"
        className={className}
      >
        <defs>
          <filter id="ps-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={active ? '2.2' : '1.1'} result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* DualSense Outer Ergonomic Silhouette */}
        <path
          d="M36 16 C28 16 23 22 20 33 L15 54 C13.5 61 18.5 66 24.5 65 C29.5 64 33 58 36.5 51 L43 48 H77 L83.5 51 C87 58 90.5 64 95.5 65 C101.5 66 106.5 61 105 54 L100 33 C97 22 92 16 84 16 L77 18 H43 L36 16 Z"
          stroke={baseStroke}
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* L1 / R1 Shoulder Contours */}
        <path
          d="M27 15.5 C31 12.5 37 12.5 41 14.5"
          stroke={subtleStroke}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M93 15.5 C89 12.5 83 12.5 79 14.5"
          stroke={subtleStroke}
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {/* Luminous Blue Touchpad Lightbar */}
        <path
          d="M44.5 18.5 L47 34 C47.3 35.8 48.8 37 50.6 37 H69.4 C71.2 37 72.7 35.8 73 34 L75.5 18.5"
          stroke={accent}
          strokeWidth={active ? '2' : '1.6'}
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#ps-glow)"
        />

        {/* Create / Options Slim Pills */}
        <line x1="40.5" y1="21.5" x2="40" y2="25" stroke={subtleStroke} strokeWidth="1.4" strokeLinecap="round" />
        <line x1="79.5" y1="21.5" x2="80" y2="25" stroke={subtleStroke} strokeWidth="1.4" strokeLinecap="round" />

        {/* Segmented PlayStation 4-Way D-Pad */}
        <path d="M31.5 23 L33.3 27.5 H29.7 Z" stroke={baseStroke} strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M31.5 37.5 L33.3 33 H29.7 Z" stroke={baseStroke} strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M24.2 30.2 L28.7 28.4 V32 Z" stroke={baseStroke} strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M38.8 30.2 L34.3 28.4 V32 Z" stroke={baseStroke} strokeWidth="1.2" strokeLinejoin="round" />

        {/* Symmetrical Analog Sticks */}
        <circle cx="46" cy="43.5" r="4.6" stroke={subtleStroke} strokeWidth="1.4" />
        <circle cx="74" cy="43.5" r="4.6" stroke={subtleStroke} strokeWidth="1.4" />

        {/* Geometric Face Symbols (Triangle, Square, Circle, Cross) */}
        <path d="M88.5 22.8 L90.8 26.8 H86.2 Z" stroke="#53e3ba" strokeWidth="1.25" strokeLinejoin="round" />
        <rect x="80.8" y="28.3" width="4" height="4" rx="0.6" stroke="#f28cc3" strokeWidth="1.25" />
        <circle cx="94.8" cy="30.3" r="2.2" stroke="#ff7c7c" strokeWidth="1.25" />
        <path
          d="M86.7 34.4 L90.3 38 M90.3 34.4 L86.7 38"
          stroke={accent}
          strokeWidth="1.35"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (theme === 'xbox') {
    const accent = active ? '#4ce670' : '#35b855';
    return (
      <svg
        viewBox="0 0 120 76"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Traço do controle Xbox Series"
        className={className}
      >
        <defs>
          <filter id="xbox-glow" x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation={active ? '2.2' : '1.1'} result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Xbox Series Contoured Ergonomic Body */}
        <path
          d="M36 16 C27 16.5 21.5 23 18.5 34.5 L15 52.5 C13.8 59.5 19.5 64.5 25.5 63.2 C31 62 34.5 55.5 38.5 49.5 H81.5 C85.5 55.5 89 62 94.5 63.2 C100.5 64.5 106.2 59.5 105 52.5 L101.5 34.5 C98.5 23 93 16.5 84 16 C77 15.6 72 18 60 18 C48 18 43 15.6 36 16 Z"
          stroke={baseStroke}
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* LB / RB Angular Bumpers */}
        <path d="M27.5 16.2 L39 13.5" stroke={subtleStroke} strokeWidth="1.45" strokeLinecap="round" />
        <path d="M92.5 16.2 L81 13.5" stroke={subtleStroke} strokeWidth="1.45" strokeLinecap="round" />

        {/* Luminous Emerald Xbox Guide Button */}
        <g filter="url(#xbox-glow)">
          <circle cx="60" cy="24.5" r="4.3" stroke={accent} strokeWidth={active ? '1.85' : '1.55'} />
          <path
            d="M57.6 22.3 C59.3 23.6 60.7 25.4 62.4 26.8 M62.4 22.3 C60.7 23.6 59.3 25.4 57.6 26.8"
            stroke={accent}
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </g>

        {/* View / Share / Menu Center Cluster */}
        <circle cx="51" cy="31.5" r="1.4" stroke={subtleStroke} strokeWidth="1.2" />
        <circle cx="69" cy="31.5" r="1.4" stroke={subtleStroke} strokeWidth="1.2" />
        <rect x="58.4" y="34" width="3.2" height="2" rx="0.8" stroke={subtleStroke} strokeWidth="1.1" />

        {/* Asymmetric Left Thumbstick (High) + Faceted Hybrid D-Pad (Low) */}
        <circle cx="34.5" cy="28.5" r="5" stroke={baseStroke} strokeWidth="1.5" />
        <circle cx="44.5" cy="40.5" r="5.2" stroke={subtleStroke} strokeWidth="1.3" />
        <path
          d="M44.5 36.8 V44.2 M40.8 40.5 H48.2"
          stroke={baseStroke}
          strokeWidth="1.45"
          strokeLinecap="round"
        />

        {/* Right Thumbstick (Low) */}
        <circle cx="74" cy="40.5" r="5" stroke={subtleStroke} strokeWidth="1.4" />

        {/* Colored Domed Y / X / B / A Face Dots */}
        <circle cx="86.5" cy="23.5" r="2.2" stroke="#f5cf58" strokeWidth="1.4" />
        <circle cx="81" cy="29" r="2.2" stroke="#55aaff" strokeWidth="1.4" />
        <circle cx="92" cy="29" r="2.2" stroke="#f2605c" strokeWidth="1.4" />
        <circle cx="86.5" cy="34.5" r="2.2" stroke={accent} strokeWidth="1.5" />
      </svg>
    );
  }

  // Nintendo Switch: Neon Blue Left Joy-Con + Dark Center Screen/Bridge + Neon Red Right Joy-Con
  const blueNeon = active ? '#32d7ff' : '#1faad1';
  const redNeon = active ? '#ff595e' : '#d6454a';

  return (
    <svg
      viewBox="0 0 120 76"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Traço do console Nintendo Switch com Joy-Con"
      className={className}
    >
      <defs>
        <filter id="sw-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={active ? '2' : '1'} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Center Tablet Body & Screen Bezel */}
      <rect
        x="34"
        y="14"
        width="52"
        height="48"
        rx="2.5"
        stroke={baseStroke}
        strokeWidth="1.5"
      />
      <rect
        x="38.5"
        y="18.5"
        width="43"
        height="39"
        rx="1.2"
        stroke={subtleStroke}
        strokeWidth="1.15"
      />

      {/* Left Joy-Con Pill Rail (Neon Blue Luminous Trace) */}
      <path
        d="M34 14 H24 C17.5 14 14 18.8 14 25.5 V50.5 C14 57.2 17.5 62 24 62 H34"
        stroke={blueNeon}
        strokeWidth={active ? '2' : '1.7'}
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#sw-glow)"
      />
      {/* Left Minus Button */}
      <line x1="27" y1="20.5" x2="30.5" y2="20.5" stroke={blueNeon} strokeWidth="1.5" strokeLinecap="round" />
      {/* Left Analog Stick */}
      <circle cx="24" cy="29" r="3.6" stroke={baseStroke} strokeWidth="1.35" />
      {/* 4 Separate Switch Directional Buttons */}
      <circle cx="24" cy="39" r="1.4" stroke={baseStroke} strokeWidth="1.25" />
      <circle cx="24" cy="47" r="1.4" stroke={baseStroke} strokeWidth="1.25" />
      <circle cx="20" cy="43" r="1.4" stroke={baseStroke} strokeWidth="1.25" />
      <circle cx="28" cy="43" r="1.4" stroke={baseStroke} strokeWidth="1.25" />
      {/* Capture Square */}
      <rect x="26.2" y="52.2" width="3.2" height="3.2" rx="0.5" stroke={subtleStroke} strokeWidth="1.1" />

      {/* Right Joy-Con Pill Rail (Neon Red Luminous Trace) */}
      <path
        d="M86 14 H96 C102.5 14 106 18.8 106 25.5 V50.5 C106 57.2 102.5 62 96 62 H86"
        stroke={redNeon}
        strokeWidth={active ? '2' : '1.7'}
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#sw-glow)"
      />
      {/* Right Plus Button */}
      <path
        d="M91.2 18.8 V22.2 M89.5 20.5 H92.9"
        stroke={redNeon}
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      {/* 4 Crisp X/Y/A/B Buttons */}
      <circle cx="96" cy="25.8" r="1.4" stroke={baseStroke} strokeWidth="1.25" />
      <circle cx="96" cy="33.8" r="1.4" stroke={baseStroke} strokeWidth="1.25" />
      <circle cx="92" cy="29.8" r="1.4" stroke={baseStroke} strokeWidth="1.25" />
      <circle cx="100" cy="29.8" r="1.4" stroke={baseStroke} strokeWidth="1.25" />
      {/* Right Analog Stick */}
      <circle cx="96" cy="44" r="3.6" stroke={baseStroke} strokeWidth="1.35" />
      {/* Home Circle */}
      <circle cx="91.2" cy="53.8" r="1.7" stroke={subtleStroke} strokeWidth="1.15" />
    </svg>
  );
};
