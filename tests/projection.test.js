const test = require('node:test');
const assert = require('node:assert/strict');

const { CONFIG } = require('../config.js');
const {
  calculateAnnualNetIncome,
  calculateFederalIncomeTax,
  calculateTaxAdvantagedContributions,
  calculatePhaseMonthlySavings,
  calculateProjection
} = require('../projection.js');

function createDefaultScenario(overrides = {}) {
  return {
    stateIncomeTaxRate: CONFIG.scenarioDefaults.stateIncomeTaxRatePct / 100,
    jobGapMonths: CONFIG.scenarioDefaults.jobGapMonths,
    futureJhAnnualBaseSalary: CONFIG.scenarioDefaults.futureJhAnnualBaseSalary,
    futureAnnualRsuValue: CONFIG.scenarioDefaults.futureAnnualRsuValue,
    annualInvestmentReturn: CONFIG.scenarioDefaults.annualInvestmentReturnPct / 100,
    annualRetirementExpenses: CONFIG.baseline.household.annualRetirementExpenseTarget,
    ...overrides
  };
}

test('federal income tax uses the configured MFJ brackets', () => {
  assert.equal(calculateFederalIncomeTax(24800, CONFIG.baseline.tax.federalBrackets), 2480);
  assert.equal(calculateFederalIncomeTax(100800, CONFIG.baseline.tax.federalBrackets), 11600);
  assert.equal(Math.round(calculateFederalIncomeTax(480151, CONFIG.baseline.tax.federalBrackets)), 106560);
});

test('annual pre-tax income converts to annual net income through federal and state tax', () => {
  const result = calculateAnnualNetIncome(512351, CONFIG.baseline.tax, 0.05);

  assert.equal(result.taxableFederalIncome, 480151);
  assert.equal(result.taxableStateIncome, 512351);
  assert.equal(Math.round(result.federalIncomeTax), 106560);
  assert.equal(Math.round(result.stateIncomeTax), 25618);
  assert.equal(Math.round(result.netIncome), 380173);
});

test('pre-tax contributions reduce federal and state taxable income', () => {
  const result = calculateAnnualNetIncome(512351, CONFIG.baseline.tax, 0.05, 57750);

  assert.equal(result.taxableFederalIncome, 422401);
  assert.equal(result.taxableStateIncome, 454601);
  assert.equal(result.preTaxDeductions, 57750);
  assert.equal(Math.round(result.federalIncomeTax), 88080);
  assert.equal(Math.round(result.stateIncomeTax), 22730);
  assert.equal(Math.round(result.netIncome), 401541);
});

test('max tax-advantaged contributions use configured household limits by phase', () => {
  const phase1 = calculateTaxAdvantagedContributions(
    CONFIG.baseline,
    {
      jhBaseSalary: CONFIG.baseline.income.jhCurrentAnnualBaseSalary,
      monicaBaseSalary: CONFIG.baseline.income.monicaAnnualBaseSalary
    },
    true
  );
  const phase2 = calculateTaxAdvantagedContributions(
    CONFIG.baseline,
    { monicaBaseSalary: CONFIG.baseline.income.monicaAnnualBaseSalary },
    true
  );

  assert.deepEqual(phase1, {
    hsa: 8750,
    jh401k: 24500,
    monica401k: 24500,
    ira: 15000,
    preTaxTotal: 57750,
    afterTaxTotal: 15000,
    total: 72750
  });
  assert.deepEqual(phase2, {
    hsa: 8750,
    jh401k: 0,
    monica401k: 24500,
    ira: 15000,
    preTaxTotal: 33250,
    afterTaxTotal: 15000,
    total: 48250
  });
});

test('phase monthly savings match the current baseline assumptions', () => {
  const result = calculatePhaseMonthlySavings(CONFIG.baseline, createDefaultScenario());

  assert.equal(Math.round(result.phase1MonthlyNetIncome), 31681);
  assert.equal(Math.round(result.phase2MonthlyNetIncome), 6493);
  assert.equal(Math.round(result.phase3MonthlyNetIncome), 24234);
  assert.equal(Math.round(result.phase1MonthlySavings), 19803);
  assert.equal(Math.round(result.phase2MonthlySavings), -5385);
  assert.equal(Math.round(result.phase3MonthlySavings), 12356);
});

test('projection reaches FI in the expected baseline timeframe', () => {
  const result = calculateProjection({
    baseline: CONFIG.baseline,
    scenario: createDefaultScenario()
  });

  assert.equal(result.fiTarget, 3750000);
  assert.equal(result.currentGap, 1650000);
  assert.equal(result.yearsToFi, 5.2);
  assert.equal(result.ageAtFi, 38);
  assert.equal(result.labels.length, 16);
  assert.equal(result.portfolioSeries.length, 16);
  assert.equal(result.fiSeries.length, 16);
});

test('max tax-advantaged scenario improves timeline through pre-tax savings', () => {
  const baselineResult = calculateProjection({
    baseline: CONFIG.baseline,
    scenario: createDefaultScenario()
  });
  const maxContributionResult = calculateProjection({
    baseline: CONFIG.baseline,
    scenario: createDefaultScenario({ maximizeTaxAdvantaged: true })
  });

  assert.equal(Math.round(maxContributionResult.phaseSavings.phase1MonthlySavings), 21584);
  assert.equal(Math.round(maxContributionResult.phaseSavings.phase2MonthlySavings), -4917);
  assert.equal(Math.round(maxContributionResult.phaseSavings.phase3MonthlySavings), 13751);
  assert.equal(maxContributionResult.yearsToFi, 4.9);
  assert.ok(maxContributionResult.yearsToFi < baselineResult.yearsToFi);
});

test('zero job gap starts phase 3 immediately after phase 1', () => {
  const result = calculateProjection({
    baseline: CONFIG.baseline,
    scenario: createDefaultScenario({ jobGapMonths: 0 })
  });

  assert.equal(result.jobGapMonths, 0);
  assert.equal(result.phaseFractions.phase1, 0.25);
  assert.equal(result.phaseFractions.phase3Start, 0.25);
  assert.equal(result.yearsToFi, 4.8);
  assert.equal(result.ageAtFi, 38);
});

test('large retirement spending can still be reached inside the 15-year projection window', () => {
  const result = calculateProjection({
    baseline: CONFIG.baseline,
    scenario: createDefaultScenario({ annualRetirementExpenses: 350000 })
  });

  assert.equal(result.fiTarget, 8750000);
  assert.equal(result.yearsToFi, 14.2);
  assert.equal(result.ageAtFi, 47);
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
