import rogueUrl from '../assets/sprites/rogue.png';
import guardUrl from '../assets/sprites/guard.png';
import huntressUrl from '../assets/sprites/huntress.png';
import wandmakerUrl from '../assets/sprites/wandmaker.png';

export type SpriteKey = 'guer' | 'guard' | 'archer' | 'kohelet';

interface SpriteSheetEntry {
  url: string;
  fw: number;
  fh: number;
  row: number;
  img: HTMLImageElement | null;
  failed: boolean;
}

const SHEETS: Record<SpriteKey, SpriteSheetEntry> = {
  // Shattered Pixel Dungeon rogue.png (12x15 frames, Row 2 = brown leather tunic)
  guer: { url: rogueUrl, fw: 12, fh: 15, row: 2, img: null, failed: false },
  // Shattered Pixel Dungeon guard.png (12x16 frames, Row 0 = armored city guard)
  guard: { url: guardUrl, fw: 12, fh: 16, row: 0, img: null, failed: false },
  // Shattered Pixel Dungeon huntress.png (12x15 frames, Row 6 = hooded dark archer)
  archer: { url: huntressUrl, fw: 12, fh: 15, row: 6, img: null, failed: false },
  // Shattered Pixel Dungeon wandmaker.png (12x14 frames, Row 0 = elderly sage Kohelet)
  kohelet: { url: wandmakerUrl, fw: 12, fh: 14, row: 0, img: null, failed: false },
};

let initialized = false;

export function ensureSpritesLoaded(): void {
  if (initialized || typeof Image === 'undefined') return;
  initialized = true;

  (Object.keys(SHEETS) as SpriteKey[]).forEach((key) => {
    const entry = SHEETS[key];
    const im = new Image();
    im.decoding = 'sync';
    im.onerror = () => {
      entry.failed = true;
    };
    im.src = entry.url;
    entry.img = im;
  });
}

export function isSpriteReady(key: SpriteKey): boolean {
  ensureSpritesLoaded();
  const entry = SHEETS[key];
  if (entry.failed || !entry.img) return false;
  return entry.img.complete && entry.img.naturalWidth > 0 && entry.img.naturalHeight > 0;
}

/**
 * Draws a single pixel-exact frame anchored at bottom-center (dx, dy).
 */
export function drawSpriteFrame(
  ctx: CanvasRenderingContext2D,
  key: SpriteKey,
  frameIndex: number,
  dx: number,
  dy: number,
  opts?: {
    flipX?: boolean;
    scaleX?: number;
    scaleY?: number;
    alpha?: number;
  }
): boolean {
  if (!isSpriteReady(key)) return false;
  const entry = SHEETS[key];
  const img = entry.img!;

  const flipX = Boolean(opts?.flipX);
  const scaleX = opts?.scaleX ?? 1;
  const scaleY = opts?.scaleY ?? 1;
  const alpha = opts?.alpha ?? 1;

  const sx = frameIndex * entry.fw;
  const sy = entry.row * entry.fh;
  if (sx + entry.fw > img.naturalWidth || sy + entry.fh > img.naturalHeight) {
    return false;
  }

  const dw = Math.round(entry.fw * scaleX);
  const dh = Math.round(entry.fh * scaleY);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (alpha < 1) ctx.globalAlpha = alpha;
  ctx.translate(Math.round(dx), Math.round(dy));
  if (flipX) ctx.scale(-1, 1);
  ctx.drawImage(
    img,
    sx,
    sy,
    entry.fw,
    entry.fh,
    -Math.floor(dw / 2),
    -dh,
    dw,
    dh
  );
  ctx.restore();
  return true;
}
