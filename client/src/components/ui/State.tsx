import { AlertCircle, Loader2 } from "lucide-react";

export const LoadingState = ({ label = "Loading" }: { label?: string }) => (
  <div className="flex min-h-48 items-center justify-center gap-3 rounded-lg border border-dashed border-neutral-700 bg-[#22231f] text-neutral-300">
    <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
    <span className="text-sm font-medium">{label}</span>
  </div>
);

export const ErrorState = ({ message = "Something went wrong." }: { message?: string }) => (
  <div className="flex min-h-40 items-center justify-center gap-3 rounded-lg border border-rose-500/30 bg-rose-950/30 px-4 text-rose-200">
    <AlertCircle className="h-5 w-5" />
    <span className="text-sm font-medium">{message}</span>
  </div>
);

export const EmptyState = ({ title, description }: { title: string; description: string }) => (
  <div className="rounded-lg border border-dashed border-neutral-700 bg-[#22231f] px-6 py-12 text-center">
    <h3 className="text-base font-semibold text-neutral-100">{title}</h3>
    <p className="mt-2 text-sm text-neutral-400">{description}</p>
  </div>
);
