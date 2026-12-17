import {StrictMode, useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import LogicLesson from './logic/LogicLesson.tsx';
import MetaLesson from './metaphysics/MetaLesson.tsx';
import './index.css';

// One site, one session per hash: #logic is session 2, #metaphysics session 3; anything else is session 1 (solipsism).
const SESSIONS = [
  {hash: '', label: '1 · Solipsism'},
  {hash: 'logic', label: '2 · Logic'},
  {hash: 'metaphysics', label: '3 · Metaphysics'},
];

function Root() {
  const read = () => window.location.hash.replace('#', '');
  const [hash, setHash] = useState(read);
  useEffect(() => {
    const on = () => { setHash(read()); window.scrollTo({top: 0}); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const current = SESSIONS.some(s => s.hash === hash) ? hash : '';

  return (
    <>
      <nav className="fixed top-4 right-4 z-50 flex gap-1 p-1 rounded-full bg-neutral-950/80 border border-neutral-800 backdrop-blur text-xs" aria-label="Sessions">
        {SESSIONS.map(s => (
          <a key={s.hash} href={`#${s.hash}`}
            className={current === s.hash
              ? 'px-3 py-1.5 rounded-full bg-indigo-600 text-white'
              : 'px-3 py-1.5 rounded-full text-neutral-400 hover:text-white'}>
            {s.label}
          </a>
        ))}
      </nav>
      {current === 'logic' ? <LogicLesson /> : current === 'metaphysics' ? <MetaLesson /> : <App />}
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
