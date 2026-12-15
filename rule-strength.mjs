/* How strong each guideline rule is and what checks it, read from the `level`, `checkedBy` and `checks`
   fields of every rule in guidelines/*.json. generate.mjs renders the labels; standards.mjs gates the fields. */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export const RULE_LEVELS = ['must', 'must-not', 'should', 'should-not'];
export const RULE_CHECKED_BY = ['automated', 'manual'];

const LEVEL_LABEL = { must: 'MUST', 'must-not': 'MUST NOT', should: 'SHOULD', 'should-not': 'SHOULD NOT' };

export const RULE_STRENGTH_LEGEND = 'MUST and MUST NOT are hard rules: a breach is a defect. SHOULD and SHOULD NOT are strong defaults: depart from one only with a stated reason. Automated means a named gate check fails a breach of the rule\'s headline; manual means a reviewer or the anti-slop judge checks it.';

const CHECK_SOURCES = {
  'screen-lint': (root) => [
    'screen-lint.mjs',
    ...readdirSync(join(root, 'lib')).filter(f => /^(screen-lint.*|overlay-clip|focus-ring-clip)\.js$/.test(f)).map(f => `lib/${f}`),
  ],
  'state-check': () => ['state-check.mjs'],
  standards: () => ['standards.mjs'],
  qa: () => ['qa.mjs'],
};

export const ruleLevelLabel = (rule) => LEVEL_LABEL[rule.level] || '';

export function ruleStrengthText(rule) {
  const label = ruleLevelLabel(rule);
  if (!label) return '';
  return rule.checkedBy === 'automated' ? `${label} · automated: ${(rule.checks || []).join(', ')}` : `${label} · manual`;
}

export function ruleStrengthMd(rule) {
  const text = ruleStrengthText(rule);
  return text ? `**[${text}]** ` : '';
}

export function ruleStrengthHtml(rule, esc) {
  const label = ruleLevelLabel(rule);
  if (!label) return '';
  const how = rule.checkedBy === 'automated'
    ? `<span class="rule-check" title="${esc((rule.checks || []).join(', '))}">automated</span>`
    : '<span class="rule-check">manual</span>';
  return `<span class="rule-level rule-level--${esc(rule.level)}">${label}</span>${how}`;
}

export const RULE_STRENGTH_CSS = `
  .rule-level{display:inline-block;font-size:11px;line-height:16px;font-weight:var(--aha-weight-semibold);letter-spacing:.02em;white-space:nowrap;border-radius:4px;padding:1px 6px;margin:0 6px 4px 0;background:var(--aha-bg-container-secondary);color:var(--aha-text-default)}
  .rule-level--must,.rule-level--must-not{background:var(--aha-text-default);color:var(--aha-white)}
  .rule-check{display:inline-block;font-size:11px;line-height:16px;color:var(--aha-text-secondary);white-space:nowrap}`;

export function ruleStrengthSummary(rules) {
  const list = rules || [];
  const hard = list.filter(r => r.level === 'must' || r.level === 'must-not').length;
  const automated = list.filter(r => r.checkedBy === 'automated').length;
  return `${hard} MUST or MUST NOT, ${list.length - hard} SHOULD or SHOULD NOT; ${automated} checked by a gate`;
}

const checkSourceCache = new Map();
function checkSourceText(root, tool) {
  if (!checkSourceCache.has(tool)) {
    const files = CHECK_SOURCES[tool] ? CHECK_SOURCES[tool](root) : [];
    checkSourceCache.set(tool, files.filter(f => existsSync(join(root, f))).map(f => readFileSync(join(root, f), 'utf8')).join('\n'));
  }
  return checkSourceCache.get(tool);
}

export function gateCheckProblem(check, root) {
  const [tool, id] = String(check).split(':');
  if (!CHECK_SOURCES[tool] || !id) return `check "${check}" is not <tool>:<id> with tool one of ${Object.keys(CHECK_SOURCES).join(', ')}`;
  const quoted = new RegExp(`['"\\[]${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"\\]]`);
  return quoted.test(checkSourceText(root, tool)) ? '' : `check "${check}": no rule id "${id}" in the ${tool} source`;
}

export function ruleStrengthProblems(rule, root) {
  const problems = [];
  if (!RULE_LEVELS.includes(rule.level)) problems.push(`level must be one of ${RULE_LEVELS.join(', ')}`);
  if (!RULE_CHECKED_BY.includes(rule.checkedBy)) problems.push(`checkedBy must be one of ${RULE_CHECKED_BY.join(', ')}`);
  if (rule.checkedBy === 'automated') {
    if (!Array.isArray(rule.checks) || !rule.checks.length) problems.push('an automated rule names its gate checks: checks: ["screen-lint:<rule-id>"]');
    for (const check of rule.checks || []) {
      const problem = gateCheckProblem(check, root);
      if (problem) problems.push(problem);
    }
  } else if (rule.checks) {
    problems.push('a manual rule names no checks: drop checks, or set checkedBy to automated');
  }
  return problems;
}
