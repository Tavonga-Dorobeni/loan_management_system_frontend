"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

const STATUSES = ["PENDING", "SUCCESS", "FAILED"] as const;
const ALL_STATUSES = "all";

export function LoanFilters({
  status,
  type,
  startDate,
  endDate,
  onChange,
}: {
  status?: string;
  type?: string;
  startDate?: string;
  endDate?: string;
  onChange: (next: { status?: string; type?: string; startDate?: string; endDate?: string }) => void;
}) {
  return (
    <>
      <Select
        value={status && status !== "" ? status : ALL_STATUSES}
        onValueChange={(v) => onChange({ status: v === ALL_STATUSES ? "" : v })}
      >
        <SelectTrigger aria-label="Status filter" className="h-9 w-auto">
          <SelectValue placeholder="All statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_STATUSES}>All statuses</SelectItem>
          {STATUSES.map((s) => (
            <SelectItem key={s} value={s}>
              {s}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Input
        aria-label="Type filter"
        placeholder="Type"
        value={type ?? ""}
        onChange={(e) => onChange({ type: e.target.value })}
        className="h-9 w-32"
      />
      <Input
        aria-label="Start date"
        type="date"
        value={startDate ?? ""}
        onChange={(e) => onChange({ startDate: e.target.value })}
        className="h-9 w-auto"
      />
      <Input
        aria-label="End date"
        type="date"
        value={endDate ?? ""}
        onChange={(e) => onChange({ endDate: e.target.value })}
        className="h-9 w-auto"
      />
    </>
  );
}
