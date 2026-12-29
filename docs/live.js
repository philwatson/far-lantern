// The live storyteller: optional calls to whichever AI the player connected. Every call may fail; the game never waits on one.
{
const PL = window.PL;
const L = PL.live = { ready: false, on: true, sample: null, tts: null, busy: new Set() };
const use = async n => { try { return await window.claude?.use?.(n) ?? null; } catch { return null; } };
const C = PL.connect;
L.init = async cb => { use('tts').then(t => { L.tts = t; cb(); }); L.sample = await use('sample'); L.ready = !!L.sample; cb(); };
L.mode = () => C.get().mode; // claude (built in), gemini, openai, anthropic, hand (copy and paste), none, or null before anyone has chosen
L.name = () => ({ claude: 'Claude', hand: 'your own chat app', none: 'none' })[L.mode()] || C.SERVICES[L.mode()]?.name || 'not chosen';
L.can = () => { const m = L.mode(); return !L.paused && (m === 'hand' || (navigator.onLine !== false && (m === 'claude' ? L.ready : !!C.SERVICES[m] && !C.hosted))); };
L.auto = () => L.can() && L.mode() !== 'hand';
// one question, one answer, whoever is answering. what: a few words for the copy and paste page
const tell = async (q, signal, what, onText) => L.mode() === 'hand' ? L.byHand(q, what, signal) : L.mode() === 'claude' ? (await L.sample(q, { signal, cache: false, onText })).text : C.ask(q, signal);
const LONG = ms => L.mode() === 'hand' ? 36e5 : ms;
const VOICE = `You are the live storyteller of Far Lantern, a gentle space adventure in the spirit of early dungeon games, but about beauty, story and strangers, never combat. Voice: second person, present tense, dry wit and wonder, British understatement, concrete detail, short sentences mixed with long. No cliches, no lists, no headings, no markdown, no em dashes. Never decide what the player does, feels strongly, gains or loses. Never kill anyone important. This is a game for everybody, from children to grandmothers to clergy: no sexual or suggestive content, no swearing, no gore, no cruelty played for laughs, and respect for every faith and none. Affection is warm and innocent.`;
const secret = S => { if (L.mode() === 'hand') return ''; /* the player will read this prompt, so it must not give the story away */ const s = PL.story(S); return `SECRET, for your consistency only: this playthrough's hidden mystery re-tells "${s.src}" (${s.skin}). Never name or hint at the title, author or original character names. Never reveal the answer. Opening: ${s.hook} Found so far: ${S.trace.map(i => s.t[i][0] + ': ' + s.t[i][1]).join(' | ') || 'nothing'}.`; };
const who = S => { const w = S.who; return `The traveller: ${w.name}, ${PL.GENDERS[w.look.gender ?? 2][3]}, a ${PL.LIFE[w.look.life || 0][0].toLowerCase()}, ${PL.ORIGINS[w.origin][0].toLowerCase()}, temperament ${PL.temper(S).name.toLowerCase()} (${PL.temper(S).about}). Companion: ${w.comp.name}, a ${PL.formName(w.comp.form)} who is ${PL.nature(S).name.toLowerCase()} (${PL.nature(S).about}). Ship: the ${w.ship.name}. Carrying: ${S.pack.map(i => PL.ITEMS[i][0]).join(', ') || 'nothing much'}. Recently: ${S.recent.slice(-5).join('; ') || 'just set out'}. The page speaks to the traveller as 'you'; if anyone speaks about them, respect how they are described above. Do not use gendered pronouns for the companion.`; };
const run = async (fn, ms) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { return await fn(c.signal); } finally { clearTimeout(t); } };
const plain = t => String(t || '').replace(/[*_#`]/g, '').replace(/\s*—\s*/g, ', ').trim();

L.deepen = (S, zone, title, text, onText) => run(async signal => {
  const r = await tell(`${VOICE}\n\n${secret(S)}\n\n${who(S)}\n\nPlace: ${zone.name}, a ${PL.PLACE[zone.kind].word}.\nThe page already says, under the title "${title}": "${text}"\n\nThis is ${PL.progress(S)}. What the traveller wants to know: ${PL.story(S).q} Write one further paragraph of 45 to 75 words to follow it. Let one detail quietly touch that question, so the scene feels part of the same story, without answering it or claiming a new fact about it. Add one fresh sensory detail, one short line spoken by the companion in character, and, only if it falls naturally, a callback to something recent. Do not repeat or contradict the page, and do not resolve the situation. Output only the paragraph.`, signal, 'one more paragraph for this scene', ({ text: t }) => { if (!/^Thinking/.test(t)) onText(plain(t)); });
  if (!plain(r)) throw { code: 'empty' }; return plain(r).slice(0, 900);
}, LONG(60000));

L.draw = (S, zone, title, text) => run(async signal => {
  const p = zone.pal, st = ['inked comic panel: flat colour, confident dark outlines, hatched shadows', 'antique engraving: fine parallel ink lines over muted flat tints', 'soft gouache: layered shapes and gradients, no outlines', 'chunky pixel art: rectangles only on an 8 unit grid'][p.style];
  const r = await tell(`Draw one storybook illustration as a single SVG. Scene, on ${zone.name}, a ${PL.PLACE[zone.kind].word}: "${title}. ${text.slice(0, 700)}"\nIn the scene: a small ${PL.LIFE[S.who.look.life || 0][0].toLowerCase()} traveller in a ${PL.PATTERNS[S.who.look.pat || 0].toLowerCase()} ${S.who.look.suit} suit with ${S.who.look.trim} trim, and a companion (${PL.formName(S.who.comp.form)}, colour ${S.who.comp.color}), both small, seen from behind or the side.\nStyle: ${st}. Palette: sky ${p.sky.join(' ')}, ground ${p.g.join(' ')}, rock ${p.rock}, accents ${p.acc} ${p.alt}, ink ${p.ink}.\nComposition: viewBox="0 0 800 500", full bleed, one large focal shape cropped boldly, 4 depth layers, a single light source, curves as well as straight lines. 40 to 90 elements. Everyone is fully and modestly dressed, in roomy space suits or simple storybook clothes; nothing suggestive, gory or frightening. No text, no script, no external references, no foreignObject, no animation. Output only the SVG, beginning <svg and ending </svg>.${L.mode() === 'hand' ? ' Give it as text in a code block, not as an image.' : ''}`, signal, 'a drawing of this moment');
  const m = /<svg[\s\S]*<\/svg>/i.exec(r || ''); if (!m || m[0].length > 90000) throw new Error('no drawing');
  let s = m[0]; if (!/xmlns=/.test(s.slice(0, 300))) s = s.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  const d = new DOMParser().parseFromString(s, 'image/svg+xml'); if (d.querySelector('parsererror')) throw new Error('bad drawing');
  d.querySelectorAll('script,foreignObject,iframe,image,animate,set').forEach(e => e.remove()); d.documentElement.setAttribute('width', 800); d.documentElement.setAttribute('height', 500);
  return new XMLSerializer().serializeToString(d); // only ever shown through <img>, where SVG cannot run anything
}, LONG(150000));

const str = (v, n, d) => { v = plain(typeof v === 'string' ? v : d); return v.length > n ? v.slice(0, n).replace(/\s+\S*$/, '') + '...' : v; };
L.invent = S => run(async signal => {
  const kinds = Object.keys(PL.PLACE), props = PL.PROPS.filter(p => !['globe', 'ball', 'rock2', 'wheel', 'signal'].includes(p));
  const q = `${VOICE}\n\n${secret(S)}\n\n${who(S)}\n\nInvent one wholly new place for them to explore, unlike the usual run of space stories: a place with one strong, strange, beautiful idea, and six stops that explore that idea and add up to a small complete tale. It must stand apart from the hidden mystery, though it may quietly rhyme with its theme.\n\nReply with JSON only:\n{"name": "2 to 4 words", "kind": one of ${JSON.stringify(kinds)} (the terrain it looks like), "hue": number from -0.5 to 0.5 (colour shift), "arrival": "45 to 70 words", "stops": [exactly 6 of {"name": "2 to 5 words", "prop": one of ${JSON.stringify(props)} (the landmark model that stands there), "text": "40 to 65 words", "choices": [exactly 2 of {"label": "2 to 7 words", "stat": one of ["wits","nerve","grace","heart","hands","luck"] or null, "good": "25 to 50 words, what happens on success", "bad": "20 to 40 words, a gentle comic setback, if stat is set", "gain": one of ["wonder","stores","air","none"]}]}]}`;
  const z = L.mode() === 'claude' ? await L.sample.json(q, { signal, cache: false }) : C.json(await tell(q, signal, 'a whole new place to explore'));
  if (!z || !Array.isArray(z.stops) || z.stops.length < 4) throw new Error('no place');
  const G = { wonder: 'wonder', stores: 'stores+3', air: 'air+3', none: '' };
  return { name: str(z.name, 40, 'The Unnamed'), kind: kinds.includes(z.kind) ? z.kind : 'grove', hue: Math.max(-.5, Math.min(.5, +z.hue || 0)), d: str(z.arrival, 700, 'Something is here that was not here before.'), made: true,
    stops: z.stops.slice(0, 6).map(s => ({ name: str(s?.name, 44, 'A stop'), prop: props.includes(s?.prop) ? s.prop : 'monolith', text: str(s?.text, 700, ''), ch: (Array.isArray(s?.choices) ? s.choices : []).slice(0, 3).map(c => ({ l: str(c?.label, 60, 'Look closer'), ...(PL.STATS[c?.stat] ? { st: c.stat, dc: 8, f: str(c.bad, 500, 'Not this time.') , ffx: 'air-1' } : {}), w: str(c?.good, 600, 'It is enough to have seen it.'), fx: G[c?.gain] || '' })) })) };
}, LONG(180000));
}
