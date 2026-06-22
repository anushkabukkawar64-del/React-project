import { useEffect, useCallback } from 'react';
import usePrompterStore, { COLOR_SCHEMES } from '../../store/usePrompterStore';
import engine from '../../engine/scrollEngine';
import ScrollingTrack from './ScrollingTrack';
import CueMarker from './CueMarker';
import StatusHUD from './StatusHUD';

export default function PrompterStage() {
  const {
    setView, isPlaying, setIsPlaying, togglePlaying,
    speed, incrementSpeed, decrementSpeed,
    mirrorX, mirrorY, colorScheme,
    toggleHUD, toggleCueMarkerSide,
    resetElapsed, setElapsedSeconds, setScrollProgress,
    scrollProgress,
  } = usePrompterStore();

  const scheme = COLOR_SCHEMES[colorScheme] || COLOR_SCHEMES.neon;

  const mirrorTransform = [mirrorX && 'scaleX(-1)', mirrorY && 'scaleY(-1)'].filter(Boolean).join(' ') || 'none';

  // Wire engine callbacks
  useEffect(() => {
    engine.setOnTickSecond(setElapsedSeconds);
    engine.setOnProgress(setScrollProgress);
    return () => { engine.setOnTickSecond(null); engine.setOnProgress(null); };
  }, [setElapsedSeconds, setScrollProgress]);

  // Sync speed
  useEffect(() => { engine.setSpeed(speed); }, [speed]);

  // Play / pause
  useEffect(() => { isPlaying ? engine.start() : engine.pause(); }, [isPlaying]);

  // Auto-fullscreen
  useEffect(() => {
    document.documentElement.requestFullscreen?.().catch(() => {});
    return () => { document.fullscreenElement && document.exitFullscreen?.().catch(() => {}); };
  }, []);

  const handleExit = useCallback(() => {
    engine.pause();
    engine.reset();
    setIsPlaying(false);
    resetElapsed();
    setScrollProgress(0);
    setView('operator');
  }, [setView, setIsPlaying, resetElapsed, setScrollProgress]);

  const handleReset = useCallback(() => {
    engine.reset();
    setIsPlaying(false);
    resetElapsed();
    setScrollProgress(0);
  }, [setIsPlaying, resetElapsed, setScrollProgress]);

  // Keyboard hotkeys
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const actions = {
        Space:     () => { e.preventDefault(); togglePlaying(); },
        ArrowUp:   () => { e.preventDefault(); incrementSpeed(); },
        ArrowDown: () => { e.preventDefault(); decrementSpeed(); },
        KeyR:      () => { e.preventDefault(); handleReset(); },
        KeyH:      () => { e.preventDefault(); toggleHUD(); },
        KeyM:      () => { e.preventDefault(); toggleCueMarkerSide(); },
        KeyF:      () => { e.preventDefault(); document.fullscreenElement ? document.exitFullscreen?.() : document.documentElement.requestFullscreen?.(); },
        Escape:    () => { e.preventDefault(); handleExit(); },
      };
      actions[e.code]?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [togglePlaying, incrementSpeed, decrementSpeed, handleReset, toggleHUD, toggleCueMarkerSide, handleExit]);

  // Mouse wheel → speed
  useEffect(() => {
    const onWheel = (e) => {
      e.preventDefault();
      e.deltaY < 0 ? usePrompterStore.getState().decrementSpeed() : usePrompterStore.getState().incrementSpeed();
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, []);

  return (
    <div className="stage-container animate-fade-in" id="prompter-stage" style={{ background: scheme.bg }}>
      {/* Mirror transform wrapper */}
      <div style={{ position: 'absolute', inset: 0, transform: mirrorTransform, transformOrigin: 'center center' }}>
        <ScrollingTrack />
        <CueMarker />
      </div>

      <StatusHUD />

      {/* Progress bar */}
      <div
        className="stage-progress-bar"
        style={{ width: `${scrollProgress * 100}%`, background: scheme.accent, boxShadow: `0 0 8px ${scheme.accent}` }}
      />

      {/* Exit bar */}
      <div className="stage-exit-bar">
        <button id="btn-exit-stage" className="stage-exit-btn" onClick={handleExit}>← Exit Stage</button>
        <div className="stage-hotkey-hint">
          <span><kbd>Space</kbd> Play/Pause</span>
          <span><kbd>↑↓</kbd> Speed</span>
          <span><kbd>R</kbd> Reset</span>
          <span><kbd>H</kbd> HUD</span>
          <span><kbd>M</kbd> Marker Side</span>
          <span><kbd>F</kbd> Fullscreen</span>
          <span><kbd>Esc</kbd> Exit</span>
        </div>
      </div>

      {/* Transport bar */}
      <div className="stage-transport">
        <button id="btn-reset-scroll" className="transport-btn" onClick={handleReset} title="Reset to top (R)">⏮</button>

        <div className="transport-speed-display">
          <strong>{speed}</strong>
          Speed
        </div>

        <button id="btn-speed-down" className="transport-btn" onClick={decrementSpeed} title="Decrease speed (↓)">−</button>

        <button
          id="btn-play-pause"
          className={`transport-btn play-btn ${isPlaying ? 'playing' : ''}`}
          onClick={togglePlaying}
          title="Play / Pause (Space)"
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? '⏸' : '▶'}
        </button>

        <button id="btn-speed-up" className="transport-btn" onClick={incrementSpeed} title="Increase speed (↑)">+</button>

        <div className="transport-speed-display">
          <strong style={{ color: scheme.accent }}>~{Math.round(60 + (speed - 1) * (180 / 19))} WPM</strong>
          Target
        </div>

        <button id="btn-toggle-hud" className="transport-btn" onClick={toggleHUD} title="Toggle HUD (H)">📊</button>
      </div>
    </div>
  );
}
