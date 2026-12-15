/* The invalid prop combinations and banned uses a contract lists in `notAllowed`. Every entry cites where the
   fact is already stated (a prop's own description, or a gate check that fails it), so the list cannot invent rules. */
import { gateCheckProblem } from './rule-strength.mjs';

export function notAllowedProblems(contract, root) {
  const list = contract.notAllowed;
  if (list === undefined) return [];
  if (!Array.isArray(list) || !list.length) return ['notAllowed is a non-empty array, or absent'];
  const propNames = new Set((contract.props || []).map(p => p.name));
  const problems = [];
  list.forEach((entry, i) => {
    const at = `notAllowed[${i}]`;
    for (const key of ['combination', 'why'])
      if (typeof entry?.[key] !== 'string' || !entry[key].trim()) problems.push(`${at}: needs a ${key} string`);
    if (entry?.instead !== undefined && (typeof entry.instead !== 'string' || !entry.instead.trim())) problems.push(`${at}: instead is a string when present`);
    if (!Array.isArray(entry?.source) || !entry.source.length) { problems.push(`${at}: source names where the fact is stated (props.<name> or <tool>:<check-id>)`); return; }
    for (const source of entry.source) {
      if (String(source).startsWith('props.')) {
        if (!propNames.has(source.slice(6))) problems.push(`${at}: source "${source}" is not a prop of this contract`);
      } else {
        const problem = gateCheckProblem(source, root);
        if (problem) problems.push(`${at}: ${problem}`);
      }
    }
  });
  return problems;
}

export function notAllowedHtml(contract, esc, mdInline, { tag = 'h2', id = 'not-allowed' } = {}) {
  const list = contract.notAllowed || [];
  if (!list.length) return '';
  const rows = list.map(e => `<tr><td>${mdInline(e.combination)}</td><td>${mdInline(e.why)}</td><td>${e.instead ? mdInline(e.instead) : '—'}</td><td>${e.source.map(s => `<span class="ref">${esc(s)}</span>`).join(' ')}</td></tr>`).join('');
  return `<${tag}${id ? ` id="${id}"` : ''}>Not allowed</${tag}>
  <p class="body">Combinations and uses this component does not support. Each one is stated in a prop description or failed by a gate check (the source column).</p>
  <div class="tbl-wrap"><table class="doc-table"><thead><tr><th>Not allowed</th><th>Why</th><th>Instead</th><th>Source</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

export function notAllowedMd(contract, hashes = '##') {
  const list = contract.notAllowed || [];
  if (!list.length) return '';
  return `\n${hashes} Not allowed\n${list.map(e => `- ${e.combination}: ${e.why}${e.instead ? ` Instead: ${e.instead}.` : ''} (${e.source.join(', ')})`).join('\n')}\n`;
}

export const notAllowedLlmsLine = (contract) => (contract.notAllowed || []).length
  ? `\n  Not allowed: ${contract.notAllowed.map(e => e.combination).join('; ')}`
  : '';
