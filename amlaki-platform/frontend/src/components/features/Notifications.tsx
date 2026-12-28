import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverClose,
} from "@/components/ui/popover";
import {
  Bell,
  CheckCheck,
  Check,
  FileText,
  Wrench,
  Wallet,
  UserRound,
  X,
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { useState } from "react";
import { feedQuery } from "@/services/queries";
import { updateNotices } from "@/services/api";
import { useAuth } from "@/stores/session";
import { Button } from "@/components/ui/button";
import { Empty, Issue, Skeleton } from "@/components/ui/shared";
import { cn } from "@/lib/utils";
function useFeed() {
  const id = useAuth((s) => s.session!.id);
  const query = useQuery(feedQuery(id));
  const unread = query.data?.filter((n) => !n.read).length || 0;
  return { id, query, unread };
}
export function Feed({ compact = false }: { compact?: boolean }) {
  const { id, query, unread } = useFeed();
  const [filter, setFilter] = useState(false);
  const cache = useQueryClient();
  const update = useMutation({
    mutationFn: (action: number | "read" | "clear") =>
      updateNotices(id, action),
    onSuccess: (data) => cache.setQueryData(feedQuery(id).queryKey, data),
  });
  if (query.isPending) return <Skeleton />;
  if (query.isError) return <Issue error={query.error} retry={query.refetch} />;
  const rows = query.data.filter((n) => !filter || !n.read);
  return (
    <>
      <div className="flex items-center justify-between flex-wrap gap-1 border-b p-3">
        {compact ? (
          <h2>Notifications</h2>
        ) : (
          <div className="flex gap-1 [&>button]:px-3">
            {["All", "Unread"].map((label, i) => (
              <Button
                key={label}
                onClick={() => setFilter(!!i)}
                aria-pressed={filter === !!i}
                variant={filter === !!i ? "secondary" : "ghost"}
              >
                {label}
                {i === 1 ? " (" + unread + ")" : ""}
              </Button>
            ))}
          </div>
        )}
        <div className="flex items-center gap-1">
          {unread > 0 ? (
            <Button
              aria-label="Mark all as read"
              title="Mark all as read"
              className="text-primary text-sm has-[>svg]:px-2"
              variant="ghost"
              disabled={update.isPending}
              onClick={() => update.mutate("read")}
            >
              <CheckCheck />
              <span className="hidden min-[380px]:inline">
                Mark all as read
              </span>
            </Button>
          ) : !compact && query.data.length > 0 ? (
            <Button
              variant="ghost"
              disabled={update.isPending}
              onClick={() => update.mutate("clear")}
            >
              Clear read
            </Button>
          ) : null}
          {compact && (
            <PopoverClose
              aria-label="Close notifications"
              className="p-2.5 hover:bg-muted rounded-md"
            >
              <X size={18} />
            </PopoverClose>
          )}
        </div>
      </div>
      <Issue error={update.error} />
      {!rows.length ? (
        <Empty>
          {filter ? "You’re all caught up." : "No notifications yet."}
        </Empty>
      ) : (
        rows.map((n) => {
          const Icon = {
            rent: Wallet,
            lease: FileText,
            repair: Wrench,
            account: UserRound,
          }[n.kind];
          return (
            <div
              key={n.id}

              className={cn(
                "flex gap-3 p-3 sm:p-4 border-b last:border-none",
                !n.read && "bg-muted/50",
              )}
            >
              <div className="relative rounded-lg size-9 grid place-items-center shrink-0 text-primary bg-muted">
                <Icon size={19} />
                {!n.read && (
                  <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-foreground ring-2 ring-card">
                    <span className="sr-only">Unread</span>
                  </span>
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-sm">{n.title}</h3>
                <p className="sub mt-1">{n.message}</p>
                <div className="text-xs text-muted-foreground mt-2">
                  {n.time}
                </div>
              </div>
              {!n.read && (
                <Button
                  aria-label={"Mark as read: " + n.title}
                  title="Mark as read"
                  variant="ghost"
                  size="icon"
                  className="text-primary"
                  disabled={update.isPending}
                  onClick={() => update.mutate(n.id)}
                >
                  <Check />
                </Button>
              )}
            </div>
          );
        })
      )}
    </>
  );
}
export function NotificationBell() {
  const { unread } = useFeed();
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
          className="relative"
          aria-label={"Notifications, " + unread + " unread"}
        >
          <Bell className="size-5" />
          {unread > 0 && (
            <span className="absolute top-0 right-0 rounded-full bg-primary text-primary-foreground text-[10px] font-semibold min-w-4 h-4 grid place-items-center">
              {unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        aria-label="Notifications"

        sideOffset={10}

        className="w-[410px]"
      >
        <Feed compact />
        <Link
          className="block text-center p-4 border-t text-link text-sm"
          to="/app/notifications"
          onClick={() => setOpen(false)}
        >
          View all notifications →
        </Link>
      </PopoverContent>
    </Popover>
  );
}
