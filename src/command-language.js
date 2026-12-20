/**
 * MercySoul Dominion Command Language v1.
 *
 * Aliases are ergonomic intent markers, not credentials or permission grants.
 * They may shape routing and execution posture, but never authorize writes.
 */

const DEFINITIONS = Object.freeze([
  {
    token: '44ms16',
    pattern: /\b44ms16\b/gi,
    mode: 'master',
    directive: 'Use high initiative: inspect MercySoul, identify the highest-value safe work, build missing components, test, verify, and report approvals.',
  },
  {
    token: 'MERCY, CARRY THIS.',
    pattern: /\bMERCY\s*,\s*CARRY\s+THIS\s*\.?/gi,
    mode: 'workload-relief',
    directive: 'Reduce the user\'s workload: organize the task, complete safe authorized steps, and surface only genuine decisions or approvals.',
  },
  {
    token: 'SOULSOFT',
    pattern: /\bSOULSOFT\b/gi,
    mode: 'low-friction',
    directive: 'Prefer simple, phone-first, low-cost or zero-cost, reversible solutions; minimize manual effort.',
  },
  {
    token: 'FULLDOMINION',
    pattern: /\bFULLDOMINION\b/gi,
    mode: 'ecosystem-audit',
    directive: 'Inspect the GitHub repository, branches, pull requests, issues and CI workflows; inspect Vercel projects, deployments and domains; inspect Supabase projects, tables, migrations and database health.',
  },
  {
    token: 'JUSTDOIT',
    pattern: /\bJUSTDOIT\b/gi,
    mode: 'high-initiative',
    directive: 'Proceed proactively with safe, reversible, authorized work; never bypass explicit approval, authentication, safety checks or verification.',
  },
]);

export function interpretDominionCommand(value) {
  const original = typeof value === 'string' ? value.trim() : '';
  const recognized = [];
  const modes = [];
  let remaining = original;

  for (const definition of DEFINITIONS) {
    if (definition.pattern.test(original)) {
      recognized.push(definition.token);
      modes.push(definition.mode);
      remaining = remaining.replace(definition.pattern, ' ');
    }
    definition.pattern.lastIndex = 0;
  }

  const userInstruction = remaining
    .replace(/[+|;,]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const directives = DEFINITIONS
    .filter(definition => recognized.includes(definition.token))
    .map(definition => definition.directive);

  const routingText = [userInstruction, ...directives].filter(Boolean).join(' ').trim() || original;

  return Object.freeze({
    original,
    recognized: Object.freeze(recognized),
    modes: Object.freeze(modes),
    mode: modes.includes('master') ? 'master' : modes[0] || 'standard',
    routingText,
    executionPolicy: Object.freeze({
      aliasGrantsAuthority: false,
      implicitWriteAuthorization: false,
      explicitApprovalStillRequired: true,
      executeFlagRequiredForExecution: true,
    }),
  });
}
