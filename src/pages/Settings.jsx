import { useState } from 'react';
import { useStore, setSetting, exportBackup, restoreBackup, resetProgress } from '../lib/store.js';
import { Confirm, toast } from '../components/ui.jsx';

export default function Settings() {
  const theme = useStore((s) => s.settings.theme);
  const progress = useStore((s) => s.progress);
  const [reset, setReset] = useState(null);
  const [typed, setTyped] = useState('');

  function backup() {
    const blob = new Blob([JSON.stringify(exportBackup(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `cbt-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    toast('Backup downloaded.');
  }
  async function restore(e) {
    const f = e.target.files[0]; if (!f) return;
    try { restoreBackup(JSON.parse(await f.text())); toast('Backup restored.'); }
    catch (err) { toast(err.message || 'That file could not be read.', 'warn'); }
    e.target.value = '';
  }
  let size = 0;
  try { for (const k of Object.keys(localStorage)) if (k.startsWith('cbt-practice')) size += localStorage.getItem(k).length; } catch { /* ignore */ }

  return (
    <div className="page narrow">
      <h1>Settings</h1>
      <section className="panel">
        <h2>Appearance</h2>
        <div className="seg-choice" role="radiogroup" aria-label="Theme">
          {['system', 'light', 'dark'].map((t) => <label key={t}><input type="radio" checked={theme === t} onChange={() => setSetting('theme', t)} /> {t === 'system' ? 'Match my device' : t[0].toUpperCase() + t.slice(1)}</label>)}
        </div>
      </section>
      <section className="panel">
        <h2>Backup and restore</h2>
        <p className="small muted">Your attempts, bookmarks, edits and imported questions live only in this browser ({(size / 1024).toFixed(0)} KB used). Download a backup to move them to another device or keep them safe.</p>
        <div className="form-actions">
          <button className="btn primary" onClick={backup}>Download backup</button>
          <label className="btn">Restore from backup<input type="file" accept=".json" hidden onChange={restore} /></label>
        </div>
      </section>
      <section className="panel">
        <h2>Reset</h2>
        <p className="small muted">{progress.attemptOrder.length} attempts and {Object.keys(progress.bookmarks).length} bookmarks are stored.</p>
        <div className="form-actions">
          <button className="btn danger" onClick={() => setReset('progress')}>Reset my progress</button>
          <button className="btn ghost danger-text" onClick={() => setReset('all')}>Reset progress and bank edits</button>
        </div>
      </section>
      <section className="panel">
        <h2>Keyboard shortcuts in an exam</h2>
        <dl className="keys">
          <dt>← / →</dt><dd>Previous / next question</dd>
          <dt>A–E or 1–5</dt><dd>Choose an option</dd>
          <dt>X</dt><dd>Clear your answer</dd>
          <dt>M</dt><dd>Mark for review</dd>
          <dt>S</dt><dd>Save as bookmark</dd>
        </dl>
      </section>
      <Confirm open={!!reset} danger title={reset === 'all' ? 'Reset progress and bank edits?' : 'Reset your progress?'} confirmLabel="Reset"
        onCancel={() => { setReset(null); setTyped(''); }}
        onConfirm={() => {
          if (typed !== 'RESET') { toast('Type RESET to confirm.', 'warn'); return; }
          resetProgress({ includeBank: reset === 'all' }); setReset(null); setTyped(''); toast('Reset complete.');
        }}>
        <p>This deletes all attempts, scores, bookmarks, review positions and your streak{reset === 'all' ? ', plus every question you imported, edited, approved or deleted' : ''}. It cannot be undone — download a backup first if you might want it back.</p>
        <label className="field">Type RESET to confirm<input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" /></label>
      </Confirm>
    </div>
  );
}
