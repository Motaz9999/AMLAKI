import "./styles/index.css";
import { StrictMode, Suspense, lazy, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, useLocation } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import {
  AuthLayout,
  Protected,
  PublicLayout,
} from "@/components/features/Layouts";
import { Skeleton } from "@/components/ui/shared";
import { ErrorBoundary, ErrorPage } from "@/pages/Errors";
import { useTheme } from "@/stores/session";

const Workspace = lazy(() => import("@/pages/workspace/Workspace"));
const Home = lazy(() => import("@/pages/Home"));
const Auth = lazy(() => import("@/pages/Auth"));
const Profile = lazy(() => import("@/pages/Profile"));
const Notifications = lazy(() => import("@/pages/Notifications"));
const client = new QueryClient({
  defaultOptions: { queries: { staleTime: 30000, retry: 1 } },
});
function App() {
  const theme = useTheme((s) => s.theme);
  const { pathname, hash } = useLocation();
  useLayoutEffect(() => {
    document.documentElement.className = theme;
  }, [theme]);
  useLayoutEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);
  return (
    <Suspense fallback={<Skeleton className="wrap mt-12" />}>
      <Routes>
        <Route index element={<Home />} />
        <Route element={<PublicLayout />}>
          <Route element={<AuthLayout />}>
            <Route path="login" element={<Auth key="login" mode="login" />} />
            <Route
              path="signup"
              element={<Auth key="signup" mode="signup" />}
            />
            <Route
              path="forgot-password"
              element={<Auth key="forgot" mode="forgot" />}
            />
          </Route>
          <Route path="500" element={<ErrorPage server />} />
          <Route path="*" element={<ErrorPage />} />
        </Route>
        <Route path="app" element={<Protected />}>
          <Route index element={<Workspace />} />
          <Route path=":role/:section?/:id?/:action?" element={<Workspace />} />
          <Route path="profile" element={<Profile />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={client}>
        <MotionConfig reducedMotion="user">
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </MotionConfig>
      </QueryClientProvider>
    </ErrorBoundary>
  </StrictMode>,
);
