# Contributors & Open-Source Network — 44MS16_09

**Product:** MercySoul Dominion Contributors  
**Module ID:** 44ms16_09  
**Route:** `/contributors.html`  
**Source of truth:** GitHub public contributors API for `kuyoung44/mercysoul`  
**Implementation:** Static HTML, CSS and browser JavaScript served by the existing Express static-file middleware.

## Delivered scope

- Mobile-first contributor directory.
- Reads public contributor accounts and contribution counts from GitHub at page load.
- Links each contributor directly to their public GitHub profile.
- Shows a repository project card and links to open issues and new issue creation.
- Documents the contribution pathway.
- Explicitly distinguishes public commit activity from identity, skill, employment, endorsement or maintainer authority.
- Handles API errors, empty responses and GitHub rate limiting.
- Uses DOM text nodes for API-provided labels; does not inject untrusted profile data as HTML.
- Does not create accounts, persist profiles, grant permissions, or store visitor input.

## Data and privacy boundaries

The page requests only the public contributors endpoint for the MercySoul repository. GitHub may return public account names, avatars, profile URLs and contribution counts. The page does not request email addresses, private repositories, private activity, or user location. Data is not persisted by this module. GitHub API availability and anonymous rate limits apply.

A contribution count is a repository activity signal only. It is not identity verification, skill certification, employment history, endorsement, or authorization. Maintainer status and write permissions must be separately granted and checked by repository owners.

## Contribution process

1. Read the repository README and any contribution guidance.
2. Select an issue or propose a focused issue.
3. Work in a fork or feature branch.
4. Submit a pull request with scope, tests and limitations.
5. Require review before merging.

## Security and operations

- No credentials or API tokens are embedded.
- No write-capable GitHub API calls are made from the browser.
- No database, authentication system, or paid service is introduced.
- The page is served as a static asset by the existing Express app.
- GitHub API failure does not prevent access to repository links and contribution guidance.

## Verification status

Source files committed to the default branch are not proof of a successful build or production release. Verify the deployed route, mobile rendering, browser console, and GitHub API response after the hosting platform completes a deployment.
