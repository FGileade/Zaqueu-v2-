export interface GamepadFrameInput {
  connected: boolean;
  name: string | null;
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  crouch: boolean;
  jumpHeld: boolean;
  jumpPressed: boolean;
  actPressed: boolean;
  pausePressed: boolean;
  restartPressed: boolean;
}

const DEADZONE = 0.28;

export class GamepadController {
  private prevJump = false;
  private prevAct = false;
  private prevPause = false;
  private prevRestart = false;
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
        this.prevJump = false;
        this.prevAct = false;
        this.prevPause = false;
        this.prevRestart = false;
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

  public poll(): GamepadFrameInput {
    const pad = this.findActiveGamepad();
    if (!pad) {
      this.prevJump = false;
      this.prevAct = false;
      this.prevPause = false;
      this.prevRestart = false;
      return {
        connected: false,
        name: null,
        up: false,
        down: false,
        left: false,
        right: false,
        crouch: false,
        jumpHeld: false,
        jumpPressed: false,
        actPressed: false,
        pausePressed: false,
        restartPressed: false,
      };
    }

    const axX = pad.axes[0] ?? 0;
    const axY = pad.axes[1] ?? 0;

    const up = this.isPressed(pad, 12) || axY < -DEADZONE;
    const down = this.isPressed(pad, 13) || axY > DEADZONE;
    const left = this.isPressed(pad, 14) || axX < -DEADZONE;
    const right = this.isPressed(pad, 15) || axX > DEADZONE;

    // A / Cross (0) = Jump (SNES / Platformer standard!)
    const jumpNow = this.isPressed(pad, 0);
    const jumpPressed = jumpNow && !this.prevJump;
    this.prevJump = jumpNow;

    // X / Square (2) or Y / Triangle (3) = Hide / Interact
    const actNow = this.isPressed(pad, 2) || this.isPressed(pad, 3);
    const actPressed = actNow && !this.prevAct;
    this.prevAct = actNow;

    // B / Circle (1), LB (4), or LT (6) = Crouch / Stealth
    const crouch =
      down || this.isPressed(pad, 1) || this.isPressed(pad, 4) || this.isPressed(pad, 6);

    // Start (9) = Pause / Confirm
    const pauseNow = this.isPressed(pad, 9);
    const pausePressed = pauseNow && !this.prevPause;
    this.prevPause = pauseNow;

    // Select / Back (8) = Restart
    const restartNow = this.isPressed(pad, 8);
    const restartPressed = restartNow && !this.prevRestart;
    this.prevRestart = restartNow;

    return {
      connected: true,
      name: this.activeName,
      up,
      down,
      left,
      right,
      crouch,
      jumpHeld: jumpNow,
      jumpPressed,
      actPressed,
      pausePressed,
      restartPressed,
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
