"use client";

import { useAuth } from "@/hooks/useAuth";
import { NavList } from "./NavList";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function Sidebar() {
  const { user } = useAuth();
  const initials = user ? `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase() : "";

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r bg-brand text-brand-foreground lg:flex">
      <div className="flex h-14 items-center gap-2 border-b border-white/10 px-4">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-white/90 text-xs font-bold text-brand">
          L
        </div>
        <div className="text-sm font-semibold leading-tight">Loan Management</div>
      </div>
      <div className="flex-1 overflow-y-auto">
        <NavList />
      </div>
      {user && (
        <div className="flex items-center gap-3 border-t border-white/10 p-3">
          <Avatar className="h-8 w-8 border border-white/20">
            <AvatarFallback className="bg-white/10 text-brand-foreground">{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="truncate text-xs font-medium text-white">
              {user.firstName} {user.lastName}
            </div>
            <div className="truncate text-[11px] capitalize text-white/60">{user.role}</div>
          </div>
        </div>
      )}
    </aside>
  );
}
