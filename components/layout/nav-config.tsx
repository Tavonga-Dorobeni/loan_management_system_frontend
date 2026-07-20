import {
  LayoutDashboard,
  Users,
  UserCog,
  FileSpreadsheet,
  Wallet,
  Receipt,
  BarChart3,
  ShieldAlert,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import type { Action } from "@/lib/rbac";

export type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  action?: Action;
  anyAction?: Action[];
  adminOnly?: boolean;
};

export const NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/borrowers", label: "Borrowers", icon: Users },
  { href: "/loans", label: "Loans", icon: Wallet },
  { href: "/repayments", label: "Repayments", icon: Receipt },
  {
    href: "/imports/intake",
    label: "Imports",
    icon: FileSpreadsheet,
    anyAction: ["imports.intake", "imports.approvals", "imports.repayments"],
  },
  { href: "/reports", label: "Reports", icon: BarChart3, action: "reports.read" },
  { href: "/admin/users", label: "Users", icon: UserCog, adminOnly: true },
  { href: "/admin/audit", label: "Audit Log", icon: ShieldAlert, adminOnly: true },
];

export function useVisibleNav(): NavItem[] {
  const { role, can } = useAuth();
  return NAV.filter((item) => {
    if (item.adminOnly) return role === "admin";
    if (item.action) return can(item.action);
    if (item.anyAction) return item.anyAction.some((a) => can(a));
    return true;
  });
}
