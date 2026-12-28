import type { Credentials, Profile, Notice, Portfolio } from "@/services/types";
export const demo: Credentials = {
  email: "rana@example.com",
  password: "Demo2026!",
};
export const owner: Profile = {
  id: "demo",
  role: "owner",
  name: "Rana Haddad",
  email: demo.email,
  phone: "+962 79 555 0123",
  avatar: "",
  updates: true,
};
export const notices: Notice[] = [
  {
    id: 1,
    title: "Rent payment received",
    message: "Omar paid JOD 650 for apartment 4B at Cedar Heights.",
    time: "12 min ago",
    kind: "rent",
    read: false,
  },
  {
    id: 2,
    title: "Lease renewal coming up",
    message: "The lease for unit 8A at Olive Court ends in 30 days.",
    time: "2 hours ago",
    kind: "lease",
    read: false,
  },
  {
    id: 3,
    title: "Repair completed",
    message: "The water heater at Cedar Heights, unit 3C, has been repaired.",
    time: "Yesterday",
    kind: "repair",
    read: true,
  },
];
export const welcome: Notice[] = [
  {
    id: 1,
    title: "Welcome to AMLAKI",
    message:
      "Your account is ready. Review your profile and choose your preferences.",
    time: "Just now",
    kind: "account",
    read: false,
  },
];
export const portfolio: Portfolio = {
  occupancy: 94,
  rental: {
    building: "Cedar Heights",
    unit: "4B",
    tenant: "Omar Salim",
    rent: 650,
    start: "1 Feb 2026",
    end: "31 Jan 2027",
    nextDue: "1 Sep 2026",
    occupied: 17,
    total: 18,
    repair: "Leaking kitchen tap",
    repairStatus: "In progress",
  },
  units: 48,
  leases: 45,
  months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"].map(
    (label, i) => ({
      label,
      amount: [12200, 17200, 14800, 19500, 18600, 23200, 20600, 28450][i],
    }),
  ),
  activity: [
    { name: "Omar Salim", unit: "Cedar Heights · 4B", amount: 650 },
    { name: "Nour Khalil", unit: "Olive Court · 8A", amount: 480 },
    { name: "Sara Ali", unit: "Palm House · 5C", amount: 550 },
  ],
};
