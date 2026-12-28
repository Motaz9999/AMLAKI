import {
  schedule,
  today,
  shift,
  type Database,
  type PortfolioRecords,
} from "@/services/domain";
import type { Account } from "@/services/types";
import { owner } from "./fixtures";

export const demoUsers: Account[] = [
  { ...owner, digest: "" },
  {
    id: "admin-demo",
    role: "admin",
    name: "Leen Saad",
    email: "admin@example.com",
    phone: "",
    updates: true,
    digest: "",
  },
  ...["Omar Salim", "Nour Khalil", "Sara Ali", "Kareem Issa"].map(
    (name, i) => ({
      id: "tenant-" + i,
      role: "tenant" as const,
      ownerId: owner.id,
      name,
      email: name.split(" ")[0].toLowerCase() + "@example.com",
      phone: "+962 79 550 210" + i,
      updates: true,
      digest: "",
    }),
  ),
];
export function blank(): PortfolioRecords {
  return {
    properties: [],
    units: [],
    leases: [],
    invoices: [],
    expenses: [],
    tickets: [],
  };
}
export function initial(): Database {
  const day = today(),
    first = day.slice(0, 8) + "01";
  const units = ["4B", "8A", "5C", "2A", "3B", "1A"].map((number, i) => ({
    id: "u" + i,
    property: i % 2 ? "olive" : "cedar",
    number,
  }));
  const leases = units.slice(0, 4).map((u, i) => ({
    id: "L-" + (240 + i),
    unit: u.id,
    tenant: "tenant-" + i,
    start: shift(first, -7 + i),
    end: shift(first, 5 + i, -1),

    rent: [650, 480, 550, 720][i],
  }));
  const invoices = leases.flatMap((l, i) =>
    schedule(l).map((inv) => {
      if ((i === 0 || i === 2) && inv.due === first) return inv;
      if (i === 1 && inv.due === first)
        return { ...inv, method: "Online demo" };
      return {
        ...inv,
        paid: inv.due,
        method: i % 2 ? "Cash" : "Bank transfer",
      };
    }),
  );
  return {
    plans: [
      { id: "monthly", months: 1, price: 15, enabled: true },
      { id: "half", months: 6, price: 80, enabled: true },
      { id: "year", months: 12, price: 145, enabled: true },
    ],
    subscriptions: [
      {
        owner: owner.id,
        plan: "year",
        start: shift(first, -3),
        end: shift(first, 9, -1),
        price: 145,
        paused: false,
      },
    ],
    records: {
      [owner.id]: {
        properties: [
          {
            id: "cedar",
            name: "Cedar Heights",
            address: "Abdoun",
            city: "Amman",
            type: "Residential",
            image: "/cedar-heights.webp",
          },
          {
            id: "olive",
            name: "Olive Court",
            address: "Jabal Amman",
            city: "Amman",
            type: "Residential",
            image: "/cedar-interior.webp",
          },
        ],
        units,
        leases,
        invoices,
        expenses: [
          {
            id: "x1",
            title: "Lift inspection",
            category: "Maintenance",
            property: "cedar",
            amount: 85,
            date: first,
          },
          {
            id: "x2",
            title: "Common area cleaning",
            category: "Cleaning",
            property: "olive",
            amount: 120,
            date: shift(first, -1),
          },
        ],
        tickets: [
          {
            id: "T-104",
            lease: "L-240",
            title: "Leaking kitchen tap",
            description: "Water drips even when the tap is closed.",
            priority: "High",
            category: "Plumbing",
            status: "In progress",

            history: [
              {
                author: "Omar Salim",
                date: shift(day, 0, -2),
                text: "Request submitted",
              },
              {
                author: owner.name,
                date: day,
                text: "Repair scheduled. Please confirm access.",
              },
            ],
          },
          {
            id: "T-103",
            lease: "L-241",
            title: "Hallway light",
            description: "The ceiling light keeps flickering.",
            priority: "Normal",
            category: "Electrical",
            status: "New",
            history: [
              { author: "Nour Khalil", date: day, text: "Request submitted" },
            ],
          },
        ],
      },
    },
  };
}
