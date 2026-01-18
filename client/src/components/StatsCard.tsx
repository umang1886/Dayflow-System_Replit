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
    <div className={cn("group bg-white p-7 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-slate-100/50 hover:shadow-[0_20px_40px_rgb(0,0,0,0.06)] transition-all duration-500 hover:-translate-y-2", className)}>
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{title}</p>
          <h3 className="text-4xl font-black font-display text-slate-900 tracking-tight">{value}</h3>
          {trend && (
            <div className={cn("flex items-center gap-1.5 px-2.5 py-1 rounded-full w-fit text-[10px] font-bold", trendUp ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600")}>
              <span>{trendUp ? "↑" : "↓"}</span>
              <span>{trend}</span>
            </div>
          )}
        </div>
        <div className="p-4 bg-primary/5 rounded-2xl text-primary transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
          {icon}
        </div>
      </div>
    </div>
  );
}
