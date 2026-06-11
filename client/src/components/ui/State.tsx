import { AlertCircle, Loader2 } from "lucide-react";

export const LoadingState = ({ label = "Loading" }: { label?: string }) => (
  <div className="flex min-h-48 items-center justify-center gap-3 rounded-lg border border-dashed border-slate-300 bg-white/80 text-slate-600">
    <Loader2 className="h-5 w-5 animate-spin text-sky-600" />
    <span className="text-sm font-medium">{label}</span>
  </div>
);

export const ErrorState = ({ message = "Something went wrong." }: { message?: string }) => (
  <div className="flex min-h-40 items-center justify-center gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 text-rose-700">
    <AlertCircle className="h-5 w-5" />
    <span className="text-sm font-medium">{message}</span>
  </div>
);

export const EmptyState = ({ title, description }: { title: string; description: string }) => (
  <div className="rounded-lg border border-dashed border-slate-300 bg-white/75 px-6 py-12 text-center">
    <h3 className="text-base font-semibold text-slate-950">{title}</h3>
    <p className="mt-2 text-sm text-slate-500">{description}</p>
  </div>
);
