import test from 'node:test';
import assert from 'node:assert/strict';
import {
  automationResponseStatus,
  buildAutomationResponse,
  createAutomationPlan,
} from './response-engine.js';

test('classifies a basic information request as safe to present', () => {
  const result = buildAutomationResponse({ message: 'What is MercySoul Vision Brain?' });
  assert.equal(result.intent, 'information');
  assert.equal(result.status, 'draft-ready');
  assert.equal(result.executionPerformed, false);
  assert.equal(result.externalMutation, false);
});

test('caller-supplied intent cannot downgrade message risk', () => {
  const result = buildAutomationResponse({ message: 'What is the price for a website?', intent: 'general' });
  assert.equal(result.intent, 'general');
  assert.equal(result.status, 'review-recommended');
});

test('caller-supplied safe action cannot downgrade a detected send request', () => {
  const result = buildAutomationResponse({
    message: 'Please send this email to the customer',
    requestedAction: 'read',
  });
  assert.equal(result.requestedAction, 'send_email');
  assert.equal(result.status, 'approval-required');
  assert.equal(result.requiresApproval, true);
});

test('routes a sales enquiry for human review', () => {
  const result = buildAutomationResponse({ message: 'What is the price for a website?' });
  assert.equal(result.intent, 'sales_enquiry');
  assert.equal(result.status, 'review-recommended');
  assert.equal(result.humanReviewRecommended, true);
});

test('requires scoped approval for sending an email', () => {
  const result = buildAutomationResponse({
    message: 'Please send this email to the customer',
    requestedAction: 'send_email',
  });
  assert.equal(result.status, 'approval-required');
  assert.equal(result.requiresApproval, true);
  assert.equal(result.executionPerformed, false);
});

test('infers a consequential action from a natural-language send request', () => {
  const result = buildAutomationResponse({ message: 'Please send this email to the customer' });
  assert.equal(result.status, 'approval-required');
  assert.equal(result.requiresApproval, true);
});

test('fails closed for unrecognized requested actions', () => {
  const result = buildAutomationResponse({
    message: 'Run the requested workflow',
    requestedAction: 'send_whatsapp_message',
  });
  assert.equal(result.status, 'approval-required');
  assert.equal(result.requiresApproval, true);
});

test('does not permit execution in generated plans', () => {
  const plan = createAutomationPlan({ message: 'Publish this announcement', requestedAction: 'publish_content' });
  assert.equal(plan.status, 'awaiting-approval');
  assert.equal(plan.executionAllowed, false);
  assert.equal(plan.externalMutation, false);
  assert.equal(plan.steps.find((step) => step.id === 'execute').status, 'blocked-by-design');
});

test('rejects empty messages', () => {
  assert.throws(() => buildAutomationResponse({ message: '   ' }), /message is required/);
  assert.throws(() => createAutomationPlan({}), /message is required/);
});

test('reports draft-only capability honestly', () => {
  const status = automationResponseStatus();
  assert.equal(status.version, '2.0.0');
  assert.equal(status.executionEnabled, false);
  assert.equal(status.humanJudgmentRequired, true);
  assert.ok(status.approvalRequiredFor.includes('device_control'));
});
