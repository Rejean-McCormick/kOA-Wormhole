# kOA Wormhole | Finding the right place

## Decision

A person should be able to move from the current task to a precise destination, do something there, and return to the same point. **One logo opens one search field.** The shortest route is usually the next piece of work, a place the person already knows, or the place they just left.

Keep the full ecosystem as a searchable index. Display only a few relevant options until the person asks for more. An existing application owns the screen at the destination. Its own controls are masked in place according to the active role and task.

## The interaction to build

1. **Open.** The top-left mark and Ctrl/Cmd+K open the same panel. Give focus to the search field. Show the current context and provide a predictable way out.
2. **Choose.** With no query, offer the exact return point, the next relevant destination, personal pins and recent work. Remove duplicates by destination identity. A task recommendation must be labelled as a suggestion if it comes from an example.
3. **Find.** Accept a person’s vocabulary, spelling variants, product names, object titles and identifiers. Show the title and enough context to tell two similarly named places apart. Arrow keys move selection. Enter opens the selected item. Escape restores focus.
4. **Jump.** Ask the destination to resolve a stable reference. If the answer is unambiguous and admitted, land directly on its object or view. Navigation alone never publishes, approves, enrols or starts an operation.
5. **Return.** Retain the source’s view, version, selection, scroll and local draft under its own authority. Give the person a single route back. On re-entry, check the destination again. A different institution receives no copy of the draft.

## Four examples that determine the design

| Input | What the user sees | Why the distinction matters |
| --- | --- | --- |
| `UCCKK` or `UCKK` | Univers-Cité King Klown with an academic label, and a distinct Konnaxion world under Konvergence Koali | The shorthand alone does not identify the intended activity. |
| `UC math cours` or `UCChrétien cours` | The named university and its Courses view | The same Moodle path can belong to different resolved academic sites. A URL string alone is insufficient. |
| `Lévis génie décisions`, then `UNESCO éducation` | The Decisions view first for Lévis engineering, then for UNESCO education | A portable view can follow the jump. A local topic, private note or approval cannot. |
| `W031 D06` | Workflow Studio at the web editor’s publication step | The simulator displays the unmet prerequisite. The jump never executes the step. |

Keep **Ékole Québec** and **Ékole Pastorale** as sibling destinations, each with its own course identifiers and publication state. Both use the shared Ékole engine. The number of packs does not set a limit on the number of institutions. Add another institution through its own registry entry and grants.

A Konnaxion universe contains worlds. A suite such as ethiKos or KonnectED provides a view within a world. A university site and an Ékole curriculum pack are independent dimensions. Do not force an academic site under a civic universe simply because they share a name.

## What changes in the existing products

| Existing behaviour | Integration decision |
| --- | --- |
| Koali Spaces lists modules in the upper-left selector and may render a static identity when only one is active. | Use the logo as the entry point even with one admitted product. Its own objects and the return point remain useful. |
| Konnaxion has a World switcher, a suite chooser and a logo leading to suite home. | Retain local switching for frequent work. Route the global search through the same owner resolver. Preserve suite home as an explicit destination. |
| Orgo already has eight profiles and 26 sections. | Narrow the already permitted sections and controls. Do not fork the Workroom for every profession. |
| kOA Graph and GitHub Audit describe relationships, including 13 Koali workshops. | Use verified names and editorial keywords for discovery. Put provenance, maps and diagnostics behind the relevant context. A graph edge never grants authority. |
| Workflow Studio owns rehearsal state and evidence. | Open the existing case and step. Keep optional interruptions distinct from baseline decision IDs. |

## How to resolve a jump at production scale

The local reference implementation uses a pinned catalogue. For real use, let each product return a minimal list of permitted results and revalidate the selected item on open. The shell should request a bounded result set from each relevant provider and cancel obsolete searches. Keep private results and caches isolated by person, organization and active scope.

| Destination family | Stable reference for owner resolution |
| --- | --- |
| Konnaxion | Universe key, world key, approved release, suite, route, and only a valid local object |
| Ékole | Institution, pack, content version, audience, course, activity or step |
| University | Resolved site, admitted surface, course or object and return point |
| Workflow | Case or role ID, edition and local decision ID |
| Graph | Pinned source, path and optional node or branch, explicitly for reference |

**Ordering.** Filter by permission and availability before counting, suggesting or ranking. Rank exact references first, then precise names and action matches. Use the current task, pins and recency to break ties. Never turn a weak match into a silent change of identity. Keep a deliberate route to other permitted places through search or Browse.

**Recovery.** During an outage, distinguish unavailable from unverified. Preserve the origin if a target fails. If a world or course version changes, return to the nearest verified collection and explain what changed. Recheck rights when restoring a pin or history item. Remove revoked labels, counts, cached results and routes. If a change would discard work, offer to stay or resolve the draft first.

## What to test with people

Compare the current navigation with Wormhole on the same tasks. Include a first-time teacher, a returning coordinator and an eight-year-old using a supervised profile. Test finding a familiar course, resolving UCKK, changing worlds without losing a working view, resuming a draft and recovering from a missing destination.

Track time to the correct object, wrong-place arrivals, Back operations, lost drafts, and whether the intended person can name the next action. A successful search that lands on the wrong institution counts as a failure. Use aggregate measurements and fictional cases. The automated checks verify routing mechanics. They do not establish a measured productivity gain.

## Scope of this handoff

This is an offline demonstration. The multi-context exploration profile intentionally exposes a wide fictional catalogue. The Québec teacher and child profiles illustrate narrower projections. They are not deployed access policies. The host switches between French and English. Course titles retain source wording and the embedded training tools retain their own language.

The two embedded simulations use local data. Academic and civic destinations are previews. A separate online map link opens the public documentation only when selected. The host retains local drafts and history during the visit. A profile switch clears them after confirmation. Persistent pins depend on browser storage. No change has been published to the application repositories.

