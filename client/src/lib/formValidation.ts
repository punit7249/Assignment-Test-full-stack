import { z } from "zod";
import type { DynamicForm, FormField } from "../types/form";

export const createFieldName = (label: string) =>
  label
    .trim()
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, char: string) => char.toUpperCase())
    .replace(/[^a-zA-Z0-9]/g, "")
    .replace(/^./, (char) => char.toLowerCase());

export const fieldInitialValue = (field: FormField) => {
  if (field.type === "select" && field.multiple) return [];
  return "";
};

export const getInitialValues = (form: DynamicForm) =>
  form.fields.reduce<Record<string, unknown>>((values, field) => {
    values[field.name] = fieldInitialValue(field);
    return values;
  }, {});

export const buildResponseSchema = (form: DynamicForm) => {
  const shape = form.fields.reduce<Record<string, z.ZodType>>((fields, field) => {
    let schema: z.ZodType;

    if (field.type === "number") {
      schema = z.coerce.number({ error: `${field.label} must be a number.` });
    } else if (field.type === "select" && field.multiple) {
      schema = z.array(z.enum(field.options as [string, ...string[]])).min(1, `${field.label} is required.`);
    } else if (field.type === "select") {
      schema = z.enum(field.options as [string, ...string[]], {
        error: `${field.label} must be one of the available options.`,
      });
    } else {
      schema = z.string().trim();
    }

    if (field.required) {
      if (field.type === "text") {
        schema = (schema as z.ZodString).min(1, `${field.label} is required.`);
      }
    } else {
      schema = schema.optional();
    }

    fields[field.name] = schema;
    return fields;
  }, {});

  return z.object(shape);
};

export const validateWithZod = <T extends Record<string, unknown>>(schema: z.ZodType, values: T) => {
  const result = schema.safeParse(values);
  if (result.success) return {};

  return result.error.issues.reduce<Record<string, string>>((errors, issue) => {
    const key = issue.path.map(String).join(".");
    errors[key] = issue.message;
    return errors;
  }, {});
};
