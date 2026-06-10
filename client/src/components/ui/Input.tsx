import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

type FieldShellProps = {
  label: string;
  error?: string;
  children: ReactNode;
};

export const FieldShell = ({ label, error, children }: FieldShellProps) => (
  <label className="block space-y-2">
    <span className="text-sm font-semibold text-neutral-300">{label}</span>
    {children}
    {error ? <span className="block text-sm text-rose-600">{error}</span> : null}
  </label>
);

const base =
  "w-full rounded-md border border-neutral-600 bg-[#23241f] px-3 py-2.5 text-sm text-neutral-100 outline-none transition placeholder:text-neutral-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30";

export const Input = ({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) => (
  <input className={cn(base, className)} {...props} />
);

export const Textarea = ({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea className={cn(base, "min-h-24 resize-y", className)} {...props} />
);

export const Select = ({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) => (
  <select className={cn(base, className)} {...props} />
);
