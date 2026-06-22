// ── RAF Scroll Engine ──────────────────────────────────────────────────────────
// Pure JS module — no React. Writes directly to DOM ref to avoid re-render cost.
// Speed 1 = ~15 px/s, Speed 20 = ~600 px/s (linear mapping)

const MIN_PX_PER_SEC = 15;
const MAX_PX_PER_SEC = 600;

function speedToPxPerSec(speed) {
  return MIN_PX_PER_SEC + ((speed - 1) / 19) * (MAX_PX_PER_SEC - MIN_PX_PER_SEC);
}

class ScrollEngine {
  constructor() {
    this.rafId = null;
    this.lastTimestamp = null;
    this.currentY = 0;
    this.isPlaying = false;
    this.speed = 5;
    this.targetRef = null; // DOM node ref
    this.onTickSecond = null; // callback(elapsedSeconds)
    this.onProgress = null; // callback(0–1)
    this._elapsedMs = 0;
    this._lastSecondTick = 0;
    this._elapsedSeconds = 0;
    // Bind loop so RAF doesn't lose `this` context
    this._loop = this._loop.bind(this);
  }

  // Attach to a scrollable DOM node
  attach(domNode) {
    this.targetRef = domNode;
    // Restore scroll position if needed
    if (domNode) {
      domNode.scrollTop = this.currentY;
    }
  }

  setSpeed(speed) {
    this.speed = Math.min(20, Math.max(1, speed));
  }

  setOnTickSecond(cb) {
    this.onTickSecond = cb;
  }

  setOnProgress(cb) {
    this.onProgress = cb;
  }

  start() {
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.lastTimestamp = null;
    this.rafId = requestAnimationFrame(this._loop);
  }

  pause() {
    this.isPlaying = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.lastTimestamp = null;
  }

  reset() {
    this.pause();
    this.currentY = 0;
    this._elapsedMs = 0;
    this._elapsedSeconds = 0;
    this._lastSecondTick = 0;
    if (this.targetRef) {
      this.targetRef.scrollTop = 0;
    }
  }

  _loop(timestamp) {
    if (!this.isPlaying) return;

    // First frame: just record timestamp and schedule next tick
    if (this.lastTimestamp === null) {
      this.lastTimestamp = timestamp;
      this.rafId = requestAnimationFrame(this._loop);
      return;
    }

    const delta = timestamp - this.lastTimestamp; // ms since last frame
    this.lastTimestamp = timestamp;

    // Guard: skip wildly large deltas (tab backgrounded, etc.)
    const clampedDelta = Math.min(delta, 100);

    if (this.targetRef) {
      const pxPerMs = speedToPxPerSec(this.speed) / 1000;
      this.currentY += pxPerMs * clampedDelta;

      const maxScroll =
        this.targetRef.scrollHeight - this.targetRef.clientHeight;

      if (maxScroll <= 0) {
        // Content not tall enough yet; wait
        this.rafId = requestAnimationFrame(this._loop);
        return;
      }

      if (this.currentY >= maxScroll) {
        this.currentY = maxScroll;
        this.targetRef.scrollTop = this.currentY;
        this.pause();
        if (this.onProgress) this.onProgress(1);
        return;
      }

      this.targetRef.scrollTop = this.currentY;

      // Progress callback
      if (this.onProgress) {
        this.onProgress(this.currentY / maxScroll);
      }
    }

    // Elapsed time tracking
    this._elapsedMs += clampedDelta;
    const newSeconds = Math.floor(this._elapsedMs / 1000);
    if (newSeconds > this._lastSecondTick) {
      this._lastSecondTick = newSeconds;
      this._elapsedSeconds = newSeconds;
      if (this.onTickSecond) this.onTickSecond(newSeconds);
    }

    this.rafId = requestAnimationFrame(this._loop);
  }
}

// Singleton engine instance
const engine = new ScrollEngine();
export default engine;
