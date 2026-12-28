import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Session } from "@/services/types";
type Theme = "light" | "dark";
export const useTheme = create<{ theme: Theme; toggle: () => void }>()(
  persist(
    (set) => ({
      theme: "light",
      toggle: () =>
        set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
    }),
    { name: "amlaki-theme" },
  ),
);

const key = "amlaki-session";
function restore(): Session | null {
  try {
    const data = JSON.parse(
      sessionStorage.getItem(key) || localStorage.getItem(key) || "null",
    );
    if (
      typeof data?.id === "string" &&
      ["admin", "owner", "tenant"].includes(data.role)
    )
      return data;
  } catch {}
  return null;
}
interface State {
  session: Session | null;
  signIn: (user: Session, remember: boolean) => void;
  signOut: () => void;
}
function clear() {
  localStorage.removeItem(key);
  sessionStorage.removeItem(key);
}
export const useAuth = create<State>((set) => ({
  session: restore(),
  signIn: (session, remember) => {
    clear();
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(key, JSON.stringify(session));
    set({ session });
  },
  signOut: () => {
    clear();
    set({ session: null });
  },
}));
