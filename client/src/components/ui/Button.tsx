import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100 disabled:pointer-events-none disabled:opacity-60",
  {
    variants: {
      variant: {
        primary: "border border-blue-500/80 bg-blue-600/35 text-blue-100 shadow-sm hover:bg-blue-600/50",
        secondary: "border border-neutral-600 bg-neutral-900/20 text-neutral-100 hover:bg-neutral-800",
        ghost: "text-neutral-200 hover:bg-neutral-800",
        danger: "border border-rose-500/70 bg-rose-600/30 text-rose-100 hover:bg-rose-600/45",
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
