const MAX_TEXT = 6000;

const MUTATING_INTENTS = new Set([
  'send_message', 'send_email', 'publish_content', 'deploy',
  'database_change', 'account_change', 'payment', 'device_control', 'delete_data',
]);
const SAFE_ACTIONS = new Set(['none', 'read', 'draft_response', 'classify', 'summarize']);

const INTENT_RULES = [
  { intent: 'customer_support', patterns: /\b(help|support|problem|issue|not working|complaint|refund request)\b/i },
  { intent: 'sales_enquiry', patterns: /\b(price|pricing|quote|cost|buy|purchase|service|website|chatbot)\b/i },
  { intent: 'appointment', patterns: /\b(book|booking|appointment|schedule|meeting|reschedule)\b/i },
  { intent: 'information', patterns: /\b(what is|how do|explain|tell me|information|status|update)\b/i },
];

const ACTION_RULES = [
  { action: 'send_email', patterns: /\b(send|reply to|forward)\b.*\b(email|mail)\b|\bemail\b.*\b(send|reply|forward)\b/i },
  { action: 'send_message', patterns: /\b(send|deliver)\b.*\b(message|whatsapp|sms|dm)\b/i },
  { action: 'publish_content', patterns: /\b(publish|post|upload|share)\b.*\b(content|announcement|social|website|page)\b/i },
  { action: 'deploy', patterns: /\b(deploy|release|ship to production)\b/i },
  { action: 'payment', patterns: /\b(pay|payment|charge|refund|transfer|purchase on my behalf)\b/i },
  { action: 'delete_data', patterns: /\b(delete|remove|erase|wipe)\b/i },
  { action: 'device_control', patterns: /\b(turn on|turn off|unlock|lock|control)\b.*\b(device|phone|light|door|alarm|speaker)\b/i },
  { action: 'database_change', patterns: /\b(database|sql|migration|table)\b.*\b(change|update|delete|write|alter)\b/i },
  { action: 'account_change', patterns: /\b(change|update|reset|modify)\b.*\b(account|permission|credential|password)\b/i },
];

const clampText = (value, max = MAX_TEXT) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

function inferIntent(message) {
  for (const rule of INTENT_RULES) {
    if (rule.patterns.test(message)) return rule.intent;
  }
  return 'general';
}

function inferRequestedAction(message) {
  for (const rule of ACTION_RULES) {
    if (rule.patterns.test(message)) return rule.action;
  }
  return 'none';
}

function classifyRisk(intent, requestedAction) {
  if (!SAFE_ACTIONS.has(requestedAction) || MUTATING_INTENTS.has(requestedAction)) return 'consequential';
  if (intent === 'customer_support' || intent === 'sales_enquiry' || intent === 'appointment') return 'review-recommended';
  return 'low';
}

/** Side-effect-free: drafts and classifies; never invokes external services. */
export function buildAutomationResponse(input = {}) {
  const message = clampText(input.message);
  if (!message) throw new Error('message is required');

  const detectedIntent = inferIntent(message);
  const intent = clampText(input.intent, 80).toLowerCase() || detectedIntent;
  const inferredAction = inferRequestedAction(message);
  const suppliedAction = clampText(input.requestedAction, 80).toLowerCase();
  // Caller metadata may make classification stricter, never safer than the message itself.
  const requestedAction = inferredAction !== 'none' && SAFE_ACTIONS.has(suppliedAction)
    ? inferredAction
    : suppliedAction || inferredAction;
  const risk = classifyRisk(detectedIntent, requestedAction);
  const requiresApproval = risk === 'consequential';
  const needsReview = requiresApproval || risk === 'review-recommended';

  return Object.freeze({
    responseId: clampText(input.responseId, 120) || null,
    status: requiresApproval ? 'approval-required' : needsReview ? 'review-recommended' : 'draft-ready',
    intent,
    requestedAction,
    risk,
    requiresApproval,
    humanReviewRecommended: needsReview,
    executionPerformed: false,
    externalMutation: false,
    replyDraft: clampText(input.replyDraft) || null,
    nextStep: requiresApproval ? 'REQUEST_EXPLICIT_SCOPED_APPROVAL'
      : needsReview ? 'HUMAN_REVIEW_BEFORE_SENDING' : 'SAFE_TO_PRESENT_AS_INFORMATION',
    metadata: {
      source: clampText(input.source, 80) || 'chat',
      conversationId: clampText(input.conversationId, 120) || null,
      receivedAt: clampText(input.receivedAt, 80) || null,
    },
    policy: 'draft_only_no_external_side_effects',
  });
}

/** Create a reviewable workflow plan without invoking integrations. */
export function createAutomationPlan(input = {}) {
  const message = clampText(input.message);
  if (!message) throw new Error('message is required');

  const response = buildAutomationResponse(input);
  const steps = [
    { id: 'receive', status: 'complete' },
    { id: 'classify', status: 'complete' },
    { id: 'guardian', status: response.requiresApproval ? 'approval-required' : 'checked' },
    { id: 'draft-response', status: 'pending' },
    { id: 'human-review', status: response.humanReviewRecommended ? 'required' : 'optional' },
    { id: 'execute', status: 'blocked-by-design' },
    { id: 'verify', status: 'not-started' },
    { id: 'record', status: 'not-started' },
  ];

  return Object.freeze({
    planId: clampText(input.planId, 120) || null,
    status: response.requiresApproval ? 'awaiting-approval' : 'planned',
    response,
    steps,
    executionAllowed: false,
    externalMutation: false,
  });
}

export function automationResponseStatus() {
  return Object.freeze({
    name: 'MercySoul Automation Response Engine',
    version: '2.0.0',
    available: true,
    mode: 'draft-and-review',
    supportedIntents: ['customer_support', 'sales_enquiry', 'appointment', 'information', 'general'],
    executionEnabled: false,
    externalMutation: false,
    humanJudgmentRequired: true,
    approvalRequiredFor: [...MUTATING_INTENTS],
  });
}
