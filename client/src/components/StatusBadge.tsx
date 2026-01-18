import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variants: Record<string, string> = {
    present: "bg-emerald-100 text-emerald-700 border-emerald-200",
    approved: "bg-emerald-100 text-emerald-700 border-emerald-200",
    paid: "bg-emerald-100 text-emerald-700 border-emerald-200",
    
    absent: "bg-red-100 text-red-700 border-red-200",
    rejected: "bg-red-100 text-red-700 border-red-200",
    
    pending: "bg-amber-100 text-amber-700 border-amber-200",
    half_day: "bg-amber-100 text-amber-700 border-amber-200",
    
    leave: "bg-blue-100 text-blue-700 border-blue-200",
    sick: "bg-purple-100 text-purple-700 border-purple-200",
  };

  const normalizedStatus = status.toLowerCase();
  const style = variants[normalizedStatus] || "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize inline-flex items-center", style, className)}>
      {status.replace("_", " ")}
    </span>
  );
}
