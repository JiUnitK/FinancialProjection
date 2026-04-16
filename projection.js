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

  function calculateFederalIncomeTax(taxableIncome, brackets) {
    let remainingIncome = Math.max(0, taxableIncome);
    let previousLimit = 0;
    let tax = 0;

    for (const bracket of brackets) {
      const bracketLimit = bracket.upTo;
      const bracketIncome =
        bracketLimit === null
          ? remainingIncome
          : Math.min(remainingIncome, bracketLimit - previousLimit);

      if (bracketIncome <= 0) break;

      tax += bracketIncome * bracket.rate;
      remainingIncome -= bracketIncome;

      if (bracketLimit === null) break;
      previousLimit = bracketLimit;
    }

    return tax;
  }

  function calculateAnnualTax(grossIncome, taxConfig, stateIncomeTaxRate, preTaxDeductions = 0) {
    const taxableFederalIncome = Math.max(0, grossIncome - preTaxDeductions - taxConfig.standardDeduction);
    const federalIncomeTax = calculateFederalIncomeTax(taxableFederalIncome, taxConfig.federalBrackets);
    const taxableStateIncome = Math.max(0, grossIncome - preTaxDeductions);
    const stateIncomeTax = taxableStateIncome * stateIncomeTaxRate;

    return {
      taxableFederalIncome,
      taxableStateIncome,
      preTaxDeductions,
      federalIncomeTax,
      stateIncomeTax,
      totalIncomeTax: federalIncomeTax + stateIncomeTax
    };
  }

  function calculateAnnualNetIncome(grossIncome, taxConfig, stateIncomeTaxRate, preTaxDeductions = 0) {
    const taxes = calculateAnnualTax(grossIncome, taxConfig, stateIncomeTaxRate, preTaxDeductions);

    return {
      grossIncome,
      ...taxes,
      netIncome: grossIncome - taxes.totalIncomeTax
    };
  }

  function calculateTaxAdvantagedContributions(baseline, incomes, maximizeTaxAdvantaged) {
    const limits = baseline.taxAdvantaged || {};
    const jhBaseSalary = Math.max(0, incomes.jhBaseSalary || 0);
    const monicaBaseSalary = Math.max(0, incomes.monicaBaseSalary || 0);
    const hsa = maximizeTaxAdvantaged && limits.hsaEligible ? limits.hsaFamilyLimit || 0 : 0;
    const jh401k = maximizeTaxAdvantaged && limits.jhHas401k
      ? Math.min(limits.employee401kLimit || 0, jhBaseSalary)
      : 0;
    const monica401k = maximizeTaxAdvantaged && limits.monicaHas401k
      ? Math.min(limits.employee401kLimit || 0, monicaBaseSalary)
      : 0;
    const ira = maximizeTaxAdvantaged
      ? (limits.iraIndividualLimit || 0) * (limits.iraEligiblePeople || 0)
      : 0;

    return {
      hsa,
      jh401k,
      monica401k,
      ira,
      preTaxTotal: hsa + jh401k + monica401k,
      afterTaxTotal: ira,
      total: hsa + jh401k + monica401k + ira
    };
  }

  function calculatePhaseMonthlySavings(baseline, scenario) {
    const household = baseline.household;
    const income = baseline.income;
    const tax = baseline.tax;
    const stateIncomeTaxRate = scenario.stateIncomeTaxRate;
    const maximizeTaxAdvantaged = Boolean(scenario.maximizeTaxAdvantaged);

    const phase1Contributions = calculateTaxAdvantagedContributions(
      baseline,
      {
        jhBaseSalary: income.jhCurrentAnnualBaseSalary,
        monicaBaseSalary: income.monicaAnnualBaseSalary
      },
      maximizeTaxAdvantaged
    );
    const phase2Contributions = calculateTaxAdvantagedContributions(
      baseline,
      { monicaBaseSalary: income.monicaAnnualBaseSalary },
      maximizeTaxAdvantaged
    );
    const phase3Contributions = calculateTaxAdvantagedContributions(
      baseline,
      {
        jhBaseSalary: scenario.futureJhAnnualBaseSalary,
        monicaBaseSalary: income.monicaAnnualBaseSalary
      },
      maximizeTaxAdvantaged
    );

    const phase1Income = calculateAnnualNetIncome(
      income.jhCurrentAnnualBaseSalary + income.monicaAnnualBaseSalary + income.auroraAnnualRsuValue,
      tax,
      stateIncomeTaxRate,
      phase1Contributions.preTaxTotal
    );
    const phase2Income = calculateAnnualNetIncome(
      income.monicaAnnualBaseSalary,
      tax,
      stateIncomeTaxRate,
      phase2Contributions.preTaxTotal
    );
    const phase3Income = calculateAnnualNetIncome(
      scenario.futureJhAnnualBaseSalary + income.monicaAnnualBaseSalary + scenario.futureAnnualRsuValue,
      tax,
      stateIncomeTaxRate,
      phase3Contributions.preTaxTotal
    );
    const phase1MonthlyNetIncome = phase1Income.netIncome / 12;
    const phase2MonthlyNetIncome = phase2Income.netIncome / 12;
    const phase3MonthlyNetIncome = phase3Income.netIncome / 12;
    const phase1MonthlySavings = phase1MonthlyNetIncome - household.monthlyExpenses;
    const phase2MonthlySavings = phase2MonthlyNetIncome - household.monthlyExpenses;
    const phase3MonthlySavings = phase3MonthlyNetIncome - household.monthlyExpenses;

    return {
      phase1Income,
      phase2Income,
      phase3Income,
      phase1MonthlyNetIncome,
      phase2MonthlyNetIncome,
      phase3MonthlyNetIncome,
      phase1MonthlySavings,
      phase2MonthlySavings,
      phase3MonthlySavings,
      phase1Contributions,
      phase2Contributions,
      phase3Contributions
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
    calculateFederalIncomeTax,
    calculateAnnualTax,
    calculateAnnualNetIncome,
    calculateTaxAdvantagedContributions,
    calculatePhaseMonthlySavings,
    calculateProjection
  };
});
