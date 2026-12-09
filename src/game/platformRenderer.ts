import { CH, CW, JESUS_ENCOUNTER_PAGES, VH, VW } from './levels';
import { getActiveStage } from './platformEngine';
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

interface SkyPalette {
  bands: [string, string, string, string];
  sunColor: string;
  sunHalo: string;
  sunY: number;
  farHill: string;
  midCity: string;
  palm: string;
  tintOverlay: string;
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
    tintOverlay: 'rgba(229, 150, 92, 0.14)',
  },
  morning: {
    bands: ['#2E6499', '#5A92BE', '#9BC0D4', '#EBD8B5'],
    sunColor: '#FFF6CE',
    sunHalo: 'rgba(255, 236, 170, 0.25)',
    sunY: 42,
    farHill: '#8B7968',
    midCity: '#6D5B4B',
    palm: '#3F4B32',
    tintOverlay: 'rgba(235, 198, 134, 0.14)',
  },
  noon: {
    bands: ['#245E99', '#4A8BC2', '#8BBCE0', '#E8D9B7'],
    sunColor: '#FFFBE0',
    sunHalo: 'rgba(255, 248, 200, 0.26)',
    sunY: 26,
    farHill: '#9B8265',
    midCity: '#7A614A',
    palm: '#445430',
    tintOverlay: 'rgba(242, 206, 140, 0.18)',
  },
  afternoon: {
    bands: ['#35588A', '#737DA0', '#C79B74', '#F0C78A'],
    sunColor: '#FFE8A3',
    sunHalo: 'rgba(246, 186, 100, 0.28)',
    sunY: 46,
    farHill: '#7C5D4C',
    midCity: '#5E4438',
    palm: '#363B25',
    tintOverlay: 'rgba(235, 168, 96, 0.18)',
  },
  dusk: {
    bands: ['#151A30', '#312948', '#783F4D', '#CE7856'],
    sunColor: '#FFBA7A',
    sunHalo: 'rgba(224, 114, 72, 0.28)',
    sunY: 72,
    farHill: '#3B2838',
    midCity: '#2A1D2B',
    palm: '#1E1722',
    tintOverlay: 'rgba(182, 92, 68, 0.16)',
  },
  sunset: {
    bands: ['#281D3B', '#6A3248', '#BF5D44', '#F2B263'],
    sunColor: '#FFF0B3',
    sunHalo: 'rgba(248, 176, 86, 0.34)',
    sunY: 64,
    farHill: '#57333A',
    midCity: '#3E242B',
    palm: '#281A20',
    tintOverlay: 'rgba(240, 152, 74, 0.2)',
  },
};

export class PlatformRenderer {
  private buf: HTMLCanvasElement;
  private bctx: CanvasRenderingContext2D;

  constructor() {
    this.buf = document.createElement('canvas');
    this.buf.width = VW;
    this.buf.height = VH;
    const ctx = this.buf.getContext('2d');
    if (!ctx) throw new Error('Failed to create offscreen 2D context');
    ctx.imageSmoothingEnabled = false;
    this.bctx = ctx;
    ensureSpritesLoaded();
    ensureTilesetsLoaded();
  }

  public render(targetCanvas: HTMLCanvasElement, state: GameRuntime): void {
    const out = targetCanvas.getContext('2d');
    if (!out) return;
    ensureSpritesLoaded();
    ensureTilesetsLoaded();

    const ctx = this.bctx;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, VW, VH);

    if (state.mode === 'STORY') {
      const page = JESUS_ENCOUNTER_PAGES[state.storyIndex] ?? JESUS_ENCOUNTER_PAGES[0];
      this.drawStoryScene(ctx, page.scene, state.time, state.storyPageAge);
    } else {
      this.drawWorldScene(ctx, state);
    }

    // Crisp 3x integer blit to 720x480
    out.imageSmoothingEnabled = false;
    out.clearRect(0, 0, CW, CH);
    out.drawImage(this.buf, 0, 0, VW, VH, 0, 0, CW, CH);
  }

  // =========================================================================
  // WORLD RENDERER
  // =========================================================================
  private drawWorldScene(ctx: CanvasRenderingContext2D, state: GameRuntime): void {
    const stage = getActiveStage(state);
    const pal = SKY_PALETTES[stage.timeOfDay];

    // Subtle screen shake when caught
    let shakeX = 0;
    let shakeY = 0;
    if (state.shakeTimer > 0 && !state.reduceMotion) {
      shakeX = Math.round((Math.random() - 0.5) * 4);
      shakeY = Math.round((Math.random() - 0.5) * 3);
    }

    const camX = Math.round(state.camX) + shakeX;
    const camY = Math.round(state.camY) + shakeY;

    // 1. Sky & Sun
    this.drawSkyAndParallax(ctx, stage, pal, camX, camY, state.time);

    ctx.save();
    ctx.translate(-camX, -camY);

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

    // 5. Bouncy Market Awnings (Aladdin SNES)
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

    // 10. Drachma Coins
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

    // 12. Roman Soldiers
    for (let i = 0; i < state.guards.length; i++) {
      const g = state.guards[i];
      if (g.x < camX - 24 || g.x > camX + VW + 24) continue;
      this.drawRomanGuard(ctx, g);
    }

    // 13. Watchtower Archers
    for (let i = 0; i < state.archers.length; i++) {
      const a = state.archers[i];
      if (a.x < camX - 24 || a.x > camX + VW + 24) continue;
      this.drawWatchArcher(ctx, a);
    }

    // 14. Zaqueu (Player)
    if (!state.player.hiddenIn) {
      this.drawZacchaeus(ctx, state);
    }

    // 14b. Distraction Stones & Expanding Sound Ripples
    for (let i = 0; i < state.ripples.length; i++) {
      const r = state.ripples[i];
      const t = r.age / r.maxAge;
      const rad = Math.max(2, Math.round(r.radius * t));
      ctx.save();
      ctx.strokeStyle = `rgba(139, 233, 253, ${Math.max(0, 0.85 * (1 - t))})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(Math.round(r.x), Math.round(r.y - 1), rad, Math.max(1, Math.round(rad * 0.35)), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < state.stones.length; i++) {
      const st = state.stones[i];
      const sx = Math.round(st.x);
      const sy = Math.round(st.y);
      ctx.fillStyle = 'rgba(255, 240, 200, 0.35)';
      ctx.fillRect(sx - Math.sign(st.vx) * 2, sy, 2, 2);
      ctx.fillStyle = '#574C41';
      ctx.fillRect(sx - 2, sy - 2, 4, 4);
      ctx.fillStyle = '#E0D4C0';
      ctx.fillRect(sx - 1, sy - 2, 2, 2);
    }

    // 14c. Action Particles (dust puffs, straw scatter, gold sparkles)
    for (let i = 0; i < state.particles.length; i++) {
      const pt = state.particles[i];
      const alpha = Math.max(0, 1 - pt.age / pt.maxAge);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      ctx.restore();
    }

    // 14d. Ambient drifting Jericho dust motes (or golden Sycamore leaves on Stage 12)
    if (!state.reduceMotion) {
      const isSycamore = stage.goalKind === 'sycamore';
      ctx.fillStyle = isSycamore ? 'rgba(255, 226, 138, 0.55)' : 'rgba(255, 236, 194, 0.28)';
      for (let m = 0; m < 10; m++) {
        const mx = camX + ((m * 37 + state.time * (isSycamore ? 10 : 6)) % (VW + 16)) - 8;
        const my =
          camY +
          24 +
          ((m * 29 + Math.sin(state.time * 1.4 + m) * 10 + (isSycamore ? state.time * 5 : 0)) %
            (VH - 34));
        ctx.fillRect(Math.round(mx), Math.round(my), isSycamore && m % 2 === 0 ? 2 : 1, 1);
      }
    }

    // 15. Floating Pops (+1, IMPULSO!, MARCO)
    for (let i = 0; i < state.pops.length; i++) {
      const pop = state.pops[i];
      const alpha = Math.max(0, 1 - pop.age / pop.maxAge);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 6px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#140F0B';
      ctx.fillText(pop.text, Math.round(pop.x) + 1, Math.round(pop.y) + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
      ctx.restore();
    }

    ctx.restore();

    // 16. Caught crimson vignette
    if (state.caughtTimer > 0) {
      ctx.fillStyle = `rgba(180, 32, 32, ${Math.min(0.42, state.caughtTimer * 0.5)})`;
      ctx.fillRect(0, 0, VW, VH);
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
    // 4-band pixel sky gradient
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

    // Faint evening stars at dusk / dawn
    if (stage.timeOfDay === 'dawn' || stage.timeOfDay === 'dusk') {
      ctx.fillStyle = 'rgba(255, 244, 214, 0.55)';
      const stars = [
        [24, 14],
        [68, 22],
        [118, 11],
        [164, 19],
        [208, 12],
        [142, 28],
      ];
      for (const [sx, sy] of stars) {
        const twinkle = Math.sin(time * 2.4 + sx) > 0 ? 1 : 0.45;
        ctx.globalAlpha = twinkle;
        ctx.fillRect(sx, sy, 1, 1);
      }
      ctx.globalAlpha = 1;
    }

    // Glowing Judean Sun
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

    // Distant soaring desert birds
    ctx.fillStyle = pal.midCity;
    for (let b = 0; b < 3; b++) {
      const bx = Math.round(((b * 78 + time * (8 + b * 2)) % (VW + 30)) - 15);
      const by = Math.round(22 + b * 12 + Math.sin(time * 2.2 + b) * 3);
      const wing = Math.sin(time * 7 + b * 2) > 0 ? -1 : 1;
      ctx.fillRect(bx - 2, by + wing, 2, 1);
      ctx.fillRect(bx, by, 2, 1);
      ctx.fillRect(bx + 2, by + wing, 2, 1);
    }

    // Far Judean desert hills (0.12x parallax)
    const hillShift = Math.floor(camX * 0.12) % 120;
    const hillBase = 128 - Math.round(camY * 0.2);
    ctx.fillStyle = pal.farHill;
    for (let rx = -hillShift - 120; rx < VW + 120; rx += 120) {
      ctx.beginPath();
      ctx.moveTo(rx, VH);
      ctx.lineTo(rx, hillBase - 14);
      ctx.lineTo(rx + 28, hillBase - 28);
      ctx.lineTo(rx + 64, hillBase - 16);
      ctx.lineTo(rx + 96, hillBase - 32);
      ctx.lineTo(rx + 120, hillBase - 14);
      ctx.lineTo(rx + 120, VH);
      ctx.closePath();
      ctx.fill();
    }

    // Midground Jericho skyline domes, towers & date palms (0.28x parallax)
    const cityShift = Math.floor(camX * 0.28) % 160;
    const cityBase = 142 - Math.round(camY * 0.38);
    ctx.fillStyle = pal.midCity;
    for (let cx = -cityShift - 160; cx < VW + 160; cx += 160) {
      // Domed Judean house
      ctx.fillRect(cx + 8, cityBase - 26, 26, 36);
      ctx.beginPath();
      ctx.arc(cx + 21, cityBase - 26, 10, Math.PI, 0);
      ctx.fill();
      // Watchtower
      ctx.fillRect(cx + 46, cityBase - 40, 16, 50);
      ctx.fillRect(cx + 44, cityBase - 42, 4, 3);
      ctx.fillRect(cx + 52, cityBase - 42, 4, 3);
      ctx.fillRect(cx + 60, cityBase - 42, 4, 3);
      // Low terrace houses
      ctx.fillRect(cx + 78, cityBase - 20, 34, 30);
      ctx.fillRect(cx + 118, cityBase - 32, 22, 42);
      ctx.beginPath();
      ctx.arc(cx + 129, cityBase - 32, 8, Math.PI, 0);
      ctx.fill();

      // Date Palms (Jericho — Cidade das Palmeiras)
      this.drawSilhouettePalm(ctx, cx + 38, cityBase, pal.palm, time, cx);
      this.drawSilhouettePalm(ctx, cx + 112, cityBase, pal.palm, time, cx + 7);
      this.drawSilhouettePalm(ctx, cx + 150, cityBase, pal.palm, time, cx + 13);
    }
  }

  private drawSilhouettePalm(
    ctx: CanvasRenderingContext2D,
    x: number,
    baseY: number,
    color: string,
    time: number,
    seed: number
  ): void {
    const sway = Math.sin(time * 1.4 + seed) * 1.2;
    ctx.fillStyle = color;
    // Slightly curved trunk
    ctx.fillRect(Math.round(x), baseY - 26, 2, 26);
    ctx.fillRect(Math.round(x + 1), baseY - 34, 2, 10);
    const tx = Math.round(x + 2 + sway);
    const ty = baseY - 34;
    // Fronds
    ctx.fillRect(tx - 9, ty - 2, 18, 2);
    ctx.fillRect(tx - 11, ty, 5, 2);
    ctx.fillRect(tx + 7, ty, 5, 2);
    ctx.fillRect(tx - 7, ty - 5, 14, 2);
    ctx.fillRect(tx - 4, ty - 7, 8, 2);
  }

  private drawPlatform(
    ctx: CanvasRenderingContext2D,
    pl: PlatformDef,
    stage: StageData,
    pal: SkyPalette,
    time: number
  ): void {
    const x = Math.round(pl.x);
    const y = Math.round(pl.y);
    const w = Math.round(pl.w);
    const h = Math.round(pl.h);

    if (pl.kind === 'ground') {
      // Road pavers using Shattered Pixel Dungeon tiles_city / tiles_prison + warm desert glaze
      for (let tx = x; tx < x + w; tx += 16) {
        const col = (tx / 16) % 3 === 0 ? 6 : 0;
        const ok = drawEnvTile(ctx, 'city', col, 0, tx, y, 16, 16);
        if (!ok) {
          ctx.fillStyle = '#8F7355';
          ctx.fillRect(tx, y, 16, 16);
        }
        drawEnvTile(ctx, 'caves', 0, 0, tx, y + 16, 16, 16);
      }
      // Warm sandstone wash + sunlit curb edge
      ctx.fillStyle = 'rgba(182, 128, 72, 0.34)';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#D9B684';
      ctx.fillRect(x, y, w, 2);
      ctx.fillStyle = '#523B26';
      ctx.fillRect(x, y + 2, w, 1);
      return;
    }

    if (pl.kind === 'branch') {
      // Sturdy Sycamore branch
      ctx.fillStyle = '#4B2E1A';
      ctx.fillRect(x, y + 1, w, 6);
      ctx.fillStyle = '#6B4326';
      ctx.fillRect(x + 1, y + 1, w - 2, 3);
      // Leaf clusters hanging & resting on branch
      ctx.fillStyle = '#2F5C2A';
      for (let lx = x - 2; lx < x + w; lx += 10) {
        ctx.fillRect(lx, y - 3, 8, 4);
      }
      ctx.fillStyle = '#528A3D';
      for (let lx = x; lx < x + w - 4; lx += 12) {
        ctx.fillRect(lx, y - 4, 6, 2);
      }
      return;
    }

    if (pl.kind === 'balcony') {
      // Wooden timber scaffold / balcony
      ctx.fillStyle = '#5E3A1E';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#9C693B';
      ctx.fillRect(x, y, w, 3);
      // Brackets underneath
      ctx.fillStyle = '#442814';
      ctx.fillRect(x + 4, y + h, 3, 6);
      ctx.fillRect(x + w - 7, y + h, 3, 6);
      // Subtle railing posts
      ctx.fillStyle = '#7C4E29';
      for (let rx = x + 3; rx < x + w - 2; rx += 12) {
        ctx.fillRect(rx, y - 4, 2, 4);
      }
      ctx.fillRect(x + 2, y - 5, w - 4, 1);
      return;
    }

    if (pl.kind === 'arch') {
      // Aqueduct support pillars dropping down to street (visual only so player walks under!)
      const pillarH = Math.max(0, stage.groundY - (y + h));
      if (pillarH > 0) {
        const leftP = x + 4;
        const rightP = x + w - 14;
        ctx.fillStyle = 'rgba(132, 114, 92, 0.72)';
        ctx.fillRect(leftP, y + h, 10, pillarH);
        ctx.fillRect(rightP, y + h, 10, pillarH);
        ctx.fillStyle = 'rgba(220, 198, 162, 0.45)';
        ctx.fillRect(leftP, y + h, 2, pillarH);
        ctx.fillRect(rightP, y + h, 2, pillarH);
        // Arch curve shadow
        ctx.fillStyle = 'rgba(42, 30, 22, 0.42)';
        ctx.fillRect(leftP + 10, y + h, 4, 5);
        ctx.fillRect(rightP - 4, y + h, 4, 5);
      }

      // Aqueduct top deck tiled with city limestone
      for (let tx = x; tx < x + w; tx += 16) {
        const tw = Math.min(16, x + w - tx);
        const ok = drawEnvTile(ctx, 'city', 0, 5, tx, y, tw, Math.min(16, h));
        if (!ok) {
          ctx.fillStyle = '#C7B597';
          ctx.fillRect(tx, y, tw, h);
        }
      }
      ctx.fillStyle = 'rgba(218, 194, 154, 0.45)';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#EADAC0';
      ctx.fillRect(x, y, w, 2);
      ctx.fillStyle = '#6E5B45';
      ctx.fillRect(x, y + h - 2, w, 2);
      return;
    }

    // Standard Building / Solid Crate Wall
    const tileset =
      pl.tint === 'limestone' ? 'city' : pl.tint === 'wood' ? 'prison' : 'prison';
    const tileCol = pl.tint === 'wood' ? 1 : 0;
    const tileRow = pl.tint === 'wood' ? 4 : 5;

    for (let ty = y; ty < y + h; ty += 16) {
      const th = Math.min(16, y + h - ty);
      for (let tx = x; tx < x + w; tx += 16) {
        const tw = Math.min(16, x + w - tx);
        const ok = drawEnvTile(ctx, tileset, tileCol, tileRow, tx, ty, tw, th);
        if (!ok) {
          ctx.fillStyle = '#A8825E';
          ctx.fillRect(tx, ty, tw, th);
        }
      }
    }

    // Warm Judean tint glaze (differentiates pass-through background houses vs solid street walls!)
    const glazeMap = {
      sandstone: pl.oneWay ? 'rgba(196, 152, 98, 0.46)' : 'rgba(164, 118, 68, 0.52)',
      terracotta: pl.oneWay ? 'rgba(176, 98, 66, 0.48)' : 'rgba(148, 72, 46, 0.56)',
      limestone: pl.oneWay ? 'rgba(204, 190, 162, 0.36)' : 'rgba(170, 156, 130, 0.48)',
      wood: 'rgba(130, 78, 36, 0.55)',
    };
    ctx.fillStyle = glazeMap[pl.tint ?? 'sandstone'];
    ctx.fillRect(x, y, w, h);

    // Subtle atmospheric dusk/sunset wash
    ctx.fillStyle = pal.tintOverlay;
    ctx.fillRect(x, y, w, h);

    // Rooftop ledge highlight (very clear platform readability!)
    ctx.fillStyle = pl.oneWay ? '#EED7AE' : '#D4B07A';
    ctx.fillRect(x, y, w, 3);
    ctx.fillStyle = '#523A24';
    ctx.fillRect(x, y + 3, w, 1);

    // Side edges
    ctx.fillStyle = 'rgba(34, 22, 14, 0.45)';
    ctx.fillRect(x, y, 1, h);
    ctx.fillRect(x + w - 1, y, 1, h);

    // Architectural details for tall houses: arched windows & doorways
    if (h >= 38 && w >= 54) {
      ctx.fillStyle = '#2B1F19';
      const winCount = Math.max(1, Math.floor((w - 20) / 30));
      const spacing = w / (winCount + 1);
      for (let i = 1; i <= winCount; i++) {
        const wx = Math.round(x + spacing * i - 4);
        const wy = y + 12;
        ctx.fillRect(wx, wy, 8, 10);
        // Warm interior candle glow in dusk/sunset/dawn
        if (
          stage.timeOfDay === 'dusk' ||
          stage.timeOfDay === 'sunset' ||
          stage.timeOfDay === 'dawn'
        ) {
          ctx.fillStyle = 'rgba(248, 194, 102, 0.45)';
          ctx.fillRect(wx + 2, wy + 2, 4, 6);
          ctx.fillStyle = '#2B1F19';
        }
        // Small sill
        ctx.fillStyle = '#C9A878';
        ctx.fillRect(wx - 1, wy + 10, 10, 2);
        ctx.fillStyle = '#2B1F19';
      }

      // Fluttering Roman / Jericho cloth banner on larger buildings
      if (w >= 82) {
        const bx = x + 7;
        const by = y + 8;
        const sway = Math.round(Math.sin(time * 3.2 + x * 0.05));
        const isRoman = pl.tint === 'limestone';
        ctx.fillStyle = '#52341D';
        ctx.fillRect(bx - 1, by - 1, 8, 2);
        ctx.fillStyle = isRoman ? '#9E2626' : '#266E6E';
        ctx.fillRect(bx, by + 1, 6, 12);
        ctx.fillRect(bx + sway, by + 13, 6, 4);
        ctx.fillStyle = '#E8C268';
        ctx.fillRect(bx + 1, by + 3, 4, 2);
        ctx.fillRect(bx + 2, by + 7, 2, 3);
      }

      // Flickering warm rooftop brazier in dawn/dusk/sunset
      if (
        pl.oneWay &&
        w >= 76 &&
        (stage.timeOfDay === 'dawn' || stage.timeOfDay === 'dusk' || stage.timeOfDay === 'sunset')
      ) {
        const fx = x + w - 10;
        const fy = y;
        const flick = Math.sin(time * 13 + x) > 0 ? 1 : 0;
        ctx.fillStyle = '#4A3A30';
        ctx.fillRect(fx - 2, fy - 4, 5, 4);
        ctx.fillStyle = 'rgba(255, 176, 72, 0.24)';
        ctx.beginPath();
        ctx.arc(fx, fy - 7, 9 + flick, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FF9C3B';
        ctx.fillRect(fx - 1, fy - 7 - flick, 3, 3 + flick);
        ctx.fillStyle = '#FFF0A8';
        ctx.fillRect(fx, fy - 6, 1, 2);
      }
    }

    // Solid obstacle crate straps for low barriers so players know they block passage
    if (!pl.oneWay && h <= 30) {
      ctx.fillStyle = '#3C2615';
      ctx.fillRect(x + 2, y + 6, w - 4, 2);
      ctx.fillRect(x + 2, y + h - 6, w - 4, 2);
    }
  }

  private drawClimbable(ctx: CanvasRenderingContext2D, c: ClimbableDef): void {
    const x = Math.round(c.x);
    const y = Math.round(c.y);
    const w = Math.round(c.w);
    const h = Math.round(c.h);

    if (c.kind === 'sycamore') {
      // Rich gnarled Sycamore bark with clear climbable knot footholds
      ctx.fillStyle = '#52321C';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#6E462A';
      ctx.fillRect(x + 2, y, w - 5, h);
      ctx.fillStyle = '#361E10';
      ctx.fillRect(x + w - 3, y, 3, h);
      // Bark notches & footholds
      for (let ry = y + 6; ry < y + h - 4; ry += 10) {
        ctx.fillStyle = '#8F603B';
        ctx.fillRect(x + 3, ry, 5, 2);
        ctx.fillStyle = '#3A5E28';
        if ((ry / 10) % 2 === 0) {
          ctx.fillRect(x - 2, ry - 1, 3, 3);
        } else {
          ctx.fillRect(x + w - 1, ry - 1, 3, 3);
        }
      }
      return;
    }

    if (c.kind === 'masonry') {
      // Assassin's Creed protruding limestone handholds!
      for (let ry = y + 3; ry < y + h - 2; ry += 8) {
        const offset = ((ry / 8) % 2) * 3;
        ctx.fillStyle = '#2F241A';
        ctx.fillRect(x + 1 + offset, ry + 2, 7, 2);
        ctx.fillStyle = '#EAD6B3';
        ctx.fillRect(x + 1 + offset, ry, 7, 3);
      }
      return;
    }

    if (c.kind === 'trellis') {
      // Wooden lattice trellis with green Judean vines
      ctx.fillStyle = '#5C381D';
      ctx.fillRect(x + 1, y, 2, h);
      ctx.fillRect(x + w - 3, y, 2, h);
      ctx.fillStyle = '#8C5B32';
      for (let ry = y + 3; ry < y + h - 2; ry += 7) {
        ctx.fillRect(x + 1, ry, w - 2, 2);
      }
      // Small vine leaves
      ctx.fillStyle = '#4B7B35';
      for (let ry = y + 5; ry < y + h - 6; ry += 14) {
        ctx.fillRect(x, ry, 3, 3);
        ctx.fillRect(x + w - 3, ry + 5, 3, 3);
      }
      return;
    }

    // Wooden Ladder
    ctx.fillStyle = '#59361B';
    ctx.fillRect(x + 1, y, 2, h);
    ctx.fillRect(x + w - 3, y, 2, h);
    ctx.fillStyle = '#B07D4B';
    for (let ry = y + 3; ry < y + h - 2; ry += 7) {
      ctx.fillRect(x + 2, ry, w - 4, 2);
    }
  }

  private drawAwning(
    ctx: CanvasRenderingContext2D,
    aw: AwningDef,
    state: GameRuntime
  ): void {
    const x = Math.round(aw.x);
    const nearBounce =
      state.player.bounceFlash > 0 &&
      Math.abs(state.player.x - (aw.x + aw.w * 0.5)) < aw.w;
    const squish = nearBounce ? Math.round(Math.sin(state.player.bounceFlash * 26) * 2.5) : 0;
    const y = Math.round(aw.y) + Math.max(0, squish);
    const w = Math.round(aw.w);

    const primary =
      aw.color === 'crimson'
        ? '#B82E2E'
        : aw.color === 'gold'
        ? '#C98A24'
        : '#1F7A7A';
    const highlight =
      aw.color === 'crimson'
        ? '#E3564B'
        : aw.color === 'gold'
        ? '#F2C15A'
        : '#44B5B0';

    // Support wooden poles down to street
    const stage = getActiveStage(state);
    const poleH = Math.max(0, stage.groundY - (y + 6));
    ctx.fillStyle = '#5C3A20';
    ctx.fillRect(x + 2, y + 6, 2, poleH);
    ctx.fillRect(x + w - 4, y + 6, 2, poleH);

    // Striped canopy (Aladdin SNES iconic bouncy awnings!)
    const stripeW = 5;
    for (let sx = 0; sx < w; sx += stripeW) {
      const sw = Math.min(stripeW, w - sx);
      const isMain = Math.floor(sx / stripeW) % 2 === 0;
      ctx.fillStyle = isMain ? primary : '#F2E5C6';
      ctx.fillRect(x + sx, y, sw, 6);
      ctx.fillStyle = isMain ? highlight : '#FFF8E6';
      ctx.fillRect(x + sx, y, sw, 2);
      // Scalloped hanging fringe
      ctx.fillStyle = isMain ? '#781C1C' : '#CBB891';
      ctx.fillRect(x + sx + 1, y + 6, Math.max(1, sw - 2), 2);
    }

    // Subtle upward spring shimmer indicator
    if (!nearBounce) {
      ctx.fillStyle = 'rgba(255, 245, 210, 0.35)';
      ctx.fillRect(x + Math.floor(w / 2) - 2, y - 2, 4, 1);
    }
  }

  private drawHideSpot(
    ctx: CanvasRenderingContext2D,
    h: HideSpotDef,
    isInside: boolean,
    isNearby: boolean,
    time: number
  ): void {
    const x = Math.round(h.x);
    const y = Math.round(h.y);

    if (isNearby || isInside) {
      const pulse = 0.55 + 0.35 * Math.sin(time * 6);
      ctx.strokeStyle = isInside
        ? `rgba(116, 224, 152, ${pulse})`
        : `rgba(247, 214, 120, ${pulse})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(x - 10.5, y - 16.5, 21, 16);
    }

    if (h.kind === 'hay') {
      // Golden Assassin's Creed haystack
      ctx.fillStyle = '#996D26';
      ctx.fillRect(x - 9, y - 11, 18, 11);
      ctx.fillStyle = '#C99738';
      ctx.fillRect(x - 8, y - 13, 16, 10);
      ctx.fillStyle = '#EBC263';
      ctx.fillRect(x - 6, y - 14, 12, 4);
      // Loose straw flecks
      ctx.fillStyle = '#734F18';
      ctx.fillRect(x - 5, y - 7, 4, 1);
      ctx.fillRect(x + 2, y - 5, 4, 1);
      ctx.fillRect(x - 2, y - 10, 5, 1);
    } else if (h.kind === 'jars') {
      // Terracotta Jericho amphorae
      ctx.fillStyle = '#8F462A';
      ctx.fillRect(x - 8, y - 11, 7, 11);
      ctx.fillRect(x + 1, y - 13, 8, 13);
      ctx.fillStyle = '#BD643E';
      ctx.fillRect(x - 7, y - 10, 4, 8);
      ctx.fillRect(x + 2, y - 12, 5, 10);
      ctx.fillStyle = '#522414';
      ctx.fillRect(x - 6, y - 12, 3, 2);
      ctx.fillRect(x + 3, y - 14, 4, 2);
    } else if (h.kind === 'stall') {
      // Draped merchant cloth stall
      ctx.fillStyle = '#4B2E1E';
      ctx.fillRect(x - 9, y - 15, 2, 15);
      ctx.fillRect(x + 7, y - 15, 2, 15);
      ctx.fillStyle = '#7B3438';
      ctx.fillRect(x - 9, y - 16, 18, 5);
      ctx.fillStyle = '#331D22';
      ctx.fillRect(x - 7, y - 11, 14, 11);
      ctx.fillStyle = '#A84B4A';
      ctx.fillRect(x - 8, y - 11, 3, 10);
      ctx.fillRect(x + 5, y - 11, 3, 10);
    } else {
      // Dark stone alcove archway
      ctx.fillStyle = '#6B5A48';
      ctx.fillRect(x - 9, y - 16, 18, 16);
      ctx.fillStyle = '#1C1410';
      ctx.fillRect(x - 6, y - 13, 12, 13);
      ctx.fillStyle = '#B89E7A';
      ctx.fillRect(x - 9, y - 16, 18, 2);
    }

    // Peeking eyes when Zaqueu is hidden inside!
    if (isInside) {
      ctx.fillStyle = '#FFF5D6';
      ctx.fillRect(x - 3, y - 9, 2, 1);
      ctx.fillRect(x + 1, y - 9, 2, 1);
    }
  }

  private drawCheckpoint(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    reached: boolean,
    time: number
  ): void {
    const cx = Math.round(x);
    const cy = Math.round(y);
    ctx.fillStyle = '#5C3A1E';
    ctx.fillRect(cx - 1, cy - 22, 2, 22);
    const wave = reached ? Math.round(Math.sin(time * 6) * 1.2) : 0;
    ctx.fillStyle = reached ? '#69C982' : '#B89456';
    ctx.fillRect(cx + 1, cy - 21 + wave, 10, 6);
    ctx.fillStyle = reached ? '#C8F7D2' : '#E8CF96';
    ctx.fillRect(cx + 1, cy - 21 + wave, 10, 2);
  }

  private drawCityGate(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number
  ): void {
    const gx = Math.round(x);
    const gy = Math.round(y);

    // Monumental Jericho Stone Arch
    ctx.fillStyle = '#8F7657';
    ctx.fillRect(gx - 14, gy - 32, 28, 32);
    ctx.fillStyle = '#C9AD82';
    ctx.fillRect(gx - 14, gy - 32, 28, 4);
    ctx.fillRect(gx - 15, gy - 35, 6, 3);
    ctx.fillRect(gx - 3, gy - 35, 6, 3);
    ctx.fillRect(gx + 9, gy - 35, 6, 3);

    // Warm golden open archway leading to next district
    const glow = 0.72 + 0.22 * Math.sin(time * 3.5);
    ctx.fillStyle = `rgba(255, 224, 148, ${glow})`;
    ctx.fillRect(gx - 7, gy - 22, 14, 22);
    ctx.fillStyle = 'rgba(255, 248, 220, 0.9)';
    ctx.fillRect(gx - 4, gy - 19, 8, 19);

    // Subtle floating arrow above gate
    const bob = Math.round(Math.sin(time * 4) * 2);
    ctx.fillStyle = '#FFE49E';
    ctx.fillRect(gx - 3, gy - 43 + bob, 6, 2);
    ctx.fillRect(gx - 2, gy - 41 + bob, 4, 2);
    ctx.fillRect(gx - 1, gy - 39 + bob, 2, 1);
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
      // Leave space right around Jesus
      if (stage.hasJesus && Math.abs(cx - 1134) < 26) continue;
      const idx = Math.floor(cx / 13);
      const bob = Math.round(Math.sin(time * 3.2 + idx * 1.3) * 0.7);
      const y = stage.groundY;
      ctx.fillStyle = robes[idx % robes.length];
      ctx.fillRect(cx - 3, y - 10 + bob, 6, 10 - bob);
      // Headscarf / keffiyeh
      ctx.fillStyle = idx % 2 === 0 ? '#D9C6A3' : '#B59B78';
      ctx.fillRect(cx - 2, y - 14 + bob, 4, 4);
      // Occasional raised palm branch
      if (idx % 4 === 0) {
        ctx.fillStyle = '#4B7D38';
        ctx.fillRect(cx + 3, y - 18 + bob, 2, 7);
        ctx.fillRect(cx + 2, y - 20 + bob, 4, 2);
      }
    }
  }

  private drawSycamoreBackdrop(
    ctx: CanvasRenderingContext2D,
    stage: StageData,
    time: number
  ): void {
    const tx = 1001;
    const baseY = stage.groundY;

    // Massive spreading roots
    ctx.fillStyle = '#4A2D18';
    ctx.fillRect(tx - 16, baseY - 12, 34, 12);
    ctx.fillStyle = '#633E24';
    ctx.fillRect(tx - 11, baseY - 18, 24, 18);

    // Rich sprawling green Sycamore canopy
    const sway = Math.round(Math.sin(time * 1.5) * 1);
    ctx.fillStyle = '#20451E';
    ctx.beginPath();
    ctx.arc(tx + 12 + sway, 46, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(tx - 24 + sway, 68, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(tx + 48 + sway, 62, 42, 0, Math.PI * 2);
    ctx.fill();

    // Sunlit warm olive-gold foliage highlights
    ctx.fillStyle = '#3B702D';
    ctx.beginPath();
    ctx.arc(tx + 8 + sway, 38, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(tx + 42 + sway, 52, 30, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#5C963E';
    ctx.beginPath();
    ctx.arc(tx + 18 + sway, 30, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawJesusAndSycamoreGoal(
    ctx: CanvasRenderingContext2D,
    stage: StageData,
    time: number
  ): void {
    const jx = 1142;
    const jy = stage.groundY;

    // Soft heavenly golden rays descending toward Jesus & the Sycamore
    ctx.save();
    const grad = ctx.createRadialGradient(jx, jy - 12, 2, jx, jy - 12, 42);
    grad.addColorStop(0, 'rgba(255, 244, 196, 0.55)');
    grad.addColorStop(0.5, 'rgba(255, 214, 120, 0.22)');
    grad.addColorStop(1, 'rgba(255, 214, 120, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(jx, jy - 12, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Draw Jesus using bundled robed figure sprite facing left toward the Sycamore tree
    const frame = Math.floor(time * 2) % 2;
    const drew = drawSpriteFrame(ctx, 'kohelet', frame, jx, jy, {
      flipX: true,
      scaleX: 1.05,
      scaleY: 1.08,
    });
    if (!drew) {
      ctx.fillStyle = '#F7F1E1';
      ctx.fillRect(jx - 4, jy - 15, 8, 15);
      ctx.fillStyle = '#D9B189';
      ctx.fillRect(jx - 3, jy - 19, 6, 4);
    }
    // Warm sunlit white mantle & subtle golden halo ring
    ctx.fillStyle = 'rgba(255, 250, 232, 0.72)';
    ctx.fillRect(jx - 3, jy - 10, 6, 7);
    ctx.fillStyle = '#FFE89E';
    ctx.fillRect(jx - 3, jy - 19, 6, 1);

    // Goal beacon on the top Sycamore branch (where Zaqueu climbs to see Jesus!)
    const gx = Math.round(stage.goalX);
    const gy = Math.round(stage.goalY);
    const pulse = 0.5 + 0.4 * Math.sin(time * 4.5);
    ctx.fillStyle = `rgba(255, 234, 150, ${pulse})`;
    ctx.beginPath();
    ctx.arc(gx, gy - 8, 12, 0, Math.PI * 2);
    ctx.fill();

    const bob = Math.round(Math.sin(time * 4) * 2);
    ctx.fillStyle = '#FFF4C2';
    ctx.fillRect(gx - 3, gy - 23 + bob, 6, 2);
    ctx.fillRect(gx - 2, gy - 21 + bob, 4, 2);
    ctx.fillRect(gx - 1, gy - 19 + bob, 2, 1);
  }

  private drawCoin(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number,
    seed: number
  ): void {
    const bob = Math.round(Math.sin(time * 4 + seed) * 1.5);
    const spin = Math.abs(Math.cos(time * 5 + seed));
    const w = Math.max(2, Math.round(5 * spin));
    const cx = Math.round(x);
    const cy = Math.round(y) + bob;

    ctx.fillStyle = '#8F6218';
    ctx.fillRect(cx - Math.floor(w / 2) - 1, cy - 3, w + 2, 6);
    ctx.fillStyle = '#F5C953';
    ctx.fillRect(cx - Math.floor(w / 2), cy - 2, w, 4);
    ctx.fillStyle = '#FFF3B8';
    ctx.fillRect(cx - Math.floor(w / 2), cy - 2, Math.max(1, Math.floor(w / 2)), 2);
  }

  private drawGuardCone(
    ctx: CanvasRenderingContext2D,
    g: GameRuntime['guards'][number],
    stage: StageData
  ): void {
    // Raycast against solid walls to clip cone realistically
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

    const startX = Math.round(g.x + g.dir * 4);
    const endX = Math.round(g.x + g.dir * maxDist);

    const fillColor =
      g.state === 'alert'
        ? 'rgba(225, 58, 52, 0.34)'
        : g.state === 'suspicious'
        ? 'rgba(240, 152, 54, 0.30)'
        : 'rgba(246, 210, 120, 0.16)';

    ctx.fillStyle = fillColor;
    ctx.beginPath();
    ctx.moveTo(startX, eyeY);
    ctx.lineTo(endX, g.y - 22);
    ctx.lineTo(endX, g.y);
    ctx.closePath();
    ctx.fill();
  }

  private drawArcherBeam(
    ctx: CanvasRenderingContext2D,
    a: GameRuntime['archers'][number]
  ): void {
    const fill = a.alerting
      ? 'rgba(230, 62, 52, 0.34)'
      : 'rgba(248, 206, 114, 0.20)';
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(Math.round(a.x), Math.round(a.y - 10));
    ctx.lineTo(Math.round(a.beamX - a.radius), Math.round(a.beamY));
    ctx.lineTo(Math.round(a.beamX + a.radius), Math.round(a.beamY));
    ctx.closePath();
    ctx.fill();

    // Ground spotlight ellipse
    ctx.fillStyle = a.alerting
      ? 'rgba(245, 92, 82, 0.48)'
      : 'rgba(255, 224, 140, 0.34)';
    ctx.fillRect(
      Math.round(a.beamX - a.radius),
      Math.round(a.beamY - 2),
      Math.round(a.radius * 2),
      3
    );
  }

  private drawRomanGuard(
    ctx: CanvasRenderingContext2D,
    g: GameRuntime['guards'][number]
  ): void {
    const x = Math.round(g.x);
    const y = Math.round(g.y);

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.fillRect(x - 5, y - 1, 10, 2);

    let frame = 0;
    if (g.state === 'alert') {
      frame = 8 + (Math.floor(g.walkPhase) % 3);
    } else if (g.state === 'patrol' || g.state === 'investigate') {
      frame = 2 + (Math.floor(g.walkPhase) % 6);
    } else {
      frame = 0;
    }

    const drew = drawSpriteFrame(ctx, 'guard', frame, x, y, {
      flipX: g.dir === -1,
    });
    if (!drew) {
      ctx.fillStyle = '#9C312C';
      ctx.fillRect(x - 4, y - 14, 8, 14);
    }

    // Distinct Roman Legionnaire crimson helmet crest (galea), scutum shield & spear
    ctx.fillStyle = '#D42A2A';
    ctx.fillRect(x - 3, y - 17, 6, 2);
    ctx.fillStyle = '#F2C14E';
    ctx.fillRect(x - 2, y - 15, 4, 1);

    // Red & gold Roman scutum shield
    const shieldX = g.dir === 1 ? x - 5 : x + 2;
    ctx.fillStyle = '#9C1E1E';
    ctx.fillRect(shieldX, y - 10, 3, 7);
    ctx.fillStyle = '#E8BE5A';
    ctx.fillRect(shieldX + 1, y - 8, 1, 3);

    // Spear held forward
    ctx.fillStyle = '#7C532E';
    ctx.fillRect(x + g.dir * 5, y - 14, 1, 13);
    ctx.fillStyle = '#DCE4EC';
    ctx.fillRect(x + g.dir * 5, y - 17, 1, 3);

    // Suspicion / Alert / Investigate indicator
    if (g.state === 'investigate' && g.suspicion < 0.35) {
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#140F0B';
      ctx.fillText('?', x + 1, y - 20);
      ctx.fillStyle = '#8BE9FD';
      ctx.fillText('?', x, y - 21);
    } else if (g.suspicion > 0.12 || g.state === 'alert') {
      const icon = g.state === 'alert' ? '!' : '?';
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#140F0B';
      ctx.fillText(icon, x + 1, y - 20);
      ctx.fillStyle = g.state === 'alert' ? '#FF5247' : '#F7C948';
      ctx.fillText(icon, x, y - 21);

      // Tiny bar
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(x - 6, y - 19, 12, 2);
      ctx.fillStyle = g.state === 'alert' ? '#FF5247' : '#F7C948';
      ctx.fillRect(x - 6, y - 19, Math.round(12 * g.suspicion), 2);
    }
  }

  private drawWatchArcher(
    ctx: CanvasRenderingContext2D,
    a: GameRuntime['archers'][number]
  ): void {
    const x = Math.round(a.x);
    const y = Math.round(a.y);
    const flip = a.beamX < a.x;
    const frame = a.alerting ? 14 : 0;

    const drew = drawSpriteFrame(ctx, 'archer', frame, x, y, { flipX: flip });
    if (!drew) {
      ctx.fillStyle = '#7A2D2D';
      ctx.fillRect(x - 4, y - 14, 8, 14);
    }
    // Crimson Roman sentry crest
    ctx.fillStyle = '#D42A2A';
    ctx.fillRect(x - 2, y - 16, 4, 2);

    if (a.suspicion > 0.12) {
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = a.alerting ? '#FF5247' : '#F7C948';
      ctx.fillText(a.alerting ? '!' : '?', x, y - 19);
    }
  }

  private drawZacchaeus(ctx: CanvasRenderingContext2D, state: GameRuntime): void {
    const p = state.player;
    const x = Math.round(p.x);
    const y = Math.round(p.y);

    // Ground shadow
    if (p.grounded) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.fillRect(x - 4, y - 1, 8, 2);
    }

    let frame = 0;
    if (p.climbing) {
      frame = 2 + (Math.floor(p.walkPhase) % 4);
    } else if (!p.grounded) {
      frame = p.vy < 0 ? 4 : 6;
    } else if (Math.abs(p.vx) > 4) {
      frame = 2 + (Math.floor(p.walkPhase) % 6);
    } else {
      frame = Math.floor(state.time * 2.2) % 2;
    }

    // Zaqueu is "de pequena estatura" -> nimble 0.90 height scale + juicy squash-and-stretch
    const isRolling = p.dashTimer > 0;
    const squashFactor = p.landSquash > 0 ? p.landSquash / 0.13 : 0;
    const stretchJump = !p.grounded && !p.climbing && Math.abs(p.vy) > 95 ? 0.08 : 0;
    const baseY = p.crouching || isRolling ? 0.72 : 0.9;
    const baseX = p.crouching || isRolling ? 1.12 : 0.95;
    const scaleY = baseY - squashFactor * 0.14 + stretchJump;
    const scaleX = baseX + squashFactor * 0.14 - stretchJump * 0.5;

    if (isRolling) {
      drawSpriteFrame(ctx, 'guer', frame, x - p.facing * 5, y, {
        flipX: p.facing === -1,
        scaleX,
        scaleY,
        alpha: 0.35,
      });
    }

    const drew = drawSpriteFrame(ctx, 'guer', frame, x, y, {
      flipX: p.facing === -1,
      scaleX,
      scaleY,
    });
    if (!drew) {
      ctx.fillStyle = '#B87A40';
      ctx.fillRect(x - 4, y - 12, 8, 12);
    }

    // Flowing Judean gold sash & fluttering scarf tail (Aladdin SNES silhouette polish!)
    const sashY = y - (p.crouching || isRolling ? 6 : 8);
    ctx.fillStyle = '#F2C96B';
    ctx.fillRect(x - 2, sashY, 4, 2);

    const movingFast = Math.abs(p.vx) > 25 || !p.grounded || isRolling;
    const flutter = Math.round(Math.sin(state.time * (movingFast ? 18 : 5)) * 1);
    const tailLen = isRolling ? 6 : movingFast ? 4 : 2;
    ctx.fillStyle = '#D99E38';
    ctx.fillRect(
      p.facing === 1 ? x - 2 - tailLen : x + 2,
      sashY + (p.vy < -20 ? 1 : 0) + flutter,
      tailLen,
      2
    );

    // Quick stone-throw arm flash
    if (p.throwAnim > 0) {
      ctx.fillStyle = '#F2D2A9';
      ctx.fillRect(x + p.facing * 5, sashY - 2, 2, 2);
    }
  }

  // =========================================================================
  // 6-PAGE BIBLICAL ENCOUNTER CUTSCENE (LUCAS 19:1-10)
  // =========================================================================
  private drawStoryScene(
    ctx: CanvasRenderingContext2D,
    scene: StorySceneKey,
    time: number,
    pageAge: number
  ): void {
    const pal = SKY_PALETTES.sunset;
    // Warm golden Jericho sunset sky
    ctx.fillStyle = pal.bands[0];
    ctx.fillRect(0, 0, VW, 26);
    ctx.fillStyle = pal.bands[1];
    ctx.fillRect(0, 26, VW, 28);
    ctx.fillStyle = pal.bands[2];
    ctx.fillRect(0, 54, VW, 36);
    ctx.fillStyle = pal.bands[3];
    ctx.fillRect(0, 90, VW, 70);

    // Sun glow
    ctx.fillStyle = 'rgba(255, 224, 134, 0.35)';
    ctx.beginPath();
    ctx.arc(178, 56, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF3C4';
    ctx.beginPath();
    ctx.arc(178, 56, 12, 0, Math.PI * 2);
    ctx.fill();

    // Ground street
    ctx.fillStyle = '#8F6A47';
    ctx.fillRect(0, 126, VW, 34);
    ctx.fillStyle = '#C9A272';
    ctx.fillRect(0, 126, VW, 3);

    // Giant Sycamore tree on left side for tree scenes
    if (
      scene === 'climb_tree' ||
      scene === 'jesus_stops' ||
      scene === 'calls_name' ||
      scene === 'descend_joy'
    ) {
      // Foliage
      ctx.fillStyle = '#20451E';
      ctx.beginPath();
      ctx.arc(62, 42, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3B702D';
      ctx.beginPath();
      ctx.arc(76, 36, 32, 0, Math.PI * 2);
      ctx.fill();

      // Trunk & overhanging branch
      ctx.fillStyle = '#52321C';
      ctx.fillRect(46, 48, 16, 78);
      ctx.fillStyle = '#6E462A';
      ctx.fillRect(49, 48, 8, 78);
      ctx.fillRect(58, 66, 54, 7);

      // Crowd along the bottom road
      for (let cx = 14; cx < 230; cx += 16) {
        if (cx > 124 && cx < 176) continue;
        ctx.fillStyle = cx % 32 === 0 ? '#5C4134' : '#4A362C';
        ctx.fillRect(cx - 3, 114, 6, 12);
        ctx.fillStyle = '#D9C6A3';
        ctx.fillRect(cx - 2, 110, 4, 4);
      }

      // Radiant Jesus looking up at the branch
      const jx = 150;
      const jy = 126;
      const halo = 0.4 + 0.18 * Math.sin(time * 3);
      ctx.fillStyle = `rgba(255, 238, 168, ${halo})`;
      ctx.beginPath();
      ctx.arc(jx, jy - 12, 28, 0, Math.PI * 2);
      ctx.fill();
      drawSpriteFrame(ctx, 'kohelet', 0, jx, jy, {
        flipX: true,
        scaleX: 1.3,
        scaleY: 1.35,
      });

      // Zaqueu position by scene
      if (scene === 'descend_joy') {
        const dropT = Math.min(1, pageAge * 0.9);
        const zx = Math.round(92 + dropT * 30);
        const zy = Math.round(66 + dropT * 60);
        drawSpriteFrame(ctx, 'guer', dropT < 1 ? 4 : 0, zx, zy, {
          scaleX: 1.15,
          scaleY: 1.05,
        });
      } else {
        drawSpriteFrame(ctx, 'guer', 0, 92, 66, {
          scaleX: 1.15,
          scaleY: 1.05,
        });
      }

      // Warm beam of gaze between Jesus and Zaqueu
      if (scene === 'jesus_stops' || scene === 'calls_name') {
        ctx.strokeStyle = 'rgba(255, 240, 178, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(144, 108);
        ctx.lineTo(96, 58);
        ctx.stroke();
      }
    } else {
      // House of Zacchaeus courtyard (restitution & salvation)
      ctx.fillStyle = '#9E7852';
      ctx.fillRect(28, 54, 184, 72);
      ctx.fillStyle = '#D6B688';
      ctx.fillRect(24, 50, 192, 6);
      // Warm arched doorway glowing with hospitality
      ctx.fillStyle = '#2B1B12';
      ctx.fillRect(98, 76, 44, 50);
      const glow = 0.55 + 0.15 * Math.sin(time * 3);
      ctx.fillStyle = `rgba(255, 224, 140, ${glow})`;
      ctx.fillRect(102, 80, 36, 46);

      // Radiant light beam on final salvation page
      if (scene === 'salvation') {
        ctx.fillStyle = 'rgba(255, 242, 188, 0.28)';
        ctx.beginPath();
        ctx.moveTo(92, 0);
        ctx.lineTo(148, 0);
        ctx.lineTo(176, 126);
        ctx.lineTo(64, 126);
        ctx.closePath();
        ctx.fill();
      }

      // Jesus & Zaqueu together in peace
      drawSpriteFrame(ctx, 'kohelet', 0, 108, 126, {
        scaleX: 1.3,
        scaleY: 1.35,
      });
      drawSpriteFrame(ctx, 'guer', 0, 134, 126, {
        flipX: true,
        scaleX: 1.15,
        scaleY: 1.05,
      });

      // Restitution coins sparkling gently
      if (scene === 'restitution') {
        for (let i = 0; i < 4; i++) {
          const cx = 148 + i * 10;
          const cy = 112 + Math.round(Math.sin(time * 4 + i) * 2);
          ctx.fillStyle = '#F5C953';
          ctx.fillRect(cx, cy, 4, 4);
        }
      }
    }
  }
}
