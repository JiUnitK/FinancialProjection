const test = require('node:test');
const assert = require('node:assert/strict');

const { CONFIG } = require('../config.js');
const {
  calculatePhaseMonthlySavings,
  calculateProjection
} = require('../projection.js');

function createDefaultScenario(overrides = {}) {
  return {
    auroraRsuTaxRate: CONFIG.scenarioDefaults.auroraRsuTaxRatePct / 100,
    jobGapMonths: CONFIG.scenarioDefaults.jobGapMonths,
    futureJhMonthlyBaseTakeHome: CONFIG.scenarioDefaults.futureJhMonthlyBaseTakeHome,
    futureAnnualRsuAfterTax: CONFIG.scenarioDefaults.futureAnnualRsuAfterTax,
    annualInvestmentReturn: CONFIG.scenarioDefaults.annualInvestmentReturnPct / 100,
    annualRetirementExpenses: CONFIG.baseline.household.annualRetirementExpenseTarget,
    ...overrides
  };
}

test('phase monthly savings match the current baseline assumptions', () => {
  const result = calculatePhaseMonthlySavings(CONFIG.baseline, createDefaultScenario());

  assert.equal(Math.round(result.rsuNetMonthly), 12362);
  assert.equal(Math.round(result.phase1MonthlySavings), 15874);
  assert.equal(Math.round(result.phase2MonthlySavings), -7078);
  assert.equal(Math.round(result.phase3MonthlySavings), 8589);
});

test('projection reaches FI in the expected baseline timeframe', () => {
  const result = calculateProjection({
    baseline: CONFIG.baseline,
    scenario: createDefaultScenario()
  });

  assert.equal(result.fiTarget, 3750000);
  assert.equal(result.currentGap, 1650000);
  assert.equal(result.yearsToFi, 5.9);
  assert.equal(result.ageAtFi, 39);
  assert.equal(result.labels.length, 16);
  assert.equal(result.portfolioSeries.length, 16);
  assert.equal(result.fiSeries.length, 16);
});

test('zero job gap starts phase 3 immediately after phase 1', () => {
  const result = calculateProjection({
    baseline: CONFIG.baseline,
    scenario: createDefaultScenario({ jobGapMonths: 0 })
  });

  assert.equal(result.jobGapMonths, 0);
  assert.equal(result.phaseFractions.phase1, 0.25);
  assert.equal(result.phaseFractions.phase3Start, 0.25);
  assert.equal(result.yearsToFi, 5.5);
  assert.equal(result.ageAtFi, 39);
});

test('large retirement spending can keep FI outside the 15-year projection window', () => {
  const result = calculateProjection({
    baseline: CONFIG.baseline,
    scenario: createDefaultScenario({ annualRetirementExpenses: 350000 })
  });

  assert.equal(result.fiTarget, 8750000);
  assert.equal(result.yearsToFi, null);
  assert.equal(result.ageAtFi, null);
  assert.equal(result.fallbackAgeUpperBound, 48);
});

test('baseline overrides affect the target and phase timing', () => {
  const customBaseline = JSON.parse(JSON.stringify(CONFIG.baseline));
  customBaseline.household.fiMultiple = 30;
  customBaseline.phases.phase1DurationMonths = 5;

  const result = calculateProjection({
    baseline: customBaseline,
    scenario: createDefaultScenario()
  });

  assert.equal(result.fiTarget, 4500000);
  assert.equal(result.phaseFractions.phase1, 5 / 12);
  assert.equal(result.phaseFractions.phase3Start, 11 / 12);
});
