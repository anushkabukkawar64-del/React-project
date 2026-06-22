import usePrompterStore, { COLOR_SCHEMES } from '../../store/usePrompterStore';
import { speedToWPM } from '../../utils/timeCalculator';

function Toggle({ id, active, onToggle }) {
  return (
    <div
      id={id}
      className={`toggle-track ${active ? 'active' : ''}`}
      role="switch"
      aria-checked={active}
      tabIndex={0}
      onClick={onToggle}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onToggle()}
    >
      <div className="toggle-thumb" />
    </div>
  );
}

export default function RiggingControls() {
  const {
    speed, setSpeed, incrementSpeed, decrementSpeed,
    fontSize, setFontSize,
    marginSize, setMarginSize,
    mirrorX, mirrorY, toggleMirrorX, toggleMirrorY,
    colorScheme, setColorScheme,
    showHUD, toggleHUD,
    cueMarkerSide, toggleCueMarkerSide,
  } = usePrompterStore();

  const wpm       = speedToWPM(speed);
  const speedPct  = ((speed - 1) / 19) * 100;
  const fontPct   = ((fontSize - 16) / (120 - 16)) * 100;
  const marginPct = (marginSize / 35) * 100;

  return (
    <div className="rigging-panel">
      <div className="rigging-header">Rigging Controls</div>

      {/* ── Speed ── */}
      <div className="rig-section">
        <div className="rig-section-title">⚡ Scroll Velocity</div>
        <div className="speed-display">
          <div className="speed-value">{speed}</div>
          <div className="speed-wpm">
            <span>{wpm}</span>
            WPM estimate
          </div>
        </div>
        <div className="speed-stepper">
          <button id="btn-speed-dec" className="btn btn-ghost" onClick={decrementSpeed}>−</button>
          <button id="btn-speed-inc" className="btn btn-ghost" onClick={incrementSpeed}>+</button>
        </div>
        <input
          id="speed-slider"
          type="range" min={1} max={20} value={speed}
          className="rig-slider"
          style={{ '--pct': speedPct }}
          onChange={(e) => setSpeed(Number(e.target.value))}
        />
        <div className="margin-display"><span>Slow</span><span>Fast</span></div>
      </div>

      {/* ── Font Size ── */}
      <div className="rig-section">
        <div className="rig-section-title">🔡 Font Size</div>
        <div className="font-size-control">
          <button id="btn-font-dec" className="btn btn-ghost" onClick={() => setFontSize(fontSize - 2)}>−</button>
          <div className="font-size-display">{fontSize}px</div>
          <button id="btn-font-inc" className="btn btn-ghost" onClick={() => setFontSize(fontSize + 2)}>+</button>
        </div>
        <br />
        <input
          id="font-slider"
          type="range" min={16} max={120} value={fontSize}
          className="rig-slider"
          style={{ '--pct': fontPct }}
          onChange={(e) => setFontSize(Number(e.target.value))}
        />
      </div>

      {/* ── Margins ── */}
      <div className="rig-section">
        <div className="rig-section-title">↔ Text Margins</div>
        <input
          id="margin-slider"
          type="range" min={0} max={35} value={marginSize}
          className="rig-slider"
          style={{ '--pct': marginPct }}
          onChange={(e) => setMarginSize(Number(e.target.value))}
        />
        <div className="margin-display"><span>0%</span><span>{marginSize}%</span><span>35%</span></div>
      </div>

      {/* ── Mirror ── */}
      <div className="rig-section">
        <div className="rig-section-title">🪞 Mirror Axis</div>
        <div className="toggle-row">
          <div className="toggle-label"><span className="icon">↔</span> Flip Horizontal (X)</div>
          <Toggle id="toggle-mirror-x" active={mirrorX} onToggle={toggleMirrorX} />
        </div>
        <div className="toggle-row">
          <div className="toggle-label"><span className="icon">↕</span> Flip Vertical (Y)</div>
          <Toggle id="toggle-mirror-y" active={mirrorY} onToggle={toggleMirrorY} />
        </div>
      </div>

      {/* ── Color Scheme ── */}
      <div className="rig-section">
        <div className="rig-section-title">🎨 Color Scheme</div>
        <div className="color-scheme-grid">
          {Object.entries(COLOR_SCHEMES).map(([key, scheme]) => (
            <button
              key={key}
              id={`scheme-${key}`}
              className={`scheme-btn ${colorScheme === key ? 'active' : ''}`}
              onClick={() => setColorScheme(key)}
            >
              <div className="scheme-swatch" style={{ background: scheme.text, boxShadow: `0 0 6px ${scheme.text}` }} />
              {scheme.name}
            </button>
          ))}
        </div>
      </div>

      {/* ── Cue Marker ── */}
      <div className="rig-section">
        <div className="rig-section-title">◀ Cue Marker Side</div>
        <div className="cue-selector">
          <button id="cue-left" className={`cue-btn ${cueMarkerSide === 'left' ? 'active' : ''}`} onClick={() => cueMarkerSide !== 'left' && toggleCueMarkerSide()}>◀ Left</button>
          <button id="cue-right" className={`cue-btn ${cueMarkerSide === 'right' ? 'active' : ''}`} onClick={() => cueMarkerSide !== 'right' && toggleCueMarkerSide()}>Right ▶</button>
        </div>
      </div>

      {/* ── HUD ── */}
      <div className="rig-section">
        <div className="rig-section-title">📊 Display</div>
        <div className="toggle-row">
          <div className="toggle-label"><span className="icon">📊</span> Status HUD</div>
          <Toggle id="toggle-hud" active={showHUD} onToggle={toggleHUD} />
        </div>
      </div>
    </div>
  );
}
