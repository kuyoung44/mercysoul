import express from 'express';
import { createCommandTask, getCommandTask, controlCommandTask } from '../agent/command-center.js';
import { routeCommand } from './router.js';
import { toolRegistryStatus } from './tool-registry.js';
import { authorizeOrchestration } from './guard.js';
import { executeOrchestrationTask } from './executor.js';

const router = express.Router();

router.get('/orchestrator/status', (req, res) => {
  const auth = authorizeOrchestration(req);
  if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
  res.json({ ok: true, registry: toolRegistryStatus() });
});

router.post('/orchestrator/plan', (req, res) => {
  const auth = authorizeOrchestration(req);
  if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
  const command = req.body?.command;
  if (!command) return res.status(400).json({ ok: false, error: 'command is required' });
  res.json({ ok: true, ...routeCommand(command) });
});

router.post('/orchestrator/command', async (req, res) => {
  const command = String(req.body?.command || '').trim();
  if (!command) return res.status(400).json({ ok: false, error: 'command is required' });

  const auth = authorizeOrchestration(req, {
    allowWrite: true,
    requiredScope: `orchestrator.command:${command}`,
  });
  if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error, code: auth.code, requiredScope: auth.requiredScope });

  const plan = routeCommand(command);
  try {
    const accepted = await createCommandTask(command, { agents: req.body?.agents, priority: req.body?.priority });
    const execution = await executeOrchestrationTask(accepted.task.id, {
      payload: req.body?.payload || {},
      continueOnError: req.body?.continueOnError === true,
    });
    res.status(execution.halted ? 502 : 201).json({
      ok: !execution.halted,
      execution: execution.halted ? 'halted' : 'completed',
      plan,
      approval: auth.approval,
      ...execution,
    });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

router.get('/orchestrator/tasks/:id', async (req, res) => {
  const auth = authorizeOrchestration(req);
  if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });
  const result = await getCommandTask(req.params.id);
  if (!result) return res.status(404).json({ ok: false, error: 'task not found' });
  res.json({ ok: true, ...result });
});

router.post('/orchestrator/tasks/:id/control', async (req, res) => {
  const action = String(req.body?.action || '').trim();
  if (!action) return res.status(400).json({ ok: false, error: 'action is required' });

  const auth = authorizeOrchestration(req, {
    allowWrite: true,
    requiredScope: `orchestrator.task:${req.params.id}:control:${action}`,
  });
  if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error, code: auth.code, requiredScope: auth.requiredScope });

  try {
    const result = await controlCommandTask(req.params.id, action, req.body?.payload || {});
    res.json({ ok: true, approval: auth.approval, ...result });
  } catch (error) {
    res.status(400).json({ ok: false, error: error.message });
  }
});

export default router;
