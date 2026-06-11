import type { FormikProps } from "formik";
import { FieldShell, Input, Select, Textarea } from "../../components/ui/Input";
import type { FormField } from "../../types/form";

export const DynamicField = ({
  field,
  formik,
}: {
  field: FormField;
  formik: FormikProps<Record<string, unknown>>;
}) => {
  const error = formik.touched[field.name] ? (formik.errors[field.name] as string | undefined) : undefined;
  const value = formik.values[field.name];

  if (field.type === "select" && field.multiple) {
    return (
      <FieldShell label={field.label} error={error}>
        <div className="grid gap-2 sm:grid-cols-2">
          {field.options.map((option) => {
            const values = Array.isArray(value) ? value : [];
            const checked = values.includes(option);
            return (
              <label
                key={option}
                className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm transition ${
                  checked ? "border-sky-300 bg-sky-50 text-sky-800" : "border-slate-200 bg-white text-slate-700"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => {
                    const next = checked ? values.filter((item) => item !== option) : [...values, option];
                    formik.setFieldValue(field.name, next);
                  }}
                  onBlur={() => formik.setFieldTouched(field.name, true)}
                />
                {option}
              </label>
            );
          })}
        </div>
      </FieldShell>
    );
  }

  if (field.type === "select") {
    return (
      <FieldShell label={field.label} error={error}>
        <Select
          name={field.name}
          value={String(value || "")}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
        >
          <option value="">Select {field.label}</option>
          {field.options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </Select>
      </FieldShell>
    );
  }

  if (field.name.toLowerCase().includes("feedback")) {
    return (
      <FieldShell label={field.label} error={error}>
        <Textarea
          name={field.name}
          value={String(value || "")}
          placeholder={field.placeholder}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
        />
      </FieldShell>
    );
  }

  return (
    <FieldShell label={field.label} error={error}>
      <Input
        name={field.name}
        type={field.type === "number" ? "number" : "text"}
        value={String(value || "")}
        placeholder={field.placeholder}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
      />
    </FieldShell>
  );
};
