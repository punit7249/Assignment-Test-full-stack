import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

export const Card = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn("rounded-lg border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/80", className)}>
    {children}
  </div>
);
