import { useEffect, useMemo, useState, useCallback } from 'react';
import { navigate, link } from '../lib/router.js';
import { useStore, selectQuestionsAll, updateAttempt, finishAttempt, toggleBookmark } from '../lib/store.js';
import { remainingMs, formatDuration, LETTERS } from '../lib/examEngine.js';
import { QuestionCard } from '../components/QuestionCard.jsx';
import { Palette } from '../components/Palette.jsx';
import { Confirm, Icon, toast, useNow } from '../components/ui.jsx';

export default function Exam({ id }) {
  const attempt = useStore((s) => s.progress.attempts[id]);
  const questions = useStore((s) => selectQuestionsAll(s));
  const bookmarks = useStore((s) => s.progress.bookmarks);
  const byId = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);
  const now = useNow(500);
  const [confirm, setConfirm] = useState(null); // 'submit' | 'exit'
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [fs, setFs] = useState(!!document.fullscreenElement);

  const status = attempt?.status;
  useEffect(() => {
    if (status === 'submitted') navigate(`/results/${id}`, { replace: true });
  }, [status, id]);

  const left = attempt ? remainingMs(attempt, now) : null;
  useEffect(() => {
    if (attempt?.status === 'active' && left === 0) {
      finishAttempt(id);
      toast('Time is up. Your exam was submitted automatically.', 'warn');
    }
  }, [left, attempt?.status, id]);

  // warn before leaving the page (refresh is safe: everything is saved, but a close is usually a mistake)
  useEffect(() => {
    if (status !== 'active') return;
    const h = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [status]);

  useEffect(() => {
    const h = () => setFs(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', h);
    return () => document.removeEventListener('fullscreenchange', h);
  }, []);

  const idx = attempt?.currentIndex ?? 0;
  const item = attempt?.items[idx];
  const q = item && byId.get(item.qid);

  const go = useCallback((i) => {
    if (!attempt) return;
    const n = Math.max(0, Math.min(attempt.items.length - 1, i));
    updateAttempt(id, { currentIndex: n });
    setPaletteOpen(false);
  }, [attempt, id]);
  const answer = useCallback((key) => {
    updateAttempt(id, (a) => {
      const answers = { ...a.answers };
      if (key) answers[item.qid] = key; else delete answers[item.qid];
      return { ...a, answers };
    });
  }, [id, item]);
  const toggleMark = useCallback(() => {
    updateAttempt(id, (a) => ({ ...a, marked: { ...a.marked, [item.qid]: !a.marked[item.qid] } }));
  }, [id, item]);

  useEffect(() => {
    const onKey = (e) => {
      if (confirm || e.target.closest('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toUpperCase();
      if (e.key === 'ArrowRight' || k === 'N') go(idx + 1);
      else if (e.key === 'ArrowLeft' || k === 'P') go(idx - 1);
      else if (k === 'M') toggleMark();
      else if (k === 'S' && item) toggleBookmark(item.qid);
      else if (k === 'X') answer(null);
      else if (/^[1-8]$/.test(k) || /^[A-H]$/.test(k)) {
        const pos = /^[1-8]$/.test(k) ? Number(k) - 1 : LETTERS.indexOf(k);
        if (item && item.order[pos]) answer(item.order[pos]);
      } else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, idx, toggleMark, answer, item, confirm]);

  if (!attempt) return <div className="page"><h1>Exam not found</h1><p>It may have been deleted. <a href={link('/setup')}>Set up a new exam</a>.</p></div>;
  if (attempt.status !== 'active') return null;

  const answered = attempt.items.filter((it) => attempt.answers[it.qid]).length;
  const markedCount = attempt.items.filter((it) => attempt.marked[it.qid]).length;
  const total = attempt.items.length;
  const low = left != null && left < 5 * 60000;
  const statusOf = (it) => `${attempt.answers[it.qid] ? 'answered' : 'unanswered'}${attempt.marked[it.qid] ? ' marked' : ''}`;
  const section = item?.subject;

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => toast('Full screen is not available in this browser.', 'warn'));
  }

  return (
    <div className="exam">
      <header className="exam-bar">
        <div className="exam-title"><b>{attempt.title}</b><span className="muted">{section}</span></div>
        <div className="exam-progress" aria-label={`${answered} of ${total} answered`}>
          <div className="progress"><div style={{ width: `${(answered / total) * 100}%` }} /></div>
          <span className="small">{answered}/{total} answered{markedCount ? ` · ${markedCount} marked` : ''}</span>
        </div>
        <div className={`timer ${low ? 'low' : ''}`} role="timer" aria-live={low ? 'polite' : 'off'}>
          <Icon name="clock" /> {formatDuration(left)}
        </div>
        <div className="exam-actions">
          <button className="icon-btn" onClick={toggleFullscreen} title="Full screen"><Icon name="expand" /><span>{fs ? 'Exit full screen' : 'Full screen'}</span></button>
          <button className="btn ghost sm" onClick={() => setConfirm('exit')}>Save &amp; exit</button>
          <button className="btn primary sm" onClick={() => setConfirm('submit')}>Submit</button>
        </div>
      </header>

      <div className="exam-body">
        <section className="exam-main">
          {q ? (
            <QuestionCard q={q} order={item.order} number={idx + 1} total={total}
              selected={attempt.answers[item.qid]} onSelect={answer}
              bookmarked={!!bookmarks[item.qid]} onBookmark={() => toggleBookmark(item.qid)} />
          ) : <p className="banner warn">This question has been removed from the bank. Skip it — it will count as unanswered.</p>}
          <div className="exam-nav">
            <button className="btn" onClick={() => go(idx - 1)} disabled={idx === 0}>Previous</button>
            <button className={`btn ${attempt.marked[item?.qid] ? 'marked-on' : ''}`} onClick={toggleMark} aria-pressed={!!attempt.marked[item?.qid]}>
              <Icon name="flag" /> {attempt.marked[item?.qid] ? 'Marked for review' : 'Mark for review'}
            </button>
            {attempt.answers[item?.qid] && <button className="btn ghost" onClick={() => answer(null)}>Clear answer</button>}
            <span className="spacer" />
            {idx < total - 1
              ? <button className="btn primary" onClick={() => go(idx + 1)}>Next</button>
              : <button className="btn primary" onClick={() => setConfirm('submit')}>Finish and submit</button>}
          </div>
          <p className="kbd-help">Keys: ← → move · A–E or 1–5 answer · M mark · S bookmark · X clear</p>
        </section>
        <aside className={`exam-side ${paletteOpen ? 'open' : ''}`}>
          <button className="btn sm palette-toggle" onClick={() => setPaletteOpen((o) => !o)} aria-expanded={paletteOpen}>
            <Icon name="grid" /> Questions ({answered}/{total})
          </button>
          <div className="palette-wrap">
            <Palette items={attempt.items} current={idx} statusOf={statusOf} onJump={go} />
          </div>
        </aside>
      </div>

      <Confirm open={confirm === 'submit'} title="Submit your exam?" confirmLabel="Submit exam"
        onCancel={() => setConfirm(null)} onConfirm={() => { setConfirm(null); finishAttempt(id); }}>
        <p>You have answered <b>{answered}</b> of <b>{total}</b> questions.</p>
        {total - answered > 0 && <p><b>{total - answered}</b> unanswered question{total - answered > 1 ? 's' : ''} will be marked wrong.</p>}
        {markedCount > 0 && <p><b>{markedCount}</b> question{markedCount > 1 ? 's are' : ' is'} still marked for review.</p>}
        <p className="muted">You cannot change answers after submitting.</p>
      </Confirm>
      <Confirm open={confirm === 'exit'} title="Leave the exam for now?" confirmLabel="Save and exit" cancelLabel="Keep going"
        onCancel={() => setConfirm(null)} onConfirm={() => navigate('/dashboard')}>
        <p>Your answers are saved. <b>The timer keeps running</b> while you are away — {formatDuration(left)} left. Resume from the dashboard.</p>
      </Confirm>
    </div>
  );
}
