import { blank, initial } from "@/mocks/workspace";
import { mockAccounts } from "./api";
import type { Session } from "./types";
import {
  type Database,
  type Workspace,
  type Action,
  type User,
  leaseStatus,
  openTicket,
  schedule,
  shift,
  today,
} from "./domain";

const key = "amlaki-workspaces-v1";
const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 140));
const uid = () =>
  Array.from(crypto.getRandomValues(new Uint32Array(2))).join("-");
function requireValue(value: unknown, message: string): asserts value {
  if (!value) throw new Error(message);
}
function amount(value: number) {
  requireValue(
    Number.isFinite(value) && value > 0,
    "Enter an amount greater than zero.",
  );
}
function get<T extends { id: string }>(list: T[], id: string) {
  const found = list.find((x) => x.id === id);
  requireValue(found, "Record unavailable. Refresh and try again.");
  return found;
}
function read(session: Session) {
  const users = mockAccounts.list(),
    actor = get(users, session.id);
  requireValue(
    actor.role === session.role && !actor.suspended,
    "Your access changed. Please sign out.",
  );
  const data = localStorage.getItem(key);
  const db: Database = data ? JSON.parse(data) : initial();
  const owner =
    actor.role === "owner"
      ? actor.id
      : actor.role === "tenant"
        ? actor.ownerId
        : undefined;
  const records = owner ? (db.records[owner] ??= blank()) : blank();
  // Reconcile by billing month so reopened workspaces keep payments and never
  // expose pre-generated future bills from older demo data.
  const day = today();
  const monthKey = (i: { lease: string; due: string }) =>
    i.lease + ":" + i.due.slice(0, 7);
  const issued = records.invoices.filter((i) => i.due <= day);
  const months = new Set(issued.map(monthKey));
  const missing = records.leases
    .flatMap((l) => schedule(l, day))
    .filter((i) => !months.has(monthKey(i)));
  // Keep legacy advance payments until their billing month, without listing them early.
  const advance = records.invoices.filter(
    (i) => i.due > day && (i.paid || i.method),
  );
  const changed =
    missing.length ||
    issued.length + advance.length !== records.invoices.length;
  records.invoices = [...missing, ...issued, ...advance];
  if (!data || changed) localStorage.setItem(key, JSON.stringify(db));
  return {
    actor,
    db,
    records,
    users:
      actor.role === "admin"
        ? users.filter((u) => u.role === "admin" || u.role === "owner")
        : users,
    owner,
  };
}
export async function loadWorkspace(session: Session): Promise<Workspace> {
  await wait();
  const { actor, db, records: r, users, owner } = read(session);
  const admin = actor.role === "admin",
    tenant = actor.role === "tenant";
  const leases = r.leases.filter((l) => !tenant || l.tenant === actor.id);
  const units = r.units.filter(
    (u) => !tenant || leases.some((l) => l.unit === u.id),
  );
  const properties = r.properties.filter(
    (p) => !tenant || units.some((u) => u.property === p.id),
  );
  const mine = (row: { lease: string }) =>
    leases.some((l) => l.id === row.lease);

  return {
    users: users.filter(
      (u) =>
        admin ||
        u.id === actor.id ||
        u.id === owner ||
        (!tenant && u.ownerId === owner),
    ),
    properties,
    units,
    leases,
    invoices: r.invoices.filter((i) => i.due <= today() && mine(i)),
    tickets: r.tickets.filter(mine),
    expenses: tenant ? [] : r.expenses,
    plans: admin ? db.plans : [],
    subscriptions: admin ? db.subscriptions : [],
  };
}
export async function execute(session: Session, a: Action): Promise<void> {
  await wait();
  const digest =
    a.kind === "user" && a.password
      ? await mockAccounts.prepare(a.password)
      : undefined;
  const { actor, db, records: r, users } = read(session);
  const admin = actor.role === "admin",
    owner = actor.role === "owner",
    day = today();
  function own() {
    requireValue(owner, "Owner access required.");
  }
  function manage() {
    requireValue(admin, "Administrator access required.");
  }
  function lease(id: string) {
    const l = get(r.leases, id);
    requireValue(owner || l.tenant === actor.id, "Lease unavailable.");
    return l;
  }
  switch (a.kind) {
    case "user": {
      const previous = a.id ? get(users, a.id) : undefined;
      requireValue(
        (admin && (a.role === "owner" || a.role === "admin")) ||
          (owner &&
            a.role === "tenant" &&
            (!previous || previous.ownerId === actor.id)),
        "Account unavailable.",
      );
      requireValue(
        !previous || previous.role === a.role,
        "Account roles are fixed after creation.",
      );
      requireValue(previous || digest, "Enter an initial password.");
      const ownerId = a.role === "tenant" ? actor.id : undefined;
      const user: User = {
        updates: true,
        ...previous,
        id: previous?.id || uid(),
        role: a.role,
        ownerId,
        name: a.name.trim(),
        email: a.email.trim().toLowerCase(),
        phone: a.phone,
      };
      return mockAccounts.save(user, digest);
    }
    case "suspend": {
      manage();
      const user = get(users, a.id);
      requireValue(
        user.id !== actor.id,
        "You cannot suspend your own account.",
      );
      return mockAccounts.save({ ...user, suspended: !user.suspended });
    }
    case "plan": {
      manage();
      const p = get(db.plans, a.value.id);
      amount(a.value.price);
      requireValue(
        Number.isInteger(a.value.months) &&
          a.value.months > 0 &&
          a.value.months <= 120,
        "Use 1–120 months.",
      );
      requireValue(
        !db.plans.some((x) => x.id !== p.id && x.months === a.value.months),
        "Each duration must be unique.",
      );
      Object.assign(p, a.value);
      break;
    }
    case "subscribe": {
      manage();
      const p = get(db.plans, a.plan);
      requireValue(
        p.enabled && get(users, a.owner).role === "owner",
        "Select an active package and an owner.",
      );
      const current = db.subscriptions.find((s) => s.owner === a.owner);
      requireValue(
        !current || current.end < a.start,
        "Start after the current subscription ends.",
      );
      db.subscriptions.unshift({
        owner: a.owner,
        start: a.start,
        end: shift(a.start, p.months, -1),
        plan: p.id,
        price: p.price,
        paused: false,
      });
      break;
    }
    case "pause": {
      manage();
      const s = db.subscriptions.find(
        (x) => x.owner === a.owner && x.start <= day && x.end >= day,
      );
      requireValue(s, "No current subscription.");
      s.paused = !s.paused;
      break;
    }
    case "property": {
      own();
      const p = a.value;
      requireValue(
        !r.properties.some(
          (x) => x.id !== p.id && x.name.toLowerCase() === p.name.toLowerCase(),
        ),
        "Property name already exists.",
      );
      if (p.id) Object.assign(get(r.properties, p.id), p);
      else r.properties.unshift({ ...p, id: uid() });
      break;
    }
    case "unit": {
      own();
      const u = a.value;
      requireValue(u.number.trim(), "Enter a unit number.");
      get(r.properties, u.property);
      requireValue(
        !r.units.some(
          (x) =>
            x.id !== u.id &&
            x.property === u.property &&
            x.number.toLowerCase() === u.number.toLowerCase(),
        ),
        "Unit number already exists at this property.",
      );
      if (u.id) {
        const current = get(r.units, u.id);
        requireValue(
          current.property === u.property,
          "Units cannot change properties.",
        );
        Object.assign(current, u);
      } else r.units.unshift({ ...u, id: uid() });
      break;
    }
    case "lease": {
      own();
      const l = { ...a.value, id: "L-" + uid().slice(0, 7) };
      amount(l.rent);
      const tenant = get(users, l.tenant);
      requireValue(
        tenant.role === "tenant" &&
          tenant.ownerId === actor.id &&
          !tenant.suspended,
        "Choose an active tenant.",
      );
      get(r.units, l.unit);
      requireValue(
        l.end >= l.start && l.end < shift(l.start, 600),
        "Check the lease dates. Maximum term is 50 years.",
      );
      requireValue(
        !r.leases.some(
          (x) =>
            x.unit === l.unit &&
            x.start <= l.end &&
            (x.terminated || x.end) >= l.start,
        ),
        "This unit already has a lease for those dates.",
      );
      r.leases.unshift(l);
      r.invoices.unshift(...schedule(l));
      break;
    }
    case "terminate": {
      own();
      const l = lease(a.id);
      requireValue(
        ["Active", "Upcoming"].includes(leaseStatus(l)),
        "This lease is already closed.",
      );
      l.terminated = day;
      break;
    }
    case "reject":
    case "payment": {
      const invoice = get(r.invoices, a.id);
      lease(invoice.lease);
      requireValue(invoice.due <= day, "Invoice has not been issued.");
      requireValue(!invoice.paid && !invoice.void, "Invoice closed.");
      if (a.kind === "reject") {
        own();
        requireValue(invoice.method, "No payment to return.");
        delete invoice.method;
        delete invoice.receipt;
      } else if (owner) {
        invoice.method = invoice.method || a.method;
        invoice.paid = day;
      } else {
        requireValue(!invoice.method, "Payment already submitted.");
        requireValue(
          a.method === "Online demo" || a.receipt,
          "Attach a transfer receipt.",
        );
        invoice.method = a.method;
        invoice.receipt = a.receipt;
      }
      break;
    }
    case "expense": {
      own();
      get(r.properties, a.value.property);
      amount(a.value.amount);
      requireValue(
        a.value.date <= day,
        "Expense date cannot be in the future.",
      );
      r.expenses.unshift({ ...a.value, id: uid() });
      break;
    }
    case "ticket": {
      requireValue(
        actor.role === "tenant" &&
          leaseStatus(lease(a.value.lease)) === "Active",
        "An active lease is required.",
      );
      r.tickets.unshift({
        ...a.value,
        id: "T-" + uid().slice(0, 7),
        status: "New",
        history: [{ date: day, author: actor.name, text: "Request submitted" }],
      });
      break;
    }
    case "progress": {
      const t = get(r.tickets, a.id),
        l = lease(t.lease);
      requireValue(openTicket(t), "This ticket is closed.");
      const note = a.note.trim();
      if (a.action !== "Start") requireValue(note, "Enter a note.");
      if (a.action === "Start") {
        own();
        requireValue(t.status === "New", "Already started.");
        t.status = "In progress";
      }
      if (a.action === "Cancel") {
        t.status = "Cancelled";
      }
      if (a.action === "Complete") {
        own();
        requireValue(t.status === "In progress", "Start the work first.");
        t.status = "Completed";

        if (a.cost) {
          amount(a.cost);
          r.expenses.unshift({
            id: uid(),
            title: t.title,
            property: get(r.units, l.unit).property,
            date: day,
            category: "Maintenance",
            amount: a.cost,
          });
        }
      }
      t.history.push({
        author: actor.name,
        date: day,
        text:
          {
            Start: "Work started",
            Complete: "Completed",
            Cancel: "Cancelled",

            Comment: "Update",
          }[a.action] + (note ? " · " + note : ""),
      });
      break;
    }
  }
  try {
    localStorage.setItem(key, JSON.stringify(db));
  } catch {
    throw new Error(
      "Could not save. Browser storage may be full. Use a smaller attachment.",
    );
  }
}
