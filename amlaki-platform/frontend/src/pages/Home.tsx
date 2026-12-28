import { useEffect } from "react";
import { Link } from "react-router";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import {
  LandingNav,
  StartLink,
  sections,
} from "@/components/features/LandingNav";
import { PortfolioPreview } from "@/components/features/PortfolioPreview";
import {
  Features,
  Audiences,
  Workflow,
  FAQ,
} from "@/components/features/LandingSections";
import { Brand } from "@/components/ui/shared";
import { buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/stores/session";

function Hero() {
  const reduced = useReducedMotion();
  return (
    <section aria-labelledby="headline">
      <div className="relative isolate overflow-hidden bg-muted">
        <img
          src="/cedar-heights.webp"
          alt=""
          fetchPriority="high"
          className="hidden md:block absolute inset-0 -z-10 w-full h-full object-cover object-top dark:brightness-[.27]"
        />
        <div className="max-w-[1264px] mx-auto px-5 sm:px-8 pt-12 md:pt-[8vw] xl:pt-28 md:pb-[13vw] xl:pb-44">
          <motion.div
            initial={reduced ? false : { opacity: 0.7 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.18 }}
            className="text-center md:text-left"
          >
            <h1
              id="headline"
              className="text-[clamp(1.65rem,8vw,3.75rem)] md:text-[min(4.35vw,4rem)] font-bold leading-[1.08] tracking-[-.055em] text-balance md:text-wrap"
            >
              Property management. <br />
              <span className="text-muted-foreground dark:text-zinc-300">
                Without the complexity.
              </span>
            </h1>
            <p className="mt-5 mx-auto md:mx-0 text-base lg:text-lg leading-relaxed text-muted-foreground dark:text-zinc-200 max-w-md md:w-[40vw] text-balance md:text-pretty">
              Track rent, organize leases and handle repairs with your tenants,
              all in one workspace.
            </p>
            <div className="flex flex-col md:flex-row justify-center md:justify-start mt-7 gap-3">
              <StartLink />
              <a
                className={buttonVariants({ variant: "outline", size: "lg" })}
                href="#platform"
              >
                Explore platform <ArrowDown />
              </a>
            </div>
          </motion.div>
        </div>
        <img
          className="w-full h-56 sm:h-72 object-cover object-right md:hidden mt-8 dark:brightness-75"
          src="/cedar-heights.webp"
          alt="Limestone apartments with recessed balconies and olive trees"
        />
      </div>
      <div
        className="relative mx-auto max-w-6xl px-5 sm:px-8 -mt-10 md:-mt-[6vw] xl:-mt-24 scroll-mt-12"
        id="platform"
      >
        <PortfolioPreview />
      </div>
    </section>
  );
}

function Footer() {
  const session = useAuth((s) => s.session);
  return (
    <>
      <section className="bg-primary text-primary-foreground px-5 text-center py-16 md:py-24">
        <h2 className="mx-auto max-w-3xl text-3xl sm:text-4xl lg:text-5xl tracking-[-.04em] text-balance">
          Ready to simplify property management?
        </h2>
        <p className="my-6 text-balance opacity-80">
          Bring your properties, tenants and rent payments together.
        </p>
        <StartLink inverse />
      </section>
      <footer className="mx-auto max-w-6xl p-5 sm:px-8 pt-12">
        <div className="grid grid-cols-2 md:grid-cols-[2fr_1fr_1fr] gap-6 pb-8">
          <div className="col-span-2 md:col-span-1 [&>a]:min-h-11 [&>a]:w-fit">
            <Brand />
            <p className="sub mt-2">
              Rental management for owners and tenants.
            </p>
          </div>
          <nav aria-label="Product" className="text-sm">
            <h3 className="mb-2">Product</h3>
            {sections.map(([url, label]) => (
              <a
                key={url}
                href={url}
                className="w-fit flex items-center min-h-11 text-muted-foreground hover:text-foreground transition-colors"
              >
                {label}
              </a>
            ))}
          </nav>
          <nav aria-label="Account" className="text-sm">
            <h3 className="mb-2">Account</h3>
            {(session
              ? [
                  ["/app/profile", "My profile"],
                  ["/app/notifications", "Notifications"],
                ]
              : [
                  ["/login", "Log in"],
                  ["/signup", "Sign up"],
                  ["/forgot-password", "Forgot password?"],
                ]
            ).map(([url, label]) => (
              <Link
                key={url}
                to={url}
                className="flex min-h-11 w-fit items-center text-muted-foreground hover:text-foreground transition-colors"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="border-t pt-5 text-xs text-muted-foreground">
          © {new Date().getFullYear()} AMLAKI
        </div>
      </footer>
    </>
  );
}
export default function Home() {
  useEffect(() => {
    const hash = window.location.hash;
    if (sections.some(([href]) => href === hash))
      document.getElementById(hash.slice(1))?.scrollIntoView();
  }, []);
  return (
    <>
      <LandingNav />
      <main>
        <Hero />
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Features />
        </div>
        <Audiences />
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Workflow />
          <FAQ />
        </div>
      </main>
      <Footer />
    </>
  );
}
