import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const assets = [
  './',
  './index.html',
  './mark.svg',
  './data/snapshot.json',
  './data/auger.json',
  './data/pending-reports.json',
  ...fs
    .readdirSync('dist/assets')
    .filter((n) => /\.(js|css|woff2)$/.test(n))
    .map((n) => './assets/' + n),
];
const version = crypto
  .createHash('sha256')
  .update(JSON.stringify(assets) + fs.readFileSync('dist/index.html', 'utf8'))
  .digest('hex')
  .slice(0, 12);
const sw = `const CACHE='xerebrae-${version}';const ASSETS=${JSON.stringify(assets)};self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('xerebrae-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(new URL('./',self.location.href).pathname))return;if(u.pathname.endsWith('snapshot.json')){e.respondWith(fetch(e.request).then(r=>{if(!r.ok)throw Error('snapshot unavailable');const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r}).catch(()=>caches.match(e.request,{ignoreVary:true})));return}e.respondWith(caches.match(e.request,{ignoreVary:true}).then(cached=>cached||fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r})))})`;
fs.writeFileSync('dist/sw.js', sw);
const credits = {
  generatedAt: new Date().toISOString(),
  graphics:
    'Original SVG quantitative plots and labeled conceptual mirror diagram; no third-party photos',
  fonts: [
    { name: 'Inter', license: 'SIL OFL 1.1', package: '@fontsource/inter' },
    { name: 'IBM Plex Mono', license: 'SIL OFL 1.1', package: '@fontsource/ibm-plex-mono' },
  ],
};
fs.writeFileSync('dist/asset-credits.json', JSON.stringify(credits, null, 2));
fs.mkdirSync('licenses', { recursive: true });
for (const pkg of [
  'react',
  'react-dom',
  'zod',
  'katex',
  'fast-xml-parser',
  '@fontsource/inter',
  '@fontsource/ibm-plex-mono',
]) {
  const dir = path.join('node_modules', pkg);
  const license = fs.readdirSync(dir).find((n) => /^licen[sc]e/i.test(n));
  if (license)
    fs.copyFileSync(
      path.join(dir, license),
      path.join('licenses', pkg.replaceAll('/', '-') + '-LICENSE.txt'),
    );
}
fs.cpSync('licenses', 'dist/licenses', { recursive: true });
console.log('Offline precache prepared:', assets.length, 'files; version', version);

const lock = JSON.parse(fs.readFileSync('package-lock.json', 'utf8'));
const notices = [];
for (const [location, meta] of Object.entries(lock.packages)) {
  if (!location.startsWith('node_modules/') || meta.dev) continue;
  const file = fs.readdirSync(location).find((n) => /^licen[sc]e/i.test(n));
  const name = location.slice(13);
  const noticeName = name.replaceAll('/', '-') + '-LICENSE.txt';
  const notice = file || fs.existsSync(path.join('licenses', noticeName)) ? noticeName : null;
  if (file) fs.copyFileSync(path.join(location, file), path.join('licenses', notice));
  notices.push({
    package: name,
    version: meta.version,
    license: meta.license ?? 'See package/source',
    notice,
  });
}
fs.writeFileSync('licenses/manifest.json', JSON.stringify(notices, null, 2));
fs.cpSync('licenses', 'dist/licenses', { recursive: true });
