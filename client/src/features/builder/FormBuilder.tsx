import { FieldArray, Formik } from "formik";
import { GripVertical, Plus, Save, Trash2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { useState } from "react";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { FieldShell, Input, Select, Textarea } from "../../components/ui/Input";
import { formsApi, type CreateFormPayload } from "../../lib/api";
import { createFieldName, validateWithZod } from "../../lib/formValidation";

const builderSchema = z.object({
  title: z.string().trim().min(3, "Title needs at least 3 characters."),
  description: z.string().trim(),
  fields: z
    .array(
      z
        .object({
          label: z.string().trim().min(2, "Label is required."),
          name: z.string().trim().regex(/^[a-zA-Z][a-zA-Z0-9_]*$/, "Use a JS-safe field key."),
          type: z.enum(["text", "number", "select"]),
          required: z.boolean(),
          multiple: z.boolean(),
          placeholder: z.string().optional(),
          optionsText: z.string(),
        })
        .superRefine((field, ctx) => {
          const options = field.optionsText
            .split(",")
            .map((option) => option.trim())
            .filter(Boolean);
          if (field.type === "select" && options.length < 2) {
            ctx.addIssue({
              code: "custom",
              path: ["optionsText"],
              message: "Add at least two comma-separated options.",
            });
          }
        })
    )
    .min(1, "Add at least one field."),
});

type BuilderValues = z.infer<typeof builderSchema>;

const emptyField = {
  label: "",
  name: "",
  type: "text" as const,
  required: true,
  multiple: false,
  placeholder: "",
  optionsText: "",
};

const initialValues: BuilderValues = {
  title: "",
  description: "",
  fields: [],
};

const toPayload = (values: BuilderValues): CreateFormPayload => ({
  title: values.title,
  description: values.description,
  fields: values.fields.map((field) => ({
    label: field.label,
    name: field.name,
    type: field.type,
    required: field.required,
    multiple: field.type === "select" ? field.multiple : false,
    placeholder: field.placeholder,
    options:
      field.type === "select"
        ? field.optionsText
            .split(",")
            .map((option) => option.trim())
            .filter(Boolean)
        : [],
  })),
});

const flattenErrors = (errors: Record<string, unknown>) => {
  const flattened: Record<string, string> = {};
  Object.entries(errors).forEach(([key, value]) => {
    if (typeof value === "string") flattened[key] = value;
    if (Array.isArray(value)) {
      value.forEach((item, index) => {
        if (item && typeof item === "object") {
          Object.entries(item).forEach(([fieldKey, message]) => {
            if (typeof message === "string") flattened[`fields.${index}.${fieldKey}`] = message;
          });
        }
      });
    }
  });
  return flattened;
};

const typePill = {
  text: "bg-amber-100 text-amber-700",
  number: "bg-emerald-100 text-emerald-700",
  select: "bg-sky-100 text-sky-700",
};

export const FormBuilder = ({ onCreated }: { onCreated: (slug: string) => void }) => {
  const queryClient = useQueryClient();
  const [showPreview, setShowPreview] = useState(false);
  const mutation = useMutation({
    mutationFn: formsApi.createForm,
    onSuccess: (form) => {
      toast.success("Form created", {
        description: "A shareable public link is ready.",
      });
      queryClient.invalidateQueries({ queryKey: ["forms"] });
      onCreated(form.slug);
    },
    onError: (error: unknown) => {
      const message =
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof (error as { response?: { data?: { message?: string } } }).response?.data?.message === "string"
          ? (error as { response: { data: { message: string } } }).response.data.message
          : "Check your fields and backend connection.";

      toast.error("Could not create form", {
        description: message,
      });
    },
  });

  return (
    <div className="animate-fade-up">
      <header className="flex flex-col gap-3 border-b border-slate-200 bg-white/80 px-6 py-5 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-950">Form builder</h2>
          <p className="text-sm font-semibold text-slate-500">Add fields and save to generate a shareable link</p>
        </div>
      </header>

      <Formik
        initialValues={initialValues}
        validate={(values) => flattenErrors(validateWithZod(builderSchema, values))}
        onSubmit={(values) => mutation.mutate(toPayload(values))}
      >
        {(formik) => (
          <form id="form-builder" onSubmit={formik.handleSubmit} className="mx-auto max-w-5xl space-y-4 p-6">
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setShowPreview((current) => !current)}>
                {showPreview ? "Hide preview" : "Preview"}
              </Button>
              <Button
                type="submit"
                icon={<Save className="h-4 w-4" />}
                isLoading={mutation.isPending}
                onClick={() => {
                  const errors = flattenErrors(validateWithZod(builderSchema, formik.values));
                  if (Object.keys(errors).length > 0) {
                    toast.error("Form is not ready to save", {
                      description: Object.values(errors)[0],
                    });
                  }
                }}
              >
                Save form
              </Button>
            </div>

            {showPreview ? (
              <Card className="space-y-4 border-sky-200 bg-sky-50/60">
                <div>
                  <p className="text-xs font-black uppercase tracking-wide text-sky-700">Live preview</p>
                  <h3 className="mt-1 text-xl font-black text-slate-950">{formik.values.title || "Untitled form"}</h3>
                  <p className="text-sm font-semibold text-slate-500">
                    {formik.values.description || "Your form description will appear here."}
                  </p>
                </div>
                {formik.values.fields.length === 0 ? (
                  <p className="rounded-md border border-dashed border-slate-300 bg-white/70 px-4 py-6 text-center text-sm font-semibold text-slate-500">
                    Add at least one field to preview the public form.
                  </p>
                ) : (
                  <div className="grid gap-3">
                    {formik.values.fields.map((field, index) => (
                      <label key={`${field.name}-${index}`} className="space-y-2">
                        <span className="text-sm font-bold text-slate-700">
                          {field.label || `Field ${index + 1}`} {field.required ? <span className="text-rose-500">*</span> : null}
                        </span>
                        {field.type === "select" ? (
                          <Select disabled value="">
                            <option>{field.optionsText || "Select an option"}</option>
                          </Select>
                        ) : (
                          <Input disabled type={field.type === "number" ? "number" : "text"} placeholder={field.placeholder} />
                        )}
                      </label>
                    ))}
                  </div>
                )}
              </Card>
            ) : null}

            <Card className="grid gap-4">
              <FieldShell label="Form title" error={formik.touched.title ? formik.errors.title : undefined}>
                <Input
                  name="title"
                  value={formik.values.title}
                  placeholder="Job application form"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </FieldShell>
              <FieldShell label="Description" error={formik.touched.description ? formik.errors.description : undefined}>
                <Textarea
                  name="description"
                  value={formik.values.description}
                  placeholder="Fill in your details to apply for a position"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </FieldShell>
            </Card>

            <FieldArray name="fields">
              {(helpers) => (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-black uppercase text-slate-500">Fields</h3>
                    <Button
                      type="button"
                      variant="secondary"
                      icon={<Plus className="h-4 w-4" />}
                      onClick={() => helpers.push({ ...emptyField })}
                    >
                      Add Field
                    </Button>
                  </div>

                  {formik.values.fields.map((field, index) => {
                    const prefix = `fields.${index}`;
                    const errorFor = (key: string) =>
                      (formik.errors as Record<string, string>)[`${prefix}.${key}`] ||
                      ((formik.touched.fields as unknown[] | undefined)?.[index] ? undefined : undefined);

                    return (
                      <Card key={index} className="space-y-4">
                        <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                          <div className="flex min-w-0 items-center gap-3">
                            <span className={`rounded-full px-3 py-1 text-xs font-black ${typePill[field.type]}`}>
                              {field.type}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-black text-slate-950">{field.label || `Field ${index + 1}`}</p>
                              <p className="truncate text-xs font-semibold text-slate-500">
                                {field.required ? "Required" : "Optional"}
                                {field.type === "number" ? " - numeric" : ""}
                                {field.type === "select" ? ` - Options: ${field.optionsText || "none"}` : ""}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <GripVertical className="h-4 w-4 text-slate-400" />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            icon={<Trash2 className="h-4 w-4" />}
                            onClick={() => helpers.remove(index)}
                            title="Remove field"
                          />
                          </div>
                        </div>
                        <div className="grid gap-4 md:grid-cols-3">
                          <FieldShell label="Label" error={errorFor("label")}>
                            <Input
                              name={`${prefix}.label`}
                              value={field.label}
                              placeholder="Full name"
                              onChange={(event) => {
                                formik.handleChange(event);
                                if (!field.name) {
                                  formik.setFieldValue(`${prefix}.name`, createFieldName(event.target.value));
                                }
                              }}
                              onBlur={formik.handleBlur}
                            />
                          </FieldShell>
                          <FieldShell label="Field key" error={errorFor("name")}>
                            <Input
                              name={`${prefix}.name`}
                              value={field.name}
                              placeholder="fullName"
                              onChange={formik.handleChange}
                              onBlur={formik.handleBlur}
                            />
                          </FieldShell>
                          <FieldShell label="Type" error={errorFor("type")}>
                            <Select name={`${prefix}.type`} value={field.type} onChange={formik.handleChange}>
                              <option value="text">Text</option>
                              <option value="number">Number</option>
                              <option value="select">Select</option>
                            </Select>
                          </FieldShell>
                          <FieldShell label="Placeholder" error={errorFor("placeholder")}>
                            <Input
                              name={`${prefix}.placeholder`}
                              value={field.placeholder}
                              placeholder="Enter full name"
                              onChange={formik.handleChange}
                              onBlur={formik.handleBlur}
                            />
                          </FieldShell>
                          {field.type === "select" ? (
                            <FieldShell label="Options" error={errorFor("optionsText")}>
                              <Input
                                name={`${prefix}.optionsText`}
                                value={field.optionsText}
                                placeholder="Standard, VIP, Student"
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                              />
                            </FieldShell>
                          ) : null}
                          <div className="flex flex-wrap items-end gap-4 pb-2">
                            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                              <input
                                type="checkbox"
                                name={`${prefix}.required`}
                                checked={field.required}
                                onChange={formik.handleChange}
                              />
                              Required
                            </label>
                            {field.type === "select" ? (
                              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                                <input
                                  type="checkbox"
                                  name={`${prefix}.multiple`}
                                  checked={field.multiple}
                                  onChange={formik.handleChange}
                                />
                                Multi-select
                              </label>
                            ) : null}
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                  {formik.values.fields.length === 0 ? (
                    <Card className="border-dashed text-center">
                      <p className="text-sm font-semibold text-slate-500">
                        No fields in this draft. Add a text, number, or select field before saving.
                      </p>
                    </Card>
                  ) : null}
                </div>
              )}
            </FieldArray>

            {mutation.isError ? (
              <p className="rounded-md bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                Could not save the form. Check field keys and API validation.
              </p>
            ) : null}

          </form>
        )}
      </Formik>
    </div>
  );
};
