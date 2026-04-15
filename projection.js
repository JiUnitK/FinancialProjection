(function (root, factory) {
  const exports = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exports;
  }
  root.FIProjection = exports;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function roundToSingleDecimal(value) {
    return Math.round(value * 10) / 10;
  }

  function calculateMonthlyBaseTakeHome(annualBaseSalary, taxRate) {
    return annualBaseSalary * (1 - taxRate) / 12;
  }

  function calculatePhaseMonthlySavings(baseline, scenario) {
    const household = baseline.household;
    const income = baseline.income;

    const jhCurrentMonthlyBaseTakeHome =
      calculateMonthlyBaseTakeHome(income.jhCurrentAnnualBaseSalary, income.baseSalaryTaxRate);
    const monicaMonthlyBaseTakeHome =
      calculateMonthlyBaseTakeHome(income.monicaAnnualBaseSalary, income.baseSalaryTaxRate);
    const futureJhMonthlyBaseTakeHome =
      calculateMonthlyBaseTakeHome(scenario.futureJhAnnualBaseSalary, income.baseSalaryTaxRate);
    const auroraRsuNetMonthly = income.auroraAnnualRsuValue * (1 - scenario.rsuTaxRate) / 12;
    const futureRsuNetMonthly = scenario.futureAnnualRsuValue * (1 - scenario.rsuTaxRate) / 12;
    const phase1MonthlySavings =
      jhCurrentMonthlyBaseTakeHome + auroraRsuNetMonthly + monicaMonthlyBaseTakeHome - household.monthlyExpenses;
    const phase2MonthlySavings = monicaMonthlyBaseTakeHome - household.monthlyExpenses;
    const phase3MonthlySavings =
      futureJhMonthlyBaseTakeHome +
      monicaMonthlyBaseTakeHome +
      futureRsuNetMonthly -
      household.monthlyExpenses;

    return {
      jhCurrentMonthlyBaseTakeHome,
      monicaMonthlyBaseTakeHome,
      futureJhMonthlyBaseTakeHome,
      auroraRsuNetMonthly,
      futureRsuNetMonthly,
      phase1MonthlySavings,
      phase2MonthlySavings,
      phase3MonthlySavings
    };
  }

  function calculateProjection(options) {
    const baseline = options.baseline;
    const scenario = options.scenario;
    const projectionMonths = options.projectionMonths || 180;
    const startYear = options.startYear || 2026;

    const household = baseline.household;
    const phases = baseline.phases;
    const phaseSavings = calculatePhaseMonthlySavings(baseline, scenario);
    const fiTarget = scenario.annualRetirementExpenses * household.fiMultiple;
    const currentGap = Math.max(0, fiTarget - household.currentPortfolio);
    const monthlyReturnRate = Math.pow(1 + scenario.annualInvestmentReturn, 1 / 12) - 1;
    const phase3StartMonth = phases.phase1DurationMonths + scenario.jobGapMonths;

    let portfolio = household.currentPortfolio;
    let fiMonth = -1;
    const labels = ['Now'];
    const portfolioSeries = [household.currentPortfolio];
    const fiSeries = [fiTarget];

    for (let monthIndex = 0; monthIndex < projectionMonths; monthIndex += 1) {
      const monthlySavings =
        monthIndex < phases.phase1DurationMonths
          ? phaseSavings.phase1MonthlySavings
          : monthIndex < phase3StartMonth
            ? phaseSavings.phase2MonthlySavings
            : phaseSavings.phase3MonthlySavings;

      portfolio = portfolio * (1 + monthlyReturnRate) + monthlySavings;

      if (fiMonth < 0 && portfolio >= fiTarget) {
        fiMonth = monthIndex + 1;
      }

      if ((monthIndex + 1) % 12 === 0) {
        labels.push(String(startYear + Math.round((monthIndex + 1) / 12)));
        portfolioSeries.push(Math.round(portfolio));
        fiSeries.push(fiTarget);
      }
    }

    const yearsToFi = fiMonth >= 0 ? roundToSingleDecimal(fiMonth / 12) : null;
    const ageAtFi = yearsToFi === null ? null : Math.round(household.jhCurrentAge + yearsToFi);

    return {
      phaseSavings,
      fiTarget,
      currentGap,
      yearsToFi,
      ageAtFi,
      fallbackAgeUpperBound: household.jhCurrentAge + projectionMonths / 12,
      phaseFractions: {
        phase1: phases.phase1DurationMonths / 12,
        phase3Start: phase3StartMonth / 12
      },
      jobGapMonths: scenario.jobGapMonths,
      labels,
      portfolioSeries,
      fiSeries
    };
  }

  return {
    calculateMonthlyBaseTakeHome,
    calculatePhaseMonthlySavings,
    calculateProjection
  };
});
