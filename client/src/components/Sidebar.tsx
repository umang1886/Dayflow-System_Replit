import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  Briefcase,
  DollarSign,
  UserCircle,
  LogOut,
  Hexagon
} from "lucide-react";
import { motion } from "framer-motion";

export function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const isAdmin = user?.role === "admin" || user?.role === "hr";

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/" },
    ...(isAdmin ? [{ icon: Users, label: "Employees", href: "/employees" }] : []),
    { icon: CalendarCheck, label: "Attendance", href: "/attendance" },
    { icon: Briefcase, label: "Leaves", href: "/leaves" },
    { icon: DollarSign, label: "Payroll", href: "/payroll" },
    { icon: UserCircle, label: "Profile", href: "/profile" },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-100 flex flex-col h-screen fixed left-0 top-0 z-20 shadow-[20px_0_40px_rgba(0,0,0,0.02)]">
      <div className="p-8 flex items-center gap-3">
        <div className="w-11 h-11 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20 rotate-3">
          <Hexagon className="w-6 h-6 fill-current -rotate-3" />
        </div>
        <div>
          <h1 className="font-display font-black text-2xl text-slate-900 leading-none tracking-tight">Dayflow</h1>
          <p className="text-[10px] text-primary font-bold uppercase tracking-widest mt-1">HR System</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-2">
        {menuItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-semibold transition-all duration-300 cursor-pointer group relative overflow-hidden",
                  isActive
                    ? "text-primary bg-primary/5 shadow-inner"
                    : "text-slate-400 hover:text-slate-900 hover:bg-slate-50"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-primary/5 rounded-2xl"
                    initial={false}
                    transition={{ type: "spring", stiffness: 500, damping: 35 }}
                  />
                )}
                <item.icon className={cn("w-5 h-5 relative z-10 transition-transform duration-300 group-hover:scale-110", isActive ? "text-primary" : "text-slate-400 group-hover:text-primary")} />
                <span className="relative z-10">{item.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <div className="bg-slate-50 p-4 rounded-2xl flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm">
            {user?.username.substring(0, 2).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-900 truncate">{user?.username}</p>
            <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={() => logout()}
          className="w-full flex items-center justify-center gap-2 text-slate-500 hover:text-red-600 hover:bg-red-50 py-2.5 rounded-xl text-sm font-medium transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
