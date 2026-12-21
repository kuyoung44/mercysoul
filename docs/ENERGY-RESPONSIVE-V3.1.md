# MercySoul Dominion 44MS16 Energy-Responsive V3.1

## Visual reference
The V3.0 Projects screenshot supplied by the Founder is the visual baseline: black canvas, restrained gold accents, Ankh mark, 44MS16 Intelligence & Guardian identity, rounded project panel, and compact mobile bottom navigation.

## MVP route
- `/dominion-control.html` — standalone, mobile-first Projects and operating-mode surface.
- Reuses the existing static Express public-file serving; no new hosting service or paid dependency.

## Behavior delivered in this slice
- Explicit REST / STEADY / FLOW selection.
- Selection is reversible and stored in browser localStorage.
- Project name and next verifiable milestone can be recorded locally.
- Every project is labelled `RECORDED LOCALLY · NOT VERIFIED`; no progress is fabricated.
- Queue and device connection are clearly labelled as not connected / not verified.

## Governance
- Never infer energy, mood, health, or capacity from biometrics, typing, activity, or device sensors.
- No Android settings are changed by this page.
- No job execution, GitHub writes, deployment, database mutation, secret access, billing, or permission change is performed.
- Existing Command Center / Command Bridge remain the execution path and approval boundary.
- The registered Samsung remains offline; device-side verification is pending.

## Deliberate MVP limitations
This first UI slice does not yet provide server-side durable mode sync, real job pause/resume, notification batching, or live device telemetry. Those require separately reviewed integration and tests. Browser-local data may be lost if browser site data is cleared.

## Verification plan
1. Open the route on a narrow mobile viewport.
2. Switch all three modes and confirm the selected mode persists after reload.
3. Add a project and confirm both fields render as text, not executable markup.
4. Confirm no network requests or Android setting changes are triggered by mode selection or project entry.
5. Follow-up slice: durable queue/checkpoint contracts and Command Center integration, then tests and preview PR.
