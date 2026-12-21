# kOA-Workflow | Wormhole and interface masking

## Brief for the next AI

Make the existing kOA logo in the upper-left corner of every application the common entry point to the ecosystem. One click opens **Wormhole**. A person can resume work, follow the next handoff, search permitted destinations or return to the current application’s home. Keep the logo reachable even with only one application available.

**Personalize by subtraction.** Treat the richest existing interface as a map of available controls. Preserve its pages, component identities, order, terminology and behaviour. Mask irrelevant applications, sections, tabs, panels, fields and actions in place. Let the remaining layout close gaps. Maintain one business page across roles. Avoid generating role-specific pages or assembling a new dashboard from fragments.

## Decide what appears

Resolve the active identity, organization, World, role, case, workflow step and evidence version. Apply the product’s authorization decision first. Use the workflow to narrow attention within that boundary.

| State | Behaviour |
| --- | --- |
| Ungranted | Exclude protected data and controls from responses, search, counts, history suggestions and rendered content. Reject direct access at the owner service. |
| Permitted but masked | Omit from the working view. Allow deliberate discovery through Wormhole search or **All permitted destinations**. A temporary reveal retains the same privileges. |
| Awaiting a prerequisite | Keep the relevant action visible and disabled. Explain the missing evidence, responsible role and safe next step. Enforce readiness again on submission. |
| Required now | Show the task, necessary context, evidence, primary action and recovery path. Preserve required warnings and accessibility controls. |

If an essential step lacks permission, offer a safe handoff to an authorized recipient. Never grant access through a profile change. Konfid supplies scoped policy decisions where integrated. Each product enforces its own reads and writes.

## Extend existing code

The following anchors come from repositories under `Rejean-McCormick`. Verify them against the active checkouts before editing.

- **Koali-Spaces** — Start with `docs/04-shell/01-module-selector.md` and `src/components/shell/ModuleSelector.tsx`. Reuse admitted modules, safe routes and health checks. Keep `ProductSurfaceSelector.tsx` responsible for surface selection. The closed schema in `contracts/koa/product-surface-profile.schema.json` already supports navigation items, widgets, commands and inspector references. Keep fine-grained masks in a separate product-owned mapping. Preserve `ks_surface` on permitted returns. Standalone products must remain usable without the shell.
- **Orgo** — Inspect `apps/web/src/orgo/profiles.ts`, `OrgoApp.tsx` and `InteractionSurfaces.tsx`. Eight profiles already narrow the application’s 26 sections. The Full Control Panel enumerates all sections before permission filtering. Reuse `/workrooms/{id}/{lens}` with the existing overview, actions, plan, decisions, evidence, people, timeline and review lenses.
- **Konnaxion** — In `frontend/components/layout-components/LogoTitle.tsx`, preserve the current World-aware suite home as an explicit Wormhole destination. Retain the adjacent suite chooser. Existing Ethikos routes include `/ethikos/decide/results`, `/ethikos/impact/tracker` and `/ethikos/impact/feedback`. Keep those routes inside the product namespace when hosted.

## Integrate in this order

1. Inventory stable control IDs on one Orgo Workroom. Map two roles against the same record. Give the foreperson the plan and open actions. Give the inspector the applicable revision, evidence and review. Advance a step and verify that the correct action appears without replacing the page.
2. Connect the logo to registered destinations. Pass only an approved reference and a validated return location. Resolve data again at the destination. Keep private drafts with their owner. Preserve keyboard focus, filters and scroll on return.
3. Follow a street reopening from Orgo to Konnaxion. Orgo owns Cases and Tasks. Konnaxion owns civic decisions and accountability. Show residents only approved public information and feedback. Keep a union staffing concern separate. Consult `kOA-Digital-Ecosystem/docs/target/BOUNDARIES.md` for B-CIVIC-01 and B-CIVIC-02. Opening a route creates no operational effect.

## Acceptance tests

- Open and dismiss Wormhole by keyboard. Restore focus to the logo. Cancel a departure with unsaved work and verify the draft survives.
- Follow a masked permitted deep link. Then revoke access and retry via search, browser Back, a saved link and a pending submission. Verify denial without stale labels, data or counts.
- Refuse a handoff and verify the outgoing owner retains responsibility. Accept it and resume at the correct evidence version. Withdraw evidence for one street segment and preserve independent work on the other.

## Phase two | All 100 workflows

The v2 package now includes the W001–W100 sources from kOA-Workflow 1.1.0 at `831d721e`. Check for newer sources and see `kOA-Wormhole-Navigation.md` before integration. For every step and interruption, record the actor, application, stable destination, required controls, revealable extras, prerequisites, recipient and return path. Flag unmatched routes for owner review. Test each role with and without interruption. Reuse verified mappings across workflows and document exceptions.
