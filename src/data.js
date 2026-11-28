/**
 * @typedef {"toronto" | "montreal" | "vancouver" | "new-york" | "princeton" | "chicago" | "boston" | "san-francisco" | "seattle" | "los-angeles" | "atlanta" | "austin" | "denver" | "london"} CityKey
 * @typedef {"USD" | "CAD" | "GBP"} CurrencyCode
 * @typedef {"frugal" | "average" | "extravagant"} PresetId
 */

export const TAX_YEAR = 2026;
export const DATA_UPDATED_AT = "2026-11-04";
export const TAX_SNAPSHOT_LABEL = "2026 US/Canada and 2026/27 England tax and payroll assumptions, reviewed November 4, 2026";
export const EXPENSE_SNAPSHOT_LABEL = "November 2026 single-adult city-cost refresh";
export const CURRENCY_CODES = ["USD", "CAD", "GBP"];
export const DISPLAY_FX = {
  sourceLabel: "Bank of Canada daily USD/CAD and GBP/CAD rates",
  updatedAt: "2026-11-03",
  usdToCad: 1.3994,
  gbpToCad: 1.8779
};

export const EXPENSE_BASELINE_ASSUMPTIONS = {
  household: "One working-age adult with no dependents",
  housing: "One-bedroom apartment in the city centre",
  groceries: "A consistent single-adult basket scaled by Numbeo's current Groceries Index, captured November 4, 2026",
  transport: "A monthly transit pass plus an editable city-specific allowance for occasional taxis or rideshares; car ownership is excluded",
  utilities: "One-bedroom share of basic utilities plus one mobile plan and home internet; London also includes council tax",
  dining: "A consistent dining frequency scaled by Numbeo's current Restaurant Price Index",
  discretionary: "Entertainment and miscellaneous baskets scaled by Numbeo's current Cost of Living Index; Princeton uses Jersey City indices as a regional proxy",
  snapshot: "Local prices are October/November 2026 snapshots. Baskets use fixed November 3 FX and round to the nearest 5 local currency units; changing comparison FX does not change local costs",
  exclusions: "Health insurance, medical costs, car ownership and parking, debt payments, childcare, retirement saving, and vacations"
};

export const CHART_STEP = 5000;
export const DEFAULT_RANGE = {
  min: 50000,
  max: 300000
};

export const CITY_ORDER = [
  "toronto",
  "montreal",
  "vancouver",
  "new-york",
  "princeton",
  "chicago",
  "boston",
  "san-francisco",
  "seattle",
  "los-angeles",
  "atlanta",
  "austin",
  "denver",
  "london"
];

export const CITY_DEFINITIONS = {
  toronto: {
    cityKey: "toronto",
    cityName: "Toronto",
    regionName: "Ontario",
    regionCode: "ON",
    countryName: "Canada",
    countryCode: "CA",
    currency: "CAD",
    color: "#d26d43",
    hasMunicipalIncomeTax: false,
    taxProfileKey: "canada-on"
  },
  montreal: {
    cityKey: "montreal",
    cityName: "Montreal",
    regionName: "Quebec",
    regionCode: "QC",
    countryName: "Canada",
    countryCode: "CA",
    currency: "CAD",
    color: "#1f8a8f",
    hasMunicipalIncomeTax: false,
    taxProfileKey: "canada-qc"
  },
  vancouver: {
    cityKey: "vancouver",
    cityName: "Vancouver",
    regionName: "British Columbia",
    regionCode: "BC",
    countryName: "Canada",
    countryCode: "CA",
    currency: "CAD",
    color: "#356f4b",
    hasMunicipalIncomeTax: false,
    taxProfileKey: "canada-bc"
  },
  "new-york": {
    cityKey: "new-york",
    cityName: "New York",
    regionName: "New York",
    regionCode: "NY",
    countryName: "United States",
    countryCode: "US",
    currency: "USD",
    color: "#a63a50",
    hasMunicipalIncomeTax: true,
    taxProfileKey: "us-nyc"
  },
  princeton: {
    cityKey: "princeton",
    cityName: "Princeton",
    regionName: "New Jersey",
    regionCode: "NJ",
    countryName: "United States",
    countryCode: "US",
    currency: "USD",
    color: "#e77500",
    hasMunicipalIncomeTax: false,
    taxProfileKey: "us-nj"
  },
  chicago: {
    cityKey: "chicago",
    cityName: "Chicago",
    regionName: "Illinois",
    regionCode: "IL",
    countryName: "United States",
    countryCode: "US",
    currency: "USD",
    color: "#596c9d",
    hasMunicipalIncomeTax: false,
    taxProfileKey: "us-il"
  },
  boston: {
    cityKey: "boston",
    cityName: "Boston",
    regionName: "Massachusetts",
    regionCode: "MA",
    countryName: "United States",
    countryCode: "US",
    currency: "USD",
    color: "#6d548a",
    hasMunicipalIncomeTax: false,
    taxProfileKey: "us-ma"
  },
  "san-francisco": {
    cityKey: "san-francisco",
    cityName: "San Francisco",
    regionName: "California",
    regionCode: "CA",
    countryName: "United States",
    countryCode: "US",
    currency: "USD",
    color: "#3165a4",
    hasMunicipalIncomeTax: false,
    taxProfileKey: "us-ca"
  },
  seattle: {
    cityKey: "seattle",
    cityName: "Seattle",
    regionName: "Washington",
    regionCode: "WA",
    countryName: "United States",
    countryCode: "US",
    currency: "USD",
    color: "#2f7a73",
    hasMunicipalIncomeTax: false,
    taxProfileKey: "us-wa"
  },
  "los-angeles": {
    cityKey: "los-angeles",
    cityName: "Los Angeles",
    regionName: "California",
    regionCode: "CA",
    countryName: "United States",
    countryCode: "US",
    currency: "USD",
    color: "#ba8a34",
    hasMunicipalIncomeTax: false,
    taxProfileKey: "us-ca"
  },
  atlanta: {
    cityKey: "atlanta",
    cityName: "Atlanta",
    regionName: "Georgia",
    regionCode: "GA",
    countryName: "United States",
    countryCode: "US",
    currency: "USD",
    color: "#b34f70",
    hasMunicipalIncomeTax: false,
    taxProfileKey: "us-ga"
  },
  austin: {
    cityKey: "austin",
    cityName: "Austin",
    regionName: "Texas",
    regionCode: "TX",
    countryName: "United States",
    countryCode: "US",
    currency: "USD",
    color: "#8b4c2f",
    hasMunicipalIncomeTax: false,
    taxProfileKey: "us-tx"
  },
  denver: {
    cityKey: "denver",
    cityName: "Denver",
    regionName: "Colorado",
    regionCode: "CO",
    countryName: "United States",
    countryCode: "US",
    currency: "USD",
    color: "#5f7840",
    hasMunicipalIncomeTax: false,
    taxProfileKey: "us-co"
  },
  london: {
    cityKey: "london",
    cityName: "London",
    regionName: "England",
    regionCode: "ENG",
    countryName: "United Kingdom",
    countryCode: "GB",
    currency: "GBP",
    color: "#8255a0",
    hasMunicipalIncomeTax: false,
    taxProfileKey: "uk-england"
  }
};

export const LOCATION_TREE = [
  {
    countryCode: "CA",
    countryName: "Canada",
    regions: [
      {
        regionCode: "BC",
        regionName: "British Columbia",
        cityKeys: ["vancouver"]
      },
      {
        regionCode: "ON",
        regionName: "Ontario",
        cityKeys: ["toronto"]
      },
      {
        regionCode: "QC",
        regionName: "Quebec",
        cityKeys: ["montreal"]
      }
    ]
  },
  {
    countryCode: "US",
    countryName: "United States",
    regions: [
      {
        regionCode: "CA",
        regionName: "California",
        cityKeys: ["san-francisco", "los-angeles"]
      },
      {
        regionCode: "CO",
        regionName: "Colorado",
        cityKeys: ["denver"]
      },
      {
        regionCode: "GA",
        regionName: "Georgia",
        cityKeys: ["atlanta"]
      },
      {
        regionCode: "IL",
        regionName: "Illinois",
        cityKeys: ["chicago"]
      },
      {
        regionCode: "MA",
        regionName: "Massachusetts",
        cityKeys: ["boston"]
      },
      {
        regionCode: "NJ",
        regionName: "New Jersey",
        cityKeys: ["princeton"]
      },
      {
        regionCode: "NY",
        regionName: "New York",
        cityKeys: ["new-york"]
      },
      {
        regionCode: "TX",
        regionName: "Texas",
        cityKeys: ["austin"]
      },
      {
        regionCode: "WA",
        regionName: "Washington",
        cityKeys: ["seattle"]
      }
    ]
  },
  {
    countryCode: "GB",
    countryName: "United Kingdom",
    regions: [
      {
        regionCode: "ENG",
        regionName: "England",
        cityKeys: ["london"]
      }
    ]
  }
];

export const CATEGORY_ORDER = [
  "housing",
  "groceries",
  "transport",
  "utilities",
  "eatingOut",
  "entertainment",
  "misc"
];

export const CATEGORY_LABELS = {
  housing: "Housing / rent",
  groceries: "Groceries",
  transport: "Transport",
  utilities: "Utilities + internet / phone",
  eatingOut: "Eating out",
  entertainment: "Entertainment",
  misc: "Miscellaneous"
};

export const EXPENSE_PRESETS = {
  frugal: {
    presetId: "frugal",
    label: "Frugal",
    description: "Shared housing, lighter discretionary spend, more transit-forward habits.",
    multipliers: {
      housing: 0.68,
      groceries: 0.82,
      transport: 0.85,
      utilities: 0.92,
      eatingOut: 0.42,
      entertainment: 0.5,
      misc: 0.68
    }
  },
  average: {
    presetId: "average",
    label: "Average",
    description: "City-centre one-bedroom setup and a consistent single-adult spending basket.",
    multipliers: {
      housing: 1,
      groceries: 1,
      transport: 1,
      utilities: 1,
      eatingOut: 1,
      entertainment: 1,
      misc: 1
    }
  },
  extravagant: {
    presetId: "extravagant",
    label: "Extravagant",
    description: "Premium housing, heavier dining and entertainment, and a wider personal buffer.",
    multipliers: {
      housing: 1.45,
      groceries: 1.25,
      transport: 1.18,
      utilities: 1.12,
      eatingOut: 1.9,
      entertainment: 2,
      misc: 1.65
    }
  }
};

// Preserve the basket and FX used at refresh independently of editable display rates.
const EXPENSE_BASKET = {
  usdBasketAnchors: { groceries: 700, eatingOut: 650, entertainment: 500, misc: 650 },
  fxDate: "2026-11-03",
  usdToCad: 1.3994,
  gbpToCad: 1.8779,
  oneBedroomUtilitiesShare: 0.7,
  roundingIncrement: 5
};

function createExpenseBaseline(currency, inputs) {
  const localPerUsd = currency === "CAD"
    ? EXPENSE_BASKET.usdToCad
    : currency === "GBP" ? EXPENSE_BASKET.usdToCad / EXPENSE_BASKET.gbpToCad : 1;
  const round = (value) => Math.round(value / EXPENSE_BASKET.roundingIncrement) * EXPENSE_BASKET.roundingIncrement;
  const councilTax = (inputs.annualBandDCouncilTax || 0) * (1 - (inputs.singlePersonDiscount || 0)) / 12;
  const { usdBasketAnchors: anchors } = EXPENSE_BASKET;

  return {
    dataYear: 2026,
    sourceLabel: EXPENSE_SNAPSHOT_LABEL,
    updatedAt: DATA_UPDATED_AT,
    notes: inputs.notes || "",
    methodology: {
      ...EXPENSE_BASKET,
      indexSnapshotDate: DATA_UPDATED_AT,
      indicesSourceUrl: "https://www.numbeo.com/cost-of-living/region_rankings_current.jsp?region=" + (currency === "GBP" ? "150" : "019"),
      ...inputs
    },
    monthly: {
      housing: round(inputs.cityCentreOneBedroomRent),
      groceries: round(anchors.groceries * inputs.groceriesIndex / 100 * localPerUsd),
      transport: round(inputs.monthlyTransitPass + inputs.occasionalTaxiAllowance),
      utilities: round(inputs.basicUtilities85Sqm * EXPENSE_BASKET.oneBedroomUtilitiesShare + inputs.mobile + inputs.internet + councilTax),
      eatingOut: round(anchors.eatingOut * inputs.restaurantIndex / 100 * localPerUsd),
      entertainment: round(anchors.entertainment * inputs.costOfLivingIndex / 100 * localPerUsd),
      misc: round(anchors.misc * inputs.costOfLivingIndex / 100 * localPerUsd)
    }
  };
}

export const CITY_EXPENSE_BASELINES = {
  toronto: createExpenseBaseline("CAD", {
    priceSnapshotDate: "2026-11-01",
    priceSourceUrl: "https://www.numbeo.com/cost-of-living/in/Toronto",
    cityCentreOneBedroomRent: 2264.15,
    groceriesIndex: 61.0, restaurantIndex: 65.7, costOfLivingIndex: 61.2,
    basicUtilities85Sqm: 169.91, mobile: 46.85, internet: 68.56,
    monthlyTransitPass: 156, occasionalTaxiAllowance: 40
  }),
  montreal: createExpenseBaseline("CAD", {
    priceSnapshotDate: "2026-11",
    priceSourceUrl: "https://fr.numbeo.com/co%C3%BBt-de-la-vie/ville/Montreal",
    cityCentreOneBedroomRent: 1822,
    groceriesIndex: 60.6, restaurantIndex: 66.4, costOfLivingIndex: 57.7,
    basicUtilities85Sqm: 107.56, mobile: 49.72, internet: 60.45,
    monthlyTransitPass: 110, occasionalTaxiAllowance: 30
  }),
  vancouver: createExpenseBaseline("CAD", {
    priceSnapshotDate: "2026-11-03",
    priceSourceUrl: "https://www.numbeo.com/cost-of-living/in/Vancouver",
    cityCentreOneBedroomRent: 2458.52,
    groceriesIndex: 70.5, restaurantIndex: 64.7, costOfLivingIndex: 63.6,
    basicUtilities85Sqm: 121.97, mobile: 50.88, internet: 70.90,
    monthlyTransitPass: 117.20, occasionalTaxiAllowance: 50
  }),
  "new-york": createExpenseBaseline("USD", {
    priceSnapshotDate: "2026-11-01",
    priceSourceUrl: "https://www.numbeo.com/cost-of-living/in/New-York",
    cityCentreOneBedroomRent: 4500.41,
    groceriesIndex: 100, restaurantIndex: 100, costOfLivingIndex: 100,
    basicUtilities85Sqm: 230.90, mobile: 71.19, internet: 68.88,
    monthlyTransitPass: 140, occasionalTaxiAllowance: 60
  }),
  princeton: createExpenseBaseline("USD", {
    priceSnapshotDate: "2026-10-31",
    priceSourceUrl: "https://www.numbeo.com/cost-of-living/in/Princeton",
    cityCentreOneBedroomRent: 3318,
    groceriesIndex: 86.3, restaurantIndex: 85.3, costOfLivingIndex: 81.3,
    indexProxyCity: "Jersey City, NJ",
    basicUtilities85Sqm: 213.33, mobile: 56, internet: 55.75,
    monthlyTransitPass: 199, occasionalTaxiAllowance: 100,
    notes: "Princeton rent, utilities, and transit use the October 31 snapshot. Groceries, dining, entertainment, and miscellaneous spending use current Jersey City indices as a regional proxy because Princeton is absent from the current rankings. Local data is sparse; adjust for your own costs."
  }),
  chicago: createExpenseBaseline("USD", {
    priceSnapshotDate: "2026-11",
    priceSourceUrl: "https://www.numbeo.com/cost-of-living/in/Chicago",
    cityCentreOneBedroomRent: 2509.38,
    groceriesIndex: 75.7, restaurantIndex: 80.3, costOfLivingIndex: 72.6,
    basicUtilities85Sqm: 193.37, mobile: 69.41, internet: 61.06,
    monthlyTransitPass: 75, occasionalTaxiAllowance: 90
  }),
  boston: createExpenseBaseline("USD", {
    priceSnapshotDate: "2026-11",
    priceSourceUrl: "https://www.numbeo.com/cost-of-living/in/Boston",
    cityCentreOneBedroomRent: 3407.50,
    groceriesIndex: 89.2, restaurantIndex: 97.8, costOfLivingIndex: 87.4,
    basicUtilities85Sqm: 236.86, mobile: 56.08, internet: 80.08,
    monthlyTransitPass: 90, occasionalTaxiAllowance: 50
  }),
  "san-francisco": createExpenseBaseline("USD", {
    priceSnapshotDate: "2026-11-01",
    priceSourceUrl: "https://www.numbeo.com/cost-of-living/in/San-Francisco/",
    cityCentreOneBedroomRent: 3744.67,
    groceriesIndex: 94.8, restaurantIndex: 103.8, costOfLivingIndex: 93.4,
    basicUtilities85Sqm: 237.87, mobile: 67.54, internet: 80.54,
    monthlyTransitPass: 95, occasionalTaxiAllowance: 35
  }),
  seattle: createExpenseBaseline("USD", {
    priceSnapshotDate: "2026-11",
    priceSourceUrl: "https://www.numbeo.com/cost-of-living/in/Seattle",
    cityCentreOneBedroomRent: 2543.24,
    groceriesIndex: 91.3, restaurantIndex: 91.6, costOfLivingIndex: 87.5,
    basicUtilities85Sqm: 288.20, mobile: 68.44, internet: 86.31,
    monthlyTransitPass: 108, occasionalTaxiAllowance: 45
  }),
  "los-angeles": createExpenseBaseline("USD", {
    priceSnapshotDate: "2026-11-01",
    priceSourceUrl: "https://www.numbeo.com/cost-of-living/in/Los-Angeles",
    cityCentreOneBedroomRent: 2521.76,
    groceriesIndex: 79.0, restaurantIndex: 101.4, costOfLivingIndex: 85.6,
    basicUtilities85Sqm: 297.15, mobile: 79.62, internet: 78.73,
    monthlyTransitPass: 105, occasionalTaxiAllowance: 155
  }),
  atlanta: createExpenseBaseline("USD", {
    priceSnapshotDate: "2026-11-01",
    priceSourceUrl: "https://www.numbeo.com/cost-of-living/in/Atlanta",
    cityCentreOneBedroomRent: 1948.33,
    groceriesIndex: 75.3, restaurantIndex: 95.0, costOfLivingIndex: 75.3,
    basicUtilities85Sqm: 218.92, mobile: 73.31, internet: 83.31,
    monthlyTransitPass: 95, occasionalTaxiAllowance: 100,
    notes: "Transport assumes a MARTA pass plus occasional taxis or rideshares. Add your own car costs if needed."
  }),
  austin: createExpenseBaseline("USD", {
    priceSnapshotDate: "2026-10",
    priceSourceUrl: "https://de.numbeo.com/lebenshaltungskosten/stadt/Austin",
    cityCentreOneBedroomRent: 2195,
    groceriesIndex: 68.6, restaurantIndex: 80.3, costOfLivingIndex: 69.2,
    basicUtilities85Sqm: 237.91, mobile: 58.47, internet: 69.88,
    monthlyTransitPass: 41.25, occasionalTaxiAllowance: 145,
    notes: "Austin rent, utilities, and transit use the latest available October 2026 price snapshot; spending indices were refreshed November 4."
  }),
  denver: createExpenseBaseline("USD", {
    priceSnapshotDate: "2026-11",
    priceSourceUrl: "https://www.numbeo.com/cost-of-living/in/Denver",
    cityCentreOneBedroomRent: 1871.25,
    groceriesIndex: 81.4, restaurantIndex: 77.7, costOfLivingIndex: 75.1,
    basicUtilities85Sqm: 165.34, mobile: 76.71, internet: 70.33,
    monthlyTransitPass: 88, occasionalTaxiAllowance: 100
  }),
  london: createExpenseBaseline("GBP", {
    priceSnapshotDate: "2026-11-03",
    priceSourceUrl: "https://www.numbeo.com/cost-of-living/in/London",
    cityCentreOneBedroomRent: 2148.49,
    groceriesIndex: 68.2, restaurantIndex: 91.3, costOfLivingIndex: 85.5,
    basicUtilities85Sqm: 280.91, mobile: 13.89, internet: 30.64,
    annualBandDCouncilTax: 2068, singlePersonDiscount: 0.25,
    monthlyTransitPass: 200, occasionalTaxiAllowance: 40,
    notes: "London utilities include about £129/month council tax, based on the 2026/27 London average Band D bill with a 25% single-person discount. Adjust for your borough and property band."
  })
};

const US_FEDERAL_BRACKETS_2026 = [
  { upTo: 12400, rate: 0.1 },
  { upTo: 50400, rate: 0.12 },
  { upTo: 105700, rate: 0.22 },
  { upTo: 201775, rate: 0.24 },
  { upTo: 256225, rate: 0.32 },
  { upTo: 640600, rate: 0.35 },
  { upTo: Infinity, rate: 0.37 }
];

const CANADA_FEDERAL_BRACKETS_2026 = [
  { upTo: 58523, rate: 0.14 },
  { upTo: 117045, rate: 0.205 },
  { upTo: 181440, rate: 0.26 },
  { upTo: 258482, rate: 0.29 },
  { upTo: Infinity, rate: 0.33 }
];

export const TAX_PROFILES = {
  "uk-england": {
    taxYear: "2026/27",
    taxYearStart: "2026-04-06",
    taxYearEnd: "2027-04-05",
    countryCode: "GB",
    currency: "GBP",
    sourceLabel: "HMRC 2026/27 England income tax and employee Class 1 National Insurance",
    updatedAt: DATA_UPDATED_AT,
    personalAllowance: 12570,
    personalAllowanceTaperStart: 100000,
    personalAllowanceTaperRate: 0.5,
    incomeTaxBrackets: [
      { upTo: 37700, rate: 0.2 },
      { upTo: 125140, rate: 0.4 },
      { upTo: Infinity, rate: 0.45 }
    ],
    payrollContributions: {
      primaryThreshold: 12570,
      upperEarningsLimit: 50270,
      mainRate: 0.08,
      upperRate: 0.02
    }
  },
  "us-ca": {
    taxYear: TAX_YEAR,
    countryCode: "US",
    currency: "USD",
    sourceLabel: "Official/latest available tax snapshot",
    updatedAt: DATA_UPDATED_AT,
    federalBrackets: US_FEDERAL_BRACKETS_2026,
    federalStandardDeduction: 16100,
    payrollContributions: {
      socialSecurityRate: 0.062,
      socialSecurityWageBase: 184500,
      medicareRate: 0.0145,
      additionalMedicareRate: 0.009,
      additionalMedicareThreshold: 200000
    },
    regionalBrackets: [
      { upTo: 11456, rate: 0.01 },
      { upTo: 27157, rate: 0.02 },
      { upTo: 42861, rate: 0.04 },
      { upTo: 59498, rate: 0.06 },
      { upTo: 75197, rate: 0.08 },
      { upTo: 384109, rate: 0.093 },
      { upTo: 460927, rate: 0.103 },
      { upTo: 768213, rate: 0.113 },
      { upTo: Infinity, rate: 0.123 }
    ],
    regionalStandardDeduction: 5900,
    regionalNonRefundableCredit: 158,
    // Estimate the credit phaseout using FTB's published 3.4% 2026 indexation.
    regionalCreditPhaseoutStart: Math.round(252203 * 1.034),
    regionalCreditPhaseoutStep: 2500,
    regionalCreditReductionPerStep: 6,
    regionalPayrollContributions: [{ key: "disabilityInsuranceTax", rate: 0.013 }],
    notes: "Uses FTB's October 2026 brackets, $5,900 deduction, $158 personal credit, and 1.3% employee SDI without a wage cap. The credit phaseout threshold is estimated using FTB's published 3.4% indexation pending final instructions.",
    municipalBrackets: []
  },
  "us-co": {
    taxYear: TAX_YEAR,
    countryCode: "US",
    currency: "USD",
    sourceLabel: "Official/latest available tax snapshot",
    updatedAt: DATA_UPDATED_AT,
    federalBrackets: US_FEDERAL_BRACKETS_2026,
    federalStandardDeduction: 16100,
    payrollContributions: {
      socialSecurityRate: 0.062,
      socialSecurityWageBase: 184500,
      medicareRate: 0.0145,
      additionalMedicareRate: 0.009,
      additionalMedicareThreshold: 200000
    },
    regionalBrackets: [{ upTo: Infinity, rate: 0.044 }],
    regionalStandardDeduction: 16100,
    regionalDeductionLimitAbove: 300000,
    regionalDeductionLimit: 1000,
    regionalPayrollContributions: [{ key: "familyLeaveInsuranceTax", rate: 0.0044, wageBase: 184500 }],
    notes: "Uses the current 4.4% income tax rate and 0.44% employee FAMLI premium. The state deduction is limited to $1,000 above $300,000 income. Denver's occupational privilege tax is excluded.",
    municipalBrackets: []
  },
  "us-nyc": {
    taxYear: TAX_YEAR,
    countryCode: "US",
    currency: "USD",
    sourceLabel: "Official/latest available tax snapshot",
    updatedAt: DATA_UPDATED_AT,
    federalBrackets: US_FEDERAL_BRACKETS_2026,
    federalStandardDeduction: 16100,
    payrollContributions: {
      socialSecurityRate: 0.062,
      socialSecurityWageBase: 184500,
      medicareRate: 0.0145,
      additionalMedicareRate: 0.009,
      additionalMedicareThreshold: 200000
    },
    regionalBrackets: [
      { upTo: 8500, rate: 0.039 },
      { upTo: 11700, rate: 0.044 },
      { upTo: 13900, rate: 0.0515 },
      { upTo: 80650, rate: 0.054 },
      { upTo: 215400, rate: 0.059 },
      { upTo: 1077550, rate: 0.0685 },
      { upTo: 5000000, rate: 0.0965 },
      { upTo: Infinity, rate: 0.103 }
    ],
    regionalStandardDeduction: 8000,
    regionalPayrollContributions: [
      { key: "familyLeaveInsuranceTax", rate: 0.00432, maxAnnualContribution: 411.91 },
      { key: "disabilityInsuranceTax", rate: 0.005, maxAnnualContribution: 31.20 }
    ],
    notes: "Includes 2026 Paid Family Leave (0.432%, capped at $411.91) and annualised disability contributions (up to $31.20). Assumes regular year-round pay and employee-paid premiums; New York high-income tax benefit recapture is excluded.",
    municipalBrackets: [
      { upTo: 12000, rate: 0.03078 },
      { upTo: 25000, rate: 0.03762 },
      { upTo: 50000, rate: 0.03819 },
      { upTo: Infinity, rate: 0.03876 }
    ]
  },
  "us-nj": {
    taxYear: TAX_YEAR,
    countryCode: "US",
    currency: "USD",
    sourceLabel: "Official/latest available tax snapshot",
    updatedAt: DATA_UPDATED_AT,
    federalBrackets: US_FEDERAL_BRACKETS_2026,
    federalStandardDeduction: 16100,
    payrollContributions: {
      socialSecurityRate: 0.062,
      socialSecurityWageBase: 184500,
      medicareRate: 0.0145,
      additionalMedicareRate: 0.009,
      additionalMedicareThreshold: 200000
    },
    regionalBrackets: [
      { upTo: 20000, rate: 0.014 },
      { upTo: 35000, rate: 0.0175 },
      { upTo: 40000, rate: 0.035 },
      { upTo: 75000, rate: 0.05525 },
      { upTo: 500000, rate: 0.0637 },
      { upTo: 1000000, rate: 0.0897 },
      { upTo: Infinity, rate: 0.1075 }
    ],
    regionalStandardDeduction: 1000,
    regionalFilingThreshold: 10000,
    regionalPayrollContributions: [
      {
        key: "unemploymentAndWorkforceTax",
        rate: 0.00425,
        wageBase: 44800
      },
      {
        key: "disabilityInsuranceTax",
        rate: 0.0019,
        wageBase: 171100
      },
      {
        key: "familyLeaveInsuranceTax",
        rate: 0.0023,
        wageBase: 171100
      }
    ],
    municipalBrackets: []
  },
  "us-ma": {
    taxYear: TAX_YEAR,
    countryCode: "US",
    currency: "USD",
    sourceLabel: "Official/latest available tax snapshot",
    updatedAt: DATA_UPDATED_AT,
    federalBrackets: US_FEDERAL_BRACKETS_2026,
    federalStandardDeduction: 16100,
    payrollContributions: {
      socialSecurityRate: 0.062,
      socialSecurityWageBase: 184500,
      medicareRate: 0.0145,
      additionalMedicareRate: 0.009,
      additionalMedicareThreshold: 200000
    },
    regionalBrackets: [
      { upTo: 1107750, rate: 0.05 },
      { upTo: Infinity, rate: 0.09 }
    ],
    regionalStandardDeduction: 4400,
    regionalPayrollContributions: [{ key: "familyLeaveInsuranceTax", rate: 0.0046, wageBase: 184500 }],
    notes: "Includes the 0.46% employee Paid Family and Medical Leave contribution up to the Social Security wage base. Employer-paid premiums and approved private plans may differ.",
    municipalBrackets: []
  },
  "us-wa": {
    taxYear: TAX_YEAR,
    countryCode: "US",
    currency: "USD",
    sourceLabel: "Official/latest available tax snapshot",
    updatedAt: DATA_UPDATED_AT,
    federalBrackets: US_FEDERAL_BRACKETS_2026,
    federalStandardDeduction: 16100,
    payrollContributions: {
      socialSecurityRate: 0.062,
      socialSecurityWageBase: 184500,
      medicareRate: 0.0145,
      additionalMedicareRate: 0.009,
      additionalMedicareThreshold: 200000
    },
    regionalBrackets: [],
    regionalStandardDeduction: 0,
    regionalPayrollContributions: [
      { key: "familyLeaveInsuranceTax", rate: 0.0113 * 0.7143, wageBase: 184500 },
      { key: "longTermCareTax", rate: 0.0058 }
    ],
    notes: "Includes the employee share of Paid Family and Medical Leave (71.43% of the 1.13% premium, up to $184,500 wages) and 0.58% WA Cares without a wage cap. Assumes no exemption or employer-paid employee premiums.",
    municipalBrackets: []
  },
  "us-ga": {
    taxYear: TAX_YEAR,
    countryCode: "US",
    currency: "USD",
    sourceLabel: "Georgia DOR enacted 2026 income tax rules and US federal payroll rules",
    updatedAt: DATA_UPDATED_AT,
    federalBrackets: US_FEDERAL_BRACKETS_2026,
    federalStandardDeduction: 16100,
    payrollContributions: {
      socialSecurityRate: 0.062,
      socialSecurityWageBase: 184500,
      medicareRate: 0.0145,
      additionalMedicareRate: 0.009,
      additionalMedicareThreshold: 200000
    },
    regionalBrackets: [{ upTo: Infinity, rate: 0.0499 }],
    regionalStandardDeduction: 15000,
    municipalBrackets: [],
    notes: "Georgia's enacted 2026 flat rate is 4.99% with a $15,000 single-filer standard deduction, retroactive to January 1. Atlanta has no municipal income tax."
  },
  "us-tx": {
    taxYear: TAX_YEAR,
    countryCode: "US",
    currency: "USD",
    sourceLabel: "Official/latest available tax snapshot",
    updatedAt: DATA_UPDATED_AT,
    federalBrackets: US_FEDERAL_BRACKETS_2026,
    federalStandardDeduction: 16100,
    payrollContributions: {
      socialSecurityRate: 0.062,
      socialSecurityWageBase: 184500,
      medicareRate: 0.0145,
      additionalMedicareRate: 0.009,
      additionalMedicareThreshold: 200000
    },
    regionalBrackets: [],
    regionalStandardDeduction: 0,
    municipalBrackets: []
  },
  "us-il": {
    taxYear: TAX_YEAR,
    countryCode: "US",
    currency: "USD",
    sourceLabel: "Official/latest available tax snapshot",
    updatedAt: DATA_UPDATED_AT,
    federalBrackets: US_FEDERAL_BRACKETS_2026,
    federalStandardDeduction: 16100,
    payrollContributions: {
      socialSecurityRate: 0.062,
      socialSecurityWageBase: 184500,
      medicareRate: 0.0145,
      additionalMedicareRate: 0.009,
      additionalMedicareThreshold: 200000
    },
    regionalBrackets: [{ upTo: Infinity, rate: 0.0495 }],
    regionalStandardDeduction: 2925,
    regionalDeductionPhaseoutAt: 250000,
    municipalBrackets: []
  },
  "canada-on": {
    taxYear: TAX_YEAR,
    countryCode: "CA",
    currency: "CAD",
    sourceLabel: "Official tax snapshot",
    updatedAt: DATA_UPDATED_AT,
    federalBrackets: CANADA_FEDERAL_BRACKETS_2026,
    federalBasicPersonalAmount: {
      maxAmount: 16452,
      minAmount: 14829,
      phaseOutStart: 181440,
      phaseOutEnd: 258482
    },
    federalEmploymentAmount: 1501,
    regionalBrackets: [
      { upTo: 53891, rate: 0.0505 },
      { upTo: 107785, rate: 0.0915 },
      { upTo: 150000, rate: 0.1116 },
      { upTo: 220000, rate: 0.1216 },
      { upTo: Infinity, rate: 0.1316 }
    ],
    regionalBasicPersonalAmount: 12989,
    payrollContributions: {
      cppRate: 0.0595,
      cppBasicExemption: 3500,
      cppYmpe: 74600,
      cpp2Rate: 0.04,
      cppYampe: 85000,
      eiRate: 0.0163,
      eiMaxInsurableEarnings: 68900
    },
    surtax: {
      firstThreshold: 5818,
      secondThreshold: 7446
    },
    healthPremium: true
  },
  "canada-bc": {
    taxYear: TAX_YEAR,
    countryCode: "CA",
    currency: "CAD",
    sourceLabel: "Official tax snapshot",
    updatedAt: DATA_UPDATED_AT,
    federalBrackets: CANADA_FEDERAL_BRACKETS_2026,
    federalBasicPersonalAmount: {
      maxAmount: 16452,
      minAmount: 14829,
      phaseOutStart: 181440,
      phaseOutEnd: 258482
    },
    federalEmploymentAmount: 1501,
    regionalBrackets: [
      { upTo: 50363, rate: 0.056 },
      { upTo: 100728, rate: 0.077 },
      { upTo: 115648, rate: 0.105 },
      { upTo: 140430, rate: 0.1229 },
      { upTo: 190405, rate: 0.147 },
      { upTo: 265545, rate: 0.168 },
      { upTo: Infinity, rate: 0.205 }
    ],
    regionalBasicPersonalAmount: 13216,
    payrollContributions: {
      cppRate: 0.0595,
      cppBasicExemption: 3500,
      cppYmpe: 74600,
      cpp2Rate: 0.04,
      cppYampe: 85000,
      eiRate: 0.0163,
      eiMaxInsurableEarnings: 68900
    }
  },
  "canada-qc": {
    taxYear: TAX_YEAR,
    countryCode: "CA",
    currency: "CAD",
    sourceLabel: "Official tax snapshot",
    updatedAt: DATA_UPDATED_AT,
    federalBrackets: CANADA_FEDERAL_BRACKETS_2026,
    federalBasicPersonalAmount: {
      maxAmount: 16452,
      minAmount: 14829,
      phaseOutStart: 181440,
      phaseOutEnd: 258482
    },
    federalEmploymentAmount: 1501,
    federalAbatementRate: 0.165,
    regionalBrackets: [
      { upTo: 54345, rate: 0.14 },
      { upTo: 108680, rate: 0.19 },
      { upTo: 132245, rate: 0.24 },
      { upTo: Infinity, rate: 0.2575 }
    ],
    regionalBasicPersonalAmount: 18952,
    payrollContributions: {
      qppRate: 0.063,
      qppBasicExemption: 3500,
      qppYmpe: 74600,
      qpp2Rate: 0.04,
      qppYampe: 85000,
      eiRate: 0.013,
      eiMaxInsurableEarnings: 68900,
      qpipRate: 0.0043,
      qpipMaxInsurableEarnings: 103000
    }
  }
};

export const DATA_SOURCE_GROUPS = [
  {
    title: "United Kingdom income tax and payroll",
    items: [
      {
        label: "HMRC 2026/27 income tax rates and Personal Allowance taper",
        url: "https://www.gov.uk/government/publications/rates-and-allowances-income-tax/income-tax-rates-and-allowances-current-and-past"
      },
      {
        label: "HMRC 2026/27 employee National Insurance rates and annual thresholds",
        url: "https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027"
      },
      {
        label: "2026/27 London average Band D council tax",
        url: "https://www.gov.uk/government/statistics/council-tax-levels-set-by-local-authorities-in-england-2026-to-2027/council-tax-levels-set-by-local-authorities-in-england-2026-to-2027"
      },
      {
        label: "Council tax single-person discount",
        url: "https://www.gov.uk/council-tax/who-has-to-pay"
      }
    ]
  },
  {
    title: "Canada federal and payroll",
    items: [
      {
        label: "CRA 2026 federal tax rates and income brackets",
        url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/tax-rates-brackets/current-year.html"
      },
      {
        label: "CRA 2026 personal amount indexation",
        url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/frequently-asked-questions-individuals/adjustment-personal-income-tax-benefit-amounts.html"
      },
      {
        label: "CRA 2026 payroll income tax thresholds",
        url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/income-tax/reducing-remuneration-subject-income-tax.html"
      },
      {
        label: "CRA CPP contribution rates and maximums (2026)",
        url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/canada-pension-plan-cpp/basic-exemption-chart.html"
      },
      {
        label: "CRA CPP2 contribution rates and maximums (2026)",
        url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/calculating-deductions/making-deductions/second-additional-cpp-contribution-rates-maximums.html"
      },
      {
        label: "CRA EI premium rates and maximums (2026)",
        url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/employment-insurance-ei/ei-premium-rates-maximums.html"
      }
    ]
  },
  {
    title: "Canada provincial and Quebec",
    items: [
      {
        label: "CRA 2026 provincial tax rates and brackets",
        url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/tax-rates-brackets/current-year.html"
      },
      {
        label: "CRA 2026 payroll provincial tax thresholds",
        url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/income-tax/reducing-remuneration-subject-income-tax.html"
      },
      {
        label: "British Columbia personal income tax rates",
        url: "https://www2.gov.bc.ca/gov/content/taxes/income-taxes/personal/tax-rates"
      },
      {
        label: "British Columbia basic personal credit (2026)",
        url: "https://www2.gov.bc.ca/gov/content/taxes/income-taxes/personal/credits/basic"
      },
      {
        label: "Revenu Quebec income tax rates (2026)",
        url: "https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/"
      },
      {
        label: "Revenu Quebec 2026 payroll and personal-credit changes",
        url: "https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/employers-principal-changes-for-2026/"
      },
      {
        label: "Revenu Quebec QPP contribution rates (2026)",
        url: "https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/calculating-source-deductions-and-contributions/qpp-contributions/maximum-pensionable-earnings-and-contribution-rate/"
      },
      {
        label: "Revenu Quebec QPIP premiums (2026)",
        url: "https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/calculating-source-deductions-and-employer-contributions/quebec-parental-insurance-plan-premiums/maximum-insurable-earnings-and-premium-rate/"
      },
      {
        label: "Government of Canada Quebec abatement",
        url: "https://www.canada.ca/en/department-finance/programs/federal-transfers/quebec-abatement.html"
      }
    ]
  },
  {
    title: "United States federal and state",
    items: [
      {
        label: "IRS inflation adjustments for tax year 2026",
        url: "https://www.irs.gov/irb/2025-45_IRB"
      },
      {
        label: "IRS Social Security and Medicare rates",
        url: "https://www.irs.gov/taxtopics/tc751"
      },
      {
        label: "IRS Additional Medicare tax thresholds",
        url: "https://www.irs.gov/taxtopics/tc560"
      },
      {
        label: "SSA contribution and benefit base",
        url: "https://www.ssa.gov/oact/cola/cbb.html"
      },
      {
        label: "California 2026 brackets, standard deduction, and personal credit (October update)",
        url: "https://www.ftb.ca.gov/about-ftb/newsroom/tax-news/2026/10.html"
      },
      {
        label: "California 2026 employee SDI rate and uncapped wages",
        url: "https://edd.ca.gov/en/Disability/Contribution_Rates_and_Benefit_Amounts"
      },
      {
        label: "New York standard deduction (latest filed year)",
        url: "https://www.tax.ny.gov/pit/file/standard_deductions.htm"
      },
      {
        label: "New York 2026 estimated-income-tax rate schedules",
        url: "https://www.tax.ny.gov/pdf/current_forms/it/it2106i.pdf"
      },
      {
        label: "New York City resident tax guidance",
        url: "https://www.tax.ny.gov/pit/file/nyc_yonkers_residents.htm"
      },
      {
        label: "Georgia enacted 2026 flat income tax and single-filer deduction",
        url: "https://dor.georgia.gov/taxes/important-tax-updates"
      },
      {
        label: "New York 2026 Paid Family Leave rate and annual cap",
        url: "https://www.osc.ny.gov/state-agencies/payroll-bulletins/state-agencies/2402-2026-new-york-state-paid-family-leave-rate-increase"
      },
      {
        label: "New York employee disability contribution limit",
        url: "https://www.wcb.ny.gov/content/main/DisabilityBenefits/employee-disability-benefits.jsp"
      },
      {
        label: "New Jersey income tax rates and schedules",
        url: "https://www.nj.gov/treasury/taxation/taxtables.shtml"
      },
      {
        label: "New Jersey personal exemptions and filing thresholds",
        url: "https://www.nj.gov/treasury/taxation/git_over.shtml"
      },
      {
        label: "New Jersey 2026 worker contribution rates and wage bases",
        url: "https://www.nj.gov/labor/ea/employer-services/rate-info/"
      },
      {
        label: "Massachusetts 2026 tax rates and surtax threshold",
        url: "https://www.mass.gov/info-details/massachusetts-4-surtax-on-taxable-income"
      },
      {
        label: "Massachusetts personal income tax exemptions",
        url: "https://www.mass.gov/info-details/massachusetts-personal-income-tax-exemptions"
      },
      {
        label: "Colorado income tax guide and 2026 high-income deduction limit",
        url: "https://tax.colorado.gov/individual-income-tax-guide"
      },
      {
        label: "Colorado 2026 FAMLI employee contributions",
        url: "https://hr.colostate.edu/colorado-famli-program/"
      },
      {
        label: "Massachusetts employee Paid Family and Medical Leave contributions",
        url: "https://www.mass.gov/info-details/pfml-registration-contributions-and-payments"
      },
      {
        label: "Washington 2026 paid leave and WA Cares employee premiums",
        url: "https://paidleave.wa.gov/estimate-your-paid-leave-payments/"
      },
      {
        label: "Illinois 2026 personal exemption allowance",
        url: "https://tax.illinois.gov/questionsandanswers/answer.851.html"
      }
    ]
  },
  {
    title: "FX and expense benchmarks",
    items: [
      {
        label: "Bank of Canada daily USD/CAD and GBP/CAD rates (November 3, 2026 snapshot)",
        url: "https://www.bankofcanada.ca/rates/exchange/daily-exchange-rates/"
      },
      {
        label: "Numbeo current America city indices (November 4 snapshot; Jersey City proxy for Princeton)",
        url: "https://www.numbeo.com/cost-of-living/region_rankings_current.jsp?region=019"
      },
      {
        label: "Numbeo current Europe city indices (November 4 snapshot)",
        url: "https://www.numbeo.com/cost-of-living/region_rankings_current.jsp?region=150"
      },
      {
        label: "London cost and one-bedroom rent inputs (November 2026)",
        url: "https://www.numbeo.com/cost-of-living/in/London"
      },
      {
        label: "Toronto cost and one-bedroom rent inputs",
        url: "https://www.numbeo.com/cost-of-living/in/Toronto"
      },
      {
        label: "Montreal cost and one-bedroom rent inputs",
        url: "https://fr.numbeo.com/co%C3%BBt-de-la-vie/ville/Montreal"
      },
      {
        label: "Vancouver cost and one-bedroom rent inputs",
        url: "https://www.numbeo.com/cost-of-living/in/Vancouver"
      },
      {
        label: "New York cost and one-bedroom rent inputs",
        url: "https://www.numbeo.com/cost-of-living/in/New-York"
      },
      {
        label: "Princeton cost and one-bedroom rent inputs",
        url: "https://www.numbeo.com/cost-of-living/in/Princeton"
      },
      {
        label: "Chicago cost and one-bedroom rent inputs",
        url: "https://www.numbeo.com/cost-of-living/in/Chicago"
      },
      {
        label: "Boston cost and one-bedroom rent inputs",
        url: "https://www.numbeo.com/cost-of-living/in/Boston"
      },
      {
        label: "San Francisco cost and one-bedroom rent inputs",
        url: "https://www.numbeo.com/cost-of-living/in/San-Francisco/"
      },
      {
        label: "Seattle cost and one-bedroom rent inputs",
        url: "https://www.numbeo.com/cost-of-living/in/Seattle"
      },
      {
        label: "Los Angeles cost and one-bedroom rent inputs",
        url: "https://www.numbeo.com/cost-of-living/in/Los-Angeles"
      },
      {
        label: "Atlanta cost and one-bedroom rent inputs",
        url: "https://www.numbeo.com/cost-of-living/in/Atlanta"
      },
      {
        label: "Austin cost and one-bedroom rent inputs",
        url: "https://de.numbeo.com/lebenshaltungskosten/stadt/Austin"
      },
      {
        label: "Denver cost and one-bedroom rent inputs",
        url: "https://www.numbeo.com/cost-of-living/in/Denver"
      }
    ]
  }
];
