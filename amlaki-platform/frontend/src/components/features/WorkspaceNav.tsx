import { useState } from "react";
import { NavLink, useLocation } from "react-router";
import {
  Building2,
  LayoutDashboard,
  DoorOpen,
  UsersRound,
  FileText,
  ReceiptText,
  Wrench,
  ChartNoAxesCombined,
  CreditCard,
  Menu,
  Bell,
  UserRound,
  ShieldCheck,
} from "lucide-react";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import type { Role } from "@/services/types";

const dashboard = ["", "Dashboard", LayoutDashboard] as const;
const links = {
  owner: [
    dashboard,
    ["properties", "Properties", Building2],
    ["units", "Units", DoorOpen],
    ["tenants", "Tenants", UsersRound],
    ["leases", "Leases", FileText],
    ["invoices", "Invoices & payments", ReceiptText],
    ["maintenance", "Maintenance", Wrench],
    ["reports", "Expenses & reports", ChartNoAxesCombined],
  ],
  tenant: [
    dashboard,
    ["leases", "My lease", FileText],
    ["invoices", "My invoices", ReceiptText],
    ["maintenance", "Maintenance", Wrench],
  ],
  admin: [
    dashboard,
    ["users", "Users & roles", ShieldCheck],
    ["subscriptions", "Subscriptions", CreditCard],
  ],
} as const;
export function WorkspaceNav({
  role,
  mobile = false,
}: {
  role: Role;
  mobile?: boolean;
}) {
  const [open, set] = useState(false);
  const location = useLocation();
  function item(path: string, text: string, Icon: typeof Bell) {
    return (
      <NavLink
        key={path}
        to={path}
        end={path === "/app/" + role}
        onClick={() => set(false)}
        className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm text-muted-foreground hover:bg-muted/60 aria-[current]:bg-muted aria-[current]:font-semibold aria-[current]:text-foreground"
      >
        <Icon size={17} />
        {text}
      </NavLink>
    );
  }
  const nav = (
    <nav aria-label="Workspace" className="space-y-1">
      <p className="text-xs font-semibold tracking-wider uppercase text-muted-foreground px-3 pb-2">
        {role === "admin" ? "Administration" : role + " workspace"}
      </p>
      {links[role].map(([key, text, Icon]) =>
        item("/app/" + role + (key ? "/" + key : ""), text, Icon),
      )}
      <div className="border-t pt-4 mt-5">
        {item("/app/profile", "Profile", UserRound)}
        {item("/app/notifications", "Notifications", Bell)}
      </div>
    </nav>
  );
  if (!mobile)
    return (
      <aside className="hidden lg:block sticky top-6 self-start">{nav}</aside>
    );
  return (
    <Sheet open={open} onOpenChange={set} key={location.pathname}>
      <SheetTrigger
        className="size-11 grid place-items-center lg:hidden shrink-0"
        aria-label="Open workspace menu"
      >
        <Menu size={21} />
      </SheetTrigger>
      <SheetContent aria-describedby={undefined}>
        <SheetTitle className="mb-7">AMLAKI</SheetTitle>
        {nav}
      </SheetContent>
    </Sheet>
  );
}
