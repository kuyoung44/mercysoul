import express from 'express';
import { buildTaskBrief, redactSecrets, validateTaskBrief } from './task.js';

const router = express.Router();
const jsonHeaders = { Accept: 'application/vnd.github+json', 'Content-Type': 'application/json', 'X-GitHub-Api-Version': '2022-11-28' };
const allowedRepositories = () => String(process.env.COMMAND_BRIDGE_ALLOWED_REPOSITORIES || 'kuyoung44/mercysoul').split(',').map((value) => value.trim()).filter(Boolean);

function authorized(req) {
  const expected = String(process.env.ADMIN_API_TOKEN || '').trim();
  const supplied = String(req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  return Boolean(expected && supplied && supplied === expected);
}

async function githubJson(url, options = {}) {
  const token = String(process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '').trim();
  if (!token) throw new Error('GitHub integration is not configured.');
  const response = await fetch(url, { ...options, headers: { ...jsonHeaders, Authorization: 'Bearer ' + token, ...(options.headers || {}) } });
  const body = await response.text();
  let data = {};
  try { data = body ? JSON.parse(body) : {}; } catch { data = {}; }
  if (!response.ok) throw new Error('GitHub request failed with status ' + response.status + '.');
  return data;
}

router.get('/command-bridge/status', (_req, res) => {
  res.json({ ok: true, bridge: { enabled: true, version: '0.1.0', defaultMode: 'dry-run', allowedRepositories: allowedRepositories(), writesRequireAdminApproval: true, copilotRouting: 'manual_required', mergeEnabled: false, deploymentEnabled: false } });
});

router.post('/command-bridge/plan', (req, res) => {
  try {
    const task = buildTaskBrief({ command: req.body?.command, repository: req.body?.repository });
    const validation = validateTaskBrief(task);
    res.status(task.status === 'held' ? 202 : 200).json({ ok: validation.valid, dryRun: true, task, validation, executionPerformed: false });
  } catch (error) {
    res.status(400).json({ ok: false, error: error.message });
  }
});

router.post('/command-bridge/tasks', async (req, res) => {
  try {
    const task = buildTaskBrief({ command: req.body?.command, repository: req.body?.repository });
    const validation = validateTaskBrief(task);
    if (!validation.valid) return res.status(400).json({ ok: false, error: 'Task brief validation failed.', validation });
    if (task.status === 'held') return res.status(423).json({ ok: false, task, executionPerformed: false });
    if (req.body?.createIssue !== true) return res.status(200).json({ ok: true, dryRun: true, task, executionPerformed: false });
    if (!authorized(req)) return res.status(403).json({ ok: false, error: 'Owner authorization is required. No GitHub write was performed.' });
    if (!allowedRepositories().includes(task.repository)) return res.status(403).json({ ok: false, error: 'Target repository is not allowlisted.' });

    const parts = task.repository.split('/');
    const owner = parts[0];
    const repo = parts[1];
    const issueBody = [
      '## MercySoul Command Bridge task',
      '',
      '**Request:** ' + redactSecrets(task.request),
      '**Branch:** ' + task.branch,
      '**Status:** Awaiting implementation on the isolated feature branch.',
      '',
      '### Scope',
      task.scope,
      '',
      '### Constraints',
      ...task.constraints.map((item) => '- ' + item),
      '',
      '### Acceptance criteria',
      ...task.acceptanceCriteria.map((item) => '- [ ] ' + item),
      '',
      '### Files likely affected',
      ...task.filesLikelyAffected.map((item) => '- ' + item),
      '',
      '### Risks',
      ...task.risks.map((item) => '- ' + item),
      '',
      '### Test plan',
      ...task.testPlan.map((item) => '- ' + item),
      '',
      'Copilot coding-agent assignment is not assumed; check repository/account availability and assign manually if enabled.',
      'No merge, deployment, secret, permission, billing, or production-data action is authorized by this issue.',
    ].join('\n');

    const repositoryInfo = await githubJson('https://api.github.com/repos/' + owner + '/' + repo);
    const defaultBranch = repositoryInfo.default_branch || 'main';
    const baseRef = await githubJson('https://api.github.com/repos/' + owner + '/' + repo + '/git/ref/heads/' + encodeURIComponent(defaultBranch));

    const issue = await githubJson('https://api.github.com/repos/' + owner + '/' + repo + '/issues', {
      method: 'POST',
      body: JSON.stringify({ title: '[Command Bridge] ' + task.request.slice(0, 80), body: issueBody, labels: ['enhancement'] }),
    });
    task.issueUrl = issue.html_url || null;
    task.issueNumber = issue.number || null;
    task.status = 'issue_created';
    task.approvalState = 'issue_created_implementation_not_approved';
    try {
      await githubJson('https://api.github.com/repos/' + owner + '/' + repo + '/git/refs', {
        method: 'POST',
        body: JSON.stringify({ ref: 'refs/heads/' + task.branch, sha: baseRef.object.sha }),
      });
      task.branchCreated = true;
    } catch (_branchError) {
      task.branchCreated = false;
      task.branchStatus = 'creation_failed_or_branch_exists';
    }
    res.status(201).json({ ok: true, dryRun: false, task, executionPerformed: false, next: task.branchCreated ? 'The isolated branch exists. Assign Copilot manually only if enabled; implementation and draft PR still require review.' : 'Issue exists, but branch creation needs owner inspection before retrying.' });
  } catch (error) {
    res.status(502).json({ ok: false, error: error.message || 'Unable to create GitHub task.' });
  }
});

export default router;
