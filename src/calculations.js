import {
  CATEGORY_ORDER,
  CITY_DEFINITIONS,
  CITY_EXPENSE_BASELINES,
  CHART_STEP,
  DEFAULT_RANGE,
  DISPLAY_FX,
  EXPENSE_PRESETS,
  TAX_PROFILES
} from "./data.js";

export function roundCurrency(value) {
  return Math.round(value * 100) / 100;
}

export function clampNumber(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function convertCurrency(
  amount,
  fromCurrency,
  toCurrency,
  usdToCadRate = DISPLAY_FX.usdToCad,
  gbpToCadRate = DISPLAY_FX.gbpToCad
) {
  const ratesInCad = {
    CAD: 1,
    USD: Number.isFinite(usdToCadRate) && usdToCadRate > 0 ? usdToCadRate : DISPLAY_FX.usdToCad,
    GBP: Number.isFinite(gbpToCadRate) && gbpToCadRate > 0 ? gbpToCadRate : DISPLAY_FX.gbpToCad
  };

  if (fromCurrency === toCurrency || !ratesInCad[fromCurrency] || !ratesInCad[toCurrency]) {
    return roundCurrency(amount);
  }

  // Derive every cross-rate from the same CAD quotes and round only the final result.
  return roundCurrency(amount * ratesInCad[fromCurrency] / ratesInCad[toCurrency]);
}

export function calculateMarginalTax(taxableIncome, brackets) {
  let remaining = Math.max(0, taxableIncome);
  let previousLimit = 0;
  let tax = 0;

  for (const bracket of brackets) {
    if (remaining <= 0) {
      break;
    }

    const bandLimit = Math.min(bracket.upTo, taxableIncome);
    const taxableBand = Math.max(0, bandLimit - previousLimit);
    tax += taxableBand * bracket.rate;
    previousLimit = bracket.upTo;
    remaining = taxableIncome - previousLimit;
  }

  return roundCurrency(tax);
}

export function getFederalBasicPersonalAmount(profile, grossIncome) {
  const config = profile.federalBasicPersonalAmount;

  if (!config) {
    return 0;
  }

  if (grossIncome <= config.phaseOutStart) {
    return config.maxAmount;
  }

  if (grossIncome >= config.phaseOutEnd) {
    return config.minAmount;
  }

  const progress = (grossIncome - config.phaseOutStart) / (config.phaseOutEnd - config.phaseOutStart);
  return roundCurrency(config.maxAmount - (config.maxAmount - config.minAmount) * progress);
}

export function calculateOntarioHealthPremium(grossIncome) {
  if (grossIncome <= 20000) {
    return 0;
  }

  if (grossIncome <= 36000) {
    return Math.min(300, (grossIncome - 20000) * 0.06);
  }

  if (grossIncome <= 48000) {
    return Math.min(450, 300 + (grossIncome - 36000) * 0.06);
  }

  if (grossIncome <= 72000) {
    return Math.min(600, 450 + (grossIncome - 48000) * 0.25);
  }

  if (grossIncome <= 200000) {
    return Math.min(750, 600 + (grossIncome - 72000) * 0.25);
  }

  return Math.min(900, 750 + (grossIncome - 200000) * 0.25);
}

export function calculateOntarioSurtax(basicOntarioTax) {
  if (basicOntarioTax <= 5818) {
    return 0;
  }

  if (basicOntarioTax <= 7446) {
    return (basicOntarioTax - 5818) * 0.2;
  }

  return (basicOntarioTax - 5818) * 0.2 + (basicOntarioTax - 7446) * 0.36;
}

export function calculateUsPayrollTaxes(grossIncome, payrollContributions, regionalPayrollContributions = []) {
  const socialSecurityTax =
    Math.min(grossIncome, payrollContributions.socialSecurityWageBase) *
    payrollContributions.socialSecurityRate;
  const medicareTax = grossIncome * payrollContributions.medicareRate;
  const additionalMedicareTax =
    Math.max(0, grossIncome - payrollContributions.additionalMedicareThreshold) *
    payrollContributions.additionalMedicareRate;
  const regionalPayrollBreakdown = {};
  let regionalPayrollTax = 0;

  for (const contribution of regionalPayrollContributions) {
    const taxableWages = Math.min(grossIncome, contribution.wageBase ?? Infinity);
    const contributionTax = Math.min(
      Math.max(0, taxableWages) * contribution.rate,
      contribution.maxAnnualContribution ?? Infinity
    );
    regionalPayrollBreakdown[contribution.key] = roundCurrency(contributionTax);
    regionalPayrollTax += contributionTax;
  }

  const federalPayrollTax = socialSecurityTax + medicareTax + additionalMedicareTax;

  return {
    socialSecurityTax: roundCurrency(socialSecurityTax),
    medicareTax: roundCurrency(medicareTax),
    additionalMedicareTax: roundCurrency(additionalMedicareTax),
    ...regionalPayrollBreakdown,
    regionalPayrollTax: roundCurrency(regionalPayrollTax),
    totalPayrollTax: roundCurrency(federalPayrollTax + regionalPayrollTax)
  };
}

export function calculateCanadaPayrollTaxes(cityKey, grossIncome, payrollContributions) {
  if (cityKey === "montreal") {
    const qppBase = Math.max(0, Math.min(grossIncome, payrollContributions.qppYmpe) - payrollContributions.qppBasicExemption);
    const qppTax = qppBase * payrollContributions.qppRate;
    const qpp2Tax =
      Math.max(0, Math.min(grossIncome, payrollContributions.qppYampe) - payrollContributions.qppYmpe) *
      payrollContributions.qpp2Rate;
    const eiTax = Math.min(grossIncome, payrollContributions.eiMaxInsurableEarnings) * payrollContributions.eiRate;
    const qpipTax =
      Math.min(grossIncome, payrollContributions.qpipMaxInsurableEarnings) * payrollContributions.qpipRate;

    return {
      pensionTax: roundCurrency(qppTax + qpp2Tax),
      employmentInsuranceTax: roundCurrency(eiTax),
      parentalInsuranceTax: roundCurrency(qpipTax),
      totalPayrollTax: roundCurrency(qppTax + qpp2Tax + eiTax + qpipTax)
    };
  }

  const cppBase = Math.max(0, Math.min(grossIncome, payrollContributions.cppYmpe) - payrollContributions.cppBasicExemption);
  const cppTax = cppBase * payrollContributions.cppRate;
  const cpp2Tax =
    Math.max(0, Math.min(grossIncome, payrollContributions.cppYampe) - payrollContributions.cppYmpe) *
    payrollContributions.cpp2Rate;
  const eiTax = Math.min(grossIncome, payrollContributions.eiMaxInsurableEarnings) * payrollContributions.eiRate;

  return {
    pensionTax: roundCurrency(cppTax + cpp2Tax),
    employmentInsuranceTax: roundCurrency(eiTax),
    parentalInsuranceTax: 0,
    totalPayrollTax: roundCurrency(cppTax + cpp2Tax + eiTax)
  };
}

export function calculateTaxForCity(cityKey, grossIncomeLocal) {
  const city = CITY_DEFINITIONS[cityKey];
  const profile = TAX_PROFILES[city.taxProfileKey];

  if (profile.countryCode === "GB") {
    const grossIncome = Math.max(0, grossIncomeLocal);
    const personalAllowance = Math.max(
      0,
      profile.personalAllowance -
        Math.max(0, grossIncome - profile.personalAllowanceTaperStart) * profile.personalAllowanceTaperRate
    );
    const taxableIncome = Math.max(0, grossIncome - personalAllowance);
    const incomeTax = calculateMarginalTax(taxableIncome, profile.incomeTaxBrackets);
    const contributions = profile.payrollContributions;
    const mainEarnings = Math.max(
      0,
      Math.min(grossIncome, contributions.upperEarningsLimit) - contributions.primaryThreshold
    );
    const upperEarnings = Math.max(0, grossIncome - contributions.upperEarningsLimit);
    const nationalInsuranceTax = roundCurrency(
      mainEarnings * contributions.mainRate + upperEarnings * contributions.upperRate
    );
    const totalTax = roundCurrency(incomeTax + nationalInsuranceTax);

    return {
      federalIncomeTax: incomeTax,
      regionalIncomeTax: 0,
      municipalIncomeTax: 0,
      payrollTax: nationalInsuranceTax,
      payrollBreakdown: { nationalInsuranceTax, totalPayrollTax: nationalInsuranceTax },
      healthPremium: 0,
      personalAllowance: roundCurrency(personalAllowance),
      totalTax,
      effectiveTaxRate: grossIncome <= 0 ? 0 : totalTax / grossIncome,
      taxableIncome: { federal: taxableIncome, regional: 0, municipal: 0 }
    };
  }

  if (profile.countryCode === "US") {
    const federalTaxableIncome = Math.max(0, grossIncomeLocal - profile.federalStandardDeduction);
    let regionalDeduction =
      profile.regionalDeductionPhaseoutAt && grossIncomeLocal > profile.regionalDeductionPhaseoutAt
        ? 0
        : profile.regionalStandardDeduction;
    if (grossIncomeLocal > (profile.regionalDeductionLimitAbove ?? Infinity)) {
      regionalDeduction = Math.min(regionalDeduction, profile.regionalDeductionLimit);
    }
    const regionalTaxableIncome = Math.max(0, grossIncomeLocal - regionalDeduction);
    const localTaxableIncome = regionalTaxableIncome;

    const federalIncomeTax = calculateMarginalTax(federalTaxableIncome, profile.federalBrackets);
    let regionalCredit = profile.regionalNonRefundableCredit || 0;
    if (regionalCredit && grossIncomeLocal > (profile.regionalCreditPhaseoutStart || Infinity)) {
      const reductionSteps = Math.ceil(
        (grossIncomeLocal - profile.regionalCreditPhaseoutStart) / profile.regionalCreditPhaseoutStep
      );
      regionalCredit = Math.max(0, regionalCredit - reductionSteps * profile.regionalCreditReductionPerStep);
    }
    const regionalIncomeTax =
      profile.regionalFilingThreshold && grossIncomeLocal <= profile.regionalFilingThreshold
        ? 0
        : Math.max(0, calculateMarginalTax(regionalTaxableIncome, profile.regionalBrackets) - regionalCredit);
    const municipalIncomeTax = calculateMarginalTax(localTaxableIncome, profile.municipalBrackets);
    const payroll = calculateUsPayrollTaxes(
      grossIncomeLocal,
      profile.payrollContributions,
      profile.regionalPayrollContributions
    );
    const totalIncomeTax = federalIncomeTax + regionalIncomeTax + municipalIncomeTax;

    return {
      federalIncomeTax,
      regionalIncomeTax,
      municipalIncomeTax,
      payrollTax: payroll.totalPayrollTax,
      payrollBreakdown: payroll,
      healthPremium: 0,
      totalTax: roundCurrency(totalIncomeTax + payroll.totalPayrollTax),
      effectiveTaxRate: grossIncomeLocal <= 0 ? 0 : roundCurrency((totalIncomeTax + payroll.totalPayrollTax) / grossIncomeLocal),
      taxableIncome: {
        federal: federalTaxableIncome,
        regional: regionalTaxableIncome,
        municipal: localTaxableIncome
      }
    };
  }

  const federalCreditRate = profile.federalBrackets[0].rate;
  const federalBpa = getFederalBasicPersonalAmount(profile, grossIncomeLocal);
  const federalEmploymentCreditBase = Math.min(grossIncomeLocal, profile.federalEmploymentAmount || 0);
  let federalIncomeTax =
    calculateMarginalTax(grossIncomeLocal, profile.federalBrackets) -
    federalBpa * federalCreditRate -
    federalEmploymentCreditBase * federalCreditRate;

  federalIncomeTax = Math.max(0, federalIncomeTax);

  if (profile.federalAbatementRate) {
    federalIncomeTax *= 1 - profile.federalAbatementRate;
  }

  let regionalIncomeTax =
    calculateMarginalTax(grossIncomeLocal, profile.regionalBrackets) -
    profile.regionalBasicPersonalAmount * profile.regionalBrackets[0].rate;
  regionalIncomeTax = Math.max(0, regionalIncomeTax);

  let healthPremium = 0;
  if (cityKey === "toronto") {
    const surtax = calculateOntarioSurtax(regionalIncomeTax);
    regionalIncomeTax += surtax;
    healthPremium = calculateOntarioHealthPremium(grossIncomeLocal);
  }

  const payroll = calculateCanadaPayrollTaxes(cityKey, grossIncomeLocal, profile.payrollContributions);
  const totalTax = federalIncomeTax + regionalIncomeTax + healthPremium + payroll.totalPayrollTax;

  return {
    federalIncomeTax: roundCurrency(federalIncomeTax),
    regionalIncomeTax: roundCurrency(regionalIncomeTax),
    municipalIncomeTax: 0,
    payrollTax: payroll.totalPayrollTax,
    payrollBreakdown: payroll,
    healthPremium: roundCurrency(healthPremium),
    totalTax: roundCurrency(totalTax),
    effectiveTaxRate: grossIncomeLocal <= 0 ? 0 : roundCurrency(totalTax / grossIncomeLocal),
    taxableIncome: {
      federal: grossIncomeLocal,
      regional: grossIncomeLocal,
      municipal: 0
    }
  };
}

export function getMonthlyExpenses(cityKey, presetId, overrides = {}) {
  const base = CITY_EXPENSE_BASELINES[cityKey].monthly;
  const preset = EXPENSE_PRESETS[presetId];
  const expenses = {};

  for (const category of CATEGORY_ORDER) {
    const baseValue = base[category] * preset.multipliers[category];
    const override = overrides[category];
    expenses[category] = roundCurrency(typeof override === "number" && override >= 0 ? override : baseValue);
  }

  return expenses;
}

export function getAnnualExpenses(cityKey, presetId, overrides = {}) {
  const monthly = getMonthlyExpenses(cityKey, presetId, overrides);
  const totalAnnualExpenses = CATEGORY_ORDER.reduce((sum, category) => sum + monthly[category] * 12, 0);

  return {
    monthly,
    totalMonthlyExpenses: roundCurrency(totalAnnualExpenses / 12),
    totalAnnualExpenses: roundCurrency(totalAnnualExpenses)
  };
}

export function calculateComparisonResult({
  cityKey,
  grossSalaryInput,
  inputCurrency,
  displayCurrency,
  presetId,
  usdToCadRate = DISPLAY_FX.usdToCad,
  gbpToCadRate = DISPLAY_FX.gbpToCad,
  overrides = {}
}) {
  const city = CITY_DEFINITIONS[cityKey];
  const convert = (amount, from, to) => convertCurrency(amount, from, to, usdToCadRate, gbpToCadRate);
  const grossSalaryLocal = convert(grossSalaryInput, inputCurrency, city.currency);
  const tax = calculateTaxForCity(cityKey, grossSalaryLocal);
  const expenses = getAnnualExpenses(cityKey, presetId, overrides);
  const afterTaxIncomeLocal = roundCurrency(grossSalaryLocal - tax.totalTax);
  const realIncomeLocal = roundCurrency(afterTaxIncomeLocal - expenses.totalAnnualExpenses);
  const grossSalaryDisplayCurrency = convert(grossSalaryLocal, city.currency, displayCurrency);
  const afterTaxIncomeDisplayCurrency = convert(afterTaxIncomeLocal, city.currency, displayCurrency);
  const annualExpensesDisplayCurrency = convert(expenses.totalAnnualExpenses, city.currency, displayCurrency);
  const realIncomeDisplayCurrency = convert(realIncomeLocal, city.currency, displayCurrency);

  return {
    city,
    grossSalaryInput: roundCurrency(grossSalaryInput),
    inputCurrency,
    grossSalaryLocal,
    grossSalaryDisplayCurrency,
    afterTaxIncomeLocal,
    afterTaxIncomeDisplayCurrency,
    annualExpensesLocal: expenses.totalAnnualExpenses,
    annualExpensesDisplayCurrency,
    monthlyExpensesLocal: expenses.totalMonthlyExpenses,
    realIncomeLocal,
    realIncomeDisplayCurrency,
    realIncomeToGrossRate: grossSalaryDisplayCurrency <= 0 ? 0 : realIncomeDisplayCurrency / grossSalaryDisplayCurrency,
    tax,
    expenses
  };
}

export function buildChartSeries({
  cities,
  presetId,
  displayCurrency,
  usdToCadRate = DISPLAY_FX.usdToCad,
  gbpToCadRate = DISPLAY_FX.gbpToCad,
  minSalary = DEFAULT_RANGE.min,
  maxSalary = DEFAULT_RANGE.max,
  step = CHART_STEP
}) {
  const safeMin = Math.max(0, Math.min(minSalary, maxSalary));
  const safeMax = Math.max(safeMin, maxSalary);
  const series = [];

  for (const scenario of cities) {
    const city = CITY_DEFINITIONS[scenario.cityKey];
    const points = [];

    for (let salary = safeMin; salary <= safeMax; salary += step) {
      const result = calculateComparisonResult({
        cityKey: scenario.cityKey,
        grossSalaryInput: salary,
        inputCurrency: displayCurrency,
        displayCurrency,
        presetId,
        usdToCadRate,
        gbpToCadRate,
        overrides: scenario.overrides
      });

      points.push({
        cityKey: city.cityKey,
        cityName: city.cityName,
        grossSalary: salary,
        realIncomeDisplayCurrency: result.realIncomeDisplayCurrency
      });
    }

    series.push({
      cityKey: city.cityKey,
      cityName: city.cityName,
      color: city.color,
      points
    });
  }

  return series;
}
