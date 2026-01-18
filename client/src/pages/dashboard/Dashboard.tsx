import { useAuth } from "@/hooks/use-auth";
import { Layout } from "@/components/Layout";
import { StatsCard } from "@/components/StatsCard";
import { Users, Clock, Calendar, CheckCircle, Briefcase, DollarSign } from "lucide-react";
import { useAttendance } from "@/hooks/use-attendance";
import { useLeaves } from "@/hooks/use-leaves";
import { useEmployees } from "@/hooks/use-employees";
import { usePayroll } from "@/hooks/use-payroll";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";

export default function Dashboard() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin" || user?.role === "hr";

  if (isAdmin) return <AdminDashboard />;
  return <EmployeeDashboard />;
}

function AdminDashboard() {
  const { data: employees } = useEmployees();
  const { data: leaves } = useLeaves();
  const { data: attendance } = useAttendance();

  // Basic Stats
  const totalEmployees = employees?.length || 0;
  const pendingLeaves = leaves?.filter(l => l.status === "pending").length || 0;
  const presentToday = attendance?.filter(a => 
    a.date === new Date().toISOString().split('T')[0] && a.status === 'present'
  ).length || 0;

  // Chart Data Mock
  const attendanceData = [
    { name: 'Mon', present: 45, absent: 5 },
    { name: 'Tue', present: 48, absent: 2 },
    { name: 'Wed', present: 47, absent: 3 },
    { name: 'Thu', present: 46, absent: 4 },
    { name: 'Fri', present: 44, absent: 6 },
  ];

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-slate-500 mt-1">Overview of company performance and HR metrics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard 
          title="Total Employees" 
          value={totalEmployees} 
          icon={<Users className="w-6 h-6" />} 
          trend="+12%" 
          trendUp={true} 
        />
        <StatsCard 
          title="Present Today" 
          value={presentToday} 
          icon={<CheckCircle className="w-6 h-6" />} 
          className="border-l-4 border-l-emerald-500"
        />
        <StatsCard 
          title="Pending Leaves" 
          value={pendingLeaves} 
          icon={<Briefcase className="w-6 h-6" />} 
          trend={pendingLeaves > 5 ? "Action Needed" : "Low"}
          trendUp={pendingLeaves <= 5}
        />
        <StatsCard 
          title="Payroll Processed" 
          value="$124k" 
          icon={<DollarSign className="w-6 h-6" />} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-slate-100 shadow-sm">
          <CardHeader>
            <CardTitle>Weekly Attendance</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="present" fill="var(--primary)" radius={[4, 4, 0, 0]} barSize={32} />
                <Bar dataKey="absent" fill="var(--muted-foreground)" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-slate-100 shadow-sm">
          <CardHeader>
            <CardTitle>Employee Status Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
             <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: 'Full Time', value: 40 },
                    { name: 'Contract', value: 10 },
                    { name: 'Intern', value: 5 },
                  ]}
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  <Cell fill="var(--chart-1)" />
                  <Cell fill="var(--chart-2)" />
                  <Cell fill="var(--chart-3)" />
                </Pie>
                <Tooltip />
              </PieChart>
             </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

function EmployeeDashboard() {
  const { user } = useAuth();
  const { data: attendance } = useAttendance(String(user?.id));
  const { data: leaves } = useLeaves(String(user?.id));
  const { data: payroll } = usePayroll(String(user?.id));

  const presentDays = attendance?.filter(a => a.status === 'present').length || 0;
  const leaveBalance = 12 - (leaves?.filter(l => l.status === 'approved').length || 0);
  const latestPay = payroll?.[0]?.netSalary || "0.00";

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-slate-900">Welcome, {user?.username}</h1>
        <p className="text-slate-500 mt-1">Here's your personal overview for today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatsCard 
          title="Days Present" 
          value={presentDays} 
          icon={<Clock className="w-6 h-6" />} 
          className="border-l-4 border-l-primary"
        />
        <StatsCard 
          title="Leave Balance" 
          value={leaveBalance} 
          icon={<Calendar className="w-6 h-6" />} 
          className="border-l-4 border-l-emerald-500"
        />
        <StatsCard 
          title="Latest Net Pay" 
          value={`$${latestPay}`} 
          icon={<DollarSign className="w-6 h-6" />} 
          className="border-l-4 border-l-amber-500"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-slate-100 shadow-sm">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {attendance?.slice(0, 5).map((record) => (
                <div key={record.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    <span className="text-sm font-medium">Checked In</span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(record.date).toLocaleDateString()}
                  </span>
                </div>
              ))}
              {!attendance?.length && <p className="text-sm text-muted-foreground text-center py-4">No recent activity</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
