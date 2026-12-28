import { motion, useReducedMotion } from "framer-motion";
import { Eye, EyeOff, Moon, Sun, Inbox } from "lucide-react";
import { useState, type ReactNode, type ComponentProps } from "react";
import { Link } from "react-router";
import { useTheme } from "@/stores/session";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Input } from "./input";

export function PageTransition({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0.7, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.14, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
export function Brand() {
  return (
    <Link
      to="/"
      aria-label="AMLAKI home"
      className="flex items-center gap-2 font-display font-extrabold tracking-tight text-lg"
    >
      <svg aria-hidden viewBox="0 0 40 40" className="size-8 fill-primary">
        <path d="M4 34V15L21 5V34H15V15L10 18V34ZM25 8L36 15V34H30V18L25 15Z" />
      </svg>
      AMLAKI
    </Link>
  );
}
export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const Icon = theme === "dark" ? Sun : Moon;
  return (
    <Button
      variant="ghost"
      size="icon"
      type="button"
      onClick={toggle}
      aria-label={
        "Switch to " + (theme === "dark" ? "light" : "dark") + " mode"
      }
    >
      <Icon className="size-5" />
    </Button>
  );
}
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={cn("animate-pulse space-y-4 p-5", className)}
    >
      <div className="h-6 bg-muted rounded w-1/2" />
      <div className="h-12 rounded-md bg-muted" />
      <div className="h-12 rounded-md bg-muted" />
    </div>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="py-10 text-center sub">
      <Inbox className="mx-auto mb-3" />
      {children}
    </div>
  );
}
export function Issue({
  error,
  retry,
}: {
  error: Error | null;
  retry?: () => void;
}) {
  return error ? (
    <div role="alert" className="text-destructive text-sm py-2">
      {error.message}{" "}
      {retry && (
        <button type="button" onClick={retry} className="underline">
          Retry
        </button>
      )}
    </div>
  ) : null;
}
export function Field({
  label,
  error,
  type,
  className,
  ...props
}: ComponentProps<typeof Input> & { label: string; error?: string }) {
  const [visible, set] = useState(false);
  const secret = type === "password";
  const id = props.id || props.name;
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium" htmlFor={id}>
        {label}
      </label>
      <div className="relative">
        <Input
          {...props}
          className={cn(secret && "pr-12", className)}
          id={id}
          type={secret && visible ? "text" : type}
          aria-invalid={!!error}
          aria-describedby={error ? id + "-error" : undefined}
        />
        {secret && (
          <Button
            className="absolute top-0 right-0 text-muted-foreground"
            type="button"
            size="icon"
            variant="ghost"
            aria-label={(visible ? "Hide " : "Show ") + label.toLowerCase()}
            onClick={() => set(!visible)}
          >
            {visible ? <EyeOff /> : <Eye />}
          </Button>
        )}
      </div>
      {error && (
        <p id={id + "-error"} role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
    </div>
  );
}
export function Submit({
  busy,
  children,
}: {
  busy: boolean;
  children: ReactNode;
}) {
  return (
    <Button disabled={busy} type="submit" className="w-full">
      {busy ? "Working…" : children}
    </Button>
  );
}
