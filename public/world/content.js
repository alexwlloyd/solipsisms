/* World content: every room is plain data. To add a wing for a new session:
   1. add its rooms below (give them the same `wing` name and an `order` 0,1,2...),
   2. point a door in the Agora at the first room (`to: 'roomId'`),
   3. give the wing's first room a door back (`to: 'agora'`).
   Puzzle types: info (text only), choice (q, opts, ans), sort (cats, items), code (accept),
   order (items, listed in the right order; players see them shuffled), draw (left, pairs: the team
   draws and describes an ontology, shown in any `gallery`), gallery, debate (see the Stoa).
   Object types the engine can draw: npc, statue, chicken, tablet, shelf, desk, plinth (item: ball,
   razor, glasses, owl), easel, column, pole, amphora, plant, bench, olive, cypress, stall (c, goods),
   fire, fountain (2x2: fw/fh). Look names come from LOOKS.
   Room flags: outdoor (sky, hills and a building front for each door, door.col), cam (camera follows
   the player instead of fitting the room), shadows (puppet shadows on the back wall), tint (a colour
   multiplied over the whole room), zones + debate (a debate room). */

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
  statueH: { skin: '#e3ddd0', hair: '#cfc8b8', robe: '#ece6da', trim: '#cfc8b8', helmet: 1 },
  plato: { skin: '#e0a77a', hair: '#cfc8b8', beard: '#cfc8b8', robe: '#2d5fa8', trim: '#f3e2bf' },
  thales: { skin: '#d39a6c', hair: '#d9d4c7', beard: '#d9d4c7', robe: '#2bb3a3', trim: '#f3e2bf' },
  diogenes: { skin: '#a86e46', hair: '#6b6560', beard: '#6b6560', robe: '#7a6a55', trim: '#5e4a32' },
  heraclitus: { skin: '#c98c5f', hair: '#3a2616', beard: '#3a2616', robe: '#c4612f', trim: '#1d1410' },
  parmenides: { skin: '#e0a77a', hair: '#f4f1ea', beard: '#f4f1ea', robe: '#f1ece0', trim: '#6a5acd' },
  zeno: { skin: '#e3b088', hair: '#3a2616', beard: '#3a2616', robe: '#5d8a3a', trim: '#f3e2bf' },
  prisoner: { skin: '#a8907a', hair: '#3a2616', robe: '#5a4e44', trim: '#3a332d' },
  prisoner2: { skin: '#8d7360', hair: '#1d1410', beard: '#1d1410', robe: '#4c4038', trim: '#3a332d' },
  puppeteer: { skin: '#6b4530', hair: '#1d1410', robe: '#1d1410', trim: '#3a332d' },
  diotima: { skin: '#c98c5f', hair: '#1d1410', robe: '#8e3b6e', trim: '#e7b041', laurel: 1 },
  aristophanes: { skin: '#e3b088', hair: '#6b4a2a', beard: '#6b4a2a', robe: '#e7b041', trim: '#b3312a', laurel: 1 },
  alcibiades: { skin: '#d69b6e', hair: '#e0c070', robe: '#b3312a', trim: '#f3e2bf', laurel: 1 },
  hegel: { skin: '#efc6a3', hair: '#9a948a', robe: '#3a332d', trim: '#f1ece0' },
  marx: { skin: '#e7b48c', hair: '#7d7870', beard: '#7d7870', robe: '#1d1410', trim: '#b3312a' },
  spinoza: { skin: '#e0b088', hair: '#2b1a10', robe: '#3a332d', trim: '#f1ece0', wig: 1 },
};

export const START = 'agora';

export const WINGS = {
  lyceum: { name: 'The Lyceum', rooms: 5, team: true, bonus: 'liar', bonusName: 'Bonus paradox', escaped: 'reasoned their way out.',
    win: '<p><b>One last door, and it has no lock.</b></p><p>Every door tonight opened because you trusted logic: if the premises are true and the form is valid, the conclusion must follow. But how do you know logic itself works? Any proof you give will use logic. Is that a problem, or the end of the line?</p><p>(Lewis Carroll turned this into a story in 1895, "What the Tortoise Said to Achilles". Talk about it with your team.)</p>' },
  academy: { name: 'The Academy', rooms: 5, team: true, bonus: 'alc', bonusName: 'Bonus: Alcibiades', escaped: 'climbed out of the cave and into the daylight.',
    win: '<p><b>One last door, and it has no lock.</b></p><p>Tonight you climbed out of a cave, up a ladder of love, through glasses you can\'t take off, and round Hegel\'s spiral. Plato would say you turned towards what is truly real. Kant would say you only ever met appearances. Hegel would say the whole trip was Spirit coming to know itself, through you. Marx would ask who built the computer you played it on, and who owns it.</p><p>So which of tonight\'s worlds was the most real? How would you check? And notice: you never left a room made of code, on a screen, seen through your own eyes. Take that to the Painted Stoa and argue it out.</p>' },
};

export const ROOMS = {
/* ------------------------------------------------------------------ hub */
agora: {
  name: 'The Agora', sub: 'The open square at the heart of Athens. Walk around, talk to whoever is here, and go through a door together. Escape rooms: the ACADEMY (metaphysics) and the LYCEUM (logic), in the right-hand row of buildings. Debates: the STOA, on the left.',
  w: 22, h: 18, spawn: [11, 12], outdoor: 1, cam: 1, floor: ['#e9dfcc', '#ddd0b8'], wl: '#d9cfb6', trim: '#f1ece0', mark: '#c4612f', base: '#bfb5a2', base2: '#a69c88',
  objects: [
    { id: 'notice', type: 'easel', x: 3, y: 2, title: 'The noticeboard', p: { type: 'info', text: `<p><b>Welcome to the Agora</b>, the club's meeting place.</p><ul><li>Click the ground to walk. Click people and things to talk to them.</li><li>Type in the bar at the bottom to speak. Everyone in the same place sees your words above your head.</li><li>The <b>Academy</b> (metaphysics) and the <b>Lyceum</b> (logic) are team escape rooms. You pick a team at the door. Teammates type the same team name.</li><li>The <b>Stoa</b>, on the left, is for arguing. You take a side by standing in it.</li></ul><p>Be kind. Argue with ideas, not with people.</p>` } },
    { id: 'plato', type: 'npc', look: 'plato', x: 7, y: 2, title: 'Plato', p: { type: 'info', texts: [
      `<p>"My Academy is through the door marked ACADEMY. Legend says I carved over the entrance: <i>Let no one ignorant of geometry enter.</i> Bring a team, and bring your doubts."</p>`,
      `<p>"Draw a circle in the sand. Is it perfect? Of course not. Nobody has ever seen a perfect circle. So where did you get the idea of one? Ask the person nearest you."</p>`,
      `<p>"Everything you see is changing: you, me, the water in that fountain. Can you <i>know</i> something that won't stay still? Or can you only have opinions about it?"</p>`,
      `<p>"Is a song beautiful because you like it, or do you like it because it's beautiful? Find someone who disagrees with you."</p>`,
    ] } },
    { id: 'soc', type: 'npc', look: 'socrates', x: 7, y: 13, title: 'Socrates', p: { type: 'info', texts: [
      '<p>"I know that I know nothing. So: is it ever right to break a promise? Find someone and ask them. Then ask them <i>why</i>."</p>',
      '<p>"Tell me: if nobody would ever find out, would you still be honest? Ask the person nearest you."</p>',
      '<p>"What is courage? Not an example of courage, mind. What <i>is</i> it? Discuss it with someone, then come back and tell me."</p>',
      `<p>"If I knock the handle off this jug, is it still a jug? If I melt it down into a cup? When exactly did the jug stop existing? Ask around."</p>`,
      `<p>"Your shadow follows you everywhere. Does it exist? It has a shape and a size. But try picking it up. Discuss."</p>`,
    ] } },
    { id: 'thales', type: 'npc', look: 'thales', x: 18, y: 7, title: 'Thales, by the market stalls', p: { type: 'info', texts: [
      `<p>"I am Thales of Miletus: the first philosopher, or so Aristotle says. My answer to <i>what is everything made of?</i> WATER. Ice, steam, rivers, blood, sap."</p><p>"Wrong, perhaps. But notice what I did: I looked for ONE stuff behind all the many things. That's called <b>monism</b>, and your scientists are still at it: atoms, energy, quantum fields."</p>`,
      `<p>"People mocked me for being poor. 'What use is philosophy?' So one winter I worked out from the stars that there'd be a huge olive harvest, quietly rented every olive press in the region, and in autumn hired them out at my own price. I got rich, just to prove philosophers could if they wanted. Then I went back to thinking."</p>`,
      `<p>"Once I was so busy staring at the stars that I fell into a well. A servant girl laughed: 'He wants to know what's up in the sky, but can't see what's at his own feet!' Philosophers have been accused of that ever since. Is it fair?"</p>`,
    ] } },
    { id: 'diog', type: 'npc', look: 'diogenes', x: 3, y: 15, title: 'Diogenes, by his jar', p: { type: 'info', texts: [
      `<p>"Plato defined a human being as 'a featherless biped'. So I plucked a chicken, marched into his Academy and shouted: 'Behold! Plato's human!' He had to add 'with broad, flat nails'."</p><p>"Try it yourself: define <i>human</i> so that no chicken can sneak in."</p>`,
      `<p>"Alexander the Great, ruler of half the world, stood over me while I was sunbathing. 'Ask me for anything you like.' I said: 'Stand out of my sunlight.'"</p><p>"What do you actually need? Discuss."</p>`,
      `<p>"I walk around Athens in broad daylight carrying a lamp. 'What are you doing, Diogenes?' 'Looking for an honest human.' Haven't found one yet."</p><p>"Plato thinks there's a perfect Form of Human somewhere. I think there are just lots of people, most of them annoying. Who's right?"</p>`,
      `<p>"I live in that big clay jar. Plato says this world is a shadow of a better one. I prefer this one: it has sun in it. Is the world you can see the only one there is?"</p>`,
    ] } },
    { id: 'hyp', type: 'statue', look: 'statue', x: 15, y: 12, title: 'Statue of Hypatia', p: { type: 'info', text: '<p><b>Hypatia of Alexandria</b> (c. 360 to 415 CE): mathematician, astronomer and philosopher, and head of a famous school in Alexandria. Students travelled across the Mediterranean to hear her teach Plato.</p><p>The plaque asks: <i>Is mathematics discovered, or invented?</i></p>' } },
    { id: 'con', type: 'statue', look: 'statueB', x: 4, y: 9, title: 'Statue of Confucius', p: { type: 'info', text: '<p><b>Confucius</b> (551 to 479 BCE): Chinese teacher whose ideas about virtue, respect and good government shaped East Asia for two thousand years. He taught that we become good through practice, relationships and ritual, not just by knowing rules.</p><p>The plaque asks: <i>Do good habits make a good person?</i></p>' } },
    { type: 'fountain', x: 10, y: 8, fw: 2, fh: 2 },
    { type: 'bench', x: 9, y: 11 }, { type: 'bench', x: 12, y: 11 }, { type: 'bench', x: 7, y: 8 }, { type: 'bench', x: 14, y: 8 },
    { type: 'stall', x: 17, y: 5, c: '#2bb3a3', goods: ['#6f8f3a', '#3d4a1f', '#8d9c5e'] }, { type: 'stall', x: 18, y: 5, c: '#e7b041', goods: ['#c4612f', '#e7b041', '#b3312a'] }, { type: 'stall', x: 19, y: 5, c: '#b3312a', goods: ['#f1ece0', '#cfc8b8', '#c4612f'] },
    { type: 'amphora', x: 2, y: 16 }, { type: 'amphora', x: 20, y: 7 }, { type: 'amphora', x: 21, y: 8 },
    { type: 'olive', x: 14, y: 15 }, { type: 'olive', x: 20, y: 12 }, { type: 'olive', x: 2, y: 11 }, { type: 'cypress', x: 21, y: 2 }, { type: 'cypress', x: 10, y: 1 },
    { type: 'column', x: 0, y: 0 }, { type: 'plant', x: 20, y: 16 }, { type: 'plant', x: 8, y: 16 }, { type: 'plant', x: 12, y: 3 },
  ],
  doors: [
    { id: 'toAc', wall: 'R', at: 5, to: 'ac1', sign: 'ACADEMY', col: '#6f8fb0', title: 'The Academy (escape room: metaphysics)' },
    { id: 'toLy', wall: 'R', at: 16, to: 'ly1', sign: 'LYCEUM', col: '#c4612f', title: 'The Lyceum (escape room: logic)' },
    { id: 'toSt', wall: 'L', at: 6, to: 'stoa', sign: 'STOA', col: '#b3312a', title: 'The Painted Stoa (debates)' },
    { id: 'soon', wall: 'L', at: 14, to: null, sign: 'SOON', col: '#8a7a62', needs: ['never'], title: 'A building for a future session', locked: 'Locked. This one opens in a future session.' },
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
    { id: 'back1', wall: 'L', at: 6, to: 'agora', arrive: [16, 1], title: 'Back to the Agora' },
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
/* ------------------------------------------- the Painted Stoa: debates */
/* Not a wing, so no team: anyone can wander in. `debate` lists the questions and `zones` the four
   coloured areas (x0, y0, x1, y1, end exclusive). Option k of the current question belongs to zone k.
   `push` is the challenge shown to whoever is standing in that option's zone. */
stoa: {
  name: 'The Painted Stoa', sub: 'Zeno taught here, under painted colonnades, so his followers were called Stoics. Today it is for arguing. A question is up on the stone: take a side by walking into its coloured area, then defend it to the people standing in the others.',
  w: 16, h: 12, spawn: [8, 6], outdoor: 1, cam: 1, acro: -120, floor: ['#ddd2bb', '#d0c3a8'], wl: '#d9cfb6', trim: '#f1ece0', mark: '#b3312a', base: '#a69c88', base2: '#8f8572',
  zones: [[2, 1, 7, 5], [9, 1, 14, 5], [2, 7, 7, 11], [9, 7, 14, 11]],
  debate: [
    { q: 'Does a hole exist?', opts: ['Yes: holes are real things', 'No: there\'s only donut, and no donut', 'Sort of: it exists, but only because the donut does', 'It\'s just a way of talking'],
      push: ['If a hole is a real thing, what is it made of? And when you eat the donut, where does the hole go?', 'Then what do you fall into when you fall into a hole? And how can you count "three holes in this cheese" if there aren\'t any?', 'So some things exist by hanging on to other things. What else is like that? A shadow? A smile? A song?', 'Then is "a table" also just a way of talking about wood arranged table-wise? Where does it stop?'] },
    { q: 'Over 50 years, every plank of Theseus\'s ship is replaced, one at a time. Is it the same ship?', opts: ['The same ship', 'A different ship', 'There\'s no fact of the matter'],
      push: ['Twist: someone kept every old plank and rebuilt the original. Now there are two ships in the harbour. Which one is Theseus\'s?', 'At which plank did it become a different ship? The first? The 37th? Name the plank.', 'Your body swaps most of its atoms over the years. Is there no fact about whether you are the baby in your baby photos?'] },
    { q: 'Is the number 7 real?', opts: ['Yes, and it would exist even with no universe (Plato)', 'Only in minds: we invented it', 'It\'s in things: 7 apples, 7 days', 'It\'s a move in a game, like chess'],
      push: ['Then where is it? You can\'t bump into it. How does a lump of meat like you find out about something outside space and time?', 'So were there no 7 planets before people? And why does maths we "invented" predict planets we have never seen?', 'Then what about 10 to the power of 100, more than all the atoms in the universe? Does it fail to exist?', 'Then why can\'t we change the rules and make 7 + 5 = 13, the way we could change chess?'] },
    { q: 'What is the world ultimately made of?', opts: ['Matter: everything is physical', 'Mind: everything is mental', 'Two things: mind AND matter', 'Many kinds of thing'],
      push: ['Explain the taste of a strawberry using only atoms. Why does a lump of brain feel like anything from the inside?', 'Then why can\'t you think the table out of existence? And what was here before there were any minds?', 'In 1643 Princess Elisabeth of Bohemia asked Descartes: how can a mind with no size or shape push a body around? He never really answered her. Can you?', 'How do all the kinds connect? And wouldn\'t Ockham\'s razor want you to shave some of them off?'] },
    { q: 'You\'ve been freed from Plato\'s cave. What do you do?', opts: ['Stay outside: truth at any cost', 'Go back to the shadows: they were comfortable', 'Go back down and free the others', 'Doubt it: "outside" may be a bigger cave'],
      push: ['And leave your friends in the dark for ever? Is that what a good person does?', 'Would you take the blue pill? Is a happy life of illusions worse than a hard life of truth? Why?', 'They\'ll laugh at you, and Plato says they\'d kill you. Athens did execute Socrates. Still worth it?', 'Then how would you ever know you\'d reached the real outside? (This is pretty much Kant\'s worry.)'] },
    { q: 'Where is the red of a strawberry?', opts: ['In the strawberry', 'In my mind', 'In the meeting of the two', 'Nowhere: it\'s an illusion'],
      push: ['Then why is it grey in the dark, and different again to a bee? Which is its real colour?', 'Then why do we all agree it\'s red? Is your red the same as my red? How could we ever check?', 'Like a song needs strings and an ear? Then is there any music in an empty concert hall?', 'But you are seeing red right now. Can the seeing itself be an illusion?'] },
    { q: 'Does a friendship exist while both friends are fast asleep?', opts: ['Yes', 'No', 'It exists, but in a different way from things'],
      push: ['Where is it, then? In one friend? In both? In the space between them?', 'So it blinks out every night and comes back each morning? Does a marriage end every night?', 'Which way? Is it more like a table, like gravity, or like a promise?'] },
    { q: 'If we discovered the universe is a computer simulation, would your friends be less real?', opts: ['Yes', 'No', 'Real, but in a different way'],
      push: ['Less real than what? What would "really real" even look like?', 'Then what does "real" mean, if being made of code instead of atoms makes no difference?', 'Plato thought our world was already a copy of a more real one. Was he describing a simulation?'] },
    { q: 'Can you step into the same river twice?', opts: ['Yes: it\'s the same river', 'No: new water, new river (Heraclitus)', 'Not even once: it changes as you step (Cratylus)', 'Change itself is an illusion (Parmenides)'],
      push: ['What makes it "the same", if not one drop of water is? Is it the name? The shape? The map?', 'Then are you the same person who walked in here five minutes ago?', 'Cratylus ended up refusing to speak, because words would be out of date by the time he said them. He just wiggled his finger. Where does your view leave you?', 'Then what are your eyes doing when they see the water move? Parmenides said: lying to you.'] },
    { q: 'Is history going somewhere?', opts: ['Yes: towards freedom (Hegel)', 'Yes: driven by work and money (Marx)', 'No: one thing after another', 'Only where we push it'],
      push: ['Freedom for whom? And what about the centuries when things got worse?', 'Then do ideas change anything at all? Did a philosopher ever start a revolution?', 'Then why are there patterns: empires rising and falling, new technology changing everything?', 'Who\'s "we"? Can a single person push history?'] },
    { q: 'Is money real?', opts: ['Yes', 'No: it\'s a shared story', 'Yes, BECAUSE it\'s a shared story'],
      push: ['Then what is it made of? A banknote is paper, and most money is just numbers on a computer.', 'Then try paying for lunch with the story. Things that aren\'t real don\'t usually buy sandwiches.', 'What else is real because we agree? Borders? Laws? Names? Your school? What happens if everyone stops agreeing?'] },
  ],
  objects: [
    { id: 'qstone', type: 'tablet', x: 8, y: 2, title: 'The question stone', p: { type: 'debate', text: `<p>A stone carved with today's question. Each answer has a coloured area on the floor (A to D). <b>Walk into the area that matches what you think.</b> The counts update for everyone in the Stoa, and the side panel gives you an objection to answer. Then find someone standing somewhere else and argue it out.</p>` } },
    { id: 'gal', type: 'easel', x: 15, y: 1, title: 'The Gallery of Ontologies', p: { type: 'gallery', text: `<p>Drawings pinned up by teams leaving the Academy. Each one shows how a table exists, next to how something very different exists.</p>` } },
    { id: 'hera', type: 'npc', look: 'heraclitus', x: 15, y: 6, title: 'Heraclitus', p: { type: 'info', texts: [
      `<p>"Everything flows: <i>panta rhei</i>. You cannot step into the same river twice, because new waters are always flowing on."</p><p>"Even this stone is changing, only slowly. Is anything ever the same from one moment to the next? Is <i>anything</i> a thing, or is everything really a happening?"</p>`,
      `<p>"Fire is my favourite element: always changing, yet always the same fire. The world is an ever-living fire, kindling and going out."</p><p>"Hegel, two thousand years from now, will say there isn't one sentence of mine he hasn't used. Ask someone: is a flame a thing, or an event?"</p>`,
      `<p>"The way up and the way down are one and the same. The road from Athens to Thebes is the road from Thebes to Athens. Opposites hold each other together, like the bow and the lyre."</p>`,
    ] } },
    { id: 'parm', type: 'npc', look: 'parmenides', x: 1, y: 7, title: 'Parmenides', p: { type: 'info', texts: [
      `<p>"Listen carefully. What is, is. What is not, is not. You can't even <i>think</i> what is not: try thinking of nothing at all."</p><p>"So nothing can come from nothing, and nothing can become nothing. So nothing begins, nothing ends, nothing changes. Reality is ONE, whole, still. Your eyes say otherwise? Your eyes are lying."</p>`,
      `<p>"My student Zeno of Elea proved that motion is impossible. Before an arrow reaches its target, it has to get halfway. Before that, halfway to halfway. And so on for ever. An infinite number of steps! How could it ever arrive?"</p><p>"Find the mistake, if you can. It took mathematicians about 2,000 years."</p>`,
    ] } },
    { id: 'zeno', type: 'npc', look: 'zeno', x: 8, y: 11, title: 'Zeno of Citium', p: { type: 'info', texts: [
      `<p>"I was a merchant until my ship sank near Athens. I wandered into a bookshop, read about Socrates, and asked: 'Where can I find a man like that?' The bookseller pointed out of the window at the philosopher Crates walking past: 'Follow him.' I did."</p><p>"Years later I taught right here, in the Painted Stoa. That's why my students are called <b>Stoics</b>."</p>`,
      `<p>"Don't confuse me with the other Zeno, the one with the paradoxes. Philosophers are terrible at names."</p><p>"We Stoics hold that reason, the <i>logos</i>, runs through everything, like honey through a honeycomb. God isn't up there, outside the world. God is the world's own reason, here. That makes us believers in an <b>immanent</b> god. Plato looks upward, to a <b>transcendent</b> realm. Who has it right?"</p>`,
    ] } },
    { type: 'column', x: 0, y: 0 }, { type: 'column', x: 3, y: 0 }, { type: 'column', x: 6, y: 0 }, { type: 'column', x: 9, y: 0 }, { type: 'column', x: 12, y: 0 },
    { type: 'column', x: 0, y: 2 }, { type: 'column', x: 0, y: 9 },
    { type: 'bench', x: 15, y: 9 }, { type: 'bench', x: 15, y: 10 }, { type: 'olive', x: 1, y: 11 }, { type: 'plant', x: 15, y: 11 }, { type: 'plant', x: 8, y: 0 },
  ],
  doors: [
    { id: 'stBack', wall: 'L', at: 5, to: 'agora', arrive: [1, 6], sign: 'AGORA', col: '#d9cfb6', title: 'Back to the Agora' },
  ],
},

/* ------------------------------------------------- Academy wing (metaphysics) */
ac1: {
  wing: 'academy', order: 0,
  name: 'The Cave', sub: 'You are underground. Prisoners stare at shadows on the wall, cast by a fire and a puppeteer. Help them, find four letters, and take the steep path out.',
  w: 9, h: 9, spawn: [7, 7], floor: ['#4a3d33', '#41352c'], wl: '#5a4636', wr: '#4c3b2e', trim: INK, mark: '#6e5440', base: '#1a120d', shadows: 1,
  windows: [],
  objects: [
    { id: 'pris', type: 'npc', look: 'prisoner', x: 3, y: 2, title: 'A chained prisoner', p: { type: 'choice', text: `<p>A prisoner, chained so tightly he can't even turn his head, stares at the wall.</p><div class="quote">"There goes a horse! And a bird! I've watched these things my whole life. I'm the best in the cave at guessing which shadow comes next. What's that? Something BEHIND me? Don't be ridiculous. This is everything there is."</div>`,
      q: 'Why can\'t the prisoner tell that he\'s wrong?', opts: ['He\'s stupid', 'Shadows are all he has ever seen, so he has nothing to compare them with', 'The shadows really are horses', 'He knows, but he\'s lying'], ans: 1,
      why: 'Plato\'s point (Republic, Book VII) is that the prisoner isn\'t stupid at all. He\'s an expert, in shadows. With nothing else to compare them with, nothing could show him that his world is second-hand. An unsettling question to take away: what would count as evidence, for YOU, that you\'re in a cave right now?',
      hint: 'Is this about how clever he is, or about what he\'s had the chance to see?', reward: 'Scratched into the stone under his chains: the letter T.', note: 'Prisoner: letter T. The prisoners take the shadows for reality.' } },
    { type: 'npc', look: 'prisoner2', x: 5, y: 2 }, { type: 'npc', look: 'prisoner', x: 7, y: 2 },
    { type: 'bench', x: 1, y: 4 }, { type: 'bench', x: 2, y: 4 }, { type: 'bench', x: 3, y: 4 }, { type: 'bench', x: 5, y: 4 }, { type: 'bench', x: 6, y: 4 }, { type: 'bench', x: 7, y: 4 },
    { id: 'pup', type: 'npc', look: 'puppeteer', x: 6, y: 5, title: 'The puppeteer', p: { type: 'sort', text: `<p>Behind the low wall, a figure in black holds wooden animals up on sticks, so their shadows fall on the cave wall. He grins: "They think my puppets' shadows are the world. Here's the plan of the whole thing. Plato called it the <b>divided line</b>."</p>
<svg class="fig" viewBox="0 0 320 112" role="img" aria-label="Plato's divided line: four sections, from shadows and images at the bottom, through physical things and mathematics, up to the Forms. The first two are opinion, the last two knowledge.">
<text x="88" y="14" font-size="10" text-anchor="middle" fill="#a84d22">OPINION (seeing)</text><text x="238" y="14" font-size="10" text-anchor="middle" fill="#2d5fa8">KNOWLEDGE (thinking)</text>
<path d="M12 22 h152 M172 22 h140" stroke="#1d1410" stroke-width="1.5" fill="none"/>
<line x1="12" y1="52" x2="312" y2="52" stroke="#1d1410" stroke-width="5"/>
<g stroke="#1d1410" stroke-width="2.5"><line x1="12" y1="42" x2="12" y2="62"/><line x1="58" y1="42" x2="58" y2="62"/><line x1="166" y1="38" x2="166" y2="66"/><line x1="214" y1="42" x2="214" y2="62"/><line x1="312" y1="42" x2="312" y2="62"/></g>
<g font-size="9.5" text-anchor="middle" fill="#1d1410"><text x="35" y="78">1</text><text x="112" y="78">2</text><text x="190" y="78">3</text><text x="263" y="78">4</text></g>
<g font-size="8.5" text-anchor="middle" fill="#6e4a2c"><text x="35" y="92">imagining</text><text x="112" y="92">believing</text><text x="190" y="92">reasoning</text><text x="263" y="92">understanding</text></g>
<text x="162" y="108" font-size="9" text-anchor="middle" fill="#1d1410">less real, copies  ------------------------->  more real, originals</text>
</svg>
<p>Sort each of these into its section of the line, from least real (1) to most real (4).</p>`,
      cats: ['1 shadows & images', '2 physical things', '3 mathematics', '4 Forms'],
      items: [['A shadow of a horse on the cave wall', 0], ['Your reflection in a pond', 0], ['The wooden puppet horse', 1], ['A real horse in a field', 1], ['The number 2 (not two apples: the number itself)', 2], ['Pythagoras\' theorem', 2], ['Justice itself, perfect and unchanging', 3], ['The Form of the Good', 3]],
      why: 'Plato\'s divided line (Republic, Book VI). The bottom half is the visible world, where we only have opinion. The top half is the intelligible world, where knowledge is possible. Each level copies the one above it: a shadow copies a puppet, a puppet copies a horse, and every horse is an imperfect copy of the Form of Horse. Mind-blower: for Plato, your maths homework is MORE real than your phone.',
      hint: 'For each one ask: can I touch it? Is it a copy of something else? Would it still exist if every physical thing vanished?', reward: 'The puppeteer drops a wooden letter U into your hand.', note: 'Puppeteer: letter U. Divided line: images, things, maths, Forms. Opinion below, knowledge above.' } },
    { type: 'fire', x: 4, y: 6 },
    { id: 'path', type: 'tablet', x: 8, y: 6, title: 'Scratches on the rock', p: { type: 'order', text: '<p>Someone who escaped scratched the story of their journey into the rock, but the lines have been jumbled. Put them in order, first to last.</p>',
      items: ['Chained, facing the wall, watching shadows and thinking they are everything', 'Freed and turned round: the fire hurts your eyes, and the puppets seem LESS real than the shadows you knew', 'Dragged up the steep, rough path out of the cave, complaining all the way', 'Outside, dazzled: at first you can only look at shadows and reflections in water', 'Looking at real trees and animals, and the stars at night', 'Finally looking at the sun itself, and understanding that it makes everything visible and alive', 'Going back down: in the dark you can\'t see, the prisoners laugh at you, and they would kill anyone who tried to free them'],
      why: 'This is the Allegory of the Cave. Notice two strange details. First, being freed HURTS, and the prisoner wants to go back: truth is painful before it is illuminating. Second, the ending: the prisoners would kill whoever came back to free them. Plato\'s readers knew exactly who he meant. Athens had executed his teacher Socrates in 399 BCE for "corrupting the youth".',
      hint: 'Plato says the eyes adjust step by step: shadows first, then reflections, then things, then the sun.', reward: 'At the end of the scratches: the letter R.', note: 'Scratches: letter R. Leaving the cave hurts, and going back is dangerous.' } },
    { id: 'sun', type: 'easel', x: 2, y: 7, title: 'A drawing of the outside', p: { type: 'choice', text: `<p>A drawing, scratched by firelight, of what lies outside the cave: hills, trees, and a great blazing sun. Underneath:</p><div class="quote">"The sun doesn't just let us see things. It makes them grow and live. In the same way, the ______ doesn't just let us know things. It is the source of their being."</div>`,
      q: 'In the allegory, what does the sun stand for?', opts: ['The Form of the Good', 'Science', 'The gods of Olympus', 'Happiness'], ans: 0,
      why: 'The Form of the Good is the Form of all Forms, the top of Plato\'s whole system. It is TRANSCENDENT: beyond the changing world, the source of truth and being for everything else. Later Christian, Jewish and Muslim thinkers read God into this passage. Plato himself only says it is "beyond being". What could possibly be beyond being?',
      hint: 'It\'s the highest of all the Forms.', reward: 'In the sun\'s rays: the letter N.', note: 'The sun: letter N. The sun stands for the Form of the Good, "beyond being".' } },
    { type: 'amphora', x: 0, y: 8 }, { type: 'amphora', x: 8, y: 0 },
  ],
  doors: [
    { id: 'ac1d', wall: 'L', at: 2, to: 'ac2', title: 'The steep path up', needs: ['pris', 'pup', 'path', 'sun'], locked: 'A rusted gate blocks the path up. Four slots for letters. Talk to the prisoner and the puppeteer, read the scratches and the drawing first.',
      p: { type: 'code', text: '<p>A rusted gate across the steep path. Carved above it, half lost in shadow:</p><div class="quote">"Education is not putting sight into blind eyes. It is ______ing the whole soul around, towards the light."</div>', accept: ['TURN'],
        why: 'TURN. Plato\'s word is periagoge, "turning around". You can\'t pour knowledge into someone. You can only help them turn round and look. (Your teachers would like you to know they are trying.)', hint: 'Use the four letters: prisoner, puppeteer, scratches, drawing. What was the first thing the freed prisoner did?' } },
    { id: 'acBack', wall: 'L', at: 6, to: 'agora', arrive: [5, 1], title: 'Back to the Agora' },
  ],
},

ac2: {
  wing: 'academy', order: 1,
  name: 'The Symposium', sub: 'A drinking party at the poet Agathon\'s house, 416 BCE. Everyone must give a speech in praise of Love. Listen to them, find four letters, and name the force that drives the climb.',
  w: 8, h: 8, spawn: [6, 6], floor: ['#c9a27a', '#b88f66'], wl: '#8e3b6e', wr: '#7a3260', trim: '#e7b041', mark: '#e7b041', base: '#3d1530',
  windows: [{ wall: 'L', at: 2 }, { wall: 'R', at: 3 }],
  objects: [
    { id: 'aph', type: 'npc', look: 'aristophanes', x: 2, y: 3, title: 'Aristophanes, the comic poet', p: { type: 'choice', text: `<div class="quote">"Long ago, humans were round. Four arms, four legs, two faces looking opposite ways. They got about by cartwheeling, and they were so strong they threatened the gods. So Zeus sliced every one of them in half, like an egg cut with a hair. Ever since, each of us has been wandering around looking for our missing half."</div>`,
      q: 'According to Aristophanes, what is love?', opts: ['The longing to find your other half and be whole again', 'A disease sent by Zeus as a punishment', 'Respect for someone\'s mind', 'A trick of the body to make babies'], ans: 0,
      why: 'This speech, given by a comedian at a drinking party 2,400 years ago, is where the idea of a "soulmate" or "other half" comes from. Then Socrates politely takes it apart: if your other half were rotten, would you still want them back? Love isn\'t for the half, he says. It\'s for the good and the beautiful.',
      hint: 'He\'s describing what each split half spends its life searching for.', reward: 'Aristophanes hiccups and hands you a cup. In the dregs: the letter E.', note: 'Aristophanes: letter E. The "other half" myth.' } },
    { id: 'dio', type: 'npc', look: 'diotima', x: 5, y: 3, title: 'Diotima of Mantinea', p: { type: 'order', text: `<p>Socrates says he learned everything he knows about love from a woman: Diotima, a priestess. She smiles. "Love is a ladder. You climb it one rung at a time. Put my rungs in order, from the bottom to the top."</p>`,
      items: ['Loving one beautiful body (a crush)', 'Seeing that beauty in every beautiful body is the same beauty', 'Loving beautiful minds and characters more than beautiful bodies', 'Loving beautiful laws, customs and ways of living together', 'Loving beautiful knowledge: maths, science, ideas', 'Seeing Beauty itself: perfect, eternal, not beautiful in one way and ugly in another'],
      why: 'Diotima\'s ladder (Symposium 210a to 212a). Every crush is the bottom rung of philosophy: start with one person and, if you keep climbing, you end up loving Beauty itself, the Form. That\'s why Plato\'s philosopher is a lover, not a calculator. "Platonic love" originally meant this climb, not "just friends".',
      hint: 'Bodies, then minds, then the things minds make together, then knowledge, then Beauty itself.', reward: 'Diotima traces a letter in the air: R.', note: 'Diotima: letter R. The ladder of love climbs from one body to Beauty itself.' } },
    { id: 'formb', type: 'tablet', x: 7, y: 4, title: 'A tablet on the wine table', p: { type: 'choice', text: '<div class="quote">"Every beautiful thing you have ever seen was also a bit ugly in some way, or ugly to someone, or only beautiful for a while. Faces age. Songs get boring. Yet you can still say this one is MORE beautiful than that one. More beautiful compared with what?"</div>',
      q: 'What is Plato\'s answer?', opts: ['Compared with Beauty itself: a perfect Form that we somehow already know', 'Compared with whatever is fashionable', 'Compared with the average of every face', 'There\'s no answer: beauty is in the eye of the beholder'], ans: 0,
      why: 'For Plato, Beauty itself is a TRANSCENDENT standard: it exists beyond the world of changing things, and things are beautiful by "participating" in it. "Beauty is in the eye of the beholder" is the opposite view, and a very good one to argue for afterwards in the Stoa.',
      hint: 'For Plato, the measuring stick is never another changing thing.', reward: 'Under the tablet: the letter O.', note: 'Tablet: letter O. Things are beautiful by participating in Beauty itself.' } },
    { id: 'soc2', type: 'npc', look: 'socrates', x: 4, y: 6, title: 'Socrates (hardly drinking)', p: { type: 'choice', text: `<div class="quote">"Diotima taught me that Love is not a god at all. A god has everything already. Love is in-between: the child of Poverty and Resourcefulness, always needy, always scheming to get what it lacks."</div>`,
      q: 'So why is a philosopher a LOVER of wisdom, rather than a wise person?', opts: ['You only long for what you lack: the philosopher loves wisdom because they don\'t have it, and know they don\'t', 'Because the wise are all dead', 'Because wisdom is easy and love is hard', 'There\'s no difference'], ans: 0,
      why: 'Philo-sophia means "love of wisdom". The gods are already wise, so they don\'t do philosophy. Fools think they\'re already wise, so they don\'t either. Only the in-between creature, who knows that they don\'t know, keeps reaching. Sound familiar? "I know that I know nothing."',
      hint: 'Do you desire things you already have?', reward: 'Socrates taps his nose and scratches a letter on the floor: S.', note: 'Socrates: letter S. Philosophy = love of the wisdom you lack.' } },
    { id: 'alc', type: 'npc', look: 'alcibiades', x: 2, y: 6, bonus: 1, title: 'Alcibiades, crashing in (bonus)', p: { type: 'choice', text: `<p>Alcibiades, the most handsome man in Athens, crashes in late, very drunk, wearing a crown of ivy.</p><div class="quote">"I'll tell you what Socrates is like. He's like those little Silenus statues they sell in the market: an ugly old satyr on the outside. But open him up, and he's full of little golden gods!"</div>`,
      q: 'What philosophical idea is hiding in this drunk compliment?', opts: ['How something appears can hide what it really is', 'Statues are better than people', 'Socrates was secretly rich', 'Wine makes you wise'], ans: 0,
      why: 'Appearance versus reality, the theme of the whole night and of all Plato\'s philosophy. Plato makes the ugliest man in Athens the one who is closest to Beauty itself.', hint: 'Outside one thing, inside another.' } },
    { type: 'bench', x: 3, y: 1 }, { type: 'bench', x: 4, y: 1 }, { type: 'bench', x: 1, y: 4 }, { type: 'bench', x: 1, y: 5 },
    { type: 'amphora', x: 0, y: 0 }, { type: 'amphora', x: 7, y: 7 }, { type: 'plant', x: 0, y: 7 },
  ],
  doors: [{ id: 'ac2d', wall: 'R', at: 6, to: 'ac3', title: 'The courtyard door', needs: ['aph', 'dio', 'formb', 'soc2'], locked: 'The host won\'t let anyone leave before the speeches are over. Hear Aristophanes, Diotima and Socrates, and read the tablet.',
    p: { type: 'code', text: '<p>The door has four letter tiles. Painted above it:</p><div class="quote">"Name the force that drives the climb up the ladder."</div>', accept: ['EROS'],
      why: 'EROS: love, desire, longing. We get "erotic" from it, but Plato means the desire for anything beautiful, all the way up to Beauty itself.', hint: 'The four letters from Aristophanes, Diotima, the tablet and Socrates. The Greek god of love.' } }],
},

ac3: {
  wing: 'academy', order: 2,
  name: 'Kant\'s Study, Königsberg', sub: 'Everything in here looks blue, and taking off your glasses doesn\'t help. Professor Kant says this is the human condition. The door wants the name of what lies beyond the glass.',
  w: 8, h: 8, spawn: [6, 6], floor: ['#d9d2c3', '#c9c1b0'], wl: '#c9c1b0', wr: '#b5ad9c', trim: '#33415c', mark: '#c9a23f', base: '#33415c', tint: '#9ab8ff',
  windows: [{ wall: 'L', at: 2 }],
  objects: [
    { id: 'kant2', type: 'npc', look: 'kant', x: 4, y: 3, title: 'Immanuel Kant', p: { type: 'choice', text: `<div class="quote">"I walk at half past three exactly, every day. The townsfolk set their clocks by me. Now: last term your club met the solipsist, who says only his own mind is certain. Some readers call me a solipsist too, because I say we only ever know things as they <i>appear</i> to us."</div>`,
      q: 'Is Kant a solipsist?', opts: ['Yes: he says only minds exist', 'No: he insists things-in-themselves really exist; we just can\'t know what they are like apart from our minds', 'Yes: he says the world is a dream', 'No: he says we see things exactly as they are'], ans: 1,
      why: 'Kant was furious when reviewers lumped him in with idealists like Berkeley, and added a "Refutation of Idealism" to the second edition of his Critique of Pure Reason (1787). For Kant, the world out there is real. What we can\'t know is what it is like when no mind is looking. He called his view transcendental idealism: the FORM of experience comes from us, its raw material comes from outside.',
      hint: 'Does Kant say there is nothing beyond appearances, or that we can\'t know it?', reward: '"The thing beyond the glass has a Greek name," says Kant. "My shelves will tell you."', note: 'Kant is not a solipsist: things-in-themselves exist, but we only know appearances.' } },
    { id: 'specs', type: 'plinth', item: 'glasses', x: 2, y: 2, title: 'Blue spectacles on a cushion', p: { type: 'choice', text: '<p>A pair of blue spectacles rests on a cushion. Strange: you seem to be wearing an identical pair. You take them off. The room is still blue.</p>',
      q: 'Why can\'t you take off Kant\'s spectacles?', opts: ['They\'re glued on', 'They aren\'t on your face: they are space, time and cause-and-effect, the shape any experience has to take to reach a mind like yours', 'Because the room really is blue', 'You need a stronger prescription'], ans: 1,
      why: 'A famous way to picture Kant: glasses you were born wearing and can never remove. You could never find out how the world looks without them. For Kant, space, time and causation aren\'t things we discover out there. They are the lenses through which anything can appear to us at all. (And yes, the room stays blue. That\'s the point.)',
      hint: 'What would it mean for the "glasses" to be part of how you see, rather than something you wear?', note: 'Kant\'s spectacles: space, time and causation are supplied by the mind, and can\'t be taken off.' } },
    { id: 'pn', type: 'shelf', face: 'y', x: 5, y: 0, title: 'Kant\'s shelves', p: { type: 'sort', text: '<p>Three shelves, labelled in Kant\'s neat hand. A PHENOMENON is a thing as it appears to us. A NOUMENON is a thing as it is in itself, beyond all appearing. And some things are neither: they are the spectacles themselves, supplied by the mind.</p>',
      cats: ['phenomenon (as it appears)', 'noumenon (thing in itself)', 'the spectacles (from the mind)'],
      items: [['The apple: red, round, in front of you', 0], ['The apple as it is when no mind perceives it', 1], ['Time: one moment after another', 2], ['Space: here, there, next to', 2], ['Cause and effect', 2], ['The rumble of thunder', 0], ['Whatever really causes the thunder, apart from how we sense it', 1], ['Your own self, as you appear to yourself in your thoughts', 0], ['Your self as it really is, the "thing that thinks"', 1]],
      why: 'Kant compared his idea to Copernicus putting the sun at the centre. Instead of our minds having to match the world, the world as we know it has to match our minds. Phenomena are things as they appear through the spectacles. Noumena are things in themselves, beyond the glass. Mind-blower: Kant says you don\'t even know your OWN self as it really is. Only as it appears to you.',
      hint: 'If it can be experienced, it\'s a phenomenon. If it can only be thought about, it\'s a noumenon. If it\'s the frame that every experience comes in, it\'s the spectacles.', note: 'Phenomena = things as they appear. Noumena = things in themselves. Space, time, cause = the mind\'s spectacles.' } },
    { type: 'shelf', face: 'y', x: 4, y: 0 }, { type: 'shelf', face: 'y', x: 6, y: 0 },
    { id: 'bee', type: 'desk', x: 6, y: 4, title: 'A naturalist\'s notebook', p: { type: 'choice', text: '<p>The notebook is open at a sketch of a buttercup. To human eyes it is plain yellow. Bees see ultraviolet light, and to a bee the same flower has a dark bullseye pointing to the nectar. Mantis shrimp have 12 to 16 kinds of colour receptor in their eyes. You have 3.</p>',
      q: 'So what colour is the flower really?', opts: ['Yellow: human eyes are the standard', 'Ultraviolet: bees see more, so they see the truth', 'For Kant, no creature sees the flower as it is in itself: each sees it through its own spectacles', 'Buttercups don\'t exist'], ans: 2,
      why: 'Science can extend our spectacles (ultraviolet cameras) but never remove them: the camera\'s picture is still seen by your eyes and understood by your mind. Hold on to this for the Stoa\'s question: "Where is the red of a strawberry?"',
      hint: 'Is any of the eyes in the notebook an eye that sees without a viewpoint?', note: 'The buttercup: every creature sees through its own spectacles. Nobody sees the flower in itself.' } },
    { id: 'bat', type: 'easel', x: 2, y: 6, title: 'A paper pinned to the wall', p: { type: 'info', text: '<div class="quote"><b>"What is it like to be a bat?"</b> (Thomas Nagel, 1974)</div><p>Bats find their way by shouting and listening to the echoes. You could learn everything about a bat\'s brain: every neuron, every signal. Would you then know what echolocation feels like, from the inside?</p><p>Nagel says no. There is something it is like to be a bat, and no amount of facts from the outside captures it. Is there a bat-shaped noumenon, a bat in itself, that no human mind can ever reach? Is there a you-shaped one?</p>' } },
    { type: 'plant', x: 0, y: 0 }, { type: 'plant', x: 7, y: 7 },
  ],
  doors: [{ id: 'ac3d', wall: 'L', at: 5, to: 'ac4', title: 'The study door', needs: ['kant2', 'specs', 'pn', 'bee'], locked: 'Kant won\'t open the door until you have dealt with his question, the spectacles, the shelves and the notebook.',
    p: { type: 'code', text: '<p>A brass lock with letter wheels. Kant has written on a card beside it:</p><div class="quote">"Name what lies beyond the glass: the thing in itself. (The word is Greek for \'that which is thought\', because it can only be thought, never seen.)"</div>', accept: ['NOUMENON', 'NOUMENA', 'DINGANSICH', 'THINGINITSELF'],
      why: 'NOUMENON (plural: noumena). In German, Ding an sich, the thing in itself. Kant\'s most famous, and most argued-about, idea.', hint: 'Look at the middle label on Kant\'s shelves.' } }],
},

ac4: {
  wing: 'academy', order: 3,
  name: 'Hegel\'s Lecture Hall, Berlin', sub: 'Hegel thinks reality moves like an argument: a claim, its opposite, and something new that keeps the best of both. Follow the spiral. Then meet the student who turned him upside down.',
  w: 9, h: 9, spawn: [7, 7], floor: ['#e6dfcf', '#d6cdb8'], wl: '#5d8a3a', wr: '#4c7530', trim: '#f1ece0', mark: '#e7b041', base: '#22330f',
  windows: [{ wall: 'L', at: 4 }],
  objects: [
    { id: 'bn', type: 'npc', look: 'hegel', x: 4, y: 3, title: 'G. W. F. Hegel', p: { type: 'choice', text: `<div class="quote">"Begin with the emptiest thought there is: pure BEING. Not being anything in particular. Just: is. Now look closely at it. It has no qualities at all. Pure being, with nothing in it, is exactly the same as pure NOTHING. And yet they are opposites! The thought keeps flipping from one to the other."</div>`,
      q: 'What does Hegel say comes out of this flip-flop between being and nothing?', opts: ['Becoming: coming-to-be and passing-away, the restless movement of everything', 'Being wins: nothing is impossible', 'Nothing wins: the world is an illusion', 'A headache, nothing more'], ans: 0,
      why: 'Becoming. This is the first move of Hegel\'s Science of Logic (1812), and his whole method in miniature: a concept, its contradiction, and a higher concept that "sublates" both. His German word, Aufhebung, means to cancel, to keep and to lift up, all at once. Fun fact: "thesis, antithesis, synthesis" was Fichte\'s phrase, and Hegel hardly ever used it. And Heraclitus got there first: everything flows.',
      hint: 'Something that is always moving between being and not-being... like a flame, or a river.', reward: '"Philosophy always comes too late," Hegel sighs, glancing at the owl on its plinth.', note: 'Hegel: being + nothing -> becoming. A concept, its contradiction, and a higher unity (Aufhebung).' } },
    { id: 'ms', type: 'tablet', x: 1, y: 3, title: 'The tablet of the master and the slave', p: { type: 'choice', text: '<p>A tablet headed THE MASTER AND THE SLAVE.</p><div class="quote">Two people meet, and each wants the other to recognise them as the one who matters. They fight. One fears death and gives in. The winner becomes MASTER, the loser SLAVE. The master lies around enjoying things. The slave has to work, shaping wood and stone and soil.</div>',
      q: 'In Hegel\'s story, who ends up more truly free and self-aware?', opts: ['The master: he has power and free time', 'The slave: through work he sees his own mind made real in the world, while the master becomes dependent on him', 'Neither: they stay the same for ever', 'Whoever has the better sword'], ans: 1,
      why: 'Hegel\'s twist (Phenomenology of Spirit, 1807). The master is recognised only by someone he thinks is worthless, and he can\'t do anything for himself. The slave, by transforming the world through work, comes to see himself in it. Marx built a theory of history on this idea, and people still use it to talk about work, power and recognition.',
      hint: 'Who is learning something, and who is just consuming?', note: 'Master and slave: through work, the slave gains self-consciousness. The master becomes dependent.' } },
    { id: 'mx', type: 'npc', look: 'marx', x: 6, y: 5, title: 'Karl Marx, a former student', p: { type: 'choice', text: `<div class="quote">"I studied Hegel in Berlin, and he's brilliant. But with him, everything is standing on its head. I have turned him right side up!"</div>`,
      q: 'What does Marx mean by turning Hegel right side up?', opts: ['Ideas drive history, and material things follow them', 'Material life (how we get food, tools and homes, and who owns them) drives history, and ideas grow out of it', 'Hegel should stop doing handstands', 'History has no direction'], ans: 1,
      why: '"It is not the consciousness of men that determines their being, but their social being that determines their consciousness" (Marx, 1859). Same dialectic, flipped. For Hegel, Spirit is the engine and the material world its expression: IDEALISM. For Marx, matter and work are the engine and ideas the expression: MATERIALISM. Try it on yourself: did your opinions come from pure thought, or from where and how you grew up?',
      hint: 'If Hegel puts mind at the top and matter at the bottom, Marx swaps them.', note: 'Marx flipped Hegel: material life drives history, ideas follow (materialism).' } },
    { id: 'im', type: 'shelf', face: 'y', x: 2, y: 0, title: 'Two shelves of quotations', p: { type: 'sort', text: '<p>Two shelves. IDEALISM: mind, spirit or ideas are what is most basic, and matter depends on them. MATERIALISM: matter is what is most basic, and mind depends on it.</p>', cats: ['idealism', 'materialism'],
      items: [['Berkeley: "To be is to be perceived."', 0], ['Democritus: "Nothing exists except atoms and empty space."', 1], ['Hegel: "What is rational is real, and what is real is rational."', 0], ['Marx: "Social being determines consciousness."', 1], ['A neuroscientist: "Your thoughts are electrical activity in your brain."', 1], ['Plato: "The Forms are more real than the things we touch."', 0]],
      why: 'Bishop Berkeley thought objects exist only as perceptions. A limerick makes fun of him: a tree in the college quad would blink out of existence whenever nobody was looking, unless God was always watching. Materialism runs from Democritus\'s atoms to modern brain science. The hard question for materialists: why does any of that matter feel like something from the inside?',
      hint: 'Ask: for this thinker, which comes first, the mind or the stuff?', note: 'Idealism: mind first (Berkeley, Hegel, Plato). Materialism: matter first (Democritus, Marx, neuroscience).' } },
    { type: 'shelf', face: 'y', x: 1, y: 0 }, { type: 'shelf', face: 'y', x: 3, y: 0 },
    { id: 'ti', type: 'easel', x: 1, y: 6, title: 'A chalkboard: UP THERE or IN HERE?', p: { type: 'sort', text: '<p>On the chalkboard: TRANSCENDENT means beyond the world, the way an author stands outside her novel. IMMANENT means within the world, the way salt is in every drop of the sea.</p>', cats: ['transcendent', 'immanent'],
      items: [['Plato\'s Forms, outside space and time', 0], ['Spinoza: "God, or Nature": one substance that IS the world', 1], ['A creator god who exists apart from creation', 0], ['Hegel\'s Spirit, unfolding inside human history', 1], ['The Stoics\' logos: reason running through everything, like honey through a honeycomb', 1], ['Diotima\'s Beauty itself, above every beautiful thing', 0]],
      why: 'Plato looks UP and OUT, to a reality beyond this one. Spinoza, the Stoics and Hegel look IN and AROUND: whatever is ultimate is right here, in the world and its history. (Spinoza was thrown out of his synagogue at 23, partly for ideas like this.) Which would you rather live in: a world with a beyond, or a world that is all there is?',
      hint: 'Beyond the world, like an author? Or inside it, like salt in the sea?', note: 'Transcendent = beyond the world (Plato\'s Forms). Immanent = within it (Spinoza, Stoics, Hegel).' } },
    { id: 'nap', type: 'statue', look: 'statueH', x: 8, y: 2, title: 'A statue of a man on horseback (horse not included)', p: { type: 'info', text: '<p>The plaque reads: <b>Jena, 13 October 1806.</b> Hegel had just finished his Phenomenology of Spirit as Napoleon\'s army took the town. He wrote to a friend: "I saw the Emperor, this world-soul, riding out of the city... It is a wonderful feeling to see such an individual, concentrated here at a single point, astride a horse, reaching out over the world and mastering it."</p><p>For Hegel, Spirit moves through history, and sometimes it rides a horse. Can one person carry the spirit of a whole age? Who would it be today?</p>' } },
    { id: 'owl', type: 'plinth', item: 'owl', x: 4, y: 7, title: 'An owl on a plinth', p: { type: 'info', text: '<p>A stuffed owl. Its brass tag says: "Sacred to the goddess of wisdom. The Greeks call her Athena. The Romans call her by another name."</p><p>Underneath, in Hegel\'s handwriting: "Philosophy always arrives too late to tell the world how it should be. The owl of ______ spreads its wings only as dusk falls."</p><p>(He means: we only understand an age once it is ending.)</p>', note: 'The owl: sacred to the goddess of wisdom (Athena to the Greeks; the Romans called her something else).' } },
    { type: 'column', x: 0, y: 0 }, { type: 'column', x: 0, y: 8 }, { type: 'plant', x: 8, y: 8 },
  ],
  doors: [{ id: 'ac4d', wall: 'R', at: 6, to: 'ac5', title: 'The lecture hall door', needs: ['bn', 'ms', 'mx', 'im', 'ti'], locked: 'The hall door stays shut until Hegel, the tablet, Marx, the shelves and the chalkboard are dealt with.',
    p: { type: 'code', text: '<div class="quote">"Philosophy always arrives too late. The owl of ______ spreads its wings only as dusk falls."</div>', accept: ['MINERVA'],
      why: 'MINERVA, the Roman name for Athena, goddess of wisdom. Her owl flies at dusk: understanding comes when the day is done.', hint: 'Read the owl\'s tag. The Roman goddess of wisdom.' } }],
},

ac5: {
  wing: 'academy', order: 4,
  name: 'The Workshop of Being', sub: 'Metaphysics\' tool shed. Four diagrams pinned up with no names, a shelf of very different things, a drawing board, and a door that wants the name of the whole subject.',
  w: 9, h: 9, spawn: [7, 7], floor: ['#b5835a', '#a5744d'], wl: '#2d5fa8', wr: '#244c88', trim: '#f3e2bf', mark: '#f3e2bf', base: '#10213f',
  windows: [{ wall: 'L', at: 3 }],
  objects: [
    { id: 'diag', type: 'easel', x: 2, y: 2, title: 'Four diagrams, no names', p: { type: 'sort', text: `<p>Someone has pinned up four diagrams of the whole of reality and taken the names off. Which philosopher drew which?</p>
<div class="figs">
<figure><svg viewBox="0 0 200 120" role="img" aria-label="Diagram A: a dark box with a question mark, a blue pane labelled space, time, cause, and an eye seeing a red apple on the near side of the pane.">
<rect x="8" y="30" width="48" height="60" fill="#3a332d" stroke="#1d1410" stroke-width="2" stroke-dasharray="5 4"/><text x="32" y="69" font-size="28" text-anchor="middle" fill="#f3e2bf">?</text>
<line x1="58" y1="60" x2="86" y2="60" stroke="#1d1410" stroke-width="2" stroke-dasharray="3 3"/>
<rect x="88" y="16" width="16" height="88" fill="#8fb0ff" stroke="#1d1410" stroke-width="2"/>
<text x="96" y="116" font-size="9" text-anchor="middle" fill="#1d1410">space · time · cause</text>
<line x1="106" y1="60" x2="134" y2="60" stroke="#1d1410" stroke-width="2"/>
<circle cx="146" cy="60" r="10" fill="#c8322b" stroke="#1d1410" stroke-width="1.5"/><path d="M146 50 q4 -8 9 -6" stroke="#5d8a3a" stroke-width="2.5" fill="none"/>
<ellipse cx="184" cy="60" rx="11" ry="7" fill="#fff" stroke="#1d1410" stroke-width="1.5"/><circle cx="181" cy="60" r="3.5" fill="#1d1410"/>
</svg><figcaption>Diagram A</figcaption></figure>
<figure><svg viewBox="0 0 200 120" role="img" aria-label="Diagram B: a spiral rising upwards, each turn wider than the last, with an arrow at the top.">
<path d="M100 112 C40 112 40 92 100 92 C165 92 165 72 100 72 C30 72 30 50 100 50 C175 50 175 28 100 28 C60 28 64 14 92 10" fill="none" stroke="#1d1410" stroke-width="2.5"/>
<path d="M92 10 l8 -4 l-2 9 z" fill="#1d1410"/>
<g fill="#e7b041" stroke="#1d1410" stroke-width="1.2"><circle cx="100" cy="112" r="4"/><circle cx="148" cy="82" r="4"/><circle cx="48" cy="61" r="4"/><circle cx="150" cy="39" r="4"/></g>
</svg><figcaption>Diagram B</figcaption></figure>
<figure><svg viewBox="0 0 200 120" role="img" aria-label="Diagram C: a building whose wide bottom block is labelled work, tools, who owns what, holding up a top block labelled laws, religion, art, ideas, with an arrow pointing up from the bottom.">
<rect x="40" y="16" width="120" height="34" fill="#f1ece0" stroke="#1d1410" stroke-width="2"/><text x="100" y="37" font-size="9.5" text-anchor="middle" fill="#1d1410">laws · religion · art · ideas</text>
<rect x="20" y="72" width="160" height="40" fill="#c4612f" stroke="#1d1410" stroke-width="2"/><text x="100" y="96" font-size="9.5" text-anchor="middle" fill="#1d1410">work · tools · who owns what</text>
<line x1="100" y1="70" x2="100" y2="54" stroke="#1d1410" stroke-width="2.5"/><path d="M94 57 l6 -8 l6 8 z" fill="#1d1410"/>
</svg><figcaption>Diagram C</figcaption></figure>
<figure><svg viewBox="0 0 200 120" role="img" aria-label="Diagram D: above a line, one perfect circle shining like a sun; below the line, several wobbly imperfect circles, each joined to the perfect one by a dashed line.">
<g stroke="#e7b041" stroke-width="2"><line x1="100" y1="4" x2="100" y2="10"/><line x1="76" y1="26" x2="70" y2="26"/><line x1="124" y1="26" x2="130" y2="26"/><line x1="84" y1="10" x2="80" y2="6"/><line x1="116" y1="10" x2="120" y2="6"/></g>
<circle cx="100" cy="26" r="16" fill="#fff6d6" stroke="#1d1410" stroke-width="2"/>
<line x1="6" y1="58" x2="194" y2="58" stroke="#1d1410" stroke-width="3"/>
<g stroke="#1d1410" stroke-width="1" stroke-dasharray="3 3"><line x1="30" y1="88" x2="94" y2="40"/><line x1="76" y1="96" x2="98" y2="42"/><line x1="124" y1="92" x2="102" y2="42"/><line x1="170" y1="90" x2="106" y2="40"/></g>
<g fill="#d9d2c3" stroke="#1d1410" stroke-width="1.5"><path d="M18 90 q2 -14 13 -12 q12 1 10 12 q-3 12 -13 10 q-11 -1 -10 -10z"/><path d="M64 98 q1 -11 12 -12 q13 2 11 12 q-2 10 -12 9 q-12 -1 -11 -9z"/><path d="M112 94 q3 -13 13 -11 q10 3 9 12 q-3 11 -12 9 q-11 -2 -10 -10z"/><path d="M158 92 q2 -12 12 -11 q12 1 11 11 q-1 12 -12 10 q-12 -1 -11 -10z"/></g>
</svg><figcaption>Diagram D</figcaption></figure>
</div>`,
      cats: ['Plato', 'Kant', 'Hegel', 'Marx'], items: [['Diagram A', 1], ['Diagram B', 2], ['Diagram C', 3], ['Diagram D', 0]],
      why: 'A is Kant: an unknowable thing in itself, seen only through the mind\'s spectacles. B is Hegel: reality as a rising spiral, each turn taking up the last one at a higher level. C is Marx: the economic base holds up everything else, and ideas are the top floor. D is Plato: many imperfect copies below, one perfect Form above, shining like the sun. Now argue about which picture is closest to the truth.',
      hint: 'Look for: a pane of glass (the mind\'s spectacles), a spiral (dialectic), a building with foundations (the economy), and copies of a perfect original.', note: 'Diagrams: Plato = copies below a perfect Form. Kant = the mind\'s spectacles. Hegel = a rising spiral. Marx = the economic base holding up ideas.' } },
    { id: 'onto', type: 'shelf', face: 'y', x: 4, y: 0, title: 'The shelf of very different things', p: { type: 'sort', text: '<p>Everything on this shelf exists, or so people say. But does it all exist in the same way? Sort each one by HOW it exists.</p>',
      cats: ['a physical thing', 'a relation', 'a law or pattern', 'an abstract object', 'real by agreement'],
      items: [['A table', 0], ['A friendship', 1], ['Gravity', 2], ['The number 7', 3], ['A £10 note being worth £10', 4], ['Being taller than your brother', 1], ['A pebble', 0], ['Water boiling at a lower temperature on a mountain', 2], ['A perfect circle', 3], ['The rule that bishops move diagonally in chess', 4]],
      why: 'Five ways of being. A table has a place and a weight. A friendship has neither, yet it can be strong or broken, and it vanishes if either friend does. Gravity isn\'t a thing at all: it\'s a pattern every thing follows (or, after Einstein, the bending of space-time itself). The number 7 doesn\'t change, has no location and can\'t be kicked. Money is real only because we all agree it is: stop agreeing and it\'s paper (the philosopher John Searle calls this social reality). Ontology is the study of all these ways of being. Argue about the borderline cases: is a friendship partly real by agreement?',
      hint: 'Ask of each: can I touch it? Does it need two things? Is it a rule things follow? Would it exist if humans stopped agreeing?', note: 'Ways of being: things, relations, laws, abstract objects, and things that are real by agreement.' } },
    { type: 'shelf', face: 'y', x: 3, y: 0 }, { type: 'shelf', face: 'y', x: 5, y: 0 },
    { id: 'board', type: 'desk', x: 6, y: 4, title: 'The drawing board', p: { type: 'draw', text: '<p>A big sheet of paper is pinned to the drawing board. Instructions in chalk:</p><div class="quote">On the LEFT, draw how a table exists. On the RIGHT, draw how something very different exists. Use arrows, boxes, people, anything. Then write one sentence about the difference. Your team decides together.</div>',
      left: 'a table', pairs: ['a friendship', 'gravity', 'the number 7', 'a hole', 'money'], note: 'Your team drew an ontology. Every team can see it in the Gallery in the Painted Stoa.' } },
    { id: 'mdp', type: 'tablet', x: 1, y: 5, title: 'The tablet of One, Two and Many', p: { type: 'sort', text: '<p>How many basic kinds of stuff does reality contain? MONISM: one. DUALISM: two. PLURALISM: many.</p>', cats: ['monism (one)', 'dualism (two)', 'pluralism (many)'],
      items: [['Thales: "Everything is water."', 0], ['Descartes: thinking stuff (mind) and extended stuff (matter), utterly different', 1], ['Democritus: countless tiny atoms moving through empty space', 2], ['Parmenides: "What is, is one, whole and unchanging."', 0], ['Empedocles: earth, air, fire and water, mixed by Love and Strife', 2], ['Spinoza: one infinite substance, "God or Nature"', 0], ['Plato: the changing world of things AND the eternal world of Forms', 1]],
      why: 'Notice how the question keeps coming back. Monists want one explanation for everything (scientists hunting for a "theory of everything" are monists of a kind). Dualists, like Descartes, think mind is too different from matter to be the same stuff, and then struggle to explain how the two interact. Pluralists, like the American William James, are happy with a world of many loosely connected things and no single story.',
      hint: 'Count the kinds of basic stuff each one believes in.', note: 'Monism = one basic stuff. Dualism = two (mind and matter). Pluralism = many.' } },
    { id: 'spz', type: 'npc', look: 'spinoza', x: 4, y: 6, title: 'Baruch Spinoza, grinding a lens', p: { type: 'info', text: `<p>A quiet man polishing a glass lens. "I am Baruch Spinoza. I grind lenses for telescopes and microscopes for a living. (The glass dust probably helped kill me at 44.)"</p><p>"I hold that there is only ONE substance, which you may call God or Nature: <i>Deus sive Natura</i>. You, this lens, the stars: we are not separate things, but ways that one substance is, the way waves are ways the sea is."</p><p>"So: is that monism or dualism? Is my God transcendent or immanent? And if you are a wave of the sea, can you be free?"</p>` } },
    { type: 'plant', x: 8, y: 8 }, { type: 'amphora', x: 0, y: 8 }, { type: 'amphora', x: 8, y: 0 },
  ],
  doors: [{ id: 'ac5d', wall: 'R', at: 6, to: 'win', title: 'The way out, into daylight', needs: ['diag', 'onto', 'board', 'mdp'], locked: 'The last door won\'t open until the diagrams, the shelf, the drawing board and the tablet are done.',
    p: { type: 'code', text: '<p>The final lock. Carved around it:</p><div class="quote">"The study of being itself: what exists, and in how many ways. (From the Greek <i>on</i>, \'being\', and <i>logos</i>, \'study\'.)"</div>', accept: ['ONTOLOGY'],
      why: 'ONTOLOGY: the study of being. It is the core of metaphysics, the part of philosophy that asks what is real.', hint: 'On + logos. Eight letters, and the name of this room\'s shelf of different things.' } }],
},
};
