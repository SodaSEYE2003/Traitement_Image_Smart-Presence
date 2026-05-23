import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[#2563EB] text-white shadow-sm",
        secondary:
          "border-transparent bg-[#DBEAFE] text-[#1E3A8A]",
        outline: "border-[#2563EB]/25 text-[#1E3A8A]",
        success:
          "border-transparent bg-emerald-100 text-emerald-800",
        warning:
          "border-transparent bg-amber-100 text-amber-900",
        neon:
          "border-[#38bdf8]/50 bg-[#2563EB]/20 text-[#7dd3fc] shadow-[0_0_20px_rgba(37,99,235,0.35)]",
        /** Badge sobre pour affichage salle (fond sombre) */
        display:
          "border border-slate-500/45 bg-slate-800/95 text-slate-200 shadow-sm",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
