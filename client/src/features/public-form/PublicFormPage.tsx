import { useMemo } from "react";
import { Formik } from "formik";
import { ArrowLeft, CheckCircle2, Send } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState, ErrorState, LoadingState } from "../../components/ui/State";
import { formsApi } from "../../lib/api";
import { useCachedQuery } from "../../lib/cache";
import { buildResponseSchema, getInitialValues, validateWithZod } from "../../lib/formValidation";
import { DynamicField } from "./DynamicField";

export const PublicFormPage = ({ slug, onBack }: { slug: string; onBack: () => void }) => {
  const queryClient = useQueryClient();
  const formQuery = useCachedQuery(`forms:${slug}`, {
    queryKey: ["forms", slug],
    queryFn: () => formsApi.getForm(slug),
    enabled: Boolean(slug),
  });
  const schema = useMemo(() => (formQuery.data ? buildResponseSchema(formQuery.data) : null), [formQuery.data]);
  const mutation = useMutation({
    mutationFn: (answers: Record<string, unknown>) => formsApi.submitResponse(slug, answers),
    onSuccess: () => {
      toast.success("Response submitted", {
        description: "Analytics and response table are now updated.",
      });
      queryClient.invalidateQueries({ queryKey: ["forms"] });
      queryClient.invalidateQueries({ queryKey: ["responses", slug] });
      queryClient.invalidateQueries({ queryKey: ["analytics", slug] });
    },
    onError: () => {
      toast.error("Submission failed", {
        description: "Please review the form values and try again.",
      });
    },
  });

  if (!slug) return <EmptyState title="No form selected" description="Choose a form from the dashboard." />;
  if (formQuery.isLoading) return <LoadingState label="Loading public form" />;
  if (formQuery.isError || !formQuery.data) return <ErrorState message="Could not load this public form." />;

  const form = formQuery.data;
  const success = mutation.isSuccess;

  return (
    <div className="animate-fade-up">
      <header className="flex flex-col gap-3 border-b border-slate-200 bg-white/80 px-6 py-5 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-950">{form.title}</h1>
          <p className="text-sm font-semibold text-slate-500">Public form - Ready for responses</p>
        </div>
        <span className="w-fit rounded-full bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-700">Live</span>
      </header>

      <div className="mx-auto max-w-2xl space-y-5 p-6">
        <Button variant="secondary" icon={<ArrowLeft className="h-4 w-4" />} onClick={onBack}>
          Back
        </Button>
        <Card className="space-y-5">
          <div>
            <p className="text-sm font-black text-slate-700">{form.description || "Fill in your details below."}</p>
          </div>

          {success ? (
            <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-5 text-emerald-800">
              <CheckCircle2 className="mb-2 h-6 w-6" />
              <p className="font-bold">Response submitted successfully.</p>
              <p className="text-sm">The analytics dashboard has been updated.</p>
            </div>
          ) : (
            <Formik
              initialValues={getInitialValues(form)}
              validate={(values) => (schema ? validateWithZod(schema, values) : {})}
              onSubmit={(values) => mutation.mutate(values)}
            >
              {(formik) => (
                <form onSubmit={formik.handleSubmit} className="space-y-4">
                  {form.fields.map((field) => (
                    <DynamicField key={field.name} field={field} formik={formik} />
                  ))}
                  {mutation.isError ? (
                    <p className="rounded-md bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                      Submission failed. Please check your answers and try again.
                    </p>
                  ) : null}
                  <Button type="submit" icon={<Send className="h-4 w-4" />} isLoading={mutation.isPending}>
                    Submit Response
                  </Button>
                </form>
              )}
            </Formik>
          )}
        </Card>
      </div>
    </div>
  );
};
