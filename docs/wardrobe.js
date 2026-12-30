// Patterns, lifeforms, hair and how people speak of you. Only ever add to the ends.
{
const PL = window.PL;
PL.PATTERNS = ['Plain', 'Stripes', 'Pinstripe', 'Plaid', 'Houndstooth', 'Paisley', 'Polka dots', 'Stars', 'Argyle', 'Zigzag', 'Leaves', 'Scales'];
// paint one repeating tile, S pixels square, in two colours
PL.tile = (x, S, pat, a, b) => {
  if (a === b) b = a === '#1a1430' ? '#fff3da' : '#1a1430'; const R = (c, X, Y, w, h) => { x.fillStyle = c; x.fillRect(X * S, Y * S, w * S, h * S); }, at = (X, Y, f) => { for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { x.save(); x.translate((X + i) * S, (Y + j) * S); f(); x.restore(); } }; R(a, 0, 0, 1, 1); x.fillStyle = x.strokeStyle = b; x.lineJoin = 'round';
  switch (pat) {
    case 1: R(b, 0, 0, .25, 1); R(b, .5, 0, .25, 1); break;
    case 2: for (let i = 0; i < 4; i++) R(b, i / 4 + .1, 0, .05, 1); break;
    case 3: x.globalAlpha = .5; R(b, .1, 0, .34, 1); R(b, 0, .1, 1, .34); x.globalAlpha = 1; R(b, .68, 0, .05, 1); R(b, 0, .68, 1, .05); R('#fff3da', .26, 0, .03, 1); R('#fff3da', 0, .26, 1, .03); break;
    case 4: for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) if (((i - j + 16) % 4 < 2 ? i : j) % 8 < 4) R(b, i / 16, j / 16, 1 / 16 + .002, 1 / 16 + .002); break;
    case 5: for (const [X, Y, r, s] of [[.28, .32, .4, .3], [.76, .8, 3.5, .3], [.78, .26, 2.2, .15], [.26, .82, 5.2, .15]]) at(X, Y, () => { x.rotate(r); x.scale(s * S, s * S); const drop = k => { x.beginPath(); x.moveTo(.05 * k, -.85 * k); x.bezierCurveTo(.75 * k, -.5 * k, .7 * k, .6 * k, 0, .6 * k); x.bezierCurveTo(-.7 * k, .6 * k, -.65 * k, -.2 * k, -.1 * k, -.25 * k); x.bezierCurveTo(.2 * k, -.35 * k, .2 * k, -.7 * k, .05 * k, -.85 * k); x.fill(); }; x.fillStyle = b; drop(1); x.fillStyle = a; drop(.68); x.fillStyle = b; x.beginPath(); x.arc(0, .16, .17, 0, 7); x.fill(); }); break;
    case 6: for (const [X, Y] of [[.25, .25], [.75, .75]]) { x.beginPath(); x.arc(X * S, Y * S, .16 * S, 0, 7); x.fill(); } break;
    case 7: for (const [X, Y, r] of [[.27, .3, .2], [.76, .74, .2], [.77, .2, .08], [.25, .78, .08]]) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i * .6283 - 1.57, k = i % 2 ? r * .42 : r; x.lineTo((X + Math.cos(q) * k) * S, (Y + Math.sin(q) * k) * S); } x.fill(); } break;
    case 8: x.beginPath(); x.moveTo(.5 * S, 0); x.lineTo(S, .5 * S); x.lineTo(.5 * S, S); x.lineTo(0, .5 * S); x.fill(); x.strokeStyle = '#fff3da'; x.lineWidth = .03 * S; x.beginPath(); x.moveTo(0, 0); x.lineTo(S, S); x.moveTo(S, 0); x.lineTo(0, S); x.stroke(); break;
    case 9: x.lineWidth = .14 * S; x.lineJoin = 'miter'; for (const y of [-.25, .25, .75, 1.25]) { x.beginPath(); for (let i = -1; i < 6; i++) x.lineTo(i * .25 * S, (y + (i % 2 ? .12 : -.12)) * S); x.stroke(); } break;
    case 10: for (const [X, Y, r] of [[.27, .28, .7], [.75, .72, -.8], [.76, .2, 2.4], [.22, .78, 3.6]]) at(X, Y, () => { x.rotate(r); x.fillStyle = b; x.beginPath(); x.moveTo(0, -.2 * S); x.quadraticCurveTo(.15 * S, 0, 0, .2 * S); x.quadraticCurveTo(-.15 * S, 0, 0, -.2 * S); x.fill(); x.fillStyle = a; x.fillRect(-.01 * S, -.15 * S, .02 * S, .32 * S); }); break;
    case 11: x.lineWidth = .045 * S; for (let j = 5; j >= -1; j--) for (let i = -1; i < 4; i++) { x.beginPath(); x.arc((i / 3 + (j % 2 ? 1 / 6 : 0) + 1 / 6) * S, j / 4 * S, S / 5.4, 0, Math.PI); x.fillStyle = a; x.fill(); x.stroke(); } break;
  }
};
const memo = {}; PL.swatch = (pat, a, b) => memo[pat + a + b] = memo[pat + a + b] || (() => { try { const c = document.createElement('canvas'); c.width = c.height = 64; PL.tile(c.getContext('2d'), 64, pat, a, b); return c.toDataURL(); } catch { return ''; } })();
// name, about, and things that only happen to that sort of person
PL.LIFE = [
  ['Human', 'Two of everything, mostly', ['You count your fingers. Ten. It\'s a silly number, but you\'ve got used to it.']],
  ['Catfolk', 'Ears first, then the rest', ['Your ears have turned round before you have. It\'s nothing. It is, however, an interesting nothing.', 'There\'s a patch of sun. You stand in it. You couldn\'t tell anyone why it\'s important.']],
  ['Frogfolk', 'Damp, and at peace', ['The air\'s got a bit of rain in it. You feel your whole skin say thank you.', 'You could jump that. It\'s a nice feeling, looking at a thing and knowing.']],
  ['Birdfolk', 'Light bones, long views', ['Something in you turns to face the wind, and takes its measure, and folds itself away again.', 'You\'ve got a feather loose. You leave it on a stone. Somebody will have a better day for it.']],
  ['Automaton', 'Assembled with care', ['A small wheel turns over behind your ribs, the way it does when a thing is beautiful. They never could find out what it was for.', 'You\'re ticking a little fast. You put a hand on the place, and it settles.']],
  ['Leafling', 'Grown from a very good seed', ['You turn your face to the light, and have, in effect, lunch.', 'The ground here is good. You can taste it through your boots. It\'s had a long life, and doesn\'t regret it.']],
  ['Deepfolk', 'From well below', ['There\'s too much up, here. You\'ll never get used to the up. It\'s magnificent, though.', 'Your colours are changing. You were trying to look calm. You\'ve gone the shade that means hope.']],
  ['Stonefolk', 'Slow to anger, slow to lunch', ['You stand still for a moment, and something small and trusting lands on your shoulder.', 'There\'s a very old pebble here. You nod to each other. You\'re fairly sure that you\'re related.']],
  ['Starborn', 'A little bright round the edges', ['Your shadow\'s all round you, faint, like a dress. You\'ve always been your own lamp.', 'One of the stars up there is family. You give a small flicker. After a time there\'s a small flicker back.']]
];
PL.GENDERS = [['A woman', 'she', 'madam', 'a woman (she/her)'], ['A man', 'he', 'sir', 'a man (he/him)'], ['Neither, or both', 'they', 'my friend', 'nonbinary (they/them)'], ['A mystery', 'just use my name', 'traveller', 'someone who prefers their name to any pronoun']];
PL.HAIRS = ['Short', 'Long', 'Curls', 'Bun', 'Braids', 'None'];
}
