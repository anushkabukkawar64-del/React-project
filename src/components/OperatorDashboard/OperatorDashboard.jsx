import usePrompterStore from '../../store/usePrompterStore';
import ScriptEditorCard from './ScriptEditorCard';
import RiggingControls from './RiggingControls';
import engine from '../../engine/scrollEngine';

export default function OperatorDashboard() {
  const { setView, script, resetElapsed, setIsPlaying, speed } = usePrompterStore();

  const handleLaunch = () => {
    engine.reset();
    engine.setSpeed(speed);
    resetElapsed();
    setIsPlaying(false);
    setView('stage');
  };

  return (
    <div className="operator-layout animate-fade-in">
      <header className="operator-topbar">
        <div className="topbar-brand">
          <div className="brand-dot" />
          <div>
            <div>Teleprompter Engine</div>
            <div className="brand-sub">Operator Command Center</div>
          </div>
        </div>

        <div className="topbar-actions">
          <div className="topbar-status">
            <div className="dot" />
            Ready
          </div>
          <button
            id="btn-launch-stage"
            className="btn btn-launch"
            onClick={handleLaunch}
            disabled={!script.trim()}
            title={!script.trim() ? 'Add a script first' : 'Launch Prompter Stage'}
          >
            ▶ Launch Prompter
          </button>
        </div>
      </header>

      <main className="operator-main">
        <ScriptEditorCard />
        <RiggingControls />
      </main>
    </div>
  );
}
