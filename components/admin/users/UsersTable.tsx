"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTable } from "@/components/data-table/DataTable";
import { DataTableToolbar } from "@/components/data-table/Toolbar";
import { usePaginatedQuery } from "@/hooks/usePaginatedQuery";
import { listUsers, type User } from "@/lib/api/users";
import { ROLES } from "@/lib/rbac";

const ALL_ROLES = "all";
const ALL_STATUSES = "all";

const ROLE_LABELS: Record<(typeof ROLES)[number], string> = {
  admin: "Admin",
  loan_officer: "Loan Officer",
  credit_analyst: "Credit Analyst",
  collections_officer: "Collections Officer",
  customer_support: "Customer Support",
};

function statusVariant(status: string): "success" | "danger" | "secondary" {
  if (status === "active") return "success";
  if (status === "disabled") return "danger";
  return "secondary";
}

export function UsersTable() {
  const q = usePaginatedQuery<User>({
    queryKey: ["users"],
    fetcher: (query) => listUsers(query),
  });

  const columns = useMemo<ColumnDef<User>[]>(
    () => [
      {
        id: "name",
        header: "Name",
        cell: ({ row }) => (
          <Link
            href={`/admin/users/${row.original.id}`}
            className="font-medium text-foreground hover:underline"
          >
            {row.original.firstName} {row.original.lastName}
          </Link>
        ),
      },
      {
        accessorKey: "email",
        header: "Email",
        cell: ({ row }) => (
          <span className="text-muted-foreground">{row.original.email}</span>
        ),
      },
      {
        accessorKey: "role",
        header: "Role",
        cell: ({ row }) => (
          <Badge variant="outline" className="font-normal">
            {ROLE_LABELS[row.original.role] ?? row.original.role}
          </Badge>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge variant={statusVariant(row.original.status)}>{row.original.status}</Badge>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="flex justify-end gap-3 text-xs">
            <Link
              href={`/admin/users/${row.original.id}`}
              className="text-foreground hover:underline"
            >
              View
            </Link>
            <Link
              href={`/admin/users/${row.original.id}`}
              className="text-foreground hover:underline"
            >
              Edit
            </Link>
          </div>
        ),
        meta: { className: "text-right" },
      },
    ],
    [],
  );

  return (
    <DataTable
      data={q.items}
      columns={columns}
      isLoading={q.isLoading}
      pagination={q.pagination}
      onPageChange={(page) => q.setQuery({ page })}
      onPageSizeChange={(pageSize) => q.setQuery({ pageSize, page: 1 })}
      emptyLabel="No users match these filters."
      toolbar={
        <DataTableToolbar
          search={q.state.search}
          onSearchChange={(search) => q.setQuery({ search, page: 1 })}
          placeholder="Search by name or email…"
        >
          <Select
            value={q.state.filters.role && q.state.filters.role !== "" ? q.state.filters.role : ALL_ROLES}
            onValueChange={(v) =>
              q.setQuery({ filters: { role: v === ALL_ROLES ? "" : v }, page: 1 })
            }
          >
            <SelectTrigger aria-label="Role filter" className="h-9 w-auto">
              <SelectValue placeholder="All roles" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_ROLES}>All roles</SelectItem>
              {ROLES.map((r) => (
                <SelectItem key={r} value={r}>
                  {ROLE_LABELS[r]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={
              q.state.filters.status && q.state.filters.status !== "" ? q.state.filters.status : ALL_STATUSES
            }
            onValueChange={(v) =>
              q.setQuery({ filters: { status: v === ALL_STATUSES ? "" : v }, page: 1 })
            }
          >
            <SelectTrigger aria-label="Status filter" className="h-9 w-auto">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_STATUSES}>All statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="disabled">Disabled</SelectItem>
            </SelectContent>
          </Select>
          <Button asChild size="sm">
            <Link href="/admin/users/new">
              <Plus className="h-4 w-4" aria-hidden /> New user
            </Link>
          </Button>
        </DataTableToolbar>
      }
    />
  );
}
