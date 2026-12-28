import { Link, Navigate, Outlet, useLocation } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, LogOut } from "lucide-react";
import { useAuth } from "@/stores/session";
import { profileQuery } from "@/services/queries";
import { Brand, ThemeToggle, PageTransition } from "@/components/ui/shared";
import { Button } from "@/components/ui/button";

import { WorkspaceNav } from "./WorkspaceNav";
import { Issue, Skeleton } from "@/components/ui/shared";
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
        <div className="mx-auto max-w-[1480px] px-1 sm:px-8 h-17 flex items-center gap-0 sm:gap-3 [&>a:first-of-type]:text-base">
          <WorkspaceNav role={auth.session!.role} mobile />
          <Brand />
          <div className="ml-auto">
            <ThemeToggle />
          </div>
          <NotificationBell key={location.pathname} />
          <Link
            to="/app/profile"
            aria-label="My profile"
            className="size-11 shrink-0 text-sm grid place-items-center rounded-full bg-muted overflow-hidden text-primary font-bold"
          >
            {profile.data?.email[0]?.toUpperCase()}
          </Link>
          <Button
            variant="ghost"
            aria-label="Sign out"
            className="max-sm:size-11 max-sm:has-[>svg]:px-2"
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
      <div className="mx-auto max-w-[1480px] grid lg:grid-cols-[204px_minmax(0,1fr)] px-5 sm:px-8 gap-8 xl:gap-14 py-6 sm:py-10">
        <WorkspaceNav role={auth.session!.role} />
        <main className="min-w-0">
          {profile.isPending ? (
            <Skeleton />
          ) : profile.error ? (
            <Issue error={profile.error} retry={profile.refetch} />
          ) : profile.data?.role !== auth.session!.role ? (
            <p>Your role changed. Sign out to continue.</p>
          ) : (
            <PageTransition
              key={location.pathname}
              className={
                ["/app/profile", "/app/notifications"].includes(
                  location.pathname,
                )
                  ? "max-w-3xl"
                  : ""
              }
            >
              <Outlet />
            </PageTransition>
          )}
        </main>
      </div>
    </>
  );
}
