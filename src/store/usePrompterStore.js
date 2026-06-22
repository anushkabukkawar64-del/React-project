import { create } from 'zustand';
import { loadScript, loadSessions } from '../utils/localStorage';

// ── Color Scheme Presets ───────────────────────────────────────────────────────
export const COLOR_SCHEMES = {
  neon: { bg: '#000000', text: '#00ff88', accent: '#00cc66', name: 'Neon Green' },
  white: { bg: '#000000', text: '#ffffff', accent: '#aaaaaa', name: 'White' },
  amber: { bg: '#0d0a00', text: '#ffb700', accent: '#cc8800', name: 'Amber' },
  classic: { bg: '#0f1117', text: '#e8e8f0', accent: '#7c83fd', name: 'Classic' },
};

const usePrompterStore = create((set, get) => ({
  // ── View ─────────────────────────────────────────────────────────────────────
  view: 'operator', // 'operator' | 'stage'
  setView: (view) => set({ view }),

  // ── Script Content ────────────────────────────────────────────────────────────
  script: loadScript(),
  setScript: (script) => set({ script }),

  // ── Playback ──────────────────────────────────────────────────────────────────
  isPlaying: false,
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  togglePlaying: () => set((s) => ({ isPlaying: !s.isPlaying })),

  // ── Speed (1–20) ──────────────────────────────────────────────────────────────
  speed: 5,
  setSpeed: (speed) => set({ speed: Math.min(20, Math.max(1, speed)) }),
  incrementSpeed: () => set((s) => ({ speed: Math.min(20, s.speed + 1) })),
  decrementSpeed: () => set((s) => ({ speed: Math.max(1, s.speed - 1) })),

  // ── Font ──────────────────────────────────────────────────────────────────────
  fontSize: 48,
  setFontSize: (fontSize) => set({ fontSize: Math.min(120, Math.max(16, fontSize)) }),

  // ── Margins ───────────────────────────────────────────────────────────────────
  marginSize: 10, // percent
  setMarginSize: (marginSize) => set({ marginSize: Math.min(35, Math.max(0, marginSize)) }),

  // ── Mirror ────────────────────────────────────────────────────────────────────
  mirrorX: false,
  mirrorY: false,
  toggleMirrorX: () => set((s) => ({ mirrorX: !s.mirrorX })),
  toggleMirrorY: () => set((s) => ({ mirrorY: !s.mirrorY })),

  // ── Color Scheme ──────────────────────────────────────────────────────────────
  colorScheme: 'neon',
  setColorScheme: (colorScheme) => set({ colorScheme }),

  // ── HUD ───────────────────────────────────────────────────────────────────────
  showHUD: true,
  toggleHUD: () => set((s) => ({ showHUD: !s.showHUD })),

  // ── Cue Marker ────────────────────────────────────────────────────────────────
  cueMarkerSide: 'left',
  toggleCueMarkerSide: () =>
    set((s) => ({ cueMarkerSide: s.cueMarkerSide === 'left' ? 'right' : 'left' })),

  // ── Timer & Stats ─────────────────────────────────────────────────────────────
  elapsedSeconds: 0,
  setElapsedSeconds: (elapsedSeconds) => set({ elapsedSeconds }),
  resetElapsed: () => set({ elapsedSeconds: 0 }),

  scrollProgress: 0, // 0–1
  setScrollProgress: (scrollProgress) => set({ scrollProgress }),

  // ── Session Cache ─────────────────────────────────────────────────────────────
  sessions: loadSessions(),
  setSessions: (sessions) => set({ sessions }),
}));

export default usePrompterStore;
