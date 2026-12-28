import { Link } from "react-router";
import {
  useSpace,
  Title,
  Go,
  Edit,
  Panel,
  Listing,
  Status,
  Facts,
  Download,
  images,
} from "@/components/features/WorkspaceUI";
import { Button } from "@/components/ui/button";
import {
  unitStatus,
  money,
  leaseStatus,
  dateLabel,
  shift,
  today,
  invoiceStatus,
} from "@/services/domain";
import { ErrorPage } from "@/pages/Errors";
import { useState } from "react";

export function Leases() {
  const { data: d, base, id, person, unitName, session } = useSpace();
  const owner = session.role === "owner",
    path = base + "/leases";
  const units = d.units.filter((u) => unitStatus(u, d.leases) === "Vacant");
  const tenants = d.users.filter((t) => t.role === "tenant" && !t.suspended);
  const selected = d.leases.find((l) => l.id === id);
  if (id) {
    if (!selected) return <ErrorPage />;
    const l = selected,
      tenant = d.users.find((t) => t.id === l.tenant),
      landlord = d.users.find((t) => t.role === "owner");
    const unit = d.units.find((u) => u.id === l.unit);
    const property = d.properties.find((p) => p.id === unit?.property);
    return (
      <>
        <Title title={unitName(l.unit)} detail={"Lease " + l.id} back={path}>
          <Status value={leaseStatus(l)} />
        </Title>
        <Panel title="Contract details">
          <Facts
            items={{
              Address: property?.address + ", " + property?.city,

              Tenant: tenant?.name,
              Owner: landlord?.name,
              Contact: landlord?.email,
              "Start date": dateLabel(l.start),
              "End date": dateLabel(l.end),
              "Monthly rent": money(l.rent),
              ...(l.terminated
                ? { "Terminated on": dateLabel(l.terminated) }
                : {}),
            }}
          />
          <div className="mt-5 flex flex-wrap gap-3 print:hidden">
            <Button variant="outline" onClick={() => window.print()}>
              Print / Save PDF
            </Button>
            {owner && ["Active", "Upcoming"].includes(leaseStatus(l)) && (
              <Edit
                label="Terminate lease"
                hint="Billing stops today. Issued invoices and payments remain in the history."
                build={() => ({ kind: "terminate", id: l.id })}
                submit="Confirm termination"
              />
            )}
          </div>
        </Panel>
        <h2 className="text-lg">Issued invoices</h2>
        <Listing
          compact
          heads={["Due date", "Amount", "Status", "Actions"]}
          empty="The first invoice appears on the lease start date."
          rows={d.invoices
            .filter((i) => i.lease === id)
            .map((i) => ({
              id: i.id,
              search: "",
              cells: [
                dateLabel(i.due),
                money(i.amount),
                <Status value={invoiceStatus(i)} />,
                <Go to={base + "/invoices/" + i.id}>Invoice</Go>,
              ],
            }))}
        />
      </>
    );
  }
  return (
    <>
      <Title
        title={owner ? "Leases" : "My lease"}
        detail="Contracts, monthly rent and issued invoices."
      >
        {owner &&
          (!units.length ? (
            <Go to={base + "/units"}>Manage units</Go>
          ) : !tenants.length ? (
            <Go to={base + "/tenants"}>Add tenant</Go>
          ) : (
            <Edit
              primary
              label="New lease"
              submit="Create lease"
              hint="The first invoice is issued on the start date, then on the first of each month."
              fields={[
                {
                  key: "unit",
                  label: "Vacant unit",
                  choices: units.map((u) => [u.id, unitName(u.id)]),
                },
                {
                  key: "tenant",
                  label: "Tenant",
                  choices: tenants.map((t) => [t.id, t.name]),
                },
                {
                  key: "start",
                  label: "Start date",
                  type: "date",
                  initial: today(),
                },
                {
                  key: "end",
                  label: "End date",
                  type: "date",
                  initial: shift(today().slice(0, 8) + "01", 12, -1),
                },
                {
                  key: "rent",
                  label: "Monthly rent (JOD)",
                  type: "number",
                  min: 0.01,
                  step: 0.01,
                },
              ]}

              build={(v) => ({
                kind: "lease",
                value: {
                  id: "",
                  unit: v.unit,
                  tenant: v.tenant,
                  start: v.start,
                  end: v.end,

                  rent: +v.rent,
                },
              })}
            />
          ))}
      </Title>
      <Listing
        heads={[
          "Property / Unit",
          "Tenant",
          "Term",
          "Rent",
          "Status",
          "Actions",
        ]}
        empty={
          owner
            ? "Add a vacant unit and tenant to create a lease."
            : "Your owner has not linked a lease yet."
        }
        rows={d.leases.map((l) => ({
          id: l.id,
          search: [
            unitName(l.unit),
            person(l.tenant),
            leaseStatus(l),
            l.id,
          ].join(" "),
          cells: [
            unitName(l.unit),
            person(l.tenant),
            <span>
              {dateLabel(l.start)}
              <br />
              {dateLabel(l.end)}
            </span>,
            <div>
              {money(l.rent)}
              <p className="sub">Monthly</p>
            </div>,
            <Status value={leaseStatus(l)} />,
            <Go to={path + "/" + l.id}>Details</Go>,
          ],
        }))}
      />
    </>
  );
}

export function Invoices() {
  const { session, data: d, location, base, id, person } = useSpace();
  const owner = session.role === "owner",
    path = base + "/invoices";
  const [filter, set] = useState("All");

  const i = d.invoices.find((i) => i.id === id);
  if (id) {
    if (!i) return <ErrorPage />;
    const lease = d.leases.find((l) => l.id === i.lease)!;
    return (
      <>
        <Title
          title={"Invoice · " + location(i.lease)}
          detail={"Due " + dateLabel(i.due)}
          back={path}
        >
          <Status value={invoiceStatus(i)} />
        </Title>
        <Panel title={money(i.amount)}>
          <Facts
            items={{
              Tenant: person(lease.tenant),
              Contract: (
                <Link className="text-link" to={base + "/leases/" + lease.id}>
                  {lease.id}
                </Link>
              ),
              Method: i.method || "—",
              Paid: i.paid ? dateLabel(i.paid) : "—",
              ...(i.receipt ? { Receipt: <Download file={i.receipt} /> } : {}),
            }}
          />
        </Panel>
        {!i.paid &&
          !i.void &&
          (owner ? (
            <div className="flex flex-wrap gap-3">
              <Edit
                label={i.method ? "Confirm payment" : "Record payment"}
                primary
                hint={
                  "Record the full " + money(i.amount) + " as received today."
                }
                fields={
                  i.method
                    ? []
                    : [
                        {
                          key: "method",
                          label: "Payment method",
                          choices: ["Cash", "Bank transfer"],
                          initial: "Cash",
                        },
                      ]
                }
                submit="Confirm receipt"
                build={(v) => ({
                  kind: "payment",
                  id: i.id,
                  method: i.method || v.method,
                })}
              />
              {i.method && (
                <Edit
                  label="Return for correction"
                  hint="Remove the submitted payment so the tenant can submit it again."
                  submit="Return payment"
                  build={() => ({ kind: "reject", id: i.id })}
                />
              )}
            </div>
          ) : i.method ? (
            <p className="sub">Awaiting owner confirmation.</p>
          ) : (
            <div className="flex gap-3 flex-wrap">
              <Edit
                label="Upload receipt"
                primary
                hint="Submit a bank transfer receipt for owner review."
                accept={images + ",application/pdf"}
                submit="Submit receipt"
                build={(_, receipt) => ({
                  kind: "payment",
                  id: i.id,
                  method: "Bank transfer",
                  receipt,
                })}
              />
              <Edit
                label="Pay online"
                hint="Simulate a full payment. No funds are transferred. Your owner will confirm receipt."
                submit="Submit demo payment"
                build={() => ({
                  kind: "payment",
                  id: i.id,
                  method: "Online demo",
                })}
              />
            </div>
          ))}
      </>
    );
  }
  const rows = d.invoices
    .filter((i) => filter === "All" || invoiceStatus(i) === filter)
    .sort(
      (a, b) =>
        Number(Boolean(a.paid || a.void)) - Number(Boolean(b.paid || b.void)) ||
        (a.paid ? b.due.localeCompare(a.due) : a.due.localeCompare(b.due)),
    );
  return (
    <>
      <Title
        title={owner ? "Invoices & payments" : "My invoices"}
        detail="Rent invoices appear automatically when a lease starts and on the first of each month."
      />
      <div className="flex flex-wrap gap-1">
        {["All", "Pending", "In review", "Overdue", "Paid", "Voided"].map(
          (s) => (
            <Button
              className="h-11"
              key={s}
              variant={filter === s ? "secondary" : "ghost"}
              aria-pressed={filter === s}
              onClick={() => set(s)}
            >
              {s}
            </Button>
          ),
        )}
      </div>
      <Listing
        key={filter}
        heads={[
          "Property / Unit",
          "Due date",
          "Amount",
          "Status",
          "Paid on",
          "Actions",
        ]}
        empty="No invoices in this view."
        rows={rows.map((i) => {
          const name = person(d.leases.find((l) => l.id === i.lease)!.tenant);
          return {
            id: i.id,
            search: [location(i.lease), i.due, name, i.method].join(" "),
            cells: [
              <div>
                {location(i.lease)}
                {owner && <p className="sub">{name}</p>}
              </div>,
              dateLabel(i.due),
              money(i.amount),
              <Status value={invoiceStatus(i)} />,
              i.paid ? dateLabel(i.paid) : "—",
              <Go to={path + "/" + i.id}>View</Go>,
            ],
          };
        })}
      />
    </>
  );
}
