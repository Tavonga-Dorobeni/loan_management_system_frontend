"use client";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ROLES } from "@/lib/rbac";

const ENTITY_TYPES = [
  "user",
  "borrower",
  "borrower_kyc",
  "loan",
  "repayment",
  "import",
] as const;

const SOURCE_TYPES = ["api", "import", "system"] as const;

const ALL_ROLES = "all";
const ALL_ENTITIES = "all";
const ANY_SOURCE = "all";

export function ActivityFilters({
  actorRole,
  entityType,
  sourceType,
  from,
  to,
  onChange,
}: {
  actorRole?: string;
  entityType?: string;
  sourceType?: string;
  from?: string;
  to?: string;
  onChange: (next: {
    actorRole?: string;
    entityType?: string;
    sourceType?: string;
    from?: string;
    to?: string;
  }) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select
        value={actorRole && actorRole !== "" ? actorRole : ALL_ROLES}
        onValueChange={(v) => onChange({ actorRole: v === ALL_ROLES ? "" : v })}
      >
        <SelectTrigger aria-label="Actor role" className="h-9 w-auto">
          <SelectValue placeholder="All roles" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_ROLES}>All roles</SelectItem>
          {ROLES.map((r) => (
            <SelectItem key={r} value={r}>
              {r}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={entityType && entityType !== "" ? entityType : ALL_ENTITIES}
        onValueChange={(v) => onChange({ entityType: v === ALL_ENTITIES ? "" : v })}
      >
        <SelectTrigger aria-label="Entity type" className="h-9 w-auto">
          <SelectValue placeholder="All entities" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_ENTITIES}>All entities</SelectItem>
          {ENTITY_TYPES.map((e) => (
            <SelectItem key={e} value={e}>
              {e}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={sourceType && sourceType !== "" ? sourceType : ANY_SOURCE}
        onValueChange={(v) => onChange({ sourceType: v === ANY_SOURCE ? "" : v })}
      >
        <SelectTrigger aria-label="Source" className="h-9 w-auto">
          <SelectValue placeholder="Any source" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY_SOURCE}>Any source</SelectItem>
          {SOURCE_TYPES.map((s) => (
            <SelectItem key={s} value={s}>
              {s}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Input
        aria-label="From date"
        type="date"
        value={from ?? ""}
        onChange={(e) => onChange({ from: e.target.value })}
        className="h-9 w-auto"
      />
      <Input
        aria-label="To date"
        type="date"
        value={to ?? ""}
        onChange={(e) => onChange({ to: e.target.value })}
        className="h-9 w-auto"
      />
    </div>
  );
}
