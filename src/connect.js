// Connecting a player's own AI. A key is sent only to the service it belongs to: never to the game's save, the cloud or anyone else.
{
const PL = window.PL, KEY = 'far-lantern-ai';
const C = PL.connect = { hosted: !!window.claude, // inside claude.ai a page may not call other services
  SERVICES: {
    gemini: { name: 'Gemini', maker: 'Google', url: 'https://aistudio.google.com/apikey', how: 'Sign in with a Google account, choose Create API key, and copy it.', note: 'There is a free allowance at the time of writing. On it, Google may use what is sent to improve its products.' },
    openai: { name: 'ChatGPT', maker: 'OpenAI', url: 'https://platform.openai.com/api-keys', how: 'Sign in, choose Create new secret key, and copy it.', note: 'A key is billed by use, separately from a ChatGPT subscription. Set a small monthly limit there first.' },
    anthropic: { name: 'Claude', maker: 'Anthropic', url: 'https://platform.claude.com/settings/keys', how: 'Sign in and choose Create key. If it asks where you will use it, choose Somewhere else. Then copy the key.', note: 'A key is billed by use, separately from a Claude subscription. Set a small spend limit there first.' }
  } };
const fail = (code, message) => { throw { code, message }; };
async function call(url, headers, body, signal) {
  let r; try { r = await fetch(url, { method: body ? 'POST' : 'GET', headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...headers }, body: body && JSON.stringify(body), signal, referrerPolicy: 'no-referrer' }); } catch (e) { fail(signal?.aborted ? 'cancelled' : 'offline', 'Could not reach the service.'); }
  if (r.ok) return r.json(); let d = {}; try { d = await r.json(); } catch {} const m = d?.error?.message || '';
  if (r.status === 401 || r.status === 403 || /api key/i.test(m)) fail('bad_key', 'That key was not accepted.');
  if (r.status === 429) fail(/quota|billing|credit/i.test(m) ? 'no_credit' : 'rate_limited', /quota|billing|credit/i.test(m) ? 'The account has no allowance or credit left.' : 'Too many requests just now.');
  if (r.status === 402 || /credit balance/i.test(m)) fail('no_credit', 'The account has no credit left.');
  fail(r.status === 404 ? 'no_model' : 'upstream_error', 'The service had trouble answering.');
}
const ver = id => { const m = /(\d+)(?:[.-](\d{1,2}))?(?!\d)/.exec(id); return m ? +m[1] + (+m[2] || 0) / 100 : 0; }, newest = a => [...a].sort((x, y) => ver(y) - ver(x) || x.length - y.length);
const A = {
  gemini: { head: k => ({ 'x-goog-api-key': k }),
    async models(k, s) { const d = await call('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', this.head(k), null, s); return (d.models || []).filter(m => m.supportedGenerationMethods?.includes('generateContent')).map(m => m.name.replace('models/', '')).filter(n => /^gemini/.test(n) && !/image|tts|audio|live|embed|vision|robot|computer/.test(n)); },
    best: l => l.includes('gemini-flash-latest') ? 'gemini-flash-latest' : newest(l.filter(n => /flash/.test(n) && !/lite|preview|exp/.test(n)))[0] || l[0],
    async ask(k, m, q, s) { const d = await call(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`, this.head(k), { contents: [{ role: 'user', parts: [{ text: q }] }] }, s); return (d.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join(''); } },
  openai: { head: k => ({ authorization: 'Bearer ' + k }),
    async models(k, s) { const d = await call('https://api.openai.com/v1/models', this.head(k), null, s); return (d.data || []).map(m => m.id).filter(n => /^gpt-[4-9]/.test(n) && !/audio|realtime|image|tts|transcribe|search|codex|instruct|\d{4}-\d\d-\d\d|-\d{4}/.test(n)); },
    best: l => newest(l.filter(n => /mini$/.test(n)))[0] || newest(l.filter(n => !/pro|nano/.test(n)))[0] || l[0],
    async ask(k, m, q, s) { const d = await call('https://api.openai.com/v1/responses', this.head(k), { model: m, input: q, store: false }, s); return (d.output || []).filter(o => o.type === 'message').flatMap(o => o.content || []).map(c => c.text || '').join(''); } },
  anthropic: { head: k => ({ 'x-api-key': k, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }),
    async models(k, s) { const d = await call('https://api.anthropic.com/v1/models?limit=100', this.head(k), null, s); return (d.data || []).map(m => m.id); },
    best: l => l.find(n => /sonnet/.test(n)) || l[0], // the service lists newest first
    async ask(k, m, q, s) { const d = await call('https://api.anthropic.com/v1/messages', this.head(k), { model: m, max_tokens: 9000, messages: [{ role: 'user', content: q }] }, s); return (d.content || []).filter(c => c.type === 'text').map(c => c.text).join(''); } }
};
let mem = null; const read = () => { if (mem) return mem; try { return mem = JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
C.get = () => read() || { mode: null };
C.set = (v, keep = true) => { mem = v; try { if (keep) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch {} };
// try a key: list what it can use, choose a sensible model, and ask one tiny question
C.test = async (mode, key) => { const s = AbortSignal.timeout(40000), l = await A[mode].models(key, s); if (!l.length) fail('no_model', 'That key has no writing models available.'); const model = A[mode].best(l), r = await A[mode].ask(key, model, 'Reply with the single word: ready', s); if (!r.trim()) fail('empty', 'It connected, but said nothing back.'); return { model, models: newest(l) }; };
C.ask = async (q, signal) => { const c = C.get(), t = await A[c.mode].ask(c.key, c.model, q, signal); if (!t.trim()) fail('empty', 'No answer.'); return t; };
C.json = t => { const f = /```(?:json)?\s*([\s\S]*?)```/i.exec(t), tries = [t, f?.[1], t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)]; for (const x of tries) { if (!x) continue; for (const y of [x, x.replace(/[\u201c\u201d]/g, '"').replace(/,\s*([}\]])/g, '$1')]) try { return JSON.parse(y); } catch {} } fail('invalid_json', 'That reply was not in the shape the game needs.'); };
}
