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
import type { EntryRow } from "@/lib/supabase/types";

function weekLabel(date: Date) {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function buildTrend(entries: EntryRow[]) {
  const weeks: { week: string; published: number; drafted: number; start: number }[] = [];
  const now = new Date();
  for (let i = 7; i >= 0; i -= 1) {
    const start = new Date(now);
    start.setDate(now.getDate() - i * 7);
    start.setHours(0, 0, 0, 0);
    weeks.push({ week: weekLabel(start), published: 0, drafted: 0, start: start.getTime() });
  }

  for (const entry of entries) {
    const stamp = new Date(entry.published_at ?? entry.created_at).getTime();
    let bucket = weeks[0];
    for (const week of weeks) {
      if (stamp >= week.start) bucket = week;
    }
    bucket.drafted += 1;
    if (entry.status === "published") bucket.published += 1;
  }

  return weeks.map(({ start, published, drafted }) => ({
    date: new Date(start).toISOString(),
    published,
    drafted,
  }));
}

function buildCategories(entries: EntryRow[]) {
  const counts: Record<string, number> = {
    Feature: 0,
    Fix: 0,
    Breaking: 0,
    Docs: 0,
    Improve: 0,
  };
  const labels: Record<string, keyof typeof counts> = {
    feature: "Feature",
    fix: "Fix",
    breaking: "Breaking",
    docs: "Docs",
    improvement: "Improve",
    chore: "Improve",
  };
  for (const entry of entries) {
    const key = labels[entry.category] ?? "Improve";
    counts[key] += 1;
  }
  return Object.entries(counts).map(([category, count]) => ({ category, count }));
}

export function DashboardInsights({ entries }: { entries: EntryRow[] }) {
  const trend = buildTrend(entries);
  const categories = buildCategories(entries);
  const published = entries.filter((entry) => entry.status === "published").length;
  const reviewed = entries.filter((entry) => entry.status !== "pending_review").length;
  const total = Math.max(entries.length, 1);
  const rings = [
    { label: "Published", value: published, maxValue: total, color: "var(--chart-1)" },
    { label: "Reviewed", value: reviewed, maxValue: total, color: "var(--chart-2)" },
  ];
  const empty = entries.length === 0;

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 lg:col-span-3">
        <p className="mb-1 text-sm font-medium">Drafts over time</p>
        <p className="mb-3 text-xs text-muted-foreground">
          {empty ? "Fills in as merged PRs land." : "Published vs all drafts, last eight weeks."}
        </p>
        <AreaChart data={trend} xDataKey="date" aspectRatio="16 / 7">
          <Grid horizontal />
          <Area dataKey="drafted" fill={chartCssVars.lineSecondary} />
          <Area dataKey="published" fill={chartCssVars.linePrimary} />
          <ChartTooltip />
        </AreaChart>
      </div>
      <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 lg:col-span-2">
        <p className="mb-1 text-sm font-medium">By category</p>
        <p className="mb-3 text-xs text-muted-foreground">How the queue and changelog split.</p>
        <BarChart data={categories} xDataKey="category" aspectRatio="16 / 9">
          <Grid horizontal />
          <Bar dataKey="count" fill={chartCssVars.linePrimary} lineCap="round" />
          <BarXAxis />
          <ChartTooltip />
        </BarChart>
      </div>
      <div className="flex items-center justify-center rounded-2xl bg-card p-4 ring-1 ring-foreground/10 lg:col-span-5">
        <RingChart data={rings} size={200} strokeWidth={14}>
          {rings.map((item, index) => (
            <Ring key={item.label} index={index} />
          ))}
          <RingCenter defaultLabel="Publish rate">
            {({ value, label }) => (
              <div className="text-center">
                <p className="text-2xl font-semibold tabular-nums">{value}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </div>
            )}
          </RingCenter>
        </RingChart>
      </div>
    </div>
  );
}
