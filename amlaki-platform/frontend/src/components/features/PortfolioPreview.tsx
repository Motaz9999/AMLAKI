import { useQuery } from "@tanstack/react-query";
import { LayoutDashboard, KeyRound, DoorOpen, ChartPie } from "lucide-react";
import { getPortfolio } from "@/services/api";
import type { Portfolio } from "@/services/types";
import { Empty, Issue, Skeleton } from "@/components/ui/shared";
import { Tabs } from "radix-ui";
import { Building2, FileText, Wrench } from "lucide-react";
import { PropertySample, LeaseSample, RepairSample } from "./RentalSamples";
import type { ReactNode } from "react";

export function SampleData({
  children,
}: {
  children: (data: Portfolio) => ReactNode;
}) {
  const query = useQuery({
    queryKey: ["preview"],
    queryFn: getPortfolio,
    staleTime: Infinity,
  });
  if (query.isPending)
    return <Skeleton className="panel min-h-80 md:min-h-104" />;
  if (query.isError)
    return (
      <div className="panel p-6 [&_button]:min-h-11">
        <Issue error={query.error} retry={query.refetch} />
      </div>
    );
  return query.data ? children(query.data) : <Empty>Preview unavailable</Empty>;
}
const views = [
  { label: "Overview", Icon: LayoutDashboard },
  { label: "Properties", Icon: Building2, Sample: PropertySample },
  { label: "Leases", Icon: FileText, Sample: LeaseSample },
  { label: "Repairs", Icon: Wrench, Sample: RepairSample },
];
export function PortfolioPreview() {
  return (
    <SampleData>
      {(data) => (
        <Tabs.Root
          defaultValue="Overview"
          className="panel overflow-hidden shadow-lg shadow-zinc-950/5 lg:grid lg:grid-cols-[190px_minmax(0,1fr)]"
        >
          <div className="flex flex-col bg-muted/50 border-b lg:border-r lg:border-b-0 px-1 sm:px-3 lg:py-5">
            <div className="hidden lg:flex h-8 gap-2 items-center px-3 mb-6 text-sm font-semibold">
              <Building2 size={18} />
              My workspace
            </div>
            <Tabs.List
              aria-label="Explore the platform"
              className="grid grid-cols-4 lg:grid-cols-1 lg:gap-1 py-1 lg:py-0"
            >
              {views.map(({ label, Icon }) => (
                <Tabs.Trigger
                  key={label}
                  value={label}
                  className="flex items-center justify-center lg:justify-start gap-2.5 lg:px-3 min-h-11 rounded-md text-[11px] min-[360px]:text-xs sm:text-sm font-medium text-muted-foreground data-[state=active]:bg-card data-[state=active]:shadow-xs data-[state=active]:text-foreground transition-colors hover:text-foreground"
                >
                  <Icon size={16} className="hidden sm:block" />
                  {label}
                </Tabs.Trigger>
              ))}
            </Tabs.List>
            <div className="mt-auto hidden lg:block px-2 pb-2">
              <img
                className="rounded-md w-full h-20 object-cover object-right"
                alt=""
                src="/cedar-heights.webp"
              />
              <p className="text-xs font-medium mt-2">{data.rental.building}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {data.rental.total} units
              </p>
            </div>
          </div>
          <Tabs.Content value="Overview" className="min-w-0">
            <Overview data={data} />
          </Tabs.Content>
          {views.map(
            ({ label, Sample }) =>
              Sample && (
                <Tabs.Content
                  key={label}
                  value={label}
                  className="min-h-[355px] md:min-h-[434px] p-5 sm:p-8 flex flex-col items-center justify-center gap-5"
                >
                  <h2 className="text-lg">{label} preview</h2>
                  <div className="w-full max-w-md">
                    <Sample rental={data.rental} />
                  </div>
                </Tabs.Content>
              ),
          )}
        </Tabs.Root>
      )}
    </SampleData>
  );
}
function Overview({ data }: { data: Portfolio }) {
  return (
    <div className="text-left tabular-nums">
      <div className="flex items-center gap-2.5 border-b px-4 sm:px-6 py-4">
        <LayoutDashboard className="size-5" />
        <h2 className="text-base sm:text-lg">Portfolio overview</h2>
        <span className="ml-auto text-xs text-muted-foreground">
          <span className="hidden sm:inline">Dashboard preview</span>
          <span className="sm:hidden">Preview</span>
        </span>
      </div>
      <dl className="grid grid-cols-3 border-b divide-x py-5">
        {(
          [
            [DoorOpen, "Units", data.units],
            [KeyRound, "Leases", data.leases],
            [ChartPie, "Occupancy", data.occupancy + "%"],
          ] as const
        ).map(([Icon, label, value]) => (
          <div key={String(label)} className="px-4 sm:px-6">
            <dt className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
              <Icon className="hidden sm:block size-4" />
              {label}
            </dt>
            <dd className="font-semibold text-xl sm:text-2xl tracking-tight mt-1">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="grid md:grid-cols-[1.4fr_1fr]">
        <div className="min-w-0 p-4 sm:p-6 md:border-r">
          <CollectionChart data={data} />
        </div>
        <div className="hidden md:block p-6">
          <h3 className="text-sm mb-3">Recent payments</h3>
          {!data.activity.length ? (
            <Empty>No payments yet.</Empty>
          ) : (
            data.activity.map((a) => (
              <div
                key={a.unit}
                className="flex items-center gap-3 py-3 border-b last:border-none"
              >
                <span
                  className="bg-muted rounded-full size-9 grid place-items-center text-xs font-medium"
                  aria-hidden
                >
                  {a.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </span>
                <div>
                  <p className="font-medium text-sm">{a.name}</p>
                  <p className="sub text-xs">{a.unit}</p>
                </div>
                <span className="ml-auto text-sm font-medium">
                  JOD {a.amount}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function CollectionChart({ data }: { data: Portfolio }) {
  const last = data.months.at(-1);
  if (!last) return <Empty>No collection history yet.</Empty>;
  const peak = Math.max(1, ...data.months.map((m) => m.amount));
  const points = data.months.map(({ amount }, i) => ({
    x: (100 * i) / Math.max(data.months.length - 1, 1),
    y: 100 - (amount / peak) * 90,
  }));
  return (
    <>
      {" "}
      <div className="flex items-center justify-between text-sm">
        <h3>Rent collected in {last.label}</h3>
        <span className="sub text-xs">
          {data.months[0].label} – {last.label}
        </span>
      </div>
      <p className="text-2xl font-semibold tracking-tight mt-1">
        JOD {last.amount.toLocaleString("en-US")}
      </p>
      <div className="mx-3 mt-4">
        <div className="relative h-24 sm:h-28" aria-hidden>
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="size-full fill-none"
          >
            {[10, 40, 70, 100].map((y) => (
              <line
                key={y}
                x1="0"
                x2="100"
                y1={y}
                y2={y}
                className="stroke-border"
                strokeDasharray="3 4"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <polyline
              points={points.map(({ x, y }) => x + "," + y).join(" ")}
              className="stroke-foreground"
              strokeLinejoin="round"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {points.map(({ x, y }, i) => (
            <span
              key={i}
              className="absolute size-2 -translate-1/2 rounded-full border-2 border-foreground bg-card last:bg-foreground"
              style={{ top: y + "%", left: x + "%" }}
            />
          ))}
        </div>
        <div className="relative mt-2 h-4 text-xs text-muted-foreground">
          {data.months.map(({ label, amount }, i) => (
            <span
              key={label}
              className="absolute -translate-x-1/2"
              style={{ left: points[i].x + "%" }}
            >
              {label}
              <span className="sr-only"> JOD {amount}</span>
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
