/**
 * Session 2: Logic. Builds on the solipsism session (App.tsx).
 * Same look: black void, indigo accent, serif-italic headings, motion transitions.
 */
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft, ArrowRight, Brain, Check, X, Scissors, BookOpen, Triangle,
  AlertCircle, DoorOpen, Sparkles, Lightbulb, Users,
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

const Argument = ({ lines, conclusion }: { lines: string[]; conclusion: string }) => (
  <div className="font-serif text-lg text-neutral-200 space-y-1 pl-4 border-l-2 border-indigo-500/40">
    {lines.map((l, i) => (
      <p key={i}><span className="font-mono text-xs text-neutral-500 mr-3">P{i + 1}</span>{l}</p>
    ))}
    <p className="pt-2 border-t border-neutral-800 mt-2"><span className="font-mono text-xs text-indigo-400 mr-3">∴</span>{conclusion}</p>
  </div>
);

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
        <button onClick={() => { setI(0); setPick(null); setScore(0); }} className="text-indigo-400 hover:text-indigo-300 text-sm">Run it again</button>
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
          <button
            key={k}
            onClick={() => choose(k)}
            disabled={pick !== null}
            className={cn(
              'text-left p-3 rounded-xl border transition-all text-sm min-h-11',
              pick === null && 'bg-black border-neutral-800 hover:border-neutral-600 text-neutral-300',
              pick !== null && k === item.ans && 'bg-emerald-500/5 border-emerald-500/50 text-emerald-300',
              pick !== null && k === pick && k !== item.ans && 'bg-red-500/5 border-red-500/50 text-red-300',
              pick !== null && k !== pick && k !== item.ans && 'bg-black border-neutral-900 text-neutral-600',
            )}
          >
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
          <button onClick={() => { setI(n => n + 1); setPick(null); }} className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 text-sm">
            {i < items.length - 1 ? 'Next' : 'See score'} <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </Panel>
  );
}

// ---------- content ----------

const SYLLOGISM_QUIZ: QuizItem[] = [
  { q: <Argument lines={['All philosophers are curious.', 'Socrates is a philosopher.']} conclusion="Socrates is curious." />, opts: ['Valid', 'Invalid'], ans: 0,
    why: 'Valid. The classic shape: everything in group A has property B; Socrates is in A; so he has B.' },
  { q: <Argument lines={['All cats are mammals.', 'All dogs are mammals.']} conclusion="All dogs are cats." />, opts: ['Valid', 'Invalid'], ans: 1,
    why: 'Invalid: the undistributed middle. "Mammals" never links cats and dogs. Draw two circles inside a bigger one and they need not overlap.' },
  { q: <Argument lines={['All fish can fly.', 'Sharks are fish.']} conclusion="Sharks can fly." />, opts: ['Valid', 'Invalid'], ans: 0,
    why: 'Valid, but not sound. If the premises were true, the conclusion would have to be. Validity is about shape, not truth.' },
  { q: <Argument lines={['Some students are musicians.', 'Some musicians are night owls.']} conclusion="Some students are night owls." />, opts: ['Valid', 'Invalid'], ans: 1,
    why: 'Invalid. Two "some" premises never guarantee anything: the student-musicians and the night-owl musicians might be different people.' },
  { q: <Argument lines={['If it is raining, the street is wet.', 'The street is wet.']} conclusion="It is raining." />, opts: ['Valid', 'Invalid'], ans: 1,
    why: 'Invalid: "affirming the consequent". A street cleaner could have wet the street. Compare the valid form: if rain then wet; it is raining; so wet (modus ponens).' },
  { q: <Argument lines={['I think.', 'Whatever thinks, exists.']} conclusion="I exist." />, opts: ['Valid', 'Invalid'], ans: 0,
    why: 'Valid. This is Descartes\' cogito with its hidden second premise spelled out. Famous arguments often hide a premise like this.' },
];

const FALLACIES = [
  { name: 'Ad hominem', def: 'Attacking the person instead of their argument.', ex: '"Why listen to his views on school uniform? He can\'t even tie his own tie."' },
  { name: 'Straw man', def: 'Swapping someone\'s claim for a weaker version, then knocking that down.', ex: '"You want shorter homework? So you think we should never learn anything!"' },
  { name: 'Slippery slope', def: 'Claiming one step must lead to disaster, with no evidence for the chain.', ex: '"Phones in class today, no teachers by next year."' },
  { name: 'False dilemma', def: 'Pretending there are only two options when there are more.', ex: '"Either you\'re with us, or you\'re against us."' },
  { name: 'Post hoc', def: 'It came after, so it must have been caused by it.', ex: '"I started wearing this ring and my grades went up."' },
  { name: 'Circular reasoning', def: 'The conclusion is already assumed in the premises.', ex: '"My senses are reliable, because they tell me they are."' },
  { name: 'Appeal to popularity', def: 'Lots of people believe it, so it must be true.', ex: '"Everyone at school has this trainer, so it must be the best one."' },
  { name: 'Appeal to authority', def: 'Trusting a claim because of who says it, outside their expertise.', ex: '"A famous footballer says this vitamin cures colds."' },
  { name: 'Tu quoque', def: '"You do it too!": dodging a criticism by pointing at the critic.', ex: '"You say I shouldn\'t lie, but you lied last week."' },
  { name: 'Appeal to consequences', def: 'It would be awful if it were true, so it isn\'t.', ex: '"If we\'re not truly free, nothing would matter. So we must be free."' },
];

const FALLACY_QUIZ: QuizItem[] = [
  { q: '"Descartes also believed animals were machines, so why listen to his cogito?"', opts: ['Ad hominem', 'Straw man', 'Post hoc', 'False dilemma'], ans: 0,
    why: 'Ad hominem. Being wrong about animals doesn\'t make "I think, therefore I am" wrong. Judge the argument, not its author.' },
  { q: '"Either science can prove it with 100% certainty, or believing it is pure blind faith."', opts: ['False dilemma', 'Slippery slope', 'Circular reasoning', 'Tu quoque'], ans: 0,
    why: 'False dilemma. There\'s a third option: belief that is reasonable without being proven. That\'s exactly what induction gives us.' },
  { q: '"I can trust my memory, because I remember that it\'s always been accurate."', opts: ['Circular reasoning', 'Appeal to popularity', 'Ad hominem', 'Appeal to authority'], ans: 0,
    why: 'Circular. You use memory to vouch for memory. (Epistemologists take this worry seriously: can any faculty check itself?)' },
  { q: '"If there\'s no life after death, life would be meaningless. So there must be an afterlife."', opts: ['Appeal to consequences', 'Straw man', 'Post hoc', 'Bandwagon'], ans: 0,
    why: 'Appeal to consequences. How a belief makes you feel tells you nothing about whether it\'s true. (The argument could still be true for other reasons.)' },
  { q: 'Mia: "We should spend less of the budget on the football pitch." Leo: "So Mia hates sport and wants everyone to sit indoors all day!"', opts: ['Straw man', 'Ad hominem', 'False dilemma', 'Slippery slope'], ans: 0,
    why: 'Straw man. Mia made a claim about the budget. Leo swapped it for a silly claim that\'s easy to attack.' },
  { q: '"Ten million people have downloaded this diet app. It must work."', opts: ['Appeal to popularity', 'Appeal to authority', 'Circular reasoning', 'Tu quoque'], ans: 0,
    why: 'Appeal to popularity. How many people do something tells you about marketing, not about whether it works.' },
];

const KNOW_SORT: { s: string; a: 0 | 1; why: string }[] = [
  { s: 'All triangles have three sides.', a: 0, why: 'True by definition: a priori.' },
  { s: 'Snow is cold.', a: 1, why: 'You had to touch it: a posteriori.' },
  { s: 'I exist (thought by me, now).', a: 0, why: 'Descartes: known just by thinking it. Arguably the most certain thing there is.' },
  { s: 'Other people have minds.', a: 1, why: 'If you know it at all, it\'s from watching how they behave: a posteriori, and inductive.' },
  { s: '17 is a prime number.', a: 0, why: 'Pure reasoning, no experiment needed: a priori.' },
  { s: 'The bus will come at 8:10 tomorrow.', a: 1, why: 'Based on past experience (induction): a posteriori, and only probable.' },
];

// ---------- sections ----------

function Bridge() {
  return (
    <div className="space-y-8">
      <div className="space-y-3"><Kicker>Session 2 · from last time</Kicker><Title>Is solipsism <span className="font-serif italic">really</span> airtight?</Title></div>
      <p className="text-neutral-400 text-lg leading-relaxed">
        Last session ended with a big claim: <span className="text-indigo-200">"Solipsism is logically airtight, but practically impossible to live."</span> Every attempt to escape your own mind got pulled back in. Today we get the tools to check that claim properly. What does "airtight" actually mean? Is it valid? Sound? Simply impossible to disprove?
      </p>
      <Panel>
        <Kicker>The solipsist's argument, written out</Kicker>
        <Argument
          lines={['I can only ever directly know my own experiences.', 'If I can only know my own experiences, I can\'t know anything exists outside my mind.']}
          conclusion="I can't know anything exists outside my mind."
        />
      </Panel>
      <Discuss>Before we learn any terms: if you wanted to fight this argument, where would you attack it? The conclusion, the premises, or the step between them? Hold on to your answer. The next slide gives you the words for it.</Discuss>
    </div>
  );
}

function WhatIsLogic() {
  const grid = [
    { v: true, t: true, ex: 'All humans are mortal. You are human. So you are mortal.', tag: 'Valid + true premises = SOUND' },
    { v: true, t: false, ex: 'All cats can fly. Tom is a cat. So Tom can fly.', tag: 'Valid, but unsound' },
    { v: false, t: true, ex: 'Paris is in France. So grass is green.', tag: 'True things, terrible argument' },
    { v: false, t: false, ex: 'Some dogs bark. So the Moon is cheese.', tag: 'Hopeless all round' },
  ];
  return (
    <div className="space-y-8">
      <div className="space-y-3"><Kicker>What is logic?</Kicker><Title>The rules for when a conclusion <span className="font-serif italic">follows</span></Title></div>
      <p className="text-neutral-400 leading-relaxed">
        <span className="text-white">Logic</span> (from Greek <span className="italic">logos</span>: word, reason) studies arguments. An <span className="text-white">argument</span> is a set of claims, the <span className="text-white">premises</span>, offered as reasons for another claim, the <span className="text-white">conclusion</span>. Aristotle wrote the first logic textbook around 350 BCE, and it was the standard for about 2,000 years.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Panel><h3 className="text-xl text-white">Valid</h3><p className="text-neutral-400 text-sm leading-relaxed">If the premises were true, the conclusion <span className="text-white">could not</span> be false. It's about the shape of the argument, not about the facts.</p></Panel>
        <Panel><h3 className="text-xl text-white">Sound</h3><p className="text-neutral-400 text-sm leading-relaxed">Valid <span className="text-white">and</span> the premises really are true. A sound argument guarantees its conclusion is true.</p></Panel>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {grid.map((g, i) => (
          <div key={i} className={cn('p-4 rounded-xl border text-sm space-y-2', g.v && g.t ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-neutral-800 bg-neutral-950')}>
            <p className="font-mono text-[11px] text-neutral-500">{g.v ? 'valid' : 'invalid'} · premises {g.t ? 'true' : 'false'}</p>
            <p className="text-neutral-200 font-serif">{g.ex}</p>
            <p className={cn('text-xs', g.v && g.t ? 'text-emerald-300' : 'text-neutral-500')}>{g.tag}</p>
          </div>
        ))}
      </div>
      <Discuss>So when you disagree with a conclusion, you have exactly two moves: show the argument is <span className="text-white">invalid</span> (the conclusion doesn't follow), or show a <span className="text-white">premise is false</span>. Shouting at the conclusion isn't a move. Try it: "School uniforms make students equal, and equality is good, so uniforms are good." Which move would you make?</Discuss>
    </div>
  );
}

function Syllogisms() {
  return (
    <div className="space-y-8">
      <div className="space-y-3"><Kicker>Aristotle's machine</Kicker><Title>The <span className="font-serif italic">syllogism</span></Title></div>
      <p className="text-neutral-400 leading-relaxed">
        A syllogism has two premises and a conclusion, and uses three terms. The <span className="text-white">middle term</span> appears in both premises and links the other two together. Then it disappears from the conclusion.
      </p>
      <Panel>
        <Argument lines={['All humans are mortal.', 'Socrates is a human.']} conclusion="Socrates is mortal." />
        <div className="grid sm:grid-cols-3 gap-2 text-xs pt-2">
          <span className="p-2 rounded-lg bg-black border border-neutral-800"><span className="text-indigo-300">Major term:</span> mortal (the conclusion's predicate)</span>
          <span className="p-2 rounded-lg bg-black border border-neutral-800"><span className="text-indigo-300">Minor term:</span> Socrates (the conclusion's subject)</span>
          <span className="p-2 rounded-lg bg-black border border-neutral-800"><span className="text-indigo-300">Middle term:</span> human (the link)</span>
        </div>
      </Panel>
      <div className="flex gap-4 items-start text-sm text-neutral-400 leading-relaxed">
        <svg viewBox="0 0 140 100" className="w-36 shrink-0" aria-label="Euler diagram: Socrates inside humans inside mortals">
          <ellipse cx="70" cy="50" rx="66" ry="46" fill="none" stroke="#818cf8" strokeWidth="1.5" />
          <ellipse cx="62" cy="56" rx="38" ry="28" fill="none" stroke="#a5b4fc" strokeWidth="1.5" />
          <circle cx="56" cy="62" r="5" fill="#e0e7ff" />
          <text x="110" y="22" fill="#818cf8" fontSize="9">mortal</text>
          <text x="74" y="46" fill="#a5b4fc" fontSize="9">human</text>
          <text x="40" y="80" fill="#e0e7ff" fontSize="8">Socrates</text>
        </svg>
        <p><span className="text-white">Trick: draw circles.</span> If the conclusion is forced by the drawing (Socrates has no choice but to be inside "mortal"), it's valid. If you can draw the premises and still dodge the conclusion, it's invalid.</p>
      </div>
      <Quiz items={SYLLOGISM_QUIZ} label="Valid or invalid?" />
    </div>
  );
}

function Razor() {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-8">
      <div className="space-y-3"><Kicker>Choosing between explanations</Kicker><Title>Ockham's <span className="font-serif italic">razor</span></Title></div>
      <blockquote className="text-2xl font-serif italic text-indigo-200 leading-snug">"Plurality should never be posited without necessity."<span className="block text-sm not-italic text-neutral-500 mt-2">William of Ockham, English friar, c. 1287 to 1347</span></blockquote>
      <p className="text-neutral-400 leading-relaxed">
        When two explanations fit the evidence equally well, prefer the one that assumes less. The razor shaves off the extras. It's a <span className="text-white">rule of thumb</span>, not a proof: it tells you where to bet, not what's certainly true.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Panel><Kicker>Example</Kicker><p className="text-neutral-300 text-sm leading-relaxed">You hear scratching in the attic at night. Mice? Or a ghost who enjoys scratching? Both "explain" the noise. The ghost needs a whole extra category of being. Bet on mice.</p></Panel>
        <Panel><Kicker>The common mistake</Kicker><p className="text-neutral-300 text-sm leading-relaxed">"Simplest" doesn't mean "shortest". "Stuff just happens" assumes almost nothing, but it explains nothing either. You want the simplest explanation that <span className="text-white">still explains the evidence</span>.</p></Panel>
      </div>
      <Panel className="border-indigo-500/30">
        <Kicker>The razor in the wild</Kicker>
        <p className="text-neutral-300 leading-relaxed">Two explanations for the photos of astronauts on the Moon:</p>
        <p className="font-serif text-lg text-white">A: People went to the Moon in 1969.<br />B: The landings were faked in a studio, and around 400,000 NASA workers, plus every rival nation tracking the missions, have kept the secret for over 50 years.</p>
        <button onClick={() => setShow(s => !s)} className="text-indigo-400 hover:text-indigo-300 text-sm flex items-center gap-2"><Lightbulb className="w-4 h-4" />{show ? 'Hide' : 'Show'} what the razor says</button>
        {show && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-neutral-400 leading-relaxed border-t border-neutral-800 pt-3">
          Conspiracy theories usually fail the razor. Every piece of awkward evidence needs a new extra assumption (more people in on it, more hidden motives, more cover-ups). B isn't logically impossible, but it multiplies entities enormously to explain exactly what A explains with none. Can you think of a case where the complicated story turned out to be true?
        </motion.p>}
      </Panel>
      <Discuss>Is the razor a fact about the universe (nature really is simple), or just a habit of thinking? If you can't prove the razor works, should you still use it?</Discuss>
    </div>
  );
}

function Knowing() {
  const [picks, setPicks] = useState<(0 | 1 | null)[]>(KNOW_SORT.map(() => null));
  return (
    <div className="space-y-8">
      <div className="space-y-3"><Kicker>Two different questions</Kicker><Title>Deduction, induction, <span className="font-serif italic">a priori, a posteriori</span></Title></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Panel><Triangle className="w-5 h-5 text-indigo-400" /><h3 className="text-xl text-white">Deduction</h3><p className="text-neutral-400 text-sm leading-relaxed">If the premises are true, the conclusion is <span className="text-white">guaranteed</span>. Certain, but it only unpacks what was already in the premises.</p><p className="font-serif text-neutral-300 text-sm">All metals conduct. Copper is a metal. So copper conducts.</p></Panel>
        <Panel><Sparkles className="w-5 h-5 text-indigo-400" /><h3 className="text-xl text-white">Induction</h3><p className="text-neutral-400 text-sm leading-relaxed">From observed cases to a general rule or a prediction. Tells you something <span className="text-white">new</span>, but only ever probable.</p><p className="font-serif text-neutral-300 text-sm">Every swan I've seen is white. So all swans are white. (Then Australia.)</p></Panel>
      </div>
      <p className="text-neutral-400 leading-relaxed">That's a question about <span className="text-white">how an argument works</span>. A separate question is <span className="text-white">where your knowledge comes from</span>:</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Panel><Brain className="w-5 h-5 text-indigo-400" /><h3 className="text-xl text-white">A priori</h3><p className="text-neutral-400 text-sm leading-relaxed">Known <span className="text-white">before</span> (independent of) experience, by reasoning alone. Maths, definitions, logic itself.</p></Panel>
        <Panel><BookOpen className="w-5 h-5 text-indigo-400" /><h3 className="text-xl text-white">A posteriori</h3><p className="text-neutral-400 text-sm leading-relaxed">Known <span className="text-white">after</span> (through) experience. Science, history, what's in the fridge.</p></Panel>
      </div>
      <Panel>
        <Kicker>How they line up (usually)</Kicker>
        <div className="grid grid-cols-[auto_1fr_1fr] gap-2 text-sm">
          <span /><span className="text-indigo-300 font-mono text-xs">A PRIORI</span><span className="text-indigo-300 font-mono text-xs">A POSTERIORI</span>
          <span className="text-indigo-300 font-mono text-xs self-center">DEDUCTIVE</span>
          <span className="p-3 rounded-lg bg-black border border-neutral-800 text-neutral-300">Geometry proofs. Pure maths. The home ground.</span>
          <span className="p-3 rounded-lg bg-black border border-neutral-800 text-neutral-300">Valid deduction from observed premises ("all metals conduct").</span>
          <span className="text-indigo-300 font-mono text-xs self-center">INDUCTIVE</span>
          <span className="p-3 rounded-lg bg-black border border-neutral-800 text-neutral-300">Rare: "Goldbach's conjecture holds for every number we've checked, so it's probably true."</span>
          <span className="p-3 rounded-lg bg-black border border-neutral-800 text-neutral-300">All of science. The home ground.</span>
        </div>
      </Panel>
      <div className="space-y-3">
        <Kicker>Sort it: a priori or a posteriori?</Kicker>
        {KNOW_SORT.map((k, i) => (
          <div key={i} className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-neutral-200">{k.s}</span>
              <div className="flex gap-1">
                {(['a priori', 'a posteriori'] as const).map((lab, j) => (
                  <button key={j} onClick={() => setPicks(p => p.map((v, x) => (x === i ? (j as 0 | 1) : v)))}
                    className={cn('px-3 py-2 rounded-lg border text-xs min-h-11',
                      picks[i] === null && 'border-neutral-700 text-neutral-400 hover:border-neutral-500',
                      picks[i] === j && j === k.a && 'border-emerald-500/60 text-emerald-300 bg-emerald-500/5',
                      picks[i] === j && j !== k.a && 'border-red-500/60 text-red-300 bg-red-500/5',
                      picks[i] !== null && picks[i] !== j && 'border-neutral-800 text-neutral-600')}>{lab}</button>
                ))}
              </div>
            </div>
            {picks[i] !== null && <p className="text-xs text-neutral-500">{picks[i] === k.a ? 'Yes. ' : 'Not quite. '}{k.why}</p>}
          </div>
        ))}
      </div>
      <Panel className="border-indigo-500/30">
        <Kicker>The problem of induction</Kicker>
        <p className="text-neutral-300 text-sm leading-relaxed">
          Why trust induction at all? "Because it has always worked before" is itself an inductive argument, so it goes in a circle. David Hume (1748) argued that we have no non-circular reason to expect the future to resemble the past. Bertrand Russell's chicken was fed every morning for a year, and expected breakfast right up until the farmer wrung its neck.
        </p>
        <p className="text-neutral-400 text-sm leading-relaxed">Twist: Kant thought some knowledge is <span className="text-white">synthetic a priori</span>. It tells you something new, yet is known without experience (his example: 7 + 5 = 12). If he's right, pure reason can teach us about the world, not just about the meanings of words.</p>
      </Panel>
      <Discuss>All of science runs on induction, which can't be proven without going in a circle. Does that make science irrational, or does it show that certainty is the wrong standard to demand?</Discuss>
    </div>
  );
}

function Fallacies() {
  return (
    <div className="space-y-8">
      <div className="space-y-3"><Kicker>How arguments go wrong</Kicker><Title>Logical <span className="font-serif italic">fallacies</span></Title></div>
      <p className="text-neutral-400 leading-relaxed">A fallacy is a mistake in reasoning that can still sound convincing. Some are formal (the shape is broken, like the undistributed middle). Most of the famous ones are informal: the trick is in the content or the context. Spotting them is half of philosophy, and most of the internet.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {FALLACIES.map(f => (
          <div key={f.name} className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-1">
            <h3 className="text-white font-medium flex items-center gap-2"><AlertCircle className="w-4 h-4 text-indigo-400" />{f.name}</h3>
            <p className="text-neutral-400 text-sm">{f.def}</p>
            <p className="text-neutral-500 text-sm font-serif italic">{f.ex}</p>
          </div>
        ))}
      </div>
      <Quiz items={FALLACY_QUIZ} label="Spot the fallacy" />
      <Discuss>Careful: showing that an argument is fallacious doesn't show its conclusion is false. A bad argument can land on a true conclusion. Assuming otherwise has its own name: the fallacy fallacy. Can you think of a true claim people usually defend badly?</Discuss>
    </div>
  );
}

function Lyceum() {
  // Relative link: the site lives at one path and routes by #hash, so this resolves next to index.html.
  const href = 'lyceum/index.html';
  return (
    <div className="space-y-8">
      <div className="space-y-3"><Kicker>Put it to work</Kicker><Title>Escape the <span className="font-serif italic">Lyceum</span></Title></div>
      <p className="text-neutral-400 text-lg leading-relaxed">Athens, 335 BCE. You've stayed late at Aristotle's school and the doors have locked themselves. Walk the rooms, talk to the philosophers, and reason your way out: syllogisms, Ockham's barbershop, the library of knowing, a hall of sophists, and two guards, one of whom always lies.</p>
      <a href={href} className="group inline-flex items-center gap-3 px-8 py-4 bg-indigo-600 rounded-full text-white font-medium hover:bg-indigo-500 transition-colors">
        <DoorOpen className="w-5 h-5" /> Enter the Lyceum <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </a>
      <div className="grid gap-4 sm:grid-cols-2">
        <Panel>
          <Kicker>How to run it</Kicker>
          <ul className="text-neutral-400 text-sm space-y-2 list-disc pl-5">
            <li>Everyone opens the link on their own computer and types a name and a team name. Teammates type the same team name exactly. Teams of 3 or 4, about 25 to 30 minutes.</li>
            <li>You'll see everyone who is in the same room as you. Use the chat bar to talk (or your video call).</li>
            <li>Your team shares its progress. When anyone solves a puzzle, it's solved for the whole team, and doors open for everyone.</li>
            <li>Discuss before clicking: a wrong answer adds 15 seconds to the team's time, a hint adds 30.</li>
            <li>The Teams board shows every team's room and time live. The fastest team wins.</li>
          </ul>
        </Panel>
        <Panel>
          <Kicker>Debrief questions</Kicker>
          <ul className="text-neutral-400 text-sm space-y-2 list-disc pl-5">
            <li>Which puzzle split your team, and who turned out to be right?</li>
            <li>The two-guards puzzle is pure deduction. Which rooms needed induction or judgement instead?</li>
            <li>Which fallacy from the hall have you heard in real life this week?</li>
            <li>You trusted logic all the way out. Can logic prove that logic works?</li>
          </ul>
        </Panel>
      </div>
    </div>
  );
}

const SECTIONS = [
  { id: 'bridge', label: 'From solipsism', C: Bridge },
  { id: 'logic', label: 'What is logic', C: WhatIsLogic },
  { id: 'syllogism', label: 'Syllogisms', C: Syllogisms },
  { id: 'razor', label: 'Ockham\'s razor', C: Razor },
  { id: 'knowing', label: 'Ways of knowing', C: Knowing },
  { id: 'fallacies', label: 'Fallacies', C: Fallacies },
  { id: 'lyceum', label: 'Escape room', C: Lyceum },
];

export default function LogicLesson() {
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
