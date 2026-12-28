import { useState } from "react";
import {
  useSpace,
  Edit,
  Listing,
  Title,
  Status,
  type Control,
  type Choice,
} from "@/components/features/WorkspaceUI";
import {
  dateLabel,
  money,
  subscriptionStatus,
  today,
  type User,
  type Plan,
} from "@/services/domain";
type PlatformRole = "owner" | "admin";

export function Users() {
  const { data: d, session } = useSpace();
  const [role, set] = useState<PlatformRole>("owner");
  function editor(user?: User) {
    const fields: Control[] = [
      { key: "name", label: "Full name", initial: user?.name },
      {
        key: "email",
        label: "Email address",
        type: "email",
        initial: user?.email,
      },
      {
        key: "phone",
        label: "Phone",
        type: "tel",
        initial: user?.phone,
        optional: true,
      },
    ];
    if (!user) {
      fields.push({
        key: "password",
        label: "Initial password",
        type: "password",
      });
    }
    return (
      <Edit
        primary={!user}
        label={user ? "Edit" : "Add " + role}
        title={user ? "Edit " + user.name : "Create " + role + " account"}
        hint="Roles are assigned at account creation and remain fixed."
        fields={fields}
        submit="Save account"
        build={(v) => ({
          kind: "user",
          id: user?.id,
          role: user?.role || role,
          name: v.name,
          email: v.email,
          phone: v.phone,
          password: v.password,
        })}
      />
    );
  }
  return (
    <>
      <Title
        title="Users & roles"
        detail="Manage owner and administrator accounts."
      >
        <div className="flex gap-2 flex-wrap">
          <select
            aria-label="New account role"
            className="bg-background border h-11 px-3 rounded-md text-sm"
            value={role}
            onChange={(e) => set(e.target.value as PlatformRole)}
          >
            <option value="owner">Owner</option>

            <option value="admin">Admin</option>
          </select>
          {editor()}
        </div>
      </Title>
      <Listing
        heads={["User", "Role", "Access", "Actions"]}
        empty="No users."
        rows={d.users.map((u) => ({
          id: u.id,
          search: [u.name, u.email, u.role].join(" "),
          cells: [
            <div>
              {u.name}
              <p className="sub">{u.email}</p>
            </div>,
            <span className="capitalize">{u.role}</span>,
            <Status value={u.suspended ? "Suspended" : "Active"} />,
            <>
              {editor(u)}
              {session.id !== u.id && (
                <Edit
                  label={u.suspended ? "Reactivate" : "Suspend"}
                  title={u.name}
                  hint={
                    u.suspended
                      ? "Allow this account to sign in again."
                      : "Block access while retaining account history."
                  }
                  submit={
                    u.suspended ? "Confirm reactivation" : "Confirm suspension"
                  }
                  build={() => ({ kind: "suspend", id: u.id })}
                />
              )}
            </>,
          ],
        }))}
      />
    </>
  );
}
export function Subscriptions() {
  const { data: d, person } = useSpace();
  const duration = (p: Plan) =>
    p.months + " month" + (p.months === 1 ? "" : "s");
  const owners = d.users.filter((u) => u.role === "owner" && !u.suspended);
  const plans = d.plans.filter((p) => p.enabled);
  return (
    <>
      <Title
        title="Subscriptions"
        detail="All three packages include the same features. Only duration and price vary."
      >
        {owners.length > 0 && plans.length > 0 && (
          <Edit
            primary
            label="Add subscription"
            fields={[
              {
                key: "owner",
                label: "Owner",
                choices: owners.map((o) => [o.id, o.name] as Choice),
              },
              {
                key: "plan",
                label: "Package",
                choices: plans.map(
                  (p) => [p.id, duration(p) + " · " + money(p.price)] as Choice,
                ),
              },
              {
                key: "start",
                label: "Start date",
                type: "date",
                initial: today(),
              },
            ]}
            submit="Assign package"
            build={(v) => ({
              kind: "subscribe",
              owner: v.owner,
              plan: v.plan,
              start: v.start,
            })}
          />
        )}
      </Title>
      <div className="grid md:grid-cols-3 gap-4">
        {d.plans.map((p) => (
          <article className="panel p-5" key={p.id}>
            <div className="flex justify-between flex-wrap gap-2">
              <h2>{duration(p)}</h2>
              <Status value={p.enabled ? "Active" : "Inactive"} />
            </div>
            <p className="text-2xl font-semibold my-5">
              {money(p.price)} <span className="sub">total</span>
            </p>
            <Edit
              label="Edit package"
              title={"Edit " + duration(p)}
              hint="New terms apply only to future subscriptions."
              submit="Save package"
              fields={[
                {
                  key: "months",
                  label: "Duration (months)",
                  initial: p.months,
                  type: "number",
                  min: 1,
                  max: 120,
                },
                {
                  key: "price",
                  label: "Total price (JOD)",
                  initial: p.price,
                  type: "number",
                  step: 0.01,
                  min: 0.01,
                },
                {
                  key: "status",
                  label: "Status",
                  choices: ["Active", "Inactive"],
                  initial: p.enabled ? "Active" : "Inactive",
                },
              ]}
              build={(v) => ({
                kind: "plan",
                value: {
                  id: p.id,
                  months: +v.months,
                  price: +v.price,
                  enabled: v.status === "Active",
                },
              })}
            />
          </article>
        ))}
      </div>
      <h2 className="text-lg">Owner subscriptions</h2>
      <Listing
        heads={["Owner", "Start", "End", "Total", "Status", "Actions"]}
        empty="No subscriptions assigned."
        rows={d.subscriptions.map((s) => {
          const status = subscriptionStatus(s);
          return {
            id: s.owner + s.start,
            search: person(s.owner) + " " + status,
            cells: [
              person(s.owner),
              dateLabel(s.start),
              dateLabel(s.end),
              money(s.price),
              <Status value={status} />,
              s.start <= today() && s.end >= today() ? (
                <Edit
                  label={s.paused ? "Resume" : "Pause"}
                  title={person(s.owner)}
                  hint={"Term ends " + dateLabel(s.end)}
                  submit="Confirm"
                  build={() => ({ kind: "pause", owner: s.owner })}
                />
              ) : (
                <span className="sub">
                  {s.start > today() ? "Scheduled" : "Ended"}
                </span>
              ),
            ],
          };
        })}
      />
    </>
  );
}
