import { getEngineeringGateRegister, validateEngineeringGateRegister } from '../src/engineering-gate-register.js';

const register = getEngineeringGateRegister();
const result = validateEngineeringGateRegister(register);
if (!result.valid) {
  process.stderr.write('Engineering gate register validation FAILED:\n' + result.errors.map((item) => '- ' + item).join('\n') + '\n');
  process.exitCode = 1;
} else {
  const summary = register.summary;
  process.stdout.write('Engineering gate register valid: ' + summary.total + ' gates; ' + summary.PASSED + ' PASSED; ' + summary.BLOCKED + ' BLOCKED; ' + summary.NOT_STARTED + ' NOT_STARTED.\n');
  process.stdout.write('This validates register integrity only; it does not certify the underlying engineering gates.\n');
}
