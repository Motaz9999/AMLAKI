import { Navigate, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/stores/session";
import { loadWorkspace } from "@/services/workspace";
import { WorkspaceContext } from "@/components/features/WorkspaceUI";
import { Skeleton, Issue } from "@/components/ui/shared";
import { ErrorPage } from "@/pages/Errors";
import Dashboard from "./Dashboard";
import { Properties, Units, Tenants } from "./Properties";
import { Leases, Invoices } from "./Contracts";
import Maintenance from "./Maintenance";
import Reports from "./Reports";
import { Subscriptions, Users } from "./Admin";
import type { Role } from "@/services/types";
import type { ComponentType } from "react";

const pages: Record<Role, Record<string, ComponentType>> = {
  owner: {
    properties: Properties,
    units: Units,
    tenants: Tenants,
    leases: Leases,
    invoices: Invoices,
    maintenance: Maintenance,
    reports: Reports,
  },
  tenant: {
    leases: Leases,
    invoices: Invoices,
    maintenance: Maintenance,
  },
  admin: { users: Users, subscriptions: Subscriptions },
};
export default function Workspace() {
  const session = useAuth((s) => s.session!);
  const { role, section = "", id, action } = useParams();
  const base = "/app/" + session.role;
  const query = useQuery({
    queryKey: ["workspace", session.id, session.role],
    queryFn: () => loadWorkspace(session),
    staleTime: 0,
    refetchInterval: () => {
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 0);
      return midnight.getTime() - Date.now() + 100;
    },
    retry: false,
  });
  if (!role || role !== session.role) return <Navigate replace to={base} />;
  const Page = section
    ? Object.hasOwn(pages[role], section)
      ? pages[role][section]
      : null
    : Dashboard;
  if (
    !Page ||
    (id &&
      !["properties", "leases", "tenants", "invoices", "maintenance"].includes(
        section,
      )) ||
    (action && (section !== "properties" || action !== "edit"))
  )
    return <ErrorPage />;
  if (query.isPending) return <Skeleton className="panel" />;
  if (query.error) return <Issue error={query.error} retry={query.refetch} />;
  return (
    <WorkspaceContext.Provider
      value={{ session, data: query.data, section, id, action, base }}
    >
      <div className="space-y-6 [overflow-wrap:anywhere] tabular-nums">
        <Page />
      </div>
    </WorkspaceContext.Provider>
  );
}
