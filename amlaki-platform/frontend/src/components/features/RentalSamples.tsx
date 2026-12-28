import { CalendarDays, Check, FileText, Wrench } from "lucide-react";
import type { Portfolio } from "@/services/types";

type RentalProps = { rental: Portfolio["rental"] };

export function PropertySample({ rental }: RentalProps) {
  return (
    <div className="overflow-hidden rounded-lg bg-background border">
      <img
        loading="lazy"
        src="/cedar-interior.webp"
        className="w-full h-36 md:h-44 object-cover"
        alt="Sunlit living room at Cedar Heights"
      />
      <div className="flex flex-wrap items-center justify-between p-4 gap-2 text-sm">
        <strong>{rental.building}</strong>
        <span className="text-muted-foreground">
          {rental.occupied} of {rental.total} units occupied
        </span>
      </div>
    </div>
  );
}
export function LeaseSample({ rental }: RentalProps) {
  return (
    <div className="rounded-lg p-5 bg-background border text-sm">
      <div className="flex gap-3 items-center mb-5">
        <FileText size={22} />
        <div>
          <strong>
            {rental.building} · {rental.unit}
          </strong>
          <p className="sub">{rental.tenant}</p>
        </div>
      </div>
      <dl className="divide-y">
        {Object.entries({
          "Monthly rent": "JOD " + rental.rent,
          "Start date": rental.start,
          "End date": rental.end,
        }).map(([k, v]) => (
          <div key={k} className="flex justify-between gap-2 py-3 last:pb-0">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="font-medium">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
export function RepairSample({ rental }: RentalProps) {
  return (
    <div className="p-5 rounded-lg border bg-background text-sm">
      <p className="sub mb-2">
        {rental.building} · {rental.unit}
      </p>
      <strong>{rental.repair}</strong>
      <div className="border-l ml-2 pl-5 mt-5 grid gap-5">
        <div className="relative">
          <Check className="absolute -left-[31px] bg-foreground text-background rounded-full size-5 p-1" />
          Request sent
        </div>
        <div className="relative">
          <Wrench className="absolute -left-[31px] bg-background rounded-full border size-5 p-0.5" />
          {rental.repairStatus}
        </div>
      </div>
    </div>
  );
}
export function TenantSample({ rental }: RentalProps) {
  return (
    <div className="grid gap-3 text-sm">
      <div className="bg-background rounded-lg border p-5">
        <div className="flex items-center gap-2 mb-3">
          <CalendarDays size={17} />
          Next rent payment
        </div>
        <strong className="text-2xl tracking-tight">JOD {rental.rent}</strong>
        <p className="sub mt-1">
          Due {rental.nextDue} · {rental.building}, Unit {rental.unit}
        </p>
      </div>
      <RepairSample rental={rental} />
    </div>
  );
}

export function OwnerSample({ rental }: RentalProps) {
  return (
    <div className="rounded-lg border bg-background p-5 text-sm">
      <h3 className="text-lg">{rental.building}</h3>
      <p className="sub mt-1">
        {rental.occupied} occupied · {rental.total - rental.occupied} vacant
      </p>
      <div className="border-y py-4 my-4">
        <p className="text-muted-foreground">
          Latest payment · Unit {rental.unit}
        </p>
        <div className="flex flex-wrap justify-between gap-2 font-medium mt-2">
          <span>{rental.tenant}</span>
          <span>JOD {rental.rent}</span>
        </div>
      </div>
      <p className="text-muted-foreground">Open repair · Unit {rental.unit}</p>
      <div className="flex justify-between flex-wrap gap-2 mt-2">
        <strong>{rental.repair}</strong>
        <span>{rental.repairStatus}</span>
      </div>
    </div>
  );
}

export function IncomeSample({ data }: { data: Portfolio }) {
  const current = data.months.at(-1),
    previous = data.months.at(-2);
  if (!current) return <p className="sub">No payments recorded.</p>;
  const peak = Math.max(1, ...data.months.map((month) => month.amount));
  return (
    <div className="tabular-nums">
      <div className="flex flex-wrap gap-1 items-center justify-between">
        <strong>JOD {current.amount.toLocaleString("en-US")}</strong>
        {previous && previous.amount > 0 && (
          <span className="sub">
            {((current.amount / previous.amount - 1) * 100).toLocaleString(
              "en-US",
              { signDisplay: "exceptZero", maximumFractionDigits: 1 },
            )}
            % since {previous.label}
          </span>
        )}
      </div>
      <div className="mt-5 flex items-end gap-2 h-28">
        {data.months.slice(-6).map((month) => (
          <div
            key={month.label}
            className="flex flex-1 flex-col justify-end h-full gap-2 text-center text-xs text-muted-foreground"
          >
            <div
              className="rounded-t-sm"
              style={{
                backgroundColor:
                  month === current ? "var(--primary)" : "var(--border)",
                height: (month.amount / peak) * 75 + "%",
              }}
            />
            {month.label}
            <span className="sr-only">JOD {month.amount}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
