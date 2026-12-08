import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const workflow = fs.readFileSync(new URL('../.github/workflows/revolution-deploy.yml', import.meta.url), 'utf8');

test('production deployment requires manual dispatch on main', () => {
  assert.match(workflow, /workflow_dispatch:/);
  assert.match(workflow, /confirm_production:[\s\S]*type: string[\s\S]*default: "NO"/);
  assert.match(workflow, /github\.event_name == 'workflow_dispatch'[\s\S]*github\.ref == 'refs\/heads\/main'/);
});

test('deployment is gated on successful security and test jobs', () => {
  assert.match(workflow, /needs: \[security, test\]/);
  assert.match(workflow, /needs\.security\.result == 'success'[\s\S]*needs\.test\.result == 'success'/);
});

test('production deploy requires exact DEPLOY confirmation and a configured token', () => {
  const deployJob = workflow.split('  deploy:')[1] || '';
  const jobCondition = deployJob.split('    steps:')[0] || '';
  assert.doesNotMatch(jobCondition, /secrets\./);
  assert.match(deployJob, /CONFIRM_PRODUCTION: \$\{\{ github\.event\.inputs\.confirm_production \}\}/);
  assert.match(deployJob, /VERCEL_TOKEN: \$\{\{ secrets\.VERCEL_TOKEN \}\}/);
  assert.match(deployJob, /CONFIRM_PRODUCTION" != "DEPLOY"/);
  assert.match(deployJob, /-z "\$VERCEL_TOKEN"/);
  assert.match(deployJob, /--token "\$VERCEL_TOKEN"/);
});
