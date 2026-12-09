import { gameAudio } from './audio';
import { JESUS_ENCOUNTER_PAGES, saveStageClear, STAGES, VH, VW } from './levels';
import type {
  ArcherRuntime,
  ClimbableDef,
  GameRuntime,
  GuardRuntime,
  HideSpotDef,
  HudSnapshot,
  InputState,
  PlatformDef,
  StageData,
  StealthState,
} from './types';

export interface StepEvents {
  bounced?: boolean;
  checkpoint?: boolean;
  caught?: boolean;
  stageCleared?: boolean;
  storyStarted?: boolean;
  coinCollected?: boolean;
  stoneLanded?: boolean;
  dashed?: boolean;
}

const RUN_SPEED = 78;
const CROUCH_SPEED = 38;
const DASH_SPEED = 162;
const CLIMB_UP_SPEED = 56;
const CLIMB_DOWN_SPEED = 64;
const GRAVITY = 470;
const STONE_GRAVITY = 430;
const MAX_FALL = 235;
const JUMP_VY = -182;
const PLAYER_HALF_W = 4.5;
const STAND_H = 13;
const CROUCH_H = 9;

export function createInputState(): InputState {
  return {
    up: false,
    down: false,
    left: false,
    right: false,
    crouch: false,
    padUp: false,
    padDown: false,
    padLeft: false,
    padRight: false,
    padCrouch: false,
    gpUp: false,
    gpDown: false,
    gpLeft: false,
    gpRight: false,
    gpCrouch: false,
    lookX: 0,
    lookY: 0,
    jumpQueued: false,
    jumpHeld: false,
    actQueued: false,
    throwQueued: false,
    dashQueued: false,
  };
}

function makeGuards(stage: StageData): GuardRuntime[] {
  return stage.guards.map((g) => ({
    ...g,
    x: g.startDir === 1 ? g.x0 : g.x1,
    y: g.y,
    dir: g.startDir,
    state: 'patrol',
    pauseTimer: 0,
    suspicion: 0,
    alertTimer: 0,
    investigateX: null,
    investigateTimer: 0,
    walkPhase: 0,
    sawPlayer: false,
  }));
}

function makeArchers(stage: StageData): ArcherRuntime[] {
  return stage.archers.map((a) => ({
    ...a,
    beamX: (a.minX + a.maxX) * 0.5,
    suspicion: 0,
    alerting: false,
  }));
}

export function createInitialRuntime(reduceMotion = false): GameRuntime {
  const stage = STAGES[0];
  return {
    mode: 'TITLE',
    stageIndex: 0,
    time: 0,
    elapsed: 0,
    camX: 0,
    camY: 0,
    checkpointReached: false,
    caughtCount: 0,
    caughtTimer: 0,
    player: {
      x: stage.spawnX,
      y: stage.spawnY,
      vx: 0,
      vy: 0,
      facing: 1,
      grounded: true,
      climbing: false,
      crouching: false,
      coyoteTimer: 0,
      jumpBuffer: 0,
      hiddenIn: null,
      nearbyHide: null,
      walkPhase: 0,
      stepTimer: 0,
      bounceFlash: 0,
      dashTimer: 0,
      dashCooldown: 0,
      stoneCooldown: 0,
      landSquash: 0,
      throwAnim: 0,
      stealthState: 'VISIBLE',
    },
    guards: makeGuards(stage),
    archers: makeArchers(stage),
    stones: [],
    ripples: [],
    particles: [],
    collectedCoins: new Set<string>(),
    seenTips: new Set<string>(),
    pops: [],
    bannerText: null,
    bannerKind: 'tip',
    bannerTimer: 0,
    storyIndex: 0,
    storyPageAge: 0,
    reduceMotion,
    showTips: true,
    difficulty: 'normal',
    shakeTimer: 0,
  };
}

export function applyRuntimeSettings(
  state: GameRuntime,
  opts: {
    reduceMotion: boolean;
    showTips: boolean;
    difficulty: 'story' | 'normal' | 'master';
  }
): void {
  state.reduceMotion = opts.reduceMotion;
  state.showTips = opts.showTips;
  state.difficulty = opts.difficulty;
  if (!opts.showTips && state.bannerKind === 'tip') {
    state.bannerText = null;
    state.bannerTimer = 0;
  }
}

export function getActiveStage(state: GameRuntime): StageData {
  return STAGES[Math.max(0, Math.min(STAGES.length - 1, state.stageIndex))];
}

export function loadStage(state: GameRuntime, stageIndex: number, startPlaying = true): void {
  const clamped = Math.max(0, Math.min(STAGES.length - 1, stageIndex));
  state.stageIndex = clamped;
  const stage = STAGES[clamped];

  state.mode = startPlaying ? 'PLAYING' : state.mode;
  state.elapsed = 0;
  state.checkpointReached = false;
  state.caughtCount = 0;
  state.caughtTimer = 0;
  state.collectedCoins = new Set<string>();
  state.seenTips = new Set<string>();
  state.stones = [];
  state.ripples = [];
  state.particles = [];
  state.pops = [];
  state.storyIndex = 0;
  state.storyPageAge = 0;
  state.shakeTimer = 0;

  state.player = {
    x: stage.spawnX,
    y: stage.spawnY,
    vx: 0,
    vy: 0,
    facing: 1,
    grounded: true,
    climbing: false,
    crouching: false,
    coyoteTimer: 0,
    jumpBuffer: 0,
    hiddenIn: null,
    nearbyHide: null,
    walkPhase: 0,
    stepTimer: 0,
    bounceFlash: 0,
    dashTimer: 0,
    dashCooldown: 0,
    stoneCooldown: 0,
    landSquash: 0,
    throwAnim: 0,
    stealthState: 'VISIBLE',
  };

  state.guards = makeGuards(stage);
  state.archers = makeArchers(stage);
  state.camX = Math.max(0, Math.min(stage.worldW - VW, stage.spawnX - VW * 0.3));
  state.camY = 0;

  if (state.showTips && stage.tips.length > 0 && stage.tips[0].x <= stage.spawnX + 24) {
    state.seenTips.add(stage.tips[0].id);
    state.bannerText = stage.tips[0].text;
    state.bannerKind = 'tip';
    state.bannerTimer = 5.2;
  } else {
    state.bannerText = `${stage.title} · ${stage.subtitle}`;
    state.bannerKind = 'scripture';
    state.bannerTimer = 3.8;
  }
}

export function respawnAtCheckpoint(state: GameRuntime): void {
  const stage = getActiveStage(state);
  const spawnX =
    state.checkpointReached && stage.checkpointX != null ? stage.checkpointX : stage.spawnX;
  const spawnY =
    state.checkpointReached && stage.checkpointY != null ? stage.checkpointY : stage.spawnY;

  state.caughtTimer = 0;
  state.stones = [];
  state.ripples = [];
  state.particles = [];
  state.player.x = spawnX;
  state.player.y = spawnY;
  state.player.vx = 0;
  state.player.vy = 0;
  state.player.facing = 1;
  state.player.grounded = true;
  state.player.climbing = false;
  state.player.crouching = false;
  state.player.hiddenIn = null;
  state.player.coyoteTimer = 0;
  state.player.jumpBuffer = 0;
  state.player.dashTimer = 0;
  state.player.dashCooldown = 0;
  state.player.stoneCooldown = 0;
  state.player.landSquash = 0;
  state.player.throwAnim = 0;
  state.player.stealthState = 'VISIBLE';

  state.guards = makeGuards(stage);
  state.archers = makeArchers(stage);
  state.camX = Math.max(0, Math.min(stage.worldW - VW, spawnX - VW * 0.3));
  state.camY = 0;
}

export function advanceStory(state: GameRuntime): void {
  if (state.mode !== 'STORY') return;
  if (state.storyIndex + 1 < JESUS_ENCOUNTER_PAGES.length) {
    state.storyIndex += 1;
    state.storyPageAge = 0;
    gameAudio.play('page');
  } else {
    state.mode = 'VICTORY';
    gameAudio.play('victory');
  }
}

function findOverlappingClimbable(
  stage: StageData,
  px: number,
  py: number
): ClimbableDef | null {
  for (let i = 0; i < stage.climbables.length; i++) {
    const c = stage.climbables[i];
    if (
      px >= c.x - 4 &&
      px <= c.x + c.w + 4 &&
      py >= c.y - 2 &&
      py <= c.y + c.h + 4
    ) {
      return c;
    }
  }
  return null;
}

function findNearbyHide(stage: StageData, px: number, py: number): HideSpotDef | null {
  let best: HideSpotDef | null = null;
  let bestDist = 18;
  for (let i = 0; i < stage.hides.length; i++) {
    const h = stage.hides[i];
    const dx = Math.abs(px - h.x);
    const dy = Math.abs(py - h.y);
    if (dx <= bestDist && dy <= 12) {
      bestDist = dx;
      best = h;
    }
  }
  return best;
}

function isSightBlockedBySolid(
  stage: StageData,
  xA: number,
  xB: number,
  eyeY: number
): boolean {
  const minX = Math.min(xA, xB);
  const maxX = Math.max(xA, xB);
  for (let i = 0; i < stage.platforms.length; i++) {
    const p = stage.platforms[i];
    if (p.oneWay || p.kind === 'ground') continue;
    if (p.x + p.w > minX && p.x < maxX && eyeY >= p.y && eyeY <= p.y + p.h) {
      return true;
    }
  }
  return false;
}

function spawnBurst(
  state: GameRuntime,
  x: number,
  y: number,
  count: number,
  color: string,
  opts?: { spreadX?: number; upSpeed?: number; gravity?: number; size?: number; life?: number }
): void {
  if (state.reduceMotion) return;
  const spreadX = opts?.spreadX ?? 34;
  const upSpeed = opts?.upSpeed ?? 42;
  const gravity = opts?.gravity ?? 150;
  const size = opts?.size ?? 2;
  const life = opts?.life ?? 0.35;

  for (let i = 0; i < count; i++) {
    if (state.particles.length >= 90) state.particles.shift();
    state.particles.push({
      x: x + (Math.random() - 0.5) * 4,
      y: y + (Math.random() - 0.5) * 2,
      vx: (Math.random() - 0.5) * spreadX * 2,
      vy: -Math.random() * upSpeed - 8,
      age: 0,
      maxAge: life * (0.7 + Math.random() * 0.5),
      size,
      color,
      gravity,
    });
  }
}

function resolveSolidHorizontal(
  platforms: PlatformDef[],
  px: number,
  py: number,
  halfW: number,
  height: number,
  prevX: number
): { x: number; stepUpY: number | null } {
  let x = px;
  let stepUpY: number | null = null;
  const top = py - height + 2;
  const bottom = py - 1;
  for (let i = 0; i < platforms.length; i++) {
    const p = platforms[i];
    if (p.oneWay || p.kind === 'ground') continue;
    if (bottom > p.y && top < p.y + p.h) {
      if (x + halfW > p.x && x - halfW < p.x + p.w) {
        // Parkour ledge-step forgiveness if feet are within 5px of top
        if (py > p.y && py <= p.y + 5) {
          stepUpY = p.y;
          continue;
        }
        if (prevX <= p.x) {
          x = p.x - halfW;
        } else if (prevX >= p.x + p.w) {
          x = p.x + p.w + halfW;
        }
      }
    }
  }
  return { x, stepUpY };
}

function distractGuardsNear(state: GameRuntime, impactX: number, impactY: number): number {
  let lured = 0;
  for (let i = 0; i < state.guards.length; i++) {
    const g = state.guards[i];
    if (g.state === 'alert') continue;
    const dx = Math.abs(impactX - g.x);
    const dy = Math.abs(impactY - g.y);
    if (dx <= 108 && dy <= 34) {
      const targetX = Math.max(g.x0 - 26, Math.min(g.x1 + 26, impactX));
      g.state = 'investigate';
      g.investigateX = targetX;
      g.investigateTimer = 3.8;
      g.dir = targetX >= g.x ? 1 : -1;
      g.suspicion = Math.max(g.suspicion, 0.25);
      lured += 1;
    }
  }
  return lured;
}

export function stepGame(
  state: GameRuntime,
  input: InputState,
  rawDt: number
): StepEvents {
  const dt = Math.min(0.04, Math.max(0.001, rawDt));
  state.time += dt;
  const events: StepEvents = {};

  if (state.mode === 'STORY') {
    state.storyPageAge += dt;
    input.jumpQueued = false;
    input.actQueued = false;
    input.throwQueued = false;
    input.dashQueued = false;
    return events;
  }

  if (state.mode !== 'PLAYING') {
    input.jumpQueued = false;
    input.actQueued = false;
    input.throwQueued = false;
    input.dashQueued = false;
    return events;
  }

  const stage = getActiveStage(state);
  const p = state.player;

  if (state.bannerTimer > 0) {
    state.bannerTimer = Math.max(0, state.bannerTimer - dt);
    if (state.bannerTimer === 0) {
      state.bannerText = null;
    }
  }

  if (state.shakeTimer > 0) {
    state.shakeTimer = Math.max(0, state.shakeTimer - dt);
  }

  if (p.bounceFlash > 0) p.bounceFlash = Math.max(0, p.bounceFlash - dt);
  if (p.dashTimer > 0) p.dashTimer = Math.max(0, p.dashTimer - dt);
  if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  if (p.stoneCooldown > 0) p.stoneCooldown = Math.max(0, p.stoneCooldown - dt);
  if (p.landSquash > 0) p.landSquash = Math.max(0, p.landSquash - dt);
  if (p.throwAnim > 0) p.throwAnim = Math.max(0, p.throwAnim - dt);

  // Update floating pops
  for (let i = state.pops.length - 1; i >= 0; i--) {
    const pop = state.pops[i];
    pop.age += dt;
    pop.y -= 16 * dt;
    if (pop.age >= pop.maxAge) {
      state.pops.splice(i, 1);
    }
  }

  // Update sound ripples
  for (let i = state.ripples.length - 1; i >= 0; i--) {
    const rip = state.ripples[i];
    rip.age += dt;
    if (rip.age >= rip.maxAge) {
      state.ripples.splice(i, 1);
    }
  }

  // Update particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.age += dt;
    pt.vy += pt.gravity * dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    if (pt.age >= pt.maxAge) {
      state.particles.splice(i, 1);
    }
  }

  // Handle caught pause before respawning
  if (state.caughtTimer > 0) {
    state.caughtTimer = Math.max(0, state.caughtTimer - dt);
    input.jumpQueued = false;
    input.actQueued = false;
    input.throwQueued = false;
    input.dashQueued = false;
    if (state.caughtTimer === 0) {
      respawnAtCheckpoint(state);
    }
    return events;
  }

  state.elapsed += dt;

  // Aggregate controls
  const moveLeft = input.left || input.padLeft || input.gpLeft;
  const moveRight = input.right || input.padRight || input.gpRight;
  const moveUp = input.up || input.padUp || input.gpUp;
  const moveDown = input.down || input.padDown || input.gpDown;
  const wantCrouch = input.crouch || input.padCrouch || input.gpCrouch;

  const moveX = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
  if (moveX !== 0) {
    p.facing = moveX > 0 ? 1 : -1;
  }

  if (input.jumpQueued) {
    p.jumpBuffer = 0.13;
    input.jumpQueued = false;
  } else {
    p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);
  }

  // ========================== THROW STONE (Y / △) ==========================
  if (input.throwQueued) {
    input.throwQueued = false;
    if (p.stoneCooldown <= 0) {
      p.stoneCooldown = 0.72;
      p.throwAnim = 0.2;
      state.stones.push({
        x: p.x + p.facing * 5,
        y: p.y - (p.crouching ? 7 : 10),
        vx: p.facing * 126,
        vy: -124,
        age: 0,
      });
      gameAudio.play('stoneThrow');
    }
  }

  // Update stones in flight
  for (let i = state.stones.length - 1; i >= 0; i--) {
    const st = state.stones[i];
    const prevY = st.y;
    st.age += dt;
    st.vy += STONE_GRAVITY * dt;
    st.x += st.vx * dt;
    st.y += st.vy * dt;

    let hit = false;
    let landY = st.y;

    // Out of bounds
    if (st.x < 4 || st.x > stage.worldW - 4 || st.age > 2.2) {
      state.stones.splice(i, 1);
      continue;
    }

    // Platform collision for stone
    for (let j = 0; j < stage.platforms.length; j++) {
      const pl = stage.platforms[j];
      if (st.x >= pl.x && st.x <= pl.x + pl.w) {
        if (st.vy >= 0 && prevY <= pl.y + 4 && st.y >= pl.y) {
          hit = true;
          landY = pl.y;
          break;
        }
        if (!pl.oneWay && pl.kind !== 'ground' && st.y > pl.y && st.y < pl.y + pl.h) {
          // Bounce off solid wall face
          st.vx = -st.vx * 0.4;
          st.x += Math.sign(st.vx) * 2;
        }
      }
    }

    if (!hit && st.y >= stage.groundY) {
      hit = true;
      landY = stage.groundY;
    }

    if (hit) {
      const impactX = st.x;
      state.stones.splice(i, 1);
      events.stoneLanded = true;
      gameAudio.play('stoneLand');

      state.ripples.push({
        x: impactX,
        y: landY,
        age: 0,
        maxAge: 0.75,
        radius: 34,
      });
      spawnBurst(state, impactX, landY - 1, 5, '#E0D4C0', {
        spreadX: 28,
        upSpeed: 36,
        size: 1,
        life: 0.3,
      });

      const lured = distractGuardsNear(state, impactX, landY);
      state.pops.push({
        x: impactX,
        y: landY - 8,
        text: lured > 0 ? 'DISTRAÍDO!' : '*PLOC*',
        age: 0,
        maxAge: 0.75,
        color: lured > 0 ? '#8BE9FD' : '#E5D5B8',
      });
    }
  }

  // Nearby hide check
  p.nearbyHide = findNearbyHide(stage, p.x, p.y);

  // Toggle hide (X / □ / E)
  if (input.actQueued) {
    input.actQueued = false;
    if (p.hiddenIn) {
      p.hiddenIn = null;
      gameAudio.play('unhide');
    } else if (p.nearbyHide && p.grounded && !p.climbing) {
      p.hiddenIn = p.nearbyHide;
      p.x = p.nearbyHide.x;
      p.y = p.nearbyHide.y;
      p.vx = 0;
      p.vy = 0;
      p.crouching = false;
      p.dashTimer = 0;
      gameAudio.play('hide');
    }
  }

  // Allow jumping to exit hiding cleanly
  if (p.hiddenIn && p.jumpBuffer > 0) {
    p.hiddenIn = null;
    p.jumpBuffer = 0;
    gameAudio.play('unhide');
  }

  // Agile Roll / Dash (R / R1 / RB)
  if (input.dashQueued) {
    input.dashQueued = false;
    if (!p.hiddenIn && !p.climbing && p.dashCooldown <= 0) {
      p.dashTimer = 0.17;
      p.dashCooldown = 0.85;
      p.crouching = false;
      p.vx = p.facing * DASH_SPEED;
      if (p.vy > 20) p.vy = 20;
      events.dashed = true;
      gameAudio.play('dash');
      spawnBurst(state, p.x - p.facing * 4, p.y - 2, 6, '#DFC496', {
        spreadX: 30,
        upSpeed: 28,
        size: 2,
        life: 0.28,
      });
    }
  }

  // ========================== PLAYER MOVEMENT ==========================
  if (!p.hiddenIn) {
    const climbable = findOverlappingClimbable(stage, p.x, p.y);

    // Grab climbable
    if (!p.climbing && climbable && p.dashTimer <= 0) {
      const wantGrabUp = moveUp && p.y > climbable.y + 4;
      const wantGrabDown = moveDown && p.y < climbable.y + climbable.h - 4;
      if (wantGrabUp || wantGrabDown) {
        p.climbing = true;
        p.grounded = false;
        p.crouching = false;
        p.vx = 0;
        p.vy = 0;
        p.x = climbable.x + climbable.w * 0.5;
      }
    }

    if (p.climbing) {
      if (!climbable) {
        p.climbing = false;
      } else {
        let climbVy = 0;
        if (moveUp) climbVy = -CLIMB_UP_SPEED;
        else if (moveDown) climbVy = CLIMB_DOWN_SPEED;

        p.y += climbVy * dt;
        p.x += moveX * 38 * dt;
        p.x = Math.max(climbable.x - 4, Math.min(climbable.x + climbable.w + 4, p.x));

        if (Math.abs(climbVy) > 1) {
          p.walkPhase += dt * 9;
          p.stepTimer -= dt;
          if (p.stepTimer <= 0) {
            p.stepTimer = 0.22;
            gameAudio.play('climb');
          }
        }

        // Jump off climbable
        if (p.jumpBuffer > 0) {
          p.climbing = false;
          p.vy = JUMP_VY * 0.96;
          p.vx = moveX * RUN_SPEED;
          p.jumpBuffer = 0;
          gameAudio.play('jump');
        } else if (p.y <= climbable.y + 1 && moveUp) {
          p.y = climbable.y;
          p.climbing = false;
          p.vy = -65;
          p.grounded = false;
        } else if (p.y >= stage.groundY) {
          p.y = stage.groundY;
          p.climbing = false;
          p.grounded = true;
          p.vy = 0;
        }
      }
    } else {
      // Standard 2D platformer movement
      if (p.dashTimer > 0) {
        p.crouching = false;
        p.vx = p.facing * DASH_SPEED;
      } else {
        p.crouching = p.grounded && (wantCrouch || moveDown);
        const targetSpeed = p.crouching ? CROUCH_SPEED : RUN_SPEED;
        const targetVx = moveX * targetSpeed;
        const accel = p.grounded ? 720 : 460;
        if (p.vx < targetVx) {
          p.vx = Math.min(targetVx, p.vx + accel * dt);
        } else if (p.vx > targetVx) {
          p.vx = Math.max(targetVx, p.vx - accel * dt);
        }
      }

      if (p.grounded) {
        p.coyoteTimer = 0.12;
      } else {
        p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
      }

      // Drop-through one-way balcony/branch when holding Down + Jump
      let droppedThrough = false;
      if (p.jumpBuffer > 0 && p.grounded && moveDown) {
        const standingOneWay = stage.platforms.some(
          (pl) =>
            pl.oneWay &&
            Math.abs(p.y - pl.y) <= 2 &&
            p.x + PLAYER_HALF_W > pl.x &&
            p.x - PLAYER_HALF_W < pl.x + pl.w
        );
        if (standingOneWay) {
          p.y += 4;
          p.grounded = false;
          p.coyoteTimer = 0;
          p.jumpBuffer = 0;
          p.vy = 24;
          droppedThrough = true;
        }
      }

      // Execute jump
      if (!droppedThrough && p.jumpBuffer > 0 && p.coyoteTimer > 0) {
        p.vy = JUMP_VY;
        p.grounded = false;
        p.coyoteTimer = 0;
        p.jumpBuffer = 0;
        p.crouching = false;
        p.dashTimer = 0;
        gameAudio.play('jump');
        spawnBurst(state, p.x, p.y - 1, 4, '#DFC496', {
          spreadX: 24,
          upSpeed: 22,
          size: 2,
          life: 0.25,
        });
      }

      // Variable jump height cut on release
      if (!input.jumpHeld && p.vy < -82 && p.bounceFlash <= 0) {
        p.vy += GRAVITY * 1.15 * dt;
      }

      // Apply gravity
      const grav = p.dashTimer > 0 ? GRAVITY * 0.45 : GRAVITY;
      p.vy = Math.min(MAX_FALL, p.vy + grav * dt);

      const prevX = p.x;
      const prevY = p.y;
      const hitH = p.crouching ? CROUCH_H : STAND_H;

      // Move X & resolve solid obstacles with ledge forgiveness
      p.x += p.vx * dt;
      p.x = Math.max(10, Math.min(stage.worldW - 10, p.x));
      const horiz = resolveSolidHorizontal(stage.platforms, p.x, p.y, PLAYER_HALF_W, hitH, prevX);
      p.x = horiz.x;
      if (horiz.stepUpY !== null && p.vy >= -40) {
        p.y = horiz.stepUpY;
        p.vy = 0;
        p.grounded = true;
      }

      // Move Y
      const wasGrounded = p.grounded;
      p.y += p.vy * dt;
      p.grounded = false;

      // Leap of Faith: falling fast onto a haystack automatically cushions Zaqueu into cover!
      let doveIntoHay = false;
      if (!wasGrounded && p.vy > 110) {
        for (let i = 0; i < stage.hides.length; i++) {
          const h = stage.hides[i];
          if (
            h.kind === 'hay' &&
            Math.abs(p.x - h.x) <= 13 &&
            prevY <= h.y - 4 &&
            p.y >= h.y - 8
          ) {
            p.hiddenIn = h;
            p.x = h.x;
            p.y = h.y;
            p.vx = 0;
            p.vy = 0;
            p.grounded = true;
            p.crouching = false;
            doveIntoHay = true;
            gameAudio.play('hide');
            spawnBurst(state, h.x, h.y - 8, 9, '#EBC263', {
              spreadX: 46,
              upSpeed: 64,
              size: 2,
              life: 0.45,
            });
            state.pops.push({
              x: h.x,
              y: h.y - 16,
              text: 'NO FENO!',
              age: 0,
              maxAge: 0.7,
              color: '#9BE5A6',
            });
            break;
          }
        }
      }

      // Check bouncy awnings first (Aladdin SNES!)
      let bounced = false;
      if (!doveIntoHay && p.vy >= 0) {
        for (let i = 0; i < stage.awnings.length; i++) {
          const aw = stage.awnings[i];
          if (
            p.x + PLAYER_HALF_W >= aw.x - 2 &&
            p.x - PLAYER_HALF_W <= aw.x + aw.w + 2 &&
            prevY <= aw.y + 5 &&
            p.y >= aw.y - 1
          ) {
            p.y = aw.y - 1;
            p.vy = aw.bounceVy ?? -248;
            p.grounded = false;
            p.coyoteTimer = 0;
            p.bounceFlash = 0.25;
            p.dashTimer = 0;
            bounced = true;
            events.bounced = true;
            gameAudio.play('bounce');
            spawnBurst(state, p.x, aw.y, 7, '#FFE08A', {
              spreadX: 42,
              upSpeed: 54,
              size: 2,
              life: 0.38,
            });
            state.pops.push({
              x: p.x,
              y: aw.y - 8,
              text: 'IMPULSO!',
              age: 0,
              maxAge: 0.55,
              color: '#F5D076',
            });
            break;
          }
        }
      }

      // Resolve platforms vertically
      if (!doveIntoHay && !bounced) {
        for (let i = 0; i < stage.platforms.length; i++) {
          const pl = stage.platforms[i];
          if (p.x + PLAYER_HALF_W <= pl.x || p.x - PLAYER_HALF_W >= pl.x + pl.w) {
            continue;
          }

          if (p.vy >= 0) {
            if (prevY <= pl.y + 4 && p.y >= pl.y) {
              p.y = pl.y;
              if (!wasGrounded && p.vy > 110) {
                gameAudio.play('land');
                p.landSquash = 0.13;
                spawnBurst(state, p.x, p.y - 1, 5, '#D9BC8E', {
                  spreadX: 32,
                  upSpeed: 24,
                  size: 2,
                  life: 0.28,
                });
              }
              p.vy = 0;
              p.grounded = true;
            }
          } else if (!pl.oneWay && pl.kind !== 'ground') {
            const prevTop = prevY - hitH;
            const curTop = p.y - hitH;
            if (prevTop >= pl.y + pl.h - 3 && curTop <= pl.y + pl.h) {
              p.y = pl.y + pl.h + hitH;
              p.vy = 0;
            }
          }
        }
      }

      if (!doveIntoHay && p.y > stage.groundY) {
        p.y = stage.groundY;
        p.vy = 0;
        p.grounded = true;
      }

      if (!doveIntoHay && p.grounded && Math.abs(p.vx) > 6 && p.dashTimer <= 0) {
        p.walkPhase += dt * (p.crouching ? 6 : 11);
        p.stepTimer -= dt;
        if (p.stepTimer <= 0) {
          p.stepTimer = p.crouching ? 0.36 : 0.24;
          gameAudio.play(p.crouching ? 'crouchStep' : 'step');
        }
      } else if (p.grounded) {
        p.walkPhase = 0;
      }
    }
  }

  // ========================== COINS, TIPS & CHECKPOINT ==========================
  for (let i = 0; i < stage.coins.length; i++) {
    const c = stage.coins[i];
    if (state.collectedCoins.has(c.id)) continue;
    const dx = p.x - c.x;
    const dy = p.y - 7 - c.y;
    if (dx * dx + dy * dy <= 12 * 12) {
      state.collectedCoins.add(c.id);
      events.coinCollected = true;
      gameAudio.play('coin');
      spawnBurst(state, c.x, c.y, 6, '#FFE38A', {
        spreadX: 34,
        upSpeed: 44,
        gravity: 90,
        size: 1,
        life: 0.4,
      });
      state.pops.push({
        x: c.x,
        y: c.y - 4,
        text: '+1',
        age: 0,
        maxAge: 0.65,
        color: '#F7D774',
      });
    }
  }

  if (state.showTips) {
    for (let i = 0; i < stage.tips.length; i++) {
      const tip = stage.tips[i];
      if (!state.seenTips.has(tip.id) && p.x >= tip.x) {
        state.seenTips.add(tip.id);
        state.bannerText = tip.text;
        state.bannerKind = 'tip';
        state.bannerTimer = 5.6;
      }
    }
  }

  if (
    !state.checkpointReached &&
    stage.checkpointX != null &&
    p.x >= stage.checkpointX - 8
  ) {
    state.checkpointReached = true;
    events.checkpoint = true;
    gameAudio.play('checkpoint');
    state.bannerText = 'Marco alcançado · Se for visto, retornará a este ponto seguro.';
    state.bannerKind = 'checkpoint';
    state.bannerTimer = 3.4;
    state.pops.push({
      x: stage.checkpointX,
      y: (stage.checkpointY ?? stage.groundY) - 18,
      text: 'MARCO',
      age: 0,
      maxAge: 0.9,
      color: '#9BE5A6',
    });
  }

  // ========================== ROMAN GUARDS AI ==========================
  let anyAlert = false;
  let caughtNow = false;
  const playerDetectable = !p.hiddenIn;

  for (let i = 0; i < state.guards.length; i++) {
    const g = state.guards[i];
    g.sawPlayer = false;

    if (playerDetectable) {
      const dx = p.x - g.x;
      const dy = Math.abs(p.y - g.y);
      const inFront = dx * g.dir >= -5;
      const range = g.range * (p.crouching ? 0.56 : 1.0);
      const closeTouch = Math.abs(dx) <= 10 && dy <= 14;

      const inCone =
        dy <= 20 &&
        ((inFront && Math.abs(dx) <= range) || closeTouch) &&
        !isSightBlockedBySolid(stage, g.x, p.x, g.y - 9);

      if (inCone) {
        g.sawPlayer = true;
        const diffMul =
          state.difficulty === 'story' ? 0.65 : state.difficulty === 'master' ? 1.32 : 1.0;
        const prox = 1 - Math.min(1, Math.abs(dx) / Math.max(1, range));
        const rate = (closeTouch ? 3.4 : 1.15 + prox * 1.15) * diffMul;
        const prevSusp = g.suspicion;
        g.suspicion = Math.min(1, g.suspicion + rate * dt);

        if (prevSusp < 0.35 && g.suspicion >= 0.35) {
          gameAudio.play('suspicious');
        }
        if (prevSusp < 1 && g.suspicion >= 1) {
          g.state = 'alert';
          g.alertTimer = 0.72;
          g.investigateX = null;
          gameAudio.play('alert');
        } else if (g.suspicion >= 0.35 && g.state !== 'alert') {
          g.state = 'suspicious';
        }
      }
    }

    if (!g.sawPlayer) {
      g.suspicion = Math.max(0, g.suspicion - 0.55 * dt);
      if (g.state === 'alert') {
        g.alertTimer = Math.max(0, g.alertTimer - dt);
        if (g.alertTimer === 0 && g.suspicion < 0.5) {
          g.state = 'patrol';
        }
      } else if (g.state === 'suspicious' && g.suspicion < 0.15) {
        g.state = g.investigateX != null ? 'investigate' : 'patrol';
      }
    }

    if (g.state === 'alert') {
      anyAlert = true;
      const dx = p.x - g.x;
      if (Math.abs(dx) > 4) {
        g.dir = dx >= 0 ? 1 : -1;
        g.x += g.dir * g.speed * 1.42 * dt;
        g.x = Math.max(g.x0 - 16, Math.min(g.x1 + 16, g.x));
        g.walkPhase += dt * 11;
      }
      if (playerDetectable && Math.abs(p.x - g.x) <= 13 && Math.abs(p.y - g.y) <= 15) {
        caughtNow = true;
      } else if (g.sawPlayer) {
        g.alertTimer -= dt;
        if (g.alertTimer <= 0) {
          caughtNow = true;
        }
      }
    } else if (g.state === 'suspicious') {
      anyAlert = true;
      g.walkPhase = 0;
    } else if (g.state === 'investigate') {
      // Distracted by Zaqueu's pebble! Walks to the sound & inspects it
      const target = g.investigateX ?? g.x;
      const dx = target - g.x;
      if (Math.abs(dx) > 5) {
        g.dir = dx >= 0 ? 1 : -1;
        g.x += g.dir * g.speed * 1.15 * dt;
        g.walkPhase += dt * 8.5;
      } else {
        g.walkPhase = 0;
        g.investigateTimer -= dt;
        if (g.investigateTimer <= 0) {
          g.investigateX = null;
          g.state = 'patrol';
        }
      }
    } else if (g.state === 'pause') {
      g.pauseTimer -= dt;
      g.walkPhase = 0;
      if (g.pauseTimer <= 0) {
        g.dir = g.dir === 1 ? -1 : 1;
        g.state = 'patrol';
      }
    } else {
      g.x += g.dir * g.speed * dt;
      g.walkPhase += dt * 7;
      if (g.dir === 1 && g.x >= g.x1) {
        g.x = g.x1;
        g.state = 'pause';
        g.pauseTimer = g.pause;
      } else if (g.dir === -1 && g.x <= g.x0) {
        g.x = g.x0;
        g.state = 'pause';
        g.pauseTimer = g.pause;
      }
    }
  }

  // ========================== WATCHTOWER ARCHERS ==========================
  for (let i = 0; i < state.archers.length; i++) {
    const a = state.archers[i];
    const t = (state.time / a.period) * Math.PI * 2 + a.phase;
    const norm = 0.5 + 0.5 * Math.sin(t);
    a.beamX = a.minX + (a.maxX - a.minX) * norm;

    const inBeam =
      playerDetectable &&
      Math.abs(p.x - a.beamX) <= a.radius * (p.crouching ? 0.78 : 1.0) &&
      Math.abs(p.y - a.beamY) <= 26;

    if (inBeam) {
      const prev = a.suspicion;
      a.suspicion = Math.min(1, a.suspicion + 1.55 * dt);
      a.alerting = a.suspicion >= 0.35;
      if (prev < 0.35 && a.suspicion >= 0.35) {
        gameAudio.play('suspicious');
      }
      if (a.suspicion >= 1) {
        caughtNow = true;
      }
      anyAlert = true;
    } else {
      a.suspicion = Math.max(0, a.suspicion - 0.85 * dt);
      a.alerting = a.suspicion >= 0.35;
    }
  }

  if (caughtNow) {
    state.caughtCount += 1;
    state.caughtTimer = 0.9;
    state.shakeTimer = state.reduceMotion ? 0 : 0.28;
    state.bannerText = 'Avistado pelos soldados romanos! Retornando ao último ponto seguro…';
    state.bannerKind = 'caught';
    state.bannerTimer = 2.4;
    p.stealthState = 'ALERT';
    events.caught = true;
    gameAudio.play('caught');
    return events;
  }

  // ========================== STEALTH STATE LABEL ==========================
  let stealth: StealthState = 'VISIBLE';
  if (p.hiddenIn) {
    stealth = 'HIDDEN';
  } else if (anyAlert) {
    stealth = 'ALERT';
  } else if (p.y <= stage.groundY - 24) {
    stealth = 'ROOFTOP';
  } else if (p.crouching) {
    stealth = 'SNEAK';
  }
  p.stealthState = stealth;

  // ========================== STAGE GOAL CHECK ==========================
  const goalDx = Math.abs(p.x - stage.goalX);
  const goalDy = Math.abs(p.y - stage.goalY);
  const reachedGoal =
    stage.goalKind === 'sycamore'
      ? goalDx <= 34 && goalDy <= 16
      : goalDx <= 18 && goalDy <= 26;

  if (reachedGoal) {
    saveStageClear(
      stage.id,
      state.elapsed,
      state.collectedCoins.size,
      stage.coins.length,
      state.caughtCount
    );

    if (stage.goalKind === 'sycamore') {
      state.mode = 'STORY';
      state.storyIndex = 0;
      state.storyPageAge = 0;
      events.storyStarted = true;
      gameAudio.play('victory');
    } else {
      state.mode = 'STAGE_CLEAR';
      events.stageCleared = true;
      gameAudio.play('stageClear');
    }
    return events;
  }

  // ========================== SMOOTH CAMERA + GAMEPAD SCROLL-LOOK ==========================
  const lookAhead = p.facing * 24 + input.lookX * 76;
  const targetCamX = Math.max(
    0,
    Math.min(stage.worldW - VW, p.x + lookAhead - VW * 0.42)
  );
  const lerpX = state.reduceMotion ? 1 : 1 - Math.exp(-8 * dt);
  state.camX += (targetCamX - state.camX) * lerpX;

  const desiredCamY = Math.min(12, Math.max(-88, p.y - VH * 0.64 + input.lookY * 40));
  const lerpY = state.reduceMotion ? 1 : 1 - Math.exp(-6.5 * dt);
  state.camY += (desiredCamY - state.camY) * lerpY;

  return events;
}

export function buildHudSnapshot(state: GameRuntime): HudSnapshot {
  const stage = getActiveStage(state);
  const p = state.player;
  const distSpan = Math.max(1, stage.goalX - stage.spawnX);
  const rawPct = ((p.x - stage.spawnX) / distSpan) * 100;
  const progressPct = Math.max(0, Math.min(100, Math.round(rawPct)));

  let nearPrompt: string | null = null;
  if (p.hiddenIn) {
    nearPrompt = `Escondido (${p.hiddenIn.label}) · X sair · Y jogar pedra`;
  } else if (p.nearbyHide && p.grounded && !p.climbing) {
    nearPrompt = `Esconder em ${p.nearbyHide.label} (X / E)`;
  } else if (p.climbing) {
    nearPrompt = '↑ ↓ Escalar · A/Espaço saltar';
  }

  const page = JESUS_ENCOUNTER_PAGES[state.storyIndex] ?? JESUS_ENCOUNTER_PAGES[0];

  return {
    mode: state.mode,
    stageId: stage.id,
    stageTitle: stage.title,
    stageSubtitle: stage.subtitle,
    stageScripture: stage.scripture,
    stealthState: p.stealthState,
    progressPct,
    coins: state.collectedCoins.size,
    totalCoins: stage.coins.length,
    elapsed: state.elapsed,
    caughtCount: state.caughtCount,
    bannerText: state.bannerText,
    bannerKind: state.bannerKind,
    nearPrompt,
    isHidden: Boolean(p.hiddenIn),
    isCrouching: p.crouching,
    isClimbing: p.climbing,
    stoneReady: p.stoneCooldown <= 0,
    dashReady: p.dashCooldown <= 0,
    storyIndex: state.storyIndex,
    storyVerse: page.verse,
    storyText: page.text,
  };
}
