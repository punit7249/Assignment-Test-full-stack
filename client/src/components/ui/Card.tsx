import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

export const Card = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn("rounded-lg border border-neutral-700 bg-[#2e302d] p-5 shadow-sm shadow-black/20", className)}>
    {children}
  </div>
);
