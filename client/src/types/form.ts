export type FieldType = "text" | "number" | "select";

export type FormField = {
  label: string;
  name: string;
  type: FieldType;
  required: boolean;
  options: string[];
  multiple: boolean;
  placeholder?: string;
};

export type DynamicForm = {
  _id: string;
  title: string;
  description: string;
  slug: string;
  fields: FormField[];
  createdAt: string;
  updatedAt: string;
  responseCount?: number;
  latestSubmittedAt?: string | null;
};

export type FormResponse = {
  _id: string;
  form: string;
  answers: Record<string, string | number | string[]>;
  submittedAt: string;
};

export type SelectDistribution = {
  fieldName: string;
  label: string;
  distribution: { option: string; count: number }[];
  mostSelected: { option: string; count: number };
};

export type NumberAverage = {
  fieldName: string;
  label: string;
  average: number;
  count: number;
};

export type Analytics = {
  totalResponses: number;
  selectDistributions: SelectDistribution[];
  numberAverages: NumberAverage[];
};
