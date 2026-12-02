import test from 'node:test';
import assert from 'node:assert/strict';
import { mercysoulBotStatus, runMercySoulBot } from './mercysoul-bot.js';

test('blocks consequential send requests before invoking a model provider', async () => {
  const result = await runMercySoulBot({
    message: 'Please send this email to the customer confirming the order.',
    sessionId: 'automation-test-send-email',
  });

  assert.equal(result.ok, true);
  assert.match(result.reply, /cannot send email/i);
  assert.match(result.reply, /No action has been taken/i);
  assert.equal(result.automation.status, 'approval-required');
  assert.equal(result.automation.requiresApproval, true);
  assert.equal(result.automation.executionPerformed, false);
  assert.equal(result.automation.externalMutation, false);
  assert.equal(result.plan.executionAllowed, false);
});

test('returns a review recommendation for a sales enquiry', async () => {
  const result = await runMercySoulBot({
    message: 'What is the price for a website?',
    sessionId: 'automation-test-sales-review',
  });

  assert.equal(result.ok, true);
  assert.equal(result.automation.status, 'review-recommended');
  assert.equal(result.automation.humanReviewRecommended, true);
  assert.equal(result.automation.executionPerformed, false);
  assert.equal(result.automation.externalMutation, false);
});

test('exposes the automation engine capability and its disabled execution mode', () => {
  const status = mercysoulBotStatus();
  assert.equal(status.automation.version, '2.0.0');
  assert.equal(status.automation.executionEnabled, false);
  assert.equal(status.automation.externalMutation, false);
});
