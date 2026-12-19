import test from 'node:test';
import assert from 'node:assert/strict';
import { createProjectWorkOrder } from './project-work-order.js';

test('creates a work order for a clear project command', () => {
  const order = createProjectWorkOrder('Research competitors and prepare a website brief', { taskId: 'test-1' });
  assert.equal(order.task_id, 'test-1');
  assert.equal(order.status, 'in_progress');
  assert.equal(order.execution.performed, false);
  assert.ok(order.acceptance_criteria.length >= 1);
});

test('flags external communication for explicit approval', () => {
  const order = createProjectWorkOrder('Send the launch announcement by email');
  assert.equal(order.risk_class, 'R2');
  assert.equal(order.status, 'awaiting_approval');
  assert.equal(order.approval.required, true);
  assert.equal(order.execution.performed, false);
});

test('flags financial and destructive production actions', () => {
  assert.equal(createProjectWorkOrder('Pay the vendor invoice').risk_class, 'R3');
  assert.equal(createProjectWorkOrder('Delete the production database').risk_class, 'R4');
});

test('reports registered providers without an installed adapter as a dependency', () => {
  const order = createProjectWorkOrder('Create a Canva presentation for the product launch');
  const canva = order.selected_tools.find((tool) => tool.id === 'canva');
  assert.equal(canva.adapterInstalled, false);
  assert.ok(order.dependencies.some((item) => item.name === 'Canva execution adapter' && item.status === 'missing'));
});

test('rejects empty and oversized commands', () => {
  assert.throws(() => createProjectWorkOrder('  '), /command is required/);
  assert.throws(() => createProjectWorkOrder('x'.repeat(10001)), /10000 characters/);
});

test('does not invent an adapter when no tool is matched', () => {
  const order = createProjectWorkOrder('Write a short poem about rain');
  assert.deepEqual(order.selected_tools, []);
  assert.equal(order.dependencies[0].status, 'missing');
});
