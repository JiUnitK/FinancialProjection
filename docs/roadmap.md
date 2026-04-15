# Financial Projection Roadmap

## Goal

Make the FI projection tool easier to maintain, easier to trust, and easier to update as real financial assumptions change over time.

## Guiding Approach

Keep the tool lightweight and local, but refactor it so that:

- baseline financial values live in one clear source of truth
- scenario inputs are clearly separated from real-life profile data
- projection math is isolated from UI code
- future updates can happen without digging through app logic

## Phase 1: Centralize Financial Assumptions

### Objective

Move hard-coded values out of the inline calculator logic and into a dedicated configuration structure.

### Why This Comes First

The current version mixes real financial assumptions directly into the page script. That makes updates error-prone and increases the risk that the calculator drifts away from the household's actual finances.

### Tasks

- identify every hard-coded financial assumption in the current tool
- create a single config object or config file for baseline values
- move values like portfolio, recurring expenses, income assumptions, ages, and phase defaults into that config
- update the app to read from the centralized config instead of inline constants
- document which values represent current reality versus scenario defaults

### Expected Outcome

There is one obvious place to update real-world values without modifying the calculator logic itself.

## Phase 2: Separate Projection Logic From UI

### Objective

Refactor the calculation engine so the math is independent from the DOM and chart rendering.

### Why This Matters

Right now the UI and projection logic are tightly coupled in one file. Separating them will make the model easier to test, extend, and reason about.

### Tasks

- extract the projection math into pure functions
- define clean inputs for baseline profile data and scenario controls
- have the UI layer call the projection engine and render returned results
- keep formatting helpers separate from core calculations where practical

### Expected Outcome

The projection engine can be reused and adjusted without rewriting UI code.

## Phase 3: Separate Baseline Settings From Scenario Controls

### Objective

Make it visually clear which values are part of everyday financial reality and which values are "what-if" assumptions.

### Why This Matters

Some values should change only when life changes, while others should stay interactive for exploration. Mixing those together makes the tool harder to trust and harder to update.

### Tasks

- define which values are baseline settings and which are scenario controls
- add a settings area or equivalent UI for baseline inputs
- keep sliders or quick controls for scenario tuning
- surface currently hidden assumptions like expenses, current portfolio, FI multiple, and phase timing
- make the displayed assumptions easy to inspect before interpreting the output

### Expected Outcome

The app clearly distinguishes "this is our current reality" from "this is a projection assumption."

## Phase 4: Break The App Into Maintainable Files

### Objective

Reduce the burden of working in a single large HTML file.

### Why This Matters

Even if the app stays fully static, splitting structure, styles, configuration, and logic will make future changes much easier.

### Tasks

- split the current page into `index.html`, `styles.css`, and `app.js`
- move baseline data into `config.js` or a similar dedicated file
- preserve the current lightweight local workflow
- keep the file layout simple enough that future changes still feel low-friction

### Expected Outcome

The codebase becomes easier to navigate and maintain without adding unnecessary complexity.

### Status

Complete. The browser app is now split into `index.html`, `styles.css`, and `app.js`, with financial assumptions in `config.js` and projection math in `projection.js`. The old `fi_phase_projection.html` file remains as a compatibility redirect.

## Phase 5: Improve The Data Update Workflow

### Objective

Make it easier to keep the calculator aligned with monthly budget and asset data.

### Why This Matters

The reference CSV files are already part of the project, so the calculator should be able to stay in sync with them more easily over time.

### Tasks

- define a simple manual update workflow from monthly budget reviews into the config
- identify the minimum values that should be refreshed regularly
- optionally explore lightweight import support for CSV-derived values
- avoid full automation unless it clearly improves the workflow
- document how to refresh the tool after each budgeting cycle

### Expected Outcome

Updating the tool becomes a repeatable process instead of an ad hoc code edit.

## Suggested Delivery Order

1. Centralize assumptions.
2. Separate projection logic from UI.
3. Distinguish baseline settings from scenario controls.
4. Split the app into maintainable files.
5. Improve the budgeting-data update workflow.

## Definition Of Done For The Refactor

- financial assumptions are easy to find and edit
- the calculator logic is separated from presentation concerns
- the tool clearly distinguishes baseline reality from scenario exploration
- updating the model no longer requires hunting through inline code
- the workflow for future financial updates is documented
