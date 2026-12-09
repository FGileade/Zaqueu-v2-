import { CH, CW, JESUS_ENCOUNTER_PAGES, VH, VW } from './levels';
import { getActiveStage } from './platformEngine';
import {
  drawHdAnchored,
  drawHdParallax,
  drawHdRect,
  ensureHdAssetsLoaded,
  HD_CHAR_RECTS,
  HD_PROP_RECTS,
  HD_TILE_RECTS,
} from './hdAssets';
import { drawSpriteFrame, ensureSpritesLoaded } from './sprites';
import { drawEnvTile, ensureTilesetsLoaded } from './tilesets';
import type {
  AwningDef,
  ClimbableDef,
  GameRuntime,
  HideSpotDef,
  PlatformDef,
  StageData,
  StorySceneKey,
  TimeOfDay,
} from './types';

/** Exact integer upscale factor from logical 240x160 world to native 720x480 32-bit HD canvas */
const S = CW / VW; // 3

interface SkyPalette {
  bands: [string, string, string, string];
  sunColor: string;
  sunHalo: string;
  sunY: number;
  farHill: string;
  midCity: string;
  palm: string;
  tintOverlay: string;
  /** Atmospheric sky grade overlaid on the 32-bit HD Jericho panorama */
  hdGradeTop: string;
  hdGradeBottom: string;
}

const SKY_PALETTES: Record<TimeOfDay, SkyPalette> = {
  dawn: {
    bands: ['#1C223B', '#3E3656', '#9B5852', '#E5A368'],
    sunColor: '#FFE8B0',
    sunHalo: 'rgba(245, 178, 102, 0.28)',
    sunY: 76,
    farHill: '#4A3948',
    midCity: '#362A38',
    palm: '#27202B',
    tintOverlay: 'rgba(229, 150, 92, 0.12)',
    hdGradeTop: 'rgba(24, 30, 62, 0.48)',
    hdGradeBottom: 'rgba(218, 128, 92, 0.16)',
  },
  morning: {
    bands: ['#2E6499', '#5A92BE', '#9BC0D4', '#EBD8B5'],
    sunColor: '#FFF6CE',
    sunHalo: 'rgba(255, 236, 170, 0.25)',
    sunY: 42,
    farHill: '#8B7968',
    midCity: '#6D5B4B',
    palm: '#3F4B32',
    tintOverlay: 'rgba(235, 198, 134, 0.1)',
    hdGradeTop: 'rgba(54, 124, 186, 0.42)',
    hdGradeBottom: 'rgba(255, 236, 196, 0.16)',
  },
  noon: {
    bands: ['#245E99', '#4A8BC2', '#8BBCE0', '#E8D9B7'],
    sunColor: '#FFFBE0',
    sunHalo: 'rgba(255, 248, 200, 0.26)',
    sunY: 26,
    farHill: '#9B8265',
    midCity: '#7A614A',
    palm: '#445430',
    tintOverlay: 'rgba(242, 206, 140, 0.12)',
    hdGradeTop: 'rgba(38, 118, 196, 0.45)',
    hdGradeBottom: 'rgba(255, 244, 206, 0.18)',
  },
  afternoon: {
    bands: ['#35588A', '#737DA0', '#C79B74', '#F0C78A'],
    sunColor: '#FFE8A3',
    sunHalo: 'rgba(246, 186, 100, 0.28)',
    sunY: 46,
    farHill: '#7C5D4C',
    midCity: '#5E4438',
    palm: '#363B25',
    tintOverlay: 'rgba(235, 168, 96, 0.13)',
    hdGradeTop: 'rgba(46, 72, 126, 0.24)',
    hdGradeBottom: 'rgba(245, 186, 104, 0.12)',
  },
  dusk: {
    bands: ['#151A30', '#312948', '#783F4D', '#CE7856'],
    sunColor: '#FFBA7A',
    sunHalo: 'rgba(224, 114, 72, 0.28)',
    sunY: 72,
    farHill: '#3B2838',
    midCity: '#2A1D2B',
    palm: '#1E1722',
    tintOverlay: 'rgba(154, 72, 68, 0.16)',
    hdGradeTop: 'rgba(22, 22, 54, 0.56)',
    hdGradeBottom: 'rgba(136, 54, 74, 0.24)',
  },
  sunset: {
    bands: ['#281D3B', '#6A3248', '#BF5D44', '#F2B263'],
    sunColor: '#FFF0B3',
    sunHalo: 'rgba(248, 176, 86, 0.34)',
    sunY: 64,
    farHill: '#57333A',
    midCity: '#3E242B',
    palm: '#281A20',
    tintOverlay: 'rgba(240, 152, 74, 0.14)',
    hdGradeTop: 'rgba(32, 20, 56, 0.2)',
    hdGradeBottom: 'rgba(240, 146, 66, 0.1)',
  },
};

export class PlatformRenderer {
  private buf: HTMLCanvasElement;
  private bctx: CanvasRenderingContext2D;

  constructor() {
    this.buf = document.createElement('canvas');
    this.buf.width = CW;
    this.buf.height = CH;
    const ctx = this.buf.getContext('2d');
    if (!ctx) throw new Error('Failed to create offscreen 2D context');
    ctx.imageSmoothingEnabled = false;
    this.bctx = ctx;
    ensureHdAssetsLoaded();
    ensureSpritesLoaded();
    ensureTilesetsLoaded();
  }

  public render(targetCanvas: HTMLCanvasElement, state: GameRuntime): void {
    const out = targetCanvas.getContext('2d');
    if (!out) return;
    ensureHdAssetsLoaded();
    ensureSpritesLoaded();
    ensureTilesetsLoaded();

    const ctx = this.bctx;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, CW, CH);

    if (state.mode === 'STORY') {
      const page = JESUS_ENCOUNTER_PAGES[state.storyIndex] ?? JESUS_ENCOUNTER_PAGES[0];
      this.drawStoryScene(ctx, page.scene, state.time, state.storyPageAge);
    } else {
      this.drawWorldScene(ctx, state);
    }

    out.imageSmoothingEnabled = false;
    out.clearRect(0, 0, CW, CH);
    out.drawImage(this.buf, 0, 0, CW, CH);
  }

  // =========================================================================
  // WORLD RENDERER (NATIVE 720x480 32-BIT HD, 240x160 LOGICAL PHYSICS)
  // =========================================================================
  private drawWorldScene(ctx: CanvasRenderingContext2D, state: GameRuntime): void {
    const stage = getActiveStage(state);
    const pal = SKY_PALETTES[stage.timeOfDay];

    let shakeX = 0;
    let shakeY = 0;
    if (state.shakeTimer > 0 && !state.reduceMotion) {
      shakeX = Math.round((Math.random() - 0.5) * 4);
      shakeY = Math.round((Math.random() - 0.5) * 3);
    }

    const camX = Math.round(state.camX) + shakeX;
    const camY = Math.round(state.camY) + shakeY;

    // 1. Sky & 32-bit HD Jericho Parallax
    this.drawSkyAndParallax(ctx, stage, pal, camX, camY, state.time);

    ctx.save();
    ctx.translate(-camX * S, -camY * S);

    // 2. Stage 12 Sycamore backdrop canopy & trunk
    if (stage.goalKind === 'sycamore') {
      this.drawSycamoreBackdrop(ctx, stage, state.time);
    }

    // 3. Platforms (buildings, arches, balconies, branches, ground)
    for (let i = 0; i < stage.platforms.length; i++) {
      const pl = stage.platforms[i];
      if (pl.x + pl.w < camX - 24 || pl.x > camX + VW + 24) continue;
      this.drawPlatform(ctx, pl, stage, pal, state.time);
    }

    // 4. Climbables (trellises, ladders, masonry holds, sycamore bark)
    for (let i = 0; i < stage.climbables.length; i++) {
      const c = stage.climbables[i];
      if (c.x + c.w < camX - 16 || c.x > camX + VW + 16) continue;
      this.drawClimbable(ctx, c);
    }

    // 5. Bouncy Market Awnings
    for (let i = 0; i < stage.awnings.length; i++) {
      const aw = stage.awnings[i];
      if (aw.x + aw.w < camX - 16 || aw.x > camX + VW + 16) continue;
      this.drawAwning(ctx, aw, state);
    }

    // 6. Hiding Spots
    for (let i = 0; i < stage.hides.length; i++) {
      const h = stage.hides[i];
      if (h.x < camX - 24 || h.x > camX + VW + 24) continue;
      const isPlayerInside = state.player.hiddenIn?.id === h.id;
      const isNearby = state.player.nearbyHide?.id === h.id && !state.player.hiddenIn;
      this.drawHideSpot(ctx, h, isPlayerInside, isNearby, state.time);
    }

    // 7. Checkpoint banner
    if (stage.checkpointX != null) {
      this.drawCheckpoint(
        ctx,
        stage.checkpointX,
        stage.checkpointY ?? stage.groundY,
        state.checkpointReached,
        state.time
      );
    }

    // 8. Crowd silhouettes (Stages 11 & 12)
    if (stage.hasCrowd) {
      this.drawJerichoCrowd(ctx, stage, camX, state.time);
    }

    // 9. Stage Goal (City Gate or Radiant Jesus + Sycamore Goal Beacon)
    if (stage.goalKind === 'gate') {
      this.drawCityGate(ctx, stage.goalX, stage.goalY, state.time);
    } else if (stage.hasJesus) {
      this.drawJesusAndSycamoreGoal(ctx, stage, state.time);
    }

    // 10. Spinning 32-bit HD Denarius Coins
    for (let i = 0; i < stage.coins.length; i++) {
      const c = stage.coins[i];
      if (state.collectedCoins.has(c.id)) continue;
      if (c.x < camX - 12 || c.x > camX + VW + 12) continue;
      this.drawCoin(ctx, c.x, c.y, state.time, i);
    }

    // 11. Guard vision cones & Archer searchlights (behind characters)
    for (let i = 0; i < state.guards.length; i++) {
      const g = state.guards[i];
      if (g.x < camX - 96 || g.x > camX + VW + 96) continue;
      this.drawGuardCone(ctx, g, stage);
    }
    for (let i = 0; i < state.archers.length; i++) {
      const a = state.archers[i];
      if (a.maxX < camX - 32 || a.minX > camX + VW + 32) continue;
      this.drawArcherBeam(ctx, a);
    }

    // 12. 32-bit HD Roman Soldiers
    for (let i = 0; i < state.guards.length; i++) {
      const g = state.guards[i];
      if (g.x < camX - 24 || g.x > camX + VW + 24) continue;
      this.drawRomanGuard(ctx, g, state.time);
    }

    // 13. 32-bit HD Watchtower Archers
    for (let i = 0; i < state.archers.length; i++) {
      const a = state.archers[i];
      if (a.x < camX - 24 || a.x > camX + VW + 24) continue;
      this.drawWatchArcher(ctx, a, state.time);
    }

    // 14. 32-bit HD Zaqueu (Player)
    if (!state.player.hiddenIn) {
      this.drawZacchaeus(ctx, state);
    }

    // 14b. Distraction Stones & Expanding Sound Ripples
    for (let i = 0; i < state.ripples.length; i++) {
      const r = state.ripples[i];
      const t = r.age / r.maxAge;
      const rad = Math.max(6, Math.round(r.radius * t * S));
      ctx.save();
      ctx.strokeStyle = `rgba(139, 233, 253, ${Math.max(0, 0.85 * (1 - t))})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(
        Math.round(r.x * S),
        Math.round((r.y - 1) * S),
        rad,
        Math.max(3, Math.round(rad * 0.35)),
        0,
        0,
        Math.PI * 2
      );
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < state.stones.length; i++) {
      const st = state.stones[i];
      const sx = Math.round(st.x * S);
      const sy = Math.round(st.y * S);
      // Warm arc motion trail
      ctx.fillStyle = 'rgba(255, 224, 150, 0.45)';
      ctx.beginPath();
      ctx.arc(sx - Math.sign(st.vx) * 8, sy - Math.sign(st.vy) * 4, 4, 0, Math.PI * 2);
      ctx.fill();
      const drewStone = drawHdAnchored(ctx, 'props', HD_PROP_RECTS.pebble, sx, sy + 6, 13, {
        rotation: state.time * 12 * Math.sign(st.vx || 1),
      });
      if (!drewStone) {
        ctx.fillStyle = '#574C41';
        ctx.fillRect(sx - 5, sy - 5, 10, 10);
        ctx.fillStyle = '#E0D4C0';
        ctx.fillRect(sx - 3, sy - 5, 5, 5);
      }
    }

    // 14c. Action Particles (HD animated dust puffs & gold/straw sparkles)
    for (let i = 0; i < state.particles.length; i++) {
      const pt = state.particles[i];
      const t = Math.min(0.99, Math.max(0, pt.age / pt.maxAge));
      const alpha = Math.max(0, 1 - t);
      const px = Math.round(pt.x * S);
      const py = Math.round(pt.y * S);
      const isDust = pt.color === '#D9C3A3' || pt.color === '#C9B290' || pt.color === '#E8D8BE';
      if (isDust) {
        const frameIdx = Math.min(
          HD_PROP_RECTS.dust.length - 1,
          Math.floor(t * HD_PROP_RECTS.dust.length)
        );
        const drawn = drawHdAnchored(
          ctx,
          'props',
          HD_PROP_RECTS.dust[frameIdx],
          px,
          py + 6,
          12 + pt.size * 5,
          { alpha: alpha * 0.9 }
        );
        if (drawn) continue;
      }
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.fillRect(px, py, Math.max(3, pt.size * S), Math.max(3, pt.size * S));
      ctx.restore();
    }

    // 14d. Ambient drifting Jericho dust motes & HD golden Sycamore leaves
    if (!state.reduceMotion) {
      const isSycamore = stage.goalKind === 'sycamore';
      for (let m = 0; m < 10; m++) {
        const mx = camX + ((m * 37 + state.time * (isSycamore ? 10 : 6)) % (VW + 16)) - 8;
        const my =
          camY +
          24 +
          ((m * 29 + Math.sin(state.time * 1.4 + m) * 10 + (isSycamore ? state.time * 5 : 0)) %
            (VH - 34));
        if (isSycamore) {
          const leafRect = HD_PROP_RECTS.leaves[m % HD_PROP_RECTS.leaves.length];
          const drewLeaf = drawHdAnchored(ctx, 'props', leafRect, mx * S, my * S, 13, {
            alpha: 0.85,
            rotation: Math.sin(state.time * 2.2 + m) * 0.6,
          });
          if (drewLeaf) continue;
        }
        ctx.fillStyle = isSycamore ? 'rgba(255, 226, 138, 0.6)' : 'rgba(255, 236, 194, 0.34)';
        ctx.fillRect(Math.round(mx * S), Math.round(my * S), 4, 4);
      }
    }

    // 15. Floating Pops (+1, IMPULSO!, MARCO)
    for (let i = 0; i < state.pops.length; i++) {
      const pop = state.pops[i];
      const alpha = Math.max(0, 1 - pop.age / pop.maxAge);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#140F0B';
      ctx.fillText(pop.text, Math.round(pop.x * S) + 2, Math.round(pop.y * S) + 2);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, Math.round(pop.x * S), Math.round(pop.y * S));
      ctx.restore();
    }

    ctx.restore();

    // 16. Caught crimson vignette
    if (state.caughtTimer > 0) {
      ctx.fillStyle = `rgba(180, 32, 32, ${Math.min(0.42, state.caughtTimer * 0.5)})`;
      ctx.fillRect(0, 0, CW, CH);
    }
  }

  private drawSkyAndParallax(
    ctx: CanvasRenderingContext2D,
    stage: StageData,
    pal: SkyPalette,
    camX: number,
    camY: number,
    time: number
  ): void {
    const drewHdBg = drawHdParallax(ctx, camX, camY, CW, CH);

    if (drewHdBg) {
      // Dynamic time-of-day atmospheric color grade so all 12 stages keep distinct lighting
      const grad = ctx.createLinearGradient(0, 0, 0, CH);
      grad.addColorStop(0, pal.hdGradeTop);
      grad.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
      grad.addColorStop(1, pal.hdGradeBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CW, CH);

      // Faint evening stars at dusk / dawn
      if (stage.timeOfDay === 'dawn' || stage.timeOfDay === 'dusk') {
        ctx.fillStyle = 'rgba(255, 244, 214, 0.7)';
        const stars = [
          [72, 38],
          [204, 62],
          [354, 30],
          [492, 54],
          [624, 34],
          [426, 80],
        ];
        for (const [sx, sy] of stars) {
          const twinkle = Math.sin(time * 2.4 + sx) > 0 ? 0.9 : 0.35;
          ctx.globalAlpha = twinkle;
          ctx.fillRect(sx, sy, 3, 3);
        }
        ctx.globalAlpha = 1;
      }

      // Distant soaring desert birds
      ctx.fillStyle = 'rgba(42, 24, 24, 0.55)';
      for (let b = 0; b < 3; b++) {
        const bx = Math.round(((b * 234 + time * (24 + b * 6)) % (CW + 90)) - 45);
        const by = Math.round(62 + b * 34 + Math.sin(time * 2.2 + b) * 9);
        const wing = Math.sin(time * 7 + b * 2) > 0 ? -3 : 3;
        ctx.fillRect(bx - 6, by + wing, 5, 2);
        ctx.fillRect(bx - 1, by, 5, 2);
        ctx.fillRect(bx + 4, by + wing, 5, 2);
      }

      // Soft bottom atmospheric depth haze separating background from playable foreground rooftops
      const haze = ctx.createLinearGradient(0, CH * 0.52, 0, CH);
      haze.addColorStop(0, 'rgba(18, 12, 10, 0)');
      haze.addColorStop(1, 'rgba(18, 12, 10, 0.28)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, CH * 0.52, CW, CH * 0.48);
      return;
    }

    // Crisp fallback if panorama is still decoding
    ctx.save();
    ctx.scale(S, S);
    const h0 = 36;
    const h1 = 36;
    const h2 = 42;
    ctx.fillStyle = pal.bands[0];
    ctx.fillRect(0, 0, VW, h0);
    ctx.fillStyle = pal.bands[1];
    ctx.fillRect(0, h0, VW, h1);
    ctx.fillStyle = pal.bands[2];
    ctx.fillRect(0, h0 + h1, VW, h2);
    ctx.fillStyle = pal.bands[3];
    ctx.fillRect(0, h0 + h1 + h2, VW, VH - (h0 + h1 + h2));

    const sunX = Math.round(184 - camX * 0.03);
    const sunY = Math.round(pal.sunY - camY * 0.15);
    ctx.fillStyle = pal.sunHalo;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.sunColor;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawPlatform(
    ctx: CanvasRenderingContext2D,
    pl: PlatformDef,
    stage: StageData,
    pal: SkyPalette,
    time: number
  ): void {
    const x = Math.round(pl.x * S);
    const y = Math.round(pl.y * S);
    const w = Math.round(pl.w * S);
    const h = Math.round(pl.h * S);

    if (pl.kind === 'ground') {
      const tileW = 48;
      const tileH = 48;
      for (let tx = x; tx < x + w; tx += tileW) {
        const tw = Math.min(tileW, x + w - tx);
        const rect =
          Math.floor(tx / tileW) % 2 === 0
            ? HD_TILE_RECTS.cobble_road_0
            : HD_TILE_RECTS.cobble_road_1;
        const ok = drawHdRect(ctx, 'tileset', rect, tx, y, tw, Math.min(tileH, h));
        if (!ok) {
          ctx.save();
          ctx.scale(S, S);
          const fallbackOk = drawEnvTile(ctx, 'city', 0, 0, tx / S, y / S, 16, 16);
          if (!fallbackOk) {
            ctx.fillStyle = '#8F7355';
            ctx.fillRect(tx / S, y / S, tw / S, h / S);
          }
          ctx.restore();
        }
        if (h > tileH) {
          drawHdRect(ctx, 'tileset', HD_TILE_RECTS.cobble_sub, tx, y + tileH, tw, h - tileH);
        }
      }
      // Warm sunlit limestone street curb
      ctx.fillStyle = 'rgba(210, 152, 86, 0.16)';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#E8C58E';
      ctx.fillRect(x, y, w, 4);
      ctx.fillStyle = '#4A3320';
      ctx.fillRect(x, y + 4, w, 2);
      return;
    }

    if (pl.kind === 'branch') {
      // Sturdy HD Sycamore branch with layered foliage
      ctx.fillStyle = '#3E2412';
      ctx.fillRect(x, y + 2, w, 18);
      ctx.fillStyle = '#6B4224';
      ctx.fillRect(x + 3, y + 3, w - 6, 10);
      ctx.fillStyle = '#8F5B32';
      ctx.fillRect(x + 6, y + 4, w - 12, 4);
      // Leaf clusters resting on branch
      ctx.fillStyle = '#2B5924';
      for (let lx = x - 6; lx < x + w; lx += 24) {
        ctx.fillRect(lx, y - 6, 20, 9);
      }
      ctx.fillStyle = '#6AA83E';
      for (let lx = x; lx < x + w - 10; lx += 28) {
        ctx.fillRect(lx, y - 9, 14, 5);
      }
      ctx.fillStyle = '#D9B64E';
      for (let lx = x + 6; lx < x + w - 12; lx += 36) {
        ctx.fillRect(lx, y - 10, 8, 3);
      }
      return;
    }

    if (pl.kind === 'balcony') {
      // HD Wooden balcony beam + carved balustrade railing
      const beamSpan = 72;
      for (let bx = x; bx < x + w; bx += beamSpan) {
        const bw = Math.min(beamSpan, x + w - bx);
        const drewBeam = drawHdRect(ctx, 'tileset', HD_TILE_RECTS.wood_beam, bx, y, bw, Math.max(h + 10, 26));
        if (!drewBeam) {
          ctx.fillStyle = '#5E3A1E';
          ctx.fillRect(bx, y, bw, h);
          ctx.fillStyle = '#9C693B';
          ctx.fillRect(bx, y, bw, 6);
        }
        drawHdRect(ctx, 'tileset', HD_TILE_RECTS.wood_railing, bx, y - 17, bw, 18);
      }
      return;
    }

    if (pl.kind === 'arch') {
      // HD Carved Stone Aqueduct Arches descending to street
      const pillarH = Math.max(0, Math.round((stage.groundY - (pl.y + pl.h)) * S));
      if (pillarH > 0) {
        const archSpan = Math.min(w, Math.max(72, Math.round(pillarH * 0.85)));
        const count = Math.max(1, Math.round(w / archSpan));
        const step = w / count;
        for (let i = 0; i < count; i++) {
          const ax = x + Math.round(i * step);
          const aw = Math.round(step);
          const ok = drawHdRect(ctx, 'tileset', HD_TILE_RECTS.arch_simple, ax, y + h - 4, aw, pillarH + 6);
          if (!ok) {
            ctx.fillStyle = 'rgba(132, 114, 92, 0.78)';
            ctx.fillRect(ax + 6, y + h, 18, pillarH);
            ctx.fillRect(ax + aw - 24, y + h, 18, pillarH);
          }
        }
      }

      // Aqueduct top deck tiled with HD limestone blocks
      const tileSz = 36;
      for (let tx = x; tx < x + w; tx += tileSz) {
        const tw = Math.min(tileSz, x + w - tx);
        const ok = drawHdRect(
          ctx,
          'tileset',
          HD_TILE_RECTS.limestone_brick,
          tx,
          y,
          tw,
          Math.min(tileSz, h)
        );
        if (!ok) {
          ctx.fillStyle = '#C7B597';
          ctx.fillRect(tx, y, tw, h);
        }
      }
      ctx.fillStyle = '#F2E2C6';
      ctx.fillRect(x, y, w, 4);
      ctx.fillStyle = '#5C4A36';
      ctx.fillRect(x, y + h - 4, w, 4);
      return;
    }

    // Low solid wooden crates on street/rooftops
    if (!pl.oneWay && pl.h <= 30 && pl.tint === 'wood') {
      const crateStep = Math.max(36, Math.min(60, h));
      for (let cx = x; cx < x + w; cx += crateStep) {
        const cw = Math.min(crateStep, x + w - cx);
        const ok = drawHdRect(ctx, 'props', HD_PROP_RECTS.crate_large, cx, y, cw, h);
        if (!ok) {
          ctx.fillStyle = '#7A4D27';
          ctx.fillRect(cx, y, cw, h);
        }
      }
      return;
    }

    // Standard Judean Building / Rooftop Platform using 32-bit HD sandstone/terracotta/limestone tiles
    const tileSz = 40;
    const isTerracotta = pl.tint === 'terracotta';
    const isLimestone = pl.tint === 'limestone';
    const isWood = pl.tint === 'wood';

    for (let ty = y; ty < y + h; ty += tileSz) {
      const th = Math.min(tileSz, y + h - ty);
      const isTopRow = ty === y;
      for (let tx = x; tx < x + w; tx += tileSz) {
        const tw = Math.min(tileSz, x + w - tx);
        const variant = ((Math.floor(tx / tileSz) + Math.floor(ty / tileSz)) % 3 + 3) % 3;
        const rect = isWood
          ? HD_TILE_RECTS.wood_beam
          : isLimestone
          ? isTopRow
            ? HD_TILE_RECTS.limestone_block
            : HD_TILE_RECTS.limestone_brick
          : isTerracotta
          ? isTopRow
            ? HD_TILE_RECTS.terracotta_roof_eave
            : HD_TILE_RECTS.terracotta_block
          : isTopRow
          ? variant === 0
            ? HD_TILE_RECTS.sand_block_0
            : variant === 1
            ? HD_TILE_RECTS.sand_block_1
            : HD_TILE_RECTS.plaster_top
          : variant === 0
          ? HD_TILE_RECTS.sandstone_wall
          : variant === 1
          ? HD_TILE_RECTS.sand_brick
          : HD_TILE_RECTS.sand_block_2;

        const ok = drawHdRect(ctx, 'tileset', rect, tx, ty, tw, th);
        if (!ok) {
          ctx.fillStyle = isTerracotta ? '#B06242' : isLimestone ? '#C5B89E' : '#B89060';
          ctx.fillRect(tx, ty, tw, th);
        }
      }
    }

    // Subtle atmospheric dusk/sunset wash + solid vs one-way readability contrast
    ctx.fillStyle = pal.tintOverlay;
    ctx.fillRect(x, y, w, h);
    if (!pl.oneWay) {
      ctx.fillStyle = 'rgba(26, 16, 10, 0.14)';
      ctx.fillRect(x, y, w, h);
    }

    // Crisp sunlit rooftop ledge bevel (crystal clear platform edge!)
    ctx.fillStyle = pl.oneWay ? '#F5DFB5' : '#D9B682';
    ctx.fillRect(x, y, w, 5);
    ctx.fillStyle = '#47301C';
    ctx.fillRect(x, y + 5, w, 2);

    // Subtle dark architectural borders
    ctx.fillStyle = 'rgba(28, 18, 11, 0.5)';
    ctx.fillRect(x, y, 2, h);
    ctx.fillRect(x + w - 2, y, 2, h);

    // Rich HD architectural details on tall buildings: windows, tapestries & glowing brass lanterns
    if (pl.h >= 38 && pl.w >= 54) {
      const winCount = Math.max(1, Math.floor((pl.w - 22) / 34));
      const spacing = w / (winCount + 1);
      for (let i = 1; i <= winCount; i++) {
        const wx = Math.round(x + spacing * i - 16);
        const wy = y + 26;
        const winRect =
          (i + Math.floor(pl.x)) % 3 === 0
            ? HD_TILE_RECTS.window_arch
            : (i + Math.floor(pl.x)) % 3 === 1
            ? HD_TILE_RECTS.window_shutters
            : HD_TILE_RECTS.window_lattice;
        drawHdRect(ctx, 'tileset', winRect, wx, wy, 32, 40);

        // Warm interior candle glow in dawn/dusk/sunset
        if (
          stage.timeOfDay === 'dusk' ||
          stage.timeOfDay === 'sunset' ||
          stage.timeOfDay === 'dawn'
        ) {
          ctx.fillStyle = 'rgba(255, 200, 102, 0.28)';
          ctx.fillRect(wx + 8, wy + 8, 16, 22);
        }
      }

      // Hanging woven Jericho / Roman banner on wider buildings
      if (pl.w >= 82) {
        const bx = x + 14;
        const by = y + 18;
        const sway = Math.round(Math.sin(time * 3.2 + pl.x * 0.05) * 2);
        const bannerRect = isLimestone
          ? HD_TILE_RECTS.banner_crimson
          : isTerracotta
          ? HD_TILE_RECTS.banner_teal
          : HD_TILE_RECTS.banner_brown;
        drawHdRect(ctx, 'tileset', bannerRect, bx + sway, by, 26, 44);
      }

      // Glowing HD rooftop oil lantern in dawn/dusk/sunset
      if (
        pl.oneWay &&
        pl.w >= 76 &&
        (stage.timeOfDay === 'dawn' || stage.timeOfDay === 'dusk' || stage.timeOfDay === 'sunset')
      ) {
        const fx = x + w - 26;
        const fy = y;
        const flick = 0.22 + Math.sin(time * 11 + pl.x) * 0.05;
        ctx.fillStyle = `rgba(255, 190, 82, ${flick})`;
        ctx.beginPath();
        ctx.arc(fx, fy - 14, 24, 0, Math.PI * 2);
        ctx.fill();
        drawHdAnchored(ctx, 'props', HD_PROP_RECTS.lantern_standing, fx, fy + 2, 26);
      }
    }

    // Visual straps on low solid non-wood barriers
    if (!pl.oneWay && pl.h <= 30) {
      ctx.fillStyle = 'rgba(42, 26, 14, 0.55)';
      ctx.fillRect(x + 4, y + 14, w - 8, 4);
      ctx.fillRect(x + 4, y + h - 14, w - 8, 4);
    }
  }

  private drawClimbable(ctx: CanvasRenderingContext2D, c: ClimbableDef): void {
    const x = Math.round(c.x * S);
    const y = Math.round(c.y * S);
    const w = Math.round(c.w * S);
    const h = Math.round(c.h * S);

    if (c.kind === 'sycamore') {
      // Rich gnarled climbable Sycamore bark footholds
      ctx.fillStyle = '#4B2B16';
      ctx.fillRect(x + 3, y, w - 6, h);
      ctx.fillStyle = '#6E4528';
      ctx.fillRect(x + 7, y, w - 16, h);
      for (let ry = y + 16; ry < y + h - 10; ry += 28) {
        ctx.fillStyle = '#A87446';
        ctx.fillRect(x + 8, ry, 16, 5);
        ctx.fillStyle = '#4A8232';
        ctx.fillRect((ry / 28) % 2 === 0 ? x - 2 : x + w - 8, ry - 2, 9, 8);
      }
      return;
    }

    if (c.kind === 'masonry') {
      for (let ry = y + 8; ry < y + h - 6; ry += 24) {
        const offset = ((ry / 24) % 2) * 8;
        ctx.fillStyle = 'rgba(26, 18, 12, 0.65)';
        ctx.fillRect(x + 3 + offset, ry + 5, 22, 6);
        ctx.fillStyle = '#F0DCBA';
        ctx.fillRect(x + 2 + offset, ry, 22, 7);
        ctx.fillStyle = '#B89A6E';
        ctx.fillRect(x + 2 + offset, ry + 5, 22, 2);
      }
      return;
    }

    // HD Wooden Ladder or Vine Trellis tiled seamlessly vertically
    const ladderRect = c.kind === 'trellis' ? HD_TILE_RECTS.vine_ladder : HD_TILE_RECTS.wood_ladder;
    const segH = 96;
    for (let ly = y; ly < y + h; ly += segH) {
      const lh = Math.min(segH, y + h - ly);
      const ok = drawHdRect(ctx, 'tileset', ladderRect, x - 2, ly, w + 4, lh);
      if (!ok) {
        ctx.fillStyle = '#59361B';
        ctx.fillRect(x + 3, ly, 5, lh);
        ctx.fillRect(x + w - 8, ly, 5, lh);
      }
    }
  }

  private drawAwning(
    ctx: CanvasRenderingContext2D,
    aw: AwningDef,
    state: GameRuntime
  ): void {
    const x = Math.round(aw.x * S);
    const nearBounce =
      state.player.bounceFlash > 0 &&
      Math.abs(state.player.x - (aw.x + aw.w * 0.5)) < aw.w;
    const squish = nearBounce ? Math.round(Math.sin(state.player.bounceFlash * 26) * 7) : 0;
    const y = Math.round(aw.y * S) + Math.max(0, squish);
    const w = Math.round(aw.w * S);

    const stage = getActiveStage(state);
    const poleH = Math.max(0, Math.round((stage.groundY - aw.y) * S));

    // Support poles extending all the way down to street level
    ctx.fillStyle = '#4B2E19';
    ctx.fillRect(x + 6, y + 18, 6, Math.max(0, poleH - 18));
    ctx.fillRect(x + w - 12, y + 18, 6, Math.max(0, poleH - 18));
    ctx.fillStyle = '#7C502E';
    ctx.fillRect(x + 7, y + 18, 2, Math.max(0, poleH - 18));
    ctx.fillRect(x + w - 11, y + 18, 2, Math.max(0, poleH - 18));

    // Draw 32-bit HD crimson-ochre striped bouncy market awning
    const awningRect = aw.w >= 32 ? HD_PROP_RECTS.awning_wide : HD_PROP_RECTS.awning_compact;
    const drawH = Math.min(Math.max(46, Math.round(w * 0.68)), Math.max(46, poleH));
    const ok = drawHdRect(ctx, 'props', awningRect, x - 4, y - 4, w + 8, drawH);

    // Subtle accent trim for teal or gold awning variants
    if (ok && aw.color !== 'crimson') {
      ctx.fillStyle = aw.color === 'teal' ? 'rgba(42, 184, 178, 0.45)' : 'rgba(245, 204, 78, 0.42)';
      ctx.fillRect(x + 2, y + 1, w - 4, 5);
    }

    if (!ok) {
      ctx.fillStyle = aw.color === 'teal' ? '#1F7A7A' : aw.color === 'gold' ? '#C98A24' : '#B82E2E';
      ctx.fillRect(x, y, w, 18);
    }

    // Subtle upward spring shimmer indicator
    if (!nearBounce) {
      ctx.fillStyle = 'rgba(255, 245, 210, 0.5)';
      ctx.fillRect(x + Math.floor(w / 2) - 8, y - 5, 16, 3);
    }
  }

  private drawHideSpot(
    ctx: CanvasRenderingContext2D,
    h: HideSpotDef,
    isInside: boolean,
    isNearby: boolean,
    time: number
  ): void {
    const x = Math.round(h.x * S);
    const y = Math.round(h.y * S);

    if (isNearby || isInside) {
      const pulse = 0.55 + 0.35 * Math.sin(time * 6);
      ctx.save();
      ctx.strokeStyle = isInside
        ? `rgba(116, 224, 152, ${pulse})`
        : `rgba(247, 214, 120, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 32, y - 52, 64, 52);
      ctx.restore();
    }

    let drew = false;
    if (h.kind === 'jars') {
      const a1 = drawHdAnchored(ctx, 'props', HD_PROP_RECTS.amphora_upright, x - 12, y + 2, 46);
      const a2 = drawHdAnchored(ctx, 'props', HD_PROP_RECTS.amphora_tilted, x + 15, y + 2, 40);
      drew = a1 || a2;
    } else if (h.kind === 'hay') {
      drew = drawHdAnchored(ctx, 'props', HD_PROP_RECTS.wicker_basket, x, y + 2, 46);
    } else if (h.kind === 'stall') {
      const stallRect =
        Math.floor(h.x) % 3 === 0
          ? HD_TILE_RECTS.market_stall_2
          : Math.floor(h.x) % 3 === 1
          ? HD_TILE_RECTS.market_stall_1
          : HD_TILE_RECTS.market_stall_0;
      drew = drawHdAnchored(ctx, 'tileset', stallRect, x, y + 2, 54);
    } else {
      drew = drawHdAnchored(ctx, 'tileset', HD_TILE_RECTS.alcove_niche, x, y + 2, 54);
    }

    if (!drew) {
      ctx.fillStyle = '#8F462A';
      ctx.fillRect(x - 24, y - 42, 48, 42);
    }

    // Peeking glowing eyes when Zaqueu is hidden inside
    if (isInside) {
      ctx.fillStyle = '#FFF5D6';
      ctx.fillRect(x - 8, y - 26, 5, 3);
      ctx.fillRect(x + 3, y - 26, 5, 3);
    }
  }

  private drawCheckpoint(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    reached: boolean,
    time: number
  ): void {
    const cx = Math.round(x * S);
    const cy = Math.round(y * S);
    ctx.fillStyle = '#5C3A1E';
    ctx.fillRect(cx - 3, cy - 66, 6, 66);
    const wave = reached ? Math.round(Math.sin(time * 6) * 3) : 0;
    const drew = drawHdRect(
      ctx,
      'tileset',
      reached ? HD_TILE_RECTS.banner_teal : HD_TILE_RECTS.banner_brown,
      cx + 3,
      cy - 64 + wave,
      26,
      40
    );
    if (!drew) {
      ctx.fillStyle = reached ? '#69C982' : '#B89456';
      ctx.fillRect(cx + 3, cy - 63 + wave, 30, 18);
    }
    if (reached) {
      const glow = 0.3 + 0.2 * Math.sin(time * 5);
      ctx.fillStyle = `rgba(116, 224, 152, ${glow})`;
      ctx.beginPath();
      ctx.arc(cx + 12, cy - 48, 22, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawCityGate(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number
  ): void {
    const gx = Math.round(x * S);
    const gy = Math.round(y * S);

    // Warm golden open archway glow behind the stone arch
    const glow = 0.68 + 0.22 * Math.sin(time * 3.5);
    ctx.fillStyle = `rgba(255, 224, 148, ${glow})`;
    ctx.fillRect(gx - 28, gy - 84, 56, 84);
    ctx.fillStyle = 'rgba(255, 248, 220, 0.88)';
    ctx.fillRect(gx - 16, gy - 72, 32, 72);

    const drew = drawHdAnchored(ctx, 'tileset', HD_TILE_RECTS.arch_ornate, gx, gy + 2, 108);
    if (!drew) {
      ctx.fillStyle = '#8F7657';
      ctx.fillRect(gx - 42, gy - 96, 84, 96);
    }

    // Subtle floating golden arrow above gate
    const bob = Math.round(Math.sin(time * 4) * 5);
    ctx.fillStyle = '#FFE49E';
    ctx.beginPath();
    ctx.moveTo(gx - 10, gy - 128 + bob);
    ctx.lineTo(gx + 10, gy - 128 + bob);
    ctx.lineTo(gx, gy - 116 + bob);
    ctx.closePath();
    ctx.fill();
  }

  private drawJerichoCrowd(
    ctx: CanvasRenderingContext2D,
    stage: StageData,
    camX: number,
    time: number
  ): void {
    const startX = stage.hasJesus ? 930 : 220;
    const endX = stage.hasJesus ? 1110 : stage.worldW - 90;
    const robes = ['#5C4134', '#70523E', '#485449', '#6B3D38', '#7D6346'];

    for (let cx = startX; cx <= endX; cx += 13) {
      if (cx < camX - 16 || cx > camX + VW + 16) continue;
      if (stage.hasJesus && Math.abs(cx - 1134) < 26) continue;
      const idx = Math.floor(cx / 13);
      const bob = Math.round(Math.sin(time * 3.2 + idx * 1.3) * 2);
      const px = Math.round(cx * S);
      const py = Math.round(stage.groundY * S);
      ctx.fillStyle = robes[idx % robes.length];
      ctx.fillRect(px - 8, py - 30 + bob, 16, 30 - bob);
      ctx.fillStyle = idx % 2 === 0 ? '#D9C6A3' : '#B59B78';
      ctx.fillRect(px - 6, py - 42 + bob, 12, 12);
      if (idx % 4 === 0) {
        ctx.fillStyle = '#4B7D38';
        ctx.fillRect(px + 9, py - 54 + bob, 5, 22);
        ctx.fillRect(px + 6, py - 60 + bob, 11, 6);
      }
    }
  }

  private drawSycamoreBackdrop(
    ctx: CanvasRenderingContext2D,
    stage: StageData,
    time: number
  ): void {
    const tx = Math.round(1001 * S);
    const baseY = Math.round(stage.groundY * S);
    const sway = Math.round(Math.sin(time * 1.4) * 3);

    // Warm sunlit halo behind the majestic ancient Sycamore canopy
    const grad = ctx.createRadialGradient(tx + 24, baseY - 220, 20, tx + 24, baseY - 220, 200);
    grad.addColorStop(0, 'rgba(255, 224, 130, 0.25)');
    grad.addColorStop(1, 'rgba(255, 224, 130, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(tx + 24, baseY - 220, 200, 0, Math.PI * 2);
    ctx.fill();

    const drew = drawHdAnchored(
      ctx,
      'tileset',
      HD_TILE_RECTS.sycamore_tree,
      tx + 26 + sway,
      baseY + 12,
      366
    );
    if (!drew) {
      ctx.fillStyle = '#20451E';
      ctx.beginPath();
      ctx.arc(tx + 36, 138, 162, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawJesusAndSycamoreGoal(
    ctx: CanvasRenderingContext2D,
    stage: StageData,
    time: number
  ): void {
    const jx = Math.round(1142 * S);
    const jy = Math.round(stage.groundY * S);

    // Heavenly golden aura surrounding Jesus
    ctx.save();
    const grad = ctx.createRadialGradient(jx, jy - 34, 8, jx, jy - 34, 118);
    grad.addColorStop(0, 'rgba(255, 244, 196, 0.52)');
    grad.addColorStop(0.5, 'rgba(255, 214, 120, 0.22)');
    grad.addColorStop(1, 'rgba(255, 214, 120, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(jx, jy - 34, 118, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Soft ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(jx, jy, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 32-bit HD Jesus facing left toward Zacchaeus in the Sycamore
    const breathe = 1 + Math.sin(time * 2.2) * 0.015;
    const drewHd = drawHdAnchored(ctx, 'characters', HD_CHAR_RECTS.jesus, jx, jy + 2, 62, {
      flipX: true,
      scaleY: breathe,
    });
    if (!drewHd) {
      ctx.save();
      ctx.scale(S, S);
      drawSpriteFrame(ctx, 'kohelet', Math.floor(time * 2) % 2, 1142, stage.groundY, {
        flipX: true,
        scaleX: 1.05,
        scaleY: 1.08,
      });
      ctx.restore();
    }

    // Goal beacon on the top Sycamore branch
    const gx = Math.round(stage.goalX * S);
    const gy = Math.round(stage.goalY * S);
    const pulse = 0.45 + 0.35 * Math.sin(time * 4.5);
    ctx.fillStyle = `rgba(255, 234, 150, ${pulse})`;
    ctx.beginPath();
    ctx.arc(gx, gy - 24, 34, 0, Math.PI * 2);
    ctx.fill();

    const bob = Math.round(Math.sin(time * 4) * 5);
    ctx.fillStyle = '#FFF4C2';
    ctx.beginPath();
    ctx.moveTo(gx - 9, gy - 68 + bob);
    ctx.lineTo(gx + 9, gy - 68 + bob);
    ctx.lineTo(gx, gy - 56 + bob);
    ctx.closePath();
    ctx.fill();
  }

  private drawCoin(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number,
    seed: number
  ): void {
    const bob = Math.round(Math.sin(time * 4 + seed) * 4);
    const cx = Math.round(x * S);
    const cy = Math.round(y * S) + bob;
    const frameIdx = Math.floor(time * 9 + seed * 1.7) % HD_PROP_RECTS.coins.length;

    // Warm golden gleam behind coin
    ctx.fillStyle = 'rgba(255, 224, 120, 0.24)';
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.fill();

    const drew = drawHdAnchored(ctx, 'props', HD_PROP_RECTS.coins[frameIdx], cx, cy + 10, 21);
    if (!drew) {
      ctx.fillStyle = '#F5C953';
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawGuardCone(
    ctx: CanvasRenderingContext2D,
    g: GameRuntime['guards'][number],
    stage: StageData
  ): void {
    let maxDist = g.range;
    const eyeY = g.y - 9;
    for (let i = 0; i < stage.platforms.length; i++) {
      const p = stage.platforms[i];
      if (p.oneWay || p.kind === 'ground') continue;
      if (eyeY < p.y || eyeY > p.y + p.h) continue;
      if (g.dir === 1 && p.x > g.x) {
        maxDist = Math.min(maxDist, p.x - g.x);
      } else if (g.dir === -1 && p.x + p.w < g.x) {
        maxDist = Math.min(maxDist, g.x - (p.x + p.w));
      }
    }

    const startX = Math.round((g.x + g.dir * 4) * S);
    const endX = Math.round((g.x + g.dir * maxDist) * S);

    const fillColor =
      g.state === 'alert'
        ? 'rgba(225, 58, 52, 0.34)'
        : g.state === 'suspicious'
        ? 'rgba(240, 152, 54, 0.28)'
        : 'rgba(246, 210, 120, 0.16)';

    ctx.fillStyle = fillColor;
    ctx.beginPath();
    ctx.moveTo(startX, Math.round(eyeY * S));
    ctx.lineTo(endX, Math.round((g.y - 22) * S));
    ctx.lineTo(endX, Math.round(g.y * S));
    ctx.closePath();
    ctx.fill();
  }

  private drawArcherBeam(
    ctx: CanvasRenderingContext2D,
    a: GameRuntime['archers'][number]
  ): void {
    const fill = a.alerting ? 'rgba(230, 62, 52, 0.34)' : 'rgba(248, 206, 114, 0.20)';
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(Math.round(a.x * S), Math.round((a.y - 10) * S));
    ctx.lineTo(Math.round((a.beamX - a.radius) * S), Math.round(a.beamY * S));
    ctx.lineTo(Math.round((a.beamX + a.radius) * S), Math.round(a.beamY * S));
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = a.alerting ? 'rgba(245, 92, 82, 0.5)' : 'rgba(255, 224, 140, 0.36)';
    ctx.beginPath();
    ctx.ellipse(
      Math.round(a.beamX * S),
      Math.round(a.beamY * S),
      Math.round(a.radius * S),
      5,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  private drawRomanGuard(
    ctx: CanvasRenderingContext2D,
    g: GameRuntime['guards'][number],
    time: number
  ): void {
    const x = Math.round(g.x * S);
    const y = Math.round(g.y * S);

    // Crisp ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.beginPath();
    ctx.ellipse(x, y, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Choose 32-bit HD Roman Legionary pose + subtle stride bob
    const isMoving = g.state === 'patrol' || g.state === 'investigate' || g.state === 'alert';
    const bob = isMoving ? Math.abs(Math.sin(g.walkPhase * 1.4)) * -3 : Math.sin(time * 2.5) * -1;
    const rect =
      g.state === 'alert'
        ? Math.floor(g.walkPhase * 1.4) % 2 === 0
          ? HD_CHAR_RECTS.guard_chase1
          : HD_CHAR_RECTS.guard_chase2
        : g.state === 'suspicious' || g.state === 'investigate'
        ? HD_CHAR_RECTS.guard_suspicious
        : HD_CHAR_RECTS.guard_patrol;

    const drewHd = drawHdAnchored(ctx, 'characters', rect, x, y + 2 + bob, 60, {
      flipX: g.dir === -1,
    });
    if (!drewHd) {
      ctx.save();
      ctx.scale(S, S);
      drawSpriteFrame(ctx, 'guard', 0, g.x, g.y, { flipX: g.dir === -1 });
      ctx.restore();
    }

    // HD Suspicion / Alert / Investigate icons
    if (g.state === 'investigate' && g.suspicion < 0.35) {
      const ok = drawHdAnchored(ctx, 'props', HD_PROP_RECTS.icon_question, x, y - 64, 18);
      if (!ok) {
        ctx.font = 'bold 20px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#8BE9FD';
        ctx.fillText('?', x, y - 64);
      }
    } else if (g.suspicion > 0.12 || g.state === 'alert') {
      const iconRect = g.state === 'alert' ? HD_PROP_RECTS.icon_alert : HD_PROP_RECTS.icon_question;
      const ok = drawHdAnchored(ctx, 'props', iconRect, x, y - 66, 20);
      if (!ok) {
        ctx.font = 'bold 22px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = g.state === 'alert' ? '#FF5247' : '#F7C948';
        ctx.fillText(g.state === 'alert' ? '!' : '?', x, y - 66);
      }
      // Crisp suspicion progress meter
      ctx.fillStyle = 'rgba(0,0,0,0.68)';
      ctx.fillRect(x - 18, y - 63, 36, 5);
      ctx.fillStyle = g.state === 'alert' ? '#FF5247' : '#F7C948';
      ctx.fillRect(x - 18, y - 63, Math.round(36 * g.suspicion), 5);
    }
  }

  private drawWatchArcher(
    ctx: CanvasRenderingContext2D,
    a: GameRuntime['archers'][number],
    time: number
  ): void {
    const x = Math.round(a.x * S);
    const y = Math.round(a.y * S);
    const flip = a.beamX < a.x;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(x, y, 16, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    const rect = a.alerting
      ? HD_CHAR_RECTS.archer_2
      : Math.sin(time * 2.5 + a.x) > 0
      ? HD_CHAR_RECTS.archer_1
      : HD_CHAR_RECTS.archer_0;

    const drewHd = drawHdAnchored(ctx, 'characters', rect, x, y + 2, 56, { flipX: flip });
    if (!drewHd) {
      ctx.save();
      ctx.scale(S, S);
      drawSpriteFrame(ctx, 'archer', a.alerting ? 14 : 0, a.x, a.y, { flipX: flip });
      ctx.restore();
    }

    if (a.suspicion > 0.12) {
      const iconRect = a.alerting ? HD_PROP_RECTS.icon_alert : HD_PROP_RECTS.icon_question;
      drawHdAnchored(ctx, 'props', iconRect, x, y - 62, 18);
    }
  }

  private drawZacchaeus(ctx: CanvasRenderingContext2D, state: GameRuntime): void {
    const p = state.player;
    const x = Math.round(p.x * S);
    const y = Math.round(p.y * S);

    // Crisp ground shadow
    if (p.grounded) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.beginPath();
      ctx.ellipse(x, y, 15, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const isRolling = p.dashTimer > 0;
    const squashFactor = p.landSquash > 0 ? p.landSquash / 0.13 : 0;
    const stretchJump = !p.grounded && !p.climbing && Math.abs(p.vy) > 95 ? 0.08 : 0;

    // Select dedicated 32-bit HD Zacchaeus pose
    let rect: (typeof HD_CHAR_RECTS)[keyof typeof HD_CHAR_RECTS] = HD_CHAR_RECTS.zacchaeus_idle;
    let targetH = 50; // Nimble stature — slightly shorter than Roman legionaries (60px)
    let animBob = 0;
    let flip = p.facing === -1;

    if (p.throwAnim > 0) {
      rect = HD_CHAR_RECTS.zacchaeus_throw;
    } else if (p.climbing) {
      rect = HD_CHAR_RECTS.zacchaeus_climb;
      targetH = 53;
      flip = Math.floor(p.walkPhase * 1.4) % 2 === 1;
      animBob = Math.sin(p.walkPhase * 2.5) * -2;
    } else if (p.crouching || isRolling) {
      rect = HD_CHAR_RECTS.zacchaeus_crouch;
      targetH = 38;
    } else if (!p.grounded) {
      rect = HD_CHAR_RECTS.zacchaeus_jump;
      targetH = 50;
    } else if (Math.abs(p.vx) > 4) {
      rect = HD_CHAR_RECTS.zacchaeus_run;
      targetH = 49;
      animBob = Math.abs(Math.sin(p.walkPhase * 1.9)) * -4;
    } else {
      rect = HD_CHAR_RECTS.zacchaeus_idle;
      animBob = Math.sin(state.time * 2.6) * -1;
    }

    const scaleY = 1 - squashFactor * 0.15 + stretchJump;
    const scaleX = 1 + squashFactor * 0.15 - stretchJump * 0.5;

    // HD Dash wind trail & motion afterimage when rolling
    if (isRolling) {
      const dashIdx = Math.floor(state.time * 24) % HD_PROP_RECTS.dash.length;
      drawHdAnchored(ctx, 'props', HD_PROP_RECTS.dash[dashIdx], x - p.facing * 20, y - 4, 28, {
        flipX: p.facing === -1,
        alpha: 0.72,
      });
      drawHdAnchored(ctx, 'characters', rect, x - p.facing * 14, y + 2, targetH, {
        flipX: flip,
        scaleX,
        scaleY,
        alpha: 0.34,
      });
    }

    const drewHd = drawHdAnchored(ctx, 'characters', rect, x, y + 2 + animBob, targetH, {
      flipX: flip,
      scaleX,
      scaleY,
    });

    if (!drewHd) {
      ctx.save();
      ctx.scale(S, S);
      drawSpriteFrame(ctx, 'guer', 0, p.x, p.y, {
        flipX: p.facing === -1,
        scaleX: 0.95,
        scaleY: p.crouching ? 0.72 : 0.9,
      });
      ctx.restore();
    }
  }

  // =========================================================================
  // 6-PAGE BIBLICAL ENCOUNTER CUTSCENE (LUCAS 19:1-10 — 32-BIT HD)
  // =========================================================================
  private drawStoryScene(
    ctx: CanvasRenderingContext2D,
    scene: StorySceneKey,
    time: number,
    pageAge: number
  ): void {
    // 32-bit HD Jericho sunset panorama backdrop
    const drewBg = drawHdParallax(ctx, 180, -8, CW, CH);
    if (!drewBg) {
      const pal = SKY_PALETTES.sunset;
      ctx.fillStyle = pal.bands[0];
      ctx.fillRect(0, 0, CW, 78);
      ctx.fillStyle = pal.bands[1];
      ctx.fillRect(0, 78, CW, 84);
      ctx.fillStyle = pal.bands[2];
      ctx.fillRect(0, 162, CW, 108);
      ctx.fillStyle = pal.bands[3];
      ctx.fillRect(0, 270, CW, 210);
    }

    // Warm golden sunset haze
    const grade = ctx.createLinearGradient(0, 0, 0, CH);
    grade.addColorStop(0, 'rgba(30, 18, 48, 0.22)');
    grade.addColorStop(0.65, 'rgba(240, 152, 72, 0.12)');
    grade.addColorStop(1, 'rgba(18, 12, 8, 0.5)');
    ctx.fillStyle = grade;
    ctx.fillRect(0, 0, CW, CH);

    // Cobblestone Jericho street
    const groundY = 378;
    for (let tx = 0; tx < CW; tx += 54) {
      drawHdRect(
        ctx,
        'tileset',
        (tx / 54) % 2 === 0 ? HD_TILE_RECTS.cobble_road_0 : HD_TILE_RECTS.cobble_road_1,
        tx,
        groundY,
        54,
        54
      );
      drawHdRect(ctx, 'tileset', HD_TILE_RECTS.cobble_sub, tx, groundY + 54, 54, 54);
    }
    ctx.fillStyle = '#E8C58E';
    ctx.fillRect(0, groundY, CW, 4);

    if (
      scene === 'climb_tree' ||
      scene === 'jesus_stops' ||
      scene === 'calls_name' ||
      scene === 'descend_joy'
    ) {
      // Majestic 32-bit HD Sycamore tree on left
      drawHdAnchored(ctx, 'tileset', HD_TILE_RECTS.sycamore_tree, 210, groundY + 14, 340);

      // Gentle crowd silhouettes along the road
      for (let cx = 42; cx < 690; cx += 48) {
        if (cx > 372 && cx < 528) continue;
        ctx.fillStyle = cx % 96 === 0 ? '#5C4134' : '#4A362C';
        ctx.fillRect(cx - 9, groundY - 34, 18, 34);
        ctx.fillStyle = '#D9C6A3';
        ctx.fillRect(cx - 6, groundY - 46, 12, 12);
      }

      // Radiant HD Jesus looking up toward the Sycamore branch
      const jx = 452;
      const jy = groundY;
      const halo = 0.42 + 0.16 * Math.sin(time * 3);
      const grad = ctx.createRadialGradient(jx, jy - 44, 8, jx, jy - 44, 100);
      grad.addColorStop(0, `rgba(255, 242, 180, ${halo})`);
      grad.addColorStop(1, 'rgba(255, 242, 180, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(jx, jy - 44, 100, 0, Math.PI * 2);
      ctx.fill();

      drawHdAnchored(ctx, 'characters', HD_CHAR_RECTS.jesus, jx, jy + 2, 86, { flipX: true });

      // HD Zaqueu on the branch or descending joyfully
      if (scene === 'descend_joy') {
        const dropT = Math.min(1, pageAge * 0.9);
        const zx = Math.round(274 + dropT * 96);
        const zy = Math.round(212 + dropT * (groundY - 212));
        drawHdAnchored(
          ctx,
          'characters',
          dropT < 1 ? HD_CHAR_RECTS.zacchaeus_jump : HD_CHAR_RECTS.zacchaeus_idle,
          zx,
          zy + 2,
          72
        );
      } else {
        drawHdAnchored(ctx, 'characters', HD_CHAR_RECTS.zacchaeus_idle, 274, 214, 70);
      }

      // Warm golden beam of gaze between Jesus and Zaqueu
      if (scene === 'jesus_stops' || scene === 'calls_name') {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 240, 178, 0.58)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(432, 314);
        ctx.lineTo(286, 182);
        ctx.stroke();
        ctx.restore();
      }

      // Floating golden sycamore leaves
      for (let l = 0; l < 6; l++) {
        const lx = ((l * 112 + time * 24) % (CW + 40)) - 20;
        const ly = 70 + ((l * 54 + time * 18) % 260);
        drawHdAnchored(
          ctx,
          'props',
          HD_PROP_RECTS.leaves[l % HD_PROP_RECTS.leaves.length],
          lx,
          ly,
          16,
          { alpha: 0.85, rotation: Math.sin(time * 2 + l) * 0.6 }
        );
      }
    } else {
      // House of Zacchaeus courtyard (restitution & salvation)
      for (let ty = 156; ty < groundY; ty += 56) {
        for (let tx = 84; tx < 636; tx += 56) {
          drawHdRect(ctx, 'tileset', HD_TILE_RECTS.sandstone_wall, tx, ty, 56, 56);
        }
      }
      ctx.fillStyle = '#E8C58E';
      ctx.fillRect(72, 146, 576, 14);

      // Glowing arched hospitality doorway
      const glow = 0.6 + 0.16 * Math.sin(time * 3);
      ctx.fillStyle = `rgba(255, 224, 140, ${glow})`;
      ctx.fillRect(300, 226, 120, 152);
      drawHdAnchored(ctx, 'tileset', HD_TILE_RECTS.arch_ornate, 360, groundY + 4, 172);

      // Radiant light beam on final salvation page
      if (scene === 'salvation') {
        ctx.fillStyle = 'rgba(255, 242, 188, 0.28)';
        ctx.beginPath();
        ctx.moveTo(276, 0);
        ctx.lineTo(444, 0);
        ctx.lineTo(528, groundY);
        ctx.lineTo(192, groundY);
        ctx.closePath();
        ctx.fill();
      }

      // HD Jesus & Zaqueu together in peace
      drawHdAnchored(ctx, 'characters', HD_CHAR_RECTS.jesus, 322, groundY + 2, 86);
      drawHdAnchored(ctx, 'characters', HD_CHAR_RECTS.zacchaeus_idle, 404, groundY + 2, 72, {
        flipX: true,
      });

      // Spinning HD restitution denarius coins sparkling gently
      if (scene === 'restitution') {
        for (let i = 0; i < 4; i++) {
          const cx = 446 + i * 30;
          const cy = 336 + Math.round(Math.sin(time * 4 + i) * 6);
          const cf = Math.floor(time * 9 + i) % HD_PROP_RECTS.coins.length;
          drawHdAnchored(ctx, 'props', HD_PROP_RECTS.coins[cf], cx, cy, 24);
        }
      }
    }
  }
}
