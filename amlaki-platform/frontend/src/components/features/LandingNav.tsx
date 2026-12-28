import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Link } from "react-router";
import { ArrowRight, Menu, Moon, Sun } from "lucide-react";
import { Brand } from "@/components/ui/shared";
import { buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetTitle,
  SheetContent,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { useAuth, useTheme } from "@/stores/session";

export const sections = [
  ["#platform", "Platform"],
  ["#features", "Features"],
  ["#how-it-works", "How It Works"],
  ["#faq", "FAQ"],
];

export function StartLink({
  compact = false,
  inverse = false,
}: {
  compact?: boolean;
  inverse?: boolean;
}) {
  const session = useAuth((s) => s.session);
  return (
    <Link
      to={session ? "/app/profile" : "/signup"}
      className={cn(
        buttonVariants({
          size: compact ? "default" : "lg",
          className: inverse
            ? "h-11 bg-background text-foreground hover:bg-background/90"
            : "h-11",
        }),
      )}
    >
      {session ? "My profile" : "Get Started"}
      {!compact && <ArrowRight />}
    </Link>
  );
}

function NavSheet() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 48rem)");
    const close = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label="Open navigation"
        className={buttonVariants({
          variant: "ghost",
          size: "icon",
          className: "size-11 md:hidden",
        })}
      >
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent aria-describedby={undefined}>
        <SheetTitle className="text-lg">Navigation</SheetTitle>
        <nav className="mt-6 grid gap-1 border-y py-3">
          {sections.map(([href, title]) => (
            <SheetClose asChild key={href}>
              <a
                href={href}
                className="flex min-h-12 items-center rounded-md px-2 font-medium hover:bg-muted transition-colors"
              >
                {title}
              </a>
            </SheetClose>
          ))}
        </nav>
        <div className="grid gap-3 mt-6">
          <StartLink />
          <Link
            className={buttonVariants({ size: "lg", variant: "outline" })}
            to="/login"
          >
            Log in
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function LandingNav() {
  const { theme, toggle } = useTheme();
  const Icon = theme === "dark" ? Sun : Moon;
  return (
    <header className="sticky top-0 z-30 bg-background border-b">
      <div className="mx-auto grid h-16 max-w-[1264px] grid-cols-[1fr_auto] md:grid-cols-[auto_1fr_auto] lg:grid-cols-[1fr_auto_1fr] items-center px-5 sm:px-8 [&>a]:min-h-11 [&>a]:justify-self-start">
        <Brand />
        <nav
          aria-label="Main"
          className="hidden md:flex items-center justify-center gap-4 lg:gap-8 text-sm font-medium text-muted-foreground"
        >
          {sections.map(([href, title]) => (
            <a
              key={href}
              className="py-3 transition-colors hover:text-foreground"
              href={href}
            >
              {title}
            </a>
          ))}
        </nav>
        <div className="flex items-center justify-end gap-1 lg:gap-2">
          <button
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            onClick={toggle}
            className={buttonVariants({
              variant: "ghost",
              size: "icon",
              className: "size-11",
            })}
          >
            <Icon className="size-[18px]" />
          </button>
          <div className="hidden md:flex items-center lg:gap-2">
            <Link
              to="/login"
              className={buttonVariants({
                variant: "ghost",
                className: "h-11",
              })}
            >
              Log in
            </Link>
            <StartLink compact />
          </div>
          <NavSheet />
        </div>
      </div>
    </header>
  );
}
