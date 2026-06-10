import axios from "axios";
import type { Analytics, DynamicForm, FormResponse } from "../types/form";

export const api = axios.create({
  baseURL: "/api",
});

export type CreateFormPayload = {
  title: string;
  description: string;
  fields: {
    label: string;
    name: string;
    type: string;
    required: boolean;
    options: string[];
    multiple: boolean;
    placeholder?: string;
  }[];
};

export type ResponsesQuery = {
  page?: number;
  limit?: number;
  search?: string;
};

export type ResponsesPayload = {
  form: DynamicForm;
  responses: FormResponse[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
};

export const formsApi = {
  getForms: async () => (await api.get<DynamicForm[]>("/forms")).data,
  getForm: async (slug: string) => (await api.get<DynamicForm>(`/forms/${slug}`)).data,
  createForm: async (payload: CreateFormPayload) => (await api.post<DynamicForm>("/forms", payload)).data,
  submitResponse: async (slug: string, answers: Record<string, unknown>) =>
    (await api.post<FormResponse>(`/forms/${slug}/responses`, { answers })).data,
  getResponses: async (slug: string, params: ResponsesQuery = {}) =>
    (await api.get<ResponsesPayload>(`/forms/${slug}/responses`, { params })).data,
  exportResponses: async (slug: string, search = "") =>
    (
      await api.get<Blob>(`/forms/${slug}/responses`, {
        params: { export: "csv", search },
        responseType: "blob",
      })
    ).data,
  getAnalytics: async (slug: string) =>
    (await api.get<{ form: DynamicForm; analytics: Analytics }>(`/forms/${slug}/analytics`)).data,
};
