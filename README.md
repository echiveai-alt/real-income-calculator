# Real Income Calculator

Single-page calculator for comparing estimated real income across fourteen cities:

- Toronto, ON
- Montreal, QC
- Vancouver, BC
- New York, NY
- Princeton, NJ
- Chicago, IL
- Boston, MA
- San Francisco, CA
- Seattle, WA
- Los Angeles, CA
- Atlanta, GA
- Austin, TX
- Denver, CO
- London, England, UK

## What it does

- Compares 3 cities side-by-side with monthly money left, annual totals, and clear shortfall labels
- Lets users choose a reference city for monthly differences and the shared-salary chart guide
- Keeps tax breakdowns, local expense editing, chart insights, and assumptions in expandable sections
- Updates results while editing inputs, preserving focus and expanded details
- Uses a shared line chart where:
  - x-axis = gross salary in the chosen display currency
  - y-axis = annual real income after taxes and annualized expenses
- Supports `frugal`, `average`, and `extravagant` lifestyle presets
- Lets users override monthly expense categories per city
- Shows both local-currency results and normalized comparison values in `USD`, `CAD`, or `GBP`
- Supports all three currencies for shared salaries, independent city salaries, results, and chart axes

## Tax model

- Tax snapshot: `2026` US/Canada federal/payroll tables and state/provincial assumptions reviewed on `2026-11-04`
- London tax year: `2026/27` (6 April 2026 to 5 April 2027), reviewed against HMRC on `2026-11-04`
- Filing assumption: `single filer`
- Excludes dependents, retirement deductions, employer benefits, bonus/equity income, and household-level credits
- Includes:
  - US federal income tax, FICA, and NYC local income tax where applicable
  - Atlanta: Georgia's enacted 4.99% flat rate after a $15,000 single-filer deduction
  - California's October 2026 brackets, $5,900 deduction, $158 personal credit, and 1.3% uncapped employee SDI. The personal-credit phaseout threshold is estimated by indexing the 2025 amount by FTB's published 3.4%, pending final instructions.
  - Employee leave/disability contributions for New York, New Jersey, Massachusetts, Colorado, and Washington; Washington also includes WA Cares. Assumes regular year-round wages and employee-paid premiums without exemptions.
  - Colorado's $1,000 state deduction limit for single filers with income above $300,000, using the current 4.4% state rate
  - Canada federal income tax, provincial income tax, Ontario surtax + health premium, Quebec abatement, CPP/QPP, EI, and QPIP where applicable
  - London: England income tax at 20%/40%/45%, the £12,570 Personal Allowance tapered by £1 per £2 above £100,000, and employee Class 1 National Insurance at 8%/2% using annual thresholds
- UK National Insurance is an annualised estimate for regular employment pay. Actual payroll varies with pay periods. UK pension deductions, student loan repayments, and employer National Insurance are excluded.
- The simplified tax model excludes New York high-income tax benefit recapture, Denver's occupational privilege tax, and Canadian contribution-related income-tax credits/deductions. Source dates and material city-specific assumptions are shown in the calculator.

## Running locally

```bash
npm start
```

Then open [http://localhost:3000](http://localhost:3000).

## Tests

```bash
npm test
```

## Notes

- All fourteen city expense baselines were refreshed on November 4, 2026 using October/November local prices and [current America](https://www.numbeo.com/cost-of-living/region_rankings_current.jsp?region=019) and [Europe](https://www.numbeo.com/cost-of-living/region_rankings_current.jsp?region=150) indices. Each city's stored methodology records its source URL, source vintage, raw prices, indices, and modeled taxi allowance. Montreal and Austin use Numbeo's French and German pages respectively because their English pages were unavailable at refresh.
- The average baseline models one working-age adult renting a city-centre one-bedroom. Fixed USD monthly basket anchors are $700 for groceries, $650 for dining, $500 for entertainment, and $650 for miscellaneous spending, each scaled by the corresponding city index (NYC = 100) and converted at the November 3 FX snapshot. Utilities use 70% of the reported 85 m² apartment bill plus mobile and internet. Every category rounds to the nearest 5 local currency units. Editable comparison FX does not change local expense inputs.
- Princeton uses its October 31 rent, transit, and utility prices. Its groceries, dining, entertainment, and miscellaneous baskets use Jersey City indices as an explicitly labeled regional proxy because Princeton is absent from the current rankings. Austin's local prices are the latest available October snapshot; its indices are current as of November 4.
- [Atlanta's baseline](https://www.numbeo.com/cost-of-living/in/Atlanta) is $4,465/month including $1,950 city-centre rent and a $95 transit pass plus a $100 modeled taxi/rideshare allowance. [London's baseline](https://www.numbeo.com/cost-of-living/in/London) is £4,290/month, including £2,150 city-centre rent and about £129 council tax inside utilities (2026/27 London average Band D bill with the 25% single-person discount). Borough, property band, and rent vary; all categories can be overridden.
- Expense data is not a live feed. Transport assumes transit plus occasional taxis or rideshares. Baselines exclude car ownership and parking, health insurance, medical costs, debt payments, childcare, retirement saving, and vacations.
- Default FX uses the [Bank of Canada daily rates](https://www.bankofcanada.ca/rates/exchange/daily-exchange-rates/) for November 3, 2026: `1 USD = 1.3994 CAD` and `1 GBP = 1.8779 CAD` (about `1 GBP = 1.3419 USD`).
- Both FX quotes are user-adjustable. USD/GBP and reciprocal conversions derive from the same CAD quotes to keep cross-border comparisons consistent.
- Results are estimates and should not be treated as tax or financial advice.
