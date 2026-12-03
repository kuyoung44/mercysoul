# MercySoul Dominion — Kreeaa Launchpad 2027 Preparation

**Founder:** Anuoluwapo Adeoye  
**Programme:** Kreeaa Launchpad 2027  
**Status:** Application received; shortlist decision expected January 2027  
**Product focus:** MercySoul Vision Brain — a mobile-first AI assistant for creative and small-business workflows

## 1. Application truth and positioning

MercySoul Dominion is an independent, founder-led Nigerian AI and creative technology venture. MercySoul Vision Brain is the product initiative to lead the accelerator story. MercySoul OS is the supporting orchestration and governance codebase.

**Current stage:** early-stage / pre-revenue. The repository contains implemented software, tests, a chat interface, and documented demo requirements. This preparation document does not claim verified active customers, revenue, model-provider connectivity, or production readiness. Those claims require separate evidence.

**One-sentence pitch:** MercySoul Vision Brain helps creators and small businesses turn a goal or business question into a structured, reviewable plan and useful creative or operational output, with human approval before consequential actions.

## 2. MVP scope for the accelerator

Build one reliable, mobile-first demonstration rather than trying to showcase every planned product.

### Primary user journey

1. Visitor enters a creative goal or small-business problem.
2. Vision Brain classifies the request and identifies missing context.
3. It returns a structured plan and a useful draft/output.
4. A visible guard explains any safety, privacy, or action boundary.
5. The user reviews and copies or downloads the result.
6. The demo clearly labels whether output came from a connected model or a deterministic sample mode.

### First use cases

- Draft a customer-support response for a small business.
- Create a simple marketing campaign outline.
- Turn a business idea into a one-page action plan.
- Generate a website or landing-page content brief.

### Explicit MVP exclusions

- No autonomous publishing, email sending, purchases, deployment, database mutation, or account actions.
- No browser-exposed API keys or secrets.
- No claim of persistent memory unless configured and disclosed.
- No model-connected claim without runtime verification.
- No collection of sensitive prompts by default.

## 3. Twelve-week execution plan

| Weeks | Focus | Deliverables | Evidence |
|---|---|---|---|
| 1–2 | Product definition and baseline | Choose one target segment; map user journey; audit existing UI/API; define MVP acceptance tests | Product brief, baseline test report, demo script |
| 3–4 | MVP build | Mobile-first request form, structured response view, clear model/sample status, loading/error/empty states | Working staging demo, commit links, screenshots |
| 5–6 | Reliability and governance | Input bounds, server-side provider configuration, privacy defaults, guardrails, failure handling | Automated tests, threat/limitation notes, verification checklist |
| 7–8 | Customer discovery | Conduct 15–20 interviews; test 2–3 use cases; identify repeated pain points and willingness to pay | Interview notes with consent, problem ranking, revised scope |
| 9–10 | Pilot validation | Invite 5–10 pilot users if discovery supports it; observe task completion; iterate on usability | Pilot feedback, usage evidence, issue log |
| 11–12 | Go-to-market and pitch | Pricing hypotheses, first acquisition channel, product demo, investor/accelerator deck, next-quarter roadmap | Demo recording, pitch deck, metrics snapshot, roadmap |

Targets are planning goals, not existing traction or guarantees. If access to interviewees or pilot users is limited, record the actual number and explain the constraint rather than fabricating results.

## 4. Success measures

Track only evidence that can be verified:

- MVP: a new user can complete one end-to-end use case on a phone.
- Reliability: core flow tests pass; failures are visible and recoverable.
- Trust: user can distinguish connected-model output from sample output.
- Discovery: 15–20 completed customer conversations targeted.
- Validation: 5–10 pilot users targeted, subject to discovery and access.
- Value: record task completion, repeat use, user-reported usefulness, and willingness-to-pay signals.
- Commercial: test one initial paid service or subscription hypothesis; do not claim revenue until payment is received and recorded.

## 5. Customer discovery questions

1. What repetitive creative or business task takes the most time each week?
2. How do you currently complete it?
3. What tools do you pay for, and what do they fail to solve?
4. What happens if the task is delayed or done poorly?
5. Would you test a tool that produces a draft or plan for your review?
6. What would make the result trustworthy enough to use?
7. What price or payment model would be realistic if it saved meaningful time?

Do not lead respondents toward a positive answer. Record objections and disconfirming evidence.

## 6. Five-minute demo script

1. **Context (30 sec):** Explain that MercySoul Vision Brain is an early-stage assistant for creators and small businesses.
2. **Problem (30 sec):** Show a concrete task, such as drafting a customer-support response.
3. **Input (30 sec):** Enter a realistic, non-sensitive example.
4. **Reasoned output (90 sec):** Show the structured plan and generated draft.
5. **Trust boundary (60 sec):** Explain model status, data handling, and that no external action occurs automatically.
6. **User value (60 sec):** Show how the user can review, copy, and apply the output.
7. **Next step (30 sec):** Invite a pilot conversation and feedback.

Only demonstrate live model behavior after confirming the provider is configured and the exact environment works. Otherwise, label the sample clearly.

## 7. Accelerator support requested

- Product and startup mentorship.
- Technical guidance on secure, cost-effective AI deployment.
- Investor and partner introductions.
- Cloud and AI credits, if available.
- Customer discovery and go-to-market support.
- Remote participation, with programme requirements and terms confirmed in writing.

## 8. Risks and mitigations

- **Scope too broad:** lead with one user segment and one repeatable workflow.
- **Unverified AI connectivity:** show explicit model/sample status and test before demos.
- **Limited infrastructure:** keep the first release lightweight and mobile-first; seek credits rather than assuming paid capacity.
- **No customer evidence:** conduct discovery before claiming product-market fit.
- **Privacy and safety:** minimize stored data; keep external actions disabled in the MVP.
- **Founder capacity:** prioritize the single demo journey over parallel product launches.

## 9. Evidence checklist before a reviewer meeting

- [ ] Current source commit and branch recorded.
- [ ] Reproducible test results captured.
- [ ] Mobile demo works on a real phone.
- [ ] Live model or sample mode is accurately labeled.
- [ ] No secrets appear in client code or screenshots.
- [ ] One complete use case can be demonstrated in five minutes.
- [ ] Customer interview evidence is anonymized and permissioned.
- [ ] Traction, revenue, and partnership claims have supporting records.
- [ ] Founder can explain architecture, limitations, and next build steps.

## 10. Honest status language

Use: "We have a working codebase and are preparing a focused MVP demonstration."  
Use: "We are validating the problem and recruiting pilot users."  
Do not use: "We have product-market fit," "we have paying customers," or "our AI is fully autonomous" unless independently supported by evidence.

**Operating principle:** BUILD → TEST → SHOW → LISTEN → IMPROVE. No approval = no external execution.
