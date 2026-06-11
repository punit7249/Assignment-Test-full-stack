import { BarChart3, Copy, ExternalLink, FilePlus2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState, ErrorState, LoadingState } from "../../components/ui/State";
import { useForms } from "../forms/useForms";

export const Dashboard = ({
  onSelectSlug,
  onOpenBuilder,
  onOpenResponses,
  onOpenAnalytics,
  onOpenPublic,
}: {
  selectedSlug: string;
  onSelectSlug: (slug: string) => void;
  onOpenBuilder: () => void;
  onOpenResponses: (slug: string) => void;
  onOpenAnalytics: (slug: string) => void;
  onOpenPublic: (slug: string) => void;
}) => {
  const formsQuery = useForms();
  const forms = formsQuery.data || [];
  const totalResponses = forms.reduce((sum, form) => sum + (form.responseCount || 0), 0);
  const average = forms.length ? (totalResponses / forms.length).toFixed(1) : "0";

  if (formsQuery.isLoading) return <LoadingState label="Loading forms" />;
  if (formsQuery.isError) return <ErrorState message="Could not load forms. Check the API and MongoDB connection." />;

  return (
    <div className="animate-fade-up">
      <header className="flex flex-col gap-3 border-b border-slate-200 bg-white/80 px-6 py-5 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-950">All forms</h1>
          <p className="text-sm font-semibold text-slate-500">
            {forms.length} forms - {totalResponses} total responses
          </p>
        </div>
        <Button variant="secondary" icon={<FilePlus2 className="h-4 w-4" />} onClick={onOpenBuilder}>
          New form
        </Button>
      </header>

      <div className="mx-auto max-w-7xl space-y-5 p-6">
        <section className="grid gap-3 md:grid-cols-3">
          <Card className="border-sky-100 bg-sky-50/70">
            <p className="text-3xl font-black text-slate-950">{forms.length}</p>
            <p className="text-sm font-bold text-slate-700">Active forms</p>
            <p className="text-xs font-bold text-sky-700">All published</p>
          </Card>
          <Card className="border-emerald-100 bg-emerald-50/70">
            <p className="text-3xl font-black text-slate-950">{totalResponses}</p>
            <p className="text-sm font-bold text-slate-700">Total responses</p>
            <p className="text-xs font-bold text-emerald-700">Live</p>
          </Card>
          <Card className="border-amber-100 bg-amber-50/70">
            <p className="text-3xl font-black text-slate-950">{average}</p>
            <p className="text-sm font-bold text-slate-700">Avg per form</p>
            <p className="text-xs font-bold text-amber-700">Dynamic count</p>
          </Card>
        </section>

        {forms.length === 0 ? (
          <EmptyState title="No forms yet" description="Create your first reusable form schema from the builder." />
        ) : (
          <section className="grid gap-3 xl:grid-cols-2">
            {forms.map((form) => {
              const shareUrl = `${window.location.origin}/forms/${form.slug}`;
              return (
                <article
                  key={form._id}
                  className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm shadow-slate-200/70 transition hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-md hover:shadow-slate-200 sm:flex-row sm:items-center sm:justify-between"
                >
                  <button
                    type="button"
                    className="min-w-0 text-left"
                    onClick={() => {
                      onSelectSlug(form.slug);
                      onOpenPublic(form.slug);
                    }}
                  >
                    <h2 className="truncate text-base font-black text-slate-950">{form.title}</h2>
                    <p className="text-sm font-semibold text-slate-500">
                      {form.fields.length} fields - {Array.from(new Set(form.fields.map((field) => field.type))).join(", ")}
                    </p>
                  </button>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-black text-slate-700">
                      {form.responseCount || 0} responses
                    </span>
                    <button
                      type="button"
                      className="rounded-md p-2 text-slate-500 transition hover:bg-sky-50 hover:text-sky-700"
                      onClick={() => {
                        onOpenAnalytics(form.slug);
                      }}
                      title="Open analytics"
                    >
                      <BarChart3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className="rounded-md p-2 text-slate-500 transition hover:bg-sky-50 hover:text-sky-700"
                      onClick={() => {
                        navigator.clipboard.writeText(shareUrl);
                        toast.success("Share link copied");
                      }}
                      title="Copy share link"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className="rounded-md p-2 text-slate-500 transition hover:bg-sky-50 hover:text-sky-700"
                      onClick={() => {
                        onOpenResponses(form.slug);
                      }}
                      title="Open responses"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </div>
  );
};
