function formatCompactAmount(value, currency) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1
  }).format(value);
}

function formatAmount(value, currency) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0
  }).format(value);
}

function escapeSvgText(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function interpolateValue(start, end, ratio) {
  return start + (end - start) * ratio;
}

function getCrossingRatio(startValue, endValue, targetValue = 0) {
  const delta = endValue - startValue;
  if (delta === 0) {
    return null;
  }

  return (targetValue - startValue) / delta;
}

function dedupeAnnotations(annotations, isSameAnnotation) {
  return annotations.reduce((deduped, annotation) => {
    if (deduped.some((existing) => isSameAnnotation(existing, annotation))) {
      return deduped;
    }

    deduped.push(annotation);
    return deduped;
  }, []);
}

function buildIntersectionAnnotation(left, right, salary, realIncomeDisplayCurrency) {
  const cityKeys = [left.cityKey, right.cityKey].sort();
  const cityNames = [left.cityName, right.cityName].sort((a, b) => a.localeCompare(b));

  return {
    type: "intersection",
    key: `${cityKeys.join(":")}:${salary.toFixed(2)}`,
    cityKeys,
    cityNames,
    salary,
    realIncomeDisplayCurrency
  };
}

function buildZeroCrossingAnnotation(entry, salary) {
  return {
    type: "zero-crossing",
    key: `${entry.cityKey}:${salary.toFixed(2)}`,
    cityKey: entry.cityKey,
    cityName: entry.cityName,
    color: entry.color,
    salary,
    realIncomeDisplayCurrency: 0
  };
}

function buildSalaryGuideMatch(entry, salary, realIncomeDisplayCurrency) {
  return {
    type: "salary-guide-match",
    key: `${entry.cityKey}:${salary.toFixed(2)}`,
    cityKey: entry.cityKey,
    cityName: entry.cityName,
    color: entry.color,
    salary,
    realIncomeDisplayCurrency
  };
}

function findPointAtSalary(points, salary) {
  if (!points.length || salary < points[0].grossSalary || salary > points[points.length - 1].grossSalary) {
    return null;
  }

  for (const point of points) {
    if (point.grossSalary === salary) {
      return {
        grossSalary: point.grossSalary,
        realIncomeDisplayCurrency: point.realIncomeDisplayCurrency
      };
    }
  }

  for (let pointIndex = 0; pointIndex < points.length - 1; pointIndex += 1) {
    const start = points[pointIndex];
    const end = points[pointIndex + 1];

    if (salary < start.grossSalary || salary > end.grossSalary) {
      continue;
    }

    const ratio = getCrossingRatio(start.grossSalary, end.grossSalary, salary);
    if (ratio === null) {
      return {
        grossSalary: salary,
        realIncomeDisplayCurrency: start.realIncomeDisplayCurrency
      };
    }

    return {
      grossSalary: salary,
      realIncomeDisplayCurrency: interpolateValue(
        start.realIncomeDisplayCurrency,
        end.realIncomeDisplayCurrency,
        ratio
      )
    };
  }

  return null;
}

function findSeriesIntersections(series) {
  const intersections = [];

  for (let leftIndex = 0; leftIndex < series.length; leftIndex += 1) {
    for (let rightIndex = leftIndex + 1; rightIndex < series.length; rightIndex += 1) {
      const left = series[leftIndex];
      const right = series[rightIndex];
      const segmentCount = Math.min(left.points.length, right.points.length) - 1;

      for (let pointIndex = 0; pointIndex < segmentCount; pointIndex += 1) {
        const leftStart = left.points[pointIndex];
        const leftEnd = left.points[pointIndex + 1];
        const rightStart = right.points[pointIndex];
        const rightEnd = right.points[pointIndex + 1];
        const startDifference = leftStart.realIncomeDisplayCurrency - rightStart.realIncomeDisplayCurrency;
        const endDifference = leftEnd.realIncomeDisplayCurrency - rightEnd.realIncomeDisplayCurrency;

        if (startDifference === 0) {
          intersections.push(
            buildIntersectionAnnotation(left, right, leftStart.grossSalary, leftStart.realIncomeDisplayCurrency)
          );
        }

        if (startDifference === 0 && endDifference === 0) {
          continue;
        }

        if (endDifference === 0) {
          intersections.push(
            buildIntersectionAnnotation(left, right, leftEnd.grossSalary, leftEnd.realIncomeDisplayCurrency)
          );
          continue;
        }

        if (startDifference * endDifference > 0) {
          continue;
        }

        const crossingRatio = getCrossingRatio(startDifference, endDifference);
        if (crossingRatio === null || crossingRatio <= 0 || crossingRatio >= 1) {
          continue;
        }

        intersections.push(
          buildIntersectionAnnotation(
            left,
            right,
            interpolateValue(leftStart.grossSalary, leftEnd.grossSalary, crossingRatio),
            interpolateValue(leftStart.realIncomeDisplayCurrency, leftEnd.realIncomeDisplayCurrency, crossingRatio)
          )
        );
      }
    }
  }

  return dedupeAnnotations(
    intersections.sort((left, right) => left.salary - right.salary),
    (left, right) =>
      left.cityKeys.join(":") === right.cityKeys.join(":") && Math.abs(left.salary - right.salary) < 1
  );
}

function findSeriesZeroCrossings(series) {
  const zeroCrossings = [];

  for (const entry of series) {
    for (let pointIndex = 0; pointIndex < entry.points.length - 1; pointIndex += 1) {
      const start = entry.points[pointIndex];
      const end = entry.points[pointIndex + 1];
      const startValue = start.realIncomeDisplayCurrency;
      const endValue = end.realIncomeDisplayCurrency;

      if (startValue === 0) {
        zeroCrossings.push(buildZeroCrossingAnnotation(entry, start.grossSalary));
      }

      if (startValue === 0 && endValue === 0) {
        continue;
      }

      if (endValue === 0) {
        zeroCrossings.push(buildZeroCrossingAnnotation(entry, end.grossSalary));
        continue;
      }

      if (startValue * endValue > 0) {
        continue;
      }

      const crossingRatio = getCrossingRatio(startValue, endValue);
      if (crossingRatio === null || crossingRatio <= 0 || crossingRatio >= 1) {
        continue;
      }

      zeroCrossings.push(
        buildZeroCrossingAnnotation(entry, interpolateValue(start.grossSalary, end.grossSalary, crossingRatio))
      );
    }
  }

  return dedupeAnnotations(
    zeroCrossings.sort((left, right) => left.salary - right.salary),
    (left, right) => left.cityKey === right.cityKey && Math.abs(left.salary - right.salary) < 1
  );
}

function findSalaryGuideMatches(entry, targetRealIncome) {
  const matches = [];

  for (let pointIndex = 0; pointIndex < entry.points.length - 1; pointIndex += 1) {
    const start = entry.points[pointIndex];
    const end = entry.points[pointIndex + 1];
    const startValue = start.realIncomeDisplayCurrency;
    const endValue = end.realIncomeDisplayCurrency;

    if (startValue === targetRealIncome) {
      matches.push(buildSalaryGuideMatch(entry, start.grossSalary, targetRealIncome));
    }

    if (startValue === targetRealIncome && endValue === targetRealIncome) {
      continue;
    }

    if (endValue === targetRealIncome) {
      matches.push(buildSalaryGuideMatch(entry, end.grossSalary, targetRealIncome));
      continue;
    }

    if ((targetRealIncome - startValue) * (targetRealIncome - endValue) > 0) {
      continue;
    }

    const ratio = getCrossingRatio(startValue, endValue, targetRealIncome);
    if (ratio === null || ratio <= 0 || ratio >= 1) {
      continue;
    }

    matches.push(
      buildSalaryGuideMatch(entry, interpolateValue(start.grossSalary, end.grossSalary, ratio), targetRealIncome)
    );
  }

  return dedupeAnnotations(
    matches.sort((left, right) => left.salary - right.salary),
    (left, right) => left.cityKey === right.cityKey && Math.abs(left.salary - right.salary) < 1
  );
}

function findSalaryGuide(series, activeSalary, referenceSeriesIndex = 0) {
  if (!Number.isFinite(activeSalary) || !series.length) {
    return null;
  }

  const referenceEntry = series[referenceSeriesIndex];
  if (!referenceEntry) {
    return null;
  }

  const referencePoint = findPointAtSalary(referenceEntry.points, activeSalary);
  if (!referencePoint) {
    return null;
  }

  const matches = [];
  const unmatchedCities = [];

  for (let seriesIndex = 0; seriesIndex < series.length; seriesIndex += 1) {
    if (seriesIndex === referenceSeriesIndex) {
      continue;
    }

    const entry = series[seriesIndex];
    const entryMatches = findSalaryGuideMatches(entry, referencePoint.realIncomeDisplayCurrency);

    if (entryMatches.length) {
      matches.push(...entryMatches);
      continue;
    }

    unmatchedCities.push({
      cityKey: entry.cityKey,
      cityName: entry.cityName,
      color: entry.color
    });
  }

  return {
    referenceCityKey: referenceEntry.cityKey,
    referenceCityName: referenceEntry.cityName,
    referenceColor: referenceEntry.color,
    referencePoint: {
      cityKey: referenceEntry.cityKey,
      cityName: referenceEntry.cityName,
      color: referenceEntry.color,
      salary: referencePoint.grossSalary,
      realIncomeDisplayCurrency: referencePoint.realIncomeDisplayCurrency
    },
    matches: matches.sort((left, right) => left.salary - right.salary),
    unmatchedCities
  };
}

export function getChartAnnotations(
  series,
  {
    activeSalary,
    referenceSeriesIndex = 0,
    includeIntersections = true,
    includeZeroCrossings = true,
    includeSalaryGuide = true
  } = {}
) {
  return {
    intersections: includeIntersections ? findSeriesIntersections(series) : [],
    zeroCrossings: includeZeroCrossings ? findSeriesZeroCrossings(series) : [],
    salaryGuide: includeSalaryGuide ? findSalaryGuide(series, activeSalary, referenceSeriesIndex) : null
  };
}

function getTooltipDimensions(lines) {
  const contentWidth = Math.max(...lines.map((line) => line.length), 16) * 6.6;
  return {
    width: Math.max(180, Math.min(280, Math.ceil(contentWidth + 28))),
    height: 18 + lines.length * 18
  };
}

function getTooltipPosition({ x, y, tooltipWidth, tooltipHeight, width, margin }) {
  const horizontalOffset = 14;
  const verticalOffset = 16;
  const preferredX = x + horizontalOffset + tooltipWidth <= width - margin.right
    ? x + horizontalOffset
    : x - tooltipWidth - horizontalOffset;
  const tooltipX = Math.max(margin.left, Math.min(width - margin.right - tooltipWidth, preferredX));
  const showBelow = y - tooltipHeight - verticalOffset < margin.top;
  const tooltipY = showBelow ? y + verticalOffset : y - tooltipHeight - verticalOffset;

  return { tooltipX, tooltipY };
}

function renderAnnotationTooltip({ x, y, width, margin, heading, lines }) {
  const { width: tooltipWidth, height: tooltipHeight } = getTooltipDimensions([heading, ...lines]);
  const { tooltipX, tooltipY } = getTooltipPosition({
    x,
    y,
    tooltipWidth,
    tooltipHeight,
    width,
    margin
  });

  return `
    <g class="annotation-tooltip" transform="translate(${tooltipX} ${tooltipY})">
      <rect class="annotation-tooltip-box" width="${tooltipWidth}" height="${tooltipHeight}" rx="12" ry="12" />
      <text class="annotation-tooltip-title" x="14" y="22">${escapeSvgText(heading)}</text>
      ${lines
        .map(
          (line, index) => `
            <text class="annotation-tooltip-text" x="14" y="${40 + index * 18}">${escapeSvgText(line)}</text>
          `
        )
        .join("")}
    </g>
  `;
}

function getNiceStep(range, targetTickCount) {
  if (!Number.isFinite(range) || range <= 0) {
    return 10000;
  }

  const roughStep = range / Math.max(1, targetTickCount);
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const residual = roughStep / magnitude;

  if (residual >= 5) {
    return 5 * magnitude;
  }

  if (residual >= 2) {
    return 2 * magnitude;
  }

  return magnitude;
}

function getChartBounds(series) {
  const values = series.flatMap((entry) => entry.points.map((point) => point.realIncomeDisplayCurrency));
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);

  if (!Number.isFinite(minValue) || !Number.isFinite(maxValue)) {
    return { min: -10000, max: 10000, ticks: [-10000, 0, 10000] };
  }

  if (minValue === maxValue) {
    const buffer = Math.max(10000, Math.abs(minValue) * 0.2);
    return {
      min: minValue - buffer,
      max: maxValue + buffer,
      ticks: [minValue - buffer, minValue, maxValue + buffer]
    };
  }

  const range = maxValue - minValue;
  const step = getNiceStep(range, 5);
  const min = Math.floor(minValue / step) * step;
  const max = Math.ceil(maxValue / step) * step;
  const ticks = [];

  for (let value = min; value <= max + step / 2; value += step) {
    ticks.push(value);
  }

  return { min, max, ticks };
}

function getPath(points, xScale, yScale) {
  return points
    .map((point, index) => {
      const x = xScale(point.grossSalary);
      const y = yScale(point.realIncomeDisplayCurrency);
      return `${index === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
}

export function renderChart({
  series,
  annotations,
  activeSalary,
  activeSalaryByCity = null,
  showFocusLine = true,
  currency,
  minSalary,
  maxSalary
}) {
  const width = 760;
  const height = 400;
  const margin = { top: 16, right: 16, bottom: 52, left: 80 };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;

  const bounds = getChartBounds(series);
  const xScale = (value) => margin.left + ((value - minSalary) / (maxSalary - minSalary || 1)) * chartWidth;
  const yScale = (value) => margin.top + chartHeight - ((value - bounds.min) / (bounds.max - bounds.min || 1)) * chartHeight;
  const zeroY = yScale(0);
  const salaryTicks = [minSalary, minSalary + (maxSalary - minSalary) / 2, maxSalary];
  const activeSalaryInRange =
    showFocusLine &&
    Number.isFinite(activeSalary) &&
    activeSalary >= minSalary &&
    activeSalary <= maxSalary;

  const gridLines = bounds.ticks
    .map((tick) => {
      const y = yScale(tick);
      return `
        <line class="grid-line" x1="${margin.left}" x2="${width - margin.right}" y1="${y}" y2="${y}" />
        <text class="tick-label" x="${margin.left - 12}" y="${y + 4}" text-anchor="end">${formatCompactAmount(tick, currency)}</text>
      `;
    })
    .join("");

  const xAxisTicks = salaryTicks
    .map((tick) => {
      const x = xScale(tick);
      return `
        <line class="grid-line" x1="${x}" x2="${x}" y1="${margin.top}" y2="${height - margin.bottom}" />
        <text class="tick-label" x="${x}" y="${height - margin.bottom + 24}" text-anchor="middle">${formatCompactAmount(tick, currency)}</text>
      `;
    })
    .join("");

  const seriesLinesMarkup = series
    .map((entry) => `<path class="series-line" stroke="${entry.color}" d="${getPath(entry.points, xScale, yScale)}" />`)
    .join("");

  const seriesPointsMarkup = series
    .map((entry) => {
      const cityActiveSalary =
        activeSalaryByCity && Number.isFinite(activeSalaryByCity[entry.cityKey])
          ? activeSalaryByCity[entry.cityKey]
          : activeSalary;
      const activePoint = findPointAtSalary(entry.points, cityActiveSalary);
      if (!activePoint) {
        return "";
      }

      const markerX = xScale(activePoint.grossSalary);
      const markerY = yScale(activePoint.realIncomeDisplayCurrency);
      const summary = `${entry.cityName} is at ${formatAmount(activePoint.realIncomeDisplayCurrency, currency)} money left for ${formatAmount(activePoint.grossSalary, currency)} gross salary.`;

      return `
        <g class="chart-point-group" tabindex="0">
          <circle
            class="series-marker"
            cx="${markerX}"
            cy="${markerY}"
            r="5"
            fill="${entry.color}"
          />
          ${renderAnnotationTooltip({
            x: markerX,
            y: markerY,
            width,
            margin,
            heading: entry.cityName,
            lines: [
              `Gross salary: ${formatAmount(activePoint.grossSalary, currency)}`,
              `Money left: ${formatAmount(activePoint.realIncomeDisplayCurrency, currency)}`
            ]
          })}
          <title>${escapeSvgText(summary)}</title>
        </g>
      `;
    })
    .join("");

  const salaryGuideLineMarkup = annotations.salaryGuide
    ? `
        <line
          class="salary-guide-line"
          x1="${margin.left}"
          x2="${width - margin.right}"
          y1="${yScale(annotations.salaryGuide.referencePoint.realIncomeDisplayCurrency)}"
          y2="${yScale(annotations.salaryGuide.referencePoint.realIncomeDisplayCurrency)}"
          stroke="${annotations.salaryGuide.referenceColor}"
        />
      `
    : "";

  const salaryGuideMarkerMarkup = annotations.salaryGuide
    ? [
        (() => {
          const referencePoint = annotations.salaryGuide.referencePoint;
          const x = xScale(referencePoint.salary);
          const y = yScale(referencePoint.realIncomeDisplayCurrency);
          const summary = `${annotations.salaryGuide.referenceCityName} sets the same-money-left target at ${formatAmount(referencePoint.salary, currency)} gross salary and ${formatAmount(referencePoint.realIncomeDisplayCurrency, currency)} money left.`;

          return `
            <g class="annotation-group" tabindex="0">
              <circle
                class="annotation-marker salary-guide-reference-ring"
                cx="${x}"
                cy="${y}"
                r="8"
                stroke="${annotations.salaryGuide.referenceColor}"
              />
              <circle
                class="salary-guide-reference-core"
                cx="${x}"
                cy="${y}"
                r="4"
                fill="${annotations.salaryGuide.referenceColor}"
              />
              ${renderAnnotationTooltip({
                x,
                y,
                width,
                margin,
                heading: `${annotations.salaryGuide.referenceCityName} target`,
                lines: [
                  `Gross salary: ${formatAmount(referencePoint.salary, currency)}`,
                  `Money left: ${formatAmount(referencePoint.realIncomeDisplayCurrency, currency)}`
                ]
              })}
              <title>${escapeSvgText(summary)}</title>
            </g>
          `;
        })(),
        ...annotations.salaryGuide.matches.map((match) => {
          const x = xScale(match.salary);
          const y = yScale(match.realIncomeDisplayCurrency);
          const summary = `${match.cityName} reaches the same ${formatAmount(match.realIncomeDisplayCurrency, currency)} money left at ${formatAmount(match.salary, currency)} gross salary.`;

          return `
            <g class="annotation-group" tabindex="0">
              <circle
                class="annotation-marker salary-guide-match-marker"
                cx="${x}"
                cy="${y}"
                r="7"
                stroke="${match.color}"
              />
              ${renderAnnotationTooltip({
                x,
                y,
                width,
                margin,
                heading: `${match.cityName} match`,
                lines: [
                  `Needed salary: ${formatAmount(match.salary, currency)}`,
                  `Money left: ${formatAmount(match.realIncomeDisplayCurrency, currency)}`
                ]
              })}
              <title>${escapeSvgText(summary)}</title>
            </g>
          `;
        })
      ].join("")
    : "";

  const annotationMarkup = [
    ...annotations.intersections.map((annotation) => {
      const x = xScale(annotation.salary);
      const y = yScale(annotation.realIncomeDisplayCurrency);
      const summary = `${annotation.cityNames.join(" and ")} intersect at ${formatAmount(annotation.salary, currency)} salary and ${formatAmount(annotation.realIncomeDisplayCurrency, currency)} money left.`;
      return `
        <g class="annotation-group" tabindex="0">
          <rect
            class="annotation-marker intersection-marker"
            x="${x - 5}"
            y="${y - 5}"
            width="10"
            height="10"
            transform="rotate(45 ${x} ${y})"
          />
          ${renderAnnotationTooltip({
            x,
            y,
            width,
            margin,
            heading: `${annotation.cityNames.join(" x ")}`,
            lines: [
              `Salary: ${formatAmount(annotation.salary, currency)}`,
              `Money left: ${formatAmount(annotation.realIncomeDisplayCurrency, currency)}`
            ]
          })}
          <title>${escapeSvgText(summary)}</title>
        </g>
      `;
    }),
    ...annotations.zeroCrossings.map((annotation) => {
      const x = xScale(annotation.salary);
      const y = yScale(annotation.realIncomeDisplayCurrency);
      const summary = `${annotation.cityName} reaches net zero at ${formatAmount(annotation.salary, currency)} gross salary.`;
      return `
        <g class="annotation-group" tabindex="0">
          <circle
            class="annotation-marker zero-marker"
            cx="${x}"
            cy="${y}"
            r="6"
            stroke="${annotation.color}"
          />
          ${renderAnnotationTooltip({
            x,
            y,
            width,
            margin,
            heading: annotation.cityName,
            lines: [
              `Net-zero salary: ${formatAmount(annotation.salary, currency)}`,
              `Money left: ${formatAmount(0, currency)}`
            ]
          })}
          <title>${escapeSvgText(summary)}</title>
        </g>
      `;
    })
  ].join("");

  return `
    <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Money left line chart">
      ${gridLines}
      ${xAxisTicks}
      <line class="axis-line" x1="${margin.left}" x2="${margin.left}" y1="${margin.top}" y2="${height - margin.bottom}" />
      <line class="axis-line" x1="${margin.left}" x2="${width - margin.right}" y1="${height - margin.bottom}" y2="${height - margin.bottom}" />
      ${
        activeSalaryInRange
          ? `<line class="focus-line" x1="${xScale(activeSalary)}" x2="${xScale(activeSalary)}" y1="${margin.top}" y2="${height - margin.bottom}" />`
          : ""
      }
      ${
        zeroY >= margin.top && zeroY <= height - margin.bottom
          ? `<line class="zero-line" x1="${margin.left}" x2="${width - margin.right}" y1="${zeroY}" y2="${zeroY}" />`
          : ""
      }
      ${salaryGuideLineMarkup}
      ${seriesLinesMarkup}
      ${seriesPointsMarkup}
      ${salaryGuideMarkerMarkup}
      ${annotationMarkup}
      <text class="axis-label" x="${width / 2}" y="${height - 12}" text-anchor="middle">
        Gross salary (${currency})
      </text>
      <text class="axis-label" transform="translate(18 ${height / 2}) rotate(-90)" text-anchor="middle">
        Money left (${currency})
      </text>
    </svg>
  `;
}
