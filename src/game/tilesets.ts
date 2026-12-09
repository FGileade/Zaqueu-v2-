import prisonUrl from '../assets/environment/tiles_prison.png';
import cavesUrl from '../assets/environment/tiles_caves.png';
import cityUrl from '../assets/environment/tiles_city.png';

export type TilesetKey = 'prison' | 'caves' | 'city';

interface TilesetEntry {
  url: string;
  img: HTMLImageElement | null;
  failed: boolean;
}

const TILESETS: Record<TilesetKey, TilesetEntry> = {
  prison: { url: prisonUrl, img: null, failed: false },
  caves: { url: cavesUrl, img: null, failed: false },
  city: { url: cityUrl, img: null, failed: false },
};

let initialized = false;
let readyCounter = 0;

export function ensureTilesetsLoaded(): void {
  if (initialized || typeof Image === 'undefined') return;
  initialized = true;

  (Object.keys(TILESETS) as TilesetKey[]).forEach((key) => {
    const entry = TILESETS[key];
    const im = new Image();
    im.decoding = 'sync';
    im.onload = () => {
      readyCounter += 1;
    };
    im.onerror = () => {
      entry.failed = true;
    };
    im.src = entry.url;
    entry.img = im;
    if (im.complete && im.naturalWidth > 0) {
      readyCounter += 1;
    }
  });
}

export function isTilesetReady(key: TilesetKey): boolean {
  ensureTilesetsLoaded();
  const entry = TILESETS[key];
  if (entry.failed || !entry.img) return false;
  return entry.img.complete && entry.img.naturalWidth > 0 && entry.img.naturalHeight > 0;
}

export function getTilesetReadyStamp(): number {
  ensureTilesetsLoaded();
  let count = 0;
  if (isTilesetReady('prison')) count += 1;
  if (isTilesetReady('caves')) count += 2;
  if (isTilesetReady('city')) count += 4;
  return count + readyCounter * 0;
}

/**
 * Draws a single 16x16 tile from one of the Shattered Pixel Dungeon tilesets.
 */
export function drawEnvTile(
  ctx: CanvasRenderingContext2D,
  key: TilesetKey,
  col: number,
  row: number,
  dx: number,
  dy: number,
  dw = 16,
  dh = 16
): boolean {
  if (!isTilesetReady(key)) return false;
  const img = TILESETS[key].img!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    img,
    col * 16,
    row * 16,
    16,
    16,
    Math.round(dx),
    Math.round(dy),
    Math.round(dw),
    Math.round(dh)
  );
  return true;
}
