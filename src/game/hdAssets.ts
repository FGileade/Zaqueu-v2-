import charactersHdUrl from '../assets/hd/characters_hd.png';
import tilesetHdUrl from '../assets/hd/tileset_hd.png';
import propsVfxHdUrl from '../assets/hd/props_vfx_hd.png';
import parallaxJerichoHdUrl from '../assets/hd/parallax_jericho_hd.jpg';

export type HdSheetKey = 'characters' | 'tileset' | 'props' | 'parallax';

export interface SpriteRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface HdAssetEntry {
  url: string;
  img: HTMLImageElement | null;
  failed: boolean;
}

const HD_ASSETS: Record<HdSheetKey, HdAssetEntry> = {
  characters: { url: charactersHdUrl, img: null, failed: false },
  tileset: { url: tilesetHdUrl, img: null, failed: false },
  props: { url: propsVfxHdUrl, img: null, failed: false },
  parallax: { url: parallaxJerichoHdUrl, img: null, failed: false },
};

export const HD_CHAR_RECTS = {
  zacchaeus_idle: { x: 32, y: 19, w: 52, h: 102 },
  zacchaeus_run: { x: 126, y: 23, w: 85, h: 98 },
  zacchaeus_jump: { x: 252, y: 10, w: 71, h: 99 },
  zacchaeus_crouch: { x: 362, y: 44, w: 69, h: 76 },
  zacchaeus_climb: { x: 476, y: 7, w: 59, h: 114 },
  zacchaeus_throw: { x: 574, y: 23, w: 89, h: 97 },
  guard_patrol: { x: 21, y: 136, w: 88, h: 117 },
  guard_suspicious: { x: 117, y: 136, w: 119, h: 117 },
  guard_chase1: { x: 284, y: 139, w: 127, h: 113 },
  guard_chase2: { x: 425, y: 138, w: 127, h: 114 },
  archer_0: { x: 30, y: 263, w: 86, h: 111 },
  archer_1: { x: 143, y: 263, w: 86, h: 111 },
  archer_2: { x: 257, y: 262, w: 80, h: 112 },
  jesus: { x: 396, y: 261, w: 71, h: 113 },
} as const satisfies Record<string, SpriteRect>;

export const HD_TILE_RECTS = {
  sand_block_0: { x: 8, y: 6, w: 38, h: 39 },
  sand_block_1: { x: 49, y: 6, w: 38, h: 39 },
  sand_block_2: { x: 89, y: 6, w: 39, h: 39 },
  sand_brick: { x: 130, y: 6, w: 39, h: 38 },
  plaster_top: { x: 171, y: 6, w: 39, h: 39 },
  terracotta_block: { x: 89, y: 46, w: 39, h: 38 },
  limestone_block: { x: 130, y: 46, w: 39, h: 38 },
  limestone_brick: { x: 171, y: 46, w: 39, h: 38 },
  cobble_road_0: { x: 8, y: 256, w: 50, h: 58 },
  cobble_road_1: { x: 62, y: 256, w: 53, h: 58 },
  sandstone_wall: { x: 119, y: 256, w: 53, h: 58 },
  cobble_sub: { x: 62, y: 319, w: 53, h: 58 },
  terracotta_roof: { x: 312, y: 6, w: 67, h: 38 },
  terracotta_roof_eave: { x: 312, y: 98, w: 68, h: 25 },
  arch_ornate: { x: 394, y: 6, w: 65, h: 79 },
  arch_simple: { x: 463, y: 6, w: 53, h: 79 },
  wood_beam: { x: 521, y: 6, w: 78, h: 38 },
  wood_railing: { x: 604, y: 57, w: 76, h: 26 },
  vine_ladder: { x: 154, y: 135, w: 31, h: 108 },
  wood_ladder: { x: 194, y: 135, w: 28, h: 107 },
  window_arch: { x: 240, y: 135, w: 41, h: 54 },
  window_shutters: { x: 288, y: 135, w: 45, h: 54 },
  window_lattice: { x: 337, y: 135, w: 47, h: 54 },
  alcove_niche: { x: 389, y: 135, w: 36, h: 54 },
  banner_brown: { x: 346, y: 256, w: 32, h: 52 },
  banner_crimson: { x: 381, y: 256, w: 30, h: 52 },
  banner_teal: { x: 414, y: 256, w: 31, h: 51 },
  market_stall_0: { x: 508, y: 133, w: 40, h: 61 },
  market_stall_1: { x: 555, y: 133, w: 55, h: 62 },
  market_stall_2: { x: 615, y: 133, w: 63, h: 61 },
  market_stall_wide: { x: 419, y: 312, w: 91, h: 65 },
  sycamore_tree: { x: 513, y: 209, w: 166, h: 168 },
} as const satisfies Record<string, SpriteRect>;

export const HD_PROP_RECTS = {
  coins: [
    { x: 22, y: 22, w: 44, h: 44 },
    { x: 89, y: 23, w: 23, h: 43 },
    { x: 136, y: 22, w: 43, h: 44 },
    { x: 202, y: 22, w: 33, h: 44 },
    { x: 259, y: 22, w: 23, h: 44 },
    { x: 305, y: 22, w: 43, h: 44 },
  ] as readonly SpriteRect[],
  amphora_upright: { x: 401, y: 17, w: 55, h: 92 },
  amphora_tilted: { x: 476, y: 25, w: 75, h: 84 },
  wicker_basket: { x: 570, y: 17, w: 92, h: 92 },
  awning_wide: { x: 21, y: 86, w: 148, h: 104 },
  awning_compact: { x: 182, y: 110, w: 96, h: 79 },
  lantern_standing: { x: 302, y: 118, w: 53, h: 74 },
  lantern_wall: { x: 364, y: 121, w: 59, h: 74 },
  crate_large: { x: 451, y: 123, w: 69, h: 66 },
  crate_small: { x: 533, y: 139, w: 53, h: 50 },
  pebble: { x: 34, y: 229, w: 19, h: 16 },
  icon_eye: { x: 496, y: 213, w: 44, h: 25 },
  icon_question: { x: 569, y: 208, w: 26, h: 35 },
  icon_alert: { x: 635, y: 208, w: 10, h: 35 },
  dust: [
    { x: 41, y: 289, w: 12, h: 11 },
    { x: 91, y: 281, w: 27, h: 25 },
    { x: 148, y: 274, w: 34, h: 33 },
    { x: 204, y: 269, w: 46, h: 38 },
    { x: 266, y: 261, w: 60, h: 46 },
  ] as readonly SpriteRect[],
  dash: [
    { x: 27, y: 331, w: 57, h: 34 },
    { x: 94, y: 331, w: 58, h: 34 },
    { x: 164, y: 331, w: 49, h: 36 },
    { x: 226, y: 331, w: 49, h: 36 },
    { x: 286, y: 331, w: 54, h: 36 },
  ] as readonly SpriteRect[],
  leaves: [
    { x: 387, y: 327, w: 37, h: 34 },
    { x: 443, y: 337, w: 32, h: 34 },
    { x: 489, y: 321, w: 33, h: 26 },
    { x: 542, y: 326, w: 24, h: 30 },
    { x: 587, y: 336, w: 27, h: 28 },
    { x: 633, y: 331, w: 32, h: 31 },
  ] as readonly SpriteRect[],
} as const;

let initialized = false;

export function ensureHdAssetsLoaded(): void {
  if (initialized || typeof Image === 'undefined') return;
  initialized = true;

  (Object.keys(HD_ASSETS) as HdSheetKey[]).forEach((key) => {
    const entry = HD_ASSETS[key];
    const im = new Image();
    im.decoding = 'async';
    im.onerror = () => {
      entry.failed = true;
    };
    im.src = entry.url;
    entry.img = im;
  });
}

export function isHdAssetReady(key: HdSheetKey): boolean {
  ensureHdAssetsLoaded();
  const entry = HD_ASSETS[key];
  if (entry.failed || !entry.img) return false;
  return entry.img.complete && entry.img.naturalWidth > 0 && entry.img.naturalHeight > 0;
}

export function getHdImage(key: HdSheetKey): HTMLImageElement | null {
  return isHdAssetReady(key) ? HD_ASSETS[key].img : null;
}

/**
 * Draws a transparent 32-bit HD sprite anchored at bottom-center (anchorX, anchorY) in HD canvas coordinates.
 */
export function drawHdAnchored(
  ctx: CanvasRenderingContext2D,
  sheet: HdSheetKey,
  rect: SpriteRect,
  anchorX: number,
  anchorY: number,
  targetH: number,
  opts?: {
    flipX?: boolean;
    scaleX?: number;
    scaleY?: number;
    alpha?: number;
    rotation?: number;
  }
): boolean {
  const img = getHdImage(sheet);
  if (!img) return false;

  const aspect = rect.w / rect.h;
  const scaleX = opts?.scaleX ?? 1;
  const scaleY = opts?.scaleY ?? 1;
  const dh = Math.max(1, Math.round(targetH * scaleY));
  const dw = Math.max(1, Math.round(targetH * aspect * scaleX));

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (opts?.alpha !== undefined && opts.alpha < 1) {
    ctx.globalAlpha = Math.max(0, opts.alpha);
  }
  ctx.translate(Math.round(anchorX), Math.round(anchorY));
  if (opts?.rotation) {
    ctx.rotate(opts.rotation);
  }
  if (opts?.flipX) {
    ctx.scale(-1, 1);
  }
  ctx.drawImage(
    img,
    rect.x,
    rect.y,
    rect.w,
    rect.h,
    -Math.round(dw / 2),
    -dh,
    dw,
    dh
  );
  ctx.restore();
  return true;
}

/**
 * Draws a transparent 32-bit HD sprite/tile into exact HD canvas destination rect (dx, dy, dw, dh).
 */
export function drawHdRect(
  ctx: CanvasRenderingContext2D,
  sheet: HdSheetKey,
  rect: SpriteRect,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  opts?: {
    flipX?: boolean;
    alpha?: number;
  }
): boolean {
  const img = getHdImage(sheet);
  if (!img) return false;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (opts?.alpha !== undefined && opts.alpha < 1) {
    ctx.globalAlpha = Math.max(0, opts.alpha);
  }
  if (opts?.flipX) {
    ctx.translate(Math.round(dx + dw), Math.round(dy));
    ctx.scale(-1, 1);
    ctx.drawImage(img, rect.x, rect.y, rect.w, rect.h, 0, 0, Math.round(dw), Math.round(dh));
  } else {
    ctx.drawImage(
      img,
      rect.x,
      rect.y,
      rect.w,
      rect.h,
      Math.round(dx),
      Math.round(dy),
      Math.round(dw),
      Math.round(dh)
    );
  }
  ctx.restore();
  return true;
}

/**
 * Draws the 32-bit HD Jericho parallax panorama with seamless mirror-scrolling.
 */
export function drawHdParallax(
  ctx: CanvasRenderingContext2D,
  camX: number,
  camY: number,
  cw: number,
  ch: number
): boolean {
  const img = getHdImage('parallax');
  if (!img) return false;

  const tileW = cw;
  const shift = ((Math.round(camX * 0.42) % (tileW * 2)) + tileW * 2) % (tileW * 2);
  const offsetY = Math.max(-24, Math.min(20, Math.round(-camY * 0.45)));

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Draw two mirrored panorama spans so horizontal scrolling loops seamlessly with zero seam
  for (let i = -1; i <= 2; i++) {
    const drawX = i * tileW - shift;
    if (drawX + tileW < 0 || drawX > cw) continue;
    const mirrored = ((i % 2) + 2) % 2 === 1;
    if (mirrored) {
      ctx.save();
      ctx.translate(drawX + tileW, offsetY - 12);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight, 0, 0, tileW, ch + 36);
      ctx.restore();
    } else {
      ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight, drawX, offsetY - 12, tileW, ch + 36);
    }
  }

  ctx.restore();
  return true;
}
