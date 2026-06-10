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
      <header className="flex flex-col gap-3 border-b border-neutral-800 bg-[#2b2c28] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-black text-white">All forms</h1>
          <p className="text-sm font-semibold text-neutral-400">
            {forms.length} forms · {totalResponses} total responses
          </p>
        </div>
        <Button variant="secondary" icon={<FilePlus2 className="h-4 w-4" />} onClick={onOpenBuilder}>
          New form
        </Button>
      </header>

      <div className="space-y-5 p-5">
        <section className="grid gap-3 md:grid-cols-3">
          <Card className="bg-[#242520]">
            <p className="text-3xl font-black text-white">{forms.length}</p>
            <p className="text-sm font-bold text-neutral-300">Active forms</p>
            <p className="text-xs font-bold text-lime-400">All published</p>
          </Card>
          <Card className="bg-[#242520]">
            <p className="text-3xl font-black text-white">{totalResponses}</p>
            <p className="text-sm font-bold text-neutral-300">Total responses</p>
            <p className="text-xs font-bold text-lime-400">Live</p>
          </Card>
          <Card className="bg-[#242520]">
            <p className="text-3xl font-black text-white">{average}</p>
            <p className="text-sm font-bold text-neutral-300">Avg per form</p>
            <p className="text-xs font-bold text-neutral-500">Dynamic count</p>
          </Card>
        </section>

        {forms.length === 0 ? (
          <EmptyState title="No forms yet" description="Create your first reusable form schema from the builder." />
        ) : (
          <section className="space-y-2">
            {forms.map((form) => {
              const shareUrl = `${window.location.origin}/forms/${form.slug}`;
              return (
                <article
                  key={form._id}
                  className="flex flex-col gap-3 rounded-lg border border-neutral-700 bg-[#2d2e2a] px-4 py-3 transition hover:border-neutral-500 hover:bg-[#333530] sm:flex-row sm:items-center sm:justify-between"
                >
                  <button
                    type="button"
                    className="min-w-0 text-left"
                    onClick={() => {
                      onSelectSlug(form.slug);
                      onOpenPublic(form.slug);
                    }}
                  >
                    <h2 className="truncate text-base font-black text-white">{form.title}</h2>
                    <p className="text-sm font-semibold text-neutral-400">
                      {form.fields.length} fields · {Array.from(new Set(form.fields.map((field) => field.type))).join(", ")}
                    </p>
                  </button>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-neutral-600 px-3 py-1 text-xs font-black text-neutral-200">
                      {form.responseCount || 0} responses
                    </span>
                    <button
                      type="button"
                      className="rounded-md p-2 text-neutral-300 transition hover:bg-neutral-700 hover:text-white"
                      onClick={() => {
                        onOpenAnalytics(form.slug);
                      }}
                      title="Open analytics"
                    >
                      <BarChart3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className="rounded-md p-2 text-neutral-300 transition hover:bg-neutral-700 hover:text-white"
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
                      className="rounded-md p-2 text-neutral-300 transition hover:bg-neutral-700 hover:text-white"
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
