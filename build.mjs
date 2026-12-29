// node build.mjs: encodes the sealed stories, fills site/ (to publish) and dist/far-lantern.html (one file, plays with no connection)
import fs from 'fs'; import { createRequire } from 'module'; const r = createRequire(import.meta.url), rd = f => fs.readFileSync(f, 'utf8');
// The readable stories are kept out of the public repository. Without them, the encoded copy already in src/ is used.
if (fs.existsSync('sealed/DO-NOT-OPEN-3.js')) { const lib = [...r('./sealed/DO-NOT-OPEN-1.js'), ...r('./sealed/DO-NOT-OPEN-2.js')], word = r('./sealed/DO-NOT-OPEN-3.js'); lib.forEach((s, i) => { s.w = word[i]; });
  fs.writeFileSync('src/sealed.js', '// The sealed stories, encoded so that nobody reads one by accident.\nPL.SEALED="' + Buffer.from(JSON.stringify(lib)).toString('base64') + '";\n'); }
fs.rmSync('site', { recursive: true, force: true }); fs.cpSync('src', 'site', { recursive: true }); fs.mkdirSync('dist', { recursive: true });
const css = rd('src/style.css').replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${fs.readFileSync('src/' + f).toString('base64')})`);
const html = rd('src/index.html').replace(/<link rel="stylesheet"[^>]+>/, () => `<style>${css}</style>`).replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>${rd('src/' + f).replace(/<\/script/g, '<\\/script')}</script>`);
fs.writeFileSync('dist/far-lantern.html', html); console.log((html.length / 1e6).toFixed(2) + ' MB single file');
// docs/: the website, installable and playable offline
import { createHash } from 'crypto'; fs.rmSync('docs', { recursive: true, force: true }); fs.cpSync('src', 'docs', { recursive: true }); fs.cpSync('web', 'docs', { recursive: true }); fs.writeFileSync('docs/.nojekyll', '');
fs.writeFileSync('docs/index.html', rd('src/index.html').replace('<link rel="stylesheet"', '<meta name="theme-color" content="#33142b"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon.svg"><link rel="apple-touch-icon" href="icon-180.png"><link rel="stylesheet"').replace('</body>', '<script>if("serviceWorker" in navigator){const had=navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(had&&PL.debug().screen==="title")location.reload()});navigator.serviceWorker.register("sw.js").catch(()=>{})}</script></body>'));
const files = fs.readdirSync('docs', { recursive: true }).map(f => f.replaceAll('\\', '/')).filter(f => /\.\w+$/.test(f) && !/^\.|sw\.js|OFL|DS_Store/.test(f)).sort(), h = createHash('sha256'); files.forEach(f => h.update(fs.readFileSync('docs/' + f)));
fs.writeFileSync('docs/sw.js', rd('web/sw.js').replace('__V__', h.digest('hex').slice(0, 12)).replace('__FILES__', JSON.stringify(['./', ...files]))); console.log(files.length + ' website files');
