import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCommit, parseCommits, groupCommits, makeChangelog, formatChangelog, injectChangelog } from '../src/index.js';

test('parses hashes and conventional commits', () => {
  const c = parseCommit('abc1234 feat(api)!: change auth');
  assert.equal(c.hash, 'abc1234');
  assert.equal(c.type, 'feat');
  assert.equal(c.scope, 'api');
  assert.equal(c.breaking, true);
});

test('groups commits', () => {
  const groups = groupCommits(parseCommits('feat: add\nfix: bug\ndocs: readme\nchore: deps'));
  assert.equal(groups.added.length, 1);
  assert.equal(groups.fixed.length, 1);
  assert.equal(groups.docs.length, 1);
  assert.equal(groups.chores.length, 1);
});

test('makes changelog summary', () => {
  const r = makeChangelog('feat!: break\nfix: bug', { version: '2.0.0', date: '2026-01-01' });
  assert.equal(r.summary.breaking, 1);
  assert.equal(r.summary.fixed, 1);
});

test('formats markdown json text', () => {
  const r = makeChangelog('feat: add', { version: '1.0.0', date: '2026-01-01' });
  assert.match(formatChangelog(r, 'markdown'), /### Added/);
  assert.match(formatChangelog(r, 'text'), /added: 1/);
  assert.doesNotThrow(() => JSON.parse(formatChangelog(r, 'json')));
});

test('injects changelog after title', () => {
  const out = injectChangelog('# Changelog\n\nOld', '## 1.0.0\n- New');
  assert.match(out, /# Changelog\n\n## 1\.0\.0/);
});
