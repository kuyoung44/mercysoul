import test from 'node:test';
import assert from 'node:assert/strict';
import {
  scoreOpportunity,
  summarizeCashflow,
  createAllocationPlan,
  createApprovalRequest,
  approveAction,
  createWealthBaseSnapshot
} from './wealthbase-engine.js';

test('scores an opportunity with bounded weighted inputs', () => {
  const result = scoreOpportunity({ fit: 5, cost: 5, time: 4, credibility: 5, incomePotential: 4 });
  assert.equal(result.score, 94);
  assert.equal(result.rating, 'strong');
  assert.match(result.caution, /not proof of legitimacy/);
});

test('cashflow totals income, expenses and net position', () => {
  const result = summarizeCashflow({
    income: [{ amount: 5000 }, { amount: 2500 }],
    expenses: [{ amount: 3000 }]
  });
  assert.equal(result.totalIncome, 7500);
  assert.equal(result.totalExpenses, 3000);
  assert.equal(result.netCashflow, 4500);
  assert.equal(result.status, 'surplus');
});

test('rejects invalid money amounts', () => {
  assert.throws(() => summarizeCashflow({ income: [{ amount: -1 }] }), /non-negative/);
});

test('allocation plan requires percentages totaling 100', () => {
  const plan = createAllocationPlan({ availableAmount: 10000 });
  assert.deepEqual(plan.allocations, { essentials: 7000, reserve: 2000, growth: 1000 });
  assert.throws(() => createAllocationPlan({ availableAmount: 100, essentialsPercent: 60, reservePercent: 20, growthPercent: 10 }), /total exactly 100/);
});

test('consequential actions remain pending without explicit approval', () => {
  const request = createApprovalRequest({ action: 'transfer_funds', description: 'Transfer approved amount' });
  assert.equal(request.status, 'pending_approval');
  assert.equal(request.externalMutation, false);
  assert.equal(approveAction(request).status, 'pending_approval');
});

test('explicit approval records permission but never executes an action', () => {
  const request = createApprovalRequest({ action: 'purchase', description: 'Buy approved equipment', amount: 150000 });
  const approved = approveAction(request, { explicitApproval: true });
  assert.equal(approved.status, 'approved_for_separate_execution');
  assert.equal(approved.externalMutation, false);
});

test('snapshot separates personal and business cashflow and keeps execution disabled', () => {
  const snapshot = createWealthBaseSnapshot({
    personal: { income: [{ amount: 1000 }], expenses: [{ amount: 400 }] },
    business: { income: [{ amount: 5000 }], expenses: [{ amount: 2000 }] },
    opportunities: [{ title: 'Client website', fit: 5, credibility: 4 }]
  });
  assert.equal(snapshot.personal.cashflow.netCashflow, 600);
  assert.equal(snapshot.business.cashflow.netCashflow, 3000);
  assert.equal(snapshot.governance.externalMutation, false);
  assert.equal(snapshot.governance.financialExecution, false);
});
