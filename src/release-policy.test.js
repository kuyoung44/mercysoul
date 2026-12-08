import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const workflow = fs.readFileSync(new URL('../.github/workflows/revolution-deploy.yml', import.meta.url), 'utf8');

test('production deployment requires manual dispatch, explicit confirmation, and main branch', () => {
  assert.match(workflow, /workflow_dispatch:/);
  assert.match(workflow, /confirm_production:[\s\S]*type: boolean[\s\S]*default: false/);
  assert.match(workflow, /if: github\.event_name == 'workflow_dispatch'[\s\S]*github\.ref == 'refs\/heads\/main'/);
  assert.match(workflow, /github\.event\.inputs\.confirm_production == 'true'[\s\S]*env\.VERCEL_TOKEN != ''/);
});

test('deployment is gated on successful security and test jobs', () => {
  assert.match(workflow, /needs: \[security, test\]/);
  assert.match(workflow, /needs\.security\.result == 'success'[\s\S]*needs\.test\.result == 'success'/);
});

test('deployment credentials are not referenced in job-level conditions or command text', () => {
  const deployJob = workflow.split('  deploy:')[1] || '';
  const jobCondition = deployJob.split('    env:')[0] || '';
  assert.doesNotMatch(jobCondition, /secrets\./);
  assert.match(deployJob, /VERCEL_TOKEN: \$\{\{ secrets\.VERCEL_TOKEN \}\}/);
  assert.match(deployJob, /if: github\.event\.inputs\.confirm_production == 'true' && env\.VERCEL_TOKEN != ''/);
  assert.match(deployJob, /if: github\.event\.inputs\.confirm_production != 'true' \|\| env\.VERCEL_TOKEN == ''/);
  assert.match(deployJob, /--token "\$VERCEL_TOKEN"/);
});
