"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

export type ChartTheme = {
  chart1: string;
  success: string;
  grid: string;
  axis: string;
  tooltipBg: string;
  tooltipBorder: string;
  tooltipFg: string;
};

const FALLBACK: ChartTheme = {
  chart1: "#1e293b",
  success: "#16a34a",
  grid: "#e2e8f0",
  axis: "#64748b",
  tooltipBg: "#ffffff",
  tooltipBorder: "#e2e8f0",
  tooltipFg: "#0f172a",
};

function readChartTheme(): ChartTheme {
  if (typeof window === "undefined") return FALLBACK;
  const styles = getComputedStyle(document.documentElement);
  const v = (name: string, fallback: string) => {
    const raw = styles.getPropertyValue(name).trim();
    return raw ? `hsl(${raw})` : fallback;
  };
  return {
    chart1: v("--chart-1", FALLBACK.chart1),
    success: v("--success", FALLBACK.success),
    grid: v("--border", FALLBACK.grid),
    axis: v("--muted-foreground", FALLBACK.axis),
    tooltipBg: v("--popover", FALLBACK.tooltipBg),
    tooltipBorder: v("--border", FALLBACK.tooltipBorder),
    tooltipFg: v("--popover-foreground", FALLBACK.tooltipFg),
  };
}

export function useChartTheme(): ChartTheme {
  const { resolvedTheme } = useTheme();
  const [theme, setTheme] = useState<ChartTheme>(FALLBACK);
  useEffect(() => {
    setTheme(readChartTheme());
  }, [resolvedTheme]);
  return theme;
}
