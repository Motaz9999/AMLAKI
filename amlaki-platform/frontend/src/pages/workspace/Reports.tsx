import { useState } from "react";
import {
  useSpace,
  Title,
  Edit,
  Metrics,
  Listing,
} from "@/components/features/WorkspaceUI";
import { dateLabel, today, money } from "@/services/domain";
import { IncomeChart } from "./Dashboard";
import { buttonVariants } from "@/components/ui/button";

export default function Reports() {
  const { data: d, location } = useSpace();
  const [month, set] = useState(today().slice(0, 7));
  const expenses = d.expenses.filter((x) => x.date.startsWith(month));
  const paid = d.invoices.filter((i) => i.paid?.startsWith(month));
  const total = expenses.reduce((n, x) => n + x.amount, 0);
  const income = paid.reduce((n, x) => n + x.amount, 0);
  const property = (id: string) =>
    d.properties.find((p) => p.id === id)?.name || "";
  const csv = [
    ["Date", "Category", "Location", "Description", "JOD"],
    ...paid.map((i) => [
      i.paid!,
      "Rent",
      location(i.lease),
      i.method || "",
      String(i.amount),
    ]),
    ...expenses.map((e) => [
      e.date,
      e.category,
      property(e.property),
      e.title,
      String(-e.amount),
    ]),
  ]
    .map((row) =>
      row
        .map(
          (s, i) =>
            '"' +
            (i !== 4 && /^[=+@-]/.test(s) ? "'" : "") +
            s.replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  return (
    <>
      <Title
        title="Expenses & reports"
        detail="Confirmed rent less recorded expenses."
      >
        {!!d.properties.length && (
          <Edit
            label="Add expense"
            primary
            submit="Record expense"
            fields={[
              {
                key: "property",
                label: "Property",
                choices: d.properties.map((p) => [p.id, p.name]),
              },
              { key: "title", label: "Description" },
              {
                key: "category",
                label: "Category",
                choices: [
                  "Maintenance",
                  "Utilities",
                  "Cleaning",
                  "Insurance",
                  "Other",
                ],
              },
              {
                key: "amount",
                label: "Amount (JOD)",
                type: "number",
                min: 0.01,
                step: 0.01,
              },
              {
                key: "date",
                label: "Date",
                type: "date",
                max: today(),
                initial: today(),
              },
            ]}
            build={(v) => ({
              kind: "expense",
              value: {
                id: "",
                title: v.title,
                property: v.property,
                category: v.category,
                date: v.date,
                amount: +v.amount,
              },
            })}
          />
        )}
      </Title>
      <div className="flex items-center flex-wrap gap-3 justify-between">
        <input
          type="month"
          aria-label="Report month"
          className="max-w-full bg-background h-11 px-3 rounded-md border"
          value={month}
          onChange={(e) => {
            if (/^\d{4}-\d\d$/.test(e.target.value)) set(e.target.value);
          }}
        />
        <a
          download={"amlaki-" + month + ".csv"}
          href={"data:text/csv;charset=utf-8," + encodeURIComponent(csv)}
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          Export CSV
        </a>
      </div>
      <Metrics
        items={[
          ["Confirmed rent", money(income)],
          ["Expenses", money(total)],
          ["Net operating income", money(income - total)],
        ]}
      />
      <IncomeChart data={d} month={month} />
      <h2 className="text-lg">Expense ledger</h2>
      <Listing
        heads={["Description", "Property", "Category", "Date", "Amount"]}
        empty="No expenses recorded this month."
        rows={expenses.map((x) => ({
          id: x.id,
          search: [x.title, x.category, property(x.property)].join(" "),
          cells: [
            x.title,
            property(x.property),
            x.category,
            dateLabel(x.date),
            money(x.amount),
          ],
        }))}
      />
    </>
  );
}
