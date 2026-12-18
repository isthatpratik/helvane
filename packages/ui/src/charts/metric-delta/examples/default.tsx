"use client";

import { MetricDelta, type MetricState } from "../metric-delta";

const days = ["Dec 4", "Dec 5", "Dec 6", "Dec 7", "Dec 8", "Dec 9", "Dec 10", "Dec 11", "Dec 12", "Dec 13", "Dec 14", "Dec 15", "Dec 16", "Dec 17"];

export default function MetricDeltaDefault({ state }: { state?: MetricState }) {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricDelta
        label="Preview deploys"
        value={4_812}
        previous={4_281}
        comparisonLabel="vs previous 14 days"
        series={[298, 312, 287, 341, 356, 214, 198, 362, 371, 349, 388, 402, 233, 211]}
        comparisonSeries={[281, 290, 301, 296, 322, 187, 176, 318, 330, 312, 334, 351, 199, 184]}
        seriesLabels={days}
        state={state}
      />
      <MetricDelta
        label="Median build time"
        value={71.4}
        previous={78.9}
        format={{ style: "unit", unit: "second", unitDisplay: "narrow", maximumFractionDigits: 1 }}
        goodDirection="down"
        comparisonLabel="vs previous 14 days"
        range={0.012}
        series={[79, 80.2, 77.6, 76.1, 75.4, 74.9, 76.3, 73.8, 72.1, 72.6, 71.9, 70.8, 71.2, 71.4]}
        comparisonSeries={[77.2, 78.8, 79.4, 80.1, 78.3, 77.9, 79.2, 78.6, 79.8, 78.1, 79.3, 78.4, 78.9, 78.9]}
        seriesLabels={days}
        state={state}
      />
      <MetricDelta
        label="Monthly recurring revenue"
        value={84_219}
        previous={86_034}
        format={{ style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 }}
        comparisonLabel="vs November"
        range="$83.1K to $85.4K"
        series={[86_034, 86_412, 85_903, 85_218, 85_601, 84_790, 84_122, 84_506, 84_219]}
        seriesLabels={["Dec 1", "Dec 3", "Dec 5", "Dec 7", "Dec 9", "Dec 11", "Dec 13", "Dec 15", "Dec 17"]}
        state={state}
      />
      <MetricDelta
        label="Failed builds"
        value={0.0213}
        previous={0.0214}
        format={{ style: "percent", maximumFractionDigits: 2 }}
        goodDirection="down"
        comparisonLabel="vs previous 14 days"
        series={[0.022, 0.021, 0.023, 0.02, 0.021, 0.022, 0.021, 0.02, 0.022, 0.021, 0.021, 0.022, 0.021, 0.0213]}
        seriesLabels={days}
        state={state}
      />
    </div>
  );
}

/** The three non-ready states side by side, for QA. */
export function MetricDeltaStates() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-3">
      <MetricDelta label="Preview deploys" value={null} state="loading" />
      <MetricDelta label="Guest reviewers" value={null} emptyMessage="No guests reviewed a preview this week." />
      <MetricDelta
        label="Build minutes used"
        value={null}
        state="error"
        errorMessage="Usage did not load. The billing API timed out."
        onRetry={() => {}}
      />
    </div>
  );
}
