import { lazy, Suspense, useEffect, useState } from "react";
import { AppShell } from "../components/layout/AppShell";
import { LoadingState } from "../components/ui/State";

const Dashboard = lazy(() => import("../features/dashboard/Dashboard").then((module) => ({ default: module.Dashboard })));
const FormBuilder = lazy(() => import("../features/builder/FormBuilder").then((module) => ({ default: module.FormBuilder })));
const PublicFormPage = lazy(() =>
  import("../features/public-form/PublicFormPage").then((module) => ({ default: module.PublicFormPage }))
);
const ResponsesPage = lazy(() =>
  import("../features/responses/ResponsesPage").then((module) => ({ default: module.ResponsesPage }))
);
const AnalyticsPage = lazy(() =>
  import("../features/analytics/AnalyticsPage").then((module) => ({ default: module.AnalyticsPage }))
);

export type View = "dashboard" | "builder" | "public" | "responses" | "analytics";

const getRouteState = () => {
  const [, page, slug] = window.location.pathname.split("/");
  if (page === "builder") return { view: "builder" as View, slug: "" };
  if (page === "responses") return { view: "responses" as View, slug: slug || "" };
  if (page === "analytics") return { view: "analytics" as View, slug: slug || "" };
  if (page === "forms") return { view: "public" as View, slug: slug || "" };
  return { view: "dashboard" as View, slug: "" };
};

const pathFor = (view: View, slug = "") => {
  if (view === "builder") return "/builder";
  if (view === "responses") return slug ? `/responses/${slug}` : "/responses";
  if (view === "analytics") return slug ? `/analytics/${slug}` : "/analytics";
  if (view === "public") return slug ? `/forms/${slug}` : "/forms";
  return "/";
};

export const App = () => {
  const initialRoute = getRouteState();
  const [view, setViewState] = useState<View>(initialRoute.view);
  const [selectedSlug, setSelectedSlugState] = useState(initialRoute.slug);
  const directPublicPage = initialRoute.view === "public" && Boolean(initialRoute.slug);

  useEffect(() => {
    const onPopState = () => {
      const route = getRouteState();
      setViewState(route.view);
      setSelectedSlugState(route.slug);
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const setRoute = (nextView: View, nextSlug = selectedSlug, replace = false) => {
    setViewState(nextView);
    setSelectedSlugState(nextSlug);
    const nextPath = pathFor(nextView, nextSlug);
    if (window.location.pathname !== nextPath) {
      window.history[replace ? "replaceState" : "pushState"](null, "", nextPath);
    }
  };

  const setSelectedSlug = (slug: string) => {
    setSelectedSlugState(slug);
    if (view === "responses" || view === "analytics" || view === "public") {
      setRoute(view, slug, true);
    }
  };

  if (directPublicPage && view === "public") {
    return (
      <Suspense fallback={<LoadingState label="Loading form" />}>
        <PublicFormPage slug={selectedSlug} onBack={() => setRoute("dashboard", "")} />
      </Suspense>
    );
  }

  return (
    <AppShell activeView={view} onNavigate={(nextView) => setRoute(nextView, selectedSlug)}>
      <Suspense fallback={<LoadingState label="Loading page" />}>
        {view === "dashboard" ? (
          <Dashboard
            selectedSlug={selectedSlug}
            onSelectSlug={setSelectedSlug}
            onOpenBuilder={() => setRoute("builder", selectedSlug)}
            onOpenResponses={(slug) => setRoute("responses", slug)}
            onOpenAnalytics={(slug) => setRoute("analytics", slug)}
            onOpenPublic={(slug) => {
              setRoute("public", slug);
            }}
          />
        ) : null}
        {view === "builder" ? (
          <FormBuilder
            onCreated={(slug) => {
              setRoute("dashboard", slug);
            }}
          />
        ) : null}
        {view === "responses" ? <ResponsesPage slug={selectedSlug} onSelectSlug={setSelectedSlug} /> : null}
        {view === "analytics" ? <AnalyticsPage slug={selectedSlug} onSelectSlug={setSelectedSlug} /> : null}
        {view === "public" ? <PublicFormPage slug={selectedSlug} onBack={() => setRoute("dashboard", "")} /> : null}
      </Suspense>
    </AppShell>
  );
};
