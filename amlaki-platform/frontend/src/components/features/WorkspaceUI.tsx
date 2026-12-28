import { createContext, useContext, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { Dialog } from "radix-ui";
import { X, Search, ArrowLeft } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { Issue, Empty } from "@/components/ui/shared";
import { emailRules, nameRules, passwordRules } from "@/lib/validation";
import { execute } from "@/services/workspace";
import type { Workspace, Action, Attachment } from "@/services/domain";
import type { Session } from "@/services/types";

export interface Context {
  data: Workspace;
  session: Session;
  base: string;
  section: string;
  id?: string;
  action?: string;
}
export const WorkspaceContext = createContext<Context | null>(null);
export function useSpace() {
  const ctx = useContext(WorkspaceContext)!;
  const { data: d } = ctx;
  function unitName(id: string) {
    const u = d.units.find((u) => u.id === id);
    return u
      ? d.properties.find((p) => p.id === u.property)?.name + " · " + u.number
      : "Unknown unit";
  }
  function person(id: string) {
    return d.users.find((u) => u.id === id)?.name || "Unknown user";
  }
  function location(lease: string) {
    return unitName(d.leases.find((l) => l.id === lease)?.unit || "");
  }
  return { ...ctx, person, unitName, location };
}
export function Title({
  title,
  detail,
  children,
  back,
}: {
  title: string;
  detail?: string;
  children?: ReactNode;
  back?: string;
}) {
  return (
    <div>
      {back && (
        <Link
          to={back}
          className="inline-flex min-h-11 gap-2 items-center text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Back
        </Link>
      )}
      <div className="flex justify-between items-start gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl">{title}</h1>
          {detail && <p className="sub mt-1">{detail}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}
export function Go({
  to,
  children,
  primary = false,
}: {
  to: string;
  children: ReactNode;
  primary?: boolean;
}) {
  return (
    <Link
      className={buttonVariants({
        variant: primary ? "default" : "outline",
        size: "lg",
      })}
      to={to}
    >
      {children}
    </Link>
  );
}
export function Status({ value }: { value: string }) {
  return (
    <span
      className={
        "inline-flex items-center gap-1.5 text-xs whitespace-nowrap font-medium py-1 px-2 rounded-md " +
        (["Overdue", "Suspended", "High", "Expired", "Cancelled"].includes(
          value,
        )
          ? "text-destructive bg-destructive/10"
          : "bg-muted text-foreground")
      }
    >
      {value}
    </span>
  );
}
export function Panel({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="panel min-w-0">
      <div className="flex items-center justify-between gap-2 flex-wrap border-b px-5 py-4">
        <h2 className="text-base">{title}</h2>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}
export function Metrics({ items }: { items: [string, ReactNode, string?][] }) {
  return (
    <dl
      className={
        "grid gap-3 sm:gap-4 grid-cols-2 " +
        (items.length === 3 ? "sm:grid-cols-3" : "xl:grid-cols-4")
      }
    >
      {items.map(([label, value, to]) => {
        const pair = (
          <>
            <dt className="sub">{label}</dt>
            <dd className="text-lg sm:text-2xl tracking-tight font-semibold mt-2 tabular-nums">
              {value}
            </dd>
          </>
        );
        return (
          <div
            key={label}
            className={"panel " + (to ? "hover:bg-muted/50" : "p-4 sm:p-5")}
          >
            {to ? (
              <Link to={to} className="block p-4 sm:p-5">
                {pair}
              </Link>
            ) : (
              pair
            )}
          </div>
        );
      })}
    </dl>
  );
}
export function Facts({ items }: { items: Record<string, ReactNode> }) {
  return (
    <dl className="divide-y">
      {Object.entries(items).map(([k, v]) => (
        <div
          className="flex flex-wrap gap-2 justify-between py-3 first:pt-0 last:pb-0"
          key={k}
        >
          <dt className="sub">{k}</dt>
          <dd className="text-sm font-medium">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
interface Row {
  id: string;
  search: string;
  cells: ReactNode[];
}
export function Listing({
  heads,
  rows,
  empty,
  compact = false,
}: {
  heads: string[];
  rows: Row[];
  empty: string;
  compact?: boolean;
}) {
  const [query, set] = useState("");
  const [index, setIndex] = useState(0);
  const filtered = rows.filter((r) =>
    r.search.toLowerCase().includes(query.toLowerCase().trim()),
  );
  const size = 12;
  const pages = Math.ceil(filtered.length / size);
  const page = Math.min(index, Math.max(0, pages - 1));
  const visible = filtered.slice(page * size, (page + 1) * size);
  return (
    <div className="space-y-4">
      {!compact && rows.length > 0 && (
        <div className="relative max-w-sm">
          <Search
            size={16}
            className="absolute top-3.5 left-3 text-muted-foreground"
          />
          <Input
            className="pl-9 h-11"
            type="search"
            aria-label="Search records"
            placeholder="Search records…"
            value={query}
            onChange={(e) => {
              set(e.target.value);
              setIndex(0);
            }}
          />
        </div>
      )}
      {pages > 1 && (
        <nav
          aria-label="Record pages"
          className="flex items-center gap-2 justify-between"
        >
          <span className="text-sm text-muted-foreground" aria-live="polite">
            {page * size + 1}–{page * size + visible.length} of{" "}
            {filtered.length}
          </span>
          <div className="flex gap-2">
            <Button
              className="h-11"
              variant="outline"
              disabled={!page}
              onClick={() => setIndex(page - 1)}
            >
              Previous
            </Button>
            <Button
              className="h-11"
              variant="outline"
              disabled={page + 1 === pages}
              onClick={() => setIndex(page + 1)}
            >
              Next
            </Button>
          </div>
        </nav>
      )}
      {!visible.length ? (
        <Empty>{rows.length ? "No matching records." : empty}</Empty>
      ) : (
        <div className="panel divide-y">
          <div
            style={{
              gridTemplateColumns:
                "repeat(" + heads.length + ", minmax(0,1fr))",
            }}
            className="hidden md:grid gap-3 px-5 py-3 text-xs font-medium text-muted-foreground"
          >
            {heads.map((h) => (
              <span key={h}>{h}</span>
            ))}
          </div>
          {visible.map((r) => (
            <div
              className="grid items-center gap-3 px-4 sm:px-5 py-4 text-sm md:[grid-template-columns:var(--cols)]"
              key={r.id}
              style={
                {
                  "--cols": "repeat(" + heads.length + ", minmax(0,1fr))",
                } as React.CSSProperties
              }
            >
              {r.cells.map((c, i) => (
                <div
                  key={heads[i]}
                  className="flex flex-wrap items-center gap-2 justify-between md:justify-start first:font-semibold min-w-0"
                >
                  {i > 0 && heads[i] !== "Actions" && (
                    <span className="md:hidden text-muted-foreground">
                      {heads[i]}
                    </span>
                  )}
                  {c}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
export type Values = Record<string, string>;
export type Choice = string | [string, string];
export interface Control {
  key: string;
  label: string;
  type?: "date" | "number" | "email" | "password" | "textarea" | "tel";
  choices?: Choice[];
  initial?: string | number;
  optional?: boolean;
  min?: number | string;
  max?: number | string;
  step?: number;
}
interface FormProps {
  fields?: Control[];
  build: (v: Values, file?: Attachment) => Action;
  submit: string;
  accept?: string;
  hint?: string;
  done?: () => void;
}
export function Editor({
  fields = [],
  build,
  submit,
  accept,
  hint,
  done,
}: FormProps) {
  const { session } = useSpace(),
    cache = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>();
  const [file, setFile] = useState<File>();
  const change = useMutation({
    mutationFn: async (v: Values) => {
      let attachment: Attachment | undefined;
      if (file && accept) {
        if (file.size > 1024 * 1024 || !accept.split(",").includes(file.type))
          throw new Error("Choose a supported file of 1 MB or less.");
        const url = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () =>
            reject(new Error("Could not read the attachment."));
          reader.readAsDataURL(file);
        });
        attachment = { name: file.name, url };
      }
      const clean = Object.fromEntries(
        Object.entries(v).map(([key, val]) => [
          key,
          key === "password" ? val : val.trim(),
        ]),
      );
      await execute(session, build(clean, attachment));
    },
    onSuccess: async () => {
      await cache.invalidateQueries({ queryKey: ["workspace", session.id] });
      await cache.invalidateQueries({ queryKey: ["profile"] });
      done?.();
    },
  });
  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit((v) => change.mutate(v))}
    >
      {hint && <p className="sub">{hint}</p>}
      {fields.map(
        ({ label, key, initial, type, choices, optional, min, max, step }) => {
          const props = {
            defaultValue: initial ?? "",
            required: !optional,
            "aria-invalid": !!errors[key],
            ...register(key, {
              ...(!optional
                ? {
                    validate: (v: string) =>
                      !!v.trim() || "This field is required.",
                  }
                : {}),
              ...(type === "email"
                ? emailRules
                : type === "password"
                  ? passwordRules
                  : key === "name"
                    ? nameRules
                    : {}),
            }),
          };
          return (
            <label key={key} className="block text-sm font-medium space-y-1.5">
              <span>
                {label}
                {optional ? " (optional)" : ""}
              </span>
              {choices ? (
                <select
                  {...props}
                  className="w-full h-11 rounded-md border bg-background px-3 text-base sm:text-sm"
                >
                  <option value="">Choose…</option>
                  {choices.map((c) => (
                    <option
                      key={typeof c === "string" ? c : c[0]}
                      value={typeof c === "string" ? c : c[0]}
                    >
                      {typeof c === "string" ? c : c[1]}
                    </option>
                  ))}
                </select>
              ) : type === "textarea" ? (
                <textarea
                  className="border rounded-md p-3 w-full min-h-24"
                  maxLength={1000}
                  {...props}
                />
              ) : (
                <Input
                  {...props}
                  className="h-11"
                  type={type || "text"}
                  min={min}
                  max={max}
                  step={step}
                  maxLength={120}
                  autoComplete={type === "password" ? "new-password" : "off"}
                />
              )}
              {errors[key] && (
                <span className="text-destructive block" role="alert">
                  {errors[key]?.message}
                </span>
              )}
            </label>
          );
        },
      )}
      {accept && (
        <label className="block text-sm">
          Attachment ·{" "}
          {accept === "application/pdf"
            ? "PDF"
            : accept.includes("pdf")
              ? "Image or PDF"
              : "Image"}{" "}
          up to 1 MB
          <Input
            className="mt-2 h-11"
            type="file"
            accept={accept}
            onChange={(e) => setFile(e.target.files?.[0])}
          />
        </label>
      )}
      <Issue error={change.error} />
      <Button className="h-11 w-full" disabled={change.isPending} type="submit">
        {change.isPending ? "Saving…" : submit}
      </Button>
    </form>
  );
}
export function Edit({
  label,
  title,
  primary,
  ...props
}: FormProps & { label: string; title?: string; primary?: boolean }) {
  const [open, set] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={set}>
      <Dialog.Trigger asChild>
        <Button
          className="min-h-11 whitespace-normal"
          variant={primary ? "default" : "outline"}
        >
          {label}
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-zinc-950/40 z-40" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-background border rounded-xl w-[min(460px,calc(100%-24px))] max-h-[90dvh] overflow-y-auto p-5 sm:p-6 shadow-xl"
        >
          <Dialog.Title className="text-xl mb-5 pr-9">
            {title || label}
          </Dialog.Title>
          <Dialog.Close
            className="absolute top-2 right-2 size-11 grid place-items-center"
            aria-label="Close"
          >
            <X size={18} />
          </Dialog.Close>
          <Editor
            {...props}
            done={() => {
              set(false);
              props.done?.();
            }}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function Download({ file }: { file: Attachment }) {
  return (
    <a
      className="text-link inline-flex items-center min-h-11"
      download={file.name}
      href={file.url}
    >
      Download {file.name}
    </a>
  );
}
export const images = "image/jpeg,image/png,image/webp";
