import { useRef, useEffect, useMemo } from 'react';
import usePrompterStore, { COLOR_SCHEMES } from '../../store/usePrompterStore';
import engine from '../../engine/scrollEngine';

function parseScript(text, textColor, accentColor) {
  return text.split('\n').map((line, i) => {
    if (!line.trim()) return <div key={`bl-${i}`} style={{ height: '0.6em' }} />;

    const markerMatch = line.match(/^\[MARKER:\s*([^\]]+)\]$/);
    if (markerMatch) return (
      <div key={`m-${i}`} className="script-marker" style={{ color: accentColor }}>{markerMatch[1]}</div>
    );

    // Parse **bold** inline
    const parts = [];
    const boldRegex = /\*\*([^*]+)\*\*/g;
    let last = 0, match;
    while ((match = boldRegex.exec(line)) !== null) {
      if (match.index > last) parts.push(<span key={`t-${i}-${last}`}>{line.slice(last, match.index)}</span>);
      parts.push(<strong key={`b-${i}-${match.index}`} className="script-bold">{match[1]}</strong>);
      last = match.index + match[0].length;
    }
    if (last < line.length) parts.push(<span key={`t-${i}-end`}>{line.slice(last)}</span>);

    return <p key={`p-${i}`} className="script-paragraph">{parts}</p>;
  });
}

export default function ScrollingTrack() {
  const scrollRef = useRef(null);
  const { script, fontSize, marginSize, colorScheme } = usePrompterStore();
  const scheme = COLOR_SCHEMES[colorScheme] || COLOR_SCHEMES.neon;

  useEffect(() => {
    engine.attach(scrollRef.current);
    return () => engine.attach(null);
  }, []);

  const parsedContent = useMemo(
    () => parseScript(script, scheme.text, scheme.accent),
    [script, scheme.text, scheme.accent]
  );

  return (
    <div ref={scrollRef} className="scrolling-track-wrap" id="scrolling-track">
      <div
        className="scrolling-track"
        style={{
          fontFamily: "'Outfit', 'Inter', sans-serif",
          fontSize: `${fontSize}px`,
          color: scheme.text,
          paddingLeft: `${marginSize}%`,
          paddingRight: `${marginSize}%`,
          textShadow: `0 0 30px ${scheme.text}33`,
        }}
      >
        {parsedContent}
        <div style={{ height: '20vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontSize: '0.4em', opacity: 0.3, letterSpacing: '4px', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
            — End of Script —
          </span>
        </div>
      </div>
    </div>
  );
}
