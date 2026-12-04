# MercySoul Dominion — Repository Security Baseline

**Status:** Initial hardening changes are on a review branch. This document is not a certification or a claim that production is fully secure.

## Scope

This baseline covers the GitHub repository and its CI workflow. It does not configure GitHub account security, Vercel, Supabase, production secrets, DNS, domain registrar settings, or financial systems.

## Controls implemented in this change

- Expanded ignore rules for local environment files, private key/certificate formats, secret directories, logs, and generated artifacts. `.env.example` and `.env.template` remain trackable.
- CI installs the exact dependency tree from the committed lockfile using `npm ci`, rather than resolving a potentially different tree with `npm install`.
- CI has read-only repository-content permissions and cancels superseded runs for the same ref.
- Pull requests receive a security and release-readiness checklist.

## Repository settings that still require an owner/admin action

The current GitHub API response for `main` reports **branch protection disabled**. This is a material outstanding risk. Configure a GitHub ruleset or branch protection for `main` before treating the repository as protected:

1. Require changes to enter through pull requests; prohibit direct pushes for normal work.
2. Require the `integrity-and-test` status check from the MercySoul CI workflow before merge.
3. Block force pushes and branch deletion.
4. Require conversation resolution before merge.
5. Require signed commits if the team's signing workflow is ready.
6. Use at least one independent approval when a trusted second reviewer is available. Do not create a fake reviewer or leave a solo maintainer unable to recover.
7. Review administrator bypass settings deliberately; document any emergency bypass and audit its use.

Also review repository **Settings → Security** and enable, where available:
- Private vulnerability reporting.
- Secret scanning and push protection.
- Dependabot alerts and security updates.
- Dependency graph and automated dependency review.

These account/repository settings have not been changed by this code patch.

## Account and credential protection

- Enable 2FA or passkeys on the GitHub owner account; keep recovery codes offline in a secure place.
- Use least-privilege GitHub App/PAT permissions and short-lived credentials where possible.
- Keep production secrets in the hosting provider's secret manager or protected GitHub environments, never in source, issues, logs, screenshots, or chat.
- Rotate any credential that may have been exposed. Removing it from the latest commit does not remove it from Git history.
- Do not share recovery codes, private keys, service-role keys, payment secrets, or session cookies.

## Release and production gates

- No merge, deployment, production database change, public publishing, or financial action is authorized by this branch.
- Keep production deployments behind a protected environment and a human approval gate.
- Use separate staging and production credentials.
- Verify Supabase RLS and policies table-by-table; do not enable blanket policies without reviewing application access requirements.
- Maintain encrypted backups and periodically test restoration.
- Require signature verification and replay/idempotency protection for external webhooks.
- Log security events without logging tokens, passwords, payment details, or unnecessary personal data.

## Verification still required

- Run the repository test suite and security workflow on this branch.
- Review dependency audit findings and resolve actionable vulnerabilities.
- Verify secret scanning and push protection in GitHub settings.
- Configure and verify `main` branch protection/ruleset.
- Review Vercel access, environment variables, deployment protection, and production domain settings.
- Review Supabase authentication, RLS, service-role key handling, backups, and restore process.
- Perform an independent security review before production activation.

**No absolute-security claim:** security is an ongoing process. A green CI run alone does not establish that the application, infrastructure, accounts, or data are secure.