import { demo, owner, notices, welcome, portfolio } from "@/mocks/fixtures";
import type {
  Credentials,
  Profile,
  Session,
  Details,
  Account,
  Notice,
  Portfolio,
} from "./types";

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 220));
async function digestFor(password: string) {
  const { hash } = await import("bcryptjs");
  return hash(password, 10);
}
const key = "amlaki-accounts-v1";
const normalize = (s: string) => s.trim().toLowerCase();
function accounts(): Account[] {
  const saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) : [{ ...owner, digest: "" }];
}
function store<T>(key: string, data: T) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    throw new Error(
      "Browser storage is full or unavailable. Free some space and try again.",
    );
  }
}
function find(id: string) {
  const account = accounts().find((a) => a.id === id);
  if (!account) throw new Error("Account unavailable. Sign out and try again.");
  return account;
}
function byEmail(email: string) {
  return accounts().find((a) => a.email === normalize(email));
}
function save(account: Account) {
  const others = accounts().filter((a) => a.id !== account.id);
  if (others.some((a) => a.email === account.email))
    throw new Error("This email is already registered.");
  store(key, [...others, account]);
}
async function verify(a: Account, password: string) {
  return a.digest
    ? (await import("bcryptjs")).compare(password, a.digest)
    : a.id === owner.id && password === demo.password;
}
function profile({ digest, ...rest }: Account): Profile {
  return rest;
}
export async function getPortfolio(): Promise<Portfolio> {
  await wait();
  return portfolio;
}
export async function getDemo(): Promise<Credentials | null> {
  await wait();
  const account = accounts().find((a) => a.id === owner.id);
  return account && !account.digest ? { ...demo, email: account.email } : null;
}
export async function login({
  email,
  password,
}: Credentials): Promise<Session> {
  await wait();
  const a = byEmail(email);
  if (!a || !(await verify(a, password)))
    throw new Error("Email or password is incorrect. Try again.");
  return { id: a.id, role: a.role };
}
export async function signup({
  email,
  password,
  name,
}: Credentials & { name: string }): Promise<Session> {
  const digest = await digestFor(password);
  const id = Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
  save({
    email: normalize(email),
    digest,
    id,
    name: name.trim(),
    role: "owner",
    avatar: "",
    phone: "",
    updates: true,
  });
  return { id, role: "owner" };
}
// The reset link is simulated in this tab only. Never use this adapter for real accounts.
let reset: { id: string; expires: number } | undefined;
export async function requestReset(email: string): Promise<void> {
  await wait();
  const a = byEmail(email);
  if (!a)
    throw new Error(
      "No local account found. Check the email or create an account.",
    );
  reset = { id: a.id, expires: Date.now() + 900000 };
}
export async function finishReset(password: string): Promise<void> {
  if (!reset || Date.now() > reset.expires)
    throw new Error("Link expired. Request another reset link.");
  const id = reset.id;
  const digest = await digestFor(password);
  save({ ...find(id), digest });
  reset = undefined;
}
export async function getProfile(id: string): Promise<Profile> {
  await wait();
  return profile(find(id));
}
export async function updateProfile(
  id: string,
  details: Partial<Details>,
): Promise<Profile> {
  await wait();
  const account = { ...find(id), ...details };
  account.email = normalize(account.email);
  account.name = account.name.trim();
  save(account);
  return profile(account);
}
export async function changePassword(
  id: string,
  current: string,
  password: string,
): Promise<void> {
  if (!(await verify(find(id), current)))
    throw new Error("Current password is incorrect.");
  const digest = await digestFor(password);
  save({ ...find(id), digest });
}
export async function getNotifications(id: string): Promise<Notice[]> {
  await wait();
  const saved = localStorage.getItem("amlaki-feed-" + id);
  return saved ? JSON.parse(saved) : id === owner.id ? notices : welcome;
}
export async function updateNotices(
  id: string,
  action: number | "read" | "clear",
): Promise<Notice[]> {
  const feed = await getNotifications(id);
  const next =
    action === "clear"
      ? feed.filter((n) => !n.read)
      : feed.map((n) =>
          action === "read" || n.id === action ? { ...n, read: true } : n,
        );
  store("amlaki-feed-" + id, next);
  return next;
}
