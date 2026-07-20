import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type MetricTone = "success" | "warning" | "danger" | "muted";

const VALUE_TONE: Record<MetricTone, string> = {
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  muted: "text-foreground",
};

const CHIP_TONE: Record<MetricTone, string> = {
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  danger: "bg-danger/10 text-danger",
  muted: "bg-brand/5 text-foreground",
};

export function MetricCard({
  label,
  value,
  tone = "muted",
  sublabel,
  icon: Icon,
  children,
}: {
  label: string;
  value: string;
  tone?: MetricTone;
  sublabel?: string;
  icon?: LucideIcon;
  children?: React.ReactNode;
}) {
  return (
    <Card className="transition-shadow hover:shadow-card-hover">
      <CardContent className="flex flex-col gap-3 p-5">
        <div className="flex items-center gap-3">
          {Icon && (
            <span
              data-testid="metric-icon"
              className={cn("flex h-9 w-9 items-center justify-center rounded-lg", CHIP_TONE[tone])}
            >
              <Icon className="h-4 w-4" />
            </span>
          )}
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {label}
          </span>
        </div>
        <div
          className={cn("numeric truncate text-2xl font-semibold leading-tight", VALUE_TONE[tone])}
          title={value}
        >
          {value}
        </div>
        {children}
        {sublabel && <div className="text-xs text-muted-foreground">{sublabel}</div>}
      </CardContent>
    </Card>
  );
}
