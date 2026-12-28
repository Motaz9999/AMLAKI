export type Role = "admin" | "owner" | "tenant";
export interface Session {
  id: string;
  role: Role;
}
export interface Credentials {
  email: string;
  password: string;
}
export interface Details {
  name: string;
  email: string;
  phone: string;
  updates: boolean;
}
export interface Profile extends Session, Details {
  ownerId?: string;
  suspended?: boolean;
}
export interface Account extends Profile {
  digest: string;
}
export interface Notice {
  id: number;
  title: string;
  message: string;
  time: string;
  kind: "lease" | "rent" | "repair" | "account";
  read: boolean;
}
export interface Portfolio {
  occupancy: number;
  rental: {
    building: string;
    unit: string;
    tenant: string;
    rent: number;
    start: string;
    end: string;
    nextDue: string;
    occupied: number;
    total: number;
    repair: string;
    repairStatus: string;
  };
  units: number;
  leases: number;
  months: { label: string; amount: number }[];
  activity: { name: string; unit: string; amount: number }[];
}
