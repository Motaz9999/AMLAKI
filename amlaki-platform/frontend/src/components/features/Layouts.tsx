import { Link, NavLink, Navigate, Outlet, useLocation } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, LogOut, UserRound } from "lucide-react";
import { useAuth } from "@/stores/session";
import { profileQuery } from "@/services/queries";
import { Brand, ThemeToggle, PageTransition } from "@/components/ui/shared";
import { Button } from "@/components/ui/button";

import { NotificationBell } from "./Notifications";

export function PublicLayout() {
  const session = useAuth((s) => s.session);

  return (
    <>
      <header className="border-b relative z-20">
        <div className="wrap flex items-center h-17 gap-1 sm:gap-3">
          <Brand />
          <div className="ml-auto">
            <ThemeToggle />
          </div>
          {session && (
            <Button asChild>
              <Link to="/app/profile">Profile</Link>
            </Button>
          )}
        </div>
      </header>
      <Outlet />
    </>
  );
}
export function AuthLayout() {
  const { pathname } = useLocation();
  return (
    <main className="wrap flex justify-center items-start pt-[clamp(2.5rem,10vh,7rem)] pb-12">
      <PageTransition key={pathname} className="w-full max-w-[380px]">
        <Outlet />
      </PageTransition>
    </main>
  );
}
export function Protected() {
  const session = useAuth((s) => s.session);
  const location = useLocation();
  if (!session)
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return <Shell id={session.id} key={session.id} />;
}
function Shell({ id }: { id: string }) {
  const profile = useQuery(profileQuery(id));
  const auth = useAuth(),
    cache = useQueryClient(),
    location = useLocation();
  return (
    <>
      <header className="border-b">
        <div className="wrap max-sm:px-3 h-17 flex items-center gap-1 sm:gap-3">
          <Brand />
          <div className="ml-auto">
            <ThemeToggle />
          </div>
          <NotificationBell key={location.pathname} />
          <Link
            to="/app/profile"
            aria-label="My profile"
            className="size-8 text-sm grid place-items-center rounded-full bg-muted overflow-hidden text-primary font-bold"
          >
            {profile.data?.avatar ? (
              <img
                src={profile.data.avatar}
                alt=""
                className="size-full object-cover"
              />
            ) : (
              profile.data?.name[0].toUpperCase() || <UserRound />
            )}
          </Link>
          <Button
            variant="ghost"
            aria-label="Sign out"
            className="max-sm:has-[>svg]:px-2"
            onClick={() => {
              auth.signOut();
              cache.clear();
            }}
          >
            <LogOut />
            <span className="hidden sm:inline">Sign out</span>
          </Button>
        </div>
      </header>
      <div className="wrap grid md:grid-cols-[190px_1fr] lg:grid-cols-[230px_1fr] gap-7 lg:gap-14 py-7 sm:py-12">
        <nav className="flex md:flex-col gap-1 sm:gap-1 text-sm font-medium">
          <p className="px-3 text-muted-foreground text-sm mb-2 hidden md:block">
            My account
          </p>
          <NavLink
            to="/app/profile"
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-md aria-[current]:bg-muted aria-[current]:text-primary"
          >
            <UserRound size={19} />
            Profile
          </NavLink>
          <NavLink
            to="/app/notifications"
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-md aria-[current]:bg-muted aria-[current]:text-primary"
          >
            <Bell size={19} />
            Notifications
          </NavLink>
        </nav>
        <main className="min-w-0 max-w-3xl">
          <PageTransition key={location.pathname}>
            <Outlet />
          </PageTransition>
        </main>
      </div>
    </>
  );
}
