import { Select } from "../../components/ui/Input";
import type { DynamicForm } from "../../types/form";

export const FormPicker = ({
  forms,
  value,
  onChange,
}: {
  forms: DynamicForm[];
  value: string;
  onChange: (slug: string) => void;
}) => (
  <Select value={value} onChange={(event) => onChange(event.target.value)} aria-label="Choose form">
    {!value ? <option value="">Choose a form</option> : null}
    {forms.map((form) => (
      <option key={form._id} value={form.slug}>
        {form.title}
      </option>
    ))}
  </Select>
);
