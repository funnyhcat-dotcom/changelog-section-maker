import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

test('CLI emits valid JSON', () => {
  const r = spawnSync(process.execPath, ['bin/changelog-section-maker.js', '--file', 'examples/commits.txt', '--version', '1.3.0', '--format', 'json'], { encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.equal(JSON.parse(r.stdout).version, '1.3.0');
});

test('CLI writes changelog file', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'changelog-'));
  const file = path.join(dir, 'CHANGELOG.md');
  writeFileSync(file, '# Changelog\n');
  const r = spawnSync(process.execPath, [path.resolve('bin/changelog-section-maker.js'), '--file', 'examples/commits.txt', '--version', '1.3.0', '--write', file], { encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.match(readFileSync(file, 'utf8'), /## 1\.3\.0/);
});
