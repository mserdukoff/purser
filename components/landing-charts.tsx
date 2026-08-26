"use client";

import { Area } from "@/components/charts/area";
import { AreaChart } from "@/components/charts/area-chart";
import { Bar } from "@/components/charts/bar";
import { BarChart } from "@/components/charts/bar-chart";
import { BarXAxis } from "@/components/charts/bar-x-axis";
import { chartCssVars } from "@/components/charts/chart-context";
import { Grid } from "@/components/charts/grid";
import { Ring } from "@/components/charts/ring";
import { RingCenter } from "@/components/charts/ring-center";
import { RingChart } from "@/components/charts/ring-chart";
import { ChartTooltip } from "@/components/charts/tooltip";

const MIX = [
  { category: "Feature", count: 14 },
  { category: "Fix", count: 9 },
  { category: "Docs", count: 4 },
  { category: "Improve", count: 6 },
];

const TREND = [
  { date: "2026-01-06", entries: 2 },
  { date: "2026-01-13", entries: 4 },
  { date: "2026-01-20", entries: 3 },
  { date: "2026-01-27", entries: 7 },
  { date: "2026-02-03", entries: 6 },
  { date: "2026-02-10", entries: 9 },
];

const RINGS = [
  { label: "Published", value: 28, maxValue: 32, color: "var(--chart-1)" },
  { label: "Reviewed", value: 32, maxValue: 32, color: "var(--chart-2)" },
];

export function LandingCharts() {
  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 lg:col-span-3">
        <p className="mb-2 text-sm font-medium">Shipping trend</p>
        <p className="mb-3 text-xs text-muted-foreground">Example of entries drafted over six weeks</p>
        <AreaChart data={TREND} xDataKey="date" aspectRatio="16 / 8">
          <Grid horizontal />
          <Area dataKey="entries" fill={chartCssVars.linePrimary} />
          <ChartTooltip />
        </AreaChart>
      </div>
      <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 lg:col-span-2">
        <p className="mb-2 text-sm font-medium">Category mix</p>
        <p className="mb-3 text-xs text-muted-foreground">What a typical changelog looks like</p>
        <BarChart data={MIX} xDataKey="category" aspectRatio="16 / 10">
          <Grid horizontal />
          <Bar dataKey="count" fill={chartCssVars.lineSecondary} lineCap="round" />
          <BarXAxis />
          <ChartTooltip />
        </BarChart>
      </div>
      <div className="flex items-center justify-center rounded-2xl bg-card p-4 ring-1 ring-foreground/10 lg:col-span-5">
        <div className="flex w-full max-w-md flex-col items-center gap-2 sm:flex-row sm:justify-center">
          <RingChart data={RINGS} size={220} strokeWidth={14}>
            {RINGS.map((item, index) => (
              <Ring key={item.label} index={index} />
            ))}
            <RingCenter defaultLabel="Shipped">
              {({ value, label }) => (
                <div className="text-center">
                  <p className="text-2xl font-semibold tabular-nums">{value}</p>
                  <p className="text-xs text-muted-foreground">{label}</p>
                </div>
              )}
            </RingCenter>
          </RingChart>
          <p className="max-w-xs text-sm text-muted-foreground">
            Review, then publish. Breaking and low-confidence drafts stay in the queue.
          </p>
        </div>
      </div>
    </div>
  );
}
