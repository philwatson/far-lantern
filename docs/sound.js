// A quiet generated score: a drone and slow plucked notes, tuned to the kind of place.
{
const PL = window.PL; let ac, out, drone = [], timer;
const ROOT = { station: 146.8, sand: 130.8, ice: 174.6, hulk: 110, choir: 123.5, shore: 98, moon: 87.3, grove: 164.8, ruin: 138.6, chart: 73.4, dock: 146.8 }, SC = { choir: [0, 1, 5, 7, 8, 12], shore: [0, 3, 5, 7, 10, 12], moon: [0, 2, 7, 9, 14], ruin: [0, 2, 3, 7, 8, 12] };
const S = PL.sound = { on: false, kind: 'dock',
  toggle() { S.on = !S.on; if (S.on) S.start(); else S.stop(); return S.on; },
  start() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); S.play(S.kind); } catch { S.on = false; } },
  stop() { clearTimeout(timer); drone.forEach(o => { try { o.g.gain.setTargetAtTime(0, ac.currentTime, .4); o.o.stop(ac.currentTime + 2); } catch {} }); drone = []; },
  play(kind) { S.kind = kind; if (!S.on || !ac) return; S.stop(); const f = ROOT[kind] || 130; for (const [m, v] of [[.5, .05], [.753, .02], [1.003, .018]]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f * m; g.gain.value = 0; g.gain.setTargetAtTime(v, ac.currentTime, 2); o.connect(g).connect(ac.destination); o.start(); drone.push({ o, g }); }
    const next = () => { if (!S.on) return; const sc = SC[kind] || [0, 2, 4, 7, 9, 12]; S.note(f * 2 * 2 ** (sc[Math.random() * sc.length | 0] / 12), .05, 3); timer = setTimeout(next, 900 + Math.random() * 3200); }; next(); },
  note(f, v = .07, d = 1.4) { if (!S.on || !ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g).connect(ac.destination); o.start(); o.stop(t + d); },
  good() { [0, 4, 7, 12].forEach((s, i) => setTimeout(() => S.note(392 * 2 ** (s / 12), .06, 1.6), i * 110)); }, bad() { [3, 0].forEach((s, i) => setTimeout(() => S.note(196 * 2 ** (s / 12), .06, 1), i * 180)); }
};
}
