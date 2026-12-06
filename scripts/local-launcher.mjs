import { setTimeout as delay } from 'node:timers/promises';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, execFileSync } from 'node:child_process';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const runtime = path.join(root, '.runtime');
fs.mkdirSync(runtime, { recursive: true });
const manifest = path.join(runtime, 'services.json');
const mode = process.argv[2] ?? 'start';
const options = { encoding: 'utf8', windowsHide: true };
function identity(pid) {
  if (!Number.isInteger(pid) || pid <= 0) throw Error('Invalid process identifier');
  const command =
    '$p=Get-CimInstance Win32_Process -Filter "ProcessId = ' +
    pid +
    '";if($p){@{pid=$p.ProcessId;started=$p.CreationDate.ToUniversalTime().ToString("o");command=$p.CommandLine}|ConvertTo-Json -Compress}';
  const result = execFileSync(
    'powershell.exe',
    ['-NoProfile', '-Command', command],
    options,
  ).trim();
  return result ? JSON.parse(result) : null;
}
let records = [];
if (fs.existsSync(manifest)) {
  const stored = JSON.parse(fs.readFileSync(manifest, 'utf8'));
  records = Array.isArray(stored) ? stored : [stored];
}
if (mode === 'stop') {
  const remaining = [];
  for (const record of records) {
    const current = identity(record.pid);
    if (!current) continue;
    if (
      Date.parse(current.started) !== Date.parse(record.started) ||
      !current.command.includes(record.script)
    ) {
      console.warn('Process identity differs; leaving ' + record.name + ' unchanged.');
      remaining.push(record);
      continue;
    }
    execFileSync('taskkill.exe', ['/PID', String(record.pid), '/T', '/F'], options);
    console.log('Stopped Xerebrae ' + record.name);
  }
  if (remaining.length) fs.writeFileSync(manifest, JSON.stringify(remaining, null, 2));
  else if (fs.existsSync(manifest)) fs.unlinkSync(manifest);
} else if (mode === 'start') {
  const services = [
    {
      name: 'preview',
      port: 4173,
      script: 'node_modules/vite/bin/vite.js',
      args: ['preview', '--host', '127.0.0.1', '--port', '4173'],
      url: 'http://127.0.0.1:4173/xerebrae-frontiers/',
    },
    {
      name: 'worker',
      port: 8787,
      script: 'node_modules/wrangler/bin/wrangler.js',
      args: ['dev', '--local', '--ip', '127.0.0.1', '--port', '8787'],
      url: 'http://127.0.0.1:8787/api/status',
    },
  ];
  if (!fs.existsSync(path.join(root, 'dist/index.html')))
    throw Error('Run npm ci and npm run build first.');
  for (const service of services) {
    const healthy = async () => {
      try {
        const r = await fetch(service.url, {
          headers: { Origin: 'http://127.0.0.1:4173' },
          signal: AbortSignal.timeout(1500),
        });
        if (!r.ok) return false;
        return service.name === 'preview'
          ? (await r.text()).includes('XEREBRAE')
          : (await r.json()).mode === 'live';
      } catch {
        return false;
      }
    };
    if (await healthy()) {
      console.log('Xerebrae ' + service.name + ' is already running.');
      continue;
    }
    const script = path.join(root, service.script);
    if (!fs.existsSync(script)) throw Error('Run npm ci first.');
    const out = fs.openSync(path.join(runtime, service.name + '.log'), 'a'),
      err = fs.openSync(path.join(runtime, service.name + '-error.log'), 'a');
    const child = spawn(process.execPath, [script, ...service.args], {
      cwd: root,
      detached: true,
      windowsHide: true,
      stdio: ['ignore', out, err],
      env: { ...process.env, WRANGLER_SEND_METRICS: 'false' },
    });
    child.unref();
    fs.closeSync(out);
    fs.closeSync(err);
    const current = identity(child.pid);
    if (!current) throw Error(service.name + ' did not start; inspect .runtime logs.');
    records = records.filter((r) => r.name !== service.name);
    records.push({ name: service.name, pid: child.pid, started: current.started, script });
    fs.writeFileSync(manifest, JSON.stringify(records, null, 2));
    let ready = false;
    for (let i = 0; i < 40; i++) {
      if (await healthy()) {
        ready = true;
        break;
      }
      await delay(500);
    }
    if (!ready)
      throw Error(
        service.name +
          ' did not become ready; inspect .runtime logs. Existing listeners are never killed.',
      );
  }
  const url = 'http://127.0.0.1:4173/xerebrae-frontiers/';
  console.log(url);
  if (!process.argv.includes('--no-browser'))
    execFileSync(
      'powershell.exe',
      ['-NoProfile', '-Command', "Start-Process '" + url + "'"],
      options,
    );
} else throw Error('Use start or stop.');
