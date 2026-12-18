const ENGINEERING_GATES = [
  {
    "id": "G1",
    "key": "durability",
    "name": "Durability",
    "objective": "Persistent state, integrity, backup and recovery.",
    "accountableOwnerName": "Anuoluwapo Adeoye (Founder / System Owner)",
    "ownerRole": "Backend / Database Engineer",
    "ownerAssignee": null,
    "supportingRoles": [
      "DevOps / SRE Engineer",
      "QA Engineer"
    ],
    "approver": "Engineering Lead",
    "finalAuthority": "Founder / System Owner",
    "blockers": [
      "Deployed application REST/service-role write-read verification is outstanding.",
      "Backup restoration and interrupted-workflow recovery drills are not evidenced."
    ],
    "criteria": [
      {
        "id": "G1-C1",
        "label": "Database heartbeat upsert followed by separate read-back returns the same fresh probe UUID.",
        "state": "VERIFIED",
        "verificationMethod": "Run database-level upsert then independent SELECT.",
        "evidence": [
          "https://github.com/kuyoung44/mercysoul/pull/143"
        ],
        "note": "Verified at database SQL level; this does not prove the deployed application path."
      },
      {
        "id": "G1-C2",
        "label": "Deployed application REST/service-role persistence path survives restart and redeploy.",
        "state": "BLOCKED",
        "verificationMethod": "Exercise deployed API, restart/redeploy and read the same persisted record.",
        "evidence": [
          "https://github.com/kuyoung44/mercysoul/pull/143"
        ],
        "note": "Preview deployment is unavailable because Vercel reports build-rate-limit."
      },
      {
        "id": "G1-C3",
        "label": "Backup restoration is demonstrated in an isolated environment.",
        "state": "PENDING",
        "verificationMethod": "Restore a recent backup into an isolated project and run integrity checks.",
        "evidence": [],
        "note": "No restoration evidence recorded."
      },
      {
        "id": "G1-C4",
        "label": "Retries and interrupted workflows are safe and idempotent.",
        "state": "PENDING",
        "verificationMethod": "Replay identical requests and simulate interrupted processing; assert one durable outcome.",
        "evidence": [],
        "note": "No recovery-drill evidence recorded."
      }
    ],
    "evidence": [
      "https://github.com/kuyoung44/mercysoul/pull/143"
    ],
    "nextAction": "Restore Vercel preview capacity, verify the deployed REST path, then run an isolated restore drill."
  },
  {
    "id": "G2",
    "key": "security",
    "name": "Security",
    "objective": "Authentication, authorization, least privilege and secret protection.",
    "accountableOwnerName": "Anuoluwapo Adeoye (Founder / System Owner)",
    "ownerRole": "Security Engineer",
    "ownerAssignee": null,
    "supportingRoles": [
      "Backend Engineer",
      "DevOps / SRE Engineer"
    ],
    "approver": "Engineering Lead",
    "finalAuthority": "Founder / System Owner",
    "blockers": [
      "Two existing callable SECURITY DEFINER warnings for public.is_admin() and public.is_staff() remain under review."
    ],
    "criteria": [
      {
        "id": "G2-C1",
        "label": "New Command Centre tables have RLS enabled and no client policies.",
        "state": "VERIFIED",
        "verificationMethod": "Inspect Supabase table metadata and RLS policy catalog.",
        "evidence": [
          "https://github.com/kuyoung44/mercysoul/pull/143"
        ],
        "note": "Verified for mercysoul_events and mercysoul_health_probes."
      },
      {
        "id": "G2-C2",
        "label": "Only required service_role grants exist; anon and authenticated have no table grants.",
        "state": "VERIFIED",
        "verificationMethod": "Inspect PostgreSQL table privileges for each new table.",
        "evidence": [
          "https://github.com/kuyoung44/mercysoul/pull/143"
        ],
        "note": "Least-privilege grants were inspected."
      },
      {
        "id": "G2-C3",
        "label": "Exposed routes pass authenticated and unauthorized-access tests; no secret leaks.",
        "state": "PENDING",
        "verificationMethod": "Run positive/negative route tests and scan source, build artifacts and logs.",
        "evidence": [
          "https://github.com/kuyoung44/mercysoul/actions"
        ],
        "note": "CI security checks passed; deployed-route and bundle verification remain outstanding."
      },
      {
        "id": "G2-C4",
        "label": "Callable SECURITY DEFINER functions have safe search_path and least-privilege execution grants.",
        "state": "BLOCKED",
        "verificationMethod": "Inspect function definitions, search_path, ownership and EXECUTE grants; test caller roles.",
        "evidence": [],
        "note": "Existing warnings for public.is_admin() and public.is_staff() are unresolved."
      }
    ],
    "evidence": [
      "https://github.com/kuyoung44/mercysoul/pull/143",
      "https://github.com/kuyoung44/mercysoul/actions"
    ],
    "nextAction": "Review and remediate the two existing SECURITY DEFINER warnings, then complete deployed access and secret-exposure tests."
  },
  {
    "id": "G3",
    "key": "health",
    "name": "Health",
    "objective": "Accurate process health, dependency readiness and actionable diagnostics.",
    "accountableOwnerName": "Anuoluwapo Adeoye (Founder / System Owner)",
    "ownerRole": "DevOps / SRE Engineer",
    "ownerAssignee": null,
    "supportingRoles": [
      "Backend Engineer",
      "QA Engineer"
    ],
    "approver": "Engineering Lead",
    "finalAuthority": "Founder / System Owner",
    "blockers": [
      "Deployed application health and readiness verification is outstanding while preview deployment is rate-limited."
    ],
    "criteria": [
      {
        "id": "G3-C1",
        "label": "Health logic verifies a bounded durable write and read-back rather than credential presence.",
        "state": "VERIFIED",
        "verificationMethod": "Run health unit tests and database-level heartbeat write/read test.",
        "evidence": [
          "https://github.com/kuyoung44/mercysoul/pull/143",
          "https://github.com/kuyoung44/mercysoul/actions"
        ],
        "note": "Implementation and automated health tests are recorded as passing; database SQL path was verified."
      },
      {
        "id": "G3-C2",
        "label": "Deployed health/readiness endpoints accurately reflect application and dependency state.",
        "state": "BLOCKED",
        "verificationMethod": "Exercise deployed endpoints with healthy and unavailable dependencies.",
        "evidence": [
          "https://github.com/kuyoung44/mercysoul/pull/143"
        ],
        "note": "No preview deployment or live REST/service-role test is confirmed."
      },
      {
        "id": "G3-C3",
        "label": "Monitoring and alerting detect critical failures without exposing secrets.",
        "state": "PENDING",
        "verificationMethod": "Trigger controlled dependency failures and verify alert delivery and redaction.",
        "evidence": [],
        "note": "No alert-delivery evidence recorded."
      }
    ],
    "evidence": [
      "https://github.com/kuyoung44/mercysoul/pull/143",
      "https://github.com/kuyoung44/mercysoul/actions"
    ],
    "nextAction": "Complete deployed endpoint and dependency-failure tests once preview deployment is available."
  },
  {
    "id": "G4",
    "key": "command-centre",
    "name": "Command Centre",
    "objective": "Private read-only overview, asset register, evidence journal and approval queue.",
    "accountableOwnerName": "Anuoluwapo Adeoye (Founder / System Owner)",
    "ownerRole": "Frontend / Platform Engineer",
    "ownerAssignee": null,
    "supportingRoles": [
      "Backend Engineer",
      "QA Engineer",
      "Product Owner"
    ],
    "approver": "Engineering Lead",
    "finalAuthority": "Founder / System Owner",
    "blockers": [
      "Preview authentication, responsive browser behavior and deployed API integration have not been verified."
    ],
    "criteria": [
      {
        "id": "G4-C1",
        "label": "Read-only overview, asset register, evidence journal and pending approval queue are implemented.",
        "state": "VERIFIED",
        "verificationMethod": "Inspect PR implementation and read-model contract.",
        "evidence": [
          "https://github.com/kuyoung44/mercysoul/pull/143"
        ],
        "note": "Dashboard has no edit, approval, execution, payment, publication or deletion controls."
      },
      {
        "id": "G4-C2",
        "label": "Automated tests, syntax checks, dependency audit and prohibited-content checks pass.",
        "state": "VERIFIED",
        "verificationMethod": "Review PR CI run and test summary.",
        "evidence": [
          "https://github.com/kuyoung44/mercysoul/pull/143",
          "https://github.com/kuyoung44/mercysoul/actions"
        ],
        "note": "132 tests passed; syntax, dependency audit, build report, runtime health and content/security-content checks passed."
      },
      {
        "id": "G4-C3",
        "label": "Deployed preview authentication, authorization, mobile layout and read-only behavior are verified.",
        "state": "BLOCKED",
        "verificationMethod": "Run authenticated and unauthenticated browser/API smoke tests on Vercel preview.",
        "evidence": [
          "https://github.com/kuyoung44/mercysoul/pull/143"
        ],
        "note": "Vercel build-rate-limit prevents preview verification."
      }
    ],
    "evidence": [
      "https://github.com/kuyoung44/mercysoul/pull/143",
      "https://github.com/kuyoung44/mercysoul/actions"
    ],
    "nextAction": "Restore preview deployment, then complete browser/API authentication, mobile and read-only smoke tests."
  },
  {
    "id": "G5",
    "key": "governance",
    "name": "Governance",
    "objective": "Enforce governed lifecycle and deny-by-default protected execution.",
    "accountableOwnerName": "Anuoluwapo Adeoye (Founder / System Owner)",
    "ownerRole": "Platform Architect / Governance Engineer",
    "ownerAssignee": null,
    "supportingRoles": [
      "Backend Engineer",
      "Security Engineer",
      "QA Engineer"
    ],
    "approver": "Engineering Lead",
    "finalAuthority": "Founder / System Owner",
    "blockers": [
      "End-to-end lifecycle evidence, approval expiry/revocation tests and recovery audit are not yet attached."
    ],
    "criteria": [
      {
        "id": "G5-C1",
        "label": "Governed lifecycle is enforced across proposal, guardian, approval, execution, verification, recovery and record stages.",
        "state": "PENDING",
        "verificationMethod": "Run end-to-end lifecycle tests and inspect persisted audit transitions.",
        "evidence": [],
        "note": "Existing governance code is not accepted as proof without linked test evidence."
      },
      {
        "id": "G5-C2",
        "label": "Protected mutations reject missing, mismatched, expired or revoked approvals.",
        "state": "PENDING",
        "verificationMethod": "Run negative authorization tests for each invalid approval condition.",
        "evidence": [],
        "note": "No current evidence references recorded."
      },
      {
        "id": "G5-C3",
        "label": "Failed operations recover safely and produce attributable audit evidence.",
        "state": "PENDING",
        "verificationMethod": "Inject controlled failures and verify recovery plus audit correlation.",
        "evidence": [],
        "note": "No current evidence references recorded."
      }
    ],
    "evidence": [],
    "nextAction": "Attach executable governance tests and demonstrate all deny-by-default and recovery paths."
  },
  {
    "id": "G6",
    "key": "integration",
    "name": "Integration",
    "objective": "Reliable GitHub, Vercel and Supabase integration with observable failure and rollback.",
    "accountableOwnerName": "Anuoluwapo Adeoye (Founder / System Owner)",
    "ownerRole": "Integration / DevOps Engineer",
    "ownerAssignee": null,
    "supportingRoles": [
      "Backend Engineer",
      "Database Engineer",
      "QA Engineer"
    ],
    "approver": "Engineering Lead",
    "finalAuthority": "Founder / System Owner",
    "blockers": [
      "Vercel preview build is rate-limited; deployed integration and rollback rehearsal remain outstanding."
    ],
    "criteria": [
      {
        "id": "G6-C1",
        "label": "GitHub Actions validation passes on the Command Centre PR.",
        "state": "VERIFIED",
        "verificationMethod": "Inspect CI status and recorded job results.",
        "evidence": [
          "https://github.com/kuyoung44/mercysoul/pull/143",
          "https://github.com/kuyoung44/mercysoul/actions"
        ],
        "note": "132 tests and listed CI gates passed on the tested PR revision."
      },
      {
        "id": "G6-C2",
        "label": "Supabase schema, RLS and database-level persistence path are verified.",
        "state": "VERIFIED",
        "verificationMethod": "Inspect migration result, table security and independent write/read check.",
        "evidence": [
          "https://github.com/kuyoung44/mercysoul/pull/143"
        ],
        "note": "New tables and grants were inspected; database-level heartbeat read-back succeeded."
      },
      {
        "id": "G6-C3",
        "label": "Vercel preview deployment, deployed configuration and rollback are verified.",
        "state": "BLOCKED",
        "verificationMethod": "Complete preview deployment, configuration smoke tests and rollback rehearsal.",
        "evidence": [
          "https://github.com/kuyoung44/mercysoul/pull/143"
        ],
        "note": "Vercel reports build-rate-limit; no preview verification is confirmed."
      }
    ],
    "evidence": [
      "https://github.com/kuyoung44/mercysoul/pull/143",
      "https://github.com/kuyoung44/mercysoul/actions"
    ],
    "nextAction": "Resolve Vercel build-rate-limit, verify preview environment and perform a rollback rehearsal."
  },
  {
    "id": "G7",
    "key": "revenue",
    "name": "Revenue",
    "objective": "Secure Paystack checkout, server verification, idempotent fulfillment and reconciliation.",
    "accountableOwnerName": "Anuoluwapo Adeoye (Founder / System Owner)",
    "ownerRole": "Payments / Backend Engineer",
    "ownerAssignee": null,
    "supportingRoles": [
      "Finance / Operations Owner",
      "Security Engineer",
      "QA Engineer"
    ],
    "approver": "Business Owner",
    "finalAuthority": "Founder / System Owner",
    "blockers": [
      "Paystack checkout is not yet configured in deployed preview; no verified payment/reconciliation evidence is attached."
    ],
    "criteria": [
      {
        "id": "G7-C1",
        "label": "Paystack checkout is configured in the intended sandbox environment.",
        "state": "BLOCKED",
        "verificationMethod": "Verify server-side environment configuration and complete sandbox initialization.",
        "evidence": [],
        "note": "Existing preview reports checkout is not configured."
      },
      {
        "id": "G7-C2",
        "label": "Payment status and webhook signatures are verified server-side; duplicate events cannot duplicate fulfillment.",
        "state": "PENDING",
        "verificationMethod": "Test valid/invalid signatures, server verification and duplicate webhook replay.",
        "evidence": [],
        "note": "No sandbox test evidence recorded."
      },
      {
        "id": "G7-C3",
        "label": "Transactions reconcile with provider records and refund/dispute handling is documented and tested.",
        "state": "PENDING",
        "verificationMethod": "Reconcile provider transactions and exercise refund/dispute procedures.",
        "evidence": [],
        "note": "No reconciliation evidence recorded."
      }
    ],
    "evidence": [],
    "nextAction": "Configure sandbox checkout, then complete signature, idempotency, fulfillment and reconciliation tests."
  },
  {
    "id": "G8",
    "key": "production",
    "name": "Production",
    "objective": "Controlled production release after all prerequisite gates pass.",
    "accountableOwnerName": "Anuoluwapo Adeoye (Founder / System Owner)",
    "ownerRole": "Engineering Lead / Release Manager",
    "ownerAssignee": null,
    "supportingRoles": [
      "DevOps / SRE Engineer",
      "Security Engineer",
      "Backend Engineer",
      "Frontend Engineer",
      "QA Engineer"
    ],
    "approver": "Founder / System Owner",
    "finalAuthority": "Founder / System Owner",
    "blockers": [
      "Prerequisite gates remain blocked or incomplete; production authorization has not been granted."
    ],
    "criteria": [
      {
        "id": "G8-C1",
        "label": "Gates G1–G7 are all PASSED with current evidence.",
        "state": "BLOCKED",
        "verificationMethod": "Evaluate authoritative gate register and confirm every prerequisite is PASSED.",
        "evidence": [],
        "note": "Prerequisite gates have not passed."
      },
      {
        "id": "G8-C2",
        "label": "Production smoke tests, monitoring, backup/restore and rollback are verified.",
        "state": "PENDING",
        "verificationMethod": "Run approved release rehearsal and production-readiness checklist.",
        "evidence": [],
        "note": "No production-readiness evidence recorded."
      },
      {
        "id": "G8-C3",
        "label": "Explicit release-specific Founder authorization is recorded.",
        "state": "PENDING",
        "verificationMethod": "Record approval for exact commit, environment, scope and release window.",
        "evidence": [],
        "note": "No production approval is recorded; no production release is authorized."
      }
    ],
    "evidence": [
      "https://github.com/kuyoung44/mercysoul/pull/143"
    ],
    "nextAction": "Keep production release disabled until all seven prerequisite gates pass and the Founder authorizes the exact release."
  }
];

export function deriveGateStatus(gate) {
  const states = gate.criteria.map((item) => item.state);
  if (states.includes('BLOCKED')) return 'BLOCKED';
  if (states.every((state) => state === 'VERIFIED')) return 'PASSED';
  if (states.every((state) => state === 'PENDING')) return 'NOT_STARTED';
  return 'IN_PROGRESS';
}

export function getEngineeringGateRegister() {
  const gates = ENGINEERING_GATES.map((gate) => ({ ...gate, status: deriveGateStatus(gate) }));
  const counts = Object.fromEntries(['PASSED','IN_PROGRESS','BLOCKED','NOT_STARTED'].map((state) => [state, gates.filter((gate) => gate.status === state).length]));
  return {
    version: '1.0.0',
    mode: 'read_only',
    generatedAt: new Date().toISOString(),
    ownerAssignmentPolicy: 'Role owners are proposed; named assignees remain unassigned until explicitly designated.',
    gates,
    summary: { total: gates.length, ...counts, releaseAuthorized: false }
  };
}

export function validateEngineeringGateRegister(register = getEngineeringGateRegister()) {
  const errors = [];
  for (const gate of register.gates) {
    if (!Array.isArray(gate.criteria) || gate.criteria.length === 0) errors.push(gate.id + ': missing acceptance criteria');
    if (gate.status === 'PASSED') {
      for (const item of gate.criteria || []) {
        if (item.state !== 'VERIFIED') errors.push(gate.id + '/' + item.id + ': PASS requires VERIFIED criterion');
        if (!Array.isArray(item.evidence) || item.evidence.length === 0) errors.push(gate.id + '/' + item.id + ': PASS requires evidence');
      }
      if (!gate.ownerAssignee) errors.push(gate.id + ': PASS requires a named accountable assignee');
    }
    for (const item of gate.criteria || []) {
      if (!['VERIFIED','PENDING','BLOCKED'].includes(item.state)) errors.push(gate.id + '/' + item.id + ': invalid criterion state');
      if (item.state === 'VERIFIED' && (!Array.isArray(item.evidence) || item.evidence.length === 0)) errors.push(gate.id + '/' + item.id + ': VERIFIED requires evidence');
    }
  }
  return { valid: errors.length === 0, errors };
}
