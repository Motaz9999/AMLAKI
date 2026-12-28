import type { Profile, Role } from "./types";
export interface User extends Profile {
  ownerId?: string;
  suspended?: boolean;
}
export interface Property {
  id: string;
  name: string;
  city: string;
  address: string;
  type: string;
  image?: string;
}
export interface Unit {
  id: string;
  property: string;
  number: string;
}
export interface Attachment {
  name: string;
  url: string;
}
export interface Lease {
  id: string;
  unit: string;
  tenant: string;
  start: string;
  end: string;
  rent: number;
  terminated?: string;
}
export interface Invoice {
  id: string;
  lease: string;
  due: string;
  amount: number;
  method?: string;
  receipt?: Attachment;
  paid?: string;
  void?: boolean;
}
export interface Expense {
  id: string;
  property: string;
  title: string;
  date: string;
  category: string;
  amount: number;
}
export type TicketStatus = "New" | "In progress" | "Completed" | "Cancelled";
export interface Ticket {
  id: string;
  lease: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  photo?: Attachment;
  status: TicketStatus;

  history: { date: string; author: string; text: string }[];
}
export interface PortfolioRecords {
  properties: Property[];
  units: Unit[];
  leases: Lease[];
  invoices: Invoice[];
  expenses: Expense[];
  tickets: Ticket[];
}
export interface Plan {
  id: string;
  months: number;
  price: number;
  enabled: boolean;
}
export interface Subscription {
  owner: string;
  plan: string;
  start: string;
  end: string;
  price: number;
  paused: boolean;
}
export interface Database {
  records: Record<string, PortfolioRecords>;
  plans: Plan[];
  subscriptions: Subscription[];
}
export interface Workspace extends PortfolioRecords {
  users: User[];
  plans: Plan[];
  subscriptions: Subscription[];
}
export type Action =
  | { kind: "property"; value: Property }
  | { kind: "unit"; value: Unit }
  | { kind: "lease"; value: Lease }
  | { kind: "terminate"; id: string }
  | { kind: "payment"; id: string; method: string; receipt?: Attachment }
  | { kind: "reject"; id: string }
  | { kind: "expense"; value: Expense }
  | {
      kind: "ticket";
      value: Pick<
        Ticket,
        "lease" | "title" | "category" | "description" | "priority" | "photo"
      >;
    }
  | {
      kind: "progress";
      id: string;
      action: "Start" | "Complete" | "Cancel" | "Comment";
      note: string;
      cost?: number;
    }
  | {
      kind: "user";
      id?: string;
      name: string;
      email: string;
      phone: string;
      role: Role;

      password?: string;
    }
  | { kind: "suspend"; id: string }
  | { kind: "plan"; value: Plan }
  | { kind: "subscribe"; owner: string; plan: string; start: string }
  | { kind: "pause"; owner: string };
export const today = () => {
  const d = new Date();
  return new Date(+d - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};
export function shift(date: string, months: number, days = 0) {
  const d = new Date(date),
    n = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + months, 1);
  const max = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0),
  ).getUTCDate();
  d.setUTCDate(Math.min(n, max) + days);
  return d.toISOString().slice(0, 10);
}
export const money = (n: number) =>
  "JOD " + n.toLocaleString("en-US", { maximumFractionDigits: 2 });
export const dateLabel = (s: string) =>
  new Date(s).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
export function leaseStatus(l: Lease) {
  return l.terminated
    ? "Terminated"
    : l.end < today()
      ? "Expired"
      : l.start > today()
        ? "Upcoming"
        : "Active";
}
export function invoiceStatus(i: Invoice) {
  return i.void
    ? "Voided"
    : i.paid
      ? "Paid"
      : i.method
        ? "In review"
        : i.due < today()
          ? "Overdue"
          : "Pending";
}
export const subscriptionStatus = (s: Subscription) =>
  s.end < today()
    ? "Expired"
    : s.paused
      ? "Paused"
      : s.start > today()
        ? "Upcoming"
        : "Active";
export function unitStatus(u: Unit, leases: Lease[]) {
  return leases.some((l) => l.unit === u.id && leaseStatus(l) === "Active")
    ? "Occupied"
    : "Vacant";
}
// The first bill starts with the lease. Subsequent billing periods are calendar months.
export function schedule(l: Lease, asOf = today()): Invoice[] {
  const result: Invoice[] = [];
  const first = l.start.slice(0, 8) + "01";
  const end = [l.end, l.terminated ?? l.end, asOf].sort()[0];
  for (let due = l.start, month = 1; due <= end; due = shift(first, month++)) {
    result.push({ id: l.id + "-" + due, lease: l.id, due, amount: l.rent });
  }
  return result;
}
export const openTicket = (t: Ticket) =>
  t.status === "New" || t.status === "In progress";
