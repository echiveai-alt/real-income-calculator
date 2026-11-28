import test from "node:test";
import assert from "node:assert/strict";

import {
  buildChartSeries,
  calculateComparisonResult,
  calculateTaxForCity,
  convertCurrency,
  getAnnualExpenses,
  getMonthlyExpenses
} from "../src/calculations.js";
import { getChartAnnotations } from "../src/chart.js";
import {
  CATEGORY_ORDER,
  CITY_EXPENSE_BASELINES,
  CITY_ORDER,
  CITY_DEFINITIONS,
  LOCATION_TREE,
  DATA_UPDATED_AT,
  DISPLAY_FX,
  TAX_PROFILES
} from "../src/data.js";

test("applies NYC local tax only to New York", () => {
  const ny = calculateTaxForCity("new-york", 100000);
  const seattle = calculateTaxForCity("seattle", 100000);

  assert.ok(ny.municipalIncomeTax > 0);
  assert.equal(seattle.municipalIncomeTax, 0);
});

test("applies Massachusetts state tax to Boston without municipal income tax", () => {
  const boston = calculateTaxForCity("boston", 100000);

  assert.ok(boston.regionalIncomeTax > 0);
  assert.equal(boston.municipalIncomeTax, 0);
});

test("includes Chicago with Illinois state tax and no municipal income tax", () => {
  const chicago = calculateTaxForCity("chicago", 100000);

  assert.ok(CITY_ORDER.includes("chicago"));
  assert.ok(chicago.regionalIncomeTax > 0);
  assert.equal(chicago.municipalIncomeTax, 0);
});

test("includes Princeton with New Jersey income tax and 2026 worker contributions", () => {
  const princeton = calculateTaxForCity("princeton", 120000);
  const expenses = getAnnualExpenses("princeton", "average");

  assert.ok(CITY_ORDER.includes("princeton"));
  assert.equal(princeton.regionalIncomeTax, 5454.05);
  assert.equal(princeton.municipalIncomeTax, 0);
  assert.equal(princeton.payrollBreakdown.unemploymentAndWorkforceTax, 190.4);
  assert.equal(princeton.payrollBreakdown.disabilityInsuranceTax, 228);
  assert.equal(princeton.payrollBreakdown.familyLeaveInsuranceTax, 276);
  assert.equal(princeton.payrollBreakdown.regionalPayrollTax, 694.4);
  assert.equal(expenses.totalMonthlyExpenses, 5975);
  assert.equal(expenses.totalAnnualExpenses, 71700);
});

test("applies New Jersey single-filer threshold and personal exemption", () => {
  const belowThreshold = calculateTaxForCity("princeton", 10000);
  const aboveThreshold = calculateTaxForCity("princeton", 10001);

  assert.equal(belowThreshold.regionalIncomeTax, 0);
  assert.equal(aboveThreshold.taxableIncome.regional, 9001);
  assert.equal(aboveThreshold.regionalIncomeTax, 126.01);
});

test("Atlanta is selectable under Georgia and applies the enacted single-filer tax schedule", () => {
  const us = LOCATION_TREE.find((country) => country.countryCode === "US");
  assert.ok(us.regions.find((region) => region.regionCode === "GA").cityKeys.includes("atlanta"));
  assert.ok(CITY_ORDER.includes("atlanta"));
  assert.equal(CITY_DEFINITIONS.atlanta.currency, "USD");

  // Independent benchmark: $13,170 federal + ($100,000 - $15,000) × 4.99% + $7,650 FICA.
  const tax = calculateTaxForCity("atlanta", 100000);
  assert.equal(tax.federalIncomeTax, 13170);
  assert.equal(tax.regionalIncomeTax, 4241.5);
  assert.equal(tax.payrollTax, 7650);
  assert.equal(tax.municipalIncomeTax, 0);
  assert.equal(tax.totalTax, 25061.5);
  assert.equal(calculateTaxForCity("atlanta", 15000).regionalIncomeTax, 0);
  assert.equal(calculateTaxForCity("atlanta", 15001).regionalIncomeTax, 0.05);
  assert.equal(getAnnualExpenses("atlanta", "average").totalMonthlyExpenses, 4465);
});

test("2026 state payroll assumptions apply employee shares, wage caps, and annual caps", () => {
  assert.equal(calculateTaxForCity("san-francisco", 100000).payrollBreakdown.disabilityInsuranceTax, 1300);
  assert.equal(calculateTaxForCity("los-angeles", 200000).payrollBreakdown.disabilityInsuranceTax, 2600);
  const seattle = calculateTaxForCity("seattle", 200000).payrollBreakdown;
  assert.equal(seattle.familyLeaveInsuranceTax, 1489.21);
  assert.equal(seattle.longTermCareTax, 1160);
  assert.equal(calculateTaxForCity("boston", 200000).payrollBreakdown.familyLeaveInsuranceTax, 848.7);
  assert.equal(calculateTaxForCity("denver", 200000).payrollBreakdown.familyLeaveInsuranceTax, 811.8);
  const ny = calculateTaxForCity("new-york", 100000).payrollBreakdown;
  assert.equal(ny.familyLeaveInsuranceTax, 411.91);
  assert.equal(ny.disabilityInsuranceTax, 31.2);
  assert.equal(calculateTaxForCity("new-york", 50000).payrollBreakdown.familyLeaveInsuranceTax, 216);
});

test("uses the California 2026 schedule and Colorado's high-income deduction cap", () => {
  // FTB Schedule X: $3,310.88 + ($94,100 - $75,197) × 9.3% - $158 credit.
  assert.equal(calculateTaxForCity("san-francisco", 100000).regionalIncomeTax, 4910.86);
  assert.equal(calculateTaxForCity("denver", 300000).taxableIncome.regional, 283900);
  assert.equal(calculateTaxForCity("denver", 300001).taxableIncome.regional, 299001);
});

test("every selectable city has a complete profile and produces chart and card results", () => {
  const selectableKeys = LOCATION_TREE.flatMap((country) => country.regions.flatMap((region) => region.cityKeys));
  assert.equal(new Set(selectableKeys).size, 14);
  assert.deepEqual([...selectableKeys].sort(), [...CITY_ORDER].sort());
  assert.deepEqual(Object.keys(CITY_DEFINITIONS).sort(), [...CITY_ORDER].sort());
  for (const cityKey of CITY_ORDER) {
    assert.equal(TAX_PROFILES[CITY_DEFINITIONS[cityKey].taxProfileKey].updatedAt, DATA_UPDATED_AT);
    const result = calculateComparisonResult({ cityKey, grossSalaryInput: 100000, inputCurrency: "USD", displayCurrency: "CAD", presetId: "average" });
    const [series] = buildChartSeries({ cities: [{ cityKey, overrides: {} }], minSalary: 100000, maxSalary: 105000, presetId: "average", displayCurrency: "CAD" });
    assert.ok(Number.isFinite(result.realIncomeDisplayCurrency), cityKey);
    assert.ok(series.points.every((point) => Number.isFinite(point.realIncomeDisplayCurrency)), cityKey);
  }
});

test("caps New Jersey worker contributions at their 2026 wage bases", () => {
  const princeton = calculateTaxForCity("princeton", 200000);

  assert.equal(princeton.payrollBreakdown.unemploymentAndWorkforceTax, 190.4);
  assert.equal(princeton.payrollBreakdown.disabilityInsuranceTax, 325.09);
  assert.equal(princeton.payrollBreakdown.familyLeaveInsuranceTax, 393.53);
  assert.equal(princeton.payrollBreakdown.regionalPayrollTax, 909.02);
});

test("expense overrides do not mutate preset-derived city expenses", () => {
  const baseline = getAnnualExpenses("toronto", "average", {});
  const overridden = getAnnualExpenses("toronto", "average", { housing: 3000 });
  const baselineAgain = getAnnualExpenses("toronto", "average", {});

  assert.notEqual(overridden.totalAnnualExpenses, baseline.totalAnnualExpenses);
  assert.equal(baselineAgain.totalAnnualExpenses, baseline.totalAnnualExpenses);
});

test("expenses derive from city baselines and preset multipliers before overrides", () => {
  const expenses = getMonthlyExpenses("toronto", "frugal", {});

  assert.equal(expenses.housing, 1540.2);
  assert.equal(expenses.groceries, 492);
  assert.equal(expenses.eatingOut, 252);
});

test("keeps every city expense assumption complete with a dated snapshot", () => {
  assert.equal(DATA_UPDATED_AT, "2026-11-04");
  assert.equal(Object.keys(CITY_EXPENSE_BASELINES).length, CITY_ORDER.length);

  for (const cityKey of CITY_ORDER) {
    const baseline = CITY_EXPENSE_BASELINES[cityKey];
    assert.equal(baseline.dataYear, 2026);
    assert.equal(baseline.updatedAt, DATA_UPDATED_AT);
    assert.match(baseline.methodology.priceSnapshotDate, /^2026-(10|11)(-\d{2})?$/);
    assert.match(baseline.methodology.priceSourceUrl, /^https:\/\//);
    assert.equal(baseline.methodology.indexSnapshotDate, DATA_UPDATED_AT);
    assert.deepEqual(Object.keys(baseline.monthly), CATEGORY_ORDER);
    assert.ok(CATEGORY_ORDER.every((category) => baseline.monthly[category] > 0));
  }
});

test("uses the latest FX and enacted tax assumption updates", () => {
  assert.equal(DISPLAY_FX.updatedAt, "2026-11-03");
  assert.equal(DISPLAY_FX.usdToCad, 1.3994);
  assert.equal(DISPLAY_FX.gbpToCad, 1.8779);
  assert.equal(TAX_PROFILES["canada-bc"].regionalBrackets[0].rate, 0.056);
  assert.equal(TAX_PROFILES["canada-qc"].regionalBasicPersonalAmount, 18952);
  assert.equal(TAX_PROFILES["us-nyc"].regionalBrackets[0].rate, 0.039);
  assert.equal(TAX_PROFILES["us-il"].regionalStandardDeduction, 2925);
  assert.equal(TAX_PROFILES["us-ma"].regionalBrackets[0].upTo, 1107750);
});

test("phases out the Illinois personal exemption above the single-filer limit", () => {
  const belowPhaseout = calculateTaxForCity("chicago", 250000);
  const abovePhaseout = calculateTaxForCity("chicago", 250001);

  assert.equal(belowPhaseout.taxableIncome.regional, 247075);
  assert.equal(abovePhaseout.taxableIncome.regional, 250001);
});

test("converts between USD and CAD consistently", () => {
  const cadAmount = convertCurrency(100000, "USD", "CAD");
  const usdAmount = convertCurrency(cadAmount, "CAD", "USD");

  assert.ok(cadAmount > 100000);
  assert.ok(Math.abs(usdAmount - 100000) < 1);
});

test("supports a custom USD/CAD display rate", () => {
  const cadAmount = convertCurrency(100000, "USD", "CAD", 1.5);
  const result = calculateComparisonResult({
    cityKey: "toronto",
    grossSalaryInput: 100000,
    inputCurrency: "USD",
    displayCurrency: "USD",
    presetId: "average",
    usdToCadRate: 1.5,
    overrides: {}
  });

  assert.equal(cadAmount, 150000);
  assert.equal(result.grossSalaryLocal, 150000);
  assert.equal(result.grossSalaryDisplayCurrency, 100000);
});

test("converts all GBP, USD, and CAD pairs using consistent custom quotes", () => {
  // 1 USD = 1.50 CAD and 1 GBP = 2.00 CAD imply 1 GBP = 4/3 USD.
  const cases = [
    ["GBP", "CAD", 200],
    ["CAD", "GBP", 50],
    ["GBP", "USD", 133.33],
    ["USD", "GBP", 75],
    ["USD", "CAD", 150],
    ["CAD", "USD", 66.67]
  ];
  for (const [from, to, expected] of cases) {
    assert.equal(convertCurrency(100, from, to, 1.5, 2), expected, `${from} to ${to}`);
  }
  assert.equal(convertCurrency(-100, "GBP", "USD", 1.5, 2), -133.33);
  assert.equal(convertCurrency(123.456, "GBP", "GBP", 1.5, 2), 123.46);
});

test("invalid FX quotes fall back independently to the stored defaults", () => {
  for (const invalid of [0, -1, NaN, Infinity]) {
    assert.equal(convertCurrency(100, "GBP", "CAD", 1.5, invalid), 187.79);
    assert.equal(convertCurrency(100, "USD", "CAD", invalid, 2), 139.94);
  }
});

test("London is grouped under England and calculates HMRC tax and NI benchmark salaries", () => {
  const uk = LOCATION_TREE.find((country) => country.countryCode === "GB");
  assert.ok(uk.regions.find((region) => region.regionCode === "ENG").cityKeys.includes("london"));
  assert.equal(CITY_DEFINITIONS.london.currency, "GBP");

  // Expected annual amounts calculated from HMRC's 2026/27 England schedule.
  const cases = [
    { gross: 0, allowance: 12570, incomeTax: 0, ni: 0 },
    { gross: 12570, allowance: 12570, incomeTax: 0, ni: 0 },
    { gross: 12571, allowance: 12570, incomeTax: 0.2, ni: 0.08 },
    { gross: 50000, allowance: 12570, incomeTax: 7486, ni: 2994.4 },
    { gross: 50270, allowance: 12570, incomeTax: 7540, ni: 3016 },
    { gross: 50271, allowance: 12570, incomeTax: 7540.4, ni: 3016.02 },
    { gross: 100000, allowance: 12570, incomeTax: 27432, ni: 4010.6 },
    { gross: 100002, allowance: 12569, incomeTax: 27433.2, ni: 4010.64 },
    { gross: 120000, allowance: 2570, incomeTax: 39432, ni: 4410.6 },
    { gross: 125140, allowance: 0, incomeTax: 42516, ni: 4513.4 },
    { gross: 125142, allowance: 0, incomeTax: 42516.9, ni: 4513.44 },
    { gross: 150000, allowance: 0, incomeTax: 53703, ni: 5010.6 }
  ];
  for (const { gross, allowance, incomeTax, ni } of cases) {
    const result = calculateTaxForCity("london", gross);
    assert.equal(result.personalAllowance, allowance, `allowance at ${gross}`);
    assert.equal(result.federalIncomeTax, incomeTax, `income tax at ${gross}`);
    assert.equal(result.payrollTax, ni, `employee NI at ${gross}`);
    assert.equal(result.regionalIncomeTax, 0);
    assert.equal(result.municipalIncomeTax, 0);
    assert.ok(Math.abs(result.totalTax - incomeTax - ni) < 0.001);
  }
});

test("GBP salary and London expenses stay local while outputs use custom GBP cross-rates", () => {
  const options = {
    cityKey: "london",
    grossSalaryInput: 100000,
    inputCurrency: "GBP",
    displayCurrency: "USD",
    presetId: "average",
    usdToCadRate: 1.5,
    gbpToCadRate: 2
  };
  const result = calculateComparisonResult(options);
  assert.equal(result.grossSalaryLocal, 100000);
  assert.equal(result.afterTaxIncomeLocal, 68557.4);
  assert.equal(result.annualExpensesLocal, 51480);
  assert.equal(result.grossSalaryDisplayCurrency, 133333.33);
  assert.equal(result.afterTaxIncomeDisplayCurrency, 91409.87);
  assert.equal(result.annualExpensesDisplayCurrency, 68640);
  assert.equal(result.realIncomeDisplayCurrency, 22769.87);

  const changedRate = calculateComparisonResult({ ...options, gbpToCadRate: 3 });
  assert.equal(changedRate.afterTaxIncomeLocal, result.afterTaxIncomeLocal);
  assert.equal(changedRate.annualExpensesLocal, result.annualExpensesLocal);
  assert.notEqual(changedRate.realIncomeDisplayCurrency, result.realIncomeDisplayCurrency);

  const usdSalary = calculateComparisonResult({ ...options, grossSalaryInput: 100000, inputCurrency: "USD" });
  assert.equal(usdSalary.grossSalaryLocal, 75000);
  const overridden = calculateComparisonResult({ ...options, displayCurrency: "GBP", overrides: { housing: 2000 } });
  assert.equal(overridden.expenses.monthly.housing, 2000);
  assert.equal(overridden.annualExpensesDisplayCurrency, 49680);
});

test("GBP chart points match card calculations for London, Canada, and the US", () => {
  const options = {
    cities: [{ cityKey: "london", overrides: {} }, { cityKey: "toronto", overrides: {} }, { cityKey: "austin", overrides: {} }],
    presetId: "average",
    displayCurrency: "GBP",
    usdToCadRate: 1.5,
    gbpToCadRate: 2,
    minSalary: 50000,
    maxSalary: 60000,
    step: 5000
  };
  const series = buildChartSeries(options);
  assert.equal(series.length, 3);
  for (const entry of series) {
    assert.equal(entry.points.length, 3);
    for (const point of entry.points) {
      const result = calculateComparisonResult({
        ...options,
        cityKey: entry.cityKey,
        inputCurrency: "GBP",
        grossSalaryInput: point.grossSalary
      });
      assert.equal(point.realIncomeDisplayCurrency, result.realIncomeDisplayCurrency);
      assert.ok(Number.isFinite(point.realIncomeDisplayCurrency));
    }
  }
  const changed = buildChartSeries({ ...options, gbpToCadRate: 3 });
  assert.equal(changed[0].points[0].realIncomeDisplayCurrency, series[0].points[0].realIncomeDisplayCurrency);
  assert.notEqual(changed[1].points[0].realIncomeDisplayCurrency, series[1].points[0].realIncomeDisplayCurrency);
});

test("comparison result preserves local currency outputs while normalizing display values", () => {
  const result = calculateComparisonResult({
    cityKey: "toronto",
    grossSalaryInput: 100000,
    inputCurrency: "USD",
    displayCurrency: "USD",
    presetId: "average",
    overrides: {}
  });

  assert.equal(result.city.currency, "CAD");
  assert.ok(result.grossSalaryLocal > 100000);
  assert.equal(result.grossSalaryDisplayCurrency, 100000);
  assert.ok(Number.isFinite(result.realIncomeDisplayCurrency));
  assert.equal(result.realIncomeToGrossRate, result.realIncomeDisplayCurrency / result.grossSalaryDisplayCurrency);
});

test("builds exactly one chart series per selected city", () => {
  const series = buildChartSeries({
    cities: [
      { cityKey: "toronto", overrides: {} },
      { cityKey: "new-york", overrides: {} },
      { cityKey: "austin", overrides: {} }
    ],
    presetId: "average",
    displayCurrency: "USD",
    minSalary: 50000,
    maxSalary: 70000,
    step: 5000
  });

  assert.equal(series.length, 3);
  assert.deepEqual(
    series.map((entry) => entry.cityKey),
    ["toronto", "new-york", "austin"]
  );
  assert.equal(series[0].points.length, 5);
});

test("finds chart intersections and net-zero crossings from series points", () => {
  const annotations = getChartAnnotations([
    {
      cityKey: "alpha",
      cityName: "Alpha",
      color: "#1c675f",
      points: [
        { grossSalary: 50000, realIncomeDisplayCurrency: -10000 },
        { grossSalary: 70000, realIncomeDisplayCurrency: 10000 }
      ]
    },
    {
      cityKey: "beta",
      cityName: "Beta",
      color: "#d27c48",
      points: [
        { grossSalary: 50000, realIncomeDisplayCurrency: 10000 },
        { grossSalary: 70000, realIncomeDisplayCurrency: 2000 }
      ]
    }
  ]);

  assert.equal(annotations.intersections.length, 1);
  assert.ok(Math.abs(annotations.intersections[0].salary - 64285.71) < 1);
  assert.ok(Math.abs(annotations.intersections[0].realIncomeDisplayCurrency - 4285.71) < 1);
  assert.equal(annotations.zeroCrossings.length, 1);
  assert.equal(annotations.zeroCrossings[0].cityKey, "alpha");
  assert.ok(Math.abs(annotations.zeroCrossings[0].salary - 60000) < 1);
});

test("finds same-take-home salary matches from the primary city at the active salary", () => {
  const annotations = getChartAnnotations(
    [
      {
        cityKey: "alpha",
        cityName: "Alpha",
        color: "#1c675f",
        points: [
          { grossSalary: 50000, realIncomeDisplayCurrency: 10000 },
          { grossSalary: 70000, realIncomeDisplayCurrency: 30000 }
        ]
      },
      {
        cityKey: "beta",
        cityName: "Beta",
        color: "#d27c48",
        points: [
          { grossSalary: 50000, realIncomeDisplayCurrency: -10000 },
          { grossSalary: 70000, realIncomeDisplayCurrency: 10000 },
          { grossSalary: 90000, realIncomeDisplayCurrency: 30000 }
        ]
      },
      {
        cityKey: "gamma",
        cityName: "Gamma",
        color: "#8367c7",
        points: [
          { grossSalary: 50000, realIncomeDisplayCurrency: 20000 },
          { grossSalary: 70000, realIncomeDisplayCurrency: 40000 }
        ]
      },
      {
        cityKey: "delta",
        cityName: "Delta",
        color: "#c55252",
        points: [
          { grossSalary: 50000, realIncomeDisplayCurrency: -5000 },
          { grossSalary: 70000, realIncomeDisplayCurrency: 15000 }
        ]
      }
    ],
    {
      activeSalary: 60000,
      referenceSeriesIndex: 0
    }
  );

  assert.ok(annotations.salaryGuide);
  assert.equal(annotations.salaryGuide.referenceCityKey, "alpha");
  assert.ok(Math.abs(annotations.salaryGuide.referencePoint.salary - 60000) < 1);
  assert.ok(Math.abs(annotations.salaryGuide.referencePoint.realIncomeDisplayCurrency - 20000) < 1);
  assert.deepEqual(
    annotations.salaryGuide.matches.map((entry) => entry.cityKey),
    ["gamma", "beta"]
  );
  assert.ok(Math.abs(annotations.salaryGuide.matches[0].salary - 50000) < 1);
  assert.ok(Math.abs(annotations.salaryGuide.matches[1].salary - 80000) < 1);
  assert.deepEqual(
    annotations.salaryGuide.unmatchedCities.map((entry) => entry.cityKey),
    ["delta"]
  );
});
