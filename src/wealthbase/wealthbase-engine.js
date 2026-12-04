/**
 * MercySoul WealthBase Engine
 * Deterministic planning and bookkeeping primitives. No external actions,
 * payments, investment execution, or persistence are performed here.
 */

const ACTIONS_REQUIRING_APPROVAL = new Set([
  'send_message',
  'publish',
  'purchase',
  'transfer_funds',
  'create_payment',
  'change_account',
  'deploy',
  'write_production_data'
]);

function finiteNonNegative(value, label) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) {
    throw new TypeError(`${label} must be a finite, non-negative number`);
  }
  return number;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function scoreOpportunity(opportunity = {}) {
  const weights = {
    fit: 0.30,
    cost: 0.20,
    time: 0.15,
    credibility: 0.20,
    incomePotential: 0.15
  };
  const dimensions = Object.keys(weights);
  const values = Object.fromEntries(dimensions.map((key) => [
    key,
    clamp(finiteNonNegative(opportunity[key] ?? 0, key), 0, 5)
  ]));
  const score = dimensions.reduce((total, key) => total + values[key] * weights[key], 0);
  return {
    score: Math.round(score * 20),
    rating: score >= 4 ? 'strong' : score >= 3 ? 'consider' : 'weak',
    dimensions: values,
    weights,
    caution: 'A score is a screening aid, not proof of legitimacy or a promise of income. Verify the source, terms, fees, eligibility, and payment conditions independently.'
  };
}

export function summarizeCashflow({ income = [], expenses = [], currency = 'NGN' } = {}) {
  const sum = (items, label) => items.reduce((total, item, index) => {
    const amount = finiteNonNegative(item?.amount, `${label}[${index}].amount`);
    return total + amount;
  }, 0);
  const totalIncome = sum(income, 'income');
  const totalExpenses = sum(expenses, 'expenses');
  return {
    currency,
    totalIncome,
    totalExpenses,
    netCashflow: totalIncome - totalExpenses,
    incomeEntries: income.length,
    expenseEntries: expenses.length,
    status: totalIncome - totalExpenses > 0 ? 'surplus' : totalIncome - totalExpenses < 0 ? 'deficit' : 'balanced'
  };
}

export function createAllocationPlan({
  availableAmount,
  essentialsPercent = 70,
  reservePercent = 20,
  growthPercent = 10,
  currency = 'NGN'
} = {}) {
  const available = finiteNonNegative(availableAmount, 'availableAmount');
  const percentages = [essentialsPercent, reservePercent, growthPercent]
    .map((value, index) => finiteNonNegative(value, `allocationPercent[${index}]`));
  const total = percentages.reduce((sum, value) => sum + value, 0);
  if (Math.abs(total - 100) > 0.000001) {
    throw new RangeError('Allocation percentages must total exactly 100');
  }
  const [essentials, reserve, growth] = percentages.map((percent) => available * percent / 100);
  return {
    currency,
    availableAmount: available,
    allocations: { essentials, reserve, growth },
    percentages: { essentials: percentages[0], reserve: percentages[1], growth: percentages[2] },
    note: 'Illustrative budgeting split only. Adjust for actual needs, obligations, and local circumstances; this is not investment advice.'
  };
}

export function createApprovalRequest({ action, description, amount = null, currency = 'NGN' } = {}) {
  if (!ACTIONS_REQUIRING_APPROVAL.has(action)) {
    throw new TypeError('Unsupported or non-consequential action type');
  }
  if (typeof description !== 'string' || !description.trim()) {
    throw new TypeError('A clear action description is required');
  }
  const normalizedAmount = amount === null ? null : finiteNonNegative(amount, 'amount');
  return {
    id: `wb_${Date.now().toString(36)}`,
    action,
    description: description.trim(),
    amount: normalizedAmount,
    currency,
    status: 'pending_approval',
    externalMutation: false,
    approvedAt: null,
    rule: 'No approval = no execution. This engine records an approval request; it never executes the action.'
  };
}

export function approveAction(request, { explicitApproval = false, approver = 'user' } = {}) {
  if (!request || request.status !== 'pending_approval') {
    throw new TypeError('A pending approval request is required');
  }
  if (explicitApproval !== true) {
    return { ...request, status: 'pending_approval', externalMutation: false };
  }
  return {
    ...request,
    status: 'approved_for_separate_execution',
    approver,
    approvedAt: new Date().toISOString(),
    externalMutation: false
  };
}

export function createWealthBaseSnapshot({
  personal = {},
  business = {},
  opportunities = []
} = {}) {
  return {
    engine: 'MercySoul WealthBase',
    version: '0.1.0',
    scope: ['personal_independence', 'mercysoul_dominion'],
    personal: {
      income: personal.income ?? [],
      expenses: personal.expenses ?? [],
      cashflow: summarizeCashflow(personal)
    },
    business: {
      income: business.income ?? [],
      expenses: business.expenses ?? [],
      cashflow: summarizeCashflow(business)
    },
    opportunities: opportunities.map((item) => ({
      title: String(item.title ?? 'Untitled opportunity'),
      score: scoreOpportunity(item)
    })),
    governance: {
      approvalRequiredForExternalActions: true,
      externalMutation: false,
      productionAccess: false,
      financialExecution: false
    }
  };
}
