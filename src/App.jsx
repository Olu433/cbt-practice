import { useEffect, useState } from 'react';
import { useRoute, link } from './lib/router.js';
import { useStore, loadBuiltInBank, sweepExpired, setSetting, selectQueue } from './lib/store.js';
import { Toasts, Icon, useInterval } from './components/ui.jsx';
import Landing from './pages/Landing.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ExamSetup from './pages/ExamSetup.jsx';
import Exam from './pages/Exam.jsx';
import Results from './pages/Results.jsx';
import Review from './pages/Review.jsx';
import Bookmarks from './pages/Bookmarks.jsx';
import Practice from './pages/Practice.jsx';
import QuestionBank from './pages/QuestionBank.jsx';
import Settings from './pages/Settings.jsx';
import History from './pages/History.jsx';

const NAV = [
  ['/dashboard', 'Dashboard'], ['/setup', 'Take an exam'], ['/practice', 'Practice'],
  ['/bookmarks', 'Bookmarks'], ['/bank', 'Question bank'], ['/history', 'History'], ['/settings', 'Settings'],
];

function useTheme() {
  const theme = useStore((s) => s.settings.theme);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => { document.documentElement.dataset.theme = theme === 'system' ? (mq.matches ? 'dark' : 'light') : theme; };
    apply(); mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);
  return theme;
}

export default function App() {
  const route = useRoute();
  const loaded = useStore((s) => s.loaded);
  const loadError = useStore((s) => s.loadError);
  const storageError = useStore((s) => s.storageError);
  const queueCount = useStore((s) => selectQueue(s).length);
  const theme = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => { loadBuiltInBank(); sweepExpired(); }, []);
  useInterval(() => sweepExpired(), 1000); // auto-submit any exam whose time ran out, even from other pages
  useEffect(() => setMenuOpen(false), [route.path]);

  const inExam = route.parts[0] === 'exam';
  const page = (() => {
    const [p, id] = route.parts;
    if (!loaded && p && p !== 'settings') return <div className="loading">Loading the question bank…</div>;
    switch (p) {
      case undefined: return <Landing />;
      case 'dashboard': return <Dashboard />;
      case 'setup': return <ExamSetup query={route.query} />;
      case 'exam': return <Exam id={id} />;
      case 'results': return <Results id={id} />;
      case 'review': return <Review id={id} query={route.query} />;
      case 'bookmarks': return <Bookmarks query={route.query} />;
      case 'practice': return <Practice query={route.query} />;
      case 'bank': return <QuestionBank query={route.query} />;
      case 'history': return <History />;
      case 'settings': return <Settings />;
      default: return <div className="page"><h1>Page not found</h1><p><a href={link('/dashboard')}>Go to your dashboard</a></p></div>;
    }
  })();

  const nextTheme = { system: 'light', light: 'dark', dark: 'system' }[theme];
  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
      {!inExam && (
        <header className="topbar">
          <a className="brand" href={link('/')}><span className="brand-mark" aria-hidden="true">●</span>Answer Sheet</a>
          <button className="icon-btn menu-btn" onClick={() => setMenuOpen((o) => !o)} aria-expanded={menuOpen} aria-label="Menu"><Icon name="menu" /></button>
          <nav className={`mainnav ${menuOpen ? 'open' : ''}`} aria-label="Main">
            {NAV.map(([to, label]) => (
              <a key={to} href={link(to)} className={route.path.startsWith(to) ? 'active' : ''}>
                {label}{to === '/bank' && queueCount > 0 && <span className="count" title={`${queueCount} questions waiting for review`}>{queueCount}</span>}
              </a>
            ))}
          </nav>
          <button className="icon-btn" onClick={() => setSetting('theme', nextTheme)} title={`Theme: ${theme}. Switch to ${nextTheme}.`} aria-label={`Theme: ${theme}`}>
            <Icon name={theme === 'dark' ? 'moon' : 'sun'} /> <span className="theme-label">{theme}</span>
          </button>
        </header>
      )}
      {(loadError || storageError) && <div className="banner warn" role="alert">{loadError || storageError}</div>}
      <main id="main" tabIndex={-1}>{page}</main>
      <Toasts />
    </>
  );
}
