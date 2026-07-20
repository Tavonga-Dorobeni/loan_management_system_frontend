"use client";

import { Bar } from "react-chartjs-2";
import type { ChartData, ChartOptions } from "chart.js";
import "@/lib/charts/register";
import { useChartTheme } from "@/lib/charts/useChartTheme";
import { formatMonthBucket } from "@/lib/format/months";

export function MaturityByMonthChart({
  data,
  emptyLabel = "No upcoming maturities.",
}: {
  data: { month: string; count: number }[];
  emptyLabel?: string;
}) {
  const theme = useChartTheme();

  if (!data || data.length === 0) {
    return (
      <div className="flex h-full min-h-[8rem] items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
        {emptyLabel}
      </div>
    );
  }

  const chartData: ChartData<"bar"> = {
    labels: data.map((d) => formatMonthBucket(d.month)),
    datasets: [
      {
        label: "Loans",
        data: data.map((d) => d.count),
        backgroundColor: theme.chart1,
        borderRadius: 4,
        maxBarThickness: 36,
      },
    ],
  };

  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: theme.tooltipBg,
        borderColor: theme.tooltipBorder,
        borderWidth: 1,
        titleColor: theme.tooltipFg,
        bodyColor: theme.tooltipFg,
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: theme.axis, font: { size: 11 } } },
      y: {
        beginAtZero: true,
        grid: { color: theme.grid },
        ticks: { color: theme.axis, font: { size: 11 }, precision: 0 },
      },
    },
  };

  return (
    <div className="h-full min-h-[8rem] w-full">
      <Bar data={chartData} options={options} />
    </div>
  );
}
