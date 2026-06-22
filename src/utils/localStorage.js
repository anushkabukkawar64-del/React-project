const SCRIPT_KEY = 'teleprompter_active_script';
const SESSIONS_KEY = 'teleprompter_sessions';

// ── Active Script ──────────────────────────────────────────────────────────────
export function saveScript(text) {
  try {
    localStorage.setItem(SCRIPT_KEY, text);
  } catch (e) {
    console.warn('localStorage quota exceeded');
  }
}

export function loadScript() {
  return localStorage.getItem(SCRIPT_KEY) || '';
}

// ── Session Cache ──────────────────────────────────────────────────────────────
export function loadSessions() {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveSession(content) {
  const sessions = loadSessions();
  const words = content.trim().split(/\s+/).slice(0, 6).join(' ');
  const newSession = {
    id: Date.now().toString(),
    title: words || 'Untitled Script',
    content,
    savedAt: new Date().toISOString(),
  };
  const updated = [newSession, ...sessions].slice(0, 10); // keep last 10
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(updated));
  return updated;
}

export function deleteSession(id) {
  const sessions = loadSessions().filter((s) => s.id !== id);
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  return sessions;
}
