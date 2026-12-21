# Wormhole | Source ledger and integration boundaries

The links below pin the reviewed source revisions. These snapshots document possible destinations. Each installation must resolve current availability and access again.

## Discovery

- **Workflow.** The four workshop inputs match both the [initial snapshot](https://github.com/Rejean-McCormick/kOA-Workflow/tree/86c7849dce0d94b89a933aad652fa16b9a52c863/data) and [v1.1.0 sources](https://github.com/Rejean-McCormick/kOA-Workflow/tree/831d721e632e7dc14f53ec08a3bf08c197d00152/data). The latter also supplies [W001–W100](https://github.com/Rejean-McCormick/kOA-Workflow/tree/831d721e632e7dc14f53ec08a3bf08c197d00152/data/roles). Use the active decision, actor and pending evidence to rank useful work areas. Treat free-text station names as suggestions requiring a product-owned binding.
- **kOA Graph and GitHub Audit.** The [world index](https://github.com/Rejean-McCormick/kOA-Digital-Ecosystem-GitHub-Audit/blob/bba6826cc1236bca600ef70c11cecf389612d196/docs/data/koa-world-connections.v1.json) links 13 Mosaic scenarios to bilingual labels, keywords and application references. The [connections](https://github.com/Rejean-McCormick/kOA-Digital-Ecosystem-GitHub-Audit/blob/bba6826cc1236bca600ef70c11cecf389612d196/docs/data/koa-connections.json) describe 24 functional chains and four paths. The [graph viewer](https://github.com/Rejean-McCormick/kOA-Digital-Ecosystem-GitHub-Audit/blob/bba6826cc1236bca600ef70c11cecf389612d196/docs/assets/focused-graph.js) also loads an eKole overlay. [Education](https://rejean-mccormick.github.io/kOA-Digital-Ecosystem-GitHub-Audit/?lang=fr&parcours=ekole#cartographie) and [UCKK](https://rejean-mccormick.github.io/kOA-Digital-Ecosystem-GitHub-Audit/?lang=fr&parcours=koali&ksm-kind=node&ksm-ref=koali-uckk#cartographie) open explanatory maps. Keep their links separate from operational actions. [Qualification applies to individual relationships](https://github.com/Rejean-McCormick/kOA-Digital-Ecosystem/blob/67f1d52fa8e0076281f4018c488d077e0c9c34ed/docs/inventory/GRAPH_FOCUS.md).

## Destination identity

- **Konnaxion.** The [seven universe packages](https://github.com/Rejean-McCormick/Konnaxion-Worlds/tree/597bcb0c8ff41410a8e0dc7e7e6ac77bb365f089/universes) describe 68 worlds. The [Mosaic manifest](https://github.com/Rejean-McCormick/Konnaxion-Worlds/blob/597bcb0c8ff41410a8e0dc7e7e6ac77bb365f089/universes/koali-scenario-mosaic/universe.yaml) identifies private simulations. Preserve the pair `universe_key / world_key`. The [WorldSwitcher](https://github.com/Rejean-McCormick/Konnaxion/blob/860e0d1e50d0b9d233177dfb8fbdbae5b69a6d58/frontend/components/worlds/WorldSwitcher.tsx) filters by universe, prioritizes recent worlds and checks the current release and world status. Pack presence alone cannot establish availability.
- **eKole.** Keep [Québec](https://github.com/Rejean-McCormick/Ekole-Quebec/blob/632cf3150842472edd08cafaad3c3feb809be5c3/pack.json) (`primaire-qc`, 202 candidate courses) and [Pastorale](https://github.com/Rejean-McCormick/Ekole-Pastorale/blob/6ad747a0d548f7b96256da5e1f0bfb0df884bd7e/pack.json) (`ecole-pastorale`, 32 unpublished courses) distinct. Qualify course IDs with the owning pack and version. Preserve each pack’s publication status.
- **University sites.** Moodle’s [public site context](https://github.com/Rejean-McCormick/UCKK/blob/47c2cb8dc9c4ac34240776a2cbceca3591cc5010/local/uckk/classes/local/public_site_context.php) maps resolved themes to `uckk`, `ucc` and `math`. These are presentation identities. Moodle retains course, media and enrolment authority. A theme switch grants no access.

## Activation and return

Start with the Koali Spaces [ModuleSelector](https://github.com/Rejean-McCormick/Koali-Spaces/blob/7538127f777e95b9049bb45f45967aad199c8928/src/components/shell/ModuleSelector.tsx). Filter before ranking or exposing suggestions. The [capability projection](https://github.com/Rejean-McCormick/Koali-Spaces/blob/7538127f777e95b9049bb45f45967aad199c8928/docs/03-space-model/04-capability-projection.md) cannot grant access. Use the [server resolver](https://github.com/Rejean-McCormick/Koali-Spaces/blob/7538127f777e95b9049bb45f45967aad199c8928/src/lib/surfaces/resolve-surface.server.ts) for admitted routes and runtime readiness. The destination product must validate the current identity, scope, object and operation on every read and write. Recheck on return. Keep drafts, sensitive data and history isolated by user, application and context.

## User-supplied interface guide

`senior-interface-ux-patterns-v2/UX_PATTERN_MATRIX.md` in the attached guide informs the following checks.

- **UX-01, UX-05** — Search by intent and object. Show the owner and context beside ambiguous titles.
- **UX-11, UX-12** — Preserve the return point. Reveal the full permitted map on demand.
- **UX-15, UX-16** — Prioritize the dominant task and keep a single destination for each operation.
- **UX-17, UX-18** — Show actual readiness, a recovery action and the next step. Preserve available functions and protections when simplifying.
