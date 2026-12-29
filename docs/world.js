// The 3D maps: terrain, landmarks, figures, and a renderer with four art styles.
{
const T = THREE;
T.ColorManagement.enabled = false;
const PL = window.PL = window.PL || {};

// ---------- seeded randomness and noise ----------
PL.hash = (...a) => { let h = 2166136261; for (const c of a.join('|')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; };
PL.rng = seed => { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
function noise2(seed) {
  const p = new Float32Array(4096), r = PL.rng(seed); for (let i = 0; i < 4096; i++) p[i] = r();
  const at = (x, y) => p[(x * 73 + y * 151 + (x * y & 7) * 311) & 4095];
  const n = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = sm(0, 1, x - i), v = sm(0, 1, y - j); return lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), v); };
  return (x, y) => n(x, y) * .6 + n(x * 2.1 + 9, y * 2.1) * .28 + n(x * 4.3, y * 4.3 + 5) * .12;
}

// ---------- places ----------
// style: 0 inked comic, 1 engraved plate, 2 painterly, 3 pixels
PL.KINDS = {
  station: { style: 0, sky: ['#123a5e', '#1f8a96', '#ffd9a0'], g: ['#e9674a', '#f6c179', '#fbeccb'], rock: '#8f3f4d', acc: '#17a398', alt: '#fff3da', ink: '#1a1430', paper: '#fdeacb', planet: '#f2a65a' },
  sand:    { style: 0, sky: ['#2f9aa0', '#8fd6c4', '#fff0c4'], g: ['#e8875a', '#f5b36c', '#ffdf9e'], rock: '#b65a4e', acc: '#3557a8', alt: '#fff4d6', ink: '#33142b', paper: '#ffecc7', planet: '#f07f6a' },
  ice:     { style: 2, sky: ['#36418f', '#8e86cf', '#ffc9cf'], g: ['#7fc4dd', '#c5e6ee', '#ffffff'], rock: '#5d6fb0', acc: '#f0637a', alt: '#e4f6ff', ink: '#1d2154', paper: '#e9f1fb', planet: '#ffe3b8' },
  hulk:    { style: 1, sky: ['#33504a', '#7f9f84', '#e7dcae'], g: ['#7d9a68', '#b6bf83', '#e4d9a5'], rock: '#7a6a52', acc: '#b8452f', alt: '#f3ebc8', ink: '#1e2a22', paper: '#efe8cb', planet: '#c9b479' },
  choir:   { style: 3, sky: ['#1b0f45', '#6a2a8c', '#f2669a'], g: ['#3b2a86', '#5b48c0', '#39c6c0'], rock: '#241358', acc: '#ffd23f', alt: '#7df0dc', ink: '#120833', paper: '#efe2ff', planet: '#39c6c0' },
  shore:   { style: 1, sky: ['#1b2947', '#566f94', '#e9c6a4'], g: ['#51607c', '#8f97a3', '#d9c8ad'], rock: '#333f5a', acc: '#d9592f', alt: '#efe3cd', ink: '#111a30', paper: '#ebe5d9', planet: '#f5e6c0' },
  moon:    { style: 1, sky: ['#14151d', '#33323f', '#6d6470'], g: ['#a89f8c', '#cfc5aa', '#f0e8cf'], rock: '#6f6759', acc: '#d64933', alt: '#fbf5e2', ink: '#1b1920', paper: '#f1ebda', planet: '#5fa8a0' },
  grove:   { style: 2, sky: ['#1e3a68', '#3f8f8f', '#ffd58a'], g: ['#2f7d67', '#6fb86a', '#d6d974'], rock: '#3b4668', acc: '#f0567a', alt: '#ffe6a6', ink: '#12283a', paper: '#f1f3d4', planet: '#ff9d76' },
  ruin:    { style: 0, sky: ['#5b2a5e', '#d9626a', '#ffcf8a'], g: ['#8a9a5b', '#c9bd7c', '#f1e2b0'], rock: '#7a4a5c', acc: '#1f7a8c', alt: '#fff1d0', ink: '#2a1230', paper: '#fbe6cf', planet: '#8fd6c4' },
  chart:   { style: 1, sky: ['#101a3c', '#1c2d5e', '#2d4a80'], g: ['#24386e', '#24386e', '#24386e'], rock: '#24386e', acc: '#ffcf5a', alt: '#f5ead0', ink: '#0a1026', paper: '#e6ebf5', planet: '#e98a6a' },
  dock:    { style: 0, sky: ['#143b5c', '#2a8f9d', '#ffe0ad'], g: ['#f0a35e', '#f6c98a', '#fdebc8'], rock: '#a34a52', acc: '#d8433b', alt: '#fff3da', ink: '#1a1430', paper: '#fdeacb', planet: '#f07f6a' }
};
const shiftHue = (hex, d) => { const c = new T.Color(hex), h = {}; c.getHSL(h); return '#' + c.setHSL((h.h + d + 1) % 1, h.s, h.l).getHexString(); };
PL.palette = (kind, hue = 0) => { const k = PL.KINDS[kind], f = c => shiftHue(c, hue); return { style: k.style, sky: k.sky.map(f), g: k.g.map(f), rock: f(k.rock), acc: f(k.acc), alt: f(k.alt), ink: k.ink, paper: shiftHue(k.paper, hue / 2), planet: f(k.planet) }; };

// ---------- materials: colour goes out flat, light level goes in alpha ----------
const mats = {};
function mat(color, glow) {
  const key = color + (glow ? '*' : ''); if (mats[key]) return mats[key];
  if (glow) return mats[key] = new T.MeshBasicMaterial({ color });
  const m = new T.MeshLambertMaterial({ color, side: T.DoubleSide });
  m.onBeforeCompile = lit; return mats[key] = m;
}
function lit(s) {
  s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', `
    float pL = dot(reflectedLight.directDiffuse, vec3(.333)) / max(dot(diffuseColor.rgb, vec3(.333)), .01);
    gl_FragColor = vec4(diffuseColor.rgb, clamp(pL, 0.02, 1.));`);
}
const G = {
  box: new T.BoxGeometry(1, 1, 1), sph: new T.SphereGeometry(1, 20, 14), ico: new T.IcosahedronGeometry(1, 0), dod: new T.DodecahedronGeometry(1, 0),
  cyl: new T.CylinderGeometry(1, 1, 1, 16), cyl6: new T.CylinderGeometry(1, 1, 1, 6), tap: new T.CylinderGeometry(.6, 1, 1, 12), cone: new T.ConeGeometry(1, 1, 14), pyr: new T.ConeGeometry(1, 1, 4),
  hem: new T.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), tor: new T.TorusGeometry(1, .12, 8, 40), arc: new T.TorusGeometry(1, .16, 8, 24, Math.PI), disc: new T.CylinderGeometry(1, 1, .12, 28), oct: new T.OctahedronGeometry(1, 0),
  cap: new T.CapsuleGeometry(1, 1, 4, 12)
};
const tiles = {};
function cloth(color, geo, s) {
  const [a, n, b] = color.split('|'), [sx, sy] = Array.isArray(s) ? s : [s, s], big = Math.max(sx, sy) > 1.2 && geo !== 'cyl' ? 1 : .46, flat = geo === 'box', U = Math.max(1, Math.round((flat ? sx : 6.283 * sx) / big)), V = Math.max(1, Math.round(sy * ({ cap: 3, sph: 2, hem: 1 }[geo] || 1) / big)), key = color + U + ',' + V; if (mats[key]) return mats[key];
  const id = color; if (!tiles[id]) { const c = document.createElement('canvas'); c.width = c.height = 128; PL.tile(c.getContext('2d'), 128, +n, a, b); tiles[id] = c; }
  const t = new T.CanvasTexture(tiles[id]); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(U, V); t.anisotropy = 4; const m = new T.MeshLambertMaterial({ map: t, side: T.DoubleSide }); m.onBeforeCompile = lit; return mats[key] = m;
}
const dyed = (c, pat, second) => pat ? `${c}|${pat}|${second}` : c;
function add(g, geo, color, p = [0, 0, 0], s = 1, r = [0, 0, 0], glow) {
  const m = new T.Mesh(G[geo], color.includes('|') ? (glow ? mat(color.split('|')[0], 1) : cloth(color, geo, s)) : mat(color, glow)); m.position.set(...p); Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s); m.rotation.set(...r);
  m.castShadow = !glow; m.receiveShadow = !glow; g.add(m); return m;
}

// ---------- landmarks. a(geo, colour, position, scale, rotation, glow) ----------
const P = {
  arch(a, c) { a('arc', c.g[1], [0, 0, 0], [5, 8, 7]); a('dod', c.rock, [-5, .6, 1], 1.4); a('dod', c.g[0], [5.2, .5, -.6], 1.7); },
  spire(a, c, r) { for (let i = 0; i < 5; i++) a('cone', i % 2 ? c.g[0] : c.rock, [(r() - .5) * 6, 3, (r() - .5) * 5], [1 + r(), 6 + r() * 7, 1 + r()]); },
  crystal(a, c, r) { for (let i = 0; i < 7; i++) a('oct', i % 3 ? c.alt : c.acc, [(r() - .5) * 5, 1.6, (r() - .5) * 5], [.7, 2 + r() * 4, .7], [r() - .5, r() * 3, r() - .5]); },
  dome(a, c) { a('cyl', c.rock, [0, .5, 0], [4.4, 1, 4.4]); a('hem', c.alt, [0, 1, 0], [4, 3.8, 4]); a('box', c.ink, [0, 1.3, 4], [1.3, 2.2, .6]); a('cyl', c.acc, [0, 5.2, 0], [.18, 1.8, .18]); a('sph', c.acc, [0, 6.2, 0], .4, undefined, 1); },
  tower(a, c) { a('tap', c.alt, [0, 4, 0], [1.9, 8, 1.9]); a('cyl', c.acc, [0, 8.4, 0], [2, .8, 2]); a('cone', c.rock, [0, 10, 0], [2.2, 2.6, 2.2]); a('box', c.ink, [0, 1, 1.75], [.9, 2, .5]); for (const y of [3.4, 5.4]) a('box', c.ink, [0, y, 1.4], [.5, .8, .5]); },
  rig(a, c) { for (const [x, z] of [[-2, -2], [2, -2], [2, 2], [-2, 2]]) a('box', c.acc, [x * .7, 4, z * .7], [.28, 9, .28], [z * .07, 0, -x * .07]); for (const y of [2, 4.4, 6.6]) a('box', c.acc, [0, y, 0], [3.2 - y * .24, .2, 3.2 - y * .24]); a('cyl', c.rock, [0, 3, 0], [.35, 8, .35]); a('cyl', c.ink, [0, .1, 0], [2.4, .16, 2.4]); a('sph', c.alt, [0, 8.6, 0], .5, undefined, 1); },
  hull(a, c) { a('cap', c.alt, [0, 1.8, 0], [2.6, 4, 2.6], [0, 0, 1.35]); a('box', c.acc, [-4.6, 4, 0], [2.2, 3.4, .3], [0, 0, .5]); a('box', c.acc, [-3.6, 1.6, 2.6], [2.6, .3, 2.6], [.2, 0, .3]); for (let i = 0; i < 4; i++) a('disc', c.ink, [-1.4 + i * 1.5, 2.3, 2.45], [.45, 1, .45], [1.4, 0, 0]); a('dod', c.rock, [5, .3, 1.6], 1.2); },
  tree(a, c, r) { a('cyl', c.rock, [0, 3, 0], [.6, 6.4, .6], [0, 0, .08]); a('cyl', c.rock, [1.2, 5, 0], [.25, 3, .25], [0, 0, -.8]); for (let i = 0; i < 7; i++) a('ico', i % 3 ? c.g[1] : c.g[2], [(r() - .5) * 6, 6 + r() * 2.6, (r() - .5) * 5], 1.4 + r() * 1.1); for (let i = 0; i < 6; i++) a('sph', c.acc, [(r() - .5) * 6, 5 + r() * 2, 2 + r()], .3); },
  shroom(a, c, r) { for (let i = 0; i < 4; i++) { const x = (r() - .5) * 7, z = (r() - .5) * 5, h = 2.4 + r() * 5; a('tap', c.alt, [x, h / 2, z], [.6, h, .6]); a('hem', i % 2 ? c.acc : c.g[2], [x, h - .3, z], [1.6 + h * .24, 1.4, 1.6 + h * .24]); } },
  monolith(a, c) { a('box', c.rock, [0, 5, 0], [2.6, 10, 1.1]); a('box', c.acc, [0, 6, .6], [.3, 5, .1], undefined, 1); a('box', c.g[1], [-3.6, 2.6, .6], [1.6, 5.2, .9], [0, .4, 0]); a('box', c.g[1], [3.6, 3.4, .4], [1.7, 6.8, .9], [0, -.4, 0]); },
  ring(a, c, r, w) { a('cyl6', c.rock, [0, .4, 0], [3.4, .8, 3.4]); const m = a('tor', c.acc, [0, 5.4, 0], [3.8, 3.8, 5]), n = a('tor', c.alt, [0, 5.4, 0], [2.7, 2.7, 4]); w.push(t => { m.rotation.set(t * .3, t * .2, 0); n.rotation.set(-t * .25, t * .4, 1); }); },
  stair(a, c) { for (let i = 0; i < 8; i++) a('box', i % 2 ? c.g[1] : c.g[2], [0, .5 + i * .85, 3 - i * .95], [4.4 - i * .3, .9, 1.4]); a('box', c.acc, [0, 9.2, -4.4], [2.2, 3, .3]); },
  columns(a, c, r) { for (let i = 0; i < 7; i++) { const h = 2 + r() * 5.5, x = -5 + i * 1.7, z = i % 2 ? -1.6 : 1.4; a('cyl', c.alt, [x, h / 2, z], [.55, h, .55]); a('box', c.g[1], [x, .15, z], [1.6, .3, 1.6]); if (h > 5) a('box', c.g[1], [x, h, z], [1.5, .4, 1.5]); } a('cyl', c.alt, [1, .6, 4], [.55, 3.4, .55], [0, .6, 1.57]); },
  gate(a, c) { a('box', c.rock, [-3, 3.4, 0], [1.8, 6.8, 2]); a('box', c.rock, [3, 3.4, 0], [1.8, 6.8, 2]); a('box', c.acc, [0, 7, 0], [9, 1.1, 2.3]); a('box', c.alt, [0, 8.1, 0], [6, .7, 1.7]); },
  antenna(a, c) { a('cyl', c.rock, [0, 3, 0], [.4, 6, .4]); a('hem', c.alt, [0, 7.2, 0], [3.4, 1.5, 3.4], [2.3, 0, 0]); a('cyl', c.acc, [0, 7.7, 1], [.1, 3, .1], [.8, 0, 0]); a('box', c.g[0], [2.2, .8, .6], [2, 1.6, 1.6]); },
  bones(a, c) { for (let i = 0; i < 6; i++) a('arc', c.alt, [-5 + i * 1.9, 0, 0], [2.4 - Math.abs(i - 2) * .3, 5 - Math.abs(i - 2) * .7, 2], [0, 1.4, 0]); a('ico', c.alt, [7, 1.2, 0], [1.8, 1.3, 1.4]); a('sph', c.ink, [7.6, 1.6, 1], .35); },
  fountain(a, c, r, w) { a('cyl', c.alt, [0, .5, 0], [3.4, 1, 3.4]); a('cyl', c.acc, [0, 1.02, 0], [3, .1, 3], undefined, 1); a('cyl', c.alt, [0, 1.8, 0], [.5, 2.6, .5]); a('cyl', c.alt, [0, 3, 0], [1.5, .3, 1.5]); const j = a('cone', c.acc, [0, 4.4, 0], [.5, 2.6, .5], undefined, 1); w.push(t => { j.scale.y = 2.4 + Math.sin(t * 5) * .4; }); },
  throne(a, c) { a('cyl6', c.rock, [0, .4, 0], [3.4, .8, 3.4]); a('box', c.acc, [0, 1.9, 0], [2.3, 2.2, 2]); a('box', c.acc, [0, 4.4, -.9], [2.3, 5, .5]); a('pyr', c.alt, [0, 7.7, -.9], [1.2, 1.8, .6], [0, .785, 0]); for (const x of [-1.3, 1.3]) { a('box', c.alt, [x, 2.8, 0], [.5, 1.6, 2]); a('sph', c.alt, [x, 3.8, 1], .42); } },
  altar(a, c, r, w) { a('box', c.rock, [0, .4, 0], [5, .8, 3.4]); a('box', c.alt, [0, 1.6, 0], [3.4, 1.7, 1.7]); const f = a('oct', c.acc, [0, 3.8, 0], [.5, .9, .5], undefined, 1); for (const x of [-2.4, 2.4]) a('cyl', c.g[1], [x, 2.4, -.8], [.3, 4.8, .3]); w.push(t => { f.position.y = 3.8 + Math.sin(t * 1.5) * .25; f.rotation.y = t; }); },
  cube(a, c, r, w) { const q = a('box', '#9aa0ad', [0, 2.7, 0], 4.2), e = a('box', '#c9ced8', [0, 2.7, 0], 2.6, undefined, 1); w.push(t => { q.rotation.y = t * .15; q.position.y = 2.9 + Math.sin(t) * .2; e.position.y = q.position.y; }); a('disc', c.ink, [0, .06, 0], [3.4, 1, 3.4]); },
  lift(a, c) { a('box', c.rock, [0, 3.2, -.4], [4, 6.4, 2.6]); a('box', c.alt, [-.8, 2.4, 1], [1.5, 4.4, .2]); a('box', c.alt, [.8, 2.4, 1], [1.5, 4.4, .2]); a('box', c.ink, [0, 5.5, 1], [2.4, .8, .2]); a('sph', c.acc, [0, 5.5, 1.1], .28, undefined, 1); },
  vault(a, c) { a('box', c.rock, [0, 2, 0], [5, 4, 4]); a('disc', c.alt, [0, 2, 2.1], [1.6, 2, 1.6], [1.57, 0, 0]); a('tor', c.acc, [0, 2, 2.3], .8); a('box', c.acc, [0, 2, 2.35], [1.8, .2, .2]); },
  inn(a, c) { a('box', c.alt, [0, 1.8, 0], [5.4, 3.6, 4]); a('pyr', c.acc, [0, 5, 0], [4.8, 3, 4.2], [0, .785, 0]); a('box', c.ink, [0, 1.2, 2.05], [1.2, 2.4, .1]); for (const x of [-1.8, 1.8]) a('box', '#ffd76a', [x, 2.2, 2.05], [1, 1, .1], undefined, 1); a('cyl', c.rock, [2, 6, -.6], [.35, 2.4, .35]); a('box', c.rock, [3.9, 3.6, 1.6], [1.8, 1.1, .15]); },
  tent(a, c) { a('pyr', c.acc, [0, 1.8, 0], [3.2, 3.6, 2.8], [0, .785, 0]); a('box', c.rock, [3.4, .5, 1], [1.4, 1, 1]); a('cyl', c.rock, [-3.2, 2, 0], [.09, 4, .09]); a('box', c.alt, [-2.6, 3.6, 0], [1.2, .7, .06]); },
  boat(a, c) { a('cap', c.rock, [0, 1, 0], [1.4, 2.4, 1.1], [0, 0, 1.4]); a('cyl', c.alt, [0, 4, 0], [.14, 6, .14]); a('box', c.acc, [1.1, 4.6, 0], [2.1, 3, .08], [0, .2, 0]); },
  fire(a, c, r, w) { for (let i = 0; i < 4; i++) a('cyl', c.rock, [0, .3, 0], [.18, 2.6, .18], [1.3, i * .8, 0]); const f = a('cone', '#ff8a3c', [0, 1.6, 0], [.8, 2.6, .8], undefined, 1), h = a('cone', '#ffe08a', [0, 1.2, .3], [.45, 1.5, .45], undefined, 1); w.push(t => { f.scale.y = 2.5 + Math.sin(t * 9) * .4; h.scale.y = 1.5 + Math.sin(t * 13) * .3; }); for (let i = 0; i < 7; i++) a('dod', c.g[0], [Math.cos(i * .9) * 1.9, .2, Math.sin(i * .9) * 1.9], .45); a('cyl', c.rock, [3.4, .5, 1.4], [.5, 2.8, .5], [1.57, 0, .5]); },
  stones(a, c) { for (let i = 0; i < 9; i++) { const q = i / 9 * 6.283; a('box', i % 2 ? c.alt : c.g[1], [Math.cos(q) * 4.6, 1.7, Math.sin(q) * 4.6], [1.1, 3.4 + (i % 3) * .8, .7], [0, -q, 0]); } a('cyl', c.acc, [0, .1, 0], [1.4, .2, 1.4], undefined, 1); },
  statue(a, c) { a('box', c.rock, [0, .8, 0], [2.8, 1.6, 2.8]); a('tap', c.alt, [0, 3.6, 0], [1.1, 4, 1.1]); a('sph', c.alt, [0, 6.3, 0], .85); a('cyl', c.alt, [1.3, 5.2, .3], [.25, 2.6, .25], [0, 0, -.9]); a('oct', c.acc, [2.5, 6.4, .3], .5, undefined, 1); },
  well(a, c) { a('cyl', c.alt, [0, .8, 0], [1.9, 1.6, 1.9]); a('cyl', c.ink, [0, 1.62, 0], [1.4, .05, 1.4]); for (const x of [-1.8, 1.8]) a('box', c.rock, [x, 2.6, 0], [.3, 5, .3]); a('pyr', c.acc, [0, 5.7, 0], [3, 1.6, 2], [0, .785, 0]); },
  pool(a, c) { a('disc', c.alt, [0, .1, 0], [4.8, 2, 3.8]); a('disc', c.acc, [0, .2, 0], [4.2, 2, 3.2], undefined, 1); a('dod', c.rock, [3.8, .7, -2], 1.3); a('dod', c.rock, [-3.6, .5, 2], .9); a('cone', c.g[1], [-4, 1.6, -1.6], [.3, 3, .3]); a('cone', c.g[1], [-3.4, 1.3, -2.2], [.25, 2.5, .25]); },
  table(a, c) { a('cyl', c.rock, [0, 1, 0], [.4, 2, .4]); a('disc', c.alt, [0, 2, 0], [2.6, 1.6, 2.6]); for (const x of [-3.4, 3.4]) { a('box', c.acc, [x, 1, 0], [1.2, .2, 1.2]); a('box', c.acc, [x * 1.16, 1.9, 0], [.2, 2, 1.2]); a('box', c.rock, [x, .5, 0], [.9, 1, .9]); } a('sph', c.acc, [.5, 2.5, 0], .4); a('cyl', c.ink, [-.7, 2.4, .5], [.25, .5, .25]); },
  stall(a, c) { a('box', c.rock, [0, 1, 0], [5, 2, 1.8]); for (const x of [-2.4, 2.4]) a('cyl', c.alt, [x, 2.6, .7], [.12, 5.2, .12]); for (let i = 0; i < 5; i++) a('box', i % 2 ? c.alt : c.acc, [-2.2 + i * 1.1, 5, .4], [1.1, .18, 3.4], [.25, 0, 0]); a('sph', c.acc, [-1.4, 2.4, 0], .5); a('oct', c.alt, [0, 2.6, 0], .6); a('box', c.g[2], [1.5, 2.4, 0], .8); },
  beast(a, c, r, w) { const b = a('sph', c.acc, [0, 2.6, 0], [3.2, 2, 1.9]); a('sph', c.alt, [3, 4, 0], 1.2); a('cyl', c.acc, [2.4, 3.4, 0], [.7, 2, .7], [0, 0, -.8]); for (const [x, z] of [[-1.7, 1], [1.5, 1], [-1.7, -1], [1.5, -1]]) a('cyl', c.rock, [x, .9, z], [.4, 2, .4]); for (const z of [.5, -.5]) { a('sph', c.ink, [3.8, 4.4, z], .22); a('cone', c.rock, [2.9, 5.4, z], [.25, 1.3, .25]); } w.push(t => { b.scale.y = 2 + Math.sin(t * 1.6) * .08; }); },
  folk(a, c) { for (const [x, z, h, k] of [[-1.6, 0, 1, c.acc], [.6, .8, 1.2, c.alt], [2.4, -.5, .8, c.g[2]]]) { a('cone', k, [x, 1.3 * h, z], [.95, 2.7 * h, .95]); a('sph', c.rock, [x, 2.9 * h, z], .55 * h); a('cone', c.acc, [x, 3.7 * h, z], [.6, 1, .6]); } a('box', c.rock, [-3.8, .7, -.6], [1.6, 1.4, 1.3]); },
  robot(a, c) { a('box', c.alt, [0, 2.8, 0], [2.6, 2.8, 2]); a('box', c.acc, [0, 5.1, 0], [1.8, 1.4, 1.6]); for (const x of [-.45, .45]) { a('sph', '#ffe08a', [x, 5.2, .8], .28, undefined, 1); a('cyl', c.rock, [x * 1.7, .8, 0], [.4, 1.7, .4]); } for (const x of [-1.7, 1.7]) a('cyl', c.rock, [x, 2.6, .3], [.28, 2.8, .28], [-.4, 0, 0]); a('cyl', c.rock, [0, 6.4, 0], [.08, 1.4, .08]); a('sph', c.acc, [0, 7.1, 0], .28, undefined, 1); },
  orb(a, c, r, w) { const o = a('sph', c.alt, [0, 4, 0], 1.7, undefined, 1), q = a('tor', c.acc, [0, 4, 0], 2.6); a('disc', c.rock, [0, .06, 0], [2.6, 2, 2.6]); w.push(t => { o.position.y = 4 + Math.sin(t * 1.3) * .5; q.position.y = o.position.y; q.rotation.set(1.2, t * .6, 0); }); },
  bell(a, c) { for (const x of [-2.6, 2.6]) a('box', c.rock, [x, 3.4, 0], [.5, 6.8, .7]); a('box', c.rock, [0, 6.9, 0], [6.6, .6, .9]); a('hem', c.acc, [0, 3.4, 0], [1.9, 2.7, 1.9]); a('tor', c.alt, [0, 3.4, 0], [1.9, 1.9, 2], [1.57, 0, 0]); a('sph', c.alt, [0, 2.9, 0], .5); },
  clock(a, c, r, w) { a('box', c.rock, [0, 3, 0], [2.6, 6, 1.8]); a('disc', c.alt, [0, 6.8, .2], [2.4, 6, 2.4], [1.57, 0, 0]); a('tor', c.acc, [0, 6.8, .6], 2.4); a('pyr', c.acc, [0, 10, 0], [1.6, 1.6, 1.2], [0, .785, 0]); const h = a('box', c.ink, [0, 6.8, .75], [.2, 3.4, .1]), m = a('box', c.ink, [0, 6.8, .8], [.26, 2, .1]); w.push(t => { h.rotation.z = -Math.floor(t) * .1; m.rotation.z = 1 - t * .02; }); },
  swing(a, c, r, w) { const q = [-.9, .9].map(x => a('cyl', c.alt, [x, 9, 0], [.06, 16, .06])), b = a('box', c.acc, [0, 1.2, 0], [2.4, .2, .8]); w.push(t => { const s = Math.sin(t * 1.2) * .1; q.forEach(o => { o.rotation.x = s; o.position.z = -s * 8; }); b.position.z = -s * 16; }); a('dod', c.rock, [3, .5, -1], 1); a('ico', c.g[1], [-3, .8, .5], 1.1); },
  booth(a, c) { a('box', c.acc, [0, .3, 0], [2.6, .6, 2.6]); a('box', c.acc, [0, 6.2, 0], [2.6, .8, 2.6]); a('hem', c.acc, [0, 6.6, 0], [1.2, .6, 1.2]); for (const x of [-1.1, 1.1]) for (const z of [-1.1, 1.1]) a('box', c.acc, [x, 3.2, z], [.3, 5.6, .3]); a('box', '#ffe9a8', [0, 3.4, -.9], [1.9, 5, .1], undefined, 1); a('box', c.ink, [0, 3.4, -.6], [.9, 1.3, .4]); },
  door(a, c) { a('box', c.alt, [0, 3.2, 0], [3.6, 6.6, .5]); a('box', c.acc, [0, 3, .2], [2.6, 5.8, .4]); for (const y of [1.7, 4.2]) a('box', c.alt, [0, y, .42], [1.6, 1.5, .06]); a('sph', '#ffd76a', [.95, 3, .55], .2); a('box', c.rock, [0, .12, 1.4], [2.6, .2, 1.4]); a('cyl', c.rock, [2.6, .6, .6], [.5, 1.2, .5]); a('ico', c.g[2], [2.6, 1.8, .6], .9); },
  piano(a, c) { a('box', c.rock, [0, 2.2, -.4], [5, 4.2, 1.5]); a('box', c.rock, [0, 2, .8], [5, .5, 1.4]); a('box', c.alt, [0, 2.3, 1], [4.5, .12, .9]); for (let i = 0; i < 9; i++) a('box', c.ink, [-2 + i * .5, 2.42, .8], [.2, .14, .5]); a('box', c.alt, [0, 3.6, .5], [1.4, 1.1, .08], [-.2, 0, 0]); a('cyl', c.acc, [0, .8, 2.8], [.8, 1.6, .8]); a('ico', c.g[1], [-2.4, 4.6, -.4], .7); a('ico', c.g[2], [-1.6, 4.5, -.3], .5); },
  carousel(a, c, r, w) { a('cyl', c.rock, [0, .3, 0], [4.4, .6, 4.4]); a('cyl', c.alt, [0, 3.6, 0], [.6, 6.6, .6]); a('cone', c.acc, [0, 7.8, 0], [4.8, 2.4, 4.8]); a('sph', '#ffd76a', [0, 9.2, 0], .4, undefined, 1); const b = []; for (let i = 0; i < 6; i++) b.push([a('sph', i % 2 ? c.alt : c.acc, [0, 2, 0], [1, .7, .5]), a('cyl', c.alt, [0, 3.7, 0], [.07, 6, .07]), i]); w.push(t => b.forEach(([m, p, i]) => { const q = t * .4 + i * 1.047, x = Math.cos(q) * 3.3, z = Math.sin(q) * 3.3; m.position.set(x, 2.3 + Math.sin(t * 1.6 + i * 2) * .6, z); m.rotation.y = -q + 1.57; p.position.set(x, 3.7, z); })); },
  mirror(a, c) { a('box', c.acc, [0, 3.8, 0], [4, 7.6, .4], [-.12, 0, 0]); a('box', c.alt, [0, 3.8, .26], [3.2, 6.6, .1], [-.12, 0, 0], 1); a('sph', c.acc, [0, 7.8, -.5], .6); a('box', c.rock, [0, .3, -.4], [4.6, .6, 1.6]); a('box', c.rock, [0, 2, -1.6], [.3, 4.6, .3], [.5, 0, 0]); },
  signpost(a, c) { a('cyl', c.rock, [0, 3.8, 0], [.22, 7.6, .22]); for (let i = 0; i < 6; i++) { const q = i * 1.25; a('box', i % 2 ? c.alt : c.acc, [Math.cos(q) * 1.3, 2.6 + i * .8, Math.sin(q) * 1.3], [2.8, .62, .14], [0, -q, i % 3 ? .05 : -.08]); } a('box', c.acc, [0, 8.2, 0], [.5, 1.6, .14]); a('dod', c.rock, [.6, .3, .6], .7); },
  shelves(a, c, r) { for (const [x, z, y] of [[-3.4, 0, .4], [0, -1.2, 0], [3.4, 0, -.4]]) { a('box', c.rock, [x, 3, z], [2.9, 6, .9], [0, y, 0]); for (let k = 0; k < 4; k++) for (let i = 0; i < 5; i++) { const o = (i - 2) * .5; a('box', [c.acc, c.alt, c.g[0], c.g[2]][(i + k) % 4], [x + Math.cos(y) * o + Math.sin(y) * .42, 1.1 + k * 1.4, z - Math.sin(y) * o + Math.cos(y) * .42], [.4, .8 + r() * .3, .3], [0, y, 0]); } } },
  whale(a, c, r, w) { const p = [a('sph', c.acc, [0, 0, 0], [5.4, 2.1, 2.4]), a('sph', c.alt, [.7, -.5, 0], [4.4, 1.7, 2]), a('cone', c.acc, [-5.8, .5, 0], [1.1, 3.4, .9], [0, 0, 1.3]), a('box', c.acc, [-7.4, 1, 0], [1.4, .2, 3.6], [0, 0, -.3]), a('box', c.acc, [1, -1, 2.6], [1.5, .2, 2.4], [.4, 0, 0]), a('box', c.acc, [1, -1, -2.6], [1.5, .2, 2.4], [-.4, 0, 0]), a('sph', c.ink, [3.8, .1, 1.7], .25)], y0 = p.map(m => m.position.y); w.push(t => p.forEach((m, i) => { m.position.y = 6.4 + y0[i] + Math.sin(t * .7 - i * .15) * .5; })); },
  hives(a, c, r, w) { for (const [x, h] of [[-2.8, 3], [0, 4], [2.8, 3]]) { for (let i = 0; i < h; i++) a('box', i % 2 ? c.g[2] : c.alt, [x, .6 + i * .95, 0], [2, .9, 1.7]); a('box', c.acc, [x, .6 + h * .95 - .3, 0], [2.4, .25, 2.1]); a('box', c.ink, [x, .5, .88], [.8, .2, .06]); } const b = [...Array(9)].map((_, i) => [a('sph', '#ffd76a', [0, 0, 0], .13, undefined, 1), i, r() * 6]); w.push(t => b.forEach(([m, i, q]) => m.position.set(Math.cos(t * .8 + q) * (2 + i * .3), 3 + Math.sin(t * 1.3 + i) * 1.5, 1.6 + Math.sin(t * .8 + q) * 1.4))); },
  snail(a, c, r, w) { const b = a('cap', c.alt, [.4, .7, 0], [.8, 3, .9], [0, 0, 1.57]); a('sph', c.acc, [-.6, 2.6, 0], [2.2, 2.2, 1.3]); a('tor', c.g[2], [-.6, 2.6, 1], [1.5, 1.5, 2]); a('tor', c.g[2], [-.6, 2.6, 1.15], [.7, .7, 2]); a('sph', c.alt, [3, 1.7, 0], .8); for (const z of [.35, -.35]) { a('cyl', c.alt, [3.4, 2.9, z], [.09, 1.6, .09], [0, 0, -.2]); a('sph', c.ink, [3.55, 3.7, z], .2); } a('box', c.rock, [-1, 4.9, .2], [1.6, 1.1, 1.2]); w.push(t => { b.scale.y = 3 + Math.sin(t * 1.5) * .15; }); },
  easel(a, c) { for (const [x, z, q] of [[-1, 0, .12], [1, 0, -.12]]) a('cyl', c.rock, [x, 2.9, z], [.12, 6, .12], [0, 0, -q]); a('cyl', c.rock, [0, 2.7, -1], [.12, 5.8, .12], [-.3, 0, 0]); a('box', c.alt, [0, 3.9, .25], [3.6, 2.8, .14]); a('box', c.sky[1], [0, 4.4, .34], [3.2, 1.4, .05], undefined, 1); a('box', c.g[1], [0, 3.3, .34], [3.2, .9, .05], undefined, 1); a('sph', c.acc, [.8, 4.5, .36], [.36, .36, .06]); a('cyl', c.acc, [2.8, .9, .8], [.8, .2, .8]); a('cyl', c.rock, [2.8, .4, .8], [.12, .9, .12]); a('cone', c.acc, [-3, 1.4, .2], [.95, 2.8, .95]); a('sph', c.alt, [-3, 3.1, .2], .5); a('disc', c.g[2], [-3, 3.5, .2], [1, .8, 1]); },
  moth(a, c, r, w) { const p = [a('cap', c.alt, [0, 4.5, 0], [.55, 1.5, .55], [.5, 0, 0]), a('sph', c.alt, [0, 5.9, .7], .6)]; const g = [-1, 1].map(s => [a('sph', c.acc, [s * 2.2, 5, 0], [2.3, 1.6, .12]), a('sph', c.g[2], [s * 1.7, 3.5, -.2], [1.5, 1.2, .1]), a('sph', c.ink, [s * 2.7, 5.1, .15], [.5, .5, .06]), s]); w.push(t => { const f = Math.sin(t * 2.2) * .35; g.forEach(([u, l, e, s]) => { u.rotation.y = -s * f; l.rotation.y = -s * f; }); }); for (const s of [-1, 1]) a('cyl', c.ink, [s * .4, 6.8, .8], [.05, 1.4, .05], [0, 0, -s * .5]); },
  giant(a, c, r, w) { const b = a('sph', c.g[1], [-.6, .4, 0], [5, 3.2, 3]); a('sph', c.g[1], [5, .8, .4], [2, 1.8, 1.8]); a('sph', c.g[0], [5.2, 1.6, 1.9], [.5, .7, .3]); a('sph', c.ink, [6.3, 1.1, 1.3], [.5, .08, .1]); a('sph', c.g[0], [1.6, 1, 2.6], [2.4, .9, .9], [0, .2, .15]); a('cone', c.g[2], [-2, 4.2, 0], [.5, 1.6, .5]); a('cone', c.g[2], [-.6, 4.4, -.6], [.5, 1.9, .5]); for (const x of [.6, 1.6, 2.5]) a('sph', c.alt, [x, 2.1, 2.7], [.35, .28, .25]); w.push(t => { b.scale.y = 3.2 + Math.sin(t * .8) * .16; }); },
  balloon(a, c, r, w) { const p = [a('sph', c.acc, [0, 9, 0], [2.9, 3.3, 2.9]), a('tor', c.alt, [0, 9, 0], [2.9, 2.9, 3], [1.57, 0, 0]), a('cone', c.alt, [0, 5.9, 0], [1.3, 1.4, 1.3], [Math.PI, 0, 0]), a('box', c.rock, [0, 3.6, 0], [1.6, 1.2, 1.6])], y = p.map(m => m.position.y); a('cyl', c.alt, [1.4, 1.6, 0], [.05, 3.4, .05], [0, 0, .5]); a('cyl', c.rock, [2.3, .4, 0], [.25, .9, .25]); w.push(t => p.forEach((m, i) => { m.position.y = y[i] + Math.sin(t * .9) * .25; })); },
  windmill(a, c, r, w) { a('tap', c.alt, [0, 3.4, 0], [2, 6.8, 2]); a('hem', c.acc, [0, 6.7, 0], [1.5, 1.4, 1.5]); a('box', c.ink, [0, 1, 1.8], [1, 2, .4]); const s = [0, 1, 2, 3].map(i => a('box', i % 2 ? c.acc : c.g[2], [0, 7, 1.7], [.9, 4, .1])); a('sph', c.rock, [0, 7, 1.8], .4); w.push(t => s.forEach((m, i) => { const q = t * .6 + i * 1.5708; m.rotation.z = q; m.position.set(-Math.sin(q) * 2.4, 7 + Math.cos(q) * 2.4, 1.7); })); },
  flowers(a, c, r) { for (let i = 0; i < 16; i++) { const x = (r() - .5) * 9, z = (r() - .5) * 8, h = 1 + r() * 2.4; a('cyl', c.g[1], [x, h / 2, z], [.09, h, .09]); a('ico', i % 2 ? c.acc : c.alt, [x, h, z], .4 + r() * .4); } },
  globe(a, c, r, w) { const s = a('sph', c.g[0], [0, 0, 0], 2.4), t2 = a('tor', c.alt, [0, 0, 0], [3.7, 3.7, 1.6], [1.25, .3, 0]); w.push(t => { t2.rotation.z = t * .2; }); },
  ball(a, c) { a('sph', c.g[1], [0, 0, 0], 2.1); a('hem', c.g[0], [0, .05, 0], 2.16, [.4, 0, .3]); },
  rock2(a, c, r) { a('dod', c.g[1], [0, 0, 0], [2, 1.7, 1.9], [r(), r(), 0]); a('dod', c.g[0], [2.4, 1.2, 0], .6); },
  wheel(a, c, r, w) { const g = [a('tor', c.alt, [0, 0, 0], [2.9, 2.9, 4], [1.57, 0, 0]), a('cyl', c.acc, [0, 0, 0], [.8, 2.4, .8])]; for (let i = 0; i < 3; i++) a('box', c.alt, [0, 0, 0], [5.6, .2, .25], [0, i * 1.047, 0]); a('sph', c.acc, [0, 1.5, 0], .5, undefined, 1); },
  signal(a, c, r, w) { const m = a('oct', '#ffffff', [0, 0, 0], 1.2, undefined, 1), q = a('tor', c.acc, [0, 0, 0], 2.4); w.push(t => { q.scale.setScalar(1.6 + (t * .6 % 1) * 2); q.rotation.x = 1.57; m.rotation.y = t; }); }
};
PL.PROPS = Object.keys(P);

// ---------- the people ----------
PL.figure = look => { // suit, trim, skin, hair colours; pat, tpat patterns; helm, build, life, hairdo, beard, cloak
  const g = new T.Group(), a = (...x) => add(g, ...x), w = [.85, 1, 1.22][look.build] || 1, ink = '#1a1430', suit = dyed(look.suit, look.pat, look.trim), trim = dyed(look.trim, look.tpat, look.suit), skin = look.skin, hair = look.hair, life = look.life || 0, moves = [];
  const legs = [-.22, .22].map(x => { const l = new T.Group(); l.position.set(x * w, .95, 0); add(l, 'cyl', suit, [0, -.4, 0], [.16 * w, .8, .16 * w]); add(l, 'box', look.trim, [0, -.85, .07], [.3 * w, .2, .46]); g.add(l); return l; });
  a('cap', suit, [0, 1.38, 0], [.36 * w, .42, .3 * w]); a('cyl', look.trim, [0, 1.1, 0], [.4 * w, .12, .34 * w]); a('sph', '#ffd76a', [0, 1.1, .34 * w], [.09, .09, .04]);
  const arms = [-1, 1].map(s => { const l = new T.Group(); l.position.set(s * .44 * w, 1.72, 0); add(l, 'cyl', suit, [s * .06, -.32, 0], [.12 * w, .66, .12 * w], [0, 0, s * .14]); add(l, 'sph', life === 4 ? skin : look.trim, [s * .1, -.68, 0], .14 * w); g.add(l); return l; });
  a('box', trim, [0, 1.5, -.4], [.56 * w, .74, .3]);
  // heads
  const eye = (x, y, z, r = .042, c = ink) => { for (const s of [-1, 1]) a('sph', c, [x * s, y, z], r); }, H = 2.24;
  if (life === 4) { a('box', skin, [0, H, 0], [.52, .5, .48]); eye(.12, H + .04, .25, .07, '#ffd76a'); a('box', ink, [0, H - .14, .245], [.22, .04, .02]); for (const s of [-1, 1]) a('cyl', look.trim, [s * .3, H, 0], [.08, .1, .08], [0, 0, 1.57]); }
  else if (life === 7) { a('dod', skin, [0, H, 0], [.36, .35, .33], [.3, .4, 0]); eye(.13, H + .03, .3); a('dod', skin, [.2, H + .3, -.05], .12); a('dod', hair, [-.14, H + .32, -.02], .15); }
  else if (life === 8) { a('sph', skin, [0, H, 0], .31, undefined, 1); eye(.1, H + .02, .3); const h = a('tor', hair, [0, H + .06, -.1], [.52, .52, .5]); moves.push(t => { h.rotation.z = t * .5; }); for (let i = 0; i < 5; i++) a('oct', '#ffd76a', [Math.cos(i * 1.257 + .3) * .52, H + .06 + Math.sin(i * 1.257 + .3) * .52, -.1], .07, undefined, 1); }
  else if (life === 2) { a('sph', skin, [0, H - .03, 0], [.38, .29, .33]); for (const s of [-1, 1]) { a('sph', skin, [s * .2, H + .24, .1], .13); a('sph', '#fff3da', [s * .2, H + .25, .19], .085); a('sph', ink, [s * .2, H + .25, .26], .045); } a('box', ink, [0, H - .1, .3], [.34, .025, .06]); }
  else { a('sph', skin, [0, H, 0], life === 6 ? [.33, .38, .33] : .3); eye(life === 6 ? .14 : .1, H + .02, life === 6 ? .29 : .28, life === 6 ? .065 : .042);
    if (life === 1) { a('sph', '#fff3da', [0, H - .09, .25], [.14, .1, .1]); a('sph', ink, [0, H - .04, .35], .035); for (const s of [-1, 1]) { a('cone', skin, [s * .19, H + .34, 0], [.12, .28, .08], [0, 0, -s * .25]); for (const y of [-.06, -.12]) a('cyl', ink, [s * .24, H + y, .28], [.008, .26, .008], [0, 0, 1.57 + s * y * 2]); } }
    if (life === 3) { a('cone', '#ffb03a', [0, H - .05, .4], [.09, .3, .09], [1.57, 0, 0]); for (let i = 0; i < 3; i++) a('cone', hair, [0, H + .38 - i * .06, -.04 - i * .13], [.06, .34, .06], [-.4 - i * .4, 0, 0]); }
    if (life === 5) for (let i = 0; i < 7; i++) { const q = i * .9; a('sph', i % 2 ? hair : '#6fb86a', [Math.cos(q) * .2, H + .28 + (i % 3) * .06, Math.sin(q) * .18 - .04], [.1, .2, .04], [Math.sin(q) * .7, -q, -Math.cos(q) * .7]); }
    if (life === 6) { const l = [...Array(5)].map((_, i) => a('cone', skin, [-.2 + i * .1, H - .36, .24 - Math.abs(i - 2) * .03], [.055, .36, .055], [Math.PI, 0, 0])); moves.push(t => l.forEach((m, i) => { m.rotation.z = Math.sin(t * 1.6 + i) * .2; })); } }
  if (life === 1) { const q = a('cyl', skin, [0, 1.05, -.55], [.06, .8, .06], [-.8, 0, 0]); moves.push(t => { q.rotation.z = Math.sin(t * 2) * .35; }); }
  if (life === 3) a('cone', skin, [0, .95, -.5], [.22, .7, .08], [-2.4, 0, 0]);
  // hair, for heads that have it
  const does = look.hairdo ?? 0; if (life < 2 || life === 5 && 0) { if (does !== 5) a('hem', hair, [0, H + .04, -.03], [.34, .32, .34], [-.35, 0, 0]);
    if (does === 1) { a('box', hair, [0, H - .2, -.24], [.54, .66, .16]); for (const s of [-1, 1]) a('cyl', hair, [s * .28, H - .16, -.06], [.07, .5, .1]); }
    if (does === 2) for (let i = 0; i < 11; i++) { const q = i * .571; a('sph', hair, [Math.cos(q) * .28, H + .12 + (i % 2) * .16, Math.sin(q) * .24 - .1], .14); }
    if (does === 3) a('sph', hair, [0, H + .42, -.14], .16);
    if (does === 4) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) a('sph', i === 3 ? look.trim : hair, [s * .3, H - .06 - i * .15, 0], i === 3 ? .055 : .085); }
  if (look.beard && life < 2) { a('sph', hair, [0, H - .2, .16], [.22, .2, .16]); a('box', hair, [0, H - .09, .29], [.2, .05, .05]); }
  if (look.helm === 0) { a('tor', trim, [0, 1.98, 0], [.36, .36, .6], [1.57, 0, 0]); }
  if (look.helm === 1) { a('hem', trim, [0, 2.32, -.02], [.42, .36, .42]); a('box', trim, [0, 2.36, .36], [.56, .07, .34]); }
  if (look.helm === 2) { a('disc', trim, [0, 2.5, 0], [.68, .6, .68]); a('cyl', trim, [0, 2.64, 0], [.3, .34, .3]); a('cyl', look.suit, [0, 2.55, 0], [.31, .08, .31]); }
  if (look.helm === 3) { a('sph', trim, [0, 2.28, -.12], [.42, .44, .4]); a('sph', '#ffd76a', [0, 2.28, .12], [.34, .3, .3]); }
  if (look.helm === 4) { a('cyl', trim, [0, 2, 0], [.38, .22, .38]); a('box', trim, [.2, 1.72, .3], [.18, .6, .08], [0, 0, .1]); }
  if (look.helm === 5) { for (const s of [-1, 1]) a('tor', trim, [s * .12, 2.27, .31], [.11, .11, .6]); a('box', trim, [0, 2.27, .33], [.08, .03, .03]); }
  if (look.cloak) { a('cone', trim, [0, 1.18, -.5], [.6 * w, 1.7, .26], [.1, 0, 0]); }
  g.userData.anim = t => moves.forEach(f => f(t));
  g.userData.walk = (t, on) => { const s = on ? Math.sin(t * 9) * .7 : 0; legs[0].rotation.x = s; legs[1].rotation.x = -s; arms[0].rotation.x = -s * .8; arms[1].rotation.x = s * .8; };
  return g;
};
PL.buddy = (form, plain, pat) => { const color = dyed(plain, pat, '#f5ead0');
  const g = new T.Group(), a = (...x) => add(g, ...x), ink = '#1a1430', w = [];
  if (form === 'robot') { a('box', color, [0, .8, 0], [.7, .7, .6]); a('hem', '#f5ead0', [0, 1.15, 0], .38); a('sph', '#ffd76a', [0, 1.28, .3], .12, 0 || [0, 0, 0], 1); a('sph', ink, [-.24, .22, 0], .22); a('sph', ink, [.24, .22, 0], .22); a('cyl', color, [.2, 1.7, 0], [.03, .5, .03]); }
  if (form === 'beast') { a('sph', color, [0, .6, 0], [.42, .4, .66]); a('sph', color, [0, 1, .56], .34); for (const x of [-.16, .16]) { a('cone', color, [x * 1.2, 1.42, .5], [.12, .4, .1]); a('sph', ink, [x, 1.06, .86], .05); a('cyl', color, [x * 1.5, .2, .35], [.1, .5, .1]); a('cyl', color, [x * 1.5, .2, -.35], [.1, .5, .1]); } const q = a('cone', '#f5ead0', [0, .95, -.8], [.16, .8, .16], [-.8, 0, 0]); w.push(t => { q.rotation.z = Math.sin(t * 6) * .4; }); }
  if (form === 'spark') { const o = a('oct', color, [0, 1.8, 0], .3, undefined, 1), q = a('tor', '#f5ead0', [0, 1.8, 0], .5); w.push(t => { o.position.y = q.position.y = 1.8 + Math.sin(t * 2) * .15; q.rotation.set(1.3, t, 0); }); }
  if (form === 'plant') { a('tap', '#b65a4e', [0, .4, 0], [.42, .6, .42], [Math.PI, 0, 0]); for (let i = 0; i < 5; i++) a('cone', color, [Math.cos(i * 1.26) * .25, 1.1, Math.sin(i * 1.26) * .25], [.13, 1.1, .1], [Math.sin(i * 1.26) * .5, 0, -Math.cos(i * 1.26) * .5]); a('ico', '#ffd76a', [0, 1.6, 0], .24); a('sph', ink, [-.12, .5, .4], .05); a('sph', ink, [.12, .5, .4], .05); }
  if (form === 'bird') { a('sph', color, [0, 1.5, 0], [.3, .34, .42]); a('sph', '#f5ead0', [0, 1.86, .28], .22); a('cone', '#ffb03a', [0, 1.84, .56], [.08, .3, .08], [1.57, 0, 0]); for (const x of [-.09, .09]) a('sph', ink, [x, 1.92, .46], .04); const l = a('box', color, [-.5, 1.55, 0], [.7, .06, .4]), r = a('box', color, [.5, 1.55, 0], [.7, .06, .4]); w.push(t => { l.rotation.z = -Math.sin(t * 8) * .5; r.rotation.z = Math.sin(t * 8) * .5; }); }
  const eyes = (y, z, d = .12, r = .055) => { for (const x of [-d, d]) a('sph', ink, [x, y, z], r); }, cream = '#f5ead0', gold = '#ffd76a';
  if (form === 'teapot') { a('sph', color, [0, .75, 0], [.56, .5, .56]); a('hem', cream, [0, 1.1, 0], [.36, .2, .36]); const k = a('sph', gold, [0, 1.36, 0], .09); a('cone', color, [.68, .95, 0], [.14, .6, .14], [0, 0, -.9]); a('tor', cream, [-.62, .8, 0], [.24, .3, .5]); for (const x of [-.2, .2]) a('cyl', ink, [x, .14, 0], [.07, .3, .07]); eyes(.84, .52); w.push(t => { k.position.y = 1.36 + Math.max(0, Math.sin(t * 7)) * .05; }); }
  if (form === 'ghost') { const b = [a('hem', cream, [0, 1.25, 0], [.45, .5, .45]), a('cyl', cream, [0, .95, 0], [.45, .6, .45]), a('sph', ink, [-.14, 1.36, .39], .07), a('sph', ink, [.14, 1.36, .39], .07), a('sph', color, [0, 1.16, .44], [.07, .05, .04])]; for (let i = 0; i < 6; i++) b.push(a('cone', cream, [Math.cos(i * 1.05) * .32, .56, Math.sin(i * 1.05) * .32], [.15, .3, .15], [Math.PI, 0, 0])); b.push(a('tor', color, [0, 1, 0], [.46, .46, .5], [1.57, 0, 0])); const y = b.map(m => m.position.y); w.push(t => b.forEach((m, i) => { m.position.y = y[i] + Math.sin(t * 1.8) * .12; })); }
  if (form === 'octopus') { a('sph', '#bfe6ee', [0, .55, 0], [.62, .5, .62]); a('tor', cream, [0, .86, 0], [.52, .52, .6], [1.57, 0, 0]); a('sph', color, [0, 1.25, 0], [.4, .44, .4]); eyes(1.25, .37, .14, .07); const l = [...Array(6)].map((_, i) => a('cone', color, [Math.cos(i * 1.05) * .5, .8, Math.sin(i * 1.05) * .5], [.09, .6, .09])); w.push(t => l.forEach((m, i) => { m.rotation.set(Math.sin(i * 1.05) * 1.9, 0, -Math.cos(i * 1.05) * (1.9 + Math.sin(t * 2 + i) * .3)); })); }
  if (form === 'mushroom') { a('tap', cream, [0, .5, 0], [.34, 1, .34]); a('hem', color, [0, .9, 0], [.72, .58, .72]); for (const [x, y, z] of [[.3, 1.25, .35], [-.36, 1.2, .3], [0, 1.44, -.1], [.1, 1.08, .62]]) a('sph', cream, [x, y, z], .11); eyes(.66, .27); }
  if (form === 'dragon') { a('sph', color, [0, .65, 0], [.42, .5, .46]); a('sph', color, [0, 1.25, .2], .34); a('sph', cream, [0, 1.15, .46], [.2, .15, .18]); eyes(1.36, .47, .15); a('sph', cream, [0, .6, .2], [.28, .36, .3]); for (const x of [-.16, .16]) a('cone', gold, [x, 1.64, .1], [.07, .28, .07]); a('cone', color, [0, .35, -.65], [.2, .9, .2], [-1.9, 0, 0]); for (const x of [-.24, .24]) a('sph', color, [x, .14, .15], [.16, .14, .22]); const l = [-1, 1].map(s => a('pyr', gold, [s * .55, 1, -.15], [.32, .5, .05], [0, 0, s * .9])); w.push(t => l.forEach((m, i) => { m.rotation.z = (i ? 1 : -1) * (.9 + Math.sin(t * 5) * .3); })); }
  if (form === 'snail') { a('cap', cream, [0, .2, .1], [.2, .8, .26], [1.57, 0, 0]); a('sph', color, [0, .72, -.1], [.34, .55, .55]); for (const x of [-.33, .33]) { a('tor', cream, [x, .72, -.1], [.3, .3, .5], [0, 1.57, 0]); } a('sph', cream, [0, .5, .66], .22); for (const x of [-.1, .1]) { a('cyl', cream, [x, .84, .72], [.03, .4, .03]); a('sph', ink, [x, 1.06, .74], .07); } }
  if (form === 'sock') { a('cyl', color, [0, .85, 0], [.28, 1.2, .28]); a('sph', color, [0, .24, .02], .29); a('cap', color, [0, .22, .3], [.23, .4, .23], [1.57, 0, 0]); a('sph', cream, [0, .22, .58], .24); a('cyl', cream, [0, 1.42, 0], [.33, .24, .33]); a('cyl', gold, [0, 1.12, 0], [.295, .12, .295]); eyes(.86, .27, .11, .07); }
  if (form === 'owl') { a('sph', color, [0, .75, 0], [.46, .58, .44]); a('sph', cream, [0, .62, .16], [.32, .4, .32]); const h = new T.Group(); h.position.y = 1.35; g.add(h); add(h, 'sph', color, [0, 0, 0], .4); for (const x of [-.17, .17]) { add(h, 'sph', cream, [x, .04, .28], .17); add(h, 'sph', ink, [x, .04, .42], .08); add(h, 'cone', color, [x * 1.5, .36, 0], [.1, .28, .1]); } add(h, 'cone', '#ffb03a', [0, -.08, .44], [.06, .16, .06], [2.6, 0, 0]); w.push(t => { h.rotation.y = Math.sin(t * .5) ** 5 * 2.4; }); }
  if (form === 'cloudlet') { const b = [[0, 0, .42, cream], [-.42, -.08, .3, cream], [.42, -.06, .32, cream], [.16, .26, .3, cream], [-.2, .2, .26, color]].map(([x, y, s, k]) => a('sph', k, [x, 1 + y, 0], s)).concat([a('sph', ink, [-.12, 1.02, .4], .055), a('sph', ink, [.12, 1.02, .4], .055)]), y = b.map(m => m.position.y), d = [-.3, 0, .3].map(x => a('sph', color, [x, .4, 0], [.04, .1, .04])); w.push(t => { b.forEach((m, i) => { m.position.y = y[i] + Math.sin(t * 1.4) * .1; }); d.forEach((m, i) => { m.position.y = .7 - (t * .7 + i * .33) % 1 * .65; }); }); }
  if (form === 'jellyfish') { const b = a('hem', color, [0, 1.35, 0], [.55, .5, .55]), r = a('tor', cream, [0, 1.35, 0], [.52, .52, .5], [1.57, 0, 0]), l = [...Array(7)].map((_, i) => a('cyl', i % 2 ? cream : color, [Math.cos(i * .9) * .34, .85, Math.sin(i * .9) * .34], [.04, .95, .04])); eyes(1.48, .5); w.push(t => { const q = Math.sin(t * 2); b.scale.set(.55 + q * .05, .5 - q * .06, .55 + q * .05); r.scale.setScalar(.52 + q * .05); l.forEach((m, i) => { m.rotation.z = Math.sin(t * 2 + i) * .18; }); }); }
  if (form === 'clock') { a('disc', color, [0, .95, 0], [.6, 3.4, .6], [1.57, 0, 0]); a('disc', cream, [0, .95, .19], [.48, .6, .48], [1.57, 0, 0]); eyes(1.1, .25, .17, .06); const m = a('box', ink, [0, .92, .26], [.05, .36, .03]), h = a('box', ink, [0, .92, .27], [.06, .22, .03]); for (const x of [-.32, .32]) { a('hem', gold, [x, 1.55, 0], .2); a('cyl', ink, [x * .8, .2, 0], [.07, .4, .07]); a('sph', ink, [x * .8, .05, .08], [.13, .08, .18]); } w.push(t => { m.rotation.z = -t * .5; h.rotation.z = -t * .05 - 1; }); }
  g.userData.anim = t => w.forEach(f => f(t)); return g;
};
PL.ship = (hull, plain, trim, pat) => { const color = dyed(plain, pat, trim);
  const g = new T.Group(), a = (...x) => add(g, ...x), ink = '#1a1430', leg = r => { for (let i = 0; i < 3; i++) { const q = i * 2.094 + .5; a('cyl', trim, [Math.cos(q) * r, .8, Math.sin(q) * r], [.12, 2, .12], [Math.sin(q) * .4, 0, -Math.cos(q) * -.4]); a('disc', trim, [Math.cos(q) * r * 1.2, .06, Math.sin(q) * r * 1.2], [.5, 1, .5]); } };
  if (hull === 0) { leg(1.7); a('tap', color, [0, 3.6, 0], [1.5, 4.4, 1.5], [Math.PI, 0, 0]); a('cone', trim, [0, 7.1, 0], [1.5, 2.8, 1.5]); a('disc', '#ffe08a', [0, 4.6, 1.35], [.55, 1, .55], [1.45, 0, 0], 1); for (let i = 0; i < 3; i++) { const q = i * 2.094 + .5; a('box', trim, [Math.cos(q) * 1.4, 2.2, Math.sin(q) * 1.4], [1.2, 1.9, .16], [0, -q, 0]); } }
  if (hull === 1) { leg(2.2); a('sph', color, [0, 2.7, 0], [3.2, .95, 3.2]); a('hem', '#ffe08a', [0, 3.3, 0], [1.4, 1.3, 1.4], undefined, 1); a('tor', trim, [0, 2.7, 0], [3.2, 3.2, 1.6], [1.57, 0, 0]); a('cyl', trim, [0, 5, 0], [.06, 1.4, .06]); a('sph', trim, [0, 5.8, 0], .2); }
  if (hull === 2) { leg(1.9); a('box', color, [0, 2.8, 0], [3, 2.4, 5]); a('box', trim, [0, 4.4, 1.2], [2.2, 1, 1.8]); a('box', '#ffe08a', [0, 4.4, 2.15], [1.7, .5, .1], undefined, 1); for (const x of [-1.9, 1.9]) a('cyl', trim, [x, 2.6, -1.4], [.7, 3, .7], [1.57, 0, 0]); a('cyl', ink, [.8, 5.6, -.8], [.2, 1.8, .2]); }
  if (hull === 3) { leg(1.4); a('cap', color, [0, 2.4, 0], [1, 2.6, .9], [1.45, 0, 0]); a('cyl', trim, [0, 5.4, -.2], [.1, 5.4, .1]); a('box', '#fff3da', [1.2, 5.8, -.2], [2.2, 3.4, .06], [0, .25, 0]); a('box', trim, [-.8, 5.2, -.2], [1.4, 2.2, .06], [0, -.2, 0]); a('sph', '#ffe08a', [0, 2.9, 2.6], .4, undefined, 1); }
  return g;
};

// ---------- the renderer ----------
const VERT = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const FRAG = `precision highp float; varying vec2 vUv;
uniform sampler2D tC,tN,tD; uniform vec2 res; uniform float px,time,style,near,far; uniform mat4 iVP; uniform vec3 cam,ink,s0,s1,s2,pc,pd,alt;
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float h3(vec3 p){ return h2(p.xy+p.z*17.17); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float ld(vec2 u){ float z=texture2D(tD,u).x; return near*far/(far-z*(far-near)); }
float line(float x,float w){ float f=abs(fract(x)-.5)*2.; return smoothstep(w+.18,w-.18,f); }
vec3 sky(vec3 d,vec2 fc){
  float y=d.y*.5+.5; y+= (vn(d.xz*4.+3.)-.5)*.07; float k=style<.5?floor(y*9.)/9.: style>2.5?floor(y*7.+h2(floor(fc))*.6)/7.: y;
  vec3 c=k<.45?mix(s2,s1,smoothstep(.15,.45,k)):mix(s1,s0,smoothstep(.45,.85,k));
  vec3 g=d*42., q=floor(g); float r=h3(q); if(r>.93){ vec3 o=q+.5+(vec3(h3(q+1.),h3(q+2.),h3(q+3.))-.5)*.5; float s=length(g-o); c=mix(c,alt,smoothstep(.16,.07,s)*smoothstep(.3,.6,y)*(.6+.4*sin(time*1.4+r*400.))); }
  float a=dot(d,pd), R=.955; if(a>R){ vec3 n=normalize(d-pd*a+1e-5); float e=(1.-a)/(1.-R); float lt=dot(n,normalize(vec3(-.5,.7,.3)))*sqrt(e); float b=vn(vec2(d.y*30.,d.x*4.)); vec3 p=mix(pc,pc*.72,step(.5,b)); 
    if(style>1.5&&style<2.5) p=mix(p*.55,p*1.1,smoothstep(-.6,.6,lt)); else p=lt<-.18?mix(p*.6,s0,.35):p; c=mix(p,c,smoothstep(.97,1.,e)); if(style<1.5) c=mix(c,ink,smoothstep(.93,.96,e)*smoothstep(1.,.985,e)); }
  return c; }
void main(){
  vec2 uv=vUv, fc=vUv*res/px; float cell=3.2;
  if(style>2.5){ fc=floor(fc/cell)*cell; uv=(fc+cell*.5)*px/res; }
  if(style<1.5){ uv+=(vec2(vn(fc*.07),vn(fc*.07+40.))-.5)*1.7*px/res; }
  vec4 c=texture2D(tC,uv); float d=ld(uv); bool bg=texture2D(tD,uv).x>.99999;
  vec4 w=iVP*vec4(uv*2.-1.,1.,1.); vec3 dir=normalize(w.xyz/w.w-cam);
  vec3 sk=sky(dir,fc/cell), col; float L=c.a;
  vec2 e=(style>2.5?cell:style>.5&&style<1.5?1.:1.25)*px/res;
  float a=ld(uv+vec2(e.x,0)),b=ld(uv-vec2(e.x,0)),f=ld(uv+vec2(0,e.y)),g=ld(uv-vec2(0,e.y));
  float de=(abs(a+b-2.*d)+abs(f+g-2.*d))/d;
  vec3 n1=texture2D(tN,uv+e).xyz-texture2D(tN,uv-e).xyz, n2=texture2D(tN,uv+vec2(e.x,-e.y)).xyz-texture2D(tN,uv+vec2(-e.x,e.y)).xyz;
  float ne=length(n1)+length(n2); float ed=max(smoothstep(.025,.07,de),smoothstep(.42,.75,ne));
  if(bg){ col=sk; if(de<.03) ed=0.; }
  else {
    float hz=smoothstep(70.,190.,d)*.5; vec3 al=c.rgb;
    if(style<.5){ float s=step(.36,L); col=mix(al*mix(s0,vec3(1.),.42)*.86,al,s); if(L>.82) col=mix(col,vec3(1.,.98,.9),.16); float wv=vn(fc*.03)*1.5; float ht=line((fc.x+fc.y)/5.6+wv,.24)*(1.-smoothstep(.1,.36,L)); col=mix(col,ink,ht*.55); }
    else if(style<1.5){ col=mix(al,alt,.22); float wv=vn(fc*.018)*2.6; float tn=clamp(1.-L,0.,1.); 
      float l1=line((fc.y+fc.x*.28)/4.6+wv,tn*.62-.1); float l2=line((fc.y*.4-fc.x)/4.6+wv,(tn-.62)*1.3); col=mix(col,ink,max(l1*.8,l2*.8)); }
    else if(style<2.5){ float g2=vn(fc*.05)*.12+vn(fc*.25)*.06; vec3 sh=al*mix(s0,s1,.35)*1.25; col=mix(sh,al*mix(vec3(1.),s2,.35)*1.08,smoothstep(.05,.8,L+g2-.08)); col=mix(col,sk,hz*.9); }
    else { float dt=mod(fc.x/cell+fc.y/cell,2.); float s=L+(dt-.5)*.22; col=al*(s<.22?.42:s<.55?.72:1.); col=floor(col*6.+.5)/6.; }
    col=mix(col,sk,hz*.6);
  }
  if(style<.5) col=mix(col,ink,ed*.95);
  else if(style<1.5){ if(bg){ float sl=line(fc.y/4.2+vn(fc*.012)*3.,.34*smoothstep(-.1,.7,dir.y)+.05); col=mix(col,ink,sl*.3);} col=mix(col,ink,ed); }
  else if(style<2.5) col=mix(col,ink,ed*.2);
  else col=mix(col,ink,ed*.75);
  col+=(h2(fc+.5)-.5)*(style>2.5?0.:.035);
  gl_FragColor=vec4(col,1.); }`;

PL.World = class {
  constructor(canvas) {
    this.cv = canvas; const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    if (!r.capabilities.isWebGL2) throw new Error('needs WebGL2');
    r.outputColorSpace = T.LinearSRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.setClearColor(0, 0);
    this.cam = new T.PerspectiveCamera(38, 1, 1, 420); this.pcam = new T.PerspectiveCamera(40, 1, 4.5, 420);
    const u = this.u = {}; for (const [k, v] of Object.entries({ tC: null, tN: null, tD: null, res: new T.Vector2(), px: 1, time: 0, style: 0, near: 1, far: 420, iVP: new T.Matrix4(), cam: new T.Vector3(), ink: new T.Color(), s0: new T.Color(), s1: new T.Color(), s2: new T.Color(), pc: new T.Color(), pd: new T.Vector3(), alt: new T.Color() })) u[k] = { value: v };
    this.fs = new T.Scene(); const q = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false })); q.frustumCulled = false; this.fs.add(q); this.fc = new T.Camera();
    this.nm = new T.MeshNormalMaterial({ side: T.DoubleSide });
    this.main = this.targets(2, 2); this.yaw = .5; this.pitch = .62; this.dist = 58; this.look = new T.Vector3(); this.t = 0; this.scale = 1; this.slow = 0;
    this.input(); this.last = performance.now(); this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const loop = n => { requestAnimationFrame(loop); if (!document.hidden) this.frame(n); }; requestAnimationFrame(loop);
  }
  targets(w, h) { const o = { minFilter: T.NearestFilter, magFilter: T.NearestFilter }, c = new T.WebGLRenderTarget(w, h, o), n = new T.WebGLRenderTarget(w, h, o); c.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType); return { c, n, w, h }; }
  free() { if (this.sc) this.sc.traverse(o => { if (o.userData.own) { o.geometry.dispose(); if (o.material.map) { o.material.map.dispose(); o.material.dispose(); } } }); }

  // def: {seed, kind, hue, nodes:[{id,x,z,prop}], flat}
  load(def, who) {
    this.free(); this.eye = null; this.def = def; const c = this.pal = PL.palette(def.kind, def.hue || 0), r = PL.rng(def.seed), sc = this.sc = new T.Scene(); this.anim = []; this.trail = null; this.nodes = {}; this.path = null;
    const n2 = noise2(def.seed), k = def.kind, R = def.R || 34, void_ = k === 'chart';
    const base = (x, z) => {
      const d = Math.hypot(x, z), n = n2(x * .06 + 20, z * .06 + 20), m = n2(x * .13 + 3, z * .13 + 50);
      switch (k) {
        case 'chart': return 0;
        case 'dock': return d < 7 ? .5 : 0;
        case 'station': return (d < 11 ? 1.6 : 0) + (d > 26 ? 1 : 0) + (m > .62 && d > 13 && d < 25 ? 1.1 : 0);
        case 'sand': return Math.abs(Math.sin(x * .16 + z * .07 + n * 5)) * 2.6 + n * 5 - 2;
        case 'ice': return Math.floor(n * 7) * 1.6 + m * .8 - 3 - 5 * sm(3.2, 1, Math.abs(x + Math.sin(z * .14) * 7 - 2));
        case 'hulk': return n * 3.4 + sm(17, 31, Math.abs(x)) * 7 - 1;
        case 'choir': return Math.floor((1 - Math.max(Math.abs(x), Math.abs(z)) / 34) * 5 + n * 2.4) * 1.5 - 2;
        case 'shore': return n * 3.6 + m - 1 + sm(4, -24, z) * 3 - sm(-2, 26, x + n * 8) * 5.5;
        case 'moon': { let v = n * 3.4; for (const [a, b, q] of this.craters) { const e = Math.hypot(x - a, z - b) / q; v += e < 1 ? (e * e - 1) * q * .34 : 0; v += Math.exp(-((e - 1.05) ** 2) * 22) * q * .16; } return v; }
        case 'grove': return n * 7 - 2 + m;
        default: return Math.floor(n * 6) * 1.1 + m * .7 - 2;
      }
    };
    this.craters = [...Array(7)].map(() => [(r() - .5) * 56, (r() - .5) * 56, 3 + r() * 6]);
    for (const n of def.nodes) n.y = base(n.x, n.z);
    const H = this.H = (x, z) => { let h = base(x, z), a = 0, s = 0; for (const n of def.nodes) { const w = sm(8.5, 4.6, Math.hypot(x - n.x, z - n.z)); a += w; s += w * n.y; } return a ? lerp(h, s / a, Math.min(1, a)) : h; };
    if (!void_) this.terrain(R, c, n2, r, k);
    // lights
    const sun = this.sun = new T.DirectionalLight('#fff', Math.PI); sun.position.set(-34, 46, 26); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -44, right: 44, top: 44, bottom: -44, far: 140 }); sun.shadow.bias = -.002; sun.shadow.normalBias = .25; sc.add(sun);
    // landmarks
    for (const n of def.nodes) { const g = this.nodes[n.id] = new T.Group(), q = PL.rng(PL.hash(def.seed, n.id)); if (n.prop === 'ship' && who) { const s = PL.ship(who.ship.hull, who.ship.color, who.ship.trim, who.ship.pat); g.add(s); } else if (P[n.prop]) P[n.prop]((geo, col, p, s, ro, gl) => add(g, geo, col, p, s, ro, gl), n.c || c, q, this.anim);
      const s = n.s || 1; g.scale.setScalar(s); const back = void_ ? 0 : 4.4; const a = Math.atan2(n.x, n.z + .01); n.face = a; g.position.set(n.x - (void_ ? 0 : Math.sin(.6) * back), n.y, n.z - (void_ ? 0 : Math.cos(.6) * back)); if (!void_) g.rotation.y = .6; sc.add(g); }
    if (!void_) this.scatter(R, c, r, k);
    // people
    this.fig = null; this.hero = new T.Group(); if (who) { if (void_) { const s = PL.ship(who.ship.hull, who.ship.color, who.ship.trim, who.ship.pat); s.scale.setScalar(.36); s.position.y = 2.6; this.hero.add(s); } else { const f = this.fig = PL.figure(who.look); f.scale.setScalar(1.25); this.hero.add(f); } }
    sc.add(this.hero); this.pal2 = null; if (who && !void_) { const b = this.pal2 = PL.buddy(who.comp.form, who.comp.color, who.comp.pat); b.scale.setScalar(1.15); sc.add(b); }
    const u = this.u; u.style.value = c.style; u.ink.value.set(c.ink); c.sky.forEach((s, i) => u['s' + i].value.set(s)); u.pc.value.set(c.planet); u.alt.value.set(c.alt);
    const q = def.planet ?? r() * 6.28; u.pd.value.set(Math.sin(q), -.12 + r() * .3, Math.cos(q)).normalize();
    this.dist = def.dist || 58; this.yaw = def.yaw ?? .5; this.pitch = def.pitch ?? .62; this.spin = def.spin || 0; this.place(def.at || def.nodes[0]?.id); this.look.copy(this.goal());
  }
  // swap the travellers and their ship without rebuilding the place
  dress(who) {
    if (this.fig) this.hero.remove(this.fig); if (this.pal2) this.sc.remove(this.pal2); const f = this.fig = PL.figure(who.look); f.scale.setScalar(1.25); this.hero.add(f);
    const b = this.pal2 = PL.buddy(who.comp.form, who.comp.color, who.comp.pat); b.scale.setScalar(1.15); this.sc.add(b); this.follow(true);
    const n = this.def.nodes.find(n => n.prop === 'ship'); if (n) { const g = this.nodes[n.id]; g.clear(); g.add(PL.ship(who.ship.hull, who.ship.color, who.ship.trim, who.ship.pat)); }
  }
  terrain(R, c, n2, r, k) {
    const seg = 120, rings = 46, pos = [], uv = [], idx = [], edge = a => R * (.93 + .14 * n2(Math.cos(a) * 2 + 7, Math.sin(a) * 2 + 7)) * (k === 'station' || k === 'dock' ? 1 : 1);
    const er = [...Array(seg + 1)].map((_, i) => k === 'station' || k === 'dock' ? R : k === 'choir' ? R / Math.max(Math.abs(Math.cos(i / seg * 6.2832)), Math.abs(Math.sin(i / seg * 6.2832))) * .86 : edge((i % seg) / seg * 6.2832));
    for (let j = 0; j <= rings; j++) for (let i = 0; i <= seg; i++) { const a = i / seg * 6.2832, q = j / rings * er[i], x = Math.cos(a) * q, z = Math.sin(a) * q; pos.push(x, this.H(x, z), z); uv.push(x / R / 2.4 + .5, z / R / 2.4 + .5); }
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const mk = (pos, uv, idx, m) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const o = new T.Mesh(g, m); o.userData.own = 1; o.receiveShadow = true; this.sc.add(o); return o; };
    // painted ground
    const S = 640, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'), im = x.createImageData(S, S), cols = c.g.map(h => new T.Color(h)), hs = []; for (let i = 0; i < 300; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * R; hs.push(this.H(Math.cos(a) * q, Math.sin(a) * q)); } hs.sort((a, b) => a - b); const lo = hs[90], hi = hs[210], rk = new T.Color(c.rock), G2 = 107, hg = new Float32Array(G2 * G2), wx = i => (i / S - .5) * R * 2.4;
    for (let j = 0; j < G2; j++) for (let i = 0; i < G2; i++) hg[j * G2 + i] = this.H(wx(i * 6.04), wx(j * 6.04));
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const gx = i / 6.04, gy = j / 6.04, a = gx | 0, b = gy | 0, fx = gx - a, fy = gy - b, h = lerp(lerp(hg[b * G2 + a], hg[b * G2 + a + 1], fx), lerp(hg[b * G2 + G2 + a], hg[b * G2 + G2 + a + 1], fx), fy), X = wx(i), Z = wx(j), n = n2(X * .3 + 60, Z * .3 + 60) - .5, v = h + n * 1.6; let q = cols[v < lo ? 0 : v < hi ? 1 : 2]; const d = Math.hypot(X, Z);
      if (k === 'station' || k === 'dock') { q = cols[d < 11 ? 2 : d > 26 ? 0 : 1]; const an = Math.atan2(Z, X) * 12 / 3.1416; if (Math.abs(an - Math.round(an)) < .012 * 30 / Math.max(d, 6) || Math.abs(d - 18.5) < .12) q = rk; }
      if (k === 'choir' && (Math.abs(X % 5) < .22 || Math.abs(Z % 5) < .22)) q = cols[2];
      const o = (j * S + i) * 4; im.data[o] = q.r * 255; im.data[o + 1] = q.g * 255; im.data[o + 2] = q.b * 255; im.data[o + 3] = 255;
    }
    x.putImageData(im, 0, 0); const tx = new T.CanvasTexture(cv); tx.flipY = false; tx.anisotropy = 4; const m = new T.MeshLambertMaterial({ map: tx, side: T.DoubleSide }); m.onBeforeCompile = lit; const g = mk(pos, uv, idx, m); g.castShadow = true;
    // the underside of the island
    const p = [], ix = [], L = 7; for (let j = 0; j <= L; j++) for (let i = 0; i <= seg; i++) { const a = (i % seg) / seg * 6.2832, f = j / L, q = er[i] * (k === 'station' || k === 'dock' ? (j < 2 ? 1 : 1 - f * .7) : (1 - f ** 1.4) * (1 + (n2(Math.cos(a) * 6 + 9, Math.sin(a) * 6 + f * 7) - .5) * .5 * (j ? 1 : 0))), X = Math.cos(a), Z = Math.sin(a); p.push(X * q, j ? this.H(X * er[i], Z * er[i]) * (1 - f) - f * (k === 'station' || k === 'dock' ? 9 : 24) * (.8 + .5 * n2(X * 5 + 3, Z * 5 + 3)) : this.H(X * er[i], Z * er[i]), Z * q); }
    for (let j = 0; j < L; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } mk(p, null, ix, mat(c.rock));
    if (k === 'shore') { const w = add(this.sc, 'disc', c.sky[1], [0, -1.4, 0], [R * .985, .5, R * .985]); w.castShadow = false; }
    if (k === 'hulk') for (let i = -2; i < 3; i++) add(this.sc, 'arc', c.rock, [0, 1, i * 12], [33 - Math.abs(i) * 4, 27, 6]);
    if (k === 'station') { add(this.sc, 'tor', c.alt, [0, 1.5, 0], [R + 1, R + 1, 7], [1.57, 0, 0]); }
  }
  scatter(R, c, r, k) {
    const free = (x, z) => this.def.nodes.every(n => { const t = clamp((x - n.x) * .343 + (z - n.z) * .939, 0, 13); return Math.hypot(x - n.x, z - n.z) > 6.5 && Math.hypot(x - n.x - .343 * t, z - n.z - .939 * t) > 3.4; }) && !this.def.links?.some(([a, b]) => { const A = this.def.nodes[a], B = this.def.nodes[b], dx = B.x - A.x, dz = B.z - A.z, t = clamp(((x - A.x) * dx + (z - A.z) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(x - A.x - dx * t, z - A.z - dz * t) < 1.9; });
    const put = (geo, col, n, f) => { const m = new T.InstancedMesh(G[geo], mat(col), n), o = new T.Object3D(); let q = 0; for (let i = 0; i < n * 6 && q < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * R * .88, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!free(x, z)) continue; const h = this.H(x, z); if (k === 'shore' && h < -1) continue; o.position.set(x, h, z); o.rotation.set(0, r() * 6.3, 0); f(o, r); o.updateMatrix(); m.setMatrixAt(q++, o.matrix); } m.count = q; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.sc.add(m); };
    const rock = (o, r) => { const s = .3 + r() ** 3 * 1.7; o.scale.set(s, s * .8, s); o.position.y += s * .3; };
    const S = { station: [['box', c.alt, 26, o => { const h = .7 + r() * 2.6; o.scale.set(1 + r(), h, 1 + r()); o.position.y += h / 2; }], ['cyl', c.acc, 14, o => { o.scale.set(.5, 1.2, .5); o.position.y += .6; }], ['cone', c.g[0], 8, o => { o.scale.set(.9, 3.4, .9); o.position.y += 1.7; }]],
      dock: [['box', c.alt, 10, o => { o.scale.set(1.4, 1.2, 1.4); o.position.y += .6; }], ['cyl', c.acc, 8, o => { o.scale.set(.5, 1.2, .5); o.position.y += .6; }]],
      sand: [['dod', c.rock, 46, rock], ['cone', c.acc, 24, o => { o.scale.set(.13, 1.5 + r(), .13); o.position.y += .7; }], ['cone', c.g[0], 7, o => { const h = 3 + r() * 5; o.scale.set(1.2, h, 1.2); o.position.y += h * .4; }]],
      ice: [['oct', c.alt, 46, o => { o.scale.set(.4 + r() * .5, 1 + r() * 2.6, .4 + r() * .4); o.rotation.z = (r() - .5) * .7; }], ['dod', c.rock, 22, rock]],
      hulk: [['ico', c.g[0], 44, o => { const s = .6 + r() * 1.4; o.scale.set(s, s * .9, s); o.position.y += s * .5; }], ['cone', c.g[2], 60, o => { o.scale.set(.14, 1.4, .14); o.position.y += .6; }], ['box', c.rock, 12, o => { o.scale.set(1.8, .5, 1); o.rotation.x = r(); }]],
      choir: [['box', c.rock, 34, o => { const h = 1 + r() ** 2 * 7; o.scale.set(.9, h, .9); o.rotation.y = 0; o.position.y += h / 2; }], ['oct', c.acc, 16, o => { o.scale.setScalar(.35); o.position.y += 2 + r() * 4; }]],
      shore: [['dod', c.rock, 54, rock], ['cone', c.g[2], 60, o => { o.scale.set(.1, 1.8, .1); o.rotation.z = (r() - .5) * .5; o.position.y += .8; }]],
      moon: [['dod', c.rock, 60, rock], ['dod', c.alt, 24, rock]],
      grove: [['cyl', c.rock, 0, rock], ['cone', c.g[1], 46, o => { const h = 2 + r() * 4; o.scale.set(.8 + r() * .5, h, .8 + r() * .5); o.position.y += h * .45; }], ['hem', c.acc, 24, o => { const s = .4 + r() * .8; o.scale.set(s, s * .7, s); o.position.y += .5; }], ['ico', c.alt, 26, o => { o.scale.setScalar(.25); o.position.y += .3 + r() * 3; }]],
      ruin: [['box', c.alt, 30, o => { const h = .5 + r() * 2.6; o.scale.set(1.2 + r(), h, .8); o.position.y += h * .35; o.rotation.z = (r() - .5) * .4; }], ['cone', c.g[0], 30, o => { const h = 1.4 + r() * 2.6; o.scale.set(.6, h, .6); o.position.y += h * .45; }], ['dod', c.rock, 26, rock]] }[k] || [];
    for (const s of S) if (s[2]) put(...s);
    for (let i = 0; i < 6; i++) { const a = r() * 6.28, d = R + 9 + r() * 22, s = 1 + r() * 2.6, m = add(this.sc, 'dod', i % 2 ? c.rock : c.g[0], [Math.cos(a) * d, r() * 10 - 9, Math.sin(a) * d], [s, s * 1.3, s], [r(), r(), r()]), y = m.position.y; this.anim.push(t => { m.position.y = y + Math.sin(t * .3 + i) * .7; }); }
  }
  // dotted paths between known places: pairs of node ids
  paths(list) {
    if (this.trail) { this.sc.remove(this.trail); this.trail.dispose(); } const pts = [], n = Object.fromEntries(this.def.nodes.map(n => [n.id, n]));
    for (const [a, b] of list) { const A = n[a], B = n[b], L = Math.hypot(A.x - B.x, A.z - B.z), q = Math.floor(L / 1.5); for (let i = 2; i < q - 1; i++) { const t = i / q, x = lerp(A.x, B.x, t), z = lerp(A.z, B.z, t); pts.push([x, this.H(x, z) + (this.def.kind === 'chart' ? 0 : .1), z]); } }
    const m = this.trail = new T.InstancedMesh(G.disc, mat(this.pal.ink === this.pal.acc ? this.pal.alt : this.def.kind === 'chart' ? this.pal.alt : this.pal.ink), Math.max(1, pts.length)), o = new T.Object3D(); m.count = pts.length; pts.forEach((p, i) => { o.position.set(...p); o.scale.set(.26, .7, .26); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.frustumCulled = false; this.sc.add(m);
  }
  place(id) { const n = this.def.nodes.find(n => n.id === id); if (!n) return; this.at = n; this.hero.position.set(n.x, this.H(n.x, n.z), n.z); this.hero.rotation.y = this.yaw; this.follow(true); this.path = null; }
  follow(snap) { if (!this.pal2) return; const a = this.hero.rotation.y, x = this.hero.position.x - Math.cos(a) * 1.8 + Math.sin(a) * .5, z = this.hero.position.z + Math.sin(a) * 1.8 + Math.cos(a) * .5, p = this.pal2.position, f = snap ? 1 : .08; p.x = lerp(p.x, x, f); p.z = lerp(p.z, z, f); p.y = this.H(p.x, p.z); this.pal2.rotation.y = a; }
  go(id) { const n = this.def.nodes.find(n => n.id === id), A = this.hero.position.clone(); if (this.still || !n) { this.place(id); return Promise.resolve(); } const L = Math.hypot(n.x - A.x, n.z - A.z); return new Promise(ok => { this.path = { A, n, t: 0, dur: clamp(L / 11, .7, 2.6), ok }; setTimeout(() => { if (this.path && this.path.ok === ok) { this.place(id); ok(); } }, 4200); }); }
  goal() { if (this.eye) { const a = this.hero.position, b = this.pal2?.position || a, k = this.eye[0]; return new T.Vector3(a.x + (b.x - a.x) * k, a.y + this.eye[1], a.z + (b.z - a.z) * k); } const p = this.hero.position, k = this.def.focus ?? .62; return new T.Vector3(p.x * k, p.y * .6 + 1.5, p.z * k); }
  project(n, up = 0) { const v = new T.Vector3(n.x, (n.y || 0) + up, n.z).project(this.cam), r = this.box; return { x: (v.x * .5 + .5) * r.w, y: (-v.y * .5 + .5) * r.h, ok: v.z < 1 }; }
  input() {
    const c = this.cv, pt = new Map(); let gap = 0, moved = 0;
    c.addEventListener('pointerdown', e => { pt.set(e.pointerId, [e.clientX, e.clientY]); try { c.setPointerCapture(e.pointerId); } catch {} gap = 0; moved = 0; });
    c.addEventListener('pointermove', e => { const p = pt.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pt.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy); if (pt.size === 1) { this.yaw -= dx * .006; this.pitch = clamp(this.pitch + dy * .005, .12, 1.35); this.spin = 0; } else { const [a, b] = [...pt.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) this.dist = clamp(this.dist * gap / g, this.eye ? 4 : 14, 95); gap = g; } });
    const up = e => { if (pt.delete(e.pointerId) && moved < 8 && e.type === 'pointerup') { const r = c.getBoundingClientRect(); this.tap?.(e.clientX - r.left, e.clientY - r.top); } gap = 0; }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', e => { e.preventDefault(); this.dist = clamp(this.dist * (1 + Math.sign(e.deltaY) * .09), this.eye ? 4 : 14, 95); }, { passive: false });
  }
  size() { const w = this.cv.clientWidth, h = this.cv.clientHeight, p = clamp(devicePixelRatio || 1, 1.4, 2) * this.scale; if (!w || !h) return false; if (!this.box || this.box.w !== w || this.box.h !== h || this.box.p !== p) { this.box = { w, h, p }; this.r.setPixelRatio(p); this.r.setSize(w, h, false); const W = Math.round(w * p), H = Math.round(h * p); this.main.c.dispose(); this.main.n.dispose(); this.main.c.depthTexture.dispose(); this.main = this.targets(W, H); } return true; }
  frame(now) {
    const dt = Math.min(.1, (now - this.last) / 1000); this.last = now; if (!this.sc || !this.size()) return;
    if (dt > .045) { if (++this.slow > 50 && this.scale > .55) { this.scale *= .82; this.slow = 0; } } else this.slow = Math.max(0, this.slow - 1);
    if (!this.still) this.t += dt; const t = this.t; this.yaw += this.spin * dt; this.anim.forEach(f => f(t)); this.pal2?.userData.anim(t); this.fig?.userData.anim(t);
    const p = this.path; if (p) { p.t = Math.min(1, p.t + dt / p.dur); const x = lerp(p.A.x, p.n.x, p.t), z = lerp(p.A.z, p.n.z, p.t); this.hero.rotation.y = Math.atan2(p.n.x - p.A.x, p.n.z - p.A.z); this.hero.position.set(x, this.H(x, z) + Math.abs(Math.sin(t * 9)) * .1, z); if (p.t === 1) { this.at = p.n; this.path = null; p.ok(); } }
    this.fig?.userData.walk(t, !!p); this.follow();
    this.look.lerp(this.goal(), this.still ? 1 : .07); const c = this.cam, d = this.dist * (this.box.w / this.box.h < 1.25 ? 1.2 : 1); c.aspect = this.box.w / this.box.h; c.position.set(this.look.x + Math.sin(this.yaw) * Math.cos(this.pitch) * d, this.look.y + Math.sin(this.pitch) * d, this.look.z + Math.cos(this.yaw) * Math.cos(this.pitch) * d); c.lookAt(this.look); c.updateProjectionMatrix();
    this.render(c, this.main, null, this.box.p); this.after?.();
  }
  render(cam, t, out, px) {
    const r = this.r, u = this.u; cam.updateMatrixWorld(); r.setRenderTarget(t.c); r.clear(); r.render(this.sc, cam); const s = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; this.sc.overrideMaterial = this.nm; r.setRenderTarget(t.n); r.clear(); r.render(this.sc, cam); this.sc.overrideMaterial = null; r.shadowMap.autoUpdate = s;
    u.tC.value = t.c.texture; u.tN.value = t.n.texture; u.tD.value = t.c.depthTexture; u.res.value.set(t.w, t.h); u.px.value = px; u.time.value = this.t; u.near.value = cam.near; u.far.value = cam.far; u.cam.value.copy(cam.position); u.iVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert();
    r.setRenderTarget(out); r.render(this.fs, this.fc); r.setRenderTarget(null);
  }
  // a picture for the page: a low, close view of a landmark with the travellers in front
  plate(id, cv) {
    const n = this.def.nodes.find(n => n.id === id), g = this.nodes[id]; if (!n || !g) return; const W = 960, H = 440, t = this.pt = this.pt || this.targets(W, H), o = this.po = this.po || new T.WebGLRenderTarget(W, H), c = this.pcam, a = .6 - .25, d = 12.5;
    const box = new T.Box3().setFromObject(g), top = Math.min(box.max.y, n.y + 11), mid = (n.y + top) / 2; c.aspect = W / H; c.position.set(n.x + Math.sin(a) * d, Math.max(n.y + 2.6, this.H(n.x + Math.sin(a) * d, n.z + Math.cos(a) * d) + 2), n.z + Math.cos(a) * d); c.lookAt(g.position.x * .75 + n.x * .25, mid + .6, g.position.z * .75 + n.z * .25); c.updateProjectionMatrix();
    this.render(c, t, o, 2); const b = new Uint8Array(W * H * 4); this.r.readRenderTargetPixels(o, 0, 0, W, H, b); cv.width = W; cv.height = H; const x = cv.getContext('2d'), im = x.createImageData(W, H); for (let y = 0; y < H; y++) im.data.set(b.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); x.putImageData(im, 0, 0);
  }
};
}
