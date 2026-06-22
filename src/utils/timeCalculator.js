// Strip teleprompter markers and count words
export function wordsFromScript(text) {
  return text
    .replace(/\[MARKER:[^\]]*\]/g, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function wordCount(text) {
  return wordsFromScript(text).length;
}

// Speed level (1–20) → approximate WPM
// Speed 1 = ~60 WPM (very slow), Speed 20 = ~240 WPM (very fast)
export function speedToWPM(speed) {
  return Math.round(60 + (speed - 1) * (240 - 60) / 19);
}

export function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function estimateRemaining(wordsLeft, speed) {
  const wpm = speedToWPM(speed);
  if (wpm <= 0) return '∞';
  const minutes = wordsLeft / wpm;
  return formatTime(minutes * 60);
}

export function estimateTotal(totalWords, speed) {
  const wpm = speedToWPM(speed);
  if (wpm <= 0) return '∞';
  return formatTime((totalWords / wpm) * 60);
}
