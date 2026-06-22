import usePrompterStore, { COLOR_SCHEMES } from '../../store/usePrompterStore';

export default function CueMarker() {
  const { cueMarkerSide, colorScheme } = usePrompterStore();
  const color = COLOR_SCHEMES[colorScheme]?.accent || '#00cc66';

  return (
    <div className={`cue-marker ${cueMarkerSide}`} aria-hidden="true">
      <svg width="36" height="64" viewBox="0 0 36 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <polygon points="0,4 28,32 0,60" fill={color} stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
        <rect x="0" y="0" width="5" height="64" fill={color} rx="2" />
      </svg>
    </div>
  );
}
