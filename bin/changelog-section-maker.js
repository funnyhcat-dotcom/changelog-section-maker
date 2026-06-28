#!/usr/bin/env node
import fs from 'node:fs';
import { makeChangelog, readGitCommits, formatChangelog, injectChangelog } from '../src/index.js';

function help() {
  return `changelog-section-maker\n\nGenerate a clean changelog section from commit messages.\n\nUsage:\n  changelog-section-maker [options]\n  changelog-section [options]\n\nOptions:\n  --file <file>                  Read commit messages from file\n  --commits <text>               Commit messages separated by newlines or |\n  --git-range <range>            Read git log from range (default: HEAD~20..HEAD)\n  --version <version>            Changelog version title (default: Unreleased)\n  --date <yyyy-mm-dd>            Changelog date (default: today)\n  --format <markdown|json|text>  Output format (default: markdown)\n  --write <CHANGELOG.md>         Insert generated section after # Changelog\n  -h, --help                     Show help\n\nExamples:\n  changelog-section --file commits.txt --version 1.3.0\n  changelog-section --git-range v1.2.0..HEAD --version 1.3.0 --write CHANGELOG.md\n`;
}
const args = process.argv.slice(2);
if (args.includes('-h') || args.includes('--help')) { process.stdout.write(help()); process.exit(0); }
let file = null, commits = null, gitRange = null, version = 'Unreleased', date = null, format = 'markdown', write = null;
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--file') file = args[++i];
  else if (a === '--commits') commits = (args[++i] || '').replace(/\|/g, '\n');
  else if (a === '--git-range') gitRange = args[++i] || 'HEAD~20..HEAD';
  else if (a === '--version') version = args[++i] || version;
  else if (a === '--date') date = args[++i];
  else if (a === '--format') format = args[++i] || format;
  else if (a === '--write') write = args[++i] || 'CHANGELOG.md';
  else { console.error(`Unknown option: ${a}`); process.exit(2); }
}
if (!['markdown', 'json', 'text'].includes(format)) { console.error('Invalid --format'); process.exit(2); }
try {
  const text = file ? fs.readFileSync(file, 'utf8') : commits != null ? commits : readGitCommits(gitRange || 'HEAD~20..HEAD');
  const result = makeChangelog(text, { version, date });
  const section = formatChangelog(result, 'markdown');
  if (write) {
    const before = fs.existsSync(write) ? fs.readFileSync(write, 'utf8') : '# Changelog\n';
    fs.writeFileSync(write, injectChangelog(before, section));
    process.stdout.write(`Updated ${write}\n`);
  } else {
    process.stdout.write(formatChangelog(result, format));
  }
} catch (err) {
  console.error(`changelog-section-maker: ${err.message}`);
  process.exit(1);
}
