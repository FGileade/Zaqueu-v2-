export interface GamepadFrameInput {
  connected: boolean;
  name: string | null;
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  upPressed: boolean;
  downPressed: boolean;
  leftPressed: boolean;
  rightPressed: boolean;
  lookX: number; // Right stick X (-1..1) for camera look & menu scroll
  lookY: number; // Right stick Y (-1..1) for camera look & menu scroll
  crouch: boolean;
  jumpHeld: boolean;
  jumpPressed: boolean;
  backPressed: boolean;
  actPressed: boolean;
  throwPressed: boolean;
  dashPressed: boolean;
  pausePressed: boolean;
  selectPressed: boolean;
}

const DEADZONE = 0.28;
const LOOK_DEADZONE = 0.2;
const REPEAT_INITIAL_DELAY = 0.34;
const REPEAT_INTERVAL = 0.13;

function applyAxisDeadzone(raw: number, deadzone: number): number {
  const abs = Math.abs(raw);
  if (abs <= deadzone) return 0;
  const scaled = Math.min(1, (abs - deadzone) / (1 - deadzone));
  return raw < 0 ? -scaled : scaled;
}

export class GamepadController {
  private prevJump = false;
  private prevBack = false;
  private prevUp = false;
  private prevDown = false;
  private prevLeft = false;
  private prevRight = false;
  private holdUp = 0;
  private holdDown = 0;
  private holdLeft = 0;
  private holdRight = 0;
  private prevAct = false;
  private prevThrow = false;
  private prevDash = false;
  private prevPause = false;
  private prevSelect = false;
  private activeIndex: number | null = null;
  private activeName: string | null = null;
  private onStatusChange?: (connected: boolean, name: string | null) => void;
  private handleConnect: (e: GamepadEvent) => void;
  private handleDisconnect: (e: GamepadEvent) => void;

  constructor(onStatusChange?: (connected: boolean, name: string | null) => void) {
    this.onStatusChange = onStatusChange;

    this.handleConnect = (e: GamepadEvent) => {
      this.activeIndex = e.gamepad.index;
      this.activeName = this.formatName(e.gamepad.id);
      this.onStatusChange?.(true, this.activeName);
    };

    this.handleDisconnect = (e: GamepadEvent) => {
      if (this.activeIndex === e.gamepad.index) {
        this.activeIndex = null;
        this.activeName = null;
        this.resetPrevStates();
        const next = this.findActiveGamepad();
        if (next) {
          this.activeIndex = next.index;
          this.activeName = this.formatName(next.id);
          this.onStatusChange?.(true, this.activeName);
        } else {
          this.onStatusChange?.(false, null);
        }
      }
    };
  }

  private resetPrevStates(): void {
    this.prevJump = false;
    this.prevBack = false;
    this.prevUp = false;
    this.prevDown = false;
    this.prevLeft = false;
    this.prevRight = false;
    this.holdUp = 0;
    this.holdDown = 0;
    this.holdLeft = 0;
    this.holdRight = 0;
    this.prevAct = false;
    this.prevThrow = false;
    this.prevDash = false;
    this.prevPause = false;
    this.prevSelect = false;
  }

  public attach(): void {
    if (typeof window === 'undefined') return;
    window.addEventListener('gamepadconnected', this.handleConnect);
    window.addEventListener('gamepaddisconnected', this.handleDisconnect);
    const existing = this.findActiveGamepad();
    if (existing) {
      this.activeIndex = existing.index;
      this.activeName = this.formatName(existing.id);
      this.onStatusChange?.(true, this.activeName);
    }
  }

  public detach(): void {
    if (typeof window === 'undefined') return;
    window.removeEventListener('gamepadconnected', this.handleConnect);
    window.removeEventListener('gamepaddisconnected', this.handleDisconnect);
  }

  private formatName(rawId: string): string {
    const cleaned = rawId.replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
    if (!cleaned) return 'Controle conectado';
    return cleaned.length > 26 ? `${cleaned.slice(0, 25)}…` : cleaned;
  }

  private findActiveGamepad(): Gamepad | null {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return null;
    }
    let pads: (Gamepad | null)[];
    try {
      pads = navigator.getGamepads();
    } catch {
      return null;
    }
    if (!pads) return null;

    if (this.activeIndex !== null && pads[this.activeIndex]?.connected) {
      return pads[this.activeIndex];
    }

    for (let i = 0; i < pads.length; i++) {
      const p = pads[i];
      if (p && p.connected) {
        this.activeIndex = p.index;
        const name = this.formatName(p.id);
        if (name !== this.activeName) {
          this.activeName = name;
          this.onStatusChange?.(true, this.activeName);
        }
        return p;
      }
    }

    if (this.activeName !== null) {
      this.activeIndex = null;
      this.activeName = null;
      this.onStatusChange?.(false, null);
    }
    return null;
  }

  private isPressed(pad: Gamepad, idx: number): boolean {
    const btn = pad.buttons[idx];
    if (!btn) return false;
    return btn.pressed || btn.value > 0.5;
  }

  private stepRepeat(
    now: boolean,
    prev: boolean,
    holdTimer: number,
    dt: number
  ): { triggered: boolean; nextHold: number } {
    if (!now) return { triggered: false, nextHold: 0 };
    if (!prev) return { triggered: true, nextHold: REPEAT_INITIAL_DELAY };
    const remaining = holdTimer - dt;
    if (remaining <= 0) {
      return { triggered: true, nextHold: REPEAT_INTERVAL };
    }
    return { triggered: false, nextHold: remaining };
  }

  public poll(dt = 1 / 60): GamepadFrameInput {
    const pad = this.findActiveGamepad();
    if (!pad) {
      this.resetPrevStates();
      return {
        connected: false,
        name: null,
        up: false,
        down: false,
        left: false,
        right: false,
        upPressed: false,
        downPressed: false,
        leftPressed: false,
        rightPressed: false,
        lookX: 0,
        lookY: 0,
        crouch: false,
        jumpHeld: false,
        jumpPressed: false,
        backPressed: false,
        actPressed: false,
        throwPressed: false,
        dashPressed: false,
        pausePressed: false,
        selectPressed: false,
      };
    }

    const axX = pad.axes[0] ?? 0;
    const axY = pad.axes[1] ?? 0;
    // Right analog stick (standard mapping axes 2 & 3)
    const lookX = applyAxisDeadzone(pad.axes[2] ?? 0, LOOK_DEADZONE);
    const lookY = applyAxisDeadzone(pad.axes[3] ?? 0, LOOK_DEADZONE);

    // Optional HAT-switch D-pad fallback (common on Android Bluetooth & non-standard USB pads)
    const hatX = pad.mapping !== 'standard' ? (pad.axes[6] ?? 0) : 0;
    const hatY = pad.mapping !== 'standard' ? (pad.axes[7] ?? 0) : 0;

    const up = this.isPressed(pad, 12) || axY < -DEADZONE || hatY < -0.5;
    const down = this.isPressed(pad, 13) || axY > DEADZONE || hatY > 0.5;
    const left = this.isPressed(pad, 14) || axX < -DEADZONE || hatX < -0.5;
    const right = this.isPressed(pad, 15) || axX > DEADZONE || hatX > 0.5;

    const upStep = this.stepRepeat(up, this.prevUp, this.holdUp, dt);
    const downStep = this.stepRepeat(down, this.prevDown, this.holdDown, dt);
    const leftStep = this.stepRepeat(left, this.prevLeft, this.holdLeft, dt);
    const rightStep = this.stepRepeat(right, this.prevRight, this.holdRight, dt);

    this.prevUp = up;
    this.prevDown = down;
    this.prevLeft = left;
    this.prevRight = right;
    this.holdUp = upStep.nextHold;
    this.holdDown = downStep.nextHold;
    this.holdLeft = leftStep.nextHold;
    this.holdRight = rightStep.nextHold;

    // Button 0 (A / Cross / B-bottom) = Jump / Confirm
    const jumpNow = this.isPressed(pad, 0);
    const jumpPressed = jumpNow && !this.prevJump;
    this.prevJump = jumpNow;

    // Button 1 (B / Circle / A-right) = Back in menus, Crouch in gameplay
    const backNow = this.isPressed(pad, 1);
    const backPressed = backNow && !this.prevBack;
    this.prevBack = backNow;

    // Button 2 (X / Square) = Hide / Interact
    const actNow = this.isPressed(pad, 2);
    const actPressed = actNow && !this.prevAct;
    this.prevAct = actNow;

    // Button 3 (Y / Triangle) = Throw Stone to distract Roman guards!
    const throwNow = this.isPressed(pad, 3);
    const throwPressed = throwNow && !this.prevThrow;
    this.prevThrow = throwNow;

    // Button 5 (RB / R1) or 7 (RT / R2) = Agile Roll / Dash
    const dashNow = this.isPressed(pad, 5) || this.isPressed(pad, 7);
    const dashPressed = dashNow && !this.prevDash;
    this.prevDash = dashNow;

    // Button 1 (B / Circle), 4 (LB / L1), 6 (LT / L2), or Down = Crouch / Stealth
    const crouch =
      down || backNow || this.isPressed(pad, 4) || this.isPressed(pad, 6);

    // Button 9 (Start / Options / +) = Pause / Confirm
    const pauseNow = this.isPressed(pad, 9);
    const pausePressed = pauseNow && !this.prevPause;
    this.prevPause = pauseNow;

    // Button 8 (Select / View / Share / -) = Stage Select
    const selectNow = this.isPressed(pad, 8);
    const selectPressed = selectNow && !this.prevSelect;
    this.prevSelect = selectNow;

    return {
      connected: true,
      name: this.activeName,
      up,
      down,
      left,
      right,
      upPressed: upStep.triggered,
      downPressed: downStep.triggered,
      leftPressed: leftStep.triggered,
      rightPressed: rightStep.triggered,
      lookX,
      lookY,
      crouch,
      jumpHeld: jumpNow,
      jumpPressed,
      backPressed,
      actPressed,
      throwPressed,
      dashPressed,
      pausePressed,
      selectPressed,
    };
  }

  public rumble(durationMs: number, weakMagnitude: number, strongMagnitude: number): void {
    const pad = this.findActiveGamepad();
    if (!pad) return;
    const actuator = (
      pad as Gamepad & {
        vibrationActuator?: {
          playEffect?: (
            type: string,
            params: {
              startDelay: number;
              duration: number;
              weakMagnitude: number;
              strongMagnitude: number;
            }
          ) => Promise<string>;
        };
      }
    ).vibrationActuator;

    if (actuator && typeof actuator.playEffect === 'function') {
      try {
        actuator
          .playEffect('dual-rumble', {
            startDelay: 0,
            duration: durationMs,
            weakMagnitude,
            strongMagnitude,
          })
          .catch(() => {});
      } catch {
        // Ignore unsupported haptics
      }
    }
  }
}
