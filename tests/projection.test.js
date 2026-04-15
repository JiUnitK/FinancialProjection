const test = require('node:test');
const assert = require('node:assert/strict');

const { CONFIG } = require('../config.js');
const {
  calculateMonthlyBaseTakeHome,
  calculatePhaseMonthlySavings,
  calculateProjection
} = require('../projection.js');

function createDefaultScenario(overrides = {}) {
  return {
    rsuTaxRate: CONFIG.scenarioDefaults.rsuTaxRatePct / 100,
    jobGapMonths: CONFIG.scenarioDefaults.jobGapMonths,
    futureJhAnnualBaseSalary: CONFIG.scenarioDefaults.futureJhAnnualBaseSalary,
    futureAnnualRsuValue: CONFIG.scenarioDefaults.futureAnnualRsuValue,
    annualInvestmentReturn: CONFIG.scenarioDefaults.annualInvestmentReturnPct / 100,
    annualRetirementExpenses: CONFIG.baseline.household.annualRetirementExpenseTarget,
    ...overrides
  };
}

test('annual pre-tax base salary converts to monthly take-home', () => {
  assert.equal(
    Math.round(calculateMonthlyBaseTakeHome(CONFIG.baseline.income.jhCurrentAnnualBaseSalary, CONFIG.baseline.income.baseSalaryTaxRate)),
    10590
  );
  assert.equal(
    Math.round(calculateMonthlyBaseTakeHome(CONFIG.scenarioDefaults.futureJhAnnualBaseSalary, CONFIG.baseline.income.baseSalaryTaxRate)),
    9000
  );
});

test('phase monthly savings match the current baseline assumptions', () => {
  const result = calculatePhaseMonthlySavings(CONFIG.baseline, createDefaultScenario());

  assert.equal(Math.round(result.jhCurrentMonthlyBaseTakeHome), 10590);
  assert.equal(Math.round(result.monicaMonthlyBaseTakeHome), 4800);
  assert.equal(Math.round(result.futureJhMonthlyBaseTakeHome), 9000);
  assert.equal(Math.round(result.auroraRsuNetMonthly), 12362);
  assert.equal(Math.round(result.futureRsuNetMonthly), 6667);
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
