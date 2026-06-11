import { useEffect, useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState, LoadingState } from "../../components/ui/State";
import { Input } from "../../components/ui/Input";
import { useForms } from "../forms/useForms";
import { formsApi } from "../../lib/api";
import { useCachedQuery } from "../../lib/cache";

const PAGE_SIZE = 6;

const formatAnswer = (value: unknown) => {
  if (Array.isArray(value)) return value.join(", ");
  if (value === undefined || value === null || value === "") return "-";
  return String(value);
};

const formatSubmittedAt = (value: string) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));

export const ResponsesPage = ({ slug, onSelectSlug }: { slug: string; onSelectSlug: (slug: string) => void }) => {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const formsQuery = useForms();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
    setSearch("");
    setDebouncedSearch("");
  }, [slug]);

  const queryParams = useMemo(
    () => ({ page, limit: PAGE_SIZE, search: debouncedSearch }),
    [debouncedSearch, page]
  );

  const responsesQuery = useCachedQuery(`responses:${slug}:${page}:${debouncedSearch}`, {
    queryKey: ["responses", slug, queryParams],
    queryFn: () => formsApi.getResponses(slug, queryParams),
    enabled: Boolean(slug),
  });

  const forms = formsQuery.data || [];
  const data = responsesQuery.isError ? undefined : responsesQuery.data;

  useEffect(() => {
    if (!responsesQuery.isError) return;
    toast.error("Could not load responses", {
      description: "The selected form may have been deleted or the API is unavailable.",
    });
  }, [responsesQuery.isError]);

  useEffect(() => {
    if (!formsQuery.isSuccess || !slug) return;
    if (!forms.some((form) => form.slug === slug)) {
      onSelectSlug("");
    }
  }, [forms, formsQuery.isSuccess, onSelectSlug, slug]);

  useEffect(() => {
    if (slug || forms.length === 0) return;

    const latestWithResponses = [...forms]
      .filter((form) => (form.responseCount || 0) > 0)
      .sort(
        (a, b) =>
          new Date(b.latestSubmittedAt || b.updatedAt).getTime() -
          new Date(a.latestSubmittedAt || a.updatedAt).getTime()
      )[0];
    const fallback = forms[0];

    onSelectSlug((latestWithResponses || fallback).slug);
  }, [forms, onSelectSlug, slug]);

  const countForForm = (formSlug: string, fallback = 0) =>
    data?.form.slug === formSlug ? data.pagination.total : fallback;

  const exportCsv = async () => {
    if (!slug) return;
    const blob = await formsApi.exportResponses(slug, debouncedSearch);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${data?.form.slug || slug}-responses.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="animate-fade-up">
      <header className="flex flex-col gap-3 border-b border-slate-200 bg-white/80 px-6 py-5 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-950">Responses</h2>
          <p className="text-sm font-semibold text-slate-500">
            {data?.form.title || "Select a form"} {data ? `- ${data.pagination.total} entries` : ""}
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <div className="relative min-w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search responses..."
              className="pl-9"
            />
          </div>
          <Button variant="secondary" icon={<Download className="h-4 w-4" />} onClick={exportCsv} disabled={!data?.pagination.total}>
            Export
          </Button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl p-6">
        <div className="mb-4 flex gap-3 overflow-x-auto border-b border-slate-200">
          {forms.map((form) => (
            <button
              key={form._id}
              type="button"
              onClick={() => onSelectSlug(form.slug)}
              className={`shrink-0 border-b-2 px-3 pb-2 text-sm font-black transition ${
                slug === form.slug ? "border-sky-700 text-sky-800" : "border-transparent text-slate-500 hover:text-slate-950"
              }`}
            >
              {form.title} ({countForForm(form.slug, form.responseCount || 0)})
            </button>
          ))}
        </div>

        {!slug ? <EmptyState title="Choose a form" description="Select a form to inspect submitted responses." /> : null}
        {slug && responsesQuery.isLoading ? <LoadingState label="Loading responses" /> : null}
        {data && data.responses.length === 0 ? (
          <EmptyState title="No responses found" description="Try a different search term or collect more submissions." />
        ) : null}
        {data && data.responses.length > 0 ? (
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="whitespace-nowrap px-4 py-3 text-left font-black text-slate-600">Submitted</th>
                    {data.form.fields.map((field) => (
                      <th key={field.name} className="whitespace-nowrap px-4 py-3 text-left font-black text-slate-600">
                        {field.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {data.responses.map((response) => (
                    <tr key={response._id} className="transition hover:bg-sky-50/50">
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-500">
                        {formatSubmittedAt(response.submittedAt)}
                      </td>
                      {data.form.fields.map((field) => (
                        <td key={field.name} className="max-w-72 px-4 py-3 font-bold text-slate-800">
                          {field.type === "select" ? (
                            <span className="rounded-full bg-sky-100 px-3 py-1 text-xs text-sky-800">
                              {formatAnswer(response.answers[field.name])}
                            </span>
                          ) : (
                            formatAnswer(response.answers[field.name])
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600 sm:flex-row sm:items-center sm:justify-between">
              <span>
                Showing page {data.pagination.page} of {data.pagination.totalPages} ({data.pagination.total} total)
              </span>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!data.pagination.hasPreviousPage}
                  onClick={() => setPage((current) => Math.max(current - 1, 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!data.pagination.hasNextPage}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </Card>
        ) : null}
      </div>
    </div>
  );
};
