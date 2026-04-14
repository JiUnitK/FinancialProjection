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
        jhCurrentMonthlyBaseTakeHome: 10590,
        monicaMonthlyTakeHome: 4800,
        auroraAnnualRsuValue: 228228
      },
      phases: {
        phase1DurationMonths: 3
      }
    },
    // Scenario defaults seed the slider values for what-if exploration.
    scenarioDefaults: {
      auroraRsuTaxRatePct: 35,
      jobGapMonths: 6,
      futureJhMonthlyBaseTakeHome: 9000,
      futureAnnualRsuAfterTax: 80000,
      annualInvestmentReturnPct: 7
    }
  };

  return { CONFIG };
});
