import { Link, useNavigate, useSearchParams } from "react-router";
import { Building2 } from "lucide-react";
import { useState } from "react";
import {
  useSpace,
  Editor,
  Title,
  Go,
  Edit,
  Panel,
  Listing,
  Status,
  images,
  type Choice,
} from "@/components/features/WorkspaceUI";
import { Empty } from "@/components/ui/shared";
import { Input } from "@/components/ui/input";
import {
  invoiceStatus,
  leaseStatus,
  unitStatus,
  money,
  type Unit,
} from "@/services/domain";
import { ErrorPage } from "@/pages/Errors";

export function Properties() {
  const { data, base, id, action } = useSpace();
  const path = base + "/properties";
  const navigate = useNavigate();
  const [filter, set] = useState("");
  if (id) {
    const p = data.properties.find((x) => x.id === id);
    if ((!p && id !== "new") || (p && action !== "edit")) return <ErrorPage />;
    return (
      <>
        <Title title={p ? "Edit property" : "Add property"} back={path} />
        <div className="max-w-xl">
          <Panel title="Property details">
            <Editor
              fields={[
                { key: "name", label: "Property name", initial: p?.name },
                {
                  key: "type",
                  label: "Property type",
                  choices: ["Residential", "Commercial", "Mixed"],
                  initial: p?.type || "Residential",
                },
                { key: "city", label: "City", initial: p?.city },
                {
                  key: "address",
                  label: "Street address",
                  initial: p?.address,
                },
              ]}
              accept={images}
              build={(v, file) => ({
                kind: "property",
                value: {
                  id: p?.id || "",
                  name: v.name,
                  type: v.type,
                  address: v.address,
                  city: v.city,
                  image: file?.url || p?.image,
                },
              })}
              submit="Save property"
              done={() => navigate(path)}
            />
          </Panel>
        </div>
      </>
    );
  }
  const list = data.properties.filter((p) =>
    [p.name, p.city, p.address, p.type]
      .join(" ")
      .toLowerCase()
      .includes(filter.toLowerCase()),
  );
  return (
    <>
      <Title
        title="Properties"
        detail="Buildings and occupancy across your portfolio."
      >
        <Go to={path + "/new"} primary>
          Add property
        </Go>
      </Title>
      {!!data.properties.length && (
        <Input
          type="search"
          className="max-w-sm h-11"
          placeholder="Search by name or address"
          aria-label="Search properties"
          value={filter}
          onChange={(e) => set(e.target.value)}
        />
      )}
      {!list.length ? (
        <Empty>
          {filter
            ? "No matching properties."
            : "Add your first property to start managing units."}
        </Empty>
      ) : (
        <div className="grid sm:grid-cols-2 2xl:grid-cols-3 gap-5">
          {list.map((p) => {
            const units = data.units.filter((u) => u.property === p.id);
            const occupied = units.filter(
              (u) => unitStatus(u, data.leases) === "Occupied",
            ).length;
            return (
              <article key={p.id} className="panel overflow-hidden">
                {p.image ? (
                  <img
                    src={p.image}
                    alt=""
                    className="w-full h-44 object-cover object-right"
                  />
                ) : (
                  <div className="bg-muted grid place-items-center h-44">
                    <Building2 className="size-10 text-muted-foreground" />
                  </div>
                )}
                <div className="p-5">
                  <p className="sub">{p.type}</p>
                  <h2 className="text-xl mt-1">{p.name}</h2>
                  <p className="sub mt-1">
                    {p.address}, {p.city}
                  </p>
                  <p className="text-sm mt-5">
                    {occupied} of {units.length} units occupied
                  </p>
                  <div className="mt-2 h-1.5 rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{
                        width: (occupied / (units.length || 1)) * 100 + "%",
                      }}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 mt-5">
                    <Go to={base + "/units?property=" + p.id}>View units</Go>
                    <Go to={path + "/" + p.id + "/edit"}>Edit</Go>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
function UnitEditor({ unit, property }: { unit?: Unit; property?: string }) {
  const { data: d } = useSpace();
  return (
    <Edit
      primary={!unit}
      label={unit ? "Edit" : "Add unit"}
      title={unit ? "Edit unit" : "Add unit"}
      submit="Save unit"
      fields={[
        ...(!unit && !property
          ? [
              {
                key: "property",
                label: "Property",
                choices: d.properties.map((p) => [p.id, p.name] as Choice),
                initial: property,
              },
            ]
          : []),
        { key: "number", label: "Unit number", initial: unit?.number },
      ]}
      build={(v) => ({
        kind: "unit",
        value: {
          id: unit?.id || "",
          property: unit?.property || property || v.property,
          number: v.number,
        },
      })}
    />
  );
}
export function Units() {
  const { data: d, base, unitName } = useSpace();
  const [params, set] = useSearchParams();
  const property = params.get("property") || "";
  return (
    <>
      <Title
        title="Units"
        detail="Rent and occupancy follow the active lease for each unit."
      >
        {d.properties.length ? (
          <UnitEditor property={property} />
        ) : (
          <Go primary to={base + "/properties/new"}>
            Add property
          </Go>
        )}
      </Title>
      <select
        aria-label="Filter by property"
        className="rounded-md bg-background border h-11 px-3 text-sm max-w-full"
        value={property}
        onChange={(e) =>
          set(e.target.value ? { property: e.target.value } : {})
        }
      >
        <option value="">All properties</option>
        {d.properties.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      <Listing
        heads={["Property / Unit", "Monthly rent", "Status", "Actions"]}
        empty="No units here yet."
        rows={d.units
          .filter((u) => !property || u.property === property)
          .map((u) => {
            const status = unitStatus(u, d.leases);
            const current = d.leases.find(
              (l) => l.unit === u.id && leaseStatus(l) === "Active",
            );
            return {
              id: u.id,
              search: unitName(u.id) + " " + status,
              cells: [
                unitName(u.id),
                current ? money(current.rent) : "—",
                <Status value={status} />,
                <UnitEditor unit={u} />,
              ],
            };
          })}
      />
    </>
  );
}
export function Tenants() {
  const { data: d, base, id, location } = useSpace();
  const tenants = d.users.filter((u) => u.role === "tenant");
  const person = tenants.find((t) => t.id === id);
  const path = base + "/tenants";
  function edit(t?: typeof person) {
    return (
      <Edit
        label={t ? "Edit tenant" : "Add tenant"}
        primary
        submit="Save tenant"
        fields={[
          { key: "name", label: "Full name", initial: t?.name },
          {
            key: "email",
            label: "Email address",
            type: "email",
            initial: t?.email,
          },
          {
            key: "phone",
            label: "Phone",
            type: "tel",
            optional: true,
            initial: t?.phone,
          },
          ...(!t
            ? [
                {
                  key: "password",
                  label: "Initial password",
                  type: "password" as const,
                },
              ]
            : []),
        ]}
        build={(v) => ({
          kind: "user",
          id: t?.id,
          name: v.name,
          email: v.email,
          phone: v.phone,
          role: "tenant",
          password: v.password,
        })}
      />
    );
  }
  if (id) {
    if (!person) return <ErrorPage />;
    const leases = d.leases.filter((l) => l.tenant === id);
    return (
      <>
        <Title
          title={person.name}
          detail={person.email + " · " + (person.phone || "No phone")}
          back={path}
        >
          {edit(person)}
        </Title>
        <Panel title="Lease history">
          {!leases.length ? (
            <Empty>No leases yet.</Empty>
          ) : (
            leases.map((l) => (
              <Link
                className="flex justify-between gap-2 flex-wrap py-3 border-b last:border-0"
                key={l.id}
                to={base + "/leases/" + l.id}
              >
                <span className="text-link">{location(l.id)}</span>
                <span className="sub">
                  {l.start} – {l.end}
                </span>
              </Link>
            ))
          )}
        </Panel>
        <Panel title="Invoices">
          <Listing
            compact
            heads={["Due", "Amount", "Payment"]}
            empty="No invoices."
            rows={d.invoices
              .filter((i) => leases.some((l) => l.id === i.lease))
              .map((i) => ({
                id: i.id,
                search: "",
                cells: [
                  i.due,
                  money(i.amount),
                  <Link className="text-link" to={base + "/invoices/" + i.id}>
                    {invoiceStatus(i)}
                  </Link>,
                ],
              }))}
          />
        </Panel>
      </>
    );
  }
  return (
    <>
      <Title
        title="Tenants"
        detail="Manage tenant accounts and view their rental history."
      >
        {edit()}
      </Title>
      <Listing
        heads={["Name", "Email", "Phone", "Status", "Actions"]}
        empty="No tenants yet. Add a tenant to create a lease."
        rows={tenants.map((t) => ({
          id: t.id,
          search: [t.name, t.email, t.phone].join(" "),
          cells: [
            t.name,
            <span className="break-all">{t.email}</span>,
            t.phone || "—",
            <Status value={t.suspended ? "Suspended" : "Active"} />,
            <Go to={path + "/" + t.id}>Details</Go>,
          ],
        }))}
      />
    </>
  );
}
