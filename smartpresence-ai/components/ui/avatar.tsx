import * as React from "react";

import { cn } from "@/lib/utils";

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  fallback: string;
}

function Avatar({ className, fallback, ...props }: AvatarProps) {
  const initials = fallback
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={cn(
        "relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#2563EB] to-indigo-600 text-xs font-semibold text-white shadow-inner",
        className
      )}
      {...props}
    >
      <span aria-hidden>{initials}</span>
    </div>
  );
}

export { Avatar };
