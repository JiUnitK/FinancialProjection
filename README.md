# Financial Projection

This project is a lightweight, local financial independence projection tool for our household.

It exists to answer a practical question: if we keep updating our current net worth, spending, and income assumptions, how far are we from financial independence, and how do major life or career decisions change that timeline?

The tool is especially useful for testing scenarios such as:

- changing jobs
- taking a lower-paying role
- going through a temporary employment gap
- reducing recurring expenses
- maximizing HSA, IRA, and 401(k) contributions
- selling the house and moving
- planning for a larger family

## Why This Exists

We are a two-income household with one child and plans for a second eventually. Our finances include salary income, equity compensation through vesting publicly traded RSUs, retirement contributions, HSA contributions, IRA backdoor Roth contributions, a 529 account, cash reserves, and a mix of taxable and tax-advantaged investment accounts.

The goal is not to build a generic finance app. The goal is to maintain a tool that is tailored to our real life and easy to update so we can:

- refresh current wealth and assumptions without much friction
- visualize our financial horizon
- compare different life and career choices
- better understand what actually moves the timeline to FI

## Current State

Right now the project is a lightweight, browser-based calculator with a small shared JavaScript core:

- [index.html](/f:/Projects/FinancialProjection/index.html): browser UI
- [styles.css](/f:/Projects/FinancialProjection/styles.css): UI styles
- [app.js](/f:/Projects/FinancialProjection/app.js): browser interaction and chart rendering
- [config.js](/f:/Projects/FinancialProjection/config.js): centralized baseline assumptions and scenario defaults
- [projection.js](/f:/Projects/FinancialProjection/projection.js): pure projection logic used by both the app and the tests

It models a phase-based path to financial independence, with assumptions for:

- current portfolio value
- current household expenses
- pre-tax base salary
- federal income tax using 2026 married-filing-jointly standard deduction and brackets
- adjustable state income tax
- optional max HSA, IRA, and 401(k) contribution strategy using configured annual limits
- RSU compensation
- a temporary job gap
- a future role with different income characteristics
- expected investment returns
- retirement spending needed to define the FI target

The calculator plots projected portfolio growth against an FI target and shows how different assumptions affect the estimated years to financial independence.

Phases 1 through 4 of the roadmap are now complete: baseline financial assumptions live in a dedicated config, projection math is isolated, the UI clearly separates baseline settings from scenario controls, and the app is split into small static files.

## Repository Layout

- [index.html](/f:/Projects/FinancialProjection/index.html): current interactive calculator UI
- [styles.css](/f:/Projects/FinancialProjection/styles.css): shared styles for the calculator
- [app.js](/f:/Projects/FinancialProjection/app.js): DOM wiring and Chart.js rendering
- [config.js](/f:/Projects/FinancialProjection/config.js): centralized household baseline data and scenario defaults
- [projection.js](/f:/Projects/FinancialProjection/projection.js): reusable projection engine
- [tests/projection.test.js](/f:/Projects/FinancialProjection/tests/projection.test.js): regression tests for projection math
- [package.json](/f:/Projects/FinancialProjection/package.json): test command configuration
- [docs/roadmap.md](/f:/Projects/FinancialProjection/docs/roadmap.md): planned refactor and maintenance direction
- [reference](/f:/Projects/FinancialProjection/reference): monthly budget exports and asset snapshots used as source material for updates

The `reference` folder currently contains:

- monthly budget CSVs
- an asset snapshot CSV

These files are the grounding data used to keep the projection aligned with reality.

## How To Use It

Open [index.html](/f:/Projects/FinancialProjection/index.html) in a browser.

There is no build step and no backend. The current tool runs entirely client-side.

Use the sliders to test scenario changes such as:

- length of a job gap
- state income tax rate
- future pre-tax base salary
- future pre-tax annual RSU value
- expected annual investment returns
- retirement spending assumptions
- whether to maximize HSA, IRA, and 401(k) contributions

## Testing

Run the unit tests with:

```bash
npm test
```

The test suite uses Node's built-in test runner and covers the core projection math so future refactors can be checked for calculation regressions.

## Update Workflow

The intended workflow is simple:

1. Review the latest monthly budget and asset snapshot files in [reference](/f:/Projects/FinancialProjection/reference).
2. Update the baseline values in [config.js](/f:/Projects/FinancialProjection/config.js) to match current reality.
3. Open the calculator and test one or more what-if scenarios.
4. Compare how those scenarios change the FI target gap and estimated timeline.

Baseline values are now centralized, but updates are still manual. The roadmap below tracks the remaining work to make future updates easier and the app easier to maintain.

## Design Principles

This project is meant to stay:

- local and private
- lightweight
- easy to update
- trustworthy enough for directional planning
- flexible enough for scenario analysis

It is intentionally personal rather than generic. The value comes from being closely matched to our actual finances, not from supporting every possible household structure.

## Roadmap

The detailed plan is documented in [docs/roadmap.md](/f:/Projects/FinancialProjection/docs/roadmap.md). Current progress:

### Phase 1: Centralize Financial Assumptions

- [x] Identify every hard-coded financial assumption in the current tool
- [x] Create a single config object or config file for baseline values
- [x] Move values like portfolio, recurring expenses, income assumptions, ages, and phase defaults into that config
- [x] Update the app to read from the centralized config instead of inline constants
- [x] Document which values represent current reality versus scenario defaults

### Phase 2: Separate Projection Logic From UI

- [x] Extract the projection math into pure functions
- [x] Define clean inputs for baseline profile data and scenario controls
- [x] Have the UI layer call the projection engine and render returned results
- [x] Keep formatting helpers separate from core calculations where practical

### Phase 3: Separate Baseline Settings From Scenario Controls

- [x] Define which values are baseline settings and which are scenario controls
- [x] Add a settings area or equivalent UI for baseline inputs
- [x] Keep sliders or quick controls for scenario tuning
- [x] Surface currently hidden assumptions like expenses, current portfolio, FI multiple, and phase timing
- [x] Make the displayed assumptions easy to inspect before interpreting the output

### Phase 4: Break The App Into Maintainable Files

- [x] Split the current page into `index.html`, `styles.css`, and `app.js`
- [x] Move baseline data into `config.js` or a similar dedicated file
- [x] Preserve the current lightweight local workflow
- [x] Keep the file layout simple enough that future changes still feel low-friction

### Phase 5: Improve The Data Update Workflow

- [x] Define a simple manual update workflow from monthly budget reviews into the config
- [ ] Identify the minimum values that should be refreshed regularly
- [ ] Optionally explore lightweight import support for CSV-derived values
- [ ] Avoid full automation unless it clearly improves the workflow
- [ ] Document how to refresh the tool after each budgeting cycle

## Notes

This tool is for planning and exploration, not tax, legal, or investment advice. It is meant to provide directional clarity for household decision-making, especially around work, spending, family planning, and the path to financial independence.
