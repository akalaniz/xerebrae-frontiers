import fs from 'node:fs';
import path from 'node:path';
const bad = [];
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(js|json|html|css)$/.test(p)) {
      const s = fs.readFileSync(p, 'utf8');
      if (
        /gh[pousr]_[A-Za-z0-9]{30,}|AKIA[A-Z0-9]{16}|-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/.test(
          s,
        )
      )
        bad.push(p);
    }
  }
}
walk('dist');
if (bad.length) throw Error('Potential secret in: ' + bad.join(', '));
console.log(
  'Generated asset scan: no recognized token/private-key patterns. Not a proof against all secret formats.',
);
