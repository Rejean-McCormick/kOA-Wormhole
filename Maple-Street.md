# kOA-Workflow | Wormhole pilot

[Open the offline pilot](kOA-Wormhole.html) · [Read the AI integration brief](kOA-Wormhole.md) · [Inspect the proposal catalogue](masks/destinations.json)

One logo provides a way through the ecosystem. Each product keeps its existing interface. Its workflow hides irrelevant applications and controls within the set that the person may use.

## Walk through Maple Street

1. Open the HTML file in a browser. The exercise starts with Nadia, the site supervisor. Select **All allowed**. Her Orgo navigation expands from three to eight sections, her Workroom tabs from three to six, and the extra case reference and reset action become visible. Return to **Workflow**.
2. Check one observation and type a fictional working note. Click the original four-branch logo at upper left or press Ctrl+K or Command+K. Enter Konnaxion and use **Back to Orgo**. The draft and check remain at their origin. Searching for Kristal finds another permitted destination. Escape returns focus to the logo.
3. Confirm both observations and hand off to Joëlle. Continue as the coordinator, compare the factual observation with the proposed bulletin and publish in the simulation. Continue as Mireille to verify what the shopkeeper sees.
4. Use the dark simulation bar to preview a different identity. **Full Control Panel** is a read-only design reference. In Orgo, it exposes all 26 section labels and eight Workroom tabs. Select **Restart** to begin at Luc’s inspection or return to Nadia.
5. **Workflow library** shows all fourteen workshops. Choose a workshop and participant. Expand **Controls** to inspect proposed fields, actions and prerequisites. Import original W001–W100 role JSON files in a batch. Export the proposals before closing the tab. No uploaded file is executed.

## What is implemented

This package is a standalone companion. The original applications and upstream repositories are unchanged. It demonstrates one shared interface per product, held in fixed order as the view narrows. It simulates the final handoffs in the Maple Street exercise. The Joëlle publication step bridges the D13 observation and D14 public check. The current scenario starts from sample accepted evidence.

The extra destinations and secondary sections show local previews. The catalogue is a design tool. It maps a primary work area and possible supporting tools for 170 decisions with 73 workshop participants. It contains proposed labels, not verified routes or access grants. In the hospital workshop, D11 explicitly names Konnaxion for the collective C8 issue. The original systems list omits it. The proposal preserves that destination and omits patient content.

The working view uses simulated entitlements. The role picker and catalogue are facilitator controls. Do not use them as production controls. No authentication, real records, external connections, publication, persistence across refreshes or live approvals are involved. Existing products must check every request themselves. Pass a validated work reference and fetch a minimal permitted response at each destination.

## Files and reproducibility

- `masks/visibility.js` contains the generic projection. Supply an ordered inventory with stable IDs, already-admitted IDs, relevant IDs and any essential IDs. An excluded parent blocks its children. A needed child can keep an admitted parent in view.
- `masks/road.js` contains fictional admission and relevance sets, the five-step local switch and action checks.
- `masks/catalog.js` extracts navigation data from existing workshop and role sources. `masks/routes.json` holds the curated baseline proposals. `masks/suggestions.js` adds generic controls from evidence and dependency flags. Explicit product-side bindings still need owner review.
- `masks/orgo.json` mirrors the section IDs, labels, permissions and descriptions in [Orgo profiles](https://github.com/Rejean-McCormick/Orgo/blob/117d7e99b1014243e94a25ddec7d13f77afa1708/apps/web/src/orgo/profiles.ts).
- `source/data` contains four unchanged input files from [kOA-Workflow main](https://github.com/Rejean-McCormick/kOA-Workflow/tree/86c7849dce0d94b89a933aad652fa16b9a52c863/data). The four inputs also match v1.1.0. This edition includes all 100 verified role files under `source/data/roles`. The standalone street pilot still offers manual import. The v2 shell already indexes all 100.
- `pilot/` contains the street pilot. `ui/` contains the v2 shell. The [mark provenance](assets/SOURCE.md) and [DM Sans licence](assets/OFL-DMSans.txt) accompany the local assets.

Build and test with Node.js 24. The optional browser test requires Playwright and Chromium. Set `CHROME_BIN` to the executable path if using an external Chromium installation.

```sh
node build.js
node --test masks/*.test.js
node browser-test.js
```

For the next AI, read the [navigation brief](kOA-Wormhole-Navigation.md) and apply the [new direction](kOA-Wormhole.md). Workflow steps may be composed dynamically. A workflow can only select and mask existing product controls. Treat that distinction as a design invariant.

