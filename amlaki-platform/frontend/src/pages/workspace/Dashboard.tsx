import { Link } from "react-router";
import { ArrowRight, Building2, FileText, Wallet, Wrench } from "lucide-react";
import {
  useSpace,
  Go,
  Metrics,
  Panel,
  Status,
  Title,
  Facts,
} from "@/components/features/WorkspaceUI";
import { Empty } from "@/components/ui/shared";
import {
  dateLabel,
  invoiceStatus,
  leaseStatus,
  money,
  openTicket,
  shift,
  subscriptionStatus,
  today,
  type Workspace,
} from "@/services/domain";

function IncomeChart({ data, month }: { data: Workspace; month: string }) {
  const points = Array.from({ length: 6 }, (_, idx) => {
    const date = shift(month + "-01", idx - 5);
    const bills = data.invoices.filter((i) =>
      i.paid?.startsWith(date.slice(0, 7)),
    );
    return {
      month: new Date(date).toLocaleDateString("en", {
        month: "short",
        timeZone: "UTC",
      }),
      total: bills.reduce((n, i) => n + i.amount, 0),
    };
  });
  const max = Math.max(...points.map((p) => p.total));
  return (
    <Panel
      title="Rent collected"
      action={<span className="sub">6 months · JOD</span>}
    >
      {!max ? (
        <Empty>No confirmed payments in this period.</Empty>
      ) : (
        <div className="flex h-44 items-end gap-2 sm:gap-4">
          {points.map((p, i) => (
            <div
              key={p.month}
              className="flex flex-1 min-w-0 flex-col justify-end h-full gap-2 text-center text-xs tabular-nums"
            >
              <span>{p.total.toLocaleString("en-US")}</span>
              <div
                style={{ height: (p.total / max) * 68 + "%" }}
                className={
                  i === 5
                    ? "bg-primary rounded-t-sm"
                    : "bg-foreground/25 rounded-t-sm"
                }
              />
              <span className="text-muted-foreground">{p.month}</span>
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}
function Tickets() {
  const { data: d, base, location } = useSpace();
  const list = d.tickets.filter(openTicket).slice(0, 3);
  return (
    <Panel
      title="Open maintenance"
      action={
        <Link className="text-link text-sm" to={base + "/maintenance"}>
          View all
        </Link>
      }
    >
      {!list.length ? (
        <Empty>No open requests.</Empty>
      ) : (
        list.map((t) => (
          <Link
            className="flex items-center gap-3 py-3 border-b first:pt-0 last:border-0 last:pb-0"
            key={t.id}
            to={base + "/maintenance/" + t.id}
          >
            <Wrench className="shrink-0" size={17} />
            <div className="flex-1 text-sm font-medium">
              {t.title}
              <p className="sub">{location(t.lease)}</p>
            </div>
            <Status value={t.status} />
          </Link>
        ))
      )}
    </Panel>
  );
}
function OwnerDashboard() {
  const { data: d, base, location } = useSpace();
  const month = today().slice(0, 7);
  const paid = d.invoices
    .filter((i) => i.paid?.startsWith(month))
    .reduce((n, i) => n + i.amount, 0);
  const outstanding = d.invoices
    .filter((i) => !i.void && !i.paid)
    .sort((a, b) => a.due.localeCompare(b.due));
  const count = d.leases.filter((l) => leaseStatus(l) === "Active").length;
  return (
    <>
      <Title
        title="Portfolio overview"
        detail={dateLabel(today()) + " · Owner workspace"}
      >
        <Go primary to={base + "/properties/new"}>
          Add property
        </Go>
      </Title>
      <Metrics
        items={[
          ["Properties", d.properties.length, base + "/properties"],
          ["Occupied units", count + " / " + d.units.length, base + "/units"],
          ["Rent this month", money(paid), base + "/reports"],
          [
            "Overdue invoices",
            outstanding.filter((i) => invoiceStatus(i) === "Overdue").length,
            base + "/invoices",
          ],
        ]}
      />
      {!d.properties.length ? (
        <Panel title="Set up your portfolio">
          <p className="sub">
            Start with a property, then add units, tenants and a lease. Your
            monthly invoices will appear here.
          </p>
        </Panel>
      ) : (
        <>
          <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
            <IncomeChart data={d} month={month} />
            <Tickets />
          </div>
          <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
            <Panel
              title="Outstanding rent"
              action={
                <Link className="text-link text-sm" to={base + "/invoices"}>
                  All invoices
                </Link>
              }
            >
              {!outstanding.length ? (
                <Empty>No outstanding rent.</Empty>
              ) : (
                outstanding.slice(0, 4).map((i) => (
                  <Link
                    to={base + "/invoices/" + i.id}
                    key={i.id}
                    className="flex items-center gap-3 flex-wrap border-b last:border-none py-3 text-sm"
                  >
                    <div className="flex-1 font-medium">
                      {location(i.lease)}
                      <p className="sub">Due {dateLabel(i.due)}</p>
                    </div>
                    <Status value={invoiceStatus(i)} />
                    <strong>{money(i.amount)}</strong>
                  </Link>
                ))
              )}
            </Panel>
            <Panel
              title="Properties"
              action={
                <Link className="text-link text-sm" to={base + "/properties"}>
                  All properties
                </Link>
              }
            >
              {d.properties.slice(0, 3).map((p) => (
                <Link
                  key={p.id}
                  to={base + "/units?property=" + p.id}
                  className="flex items-center gap-3 py-3 border-b last:border-0"
                >
                  {p.image ? (
                    <img
                      className="size-16 object-cover object-right rounded-md"
                      alt=""
                      src={p.image}
                    />
                  ) : (
                    <Building2 />
                  )}
                  <div className="flex-1 text-sm font-medium">
                    {p.name}
                    <p className="sub">
                      {p.city} ·{" "}
                      {d.units.filter((u) => u.property === p.id).length} units
                    </p>
                  </div>
                  <ArrowRight size={16} />
                </Link>
              ))}
            </Panel>
          </div>
        </>
      )}
    </>
  );
}
function TenantDashboard() {
  const { data: d, base, unitName } = useSpace();
  const current = d.leases.find((l) => leaseStatus(l) === "Active");
  const next = d.invoices
    .filter((i) => !i.paid && !i.void)
    .sort((a, b) => a.due.localeCompare(b.due))[0];

  return (
    <>
      <Title
        title="My home"
        detail={dateLabel(today()) + " · Tenant workspace"}
      >
        {current && (
          <Go primary to={base + "/maintenance/new"}>
            Create request
          </Go>
        )}
      </Title>
      <div className="grid md:grid-cols-2 gap-5">
        <Panel title="Current lease" action={<FileText size={18} />}>
          {current ? (
            <>
              <h2 className="text-2xl mb-2">{unitName(current.unit)}</h2>
              <p className="sub mb-6">
                Until {dateLabel(current.end)} · {money(current.rent)} / month
              </p>
              <Go to={base + "/leases/" + current.id}>View contract</Go>
            </>
          ) : (
            <Empty>No active lease.</Empty>
          )}
        </Panel>
        <Panel title="Next payment" action={<Wallet size={18} />}>
          {next ? (
            <>
              <h2 className="text-2xl mb-2">{money(next.amount)}</h2>
              <p className="sub mb-6">
                Due {dateLabel(next.due)} · {invoiceStatus(next)}
              </p>
              <Go to={base + "/invoices/" + next.id}>View invoice</Go>
            </>
          ) : (
            <Empty>No payments due.</Empty>
          )}
        </Panel>
        <div className="md:col-span-2">
          <Tickets />
        </div>
      </div>
    </>
  );
}
function AdminDashboard() {
  const { data: d, base, person } = useSpace();
  const active = d.subscriptions.filter(
    (s) => subscriptionStatus(s) === "Active",
  );
  return (
    <>
      <Title
        title="Admin dashboard"
        detail={dateLabel(today()) + " · System overview"}
      >
        <Go primary to={base + "/users"}>
          Manage users
        </Go>
      </Title>
      <Metrics
        items={[
          [
            "Owners",
            d.users.filter((u) => u.role === "owner").length,
            base + "/users",
          ],
          [
            "Administrators",
            d.users.filter((u) => u.role === "admin").length,
            base + "/users",
          ],
          [
            "Suspended accounts",
            d.users.filter((u) => u.suspended).length,
            base + "/users",
          ],
          ["Active subscriptions", active.length, base + "/subscriptions"],
        ]}
      />
      <div className="grid md:grid-cols-2 gap-5">
        <Panel title="Subscription status">
          <Facts
            items={Object.fromEntries(
              ["Active", "Upcoming", "Paused", "Expired"].map((status) => [
                status,
                d.subscriptions.filter((s) => subscriptionStatus(s) === status)
                  .length,
              ]),
            )}
          />
        </Panel>
        <Panel
          title="Upcoming renewals"
          action={
            <Link className="text-link text-sm" to={base + "/subscriptions"}>
              Subscriptions
            </Link>
          }
        >
          {active.length ? (
            active
              .sort((a, b) => a.end.localeCompare(b.end))
              .slice(0, 5)
              .map((s) => (
                <div
                  key={s.owner}
                  className="flex py-3 justify-between gap-3 flex-wrap text-sm"
                >
                  <div>
                    {person(s.owner)}
                    <p className="sub">Ends {dateLabel(s.end)}</p>
                  </div>
                  {money(s.price)}
                </div>
              ))
          ) : (
            <Empty>No active subscriptions.</Empty>
          )}
        </Panel>
      </div>
    </>
  );
}
export default function Dashboard() {
  const { session } = useSpace();
  if (session.role === "owner") return <OwnerDashboard />;
  if (session.role === "tenant") return <TenantDashboard />;
  return <AdminDashboard />;
}
export { IncomeChart };
