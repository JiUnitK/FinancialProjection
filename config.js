(function (root, factory) {
  const exports = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exports;
  }
  root.FIProjectionConfig = exports;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const CONFIG = {
    // Baseline values represent current household reality and should be updated
    // as finances change over time.
    baseline: {
      household: {
        currentPortfolio: 2100000,
        monthlyExpenses: 11878,
        jhCurrentAge: 33,
        annualRetirementExpenseTarget: 150000,
        fiMultiple: 25
      },
      income: {
        baseSalaryTaxRate: 0.35,
        jhCurrentAnnualBaseSalary: 195508,
        monicaAnnualBaseSalary: 88615,
        auroraAnnualRsuValue: 228228
      },
      phases: {
        phase1DurationMonths: 3
      }
    },
    // Scenario defaults seed the slider values for what-if exploration.
    scenarioDefaults: {
      rsuTaxRatePct: 35,
      jobGapMonths: 6,
      futureJhAnnualBaseSalary: 166154,
      futureAnnualRsuValue: 123077,
      annualInvestmentReturnPct: 7
    }
  };

  return { CONFIG };
});
