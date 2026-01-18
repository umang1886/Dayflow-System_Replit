import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: string;
  trendUp?: boolean;
  className?: string;
}

export function StatsCard({ title, value, icon, trend, trendUp, className }: StatsCardProps) {
  return (
    <div className={cn("bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow", className)}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
          <h3 className="text-3xl font-bold font-display text-slate-900 tracking-tight">{value}</h3>
          {trend && (
            <div className={cn("flex items-center gap-1 mt-2 text-xs font-medium", trendUp ? "text-emerald-600" : "text-red-600")}>
              <span>{trendUp ? "↑" : "↓"}</span>
              <span>{trend}</span>
            </div>
          )}
        </div>
        <div className="p-3 bg-primary/5 rounded-xl text-primary">
          {icon}
        </div>
      </div>
    </div>
  );
}
