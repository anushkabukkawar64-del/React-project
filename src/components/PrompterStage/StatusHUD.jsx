import usePrompterStore from '../../store/usePrompterStore';
import { wordCount, speedToWPM, formatTime, estimateRemaining } from '../../utils/timeCalculator';

function HudRow({ label, children }) {
  return (
    <div className="hud-row">
      <span className="hud-label">{label}</span>
      {children}
    </div>
  );
}

export default function StatusHUD() {
  const { showHUD, isPlaying, speed, script, elapsedSeconds, scrollProgress } = usePrompterStore();
  if (!showHUD) return null;

  const totalWords   = wordCount(script);
  const wordsLeft    = Math.max(0, totalWords - Math.round(totalWords * scrollProgress));
  const progressPct  = Math.round(scrollProgress * 100);

  return (
    <div className="hud-overlay" id="status-hud" role="status" aria-live="polite">
      <div className="hud-panel">
        <HudRow label="Status">
          {isPlaying
            ? <span className="hud-playing-badge"><div className="blink" /> LIVE</span>
            : <span className="hud-value" style={{ fontSize: '10px', color: 'rgba(255,255,255,0.35)' }}>PAUSED</span>
          }
        </HudRow>

        <div className="hud-divider" />

        <HudRow label="Speed">
          <span className="hud-value accent">{speed}<span style={{ fontSize: '10px', opacity: 0.6 }}>/20</span></span>
        </HudRow>
        <HudRow label="Target WPM">
          <span className="hud-value blue">~{speedToWPM(speed)}</span>
        </HudRow>

        <div className="hud-divider" />

        <HudRow label="Words"><span className="hud-value">{totalWords.toLocaleString()}</span></HudRow>
        <HudRow label="Remaining"><span className="hud-value purple">{wordsLeft.toLocaleString()}</span></HudRow>

        <div className="hud-divider" />

        <HudRow label="Elapsed"><span className="hud-value amber">{formatTime(elapsedSeconds)}</span></HudRow>
        <HudRow label="Est. Left"><span className="hud-value">{estimateRemaining(wordsLeft, speed)}</span></HudRow>

        <div className="hud-divider" />

        <HudRow label="Progress"><span className="hud-value accent">{progressPct}%</span></HudRow>
        <div className="hud-progress-bar-wrap">
          <div className="hud-progress-bar-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </div>
    </div>
  );
}
