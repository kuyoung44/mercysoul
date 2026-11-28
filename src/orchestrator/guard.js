const WRITE_RISKS = new Set(['write', 'high-write', 'financial-write']);

export function authorizeOrchestration(req, { allowWrite = false, requiredScope = '' } = {}) {
  const expected = String(process.env.ADMIN_API_TOKEN || '').trim();
  if (!expected) return { ok: false, status: 503, error: 'ADMIN_API_TOKEN is not configured' };

  const header = String(req.get('authorization') || '');
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token || token !== expected) return { ok: false, status: 401, error: 'Unauthorized' };

  if (!allowWrite) return { ok: true, mode: 'plan-only' };

  const approval = req.body?.approval;
  const validApproval = approval?.approved === true
    && typeof approval.actor === 'string' && approval.actor.trim().length > 0
    && typeof approval.approvalId === 'string' && approval.approvalId.trim().length > 0
    && typeof requiredScope === 'string' && requiredScope.length > 0
    && approval.scope === requiredScope;

  if (!validApproval) {
    return {
      ok: false,
      status: 403,
      error: 'Explicit founder approval is required for this exact action and scope.',
      code: 'FOUNDER_APPROVAL_REQUIRED',
      requiredScope: requiredScope || null,
    };
  }

  return { ok: true, mode: 'write-approved', approval: {
    actor: approval.actor.trim(),
    approvalId: approval.approvalId.trim(),
    scope: requiredScope,
  } };
}

export function needsWriteApproval(selectedTools = []) {
  return selectedTools.some(tool => WRITE_RISKS.has(tool.risk));
}
