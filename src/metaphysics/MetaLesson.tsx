/**
 * Session 3: Metaphysics and ontology. Follows the logic session (LogicLesson.tsx).
 * Same look as sessions 1 and 2. Built to provoke rather than lecture: every slide has
 * something to do, something surprising, and a question to argue about.
 * The debates and the escape room live in the Agora (public/world): the Painted Stoa and the Academy.
 */
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft, ArrowRight, Check, X, Users, Lightbulb, DoorOpen, Sun, Eye, Glasses, Heart,
  Flame, Brain, Box, Link2, Orbit, Sparkles, Infinity as InfinityIcon, Layers, RotateCcw, Eraser, Ship,
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ---------- shared bits ----------

const Panel = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn('p-6 bg-neutral-900 border border-neutral-800 rounded-2xl space-y-3', className)}>{children}</div>
);

const Kicker = ({ children }: { children: React.ReactNode }) => (
  <p className="text-indigo-400 font-mono text-xs uppercase tracking-widest">{children}</p>
);

const Title = ({ children }: { children: React.ReactNode }) => (
  <h2 className="text-3xl md:text-4xl font-light text-white leading-tight">{children}</h2>
);

const Discuss = ({ children }: { children: React.ReactNode }) => (
  <div className="p-4 bg-indigo-900/10 border border-indigo-500/20 rounded-xl flex gap-4">
    <Users className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
    <div className="text-indigo-200 text-sm leading-relaxed">{children}</div>
  </div>
);

/** The "wait, what?" moments: anecdotes and facts meant to blow a mind or two. */
const MindBlower = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="p-4 bg-amber-500/5 border border-amber-500/25 rounded-xl flex gap-4">
    <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
    <div className="text-sm leading-relaxed space-y-1">
      <p className="text-amber-300 font-medium">{title}</p>
      <div className="text-neutral-300">{children}</div>
    </div>
  </div>
);

const Reveal = ({ label, children }: { label: string; children: React.ReactNode }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-2">
      <button onClick={() => setOpen(o => !o)} className="text-indigo-400 hover:text-indigo-300 text-sm flex items-center gap-2 min-h-11">
        <Lightbulb className="w-4 h-4" />{open ? 'Hide' : label}
      </button>
      {open && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-neutral-400 leading-relaxed border-t border-neutral-800 pt-3">{children}</motion.div>}
    </div>
  );
};

const W = ({ children }: { children: React.ReactNode }) => <span className="text-white">{children}</span>;

interface QuizItem { q: React.ReactNode; opts: string[]; ans: number; why: string }

function Quiz({ items, label }: { items: QuizItem[]; label: string }) {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const done = i >= items.length;
  const item = items[i];
  const choose = (k: number) => {
    if (pick !== null) return;
    setPick(k);
    if (k === item.ans) setScore(s => s + 1);
  };
  if (done) {
    return (
      <Panel className="text-center">
        <Kicker>{label}</Kicker>
        <p className="text-4xl font-light text-white">{score} / {items.length}</p>
        <button onClick={() => { setI(0); setPick(null); setScore(0); }} className="text-indigo-400 hover:text-indigo-300 text-sm min-h-11">Run it again</button>
      </Panel>
    );
  }
  return (
    <Panel>
      <div className="flex justify-between text-xs font-mono text-neutral-500">
        <span>{label}: {i + 1} / {items.length}</span><span>score {score}</span>
      </div>
      <div className="text-neutral-200 leading-relaxed">{item.q}</div>
      <div className="grid gap-2 sm:grid-cols-2">
        {item.opts.map((o, k) => (
          <button key={k} onClick={() => choose(k)} disabled={pick !== null}
            className={cn('text-left p-3 rounded-xl border transition-all text-sm min-h-11',
              pick === null && 'bg-black border-neutral-800 hover:border-neutral-600 text-neutral-300',
              pick !== null && k === item.ans && 'bg-emerald-500/5 border-emerald-500/50 text-emerald-300',
              pick !== null && k === pick && k !== item.ans && 'bg-red-500/5 border-red-500/50 text-red-300',
              pick !== null && k !== pick && k !== item.ans && 'bg-black border-neutral-900 text-neutral-600')}>
            <span className="flex items-center justify-between gap-2">
              {o}
              {pick !== null && k === item.ans && <Check className="w-4 h-4 shrink-0" />}
              {pick !== null && k === pick && k !== item.ans && <X className="w-4 h-4 shrink-0" />}
            </span>
          </button>
        ))}
      </div>
      {pick !== null && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-3">
          <p className="text-sm text-neutral-400 leading-relaxed border-t border-neutral-800 pt-3">{item.why}</p>
          <button onClick={() => { setI(n => n + 1); setPick(null); }} className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 text-sm min-h-11">
            {i < items.length - 1 ? 'Next' : 'See score'} <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </Panel>
  );
}

// ---------- 1. bridge ----------

const EXISTS: { s: string; push: string }[] = [
  { s: 'Your shadow', push: 'It has a shape, a size and a position, and it follows you. But it\'s made of nothing: it\'s where light isn\'t. Can something made of nothing exist?' },
  { s: 'The number 7', push: 'Nobody has ever seen, touched or tripped over 7. Yet "7 is prime" was true before any human existed. Where is it?' },
  { s: 'A hole', push: 'You can buy a donut. Can you buy the hole? If you eat the donut, where does the hole go?' },
  { s: 'Harry Potter', push: '"Harry Potter has a scar" is true. "Harry Potter has a tail" is false. How can things be true about someone who doesn\'t exist?' },
  { s: 'The equator', push: 'Ships cross it, and maps show it, but you could dig all day and never find it. Is a line we agreed on a real line?' },
  { s: 'Money', push: 'A £10 note is a bit of plastic. It\'s worth £10 only because everyone agrees it is. If everyone stopped agreeing tomorrow, what would it be?' },
  { s: 'A rainbow', push: 'Two people never see quite the same rainbow, and if you walk towards it, it moves away. Is it out there, in your eyes, or in between?' },
  { s: 'Yesterday', push: 'It\'s gone. Nobody can visit it. But it definitely happened. Do past things exist? Does the future?' },
  { s: 'Your mind', push: 'Doctors can weigh your brain. Can anyone weigh your thoughts? Are they the same thing?' },
];

function ExistsGame() {
  const [v, setV] = useState<Record<number, number>>({});
  const labels = ['Exists', 'Doesn\'t', 'Sort of'];
  return (
    <div className="space-y-2">
      {EXISTS.map((e, i) => (
        <div key={i} className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-neutral-200">{e.s}</span>
            <div className="flex gap-1">
              {labels.map((l, k) => (
                <button key={k} onClick={() => setV(o => ({ ...o, [i]: k }))}
                  className={cn('px-3 py-2 rounded-lg border text-xs min-h-11',
                    v[i] === k ? 'border-indigo-500 bg-indigo-500/10 text-indigo-200' : 'border-neutral-700 text-neutral-400 hover:border-neutral-500')}>{l}</button>
              ))}
            </div>
          </div>
          {v[i] !== undefined && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-amber-200/80 leading-relaxed">{e.push}</motion.p>}
        </div>
      ))}
    </div>
  );
}

function Bridge() {
  return (
    <div className="space-y-8">
      <div className="space-y-3"><Kicker>Session 3 · from last time</Kicker><Title>Logic tells you what <span className="font-serif italic">follows</span>. But what is <span className="font-serif italic">there</span>?</Title></div>
      <p className="text-neutral-400 text-lg leading-relaxed">
        Last session ended with a door with no lock: can logic prove that logic works? Today's question is even older, and even stranger. Forget what you <span className="text-indigo-200">know</span>. What <span className="text-indigo-200">exists</span>? It sounds like the easiest question in the world. Let's see.
      </p>
      <Panel>
        <Kicker>Warm-up: does it exist?</Kicker>
        <p className="text-neutral-400 text-sm">Go fast. Don't think too hard. Each answer unlocks a problem.</p>
        <ExistsGame />
      </Panel>
      <Discuss>Which one split the room? Find someone who answered differently from you on <W>money</W> or <W>the number 7</W>, and make them explain. Notice what you're arguing about: not facts, but what <span className="italic">kind</span> of existing counts.</Discuss>
    </div>
  );
}

// ---------- 2. the words ----------

function Words() {
  const qs = [
    'What exists, and what only seems to?', 'Is everything made of one kind of stuff, or several?', 'Is there anything beyond the world we can see?',
    'What is a "thing", anyway? A table? A wave? A country?', 'How do mind and matter fit together?', 'Does anything really change? Does anything stay the same?',
  ];
  return (
    <div className="space-y-8">
      <div className="space-y-3"><Kicker>The words</Kicker><Title><span className="font-serif italic">Metaphysics</span> and <span className="font-serif italic">ontology</span></Title></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Panel><Layers className="w-5 h-5 text-indigo-400" /><h3 className="text-xl text-white">Metaphysics</h3><p className="text-neutral-400 text-sm leading-relaxed">The part of philosophy that asks what reality is <W>ultimately</W> like, underneath how it looks. Physics asks how the world works. Metaphysics asks what the world <span className="italic">is</span>, and whether physics has the last word.</p></Panel>
        <Panel><Box className="w-5 h-5 text-indigo-400" /><h3 className="text-xl text-white">Ontology</h3><p className="text-neutral-400 text-sm leading-relaxed">From Greek <span className="italic">on</span> (being) + <span className="italic">logos</span> (study). The core of metaphysics: <W>what exists</W>, and in how many different ways. Your "does it exist?" warm-up was ontology.</p></Panel>
      </div>
      <MindBlower title="The most important word in philosophy is a librarian's label">
        In the first century BCE, Andronicus of Rhodes was sorting Aristotle's scrolls. One bundle, about being, causes and God, had no title, so he shelved it after the books on nature and labelled it <span className="italic">ta meta ta phusika</span>: "the ones after the Physics". Later readers took <span className="italic">meta</span> to mean "beyond", and the name stuck. The study of what lies beyond physics is named after a shelf.
      </MindBlower>
      <Panel>
        <Kicker>Metaphysical questions look like this</Kicker>
        <ul className="grid gap-2 sm:grid-cols-2">
          {qs.map(q => <li key={q} className="p-3 rounded-lg bg-black border border-neutral-800 text-neutral-300 text-sm">{q}</li>)}
        </ul>
      </Panel>
      <MindBlower title="Three words, one word, and 2,500 years">
        The philosopher W. V. Quine wrote in 1948 that the question of ontology can be asked in three words: <span className="italic">"What is there?"</span> And answered in one: <span className="italic">"Everything."</span> Everyone accepts that answer. The arguing starts when you ask what "everything" includes.
      </MindBlower>
      <Discuss>Which of the six questions above would you most like answered before you die? Which do you think can <span className="italic">never</span> be answered? Is it still worth asking?</Discuss>
    </div>
  );
}

// ---------- 3. ways of existing ----------

const THINGS = ['A table', 'A friendship', 'Gravity', 'The number 7', 'Money'] as const;
const TESTS = ['Can you kick it?', 'Is it somewhere?', 'Can it change?', 'Would it exist if all humans vanished?'] as const;
// 0 = no, 1 = yes, 2 = arguable
const ANSWERS: number[][] = [
  [1, 1, 1, 1],
  [0, 2, 1, 0],
  [0, 2, 2, 1],
  [0, 0, 0, 2],
  [2, 2, 1, 0],
];
const ARGUE = [
  'A table passes every test. That\'s why philosophers use tables as the boring example of "a thing", which is exactly what makes them interesting: are YOU like a table?',
  'Is a friendship "between" two people, the way a bridge is between two banks? It can grow, cool and break, but you can\'t point at it. Philosophers call it a relation.',
  'You can feel gravity, but not kick it. Is it a thing, a force, a rule things follow, or (Einstein) the shape of space-time itself? Laws of nature are some of the weirdest residents of ontology.',
  'Plato: the number 7 would exist even if nothing physical did, outside space and time. Others: it\'s a human invention. Nobody has settled this. It\'s called the problem of abstract objects.',
  'The coin is kickable. Its VALUE isn\'t. Money exists because we agree it does, like borders, laws and your school\'s name. John Searle called this social reality.',
];

function KickTest() {
  const [g, setG] = useState<number[][]>(THINGS.map(() => TESTS.map(() => -1)));
  const [show, setShow] = useState(false);
  const sym = (v: number) => (v === 1 ? 'yes' : v === 0 ? 'no' : v === 2 ? '?' : '·');
  const cycle = (r: number, c: number) => setG(o => o.map((row, i) => row.map((v, j) => (i === r && j === c ? (v + 2) % 4 - 1 : v))));
  return (
    <Panel>
      <Kicker>The kick test: tap each cell (yes, no, ?)</Kicker>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-separate border-spacing-1 min-w-[520px]">
          <thead><tr><th />{TESTS.map(t => <th key={t} className="text-left font-normal text-indigo-300 text-xs p-1 align-bottom">{t}</th>)}</tr></thead>
          <tbody>
            {THINGS.map((th, i) => (
              <tr key={th}>
                <td className="text-neutral-200 pr-2 whitespace-nowrap">{th}</td>
                {TESTS.map((_, j) => {
                  const mine = g[i][j], real = ANSWERS[i][j];
                  return (
                    <td key={j}>
                      <button onClick={() => cycle(i, j)} aria-label={`${th}: ${TESTS[j]}`}
                        className={cn('w-full min-h-11 rounded-lg border text-xs font-mono',
                          !show && 'border-neutral-700 text-neutral-300 hover:border-neutral-500',
                          show && mine === real && 'border-emerald-500/50 text-emerald-300 bg-emerald-500/5',
                          show && mine !== real && 'border-amber-500/40 text-amber-200 bg-amber-500/5')}>
                        {sym(mine)}{show && mine !== real && <span className="text-neutral-500"> / {sym(real)}</span>}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button onClick={() => setShow(s => !s)} className="text-indigo-400 hover:text-indigo-300 text-sm min-h-11">{show ? 'Hide' : 'Compare with'} one philosopher's answers</button>
      {show && (
        <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2 text-sm text-neutral-400 border-t border-neutral-800 pt-3">
          {THINGS.map((t, i) => <li key={t}><W>{t}:</W> {ARGUE[i]}</li>)}
        </motion.ul>
      )}
    </Panel>
  );
}

function Ways() {
  return (
    <div className="space-y-8">
      <div className="space-y-3"><Kicker>Ontology in practice</Kicker><Title>Does everything exist in the <span className="font-serif italic">same way</span>?</Title></div>
      <p className="text-neutral-400 leading-relaxed">A table, a friendship and gravity all exist. But try saying <span className="italic">where</span> a friendship is, or what gravity <span className="italic">weighs</span>. Ontologists sort existing things into kinds: <W>objects</W> (tables), <W>relations</W> (friendships, "taller than"), <W>laws</W> (gravity), <W>abstract objects</W> (numbers), <W>social facts</W> (money). The question is whether some kinds are more real than others.</p>
      <KickTest />
      <MindBlower title="The Ship of Theseus">
        The Athenians kept the hero Theseus's ship in the harbour for centuries, replacing each rotten plank with a new one. Eventually no original plank was left. Is it the same ship? Now the twist (from Thomas Hobbes): someone collected all the old planks and rebuilt the original. There are now two ships. Which one is Theseus's? Your body replaces most of its atoms over the years. Which one is <span className="italic">you</span>?
      </MindBlower>
      <Discuss>In pairs: one of you argues that a friendship is <W>more real</W> than a table, the other that it's <W>less real</W>. Two minutes. Then swap.</Discuss>
    </div>
  );
}

// ---------- 4. one, two, many ----------

const MDP_QUIZ: QuizItem[] = [
  { q: 'Thales (c. 600 BCE): "Everything is water." Ice, steam, rivers, blood: all one stuff in different states.', opts: ['Monism', 'Dualism', 'Pluralism'], ans: 0,
    why: 'Monism: one basic stuff. Thales was wrong about water, but the move (find ONE thing behind the many) is the move of every "theory of everything" since.' },
  { q: 'Descartes (1641): there is thinking stuff, which has no size or shape, and extended stuff, which can\'t think. You are a mind attached to a body.', opts: ['Monism', 'Dualism', 'Pluralism'], ans: 1,
    why: 'Dualism. The problem arrives immediately: how does a mind with no size push a body around? Princess Elisabeth of Bohemia asked Descartes exactly this in 1643. His answer (a tiny gland in the brain) satisfied nobody, including her.' },
  { q: 'Democritus (c. 400 BCE): the world is countless tiny, uncuttable pieces ("atoms") moving through empty space. Everything else is arrangement.', opts: ['Monism', 'Dualism', 'Pluralism'], ans: 2,
    why: 'Pluralism of the most literal kind: lots and lots of basic things. Democritus guessed atoms 2,300 years before anyone could see one. They called him "the laughing philosopher".' },
  { q: 'Spinoza (1677): there is only one substance, "God, or Nature". You, me, the stars: all ways that one substance is, like waves are ways the sea is.', opts: ['Monism', 'Dualism', 'Pluralism'], ans: 0,
    why: 'Monism, and a radical one: even mind and matter are just two sides of the same single substance. For this sort of thing Spinoza was expelled from his synagogue at 23, and spent his life grinding lenses.' },
];

function OneTwoMany() {
  return (
    <div className="space-y-8">
      <div className="space-y-3"><Kicker>How many kinds of stuff?</Kicker><Title><span className="font-serif italic">Monism</span>, <span className="font-serif italic">dualism</span>, <span className="font-serif italic">pluralism</span></Title></div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Panel><p className="text-3xl font-serif text-white">1</p><h3 className="text-lg text-white">Monism</h3><p className="text-neutral-400 text-sm">Reality is, deep down, one kind of thing. (Matter? Mind? Something underneath both?)</p></Panel>
        <Panel><p className="text-3xl font-serif text-white">2</p><h3 className="text-lg text-white">Dualism</h3><p className="text-neutral-400 text-sm">Two fundamentally different kinds, usually mind and matter. It matches how life <span className="italic">feels</span>.</p></Panel>
        <Panel><p className="text-3xl font-serif text-white">∞</p><h3 className="text-lg text-white">Pluralism</h3><p className="text-neutral-400 text-sm">Many kinds, or many things, with no single story that unites them. "A pluralistic universe" (William James).</p></Panel>
      </div>
      <MindBlower title="Parmenides: nothing ever changes, and your eyes are lying">
        Around 475 BCE, Parmenides argued: what is, is; what is not, is not. You can't even think of pure nothing. So nothing can come from nothing, nothing can stop being, and change is impossible. Reality is One, whole and frozen. His student Zeno backed him up: an arrow can never reach its target, because first it must go halfway, then half the rest, then half of that, for ever. It took mathematicians about 2,000 years to explain clearly what's wrong with that. Meanwhile Heraclitus said the opposite: <span className="italic">everything</span> flows, and you can't step into the same river twice.
      </MindBlower>
      <Quiz items={MDP_QUIZ} label="One, two or many?" />
      <Discuss>Ockham's razor (last session) says don't multiply entities beyond necessity. Does the razor force you to be a monist? Or is "everything is one" too simple to explain anything, like "stuff just happens"?</Discuss>
    </div>
  );
}

// ---------- 5. transcendence and immanence ----------

function BeyondDiagram({ mode }: { mode: 'trans' | 'imm' }) {
  const dots = Array.from({ length: 22 }, (_, i) => [70 + ((i * 53) % 160), 70 + ((i * 37) % 90)] as const);
  return (
    <svg viewBox="0 0 300 200" className="w-full max-w-md mx-auto" role="img"
      aria-label={mode === 'trans' ? 'The ultimate reality as a sun outside and above the circle of the world, shining down into it.' : 'The ultimate reality as a glow spread through every part of the circle of the world.'}>
      <defs>
        <radialGradient id="imm" cx="50%" cy="58%" r="50%"><stop offset="0%" stopColor="#fbbf24" stopOpacity=".55" /><stop offset="100%" stopColor="#fbbf24" stopOpacity=".08" /></radialGradient>
      </defs>
      <ellipse cx="150" cy="115" rx="110" ry="70" fill={mode === 'imm' ? 'url(#imm)' : '#0a0a0a'} stroke="#6366f1" strokeWidth="1.5" />
      <text x="150" y="196" textAnchor="middle" fill="#a5b4fc" fontSize="11">the world</text>
      {dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.5} fill={mode === 'imm' ? '#fde68a' : '#a3a3a3'} />)}
      {mode === 'trans' && (
        <g>
          <circle cx="250" cy="28" r="18" fill="#fbbf24" />
          {[0, 1, 2, 3, 4].map(k => <line key={k} x1={240 - k * 4} y1={44 + k * 2} x2={180 - k * 22} y2={90 + k * 10} stroke="#fbbf24" strokeOpacity=".4" strokeDasharray="3 4" />)}
          <text x="250" y="62" textAnchor="middle" fill="#fcd34d" fontSize="10">beyond</text>
        </g>
      )}
      {mode === 'imm' && <text x="150" y="40" textAnchor="middle" fill="#fcd34d" fontSize="10">within everything</text>}
    </svg>
  );
}

function Beyond() {
  const [mode, setMode] = useState<'trans' | 'imm'>('trans');
  const analogies = [
    { t: 'An author and her novel', trans: 'The author is outside the book. No character can meet her, yet the whole story depends on her.', imm: 'The author\'s style is on every page. You meet her in every sentence, not outside it.' },
    { t: 'A video game', trans: 'The programmer exists outside the game world, and wrote its rules.', imm: 'The physics engine runs inside every frame. It isn\'t anywhere in particular; it\'s everywhere.' },
    { t: 'The sea', trans: 'The moon pulls the tides from far away.', imm: 'Salt is dissolved in every single drop.' },
  ];
  return (
    <div className="space-y-8">
      <div className="space-y-3"><Kicker>Up there, or in here?</Kicker><Title><span className="font-serif italic">Transcendence</span> vs <span className="font-serif italic">immanence</span></Title></div>
      <p className="text-neutral-400 leading-relaxed">Whatever is most real, most important, most "ultimate" (God, the Good, Reason, Being): is it <W>transcendent</W>, beyond and above the world? Or <W>immanent</W>, right here inside it?</p>
      <Panel>
        <div className="flex gap-2">
          {(['trans', 'imm'] as const).map(m => (
            <button key={m} onClick={() => setMode(m)} className={cn('px-4 py-2 rounded-full text-sm border min-h-11', mode === m ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-neutral-700 text-neutral-400')}>
              {m === 'trans' ? 'Transcendent' : 'Immanent'}
            </button>
          ))}
        </div>
        <BeyondDiagram mode={mode} />
        <div className="grid gap-2 sm:grid-cols-3">
          {analogies.map(a => (
            <div key={a.t} className="p-3 rounded-lg bg-black border border-neutral-800 text-sm space-y-1">
              <p className="text-indigo-300 text-xs font-mono">{a.t}</p>
              <p className="text-neutral-300">{mode === 'trans' ? a.trans : a.imm}</p>
            </div>
          ))}
        </div>
        <p className="text-sm text-neutral-500">{mode === 'trans' ? 'Team transcendent: Plato\'s Forms, the creator God of Judaism, Christianity and Islam, Kant\'s things-in-themselves (sort of).' : 'Team immanent: Heraclitus\'s fire, the Stoics\' logos ("like honey through a honeycomb"), Spinoza\'s God-or-Nature, Hegel\'s Spirit in history.'}</p>
      </Panel>
      <Discuss>If the ultimate is <W>immanent</W>, is a rock sacred? Is a phone? If it's <W>transcendent</W>, why should this world matter at all? Which picture makes you feel more at home?</Discuss>
    </div>
  );
}

// ---------- 6. Plato's Forms ----------

function PerfectCircle() {
  const ref = useRef<HTMLCanvasElement>(null);
  const pts = useRef<[number, number][]>([]);
  const drawing = useRef(false);
  const [score, setScore] = useState<number | null>(null);
  const [best, setBest] = useState(0);
  const S = 300;

  const paint = () => {
    const c = ref.current; if (!c) return;
    const g = c.getContext('2d'); if (!g) return;
    c.width = S * 2; c.height = S * 2; g.setTransform(2, 0, 0, 2, 0, 0);
    g.fillStyle = '#0a0a0a'; g.fillRect(0, 0, S, S);
    g.fillStyle = '#525252'; g.beginPath(); g.arc(S / 2, S / 2, 2.5, 0, Math.PI * 2); g.fill();
    const p = pts.current; if (p.length < 2) return;
    g.strokeStyle = '#a5b4fc'; g.lineWidth = 3; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(p[0][0], p[0][1]); p.forEach(q => g.lineTo(q[0], q[1])); g.stroke();
  };
  useEffect(paint, []);

  const at = (e: React.PointerEvent): [number, number] => {
    const b = (e.target as HTMLCanvasElement).getBoundingClientRect();
    return [(e.clientX - b.left) / b.width * S, (e.clientY - b.top) / b.height * S];
  };
  const finish = () => {
    if (!drawing.current) return; drawing.current = false;
    const p = pts.current; if (p.length < 12) { setScore(null); return; }
    const cx = p.reduce((a, q) => a + q[0], 0) / p.length, cy = p.reduce((a, q) => a + q[1], 0) / p.length;
    const rs = p.map(q => Math.hypot(q[0] - cx, q[1] - cy)), r = rs.reduce((a, b) => a + b, 0) / rs.length;
    const sd = Math.sqrt(rs.reduce((a, b) => a + (b - r) ** 2, 0) / rs.length);
    let turn = 0;
    for (let i = 1; i < p.length; i++) { let d = Math.atan2(p[i][1] - cy, p[i][0] - cx) - Math.atan2(p[i - 1][1] - cy, p[i - 1][0] - cx); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; turn += d; }
    const cover = Math.min(1, Math.abs(turn) / (2 * Math.PI)), gap = Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) / Math.max(r, 1);
    const sc = r < 25 ? 0 : Math.max(0, Math.min(99.4, 100 * (1 - sd / r * 3.2) * cover - gap * 12));
    setScore(Math.round(sc * 10) / 10); setBest(b => Math.max(b, Math.round(sc * 10) / 10));
  };
  return (
    <Panel>
      <Kicker>Draw a perfect circle</Kicker>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,300px)_1fr] items-start">
        <canvas ref={ref} className="w-full aspect-square rounded-xl border border-neutral-700 touch-none cursor-crosshair" aria-label="Drawing area: draw a circle around the dot"
          onPointerDown={e => { (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId); drawing.current = true; pts.current = [at(e)]; setScore(null); paint(); }}
          onPointerMove={e => { if (!drawing.current) return; pts.current.push(at(e)); paint(); }}
          onPointerUp={finish} onPointerCancel={finish} />
        <div className="space-y-3 text-sm text-neutral-400 leading-relaxed">
          <p>Draw a circle around the dot, in one go. Try as many times as you like.</p>
          {score !== null && <p className="text-4xl font-light text-white">{score}%<span className="text-sm text-neutral-500"> perfect</span></p>}
          {best > 0 && <p className="text-xs text-neutral-500">Your best: {best}%</p>}
          {score !== null && <p>You will never get 100%. Nobody ever has: not with a compass, not with a laser, not on a computer screen made of square pixels. <W>So how do you know what 100% would look like?</W></p>}
        </div>
      </div>
    </Panel>
  );
}

function Forms() {
  return (
    <div className="space-y-8">
      <div className="space-y-3"><Kicker>Plato (c. 428 to 348 BCE)</Kicker><Title>The world of <span className="font-serif italic">Forms</span></Title></div>
      <PerfectCircle />
      <p className="text-neutral-400 leading-relaxed">Plato's answer: you have never seen a perfect circle, but you <W>know</W> one, with your mind. It is a <W>Form</W>: perfect, eternal, unchanging, existing outside space and time. Every circle you draw is an imperfect copy that "participates" in the Form of Circle. Same for Beauty, Justice, Equality, even Horse. The world you see is a world of copies. The Forms are the originals, and more real than anything you can touch.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Panel><Eye className="w-5 h-5 text-indigo-400" /><h3 className="text-lg text-white">The visible world</h3><p className="text-neutral-400 text-sm">Changing, imperfect, many. Known by the senses. You can only have <span className="italic">opinions</span> (doxa) about it.</p></Panel>
        <Panel><Sun className="w-5 h-5 text-amber-400" /><h3 className="text-lg text-white">The world of Forms</h3><p className="text-neutral-400 text-sm">Eternal, perfect, one of each. Known by reason. The only proper object of <span className="italic">knowledge</span> (episteme). Transcendent.</p></Panel>
      </div>
      <MindBlower title="The slave boy who already knew geometry">
        In Plato's <span className="italic">Meno</span>, Socrates draws a square in the sand and asks an uneducated boy how to make a square twice the size. The boy gets it wrong, gets confused, and then, just by being asked questions, works out the right answer. Socrates never tells him anything. Plato's conclusion: the boy didn't learn it; he <span className="italic">remembered</span> it, from before he was born, when his soul knew the Forms. Learning is remembering.
      </MindBlower>
      <MindBlower title="Diogenes and the plucked chicken">
        Plato defined a human as "a featherless biped". Diogenes plucked a chicken, marched into the Academy and announced: "Behold, Plato's human!" Plato added "with broad, flat nails". If there is a perfect Form of Human, why is it so hard to define?
      </MindBlower>
      <Discuss>Is maths <W>discovered</W> (it was out there, waiting, like Plato thinks) or <W>invented</W> (like chess)? If invented, why does it describe planets nobody has visited? If discovered, where were we looking?</Discuss>
    </div>
  );
}

// ---------- 7. the lover of beauty ----------

const LADDER = [
  { r: 'One beautiful body', d: 'It starts with a crush. Diotima is completely serious about this.' },
  { r: 'All beautiful bodies', d: 'You notice the beauty you love in one person is the same beauty in others.' },
  { r: 'Beautiful minds', d: 'A beautiful character starts to matter more than a beautiful face.' },
  { r: 'Beautiful laws and ways of life', d: 'The beauty of fairness, of a community that works, of how people live together.' },
  { r: 'Beautiful knowledge', d: 'Maths, science, ideas: the beauty of a proof or a theory.' },
  { r: 'Beauty itself', d: 'Suddenly you see it: Beauty that is not beautiful in one way and ugly in another, not for a while, not to some people. The Form. Everything beautiful was borrowing from this.' },
];

function Love() {
  const [rung, setRung] = useState(0);
  return (
    <div className="space-y-8">
      <div className="space-y-3"><Kicker>Plato's Symposium (c. 385 BCE)</Kicker><Title>Philosophy is a kind of <span className="font-serif italic">love</span></Title></div>
      <p className="text-neutral-400 leading-relaxed"><span className="italic">Philo-sophia</span>: the love of wisdom. Not the possession of it. The <span className="italic">Symposium</span> is set at a drinking party where every guest has to make a speech in praise of Love (Eros). It's one of the funniest, strangest books in philosophy.</p>
      <MindBlower title="Where the idea of a 'soulmate' comes from">
        The comic poet Aristophanes tells the party that humans were once round: four arms, four legs, two faces. They cartwheeled around and were so powerful that Zeus sliced them in half, "like an egg cut with a hair". Ever since, we have been searching for our other half. Plato puts this in the mouth of a comedian, at a party, 2,400 years ago, and we still say "my other half".
      </MindBlower>
      <Panel>
        <Kicker>Diotima's ladder: climb it</Kicker>
        <p className="text-neutral-400 text-sm">Socrates says he learned about love from a woman, the priestess Diotima. Love, she says, is a ladder.</p>
        <ol className="space-y-2 flex flex-col-reverse">
          {LADDER.map((l, i) => (
            <li key={l.r} className={cn('p-3 rounded-lg border transition-all', i < rung ? 'border-indigo-500/30 bg-indigo-500/5' : i === rung ? 'border-amber-400/60 bg-amber-500/5' : 'border-neutral-900 opacity-30')}>
              <p className={cn('text-sm', i <= rung ? 'text-white' : 'text-neutral-600')}><span className="font-mono text-xs text-neutral-500 mr-2">{i + 1}</span>{i <= rung ? l.r : '?'}</p>
              {i === rung && <p className="text-xs text-neutral-400 mt-1">{l.d}</p>}
            </li>
          ))}
        </ol>
        <div className="flex gap-3">
          {rung < LADDER.length - 1 ? (
            <button onClick={() => setRung(r => r + 1)} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm min-h-11"><Heart className="w-4 h-4" /> Climb</button>
          ) : <p className="text-amber-300 text-sm">You've reached the top. Diotima says few ever do.</p>}
          {rung > 0 && <button onClick={() => setRung(0)} className="text-neutral-500 hover:text-neutral-300 text-sm min-h-11 flex items-center gap-1"><RotateCcw className="w-4 h-4" /> Start again</button>}
        </div>
      </Panel>
      <p className="text-neutral-400 leading-relaxed">Why is the philosopher a <W>lover</W>? Because, Diotima says, you only desire what you lack. The gods are already wise, so they don't philosophise. Fools think they're already wise, so they don't either. Only the in-between creature, who knows that they don't know, keeps reaching. "Platonic love" originally meant this climb, not "just friends".</p>
      <Discuss>Is a crush really the first step of philosophy? Can you love an idea the way you love a person? What's the most beautiful idea you know?</Discuss>
    </div>
  );
}

// ---------- 8. the cave ----------

const CAVE = [
  { t: 'Chained', d: 'Prisoners are chained from birth, facing a wall. Behind them, a fire. Between the fire and the prisoners, people carry puppets along a low wall. The prisoners see only shadows, and think the shadows are everything.', now: 'Today: your feed, your bubble, the opinions you grew up with and never questioned.', p: [52, 150] },
  { t: 'Turned around', d: 'One prisoner is freed and turned to face the fire. It hurts. The puppets look less real than the familiar shadows. He wants to turn back.', now: 'Today: the first time you found out adults don\'t know everything. It\'s uncomfortable.', p: [108, 140] },
  { t: 'Dragged up', d: 'He is dragged, complaining, up a steep, rough path towards the cave\'s mouth.', now: 'Today: education, according to Plato. (He did say "dragged".)', p: [232, 118] },
  { t: 'Outside', d: 'Dazzled, he can at first look only at shadows and reflections in water, then at real things, then at the stars at night.', now: 'Today: learning that the explanation behind the explanation is even stranger (atoms, evolution, relativity).', p: [302, 62] },
  { t: 'The sun', d: 'Finally he looks at the sun itself, and understands: it makes everything visible, and makes everything grow. The sun is the Form of the Good.', now: 'Today: is there any truth that would explain everything else? Would you want to see it?', p: [338, 50] },
  { t: 'Going back', d: 'He goes back down to free the others. In the dark he can\'t see, he stumbles, and they laugh at him. If he tried to drag them out, Plato says, they would kill him.', now: 'Plato\'s readers knew who he meant: Athens executed Socrates in 399 BCE.', p: [60, 140] },
];

function CaveScene({ step }: { step: number }) {
  const s = CAVE[step];
  const lit = step >= 3 && step <= 4;
  return (
    <svg viewBox="0 0 400 220" className="w-full rounded-xl border border-neutral-800" role="img" aria-label={`Plato's cave, stage ${step + 1}: ${s.t}`}>
      <rect width="400" height="220" fill={lit ? '#7dd3fc' : '#0c0a09'} />
      <rect x="250" y="0" width="150" height="86" fill={lit ? '#bae6fd' : '#1e3a5f'} />
      <circle cx="360" cy="26" r="15" fill="#fbbf24" opacity={step >= 3 && step <= 4 ? 1 : 0.35} />
      <path d="M0 60 Q120 40 250 86 L250 86 L400 86 L400 220 L0 220 Z" fill={lit ? '#292524' : '#1c1917'} />
      <rect x="250" y="80" width="150" height="10" fill="#4d7c0f" />
      <ellipse cx="300" cy="84" rx="20" ry="4" fill="#38bdf8" />
      <rect x="10" y="80" width="14" height="130" fill="#44403c" />
      {[0, 1, 2].map(k => <path key={k} d={`M${12} ${105 + k * 30} q6 -10 10 0 q-4 6 -10 0z`} fill="#000" opacity={step === 0 || step === 5 ? 0.9 : 0.5} />)}
      {[40, 64, 88].map(x => <g key={x} fill="#78716c"><circle cx={x} cy={150} r="5" /><rect x={x - 5} y={155} width="10" height="18" /></g>)}
      <rect x="120" y="160" width="60" height="10" fill="#57534e" />
      <path d="M135 160 l6 -14 l6 14z M155 160 q6 -12 12 0z" fill="#a8a29e" />
      <circle cx="205" cy="170" r={step === 1 ? 16 : 11} fill="#f97316" opacity=".9" />
      <circle cx="205" cy="166" r="6" fill="#fde047" />
      <path d="M215 180 Q230 130 250 90" stroke="#78716c" strokeWidth="5" fill="none" strokeDasharray="6 4" />
      <motion.g animate={{ x: s.p[0], y: s.p[1] }} transition={{ type: 'spring', stiffness: 60, damping: 14 }}>
        <circle cx="0" cy="-12" r="6" fill="#fde68a" />
        <rect x="-5" y="-6" width="10" height="18" fill="#fde68a" />
      </motion.g>
    </svg>
  );
}

function Cave() {
  const [step, setStep] = useState(0);
  const s = CAVE[step];
  return (
    <div className="space-y-8">
      <div className="space-y-3"><Kicker>Republic, Book VII</Kicker><Title>The allegory of the <span className="font-serif italic">cave</span></Title></div>
      <Panel>
        <CaveScene step={step} />
        <div className="flex flex-wrap gap-1">
          {CAVE.map((c, i) => (
            <button key={c.t} onClick={() => setStep(i)} className={cn('px-3 py-1.5 rounded-full text-xs border min-h-11', i === step ? 'bg-indigo-600 border-indigo-500 text-white' : i < step ? 'border-indigo-500/30 text-indigo-300' : 'border-neutral-800 text-neutral-500')}>{i + 1}. {c.t}</button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-2">
            <p className="text-neutral-200 leading-relaxed">{s.d}</p>
            <p className="text-sm text-amber-200/80">{s.now}</p>
          </motion.div>
        </AnimatePresence>
      </Panel>
      <MindBlower title="Plato invented The Matrix 2,400 years early">
        Chained people mistaking a projection for reality, one person freed, a painful awakening, and the others refusing to believe him. The Matrix (1999), The Truman Show (1998): the cave keeps being remade because it keeps feeling true.
      </MindBlower>
      <Discuss>Would you leave the cave if it meant losing everyone you know? Would you go back for them, knowing they'd laugh at you? (This is the question waiting for you in the Painted Stoa.)</Discuss>
    </div>
  );
}

// ---------- 9. Kant ----------

type Creature = 'human' | 'bee' | 'dog' | 'bat' | 'shrimp';
const CREATURES: { id: Creature; label: string; note: string }[] = [
  { id: 'human', label: 'Human', note: 'Three kinds of colour receptor. A plain yellow buttercup.' },
  { id: 'bee', label: 'Bee', note: 'Bees see ultraviolet. The same flower has a dark bullseye, like a landing strip pointing to the nectar.' },
  { id: 'dog', label: 'Dog', note: 'Two kinds of colour receptor. Yellows and blues, no reds. (Your red ball on green grass is nearly invisible to them.)' },
  { id: 'bat', label: 'Bat', note: 'Bats "see" by shouting and hearing the echoes. Thomas Nagel (1974): you could know every fact about a bat\'s brain and still not know what this is like.' },
  { id: 'shrimp', label: 'Mantis shrimp', note: '12 to 16 kinds of colour receptor. What does it see? We can\'t even imagine it. (Scientists still argue about what it does with them.)' },
];

function Flower({ c }: { c: Creature }) {
  const petal = { human: '#facc15', bee: '#fde047', dog: '#d6d3a1', bat: 'none', shrimp: 'url(#shrimp)' }[c];
  const center = { human: '#f97316', bee: '#4c1d95', dog: '#8a8a6a', bat: 'none', shrimp: '#ec4899' }[c];
  return (
    <svg viewBox="0 0 200 160" className="w-full max-w-xs mx-auto" role="img" aria-label={`A buttercup as a ${c} might perceive it`}>
      <defs>
        <linearGradient id="shrimp" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#22d3ee" /><stop offset=".3" stopColor="#a3e635" /><stop offset=".6" stopColor="#f472b6" /><stop offset="1" stopColor="#818cf8" /></linearGradient>
        <radialGradient id="uv"><stop offset="0" stopColor="#3b0764" /><stop offset=".55" stopColor="#6d28d9" stopOpacity=".9" /><stop offset="1" stopColor="#fde047" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="200" height="160" fill={c === 'dog' ? '#7c8a9e' : c === 'bat' ? '#0a0a0a' : '#14532d'} rx="10" />
      <line x1="100" y1="84" x2="100" y2="156" stroke={c === 'bat' ? '#525252' : c === 'dog' ? '#9a9a7a' : '#16a34a'} strokeWidth="4" />
      {c === 'bat' ? (
        [18, 32, 46, 60].map((r, i) => <circle key={r} cx="100" cy="76" r={r} fill="none" stroke="#a3a3a3" strokeOpacity={0.7 - i * 0.15} strokeDasharray="4 5" />)
      ) : (
        <g>
          {[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx="100" cy="50" rx="17" ry="26" fill={petal} stroke="#1c1917" strokeWidth="1" transform={`rotate(${a} 100 76)`} />)}
          {c === 'bee' && <circle cx="100" cy="76" r="30" fill="url(#uv)" />}
          <circle cx="100" cy="76" r="11" fill={center} />
        </g>
      )}
    </svg>
  );
}

function Kant() {
  const [c, setC] = useState<Creature>('human');
  const [tried, setTried] = useState(0);
  const tries = ['You take them off. Everything is still blue.', 'You rub your eyes. Still blue.', 'You realise: the glasses aren\'t on your face. They are your face. Space, time and cause-and-effect are how anything reaches you at all.'];
  return (
    <div className="space-y-8">
      <div className="space-y-3"><Kicker>Immanuel Kant (1724 to 1804)</Kicker><Title><span className="font-serif italic">Phenomena</span> and <span className="font-serif italic">noumena</span></Title></div>
      <Panel>
        <Kicker>Same flower, five worlds</Kicker>
        <div className="flex flex-wrap gap-1">
          {CREATURES.map(k => <button key={k.id} onClick={() => setC(k.id)} className={cn('px-3 py-1.5 rounded-full text-xs border min-h-11', c === k.id ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-neutral-700 text-neutral-400')}>{k.label}</button>)}
        </div>
        <Flower c={c} />
        <p className="text-sm text-neutral-400 text-center">{CREATURES.find(k => k.id === c)!.note}</p>
        <p className="text-sm text-white text-center">So which one is the flower <span className="italic">really</span>?</p>
      </Panel>
      <p className="text-neutral-400 leading-relaxed">Kant's answer: none of them, and you can never find out. We only ever know things as they <W>appear</W> to minds like ours: <W>phenomena</W>. What things are like <span className="italic">in themselves</span>, apart from any mind, the <W>noumenon</W> or <span className="italic">Ding an sich</span>, is forever out of reach. And it isn't just colour. Kant says space, time and cause-and-effect aren't things we find out there. They're the form our minds give to every experience.</p>
      <Panel className="border-blue-400/30 bg-blue-950/20">
        <div className="flex items-center gap-3"><Glasses className="w-6 h-6 text-blue-300" /><p className="text-blue-100">Imagine you were born wearing blue glasses that can never come off.</p></div>
        <button onClick={() => setTried(t => Math.min(t + 1, tries.length))} className="px-4 py-2 rounded-lg border border-blue-400/40 text-blue-200 text-sm min-h-11 hover:bg-blue-400/10" disabled={tried >= tries.length}>Take the glasses off</button>
        {tried > 0 && <motion.p key={tried} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-blue-200">{tries[tried - 1]}</motion.p>}
      </Panel>
      <Panel>
        <Kicker>Back to session 1: is Kant a solipsist?</Kicker>
        <div className="grid gap-2 text-sm">
          {[
            ['Naive realist', 'We see the world exactly as it is.'],
            ['Kant', 'The world out there is real, but we only ever know it as it appears to us. The form of experience comes from our minds.'],
            ['Berkeley (idealist)', 'There is nothing but minds and their ideas. "To be is to be perceived."'],
            ['Solipsist', 'Only MY mind is certain to exist. Everything else may be my dream.'],
          ].map(([w, d], i) => (
            <div key={w} className="flex gap-3 items-start p-3 rounded-lg bg-black border border-neutral-800">
              <span className="font-mono text-xs text-indigo-300 w-4 shrink-0 pt-0.5">{i + 1}</span>
              <span><W>{w}:</W> <span className="text-neutral-400">{d}</span></span>
            </div>
          ))}
        </div>
        <p className="text-xs text-neutral-500">From most confident about the outside world (1) to least (4). Kant was furious when reviewers called him an idealist like Berkeley, and added a "Refutation of Idealism" to his book.</p>
      </Panel>
      <MindBlower title="You don't even know yourself">
        Kant goes further: you don't know your own self as it really is, either. You only know yourself as you appear to yourself, in time, one thought after another. The "thing that thinks" behind your thoughts is a noumenon too. And the man who said all this walked through Königsberg at the same time every afternoon, so precisely that neighbours were said to set their clocks by him.
      </MindBlower>
      <Discuss>If no creature sees the world as it really is, is science just a better pair of glasses? Is there any way to step outside your own mind and check?</Discuss>
    </div>
  );
}

// ---------- 10. Hegel ----------

const DIALECTICS = [
  { t: 'Growing up', a: 'Child: "My parents are always right."', b: 'Teenager: "My parents are always wrong."', c: 'Adult: "They got some things right and some wrong, and I choose what to keep." Neither earlier stage is thrown away: both are kept, and lifted up.' },
  { t: 'Music', a: 'A style with strict rules: classical, then rock.', b: 'A rebellion that smashes the rules: punk, noise.', c: 'A new genre that keeps the energy of the rebellion and builds new rules from it, which the next generation rebels against.' },
  { t: 'Freedom', a: '"Freedom means doing whatever I want."', b: '"But if everyone does whatever they want, nobody is safe and nobody is free."', c: '"Freedom is living under laws and institutions we make together." (Hegel\'s actual view.)' },
  { t: 'Being', a: 'Pure Being: the world simply is.', b: 'But pure Being, with no qualities at all, is indistinguishable from pure Nothing.', c: 'Becoming: things coming to be and passing away. This is the opening move of Hegel\'s Science of Logic (1812).' },
];

function Hegel() {
  const [i, setI] = useState(0);
  const [stage, setStage] = useState(0);
  const d = DIALECTICS[i];
  return (
    <div className="space-y-8">
      <div className="space-y-3"><Kicker>G. W. F. Hegel (1770 to 1831)</Kicker><Title>Reality moves like an <span className="font-serif italic">argument</span></Title></div>
      <p className="text-neutral-400 leading-relaxed">Plato had two worlds. Kant had a wall between us and things-in-themselves. Hegel tears the wall down: there is one reality, and it is <W>Spirit</W> (<span className="italic">Geist</span>): mind, reason, coming to know itself through nature and through human history. And it moves by <W>dialectic</W>: a position, its contradiction, and a higher unity that keeps the best of both. His word for that last step, <span className="italic">Aufhebung</span>, means to cancel, to preserve and to lift up, all at once.</p>
      <Panel>
        <Kicker>The dialectic machine</Kicker>
        <div className="flex flex-wrap gap-1">
          {DIALECTICS.map((x, k) => <button key={x.t} onClick={() => { setI(k); setStage(0); }} className={cn('px-3 py-1.5 rounded-full text-xs border min-h-11', k === i ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-neutral-700 text-neutral-400')}>{x.t}</button>)}
        </div>
        <div className="space-y-2">
          {[d.a, d.b, d.c].map((line, k) => k <= stage && (
            <motion.div key={d.t + k} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className={cn('p-3 rounded-lg border text-sm', k === 2 ? 'border-amber-400/40 bg-amber-500/5 text-amber-100' : 'border-neutral-800 bg-black text-neutral-300')} style={{ marginLeft: k * 16 }}>
              <span className="font-mono text-xs text-neutral-500 mr-2">{['claim', 'contradiction', 'higher unity'][k]}</span>{line}
            </motion.div>
          ))}
        </div>
        {stage < 2 ? (
          <button onClick={() => setStage(s => s + 1)} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm min-h-11"><Orbit className="w-4 h-4" /> {stage === 0 ? 'Contradict it' : 'Lift it up'}</button>
        ) : <p className="text-xs text-neutral-500">And the higher unity becomes the next claim, and gets contradicted, and so on. Not a circle: a spiral.</p>}
      </Panel>
      <MindBlower title="The world-soul on horseback">
        Jena, 13 October 1806. Hegel was finishing his <span className="italic">Phenomenology of Spirit</span> as Napoleon's army took the town. He wrote to a friend: "I saw the Emperor, this world-soul, riding out of the city... concentrated here at a single point, astride a horse, reaching out over the world and mastering it." For Hegel, Spirit moves through history, and that day it rode a horse.
      </MindBlower>
      <MindBlower title="The master and the slave">
        Two people fight for recognition. One gives in and becomes the slave; the other becomes the master. But the twist: the master ends up dependent and stuck, while the slave, by working and shaping the world, comes to see his own mind in what he has made. The one with no power ends up more free.
      </MindBlower>
      <p className="text-neutral-400 text-sm leading-relaxed">Fun fact: "thesis, antithesis, synthesis" was Fichte's phrase. Hegel almost never used it. And his most quoted line is about being too late: "The owl of Minerva spreads its wings only with the falling of dusk." We only understand an age once it's ending.</p>
      <Discuss>Find a dialectic in your own life: a belief you had, the opposite belief you swung to, and where you've ended up. Does history really go somewhere, or is "progress" a story we tell?</Discuss>
    </div>
  );
}

// ---------- 11. idealism vs materialism ----------

const IM_QUIZ: QuizItem[] = [
  { q: '"To be is to be perceived." A tree exists only as an idea in a mind (and when nobody is looking, God keeps it in mind).', opts: ['Idealism', 'Materialism'], ans: 0,
    why: 'Bishop George Berkeley (1710). A famous limerick mocks him: a tree in the college quad would blink out of existence whenever nobody was about, unless God was always watching.' },
  { q: '"Nothing exists except atoms and empty space; everything else is opinion."', opts: ['Idealism', 'Materialism'], ans: 1,
    why: 'Democritus, about 400 BCE: the original materialist. Colours, tastes and smells are just how atoms affect us.' },
  { q: '"It is not the consciousness of men that determines their being, but their social being that determines their consciousness."', opts: ['Idealism', 'Materialism'], ans: 1,
    why: 'Karl Marx (1859). He took Hegel\'s dialectic and "turned it right side up": not Spirit driving history, but work, tools, and who owns what. Your ideas grow out of your material life.' },
  { q: '"What is rational is actual, and what is actual is rational." Reality is ultimately Spirit coming to know itself.', opts: ['Idealism', 'Materialism'], ans: 0,
    why: 'Hegel: absolute idealism. Mind, or reason, is the deepest truth of reality. Marx studied him in Berlin, admired him, and flipped him.' },
  { q: 'A neuroscientist: "Every thought you have is electrical activity in your brain. There is nothing else going on."', opts: ['Idealism', 'Materialism'], ans: 1,
    why: 'Modern physicalism, the most common view among scientists. Its hardest problem: why does any of that activity feel like something from the inside? This is called the hard problem of consciousness.' },
];

function Flip() {
  const [up, setUp] = useState(false);
  return (
    <div className="space-y-8">
      <div className="space-y-3"><Kicker>The oldest fight in philosophy</Kicker><Title><span className="font-serif italic">Idealism</span> vs <span className="font-serif italic">materialism</span></Title></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Panel><Brain className="w-5 h-5 text-indigo-400" /><h3 className="text-lg text-white">Idealism</h3><p className="text-neutral-400 text-sm">Mind, ideas or spirit come first. Matter depends on mind (or is just how mind appears). Plato, Berkeley, Hegel.</p></Panel>
        <Panel><Box className="w-5 h-5 text-indigo-400" /><h3 className="text-lg text-white">Materialism</h3><p className="text-neutral-400 text-sm">Matter comes first. Mind depends on matter (brains, bodies, economies). Democritus, Hobbes, Marx, most neuroscience.</p></Panel>
      </div>
      <Panel className="text-center">
        <Kicker>Marx: "With Hegel, the dialectic is standing on its head. It must be turned right side up."</Kicker>
        <motion.div animate={{ rotate: up ? 0 : 180 }} transition={{ type: 'spring', stiffness: 50, damping: 12 }} className="inline-flex flex-col items-center gap-1 my-4">
          <span className="px-4 py-2 rounded-lg bg-indigo-500/20 border border-indigo-500/40 text-indigo-100 text-sm">{up ? 'ideas, laws, religion, art' : 'matter, work, economy'}</span>
          <span className="text-neutral-500 text-lg">↑</span>
          <span className="px-4 py-2 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-100 text-sm">{up ? 'matter, work, economy' : 'ideas, laws, religion, art'}</span>
        </motion.div>
        <p className="text-sm text-neutral-400">{up ? 'Marx: the material base comes first, and ideas grow out of it.' : 'Hegel, as Marx saw him: upside down, with ideas holding everything up.'}</p>
        <button onClick={() => setUp(u => !u)} className="mx-auto flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm min-h-11"><RotateCcw className="w-4 h-4" /> Flip Hegel</button>
      </Panel>
      <Quiz items={IM_QUIZ} label="Mind first, or matter first?" />
      <MindBlower title="'I refute it thus!'">
        When Samuel Johnson was told about Berkeley's idealism in 1763, he kicked a large stone so hard he rebounded, and said: "I refute it thus." Did he? Berkeley would reply that the kick, the stone and the sore toe are all perceptions too. Kicking proves the stone is solid. Does it prove it's made of matter?
      </MindBlower>
      <Discuss>Where do your opinions come from: from thinking (idealism's answer) or from your family, your money, your phone, your neighbourhood (Marx's answer)? Be honest. And can a materialist explain why a strawberry <span className="italic">tastes</span> of anything?</Discuss>
    </div>
  );
}

// ---------- 12. your metaphysics ----------

type Prof = { stuff: string; first: string; ult: string; know: string };
const PQ: { k: keyof Prof; q: string; opts: [string, string][] }[] = [
  { k: 'stuff', q: 'Deep down, reality is made of...', opts: [['one', 'One kind of thing'], ['two', 'Two: mind and matter'], ['many', 'Many different things']] },
  { k: 'first', q: 'Which comes first?', opts: [['mind', 'Mind: ideas, reason, spirit'], ['matter', 'Matter: atoms, bodies, brains'], ['both', 'Neither: they are two sides of one thing']] },
  { k: 'ult', q: 'Whatever is most real is...', opts: [['beyond', 'Beyond this world (transcendent)'], ['within', 'Right here, in the world (immanent)']] },
  { k: 'know', q: 'Can we know reality as it really is?', opts: [['reason', 'Yes, by careful reasoning'], ['appear', 'No, only as it appears to us'], ['history', 'Slowly, through history and work']] },
];
const THINKERS: { n: string; p: Prof; line: string }[] = [
  { n: 'Plato', p: { stuff: 'two', first: 'mind', ult: 'beyond', know: 'reason' }, line: 'The real world is the world of Forms. Climb out of the cave.' },
  { n: 'Kant', p: { stuff: 'two', first: 'mind', ult: 'beyond', know: 'appear' }, line: 'The world is real, but you only ever meet it through your mind\'s spectacles.' },
  { n: 'Hegel', p: { stuff: 'one', first: 'mind', ult: 'within', know: 'history' }, line: 'Reality is Spirit, coming to know itself through history. Including through you.' },
  { n: 'Marx', p: { stuff: 'one', first: 'matter', ult: 'within', know: 'history' }, line: 'Philosophers have only interpreted the world. The point is to change it.' },
  { n: 'Spinoza', p: { stuff: 'one', first: 'both', ult: 'within', know: 'reason' }, line: 'One substance, God or Nature, and you are a wave on its sea.' },
  { n: 'Descartes', p: { stuff: 'two', first: 'mind', ult: 'beyond', know: 'reason' }, line: 'I think, therefore I am: a mind, somehow steering a body.' },
  { n: 'Democritus', p: { stuff: 'many', first: 'matter', ult: 'within', know: 'reason' }, line: 'Atoms and the void. Everything else is opinion. (And laugh about it.)' },
  { n: 'Berkeley', p: { stuff: 'many', first: 'mind', ult: 'beyond', know: 'appear' }, line: 'To be is to be perceived. Nothing but minds and their ideas.' },
  { n: 'William James', p: { stuff: 'many', first: 'both', ult: 'within', know: 'appear' }, line: 'A pluralistic universe: many things, loosely connected, no single story.' },
];

function Profile() {
  const [a, setA] = useState<Partial<Prof>>({});
  const done = PQ.every(q => a[q.k]);
  const ranked = done ? THINKERS.map(t => ({ t, s: PQ.filter(q => t.p[q.k] === a[q.k]).length })).sort((x, y) => y.s - x.s) : [];
  return (
    <div className="space-y-8">
      <div className="space-y-3"><Kicker>Your turn</Kicker><Title>What's <span className="font-serif italic">your</span> metaphysics?</Title></div>
      <p className="text-neutral-400 leading-relaxed">Four questions. No right answers, only defensible ones. Then find someone who got a different philosopher and argue.</p>
      <div className="space-y-4">
        {PQ.map(q => (
          <Panel key={q.k}>
            <p className="text-white">{q.q}</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {q.opts.map(([v, l]) => (
                <button key={v} onClick={() => setA(o => ({ ...o, [q.k]: v }))} className={cn('text-left p-3 rounded-xl border text-sm min-h-11', a[q.k] === v ? 'border-indigo-500 bg-indigo-500/10 text-indigo-100' : 'border-neutral-800 bg-black text-neutral-300 hover:border-neutral-600')}>{l}</button>
              ))}
            </div>
          </Panel>
        ))}
      </div>
      {done && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <Panel className="border-amber-400/30">
            <Kicker>Your closest match</Kicker>
            <p className="text-4xl font-light text-white">{ranked[0].t.n}</p>
            <p className="font-serif italic text-amber-100">"{ranked[0].t.line}"</p>
            <p className="text-sm text-neutral-400">Also close: {ranked.slice(1, 3).map(r => r.t.n).join(' and ')}. Your opposite: <W>{ranked[ranked.length - 1].t.n}</W>. Go and find someone who got them.</p>
            <button onClick={() => setA({})} className="text-indigo-400 hover:text-indigo-300 text-sm flex items-center gap-1 min-h-11"><Eraser className="w-4 h-4" /> Start again</button>
          </Panel>
        </motion.div>
      )}
      <Panel>
        <Kicker>Word bank</Kicker>
        <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2 text-sm">
          {[
            ['Metaphysics', 'what reality is ultimately like'], ['Ontology', 'the study of what exists, and how'], ['Monism', 'one basic kind of stuff'], ['Dualism', 'two (usually mind and matter)'],
            ['Pluralism', 'many'], ['Transcendent', 'beyond the world'], ['Immanent', 'within the world'], ['Form (Plato)', 'the perfect, eternal original of a thing'],
            ['Phenomenon (Kant)', 'a thing as it appears to us'], ['Noumenon (Kant)', 'a thing as it is in itself'], ['Dialectic (Hegel)', 'claim, contradiction, higher unity'],
            ['Idealism', 'mind comes first'], ['Materialism', 'matter comes first'],
          ].map(([t, d]) => <div key={t}><dt className="inline text-white">{t}: </dt><dd className="inline text-neutral-400">{d}</dd></div>)}
        </dl>
      </Panel>
    </div>
  );
}

// ---------- 13. into the Agora ----------

function Agora() {
  const href = 'world/index.html';
  return (
    <div className="space-y-8">
      <div className="space-y-3"><Kicker>Now do it</Kicker><Title>Into the <span className="font-serif italic">Agora</span></Title></div>
      <p className="text-neutral-400 text-lg leading-relaxed">The Agora has grown. Walk out into the square and you'll find two new buildings: the <W>Painted Stoa</W>, where you argue by standing, and the <W>Academy</W>, Plato's school, which you have to escape.</p>
      <a href={href} className="group inline-flex items-center gap-3 px-8 py-4 bg-indigo-600 rounded-full text-white font-medium hover:bg-indigo-500 transition-colors">
        <DoorOpen className="w-5 h-5" /> Enter the Agora <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </a>
      <div className="grid gap-4 sm:grid-cols-2">
        <Panel>
          <Flame className="w-5 h-5 text-indigo-400" />
          <h3 className="text-lg text-white">The Painted Stoa: debates</h3>
          <ul className="text-neutral-400 text-sm space-y-2 list-disc pl-5">
            <li>A question goes up on the stone ("Does a hole exist?", "Would you leave the cave?"). Each answer has a coloured area on the floor.</li>
            <li><W>Walk to the area you agree with.</W> Everyone sees the head-counts live. The side panel throws the hardest objection at your position.</li>
            <li>Argue in the chat, or out loud, with people standing elsewhere. Change your mind by walking.</li>
            <li>The club leader (unlock with the leader key) moves everyone to the next question.</li>
          </ul>
        </Panel>
        <Panel>
          <Ship className="w-5 h-5 text-indigo-400" />
          <h3 className="text-lg text-white">The Academy: escape room</h3>
          <ul className="text-neutral-400 text-sm space-y-2 list-disc pl-5">
            <li>Teams of 3 or 4, about 30 to 40 minutes. Teammates type the same team name at the ACADEMY door.</li>
            <li>Five rooms: the Cave, the Symposium, Kant's (very blue) study, Hegel's lecture hall, and the Workshop of Being.</li>
            <li>The last room has unlabelled diagrams to match to Plato, Kant, Hegel and Marx, and a drawing board where your team draws how a table exists next to how a friendship, gravity or a hole exists.</li>
            <li>Every team's drawing goes up in the Stoa's Gallery. Finish by going and arguing about them.</li>
          </ul>
        </Panel>
      </div>
      <Panel>
        <Kicker>Debrief questions</Kicker>
        <ul className="text-neutral-400 text-sm space-y-2 list-disc pl-5">
          <li>Which debate question split the Stoa most evenly? Did anybody walk to a different area during the argument? What changed their mind?</li>
          <li>Look at another team's drawing. How did they show a friendship existing? Is that how you'd draw it?</li>
          <li>Plato, Kant, Hegel, Marx: whose diagram is closest to how the world feels to you? Whose is closest to how it really is? Are those the same?</li>
          <li>You spent the session in a world made of code, seen on a screen. Which room in it was most real?</li>
        </ul>
      </Panel>
      <div className="flex items-center gap-3 text-neutral-500 text-sm"><InfinityIcon className="w-4 h-4" /><Link2 className="w-4 h-4" /><span>Next session: you'll need everything from all three.</span></div>
    </div>
  );
}

const SECTIONS = [
  { id: 'bridge', label: 'What exists?', C: Bridge },
  { id: 'words', label: 'The words', C: Words },
  { id: 'ways', label: 'Ways of existing', C: Ways },
  { id: 'many', label: 'One, two, many', C: OneTwoMany },
  { id: 'beyond', label: 'Beyond or within', C: Beyond },
  { id: 'forms', label: 'Plato\'s Forms', C: Forms },
  { id: 'love', label: 'Lover of beauty', C: Love },
  { id: 'cave', label: 'The cave', C: Cave },
  { id: 'kant', label: 'Kant', C: Kant },
  { id: 'hegel', label: 'Hegel', C: Hegel },
  { id: 'flip', label: 'Mind or matter', C: Flip },
  { id: 'you', label: 'Your metaphysics', C: Profile },
  { id: 'agora', label: 'Into the Agora', C: Agora },
];

export default function MetaLesson() {
  const [i, setI] = useState(0);
  const S = SECTIONS[i];
  useEffect(() => { window.scrollTo({ top: 0 }); }, [i]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight') setI(n => Math.min(SECTIONS.length - 1, n + 1));
      if (e.key === 'ArrowLeft') setI(n => Math.max(0, n - 1));
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="min-h-screen bg-black text-neutral-100 font-sans selection:bg-indigo-500/30">
      <div className="fixed inset-0 z-0 pointer-events-none bg-[radial-gradient(circle_at_50%_30%,_rgba(67,56,202,0.12),_transparent_70%)]" />
      <main className="max-w-3xl mx-auto px-6 pt-20 pb-28 relative z-10">
        <nav className="flex flex-wrap gap-2 mb-8" aria-label="Lesson sections">
          {SECTIONS.map((s, k) => (
            <button key={s.id} onClick={() => setI(k)}
              className={cn('px-3 py-1.5 rounded-full text-xs border transition-colors',
                k === i ? 'bg-indigo-600 border-indigo-500 text-white' : k < i ? 'border-indigo-500/30 text-indigo-300' : 'border-neutral-800 text-neutral-500 hover:text-neutral-300')}>
              {s.label}
            </button>
          ))}
        </nav>
        <div className="w-full bg-neutral-900 border border-neutral-800 h-1 mb-10 rounded-full overflow-hidden">
          <motion.div className="bg-indigo-500 h-full" animate={{ width: `${((i + 1) / SECTIONS.length) * 100}%` }} />
        </div>
        <AnimatePresence mode="wait">
          <motion.section key={S.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <S.C />
          </motion.section>
        </AnimatePresence>
        <div className="flex justify-between pt-12">
          <button disabled={i === 0} onClick={() => setI(n => n - 1)} className="flex items-center gap-2 px-5 py-2 rounded-lg border border-neutral-800 text-neutral-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          {i < SECTIONS.length - 1 && (
            <button onClick={() => setI(n => n + 1)} className="flex items-center gap-2 px-6 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-500/20">
              {SECTIONS[i + 1].label} <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
