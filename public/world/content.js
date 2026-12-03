/* World content: every room is plain data. To add a wing for a new session:
   1. add its rooms below (give them the same `wing` name and an `order` 0,1,2...),
   2. point a door in the Agora at the first room (`to: 'roomId'`),
   3. give the wing's first room a door back (`to: 'agora'`).
   Puzzle types: info (text only), choice (q, opts, ans), sort (cats, items), code (accept).
   Object types the engine can draw: npc, statue, chicken, tablet, shelf, desk, plinth, easel,
   column, pole, amphora, plant, bench, fountain (2x2: fw/fh). Look names come from LOOKS. */

const INK = '#1d1410';

export const LOOKS = {
  aristotle: { skin: '#e0a77a', hair: '#d9d4c7', beard: '#d9d4c7', robe: '#f1ece0', trim: '#2d5fa8', laurel: 1 },
  socrates: { skin: '#d9a27a', hair: '#bdb6a8', beard: '#bdb6a8', robe: '#a68a64', trim: '#5e4a32', tonsure: 1 },
  ockham: { skin: '#e7b48c', hair: '#6b4a2a', robe: '#7a5332', trim: '#3e2a17', tonsure: 1 },
  kant: { skin: '#efc6a3', hair: '#f4f1ea', robe: '#33415c', trim: '#c9a23f', wig: 1 },
  statue: { skin: '#e3ddd0', hair: '#cfc8b8', robe: '#ece6da', trim: '#cfc8b8' },
  statueB: { skin: '#e3ddd0', hair: '#cfc8b8', robe: '#ece6da', trim: '#cfc8b8', beard: '#cfc8b8' },
  s1: { skin: '#b97a4f', hair: '#1d1410', robe: '#b3312a', trim: '#e7b041' },
  s2: { skin: '#e3b088', hair: '#a0522d', robe: '#2d5fa8', trim: '#f3e2bf', beard: '#a0522d' },
  s3: { skin: '#8d5a3b', hair: '#1d1410', robe: '#e7b041', trim: '#b3312a', laurel: 1 },
  s4: { skin: '#d69b6e', hair: '#5a3a22', robe: '#5d8a3a', trim: '#1d1410' },
  s5: { skin: '#f0c9a5', hair: '#e0c070', robe: '#8e3b6e', trim: '#e7b041', beard: '#e0c070' },
  s6: { skin: '#a86e46', hair: '#2b1a10', robe: '#f1ece0', trim: '#2bb3a3' },
  gate: { skin: '#c48a5e', hair: '#3a2616', robe: '#4a3a2a', trim: '#c9a23f', beard: '#3a2616', helmet: 1, spear: 1 },
  guard1: { skin: '#d39a6c', hair: '#2b1a10', robe: '#7d1f1f', trim: '#c9a23f', helmet: 1, spear: 1 },
  guard2: { skin: '#9c6440', hair: '#2b1a10', robe: '#7d1f1f', trim: '#c9a23f', helmet: 1, spear: 1 },
};

export const START = 'agora';

export const WINGS = {
  lyceum: { name: 'The Lyceum', rooms: 5, team: true },
};

export const ROOMS = {
/* ------------------------------------------------------------------ hub */
agora: {
  name: 'The Agora', sub: 'The open square at the heart of Athens. Walk around, talk to whoever is here, and go through a door together. The Lyceum escape room is through the door marked LYCEUM in the right-hand wall.',
  w: 14, h: 12, spawn: [7, 9], floor: ['#e9dfcc', '#ddd0b8'], wl: '#8cc4dc', wr: '#77b0c9', trim: '#f1ece0', mark: '#c4612f', base: '#bfb5a2', clouds: 1,
  windows: [],
  objects: [
    { id: 'notice', type: 'easel', x: 2, y: 2, title: 'The noticeboard', p: { type: 'info', text: '<p><b>Welcome to the Agora</b>, the club\'s meeting place.</p><ul><li>Click the floor to walk. Click people and things to talk to them.</li><li>Type in the bar at the bottom to speak. Everyone in the same room sees your words above your head.</li><li>The <b>Lyceum</b> (right-hand wall) is a team escape room. You\'ll pick a team at its door. Teammates type the same team name.</li><li>The door in the left-hand wall opens in a future session.</li></ul><p>Be kind. Argue with ideas, not with people.</p>' } },
    { id: 'soc', type: 'npc', look: 'socrates', x: 4, y: 8, title: 'Socrates', p: { type: 'info', texts: [
      '<p>"I know that I know nothing. So: is it ever right to break a promise? Find someone and ask them. Then ask them <i>why</i>."</p>',
      '<p>"Tell me: if nobody would ever find out, would you still be honest? Ask the person nearest you."</p>',
      '<p>"What is courage? Not an example of courage, mind. What <i>is</i> it? Discuss it with someone, then come back and tell me."</p>',
      '<p>"Can you be happy and not know it? Ask around the square."</p>',
      '<p>"Is a law just because it is the law? I have strong feelings about this one. Debate it with someone here."</p>',
    ] } },
    { id: 'hyp', type: 'statue', look: 'statue', x: 10, y: 6, title: 'Statue of Hypatia', p: { type: 'info', text: '<p><b>Hypatia of Alexandria</b> (c. 360 to 415 CE): mathematician, astronomer and philosopher, and head of a famous school in Alexandria. Students travelled across the Mediterranean to hear her teach.</p><p>The plaque asks: <i>Is mathematics discovered, or invented?</i></p>' } },
    { id: 'con', type: 'statue', look: 'statueB', x: 2, y: 5, title: 'Statue of Confucius', p: { type: 'info', text: '<p><b>Confucius</b> (551 to 479 BCE): Chinese teacher whose ideas about virtue, respect and good government shaped East Asia for two thousand years. He taught that we become good through practice, relationships and ritual, not just by knowing rules.</p><p>The plaque asks: <i>Do good habits make a good person?</i></p>' } },
    { type: 'fountain', x: 6, y: 4, fw: 2, fh: 2 },
    { type: 'bench', x: 9, y: 9 }, { type: 'bench', x: 10, y: 9 }, { type: 'bench', x: 3, y: 10 },
    { type: 'column', x: 0, y: 0 }, { type: 'column', x: 4, y: 0 }, { type: 'column', x: 8, y: 0 }, { type: 'column', x: 13, y: 0 },
    { type: 'column', x: 0, y: 3 }, { type: 'column', x: 0, y: 10 },
    { type: 'plant', x: 13, y: 11 }, { type: 'plant', x: 12, y: 4 }, { type: 'amphora', x: 13, y: 7 },
  ],
  doors: [
    { id: 'toLy', wall: 'R', at: 11, to: 'ly1', team: 1, sign: 'LYCEUM', title: 'The Lyceum (escape room)' },
    { id: 'soon', wall: 'L', at: 6, to: null, sign: 'SOON', needs: ['never'], title: 'A door for a future session', locked: 'Locked. This wing opens in a future session.' },
  ],
},

/* --------------------------------------------------------- Lyceum wing */
ly1: {
  wing: 'lyceum', order: 0,
  name: 'The Stoa of Syllogisms', sub: 'Aristotle has carved four arguments into stone. Judge each one and the tablet gives up a letter. The door wants a word.',
  w: 8, h: 8, spawn: [1, 6], floor: ['#e8cf9c', '#dcbd84'], wl: '#c4612f', wr: '#a84d22', trim: INK, mark: '#e7b041', base: '#6e2f14',
  windows: [{ wall: 'L', at: 3 }, { wall: 'R', at: 2 }],
  objects: [
    { id: 'ari', type: 'npc', look: 'aristotle', x: 4, y: 4, title: 'Aristotle', p: { type: 'info', text: '<p>"Ah, late students. I wrote the first book of logic, the <i>Prior Analytics</i>. Listen carefully."</p><p>"A <b>syllogism</b> is two premises and a conclusion. An argument is <b>valid</b> if, <i>supposing</i> the premises are true, the conclusion could not be false. It is <b>sound</b> if it is valid <i>and</i> the premises really are true."</p><p>"Judge my four tablets. Judge them by their shape, not by whether you like the conclusion."</p>', note: 'Aristotle: VALID = if the premises were true, the conclusion must be. SOUND = valid + premises actually true.' } },
    { id: 't1', type: 'tablet', x: 1, y: 2, title: 'Tablet I', p: { type: 'choice', text: '<div class="quote">All cats are mammals.<br>All dogs are mammals.<br>Therefore, all dogs are cats.</div>', q: 'Is this argument valid?', opts: ['Valid', 'Invalid'], ans: 1,
      why: 'Invalid. "Mammals" is the middle term, and it never connects cats to dogs. Both groups can sit inside "mammals" without overlapping at all. Logicians call this the undistributed middle.',
      hint: 'Draw it: a big circle for mammals. Do the cat circle and dog circle have to overlap?', reward: 'Carved on the back of the tablet: the letter E.', note: 'Tablet I: letter E' } },
    { id: 't2', type: 'tablet', x: 1, y: 4, title: 'Tablet II', p: { type: 'choice', text: '<div class="quote">All squares are triangles.<br>All triangles have five sides.<br>Therefore, all squares have five sides.</div>', q: 'Which describes this argument?', opts: ['Valid and sound', 'Valid but unsound', 'Invalid'], ans: 1,
      why: 'Valid but unsound. If both premises were true, the conclusion would have to be true, so the form is perfect. The premises are false, so the argument is not sound. Logic checks the shape of an argument. It can\'t check the facts for you.',
      hint: 'Pretend the premises are true for a second. Would the conclusion follow?', reward: 'Carved on the back: the letter R.', note: 'Tablet II: letter R' } },
    { id: 't3', type: 'tablet', x: 3, y: 1, title: 'Tablet III', p: { type: 'choice', text: '<div class="quote">No fish can climb trees.<br>Some pets are fish.<br>Therefore, some pets cannot climb trees.</div>', q: 'Is this argument valid?', opts: ['Valid', 'Invalid'], ans: 0,
      why: 'Valid. The pets that are fish are, being fish, non-climbers, so at least some pets can\'t climb trees. Medieval students learned this form by the name "Ferio".',
      hint: 'Focus on the pets that are fish. What do we know about all fish?', reward: 'Carved on the back: the letter G.', note: 'Tablet III: letter G' } },
    { id: 't4', type: 'tablet', x: 6, y: 2, title: 'Tablet IV', p: { type: 'choice', text: '<div class="quote">Socrates is a man.<br>Therefore, Socrates is mortal.</div><p>Part of this tablet has crumbled away. A premise is missing.</p>', q: 'Which missing premise makes the argument valid?', opts: ['All men are mortal', 'Some men are mortal', 'All mortals are men', 'Socrates is old'], ans: 0,
      why: '"All men are mortal." "Some men are mortal" isn\'t enough, because Socrates might be one of the others. "All mortals are men" runs the wrong way. An argument with a hidden premise is called an enthymeme, and adverts use them all the time.',
      hint: 'The missing premise has to link "man" to "mortal" for every man, with no exceptions.', reward: 'Carved on the back: the letter O.', note: 'Tablet IV: letter O' } },
    { type: 'column', x: 0, y: 0 }, { type: 'amphora', x: 7, y: 0 }, { type: 'plant', x: 0, y: 7 }, { type: 'amphora', x: 7, y: 7 },
  ],
  doors: [
    { id: 'd1', wall: 'R', at: 5, to: 'ly2', title: 'The bronze door', needs: ['t1', 't2', 't3', 't4'], locked: 'Four empty slots sit above the lock. Judge all four tablets first.',
      p: { type: 'code', text: '<p>A bronze lock with four wheels. Engraved above it:</p><div class="quote">"The word that turns premises into a conclusion."</div>', accept: ['ERGO'],
        why: 'ERGO: Latin for "therefore". As in Descartes: cogito, ergo sum.', hint: 'Use the four letters from the tablets. It\'s Latin for "therefore", the word in "I think, ___ I am".' } },
    { id: 'back1', wall: 'L', at: 6, to: 'agora', arrive: [11, 1], title: 'Back to the Agora' },
  ],
},

ly2: {
  wing: 'lyceum', order: 1,
  name: 'Ockham\'s Barbershop', sub: 'A friar named William keeps a very famous razor. It shaves off assumptions you don\'t need.',
  w: 8, h: 8, spawn: [6, 6], floor: ['#efe9dc', '#3a332d'], wl: '#8f2d2a', wr: '#76231f', trim: '#f3e2bf', mark: '#8f2d2a', base: '#3d1210',
  windows: [{ wall: 'R', at: 2, broken: 1 }, { wall: 'L', at: 3 }],
  objects: [
    { id: 'win', type: 'plinth', item: 'ball', x: 2, y: 1, title: 'The broken window', p: { type: 'choice', text: '<p>Evidence: the window is smashed. Glass lies on the floor <i>inside</i>. A muddy football sits among the glass. Outside the window is the school field.</p>', q: 'Which explanation does Ockham\'s razor favour?',
      opts: ['A football kicked from the field broke the window.', 'A burglar broke the window, stole nothing, and left a football to frame the students.', 'The glass shattered by itself just as a football happened to roll in.', 'A ghost who enjoys football.'], ans: 0,
      why: 'All four explain the evidence. Only the first does it without piling on extra assumptions: no unseen burglar with odd motives, no huge coincidence, no ghosts. The razor doesn\'t prove the burglar story false. It tells you where to bet.',
      hint: 'Count what each story has to assume that you haven\'t actually seen.', reward: 'Under the football you find a scrap of parchment: "Plurality should never be posited without necessity." (William of Ockham, c. 1287 to 1347)', note: 'Under the football: "Plurality should never be posited without necessity."' } },
    { id: 'ock', type: 'npc', look: 'ockham', x: 4, y: 4, title: 'Brother William of Ockham', p: { type: 'choice', text: '<p>"People misuse my razor. Try this. Every night at exactly 9:00, the lights in this shop flicker."</p><div class="quote">H1: Things just happen. No explanation needed.<br>H2: The heater next door is on a timer for 9:00 and overloads a shared circuit.<br>H3: A punctual ghost touches the wiring every night.</div>', q: 'Which hypothesis does the razor actually pick?',
      opts: ['H1, because it assumes the least', 'H2', 'H3'], ans: 1,
      why: 'H2. H1 looks simplest, but it explains nothing: it doesn\'t predict 9:00 at all. The razor removes unnecessary assumptions, not necessary ones. You want the simplest explanation that still explains all the evidence.',
      hint: 'A good explanation has to account for the 9:00, not just "flickering".', reward: '"Good. Simple, but no simpler," says William, and taps a sign on the door.', note: 'William: the simplest explanation THAT STILL EXPLAINS the evidence.' } },
    { id: 'raz', type: 'plinth', item: 'razor', x: 6, y: 2, title: 'The razor on its cushion', p: { type: 'choice', text: '<p>A silver razor lies on a velvet cushion. The brass label is blank, waiting to be filled in.</p>', q: 'Which is the best statement of Ockham\'s razor?',
      opts: ['The simplest explanation is always true.', 'Don\'t add entities or assumptions beyond what is needed to explain something.', 'The shortest sentence wins the argument.', 'Never believe in anything you can\'t see.'], ans: 1,
      why: 'It\'s a rule of thumb for choosing between explanations, not a law of nature. Sometimes the truth really is complicated (ask a quantum physicist). The razor only says: don\'t make it more complicated than the evidence forces you to.',
      hint: 'The razor is about assumptions, not about length, and not about seeing.', reward: 'The label now reads: "Do not multiply entities beyond necessity."', note: 'Razor: do not multiply entities beyond necessity.' } },
    { type: 'pole', x: 0, y: 0 }, { type: 'plant', x: 0, y: 2 }, { type: 'amphora', x: 7, y: 7 }, { type: 'pole', x: 7, y: 0 },
  ],
  doors: [{ id: 'd2', wall: 'L', at: 5, to: 'ly3', title: 'The shop door', needs: ['win', 'ock', 'raz'], locked: 'A sign says CLOSED. Help Brother William first: the window, the flickering lights, and the razor.',
    p: { type: 'code', text: '<p>A wooden sign hangs on the door, with a slot for a number.</p><div class="quote">"How many unnecessary assumptions does the razor allow?"</div>', accept: ['0', 'ZERO', 'NONE', 'NO', 'NOTHING'],
      why: 'Zero. Beyond necessity, none at all.', hint: '"Never posited without necessity." So how many beyond what\'s necessary?' } }],
},

ly3: {
  wing: 'lyceum', order: 2,
  name: 'The Library of Knowing', sub: 'Some things you know by checking the world (a posteriori). Some you know just by thinking (a priori). Some arguments guarantee their conclusion (deduction). Others only make it likely (induction).',
  w: 9, h: 9, spawn: [7, 7], floor: ['#9a6a40', '#8a5c35'], wl: '#2f5566', wr: '#244454', trim: '#c9a23f', mark: '#244454', base: '#13262f',
  windows: [{ wall: 'L', at: 4 }],
  objects: [
    { id: 'shelf', type: 'shelf', face: 'y', x: 3, y: 0, title: 'The two shelves', p: { type: 'sort', text: '<p>The librarian\'s shelves are labelled A PRIORI (known without experience, just by reasoning) and A POSTERIORI (known through experience or observation). These books have been put back in a mess.</p>', cats: ['a priori', 'a posteriori'],
      items: [['All bachelors are unmarried.', 0], ['Water boils at 100°C at sea level.', 1], ['7 + 5 = 12', 0], ['Paris is the capital of France.', 1], ['Nothing can be red all over and green all over at the same time.', 0], ['There are no black swans.', 1]],
      why: 'Definitions, maths and some necessary truths can be known from the armchair. Facts about the world need someone to go and look. Europeans "knew" there were no black swans until Dutch sailors reached Australia in 1697. That\'s the risk with a posteriori knowledge: the world can surprise you.',
      hint: 'For each one ask: could I know this with my eyes shut, just by thinking about what the words mean?', note: 'A priori = known by reason alone. A posteriori = known by experience.' } },
    { id: 'desk', type: 'desk', x: 6, y: 3, title: 'The detective\'s desk', p: { type: 'sort', text: '<p>A magnifying glass and a pile of case notes. Sort each argument. DEDUCTIVE: if the premises are true, the conclusion is guaranteed. INDUCTIVE: the premises make the conclusion likely, but not certain.</p>', cats: ['deductive', 'inductive'],
      items: [['Every swan I\'ve seen is white, so all swans are white.', 1], ['All metals conduct electricity. Copper is a metal. So copper conducts electricity.', 0], ['The sun has risen every morning in recorded history, so it will rise tomorrow.', 1], ['If it\'s Tuesday, we have club. It\'s Tuesday. So we have club.', 0], ['90% of people who saw the film loved it, so you\'ll probably love it.', 1], ['The key is in my bag or my coat. It\'s not in my bag. So it\'s in my coat.', 0], ['When I\'m hurt I wince and feel pain. My friend winces when hurt. So my friend feels pain too.', 1]],
      why: 'Deduction gives certainty, but only spells out what\'s already in the premises. Induction tells you something new, at the cost of certainty. Fun fact: Sherlock Holmes calls his method "deduction", but most of it is induction, or inference to the best explanation.',
      hint: 'If the premises were all true, could the conclusion still turn out false? If yes, it\'s inductive.', note: 'Deduction = guaranteed (if premises true). Induction = probable, adds new information.' } },
    { id: 'hen', type: 'chicken', x: 2, y: 6, title: 'The inductivist chicken', p: { type: 'choice', text: '<p>"Bok! Every morning the farmer feeds me at 9:00. 364 days in a row! So tomorrow, day 365, he will feed me again. Logic!"</p>', q: 'What is the best reply to the chicken?',
      opts: ['You\'re right. 364 cases prove it.', 'Past regularity makes it likely, but induction can never guarantee the future.', 'Induction is useless. Never trust it.', 'Chickens can\'t reason, so the argument doesn\'t count.'], ans: 1,
      why: 'This is Bertrand Russell\'s chicken. On day 365 the farmer comes, but not with food. David Hume argued that we have no non-circular reason to think the future will resemble the past. Yet nobody can live without induction. That\'s the problem of induction.',
      hint: 'Option 4 attacks the speaker instead of the argument. Option 3 throws out all of science.', reward: 'The chicken looks nervously at the door.', note: 'Russell\'s chicken: induction can be very reasonable and still wrong. (Hume\'s problem of induction)' } },
    { id: 'kant', type: 'npc', look: 'kant', x: 4, y: 6, title: 'Immanuel Kant', p: { type: 'choice', text: '<p>"I walk at 3:30 every day, exactly. Now: I hold that <b>7 + 5 = 12</b> is <i>synthetic a priori</i>."</p>', q: 'What does Kant mean?',
      opts: ['It\'s true by definition, like "bachelors are unmarried".', 'It tells us something new, yet we can know it without experience.', 'We learn it by counting apples, so it is really a posteriori.', 'It\'s neither true nor false.'], ans: 1,
      why: 'For Kant, "12" isn\'t hidden inside the idea of "7 + 5" the way "unmarried" is hidden inside "bachelor", so the judgement is synthetic: it adds something. But we know it necessarily, without checking the world, so it\'s a priori. Whether such knowledge exists is still argued about today.',
      hint: '"Synthetic" = adds new information. "A priori" = known without experience. Put the two together.', reward: 'Kant mutters: "A Scotsman woke me from my dogmatic slumber. His book is on the reading stand."', note: 'Kant: woken from his "dogmatic slumber" by a Scottish philosopher. His book is on the stand.' } },
    { id: 'book', type: 'easel', x: 1, y: 4, title: 'The reading stand', p: { type: 'info', text: '<div class="quote"><i>An Enquiry Concerning Human Understanding</i> (1748)</div><p>The author\'s name on the spine is worn away, except for four letters:</p><p class="big" style="font-size:22px">H _ _ E</p><p>A pencilled note in the margin: "We cannot prove by reasoning that the future will resemble the past."</p>', note: 'Book on the stand: An Enquiry Concerning Human Understanding (1748), author H _ _ E.' } },
    { type: 'shelf', face: 'y', x: 1, y: 0 }, { type: 'shelf', face: 'y', x: 2, y: 0 }, { type: 'shelf', face: 'y', x: 4, y: 0 }, { type: 'shelf', face: 'y', x: 5, y: 0 }, { type: 'shelf', face: 'x', x: 0, y: 6 }, { type: 'shelf', face: 'x', x: 0, y: 7 }, { type: 'plant', x: 8, y: 0 },
  ],
  doors: [{ id: 'd3', wall: 'L', at: 2, to: 'ly4', title: 'The library door', needs: ['shelf', 'desk', 'hen', 'kant'], locked: 'The librarian won\'t let anyone out until the shelves, the desk, the chicken and Kant have all been dealt with.',
    p: { type: 'code', text: '<p>The lock has a row of letter tiles.</p><div class="quote">"Who woke Kant from his dogmatic slumber? (Surname.)"</div>', accept: ['HUME', 'DAVIDHUME', 'DAVID HUME'],
      why: 'David Hume (1711 to 1776), the Scottish empiricist who wrote the Enquiry and posed the problem of induction.', hint: 'Look at the reading stand. Four letters, Scottish, wrote about induction in 1748.' } }],
},

ly4: {
  wing: 'lyceum', order: 3,
  name: 'The Hall of Sophists', sub: 'Six sophists, each with a slick argument and a broken one. Name the fallacy and they\'ll step aside. Then deal with the gatekeeper.',
  w: 9, h: 9, spawn: [4, 7], floor: ['#7f8c97', '#73808b'], wl: '#d9a63a', wr: '#bf8e2a', trim: INK, mark: '#d9a63a', base: '#5c4212',
  windows: [{ wall: 'L', at: 4 }, { wall: 'R', at: 7 }],
  objects: [
    { id: 'f1', type: 'npc', look: 's1', x: 1, y: 2, title: 'Gorgias the Loud', p: { type: 'choice', text: '<div class="quote">"You can\'t trust Maya\'s argument about climate policy. She failed her driving test twice!"</div>', q: 'Name the fallacy.', opts: ['Ad hominem', 'Straw man', 'Slippery slope', 'Appeal to authority'], ans: 0,
      why: 'Ad hominem ("against the person"): attacking the person instead of the argument. Maya\'s driving has nothing to do with whether her reasoning is good.', hint: 'What is actually being criticised: the argument, or Maya?', note: 'Ad hominem: attack the person, not the argument.' } },
    { id: 'f2', type: 'npc', look: 's2', x: 1, y: 6, title: 'Thrasymachus the Twister', p: { type: 'choice', text: '<div class="quote">Sam: "We should sell fewer sugary drinks in the canteen."<br>Thrasymachus: "So Sam wants to ban every food we enjoy and turn school into a prison!"</div>', q: 'Name the fallacy.', opts: ['Straw man', 'Ad hominem', 'False dilemma', 'Bandwagon'], ans: 0,
      why: 'Straw man: replacing someone\'s real claim with a weaker, sillier version that\'s easy to knock down. Sam said "fewer sugary drinks", not "ban all food".', hint: 'Compare what Sam said with what Thrasymachus says Sam said.', note: 'Straw man: distort the claim, then attack the distortion.' } },
    { id: 'f3', type: 'npc', look: 's3', x: 4, y: 4, title: 'Hippias the Hurried', p: { type: 'choice', text: '<div class="quote">"If we let students choose one book for class, next they\'ll choose the exams, then they\'ll run the school, and then civilisation collapses."</div>', q: 'Name the fallacy.', opts: ['Slippery slope', 'Post hoc', 'Circular reasoning', 'Tu quoque'], ans: 0,
      why: 'Slippery slope: claiming one small step will inevitably lead to a disaster, without showing why each step must follow from the last.', hint: 'Is there any evidence that each step must cause the next?', note: 'Slippery slope: small step, therefore catastrophe (no evidence for the chain).' } },
    { id: 'f4', type: 'npc', look: 's4', x: 7, y: 3, title: 'Prodicus the Lucky', p: { type: 'choice', text: '<div class="quote">"I wore my lucky socks and we won the match. Then I wore them again, and we won again. These socks win matches."</div>', q: 'Name the fallacy.', opts: ['Post hoc ergo propter hoc', 'Appeal to nature', 'Straw man', 'Ad hominem'], ans: 0,
      why: 'Post hoc ergo propter hoc ("after this, therefore because of this"): assuming that because B came after A, A caused B. Notice it\'s also very bad induction.', hint: 'Coming first isn\'t the same as causing.', note: 'Post hoc: it came after, so it must be caused by it.' } },
    { id: 'f5', type: 'npc', look: 's5', x: 6, y: 7, title: 'Protagoras the Certain', p: { type: 'choice', text: '<div class="quote">"My scroll is completely true, because the scroll itself says it is true, and a completely true scroll would never lie."</div>', q: 'Name the fallacy.', opts: ['Circular reasoning', 'Appeal to popularity', 'Slippery slope', 'False dilemma'], ans: 0,
      why: 'Circular reasoning (begging the question): the conclusion is hidden inside the premises. You only accept the premise if you already accept the conclusion.', hint: 'Follow the argument round. Where does it end up?', note: 'Circular: the conclusion is assumed in the premises.' } },
    { id: 'f6', type: 'npc', look: 's6', x: 2, y: 8, title: 'Callicles the Popular', p: { type: 'choice', text: '<div class="quote">"Millions of people read their horoscope every day. So there must be something to astrology."</div>', q: 'Name the fallacy.', opts: ['Appeal to popularity (bandwagon)', 'Appeal to authority', 'Ad hominem', 'Post hoc'], ans: 0,
      why: 'Appeal to popularity: how many people believe something tells you about people, not about whether it\'s true. Most people once believed the Sun orbited the Earth.', hint: 'Is "lots of people believe it" evidence that it\'s true?', note: 'Bandwagon: lots of people believe it, so it must be true.' } },
    { id: 'gate', type: 'npc', look: 'gate', x: 5, y: 1, title: 'The Gatekeeper', needs: ['f1', 'f2', 'f3', 'f4', 'f5', 'f6'], locked: 'The Gatekeeper ignores you. "Come back when you have silenced all six sophists."', p: { type: 'choice', text: '<p>The Gatekeeper raises his spear.</p><div class="quote">"Either you answer my riddle, which has no answer, or you stay in this hall FOREVER. Choose!"</div>', q: 'What do you do?',
      opts: ['Accept your fate and sit down.', 'Try to answer the riddle that has no answer.', 'Point out that it\'s a false dilemma. There\'s a third option: walk through the door.', 'Mock his helmet.'], ans: 2,
      why: 'False dilemma: presenting two options as the only ones when others exist. The Gatekeeper sighs and steps aside. (Mocking his helmet would just have been another ad hominem.)', hint: 'Who says there are only two options?', reward: 'He steps aside. The door is open.', note: 'False dilemma: pretending only two options exist.' } },
    { type: 'column', x: 0, y: 0 }, { type: 'column', x: 8, y: 0 }, { type: 'amphora', x: 0, y: 4 }, { type: 'plant', x: 8, y: 8 },
  ],
  doors: [{ id: 'd4', wall: 'R', at: 4, to: 'ly5', title: 'The great door', needs: ['gate'], locked: 'The Gatekeeper blocks the way.' }],
},

ly5: {
  wing: 'lyceum', order: 4,
  name: 'The Two Doors', sub: 'One door leads to the street. The other leads back into the dark, and costs your team a minute. One guard always tells the truth. One always lies. You don\'t know which is which.',
  w: 7, h: 7, spawn: [4, 5], floor: ['#4a4268', '#423b5e'], wl: '#2d2747', wr: '#241f3b', trim: '#c9a23f', mark: '#2d2747', base: '#141126', stars: 1,
  windows: [],
  objects: [
    { id: 'g1', type: 'npc', look: 'guard1', x: 1, y: 2, title: 'The left guard', p: { type: 'choice', text: '<p>"You may ask <b>one</b> question, to <b>one</b> of us. Choose your words carefully."</p>', q: 'Which question guarantees you can find the way out?',
      opts: ['"Which door leads out?"', '"Are you the one who tells the truth?"', '"If I asked the other guard which door leads out, what would he say?"', '"Is the sky blue?"'], ans: 2,
      why: 'If you ask the truthful guard, he truthfully reports the liar\'s lie. If you ask the liar, he lies about the truthful guard\'s answer. Either way you hear the WRONG door. So whatever they say, take the other one. Questions 1 and 2 fail because you can\'t tell whether the answer is a lie. Question 4 tells you who is lying, but you\'ve then used up your only question.',
      hint: 'You need a question where the truth-teller and the liar give the same answer.', reward: 'The guard thinks for a long moment. "He would tell you to take the door in the LEFT wall." Both doors unlock with a click. Choose well.', note: 'Left guard, asked what the other guard would say: "He would tell you the door in the LEFT wall."' } },
    { id: 'g2', type: 'npc', look: 'guard2', x: 4, y: 1, title: 'The right guard', p: { type: 'info', text: '<p>"Don\'t look at me. My colleague answers the questions. We only answer one between us."</p><p>He might be lying. Then again, he might not.</p>' } },
    { id: 'liar', type: 'easel', sign: 1, x: 5, y: 4, bonus: 1, title: 'A strange sign (bonus)', p: { type: 'choice', text: '<div class="quote" style="font-size:28px;text-align:center">THIS SENTENCE IS FALSE.</div>', q: 'Is the sentence on the sign true or false?',
      opts: ['True', 'False', 'Neither: it\'s a paradox', 'It depends who wrote it'], ans: 2,
      why: 'If it\'s true, then what it says holds, so it\'s false. If it\'s false, then what it says is wrong, so it\'s true. This is the Liar Paradox, around since the ancient Greeks (the Cretan Epimenides supposedly said "all Cretans are liars"). Some philosophers think it shows that not every sentence is either true or false.',
      hint: 'Try assuming it\'s true. Then try assuming it\'s false.', note: 'Bonus: the Liar Paradox. "This sentence is false."' } },
    { type: 'amphora', x: 0, y: 0 }, { type: 'amphora', x: 6, y: 0 }, { type: 'column', x: 0, y: 6 },
  ],
  doors: [
    { id: 'dL', wall: 'L', at: 3, to: 'trap', title: 'The door in the left wall', needs: ['g1'], locked: 'Sealed. Maybe ask a guard something first.' },
    { id: 'dR', wall: 'R', at: 3, to: 'win', title: 'The door in the right wall', needs: ['g1'], locked: 'Sealed. Maybe ask a guard something first.' },
  ],
},
};
