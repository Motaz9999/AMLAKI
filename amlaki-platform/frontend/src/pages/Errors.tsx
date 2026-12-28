import { Component, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ErrorPage({ server = false }: { server?: boolean }) {
  return (
    <main className="min-h-[80svh] grid place-content-center p-6 text-center">
      <p className="font-mono text-sm text-muted-foreground">
        {server ? "500" : "404"}
      </p>
      <h1 className="text-2xl sm:text-3xl mt-3">
        {server ? "Something went wrong" : "Page not found"}
      </h1>
      <p className="mt-3 sub">
        {server
          ? "Try reloading the page or return to AMLAKI."
          : "This address doesn’t point to an available page."}
      </p>
      <div className="mt-6 flex justify-center flex-wrap gap-3">
        <Button asChild>
          <a href="/">
            <ArrowLeft />
            Return home
          </a>
        </Button>
        {server && (
          <Button variant="outline" onClick={() => location.reload()}>
            Reload
          </Button>
        )}
      </div>
    </main>
  );
}
export class ErrorBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <ErrorPage server /> : this.props.children;
  }
}
