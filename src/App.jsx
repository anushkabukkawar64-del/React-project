import { useEffect } from 'react';
import usePrompterStore from './store/usePrompterStore';
import OperatorDashboard from './components/OperatorDashboard/OperatorDashboard';
import PrompterStage from './components/PrompterStage/PrompterStage';
import './index.css';

export default function App() {
  const view = usePrompterStore((s) => s.view);

  // Prevent default scroll/space behavior at the app root level
  useEffect(() => {
    const prevent = (e) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', prevent);
    return () => window.removeEventListener('keydown', prevent);
  }, []);

  return (
    <>
      {view === 'operator' && <OperatorDashboard />}
      {view === 'stage' && <PrompterStage />}
    </>
  );
}
