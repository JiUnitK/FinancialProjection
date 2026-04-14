# Financial Projection

This project is a lightweight, local financial independence projection tool for our household.

It exists to answer a practical question: if we keep updating our current net worth, spending, and income assumptions, how far are we from financial independence, and how do major life or career decisions change that timeline?

The tool is especially useful for testing scenarios such as:

- changing jobs
- taking a lower-paying role
- going through a temporary employment gap
- reducing recurring expenses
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

Right now the project is a static, browser-based calculator implemented in a single HTML file:

- [fi_phase_projection.html](/f:/Projects/FinancialProjection/fi_phase_projection.html)

It models a phase-based path to financial independence, with assumptions for:

- current portfolio value
- current household expenses
- base income
- RSU compensation
- a temporary job gap
- a future role with different income characteristics
- expected investment returns
- retirement spending needed to define the FI target

The calculator plots projected portfolio growth against an FI target and shows how different assumptions affect the estimated years to financial independence.

## Repository Layout

- [fi_phase_projection.html](/f:/Projects/FinancialProjection/fi_phase_projection.html): current interactive calculator
- [docs/roadmap.md](/f:/Projects/FinancialProjection/docs/roadmap.md): planned refactor and maintenance direction
- [reference](/f:/Projects/FinancialProjection/reference): monthly budget exports and asset snapshots used as source material for updates

The `reference` folder currently contains:

- monthly budget CSVs
- an asset snapshot CSV

These files are the grounding data used to keep the projection aligned with reality.

## How To Use It

Open [fi_phase_projection.html](/f:/Projects/FinancialProjection/fi_phase_projection.html) in a browser.

There is no build step and no backend. The current tool runs entirely client-side.

Use the sliders to test scenario changes such as:

- RSU tax treatment
- length of a job gap
- future monthly take-home pay
- future annual RSU value
- expected annual investment returns
- retirement spending assumptions

## Testing

Run the unit tests with:

```bash
npm test
```

The test suite uses Node's built-in test runner and covers the core projection math so future refactors can be checked for calculation regressions.

## Update Workflow

The intended workflow is simple:

1. Review the latest monthly budget and asset snapshot files in [reference](/f:/Projects/FinancialProjection/reference).
2. Update the calculator's baseline assumptions to match current reality.
3. Open the calculator and test one or more what-if scenarios.
4. Compare how those scenarios change the FI target gap and estimated timeline.

At the moment, baseline values are still hard-coded directly in the HTML/JavaScript. That means updates are manual. The roadmap documents the plan to centralize assumptions and make recurring updates much easier.

## Design Principles

This project is meant to stay:

- local and private
- lightweight
- easy to update
- trustworthy enough for directional planning
- flexible enough for scenario analysis

It is intentionally personal rather than generic. The value comes from being closely matched to our actual finances, not from supporting every possible household structure.

## Roadmap

The planned next steps are documented in [docs/roadmap.md](/f:/Projects/FinancialProjection/docs/roadmap.md). In short, the project is headed toward:

- centralized financial assumptions
- separation of projection logic from UI code
- clearer distinction between baseline household data and what-if scenario controls
- splitting the single HTML file into maintainable files
- a cleaner workflow for updating the tool from monthly budget reviews

## Notes

This tool is for planning and exploration, not tax, legal, or investment advice. It is meant to provide directional clarity for household decision-making, especially around work, spending, family planning, and the path to financial independence.
