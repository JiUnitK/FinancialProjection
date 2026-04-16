const { CONFIG } = window.FIProjectionConfig;
const { calculateProjection } = window.FIProjection;
const ST = { p1f: 0, p3f: 0, gap: CONFIG.scenarioDefaults.jobGapMonths };
const currentBaseline = JSON.parse(JSON.stringify(CONFIG.baseline));
const phaseLabels = document.querySelectorAll('.pcard .pl');
const phaseNotes = document.querySelectorAll('.pcard .ps');

let ch = null;

function fmt(n) {
  const s = n < 0 ? '-' : '';
  const a = Math.abs(n);
  if (a >= 1e6) return s + '$' + (a / 1e6).toFixed(2) + 'M';
  if (a >= 1000) return s + '$' + Math.round(a / 1000) + 'k';
  return s + '$' + Math.round(a);
}

function fmtMo(n) {
  return (n < 0 ? '-' : '+') + '$' + Math.abs(Math.round(n)).toLocaleString() + '/mo';
}

function fmtInt(n) {
  return Math.round(n).toLocaleString();
}

function fmtAnnual(n) {
  return n === 0 ? '$0' : '$' + Math.round(n / 1000) + 'k';
}

function fmtAnnualDetail(n) {
  return '$' + Math.round(n).toLocaleString() + '/yr';
}

function fmtContributionPlan(contributions) {
  if (contributions.total === 0) return 'Taxable surplus only';
  return fmtAnnualDetail(contributions.total) + ' tax-advantaged';
}

function syncBaselineInputs() {
  document.getElementById('basePortfolio').value = currentBaseline.household.currentPortfolio;
  document.getElementById('baseExpenses').value = currentBaseline.household.monthlyExpenses;
  document.getElementById('baseJhAge').value = currentBaseline.household.jhCurrentAge;
  document.getElementById('baseFiMultiple').value = currentBaseline.household.fiMultiple;
  document.getElementById('baseJhSalary').value = currentBaseline.income.jhCurrentAnnualBaseSalary;
  document.getElementById('baseMonSalary').value = currentBaseline.income.monicaAnnualBaseSalary;
  document.getElementById('baseAuroraRsu').value = currentBaseline.income.auroraAnnualRsuValue;
  document.getElementById('baseP1Duration').value = currentBaseline.phases.phase1DurationMonths;
}

function applyBaselineInputs() {
  currentBaseline.household.currentPortfolio = +document.getElementById('basePortfolio').value;
  currentBaseline.household.monthlyExpenses = +document.getElementById('baseExpenses').value;
  currentBaseline.household.jhCurrentAge = +document.getElementById('baseJhAge').value;
  currentBaseline.household.fiMultiple = +document.getElementById('baseFiMultiple').value;
  currentBaseline.income.jhCurrentAnnualBaseSalary = +document.getElementById('baseJhSalary').value;
  currentBaseline.income.monicaAnnualBaseSalary = +document.getElementById('baseMonSalary').value;
  currentBaseline.income.auroraAnnualRsuValue = +document.getElementById('baseAuroraRsu').value;
  currentBaseline.phases.phase1DurationMonths = +document.getElementById('baseP1Duration').value;
}

function updateBaselineSummary() {
  const household = currentBaseline.household;
  document.getElementById('fiTargetLabel').textContent = 'FI target (' + household.fiMultiple + 'x expenses)';
  document.getElementById('assumpPortfolio').textContent = fmt(household.currentPortfolio);
  document.getElementById('assumpExpenses').textContent = '$' + fmtInt(household.monthlyExpenses) + '/mo';
  document.getElementById('assumpMultiple').textContent = household.fiMultiple + 'x';
  document.getElementById('assumpFederalTax').textContent = currentBaseline.tax.federalTaxYear + ' MFJ';
  document.getElementById('assumpPhase1').textContent =
    currentBaseline.phases.phase1DurationMonths + (currentBaseline.phases.phase1DurationMonths === 1 ? ' month' : ' months');
  document.getElementById('assumpContribLimits').textContent =
    currentBaseline.taxAdvantaged.contributionYear + ' IRS';
}

function initializeControls() {
  const defaults = CONFIG.scenarioDefaults;
  syncBaselineInputs();
  document.getElementById('stateTaxRate').value = defaults.stateIncomeTaxRatePct;
  document.getElementById('gapMo').value = defaults.jobGapMonths;
  document.getElementById('newBase').value = defaults.futureJhAnnualBaseSalary;
  document.getElementById('newRsu').value = defaults.futureAnnualRsuValue;
  document.getElementById('annRet').value = defaults.annualInvestmentReturnPct;
  document.getElementById('retExp').value = currentBaseline.household.annualRetirementExpenseTarget;
  document.getElementById('maxTaxAdvantaged').checked = defaults.maximizeTaxAdvantaged;
  document.getElementById('fiTargetLabel').textContent =
    'FI target (' + CONFIG.baseline.household.fiMultiple + 'x expenses)';
}

function createPhasePlugin() {
  return {
    id: 'ph',
    beforeDraw(chart) {
      const { ctx, chartArea: ca, scales } = chart;
      if (!ca) return;
      const x0 = scales.x.getPixelForValue(0);
      const x1 = scales.x.getPixelForValue(1);
      if (!x0 || !x1) return;
      const pw = x1 - x0;
      const xP1 = x0 + ST.p1f * pw;
      const xP3 = x0 + ST.p3f * pw;
      ctx.save();
      ctx.fillStyle = 'rgba(29,158,117,0.07)';
      ctx.fillRect(ca.left, ca.top, Math.max(0, xP1 - ca.left), ca.bottom - ca.top);
      if (ST.gap > 0) {
        ctx.fillStyle = 'rgba(186,117,23,0.07)';
        ctx.fillRect(xP1, ca.top, Math.max(0, xP3 - xP1), ca.bottom - ca.top);
      }
      const xL = Math.max(xP3, ca.left + 1);
      ctx.strokeStyle = 'rgba(55,138,221,0.45)';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(xL, ca.top);
      ctx.lineTo(xL, ca.bottom);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  };
}

function renderChart(projection) {
  if (ch) ch.destroy();
  ch = new Chart(document.getElementById('pChart'), {
    type: 'line',
    plugins: [createPhasePlugin()],
    data: {
      labels: projection.labels,
      datasets: [
        {
          label: 'Portfolio',
          data: projection.portfolioSeries,
          borderColor: '#1D9E75',
          backgroundColor: 'rgba(29,158,117,0.06)',
          fill: true,
          tension: 0.3,
          pointRadius: 2,
          pointBackgroundColor: '#1D9E75'
        },
        {
          label: 'FI target',
          data: projection.fiSeries,
          borderColor: '#E24B4A',
          borderDash: [6, 4],
          pointRadius: 0,
          fill: false,
          borderWidth: 1.5
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: {
          ticks: { font: { size: 11 }, maxRotation: 45, autoSkip: true, maxTicksLimit: 10 },
          grid: { display: false }
        },
        y: {
          ticks: { callback: v => '$' + (v / 1e6).toFixed(1) + 'M', font: { size: 11 } },
          grid: { color: 'rgba(128,128,128,0.1)' }
        }
      }
    }
  });
}

function run() {
  applyBaselineInputs();
  updateBaselineSummary();

  const stateTax = +document.getElementById('stateTaxRate').value / 100;
  const gap = +document.getElementById('gapMo').value;
  const nb = +document.getElementById('newBase').value;
  const nr = +document.getElementById('newRsu').value;
  const ret = +document.getElementById('annRet').value / 100;
  const re = +document.getElementById('retExp').value;
  const maxTaxAdvantaged = document.getElementById('maxTaxAdvantaged').checked;

  document.getElementById('stateTaxRateVal').textContent = +document.getElementById('stateTaxRate').value + '%';
  document.getElementById('gapMoVal').textContent = gap === 0 ? 'No gap' : gap + ' months';
  document.getElementById('newBaseVal').textContent = fmtAnnual(nb);
  document.getElementById('newRsuVal').textContent = fmtAnnual(nr);
  document.getElementById('annRetVal').textContent = +document.getElementById('annRet').value + '%';
  document.getElementById('retExpVal').textContent = fmtAnnual(re);
  document.getElementById('assumpContribMode').textContent = maxTaxAdvantaged ? 'Max tax-advantaged' : 'Taxable surplus';

  const projection = calculateProjection({
    baseline: currentBaseline,
    scenario: {
      stateIncomeTaxRate: stateTax,
      jobGapMonths: gap,
      futureJhAnnualBaseSalary: nb,
      futureAnnualRsuValue: nr,
      annualInvestmentReturn: ret,
      annualRetirementExpenses: re,
      maximizeTaxAdvantaged: maxTaxAdvantaged
    }
  });

  const p1mo = projection.phaseSavings.phase1MonthlySavings;
  const p2mo = projection.phaseSavings.phase2MonthlySavings;
  const p3mo = projection.phaseSavings.phase3MonthlySavings;

  phaseLabels[0].textContent = 'Phase 1 - current role';
  phaseNotes[0].textContent =
    'Current household income mix (' + currentBaseline.phases.phase1DurationMonths +
    (currentBaseline.phases.phase1DurationMonths === 1 ? ' month)' : ' months)') +
    ' - ' + fmtContributionPlan(projection.phaseSavings.phase1Contributions);
  document.getElementById('p1v').textContent = fmtMo(p1mo);
  document.getElementById('p2v').textContent = gap === 0 ? 'N/A (no gap)' : fmtMo(p2mo);
  document.getElementById('p2s').textContent = gap === 0
    ? 'No gap - proceeds directly to Phase 3'
    : "Monica's income only (" + gap + ' months) - ' + fmtContributionPlan(projection.phaseSavings.phase2Contributions);
  document.getElementById('p3v').textContent = fmtMo(p3mo);
  document.getElementById('p3s').textContent =
    'Full household income resumes - ' + fmtContributionPlan(projection.phaseSavings.phase3Contributions);

  document.getElementById('fiT').textContent = fmt(projection.fiTarget);
  document.getElementById('fiG').textContent = fmt(projection.currentGap);

  if (projection.yearsToFi !== null) {
    document.getElementById('fiY').textContent = projection.yearsToFi.toFixed(1) + ' yrs';
    document.getElementById('fiA').textContent = projection.ageAtFi + ' yrs';
  } else {
    document.getElementById('fiY').textContent = '>15 yrs';
    document.getElementById('fiA').textContent = '>' + projection.fallbackAgeUpperBound;
  }

  ST.p1f = projection.phaseFractions.phase1;
  ST.p3f = projection.phaseFractions.phase3Start;
  ST.gap = projection.jobGapMonths;

  renderChart(projection);
}

['stateTaxRate', 'gapMo', 'newBase', 'newRsu', 'annRet', 'retExp', 'maxTaxAdvantaged'].forEach(id =>
  document.getElementById(id).addEventListener('input', run)
);
['basePortfolio', 'baseExpenses', 'baseJhAge', 'baseFiMultiple', 'baseJhSalary', 'baseMonSalary', 'baseAuroraRsu', 'baseP1Duration'].forEach(id =>
  document.getElementById(id).addEventListener('input', run)
);

initializeControls();
run();
