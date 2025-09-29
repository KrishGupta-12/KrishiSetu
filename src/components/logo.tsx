import { cn } from "@/lib/utils";
import type { SVGProps } from "react";

export function Logo({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <div className="flex items-center gap-2">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn("h-8 w-8 text-primary", className)}
        {...props}
      >
        <path d="M12 22c-2 0-4-1-5-2-4-4-4-10 0-14 2-2 4-3 6-3 2.5 0 5 1.5 6 3 4 4 4 11 0 15-1 1-2.5 2-5 2z" />
        <path d="M12 22V7" />
        <path d="M12 7c4 0 6-2 6-5" />
        <path d="M12 7c-4 0-6-2-6-5" />
      </svg>
      <span className="text-2xl font-bold text-primary">KrishiMitra</span>
    </div>
  );
}
