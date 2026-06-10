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
      <header className="flex flex-col gap-3 border-b border-neutral-800 bg-[#2b2c28] px-5 py-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h2 className="text-xl font-black text-white">Analytics</h2>
          <p className="text-sm font-semibold text-neutral-400">{data?.form.title || "Choose a form to inspect live metrics"}</p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:flex-row xl:w-auto">
          <div className="min-w-72">
            <FormPicker forms={forms} value={slug} onChange={onSelectSlug} />
          </div>
          <button
            type="button"
            onClick={() => analyticsQuery.refetch()}
            disabled={!slug || analyticsQuery.isFetching}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-neutral-700 px-3 text-sm font-bold text-neutral-200 transition hover:bg-neutral-800 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${analyticsQuery.isFetching ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </header>

      <div className="space-y-5 p-5">
        {!slug ? <EmptyState title="Choose a form" description="Select a form to view response trends and field insights." /> : null}
        {slug && analyticsQuery.isLoading ? <LoadingState label="Loading analytics" /> : null}

        {data && analytics ? (
          <>
            <section className="grid gap-4 lg:grid-cols-4">
              <Card className="relative overflow-hidden bg-[#22231f]">
                <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-blue-500/10" />
                <Activity className="mb-5 h-5 w-5 text-blue-300" />
                <p className="text-4xl font-black text-white">{analytics.totalResponses}</p>
                <p className="text-sm font-bold text-neutral-300">Total responses</p>
                <p className="text-xs font-bold text-lime-400">Backend generated</p>
              </Card>
              <Card className="relative overflow-hidden bg-[#22231f]">
                <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-lime-500/10" />
                <MousePointer2 className="mb-5 h-5 w-5 text-lime-300" />
                <p className="truncate text-4xl font-black text-white">{topSelect?.option || "-"}</p>
                <p className="text-sm font-bold text-neutral-300">Top selected option</p>
                <p className="text-xs font-bold text-lime-400">{topSelect ? `${topSelect.count} selections` : "No select data"}</p>
              </Card>
              <Card className="relative overflow-hidden bg-[#22231f]">
                <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-amber-500/10" />
                <Calculator className="mb-5 h-5 w-5 text-amber-300" />
                <p className="text-4xl font-black text-white">{firstAverage?.average ?? "-"}</p>
                <p className="text-sm font-bold text-neutral-300">{firstAverage?.label || "Numeric average"}</p>
                <p className="text-xs font-bold text-neutral-500">{firstAverage ? `${firstAverage.count} values` : "No number field"}</p>
              </Card>
              <Card className="relative overflow-hidden bg-[#22231f]">
                <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-purple-500/10" />
                <BarChart3 className="mb-5 h-5 w-5 text-purple-300" />
                <p className="text-4xl font-black text-white">{analytics.selectDistributions.length}</p>
                <p className="text-sm font-bold text-neutral-300">Select fields</p>
                <p className="text-xs font-bold text-neutral-500">{analytics.numberAverages.length} number fields</p>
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
                        <h3 className="text-sm font-black uppercase tracking-wide text-neutral-200">{field.label}</h3>
                        <p className="text-sm font-semibold text-neutral-500">
                          Most selected: {field.mostSelected.option} ({field.mostSelected.count})
                        </p>
                      </div>
                      <span className="rounded-full border border-neutral-700 px-3 py-1 text-xs font-black text-neutral-300">
                        Select
                      </span>
                    </div>

                    <div className="h-64 rounded-lg border border-neutral-800 bg-[#181915] p-3">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} layout="vertical" margin={{ left: 18, right: 18 }}>
                          <CartesianGrid stroke="#33342f" horizontal={false} />
                          <XAxis type="number" hide />
                          <YAxis dataKey="option" type="category" tick={{ fill: "#d4d4d4", fontSize: 12 }} width={92} />
                          <Tooltip
                            cursor={{ fill: "#242520" }}
                            contentStyle={{ background: "#242520", border: "1px solid #52524b", borderRadius: 8 }}
                          />
                          <Bar dataKey="count" radius={[0, 6, 6, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="space-y-3">
                      {chartData.map((item) => (
                        <div key={item.option} className="grid grid-cols-[110px_1fr_32px] items-center gap-3 text-sm">
                          <span className="truncate font-bold text-neutral-300">{item.option}</span>
                          <div className="h-2 overflow-hidden rounded-full bg-neutral-800">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${(item.count / max) * 100}%`, backgroundColor: item.fill }}
                            />
                          </div>
                          <span className="text-right font-black text-neutral-200">{item.count}</span>
                        </div>
                      ))}
                    </div>
                  </Card>
                );
              })}
            </section>

            <section className="grid gap-4 lg:grid-cols-2">
              {analytics.numberAverages.map((field) => (
                <Card key={field.fieldName} className="flex flex-col gap-4 bg-[#272925] sm:flex-row sm:items-center">
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-3xl font-black text-white">
                    {field.average}
                  </div>
                  <div>
                    <h3 className="text-sm font-black uppercase text-neutral-200">{field.label} Average</h3>
                    <p className="text-sm font-semibold text-neutral-400">
                      {field.count} numeric responses, average value {field.average}
                    </p>
                    <p className="text-sm font-bold text-lime-400">Calculated dynamically by Express</p>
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
