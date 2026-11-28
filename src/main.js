import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  CITY_DEFINITIONS,
  CITY_EXPENSE_BASELINES,
  CITY_ORDER,
  CURRENCY_CODES,
  DATA_SOURCE_GROUPS,
  DEFAULT_RANGE,
  DISPLAY_FX,
  EXPENSE_BASELINE_ASSUMPTIONS,
  EXPENSE_PRESETS,
  EXPENSE_SNAPSHOT_LABEL,
  TAX_PROFILES,
  TAX_SNAPSHOT_LABEL
} from "./data.js";
import { buildChartSeries, calculateComparisonResult, clampNumber, convertCurrency, roundCurrency } from "./calculations.js";
import { getChartAnnotations, renderChart } from "./chart.js";

const app = document.querySelector("#app");
const INITIAL_SHARED_SALARY = 120000;
const INITIAL_SHARED_SALARY_CURRENCY = "USD";

function createScenario(cityKey, sharedSalary = INITIAL_SHARED_SALARY, sharedCurrency = INITIAL_SHARED_SALARY_CURRENCY) {
  const city = CITY_DEFINITIONS[cityKey];
  return {
    cityKey,
    salaryInput: convertCurrency(sharedSalary, sharedCurrency, city.currency, DISPLAY_FX.usdToCad),
    salaryCurrency: city.currency,
    overrides: {}
  };
}

const state = {
  salaryMode: "shared",
  displayCurrency: "USD",
  displayFxRate: DISPLAY_FX.usdToCad,
  displayGbpFxRate: DISPLAY_FX.gbpToCad,
  sharedSalaryCurrency: INITIAL_SHARED_SALARY_CURRENCY,
  grossSalary: INITIAL_SHARED_SALARY,
  salaryRangeMin: DEFAULT_RANGE.min,
  salaryRangeMax: DEFAULT_RANGE.max,
  presetId: "average",
  referenceIndex: 0,
  openDetails: {},
  scenarios: [
    createScenario("toronto"),
    createScenario("new-york"),
    createScenario("austin")
  ]
};

const chartCache = {
  key: "",
  series: [],
  annotations: {
    intersections: [],
    zeroCrossings: []
  }
};

let renderFrameId = 0;

function formatCurrency(value, currency, compact = false) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: compact ? 1 : 0
  }).format(value);
}

function sanitizeFxRate(value, fallbackRate) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue) || numericValue <= 0) {
    return fallbackRate;
  }

  return Math.max(0.0001, Math.round(numericValue * 10000) / 10000);
}

function convertAmount(amount, fromCurrency, toCurrency) {
  return convertCurrency(amount, fromCurrency, toCurrency, state.displayFxRate, state.displayGbpFxRate);
}

function renderCurrencyOptions(selectedCurrency) {
  return CURRENCY_CODES.map(
    (currency) => `<option value="${currency}" ${selectedCurrency === currency ? "selected" : ""}>${currency}</option>`
  ).join("");
}

function formatPercent(value) {
  return `${(value * 100).toFixed(1)}%`;
}

function getSharedSalaryInDisplayCurrency() {
  return convertAmount(state.grossSalary, state.sharedSalaryCurrency, state.displayCurrency);
}

function getScenarioSalaryInDisplayCurrency(scenario) {
  return convertAmount(scenario.salaryInput, scenario.salaryCurrency, state.displayCurrency);
}

function getCitySalaryInput(scenario) {
  if (state.salaryMode === "shared") {
    return {
      grossSalaryInput: state.grossSalary,
      inputCurrency: state.sharedSalaryCurrency
    };
  }

  return {
    grossSalaryInput: scenario.salaryInput,
    inputCurrency: scenario.salaryCurrency
  };
}

function getActiveSalaryByCity() {
  return state.scenarios.reduce((map, scenario) => {
    map[scenario.cityKey] = getScenarioSalaryInDisplayCurrency(scenario);
    return map;
  }, {});
}

function summarizeResults(results) {
  const sorted = [...results].sort((left, right) => right.realIncomeDisplayCurrency - left.realIncomeDisplayCurrency);
  const top = sorted[0];
  const bottom = sorted[sorted.length - 1];

  return {
    top,
    bottom,
    spread: roundCurrency(top.realIncomeDisplayCurrency - bottom.realIncomeDisplayCurrency)
  };
}

function detailOpen(key) {
  return state.openDetails[key] ? "open" : "";
}

function createMetric(label, value, subvalue) {
  return `<div class="metric"><div><span class="metric-label">${label}</span>
    ${subvalue ? `<span class="metric-subvalue">${subvalue}</span>` : ""}</div>
    <strong class="metric-value">${value}</strong></div>`;
}

function createChartNote(title, detail, meta, swatchColor) {
  return `
    <article class="chart-note">
      <div class="chart-note-title">
        ${swatchColor ? `<span class="legend-swatch" style="background:${swatchColor}"></span>` : ""}
        <strong>${title}</strong>
      </div>
      <div class="chart-note-detail">${detail}</div>
      <div class="chart-note-meta">${meta}</div>
    </article>
  `;
}

function formatSalaryThreshold(value, cityKey) {
  const city = CITY_DEFINITIONS[cityKey];
  const displayValue = formatCurrency(value, state.displayCurrency);

  if (!city || city.currency === state.displayCurrency) {
    return displayValue;
  }

  return `${displayValue} (${formatCurrency(
    convertAmount(value, state.displayCurrency, city.currency),
    city.currency
  )} local)`;
}

function renderChartNotes(annotations, showSalaryGuide) {
  const salaryGuideMarkup = showSalaryGuide
    ? annotations.salaryGuide
      ? [
          ...annotations.salaryGuide.matches.map((annotation) =>
            createChartNote(
              annotation.cityName,
              `Needed salary: ${formatSalaryThreshold(annotation.salary, annotation.cityKey)}`,
              `Matches ${annotations.salaryGuide.referenceCityName} at ${formatSalaryThreshold(
                annotations.salaryGuide.referencePoint.salary,
                annotations.salaryGuide.referenceCityKey
              )} gross • ${formatCurrency(
                annotations.salaryGuide.referencePoint.realIncomeDisplayCurrency,
                state.displayCurrency
              )} money left`,
              annotation.color
            )
          ),
          ...annotations.salaryGuide.unmatchedCities.map((city) =>
            createChartNote(
              city.cityName,
              "Not reached in current chart range",
              `Does not hit ${formatCurrency(
                annotations.salaryGuide.referencePoint.realIncomeDisplayCurrency,
                state.displayCurrency
              )} money left between ${formatCurrency(state.salaryRangeMin, state.displayCurrency)} and ${formatCurrency(
                state.salaryRangeMax,
                state.displayCurrency
              )} gross.`,
              city.color
            )
          )
        ].join("")
      : `<div class="chart-note-empty">Expand the chart range to include the selected salary to see matching salaries for the reference city.</div>`
    : `<div class="chart-note-empty">Use shared salary mode to compare salaries needed for the same money left.</div>`;

  const intersectionsMarkup = annotations.intersections.length
    ? annotations.intersections
        .map((annotation) =>
          createChartNote(
            `${annotation.cityNames.join(" x ")}`,
            `Salary: ${formatCurrency(annotation.salary, state.displayCurrency)}`,
            `Money left: ${formatCurrency(annotation.realIncomeDisplayCurrency, state.displayCurrency)}`
          )
        )
        .join("")
    : `<div class="chart-note-empty">No city lines intersect within the current salary range.</div>`;

  const zeroCrossingsMarkup = annotations.zeroCrossings.length
    ? annotations.zeroCrossings
        .map((annotation) =>
          createChartNote(
            annotation.cityName,
            `Net-zero salary: ${formatSalaryThreshold(annotation.salary, annotation.cityKey)}`,
            `Money left: ${formatCurrency(0, state.displayCurrency)}`,
            annotation.color
          )
        )
        .join("")
    : `<div class="chart-note-empty">No city reaches net zero within the current salary range.</div>`;

  return `
    <div class="chart-notes">
      <section class="chart-note-group">
        <span class="section-label">
          ${
            showSalaryGuide
              ? annotations.salaryGuide
                ? `Same money left as ${annotations.salaryGuide.referenceCityName}`
                : "Salaries for the same money left"
              : "Salaries for the same money left"
          }
        </span>
        <div class="chart-note-grid">${salaryGuideMarkup}</div>
      </section>
      <section class="chart-note-group">
        <span class="section-label">Line intersections</span>
        <div class="chart-note-grid">${intersectionsMarkup}</div>
      </section>
      <section class="chart-note-group">
        <span class="section-label">Break-even salaries</span>
        <div class="chart-note-grid">${zeroCrossingsMarkup}</div>
      </section>
    </div>
  `;
}

function renderHero() {
  return `
    <header class="site-header">
      <a class="brand" href="#" aria-label="Real Income Calculator home">
        <span class="brand-mark" aria-hidden="true">ri<span>.</span></span>
        <span>Real Income<span class="brand-subtitle">THE SALARY COMPARISON TOOL</span></span>
      </a>
      <span class="header-meta">${CITY_ORDER.length} cities <span aria-hidden="true">/</span> 3 currencies</span>
    </header>
    <section class="hero">
      <div class="eyebrow">A clearer picture of your next move</div>
      <h1 class="headline">What does your salary <em>leave you?</em></h1>
      <p class="subhead">Compare money left after estimated taxes and living costs across Canada, the US, and the UK.</p>
    </section>`;
}

function renderGlobalControls() {
  const usedCityKeys = state.scenarios.map((scenario) => scenario.cityKey);
  return `
    <aside class="panel global-controls" aria-labelledby="controls-title">
      <div class="controls-heading"><span class="section-number">01</span><h2 id="controls-title">Your scenario</h2></div>
      <div class="control-section">
        <span class="field-label" id="income-mode-label">Compare salaries</span>
        <div class="segmented" role="group" aria-labelledby="income-mode-label">
          <button type="button" aria-pressed="${state.salaryMode === "shared"}" class="${state.salaryMode === "shared" ? "active" : ""}" data-action="set-salary-mode" data-mode="shared">Same salary</button>
          <button type="button" aria-pressed="${state.salaryMode === "independent"}" class="${state.salaryMode === "independent" ? "active" : ""}" data-action="set-salary-mode" data-mode="independent">Per city</button>
        </div>
        <p class="field-help">${state.salaryMode === "shared" ? "One salary, converted into each city’s local currency." : "Compare individual job offers in their own currencies."}</p>
      </div>
      ${state.salaryMode === "shared" ? `
        <div class="control-section shared-salary-row">
          <div class="field"><label for="grossSalary">Annual gross salary</label><input id="grossSalary" type="text" inputmode="numeric" pattern="[0-9,]*" autocomplete="off" value="${state.grossSalary.toLocaleString("en-US")}" /></div>
          <div class="field"><label for="sharedSalaryCurrency">Currency</label><select id="sharedSalaryCurrency">${renderCurrencyOptions(state.sharedSalaryCurrency)}</select></div>
        </div>` : ""}
      <div class="control-section city-selectors">
        <span class="field-label">Cities to compare</span>
        ${state.scenarios.map((scenario, index) => {
          const city = CITY_DEFINITIONS[scenario.cityKey];
          return `<div class="scenario-city-slot">
            <div class="field"><label for="scenario-city-${index}" class="city-slot-label"><span class="legend-swatch" style="background:${city.color}" aria-hidden="true"></span> City ${index + 1}</label>
              <select id="scenario-city-${index}" data-card-index="${index}" data-action="select-scenario-city">${CITY_ORDER.map((key) => {
                const optionCity = CITY_DEFINITIONS[key];
                return `<option value="${key}" ${key === scenario.cityKey ? "selected" : ""} ${usedCityKeys.includes(key) && key !== scenario.cityKey ? "disabled" : ""}>${optionCity.cityName}, ${optionCity.regionCode}</option>`;
              }).join("")}</select>
            </div>
            ${state.salaryMode === "independent" ? `<div class="scenario-city-income">
              <div class="field"><label for="scenario-salary-${index}">Annual salary</label><input id="scenario-salary-${index}" type="text" inputmode="numeric" pattern="[0-9,]*" autocomplete="off" value="${scenario.salaryInput.toLocaleString("en-US", { maximumFractionDigits: 0 })}" data-card-index="${index}" data-action="update-scenario-salary" /></div>
              <div class="field"><label for="scenario-currency-${index}">Currency</label><select id="scenario-currency-${index}" data-card-index="${index}" data-action="update-scenario-currency">${renderCurrencyOptions(scenario.salaryCurrency)}</select></div>
            </div>` : ""}
          </div>`;
        }).join("")}
      </div>
      <div class="control-section">
        <span class="field-label" id="lifestyle-label">Lifestyle</span>
        <div class="segmented lifestyle-toggle" role="group" aria-labelledby="lifestyle-label">${Object.values(EXPENSE_PRESETS).map((preset) => `<button type="button" class="${state.presetId === preset.presetId ? "active" : ""}" aria-pressed="${state.presetId === preset.presetId}" data-action="set-preset" data-preset="${preset.presetId}">${preset.label}</button>`).join("")}</div>
        <p class="field-help">${EXPENSE_PRESETS[state.presetId].description} Edit each city’s costs below.</p>
      </div>
      <div class="control-section field"><label for="displayCurrency">Show results in</label><select id="displayCurrency">${renderCurrencyOptions(state.displayCurrency)}</select></div>
      <details class="details advanced-settings" data-details-key="advanced" ${detailOpen("advanced")}>
        <summary>Advanced settings</summary>
        <div class="advanced-content">
          <span class="field-label">Chart salary range (${state.displayCurrency})</span>
          <div class="control-grid">
            <div class="field"><label for="salaryRangeMin">Minimum</label><input id="salaryRangeMin" type="number" min="0" step="5000" value="${state.salaryRangeMin}" /></div>
            <div class="field"><label for="salaryRangeMax">Maximum</label><input id="salaryRangeMax" type="number" min="0" step="5000" value="${state.salaryRangeMax}" /></div>
          </div>
          <div class="field"><label for="displayFxRate">CAD per 1 USD</label><input id="displayFxRate" type="number" min="0.0001" step="0.0001" value="${state.displayFxRate}" /></div>
          <div class="field"><label for="displayGbpFxRate">CAD per 1 GBP</label><input id="displayGbpFxRate" type="number" min="0.0001" step="0.0001" value="${state.displayGbpFxRate}" /></div>
          <p class="field-help">1 GBP = ${(state.displayGbpFxRate / state.displayFxRate).toFixed(4)} USD.<br />Editable rates. Bank of Canada snapshot: ${DISPLAY_FX.updatedAt}.</p>
        </div>
      </details>
    </aside>`;
}

function renderChartPanel(results) {
  const showSalaryGuide = state.salaryMode === "shared";
  const activeSalary = getSharedSalaryInDisplayCurrency();
  const { series, annotations: baseAnnotations } = getCachedChartData();
  const { salaryGuide } = getChartAnnotations(series, {
    activeSalary,
    referenceSeriesIndex: state.referenceIndex,
    includeIntersections: false,
    includeZeroCrossings: false,
    includeSalaryGuide: showSalaryGuide
  });
  const annotations = { ...baseAnnotations, salaryGuide };
  const reference = results[state.referenceIndex].city.cityName;
  return `<section class="panel chart-panel" aria-labelledby="chart-title">
    <div class="panel-head"><div><div class="eyebrow">Explore the bigger picture</div><h2 id="chart-title">How salary changes the comparison</h2></div><span class="currency-label">Annual · ${state.displayCurrency}</span></div>
    <p class="panel-copy">${showSalaryGuide
      ? salaryGuide
        ? `The horizontal guide shows the salary each city needs to leave the same amount as ${reference}.`
        : "Your selected salary is outside the chart range. Adjust the range in Advanced settings to see salary matches."
      : "Markers show each city’s entered salary when it falls within the chart range. Lines compare all cities across the same salary range."}</p>
    <div class="chart-legend">${results.map((result) => `<span class="legend-item"><span class="legend-swatch" style="background:${result.city.color}" aria-hidden="true"></span>${result.city.cityName}</span>`).join("")}</div>
    <div class="chart-wrap">${renderChart({ series, annotations, activeSalary, activeSalaryByCity: showSalaryGuide ? null : getActiveSalaryByCity(), showFocusLine: showSalaryGuide, currency: state.displayCurrency, minSalary: state.salaryRangeMin, maxSalary: state.salaryRangeMax })}</div>
    <p class="field-help chart-help">Money left = gross salary − estimated taxes − living costs. Below zero means costs exceed after-tax income.</p>
    <details class="details" data-details-key="chart-insights" ${detailOpen("chart-insights")}><summary>Salary matches & break-even points</summary>${renderChartNotes(annotations, showSalaryGuide)}</details>
  </section>`;
}

function renderInsightBar(summary) {
  const positive = summary.top.realIncomeDisplayCurrency >= 0;
  return `<div class="comparison-insight" role="status">
    <span class="insight-icon" aria-hidden="true">↗</span>
    <p><strong>${summary.top.city.cityName} leaves ${positive ? "the most" : "the smallest shortfall"}</strong> under these assumptions.
    <span>${formatCurrency(summary.spread / 12, state.displayCurrency)} / month separates the highest and lowest results.</span></p>
  </div>`;
}

function renderScenarioCard(result, index, results, summary) {
  const profile = TAX_PROFILES[result.city.taxProfileKey];
  const baseline = CITY_EXPENSE_BASELINES[result.city.cityKey];
  const isUk = result.city.countryCode === "GB";
  const tax = convertAmount(result.tax.totalTax, result.city.currency, state.displayCurrency);
  const monthly = result.realIncomeDisplayCurrency / 12;
  const reference = results[state.referenceIndex];
  const difference = (result.realIncomeDisplayCurrency - reference.realIncomeDisplayCurrency) / 12;
  const isReference = index === state.referenceIndex;
  const isTop = result.realIncomeDisplayCurrency === summary.top.realIncomeDisplayCurrency;
  const isShortfall = monthly < 0;
  const expenseKey = `expenses-${index}`;
  const taxKey = `tax-${index}`;
  const taxDetail = [
    createMetric(isUk ? "Income tax" : "Federal tax", formatCurrency(result.tax.federalIncomeTax, result.city.currency)),
    createMetric(isUk ? "Personal Allowance" : "State / provincial tax", formatCurrency(isUk ? result.tax.personalAllowance : result.tax.regionalIncomeTax, result.city.currency)),
    createMetric("Municipal tax", formatCurrency(result.tax.municipalIncomeTax, result.city.currency)),
    createMetric(isUk ? "National Insurance" : "Payroll deductions", formatCurrency(result.tax.payrollTax + result.tax.healthPremium, result.city.currency), result.tax.healthPremium ? `Includes ${formatCurrency(result.tax.healthPremium, result.city.currency)} health premium` : "")
  ].join("");
  return `<article class="city-card ${isTop ? "city-card-top" : ""}" style="--city-color:${result.city.color}" aria-labelledby="city-title-${index}">
    <div class="city-header"><span class="city-identity"><span class="legend-swatch" aria-hidden="true"></span>${result.city.countryName}</span><span class="result-badge ${isTop ? "result-badge-top" : ""}">${isTop ? isShortfall ? "Smallest shortfall" : "Highest remaining" : `${result.city.currency} local`}</span></div>
    <h3 class="city-name" id="city-title-${index}">${result.city.cityName}</h3>
    <div class="summary-block ${isShortfall ? "shortfall" : ""}">
      <span class="summary-label">${isShortfall ? "Monthly shortfall" : "Money left per month"}</span>
      <div class="monthly-value">${formatCurrency(monthly, state.displayCurrency)}<span>${state.displayCurrency}</span></div>
      <span class="annual-value">${formatCurrency(result.realIncomeDisplayCurrency, state.displayCurrency)} / year</span>
    </div>
    <div class="reference-difference ${!isReference && difference < 0 ? "difference-negative" : ""}">${isReference ? '<span class="reference-dot" aria-hidden="true"></span> Reference city' : `${difference > 0 ? "+" : difference < 0 ? "−" : ""}${formatCurrency(Math.abs(difference), state.displayCurrency)} / mo vs ${reference.city.cityName}`}</div>
    <div class="money-breakdown">
      <span class="section-label">Monthly breakdown · ${state.displayCurrency}</span>
      ${createMetric("Gross salary", formatCurrency(result.grossSalaryDisplayCurrency / 12, state.displayCurrency))}
      ${createMetric("Estimated taxes", `−${formatCurrency(tax / 12, state.displayCurrency)}`)}
      ${createMetric("Living costs", `−${formatCurrency(result.annualExpensesDisplayCurrency / 12, state.displayCurrency)}`)}
    </div>
    <details class="details" data-details-key="${expenseKey}" ${detailOpen(expenseKey)}>
      <summary>Edit living costs <span class="summary-hint">${result.city.currency} / mo</span></summary>
      <div class="expense-grid">${CATEGORY_ORDER.map((category) => `<div class="expense-row"><label for="expense-${index}-${category}">${isUk && category === "utilities" ? "Utilities, phone & council tax" : CATEGORY_LABELS[category]}</label><input id="expense-${index}-${category}" type="number" min="0" step="25" value="${result.expenses.monthly[category]}" data-card-index="${index}" data-category="${category}" data-action="update-expense" /></div>`).join("")}</div>
      <div class="row-actions"><button class="ghost-button" type="button" data-card-index="${index}" data-action="reset-expenses">Reset to ${EXPENSE_PRESETS[state.presetId].label.toLowerCase()}</button></div>
      <p class="field-help">${baseline.sourceLabel}. Prices: ${baseline.methodology.priceSnapshotDate}. <a href="${baseline.methodology.priceSourceUrl}" target="_blank" rel="noreferrer">Local cost source</a>. ${baseline.notes || ""}</p>
    </details>
    <details class="details" data-details-key="${taxKey}" ${detailOpen(taxKey)}>
      <summary>Tax & income details</summary>
      <div class="tax-breakdown"><span class="section-label">Annual amounts · ${result.city.currency}</span>
        ${createMetric(`Salary input (${result.inputCurrency})`, formatCurrency(result.grossSalaryInput, result.inputCurrency))}
        ${createMetric("Local gross salary", formatCurrency(result.grossSalaryLocal, result.city.currency))}
        ${createMetric("After-tax income", formatCurrency(result.afterTaxIncomeLocal, result.city.currency))}
        ${createMetric("Living costs", formatCurrency(result.annualExpensesLocal, result.city.currency))}
        ${createMetric("Money left", formatCurrency(result.realIncomeLocal, result.city.currency))}
        ${taxDetail}
        ${createMetric("Effective tax rate", formatPercent(result.tax.effectiveTaxRate))}
        ${createMetric("Money left / gross", formatPercent(result.realIncomeToGrossRate))}
      </div>
      <p class="field-help">${isUk ? `${profile.taxYear} England income tax and annualised employee National Insurance, including the Personal Allowance taper.` : "2026 single-filer estimate with basic credits or standard deductions only."} Reviewed ${profile.updatedAt}. ${profile.notes || ""}</p>
    </details>
  </article>`;
}

function renderSources() {
  return `
    <details class="panel sources" data-details-key="sources" ${detailOpen("sources")}><summary class="sources-heading">Assumptions & sources<span class="summary-hint">How these estimates work</span></summary><div class="sources-content">
      <div class="panel-head">
        <div>
          <h2>Behind the numbers</h2><p class="field-help">${TAX_SNAPSHOT_LABEL}. ${EXPENSE_SNAPSHOT_LABEL}. FX snapshot: ${DISPLAY_FX.updatedAt}.</p>
          <div class="panel-copy">
            This is an estimate, not tax or financial advice. Taxes assume one working-age adult with no dependents, no 401(k), RRSP, or UK pension deductions,
            no equity income, and no household-level credits. UK student loan repayments are excluded. Expense inputs are editable because lifestyle assumptions dominate the result.
          </div>
        </div>
      </div>
      <div class="sources-grid">
        <section class="source-group">
          <h3>Average expense baseline</h3>
          <ul class="source-list">
            ${Object.entries(EXPENSE_BASELINE_ASSUMPTIONS)
              .map(([key, assumption]) => `<li>${key === "exclusions" ? "Excluded: " : ""}${assumption}</li>`)
              .join("")}
          </ul>
        </section>
        ${DATA_SOURCE_GROUPS.map(
          (group) => `
            <section class="source-group">
              <h3>${group.title}</h3>
              <ul class="source-list">
                ${group.items
                  .map(
                    (item) => `
                      <li><a href="${item.url}" target="_blank" rel="noreferrer">${item.label}</a></li>
                    `
                  )
                  .join("")}
              </ul>
            </section>
          `
        ).join("")}
      </div>
      <div class="footer-note">
        ${
          state.salaryMode === "shared"
            ? `Cross-country chart comparisons use ${state.displayCurrency} on both axes. In shared mode, the calculator converts the configured ${state.sharedSalaryCurrency} salary into each city's local currency before applying the city tax model, then converts results back into ${state.displayCurrency}.`
            : `Cross-country chart comparisons use ${state.displayCurrency} on both axes. In independent mode, each city card can use its own salary and currency while all outputs are normalized into ${state.displayCurrency} for side-by-side comparison.`
        }
      </div>
    </div></details>
  `;
}

function getChartCacheKey() {
  return JSON.stringify({
    displayCurrency: state.displayCurrency,
    displayFxRate: state.displayFxRate,
    displayGbpFxRate: state.displayGbpFxRate,
    presetId: state.presetId,
    salaryRangeMin: state.salaryRangeMin,
    salaryRangeMax: state.salaryRangeMax,
    scenarios: state.scenarios.map((scenario) => ({
      cityKey: scenario.cityKey,
      overrides: scenario.overrides
    }))
  });
}

function getCachedChartData() {
  const key = getChartCacheKey();

  if (chartCache.key !== key) {
    const series = buildChartSeries({
      cities: state.scenarios,
      presetId: state.presetId,
      displayCurrency: state.displayCurrency,
      usdToCadRate: state.displayFxRate,
      gbpToCadRate: state.displayGbpFxRate,
      minSalary: state.salaryRangeMin,
      maxSalary: state.salaryRangeMax
    });

    chartCache.key = key;
    chartCache.series = series;
    chartCache.annotations = getChartAnnotations(series, {
      includeSalaryGuide: false
    });
  }

  return chartCache;
}

function render(preserveDraft = false) {
  app.querySelectorAll("details[data-details-key]").forEach((details) => {
    state.openDetails[details.dataset.detailsKey] = details.open;
  });
  const active = document.activeElement;
  const focusedId = active?.id;
  const draftValue = preserveDraft && active instanceof HTMLInputElement ? active.value : null;
  const focusedAction = active?.dataset?.action;
  const focusedMode = active?.dataset?.mode;
  const focusedPreset = active?.dataset?.preset;
  const focusedCard = active?.dataset?.cardIndex;
  const selection = active instanceof HTMLInputElement && active.type === "text"
    ? [active.selectionStart, active.selectionEnd] : null;
  const results = state.scenarios.map((scenario) => {
    const salaryInput = getCitySalaryInput(scenario);
    return calculateComparisonResult({
      cityKey: scenario.cityKey,
      grossSalaryInput: salaryInput.grossSalaryInput,
      inputCurrency: salaryInput.inputCurrency,
      displayCurrency: state.displayCurrency,
      presetId: state.presetId,
      usdToCadRate: state.displayFxRate,
      gbpToCadRate: state.displayGbpFxRate,
      overrides: scenario.overrides
    });
  });
  const summary = summarizeResults(results);

  app.innerHTML = `
    <main class="page-shell">
      ${renderHero()}
      <div class="calculator-layout">
        ${renderGlobalControls()}
        <div class="results-column">
          <section class="comparison-section" aria-labelledby="comparison-title">
            <div class="comparison-head"><div><div class="eyebrow">Your comparison</div><h2 id="comparison-title">${state.salaryMode === "shared" ? "Same salary. Different possibilities." : "Different offers. A clearer comparison."}</h2></div>
              <div class="field reference-field"><label for="referenceCity">Compare against</label><select id="referenceCity">${results.map((result, index) => `<option value="${index}" ${index === state.referenceIndex ? "selected" : ""}>${result.city.cityName}</option>`).join("")}</select></div>
            </div>
            ${renderInsightBar(summary)}
            <div class="comparison-grid">${results.map((result, index) => renderScenarioCard(result, index, results, summary)).join("")}</div>
            <p class="comparison-footnote">${EXPENSE_PRESETS[state.presetId].label} lifestyle · ${state.salaryMode === "shared" ? "Shared salary" : "Individual salaries"} · Results in ${state.displayCurrency}. Estimates for one adult; <a href="#methodology">see assumptions</a>.</p>
          </section>
          ${renderChartPanel(results)}
          <div id="methodology">${renderSources()}</div>
        </div>
      </div>
      <footer class="page-footer"><span>Real Income Calculator</span><span>Estimates, not tax or financial advice.</span></footer>
    </main>`;
  const focused = focusedId ? document.getElementById(focusedId)
    : focusedAction ? [...app.querySelectorAll("[data-action]")].find((element) =>
      element.dataset.action === focusedAction && element.dataset.mode === focusedMode &&
      element.dataset.preset === focusedPreset && element.dataset.cardIndex === focusedCard) : null;
  if (focused) {
    if (draftValue !== null) focused.value = draftValue;
    focused.focus({ preventScroll: true });
    if (selection) focused.setSelectionRange(...selection);
  }
}

function renderNow() {
  if (renderFrameId) {
    cancelAnimationFrame(renderFrameId);
    renderFrameId = 0;
  }

  render();
}

function setScenarioCity(index, cityKey) {
  const currentScenario = state.scenarios[index];
  const nextCity = CITY_DEFINITIONS[cityKey];
  state.scenarios[index] = {
    ...currentScenario,
    cityKey,
    salaryInput: convertAmount(
      currentScenario.salaryInput,
      currentScenario.salaryCurrency,
      nextCity.currency
    ),
    salaryCurrency: nextCity.currency
  };
}

document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }

  if (target.closest('a[href="#methodology"]')) {
    const details = document.querySelector('[data-details-key="sources"]');
    details.open = true;
    state.openDetails.sources = true;
    return;
  }

  if (target.dataset.action === "set-salary-mode") {
    state.salaryMode = target.dataset.mode === "independent" ? "independent" : "shared";
    renderNow();
    return;
  }

  if (target.dataset.action === "set-preset") {
    state.presetId = target.dataset.preset;
    renderNow();
    return;
  }

  if (target.dataset.action === "reset-expenses") {
    const index = Number(target.dataset.cardIndex);
    state.scenarios[index].overrides = {};
    renderNow();
  }
});

document.addEventListener("toggle", (event) => {
  const target = event.target;
  if (target instanceof HTMLDetailsElement && target.isConnected && target.dataset.detailsKey) {
    state.openDetails[target.dataset.detailsKey] = target.open;
  }
}, true);


function scheduleRender() {
  if (!renderFrameId) {
    renderFrameId = requestAnimationFrame(() => {
      renderFrameId = 0;
      render(true);
    });
  }
}

function updateControl(target, immediate = false) {
  const action = target.dataset.action;
  const index = Number(target.dataset.cardIndex);
  if (target.id === "grossSalary" || action === "update-scenario-salary") {
    const sanitized = target.value.replace(/[^\d]/g, "");
    const value = sanitized === "" ? 0 : Number(sanitized);
    if (target.id === "grossSalary") state.grossSalary = value;
    else state.scenarios[index].salaryInput = value;
  } else if (target.id === "sharedSalaryCurrency") {
    state.sharedSalaryCurrency = target.value;
  } else if (target.id === "salaryRangeMin") {
    state.salaryRangeMin = clampNumber(Number(target.value) || 0, 0, state.salaryRangeMax);
  } else if (target.id === "salaryRangeMax") {
    state.salaryRangeMax = Math.max(state.salaryRangeMin, Number(target.value) || state.salaryRangeMin);
  } else if (target.id === "referenceCity") {
    state.referenceIndex = Math.max(0, Math.min(state.scenarios.length - 1, Number(target.value) || 0));
  } else if (target.id === "displayCurrency") {
    state.displayCurrency = target.value;
  } else if (target.id === "displayFxRate") {
    state.displayFxRate = sanitizeFxRate(target.value, DISPLAY_FX.usdToCad);
  } else if (target.id === "displayGbpFxRate") {
    state.displayGbpFxRate = sanitizeFxRate(target.value, DISPLAY_FX.gbpToCad);
  } else if (action === "select-scenario-city") {
    setScenarioCity(index, target.value);
  } else if (action === "update-scenario-currency") {
    state.scenarios[index].salaryInput = convertAmount(
      state.scenarios[index].salaryInput, state.scenarios[index].salaryCurrency, target.value
    );
    state.scenarios[index].salaryCurrency = target.value;
  } else if (action === "update-expense") {
    state.scenarios[index].overrides = {
      ...state.scenarios[index].overrides,
      [target.dataset.category]: Math.max(0, Number(target.value) || 0)
    };
  } else {
    return;
  }
  if (immediate) renderNow();
  else scheduleRender();
}

document.addEventListener("input", (event) => {
  if (event.target instanceof HTMLInputElement) updateControl(event.target);
});

document.addEventListener("change", (event) => {
  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) {
    updateControl(event.target, true);
  }
});

render();
