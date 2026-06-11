import { useEffect } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Activity, BarChart3, Calculator, MousePointer2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Card } from "../../components/ui/Card";
import { EmptyState, LoadingState } from "../../components/ui/State";
import { FormPicker } from "../forms/FormPicker";
import { useForms } from "../forms/useForms";
import { formsApi } from "../../lib/api";
import { useCachedQuery } from "../../lib/cache";

const palette = ["#60a5fa", "#84cc16", "#f59e0b", "#f43f5e", "#a78bfa", "#22d3ee"];

export const AnalyticsPage = ({ slug, onSelectSlug }: { slug: string; onSelectSlug: (slug: string) => void }) => {
  const formsQuery = useForms();
  const analyticsQuery = useCachedQuery(`analytics:${slug}`, {
    queryKey: ["analytics", slug],
    queryFn: () => formsApi.getAnalytics(slug),
    enabled: Boolean(slug),
  });

  const forms = formsQuery.data || [];
  const data = analyticsQuery.isError ? undefined : analyticsQuery.data;
  const analytics = data?.analytics;
  const firstAverage = analytics?.numberAverages[0];
  const topSelect = analytics?.selectDistributions
    .flatMap((field) => field.distribution.map((item) => ({ ...item, label: field.label })))
    .sort((a, b) => b.count - a.count)[0];

  useEffect(() => {
    if (!analyticsQuery.isError) return;
    toast.error("Could not load analytics", {
      description: "The selected form may have been deleted or the API is unavailable.",
    });
  }, [analyticsQuery.isError]);

  useEffect(() => {
    if (!formsQuery.isSuccess || !slug) return;
    if (!forms.some((form) => form.slug === slug)) {
      onSelectSlug("");
    }
  }, [forms, formsQuery.isSuccess, onSelectSlug, slug]);

  return (
    <div className="animate-fade-up">
      <header className="flex flex-col gap-3 border-b border-slate-200 bg-white/80 px-6 py-5 backdrop-blur xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-950">Analytics</h2>
          <p className="text-sm font-semibold text-slate-500">{data?.form.title || "Choose a form to inspect live metrics"}</p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:flex-row xl:w-auto">
          <div className="min-w-72">
            <FormPicker forms={forms} value={slug} onChange={onSelectSlug} />
          </div>
          <button
            type="button"
            onClick={() => analyticsQuery.refetch()}
            disabled={!slug || analyticsQuery.isFetching}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${analyticsQuery.isFetching ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-5 p-6">
        {!slug ? <EmptyState title="Choose a form" description="Select a form to view response trends and field insights." /> : null}
        {slug && analyticsQuery.isLoading ? <LoadingState label="Loading analytics" /> : null}

        {data && analytics ? (
          <>
            <section className="grid gap-4 lg:grid-cols-4">
              <Card className="relative overflow-hidden border-sky-100 bg-sky-50/70">
                <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-sky-200/50" />
                <Activity className="mb-5 h-5 w-5 text-sky-700" />
                <p className="text-4xl font-black text-slate-950">{analytics.totalResponses}</p>
                <p className="text-sm font-bold text-slate-700">Total responses</p>
                <p className="text-xs font-bold text-sky-700">Backend generated</p>
              </Card>
              <Card className="relative overflow-hidden border-emerald-100 bg-emerald-50/70">
                <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-emerald-200/50" />
                <MousePointer2 className="mb-5 h-5 w-5 text-emerald-700" />
                <p className="truncate text-4xl font-black text-slate-950">{topSelect?.option || "-"}</p>
                <p className="text-sm font-bold text-slate-700">Top selected option</p>
                <p className="text-xs font-bold text-emerald-700">{topSelect ? `${topSelect.count} selections` : "No select data"}</p>
              </Card>
              <Card className="relative overflow-hidden border-amber-100 bg-amber-50/70">
                <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-amber-200/50" />
                <Calculator className="mb-5 h-5 w-5 text-amber-700" />
                <p className="text-4xl font-black text-slate-950">{firstAverage?.average ?? "-"}</p>
                <p className="text-sm font-bold text-slate-700">{firstAverage?.label || "Numeric average"}</p>
                <p className="text-xs font-bold text-slate-500">{firstAverage ? `${firstAverage.count} values` : "No number field"}</p>
              </Card>
              <Card className="relative overflow-hidden border-violet-100 bg-violet-50/70">
                <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-violet-200/50" />
                <BarChart3 className="mb-5 h-5 w-5 text-violet-700" />
                <p className="text-4xl font-black text-slate-950">{analytics.selectDistributions.length}</p>
                <p className="text-sm font-bold text-slate-700">Select fields</p>
                <p className="text-xs font-bold text-slate-500">{analytics.numberAverages.length} number fields</p>
              </Card>
            </section>

            {analytics.totalResponses === 0 ? (
              <EmptyState title="No analytics yet" description="Analytics appear after users submit the public form." />
            ) : null}

            <section className="grid gap-4 xl:grid-cols-2">
              {analytics.selectDistributions.map((field, fieldIndex) => {
                const max = Math.max(...field.distribution.map((item) => item.count), 1);
                const chartData = field.distribution.map((item, index) => ({
                  ...item,
                  fill: palette[(fieldIndex + index) % palette.length],
                }));

                return (
                  <Card key={field.fieldName} className="space-y-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-black uppercase tracking-wide text-slate-800">{field.label}</h3>
                        <p className="text-sm font-semibold text-slate-500">
                          Most selected: {field.mostSelected.option} ({field.mostSelected.count})
                        </p>
                      </div>
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-black text-slate-600">
                        Select
                      </span>
                    </div>

                    <div className="h-64 rounded-lg border border-slate-200 bg-slate-50 p-3">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} layout="vertical" margin={{ left: 18, right: 18 }}>
                          <CartesianGrid stroke="#e2e8f0" horizontal={false} />
                          <XAxis type="number" hide />
                          <YAxis dataKey="option" type="category" tick={{ fill: "#475569", fontSize: 12 }} width={92} />
                          <Tooltip
                            cursor={{ fill: "#e0f2fe" }}
                            contentStyle={{ background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: 8 }}
                          />
                          <Bar dataKey="count" radius={[0, 6, 6, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="space-y-3">
                      {chartData.map((item) => (
                        <div key={item.option} className="grid grid-cols-[110px_1fr_32px] items-center gap-3 text-sm">
                          <span className="truncate font-bold text-slate-600">{item.option}</span>
                          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${(item.count / max) * 100}%`, backgroundColor: item.fill }}
                            />
                          </div>
                          <span className="text-right font-black text-slate-700">{item.count}</span>
                        </div>
                      ))}
                    </div>
                  </Card>
                );
              })}
            </section>

            <section className="grid gap-4 lg:grid-cols-2">
              {analytics.numberAverages.map((field) => (
                <Card key={field.fieldName} className="flex flex-col gap-4 border-amber-100 bg-amber-50/60 sm:flex-row sm:items-center">
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-3xl font-black text-amber-800">
                    {field.average}
                  </div>
                  <div>
                    <h3 className="text-sm font-black uppercase text-slate-800">{field.label} Average</h3>
                    <p className="text-sm font-semibold text-slate-600">
                      {field.count} numeric responses, average value {field.average}
                    </p>
                    <p className="text-sm font-bold text-emerald-700">Calculated dynamically by Express</p>
                  </div>
                </Card>
              ))}
            </section>
          </>
        ) : null}
      </div>
    </div>
  );
};
