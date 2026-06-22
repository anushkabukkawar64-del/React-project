import { useRef, useState, useCallback } from 'react';
import usePrompterStore from '../../store/usePrompterStore';
import { saveScript, saveSession, deleteSession } from '../../utils/localStorage';
import { wordCount } from '../../utils/timeCalculator';

const PLACEHOLDER = `Paste or type your teleprompter script here...

Use [MARKER: Section Title] to insert navigation markers.
Use **bold text** to highlight key emphasis blocks.

Your script is auto-saved to localStorage on every keystroke.`;

const KBD_STYLE = { padding: '1px 4px', background: 'var(--bg-card)', borderRadius: '3px', border: '1px solid var(--border)', fontSize: '10px' };

const formatDate = (iso) =>
  new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function ScriptEditorCard() {
  const { script, setScript, setSessions, sessions } = usePrompterStore();

  const [showSessions, setShowSessions] = useState(false);
  const [savedPulse, setSavedPulse] = useState(false);

  const textareaRef  = useRef(null);
  const saveTimerRef = useRef(null);
  const fileInputRef = useRef(null);

  // Debounced auto-save
  const handleChange = useCallback((e) => {
    const val = e.target.value;
    setScript(val);
    clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      saveScript(val);
      setSavedPulse(true);
      setTimeout(() => setSavedPulse(false), 1200);
    }, 300);
  }, [setScript]);

  const insertMarker = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    const label = prompt('Marker label (e.g. "Intro"):', 'Section');
    if (!label) return;
    const tag = `\n[MARKER: ${label}]\n`;
    const start = ta.selectionStart;
    const newVal = script.slice(0, start) + tag + script.slice(ta.selectionEnd);
    setScript(newVal);
    saveScript(newVal);
    setTimeout(() => { ta.selectionStart = ta.selectionEnd = start + tag.length; ta.focus(); }, 0);
  };

  const wrapBold = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    const { selectionStart: start, selectionEnd: end } = ta;
    const selected = script.slice(start, end);
    if (!selected) return;
    const newVal = script.slice(0, start) + `**${selected}**` + script.slice(end);
    setScript(newVal);
    saveScript(newVal);
    setTimeout(() => ta.focus(), 0);
  };

  const handleFileImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { setScript(ev.target.result); saveScript(ev.target.result); };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSaveSession = () => {
    if (!script.trim()) return;
    setSessions(saveSession(script));
    setShowSessions(true);
  };

  const handleRestoreSession = (content) => {
    setScript(content);
    saveScript(content);
    setShowSessions(false);
  };

  const handleDeleteSession = (e, id) => {
    e.stopPropagation();
    setSessions(deleteSession(id));
  };

  return (
    <div className="editor-panel">
      {/* Header */}
      <div className="editor-header">
        <div className="editor-header-left">
          <span className="editor-title">Script Editor</span>
          <div className="editor-meta">
            <span className="editor-badge words">{wordCount(script).toLocaleString()} words</span>
            <span className="editor-badge chars">{script.length.toLocaleString()} chars</span>
          </div>
        </div>
        <div className="editor-toolbar">
          <button id="btn-bold" className="btn btn-ghost btn-sm" onClick={wrapBold} title="Bold selection (select text first)"><b>B</b></button>
          <button id="btn-marker" className="btn btn-ghost btn-sm" onClick={insertMarker} title="Insert cue marker">⬦ Marker</button>
          <button id="btn-save-session" className="btn btn-ghost btn-sm" onClick={handleSaveSession} title="Save to session cache">💾 Save Draft</button>
          <button id="btn-sessions-toggle" className="btn btn-ghost btn-sm" onClick={() => setShowSessions(v => !v)} title="View session cache">
            📋 {sessions.length > 0 ? `Drafts (${sessions.length})` : 'Drafts'}
          </button>
          <input ref={fileInputRef} type="file" accept=".txt,.md" style={{ display: 'none' }} onChange={handleFileImport} id="file-import-input" />
          <button id="btn-import" className="btn btn-ghost btn-sm" onClick={() => fileInputRef.current?.click()} title="Import .txt file">📁 Import</button>
          <button id="btn-clear" className="btn btn-danger btn-sm" onClick={() => { setScript(''); saveScript(''); }} title="Clear script">✕ Clear</button>
        </div>
      </div>

      {/* Textarea */}
      <div className="editor-textarea-wrap">
        <textarea
          ref={textareaRef}
          id="script-textarea"
          className="editor-textarea"
          value={script}
          onChange={handleChange}
          placeholder={PLACEHOLDER}
          spellCheck
          autoCorrect="on"
        />
      </div>

      {/* Bottom bar */}
      <div className="editor-bottom-bar">
        <div className="autosave-indicator">
          <div className={`saved-dot ${savedPulse ? 'pulse' : ''}`} />
          Auto-saved
        </div>
        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
          Shortcuts: <kbd style={KBD_STYLE}>Space</kbd> Play/Pause &nbsp;
          <kbd style={KBD_STYLE}>↑↓</kbd> Speed
        </span>
      </div>

      {/* Session Drawer */}
      {showSessions && (
        <div className="session-drawer">
          <div className="session-drawer-header">
            <span>📋 Session Cache</span>
            <button className="btn btn-ghost btn-sm btn-icon" onClick={() => setShowSessions(false)}>✕</button>
          </div>
          <div className="session-list">
            {sessions.length === 0 ? (
              <div className="session-empty">No saved drafts yet. Click "Save Draft" to create one.</div>
            ) : (
              sessions.map((s) => (
                <div key={s.id} className="session-item" onClick={() => handleRestoreSession(s.content)}>
                  <div className="session-item-info">
                    <div className="session-item-title">{s.title}…</div>
                    <div className="session-item-date">{formatDate(s.savedAt)}</div>
                  </div>
                  <div className="session-item-actions">
                    <button className="btn btn-ghost btn-sm btn-icon" onClick={(e) => { e.stopPropagation(); handleRestoreSession(s.content); }}>↩</button>
                    <button className="btn btn-danger btn-sm btn-icon" onClick={(e) => handleDeleteSession(e, s.id)}>✕</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
