import { execFileSync } from 'node:child_process';

export function parseCommit(line) {
  const raw = String(line || '').trim();
  const hashMatch = raw.match(/^([a-f0-9]{7,40})\s+(.+)$/i);
  const hash = hashMatch ? hashMatch[1] : null;
  const msg = hashMatch ? hashMatch[2] : raw;
  const breakingFooter = /BREAKING[ -]CHANGE:/i.test(msg);
  const m = msg.match(/^(\w+)(?:\(([^)]+)\))?(!)?:\s*(.+)$/);
  if (!m) return { raw, hash, type: 'other', scope: null, breaking: breakingFooter, subject: msg };
  return { raw, hash, type: m[1], scope: m[2] || null, breaking: Boolean(m[3]) || breakingFooter, subject: m[4] };
}

export function parseCommits(text) {
  return String(text || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean).map(parseCommit);
}

export function groupCommits(commits) {
  const groups = {
    breaking: [], added: [], fixed: [], changed: [], docs: [], chores: [], other: []
  };
  for (const c of commits) {
    if (c.breaking) groups.breaking.push(c);
    else if (c.type === 'feat') groups.added.push(c);
    else if (['fix', 'perf', 'revert'].includes(c.type)) groups.fixed.push(c);
    else if (['refactor', 'style'].includes(c.type)) groups.changed.push(c);
    else if (c.type === 'docs') groups.docs.push(c);
    else if (['chore', 'test', 'build', 'ci'].includes(c.type)) groups.chores.push(c);
    else groups.other.push(c);
  }
  return groups;
}

export function makeChangelog(textOrCommits, options = {}) {
  const commits = Array.isArray(textOrCommits) ? textOrCommits.map(c => typeof c === 'string' ? parseCommit(c) : c) : parseCommits(textOrCommits);
  const groups = groupCommits(commits);
  const version = options.version || 'Unreleased';
  const date = options.date || new Date().toISOString().slice(0, 10);
  return { version, date, commits, groups, summary: Object.fromEntries(Object.entries(groups).map(([k, v]) => [k, v.length])) };
}

export function readGitCommits(range = 'HEAD~20..HEAD') {
  return execFileSync('git', ['log', '--pretty=%h %s', range], { encoding: 'utf8' });
}

function bullet(c, withHash = true) {
  const scope = c.scope ? `**${c.scope}:** ` : '';
  const hash = withHash && c.hash ? ` (${c.hash})` : '';
  return `- ${scope}${c.subject}${hash}`;
}

export function formatChangelog(result, format = 'markdown') {
  if (format === 'json') return `${JSON.stringify(result, null, 2)}\n`;
  if (format === 'text') {
    const lines = [`${result.version} - ${result.date}`];
    for (const [name, items] of Object.entries(result.groups)) if (items.length) lines.push(`${name}: ${items.length}`);
    return `${lines.join('\n')}\n`;
  }
  const titles = { breaking: 'Breaking Changes', added: 'Added', fixed: 'Fixed', changed: 'Changed', docs: 'Documentation', chores: 'Maintenance', other: 'Other' };
  const lines = [`## ${result.version} - ${result.date}`];
  for (const [key, title] of Object.entries(titles)) {
    const items = result.groups[key] || [];
    if (!items.length) continue;
    lines.push('', `### ${title}`, '', ...items.map(c => bullet(c)));
  }
  if (lines.length === 1) lines.push('', '- No notable changes.');
  return `${lines.join('\n')}\n`;
}

export function injectChangelog(existing, section) {
  if (!existing.trim()) return `# Changelog\n\n${section}`;
  const lines = existing.split(/\r?\n/);
  const title = lines.findIndex(l => /^#\s+Changelog/i.test(l));
  if (title >= 0) {
    lines.splice(title + 1, 0, '', section.trim());
    return lines.join('\n').replace(/\n{3,}/g, '\n\n') + '\n';
  }
  return `# Changelog\n\n${section.trim()}\n\n${existing.trim()}\n`;
}
