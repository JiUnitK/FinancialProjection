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
        currentPortfolio: 2000000,
        monthlyExpenses: 10000,
        jhCurrentAge: 34,
        annualRetirementExpenseTarget: 150000,
        fiMultiple: 25
      },
      income: {
        jhCurrentAnnualBaseSalary: 200000,
        monicaAnnualBaseSalary: 100000,
        auroraAnnualRsuValue: 100000
      },
      phases: {
        phase1DurationMonths: 3
      },
      tax: {
        // IRS IR-2025-103 / Rev. Proc. 2025-32 tax year 2026 values.
        federalTaxYear: 2026,
        filingStatus: 'marriedFilingJointly',
        standardDeduction: 32200,
        federalBrackets: [
          { upTo: 24800, rate: 0.10 },
          { upTo: 100800, rate: 0.12 },
          { upTo: 211400, rate: 0.22 },
          { upTo: 403550, rate: 0.24 },
          { upTo: 512450, rate: 0.32 },
          { upTo: 768700, rate: 0.35 },
          { upTo: null, rate: 0.37 }
        ]
      },
      taxAdvantaged: {
        contributionYear: 2026,
        hsaFamilyLimit: 8750,
        iraIndividualLimit: 7500,
        employee401kLimit: 24500,
        iraEligiblePeople: 2,
        hsaEligible: true,
        jhHas401k: true,
        monicaHas401k: true
      }
    },
    // Scenario defaults seed the slider values for what-if exploration.
    scenarioDefaults: {
      stateIncomeTaxRatePct: 5,
      jobGapMonths: 6,
      futureJhAnnualBaseSalary: 150000,
      futureAnnualRsuValue: 100000,
      annualInvestmentReturnPct: 7,
      maximizeTaxAdvantaged: false
    }
  };

  return { CONFIG };
});
