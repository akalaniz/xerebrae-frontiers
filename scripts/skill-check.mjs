import fs from 'node:fs';
import assert from 'node:assert/strict';
for (const name of [
  'scientific-source-review',
  'dashboard-design',
  'source-adapter',
  'release-qa',
]) {
  const file = '.agents/skills/' + name + '/SKILL.md';
  const text = fs.readFileSync(file, 'utf8');
  assert.match(text, /^---\r?\nname: [a-z0-9-]+\r?\ndescription: .+\r?\n---/);
  assert(
    text.includes('Acceptance') ||
      text.includes('acceptance') ||
      text.includes('Test ') ||
      text.includes('tests'),
  );
  console.log(file + ': frontmatter and procedural checks pass');
}
console.log(
  'Built-in Python quick_validate was unavailable because PyYAML is not installed; these are limited explicit local checks, not that validator.',
);
