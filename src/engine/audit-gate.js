export function assertAuditPersisted(result) {
  if (result?.persisted !== true) {
    throw new Error('Durable audit persistence is required before external execution.');
  }
  return true;
}
