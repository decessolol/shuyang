// The HTML controls always render at native resolution. Only the WebGL canvas
// steps down after sustained load. A single shader/link stall cannot switch it.
export class FramePacing {
  private nextTick = 0;
  private since = 0;
  private frames = 0;
  private slow = 0;
  private fast = 0;
  ratio = 1;

  reset() {
    this.nextTick = this.since = this.frames = this.slow = this.fast = 0;
    this.ratio = 1;
  }

  shouldDraw(ms: number, saver: boolean) {
    if (!saver) return true;
    const tick = 1000 / 30;
    if (ms + 1 < this.nextTick) return false;
    this.nextTick = (this.nextTick && ms - this.nextTick < tick ? this.nextTick : ms) + tick;
    return true;
  }

  sample(ms: number): boolean {
    if (!this.since || ms - this.since > 2500) {
      this.since = ms; this.frames = this.fast = this.slow = 0;
      return false;
    }
    this.frames++;
    const duration = ms - this.since;
    if (duration < 2000) return false;
    const frameTime = duration / this.frames;
    this.since = ms;
    this.frames = 0;
    this.slow = frameTime > 38 ? this.slow + 1 : 0;
    this.fast = frameTime < 22 ? this.fast + 1 : 0;
    if (this.slow >= 2 && this.ratio === 1) {
      this.ratio = .85;
      return true;
    }
    if (this.fast >= 4 && this.ratio < 1) {
      this.ratio = 1;
      return true;
    }
    return false;
  }
}
