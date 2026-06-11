import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-100 disabled:pointer-events-none disabled:opacity-60",
  {
    variants: {
      variant: {
        primary: "border border-sky-700 bg-sky-700 text-white shadow-sm shadow-sky-900/15 hover:bg-sky-800",
        secondary: "border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-sky-200 hover:bg-sky-50 hover:text-sky-800",
        ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-950",
        danger: "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100",
      },
      size: {
        default: "px-4 py-2",
        sm: "min-h-9 px-3",
        icon: "h-10 w-10 px-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
  isLoading?: boolean;
  icon?: ReactNode;
};

export const Button = ({ children, className, variant, size, isLoading, icon, ...props }: ButtonProps) => (
  <button
    className={cn(buttonVariants({ variant, size }), className)}
    disabled={isLoading || props.disabled}
    {...props}
  >
    {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
    {children}
  </button>
);
