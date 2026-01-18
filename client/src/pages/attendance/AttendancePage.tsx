import { Layout } from "@/components/Layout";
import { useAuth } from "@/hooks/use-auth";
import { useAttendance, useCheckIn, useCheckOut } from "@/hooks/use-attendance";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/StatusBadge";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { LogIn, LogOut, Clock } from "lucide-react";

export default function AttendancePage() {
  const { user } = useAuth();
  const { data: attendance, isLoading } = useAttendance(user?.role === "employee" ? String(user.id) : undefined);
  const { mutate: checkIn, isPending: isCheckingIn } = useCheckIn();
  const { mutate: checkOut, isPending: isCheckingOut } = useCheckOut();

  const todayStr = new Date().toISOString().split('T')[0];
  const todayRecord = attendance?.find(a => a.date === todayStr && a.userId === user?.id);
  const isCheckedIn = !!todayRecord?.checkIn;
  const isCheckedOut = !!todayRecord?.checkOut;

  const handleCheckIn = () => {
    if (user?.id) checkIn({ userId: user.id });
  };

  const handleCheckOut = () => {
    if (user?.id) checkOut({ userId: user.id });
  };

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-slate-900">Attendance</h1>
        <p className="text-slate-500 mt-1">Track daily check-ins and work hours</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="col-span-1 border-primary/20 shadow-lg shadow-primary/5">
          <CardHeader>
            <CardTitle>Today's Action</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center py-4">
              <div className="text-4xl font-bold font-mono text-slate-900">
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>

            {!isCheckedIn ? (
              <Button 
                className="w-full h-12 text-lg bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200"
                onClick={handleCheckIn}
                disabled={isCheckingIn}
              >
                <LogIn className="mr-2 w-5 h-5" />
                Check In
              </Button>
            ) : !isCheckedOut ? (
              <Button 
                className="w-full h-12 text-lg bg-rose-600 hover:bg-rose-700 shadow-lg shadow-rose-200"
                onClick={handleCheckOut}
                disabled={isCheckingOut}
              >
                <LogOut className="mr-2 w-5 h-5" />
                Check Out
              </Button>
            ) : (
              <div className="p-3 bg-slate-100 rounded-lg text-center text-slate-600 font-medium">
                Completed for today
              </div>
            )}
            
            {todayRecord && (
               <div className="grid grid-cols-2 gap-4 text-sm mt-4">
                 <div className="bg-slate-50 p-3 rounded-lg">
                   <p className="text-muted-foreground">In Time</p>
                   <p className="font-semibold">
                     {todayRecord.checkIn ? new Date(todayRecord.checkIn).toLocaleTimeString() : "--:--"}
                   </p>
                 </div>
                 <div className="bg-slate-50 p-3 rounded-lg">
                   <p className="text-muted-foreground">Out Time</p>
                   <p className="font-semibold">
                     {todayRecord.checkOut ? new Date(todayRecord.checkOut).toLocaleTimeString() : "--:--"}
                   </p>
                 </div>
               </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-1 lg:col-span-2 border-slate-100 shadow-sm">
          <CardHeader>
            <CardTitle>History</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Check In</TableHead>
                  <TableHead>Check Out</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Work Hours</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={5} className="text-center">Loading...</TableCell></TableRow>
                ) : attendance?.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center">No records found</TableCell></TableRow>
                ) : (
                  attendance?.map((record) => {
                    const workHours = record.checkIn && record.checkOut 
                      ? ((new Date(record.checkOut).getTime() - new Date(record.checkIn).getTime()) / (1000 * 60 * 60)).toFixed(1)
                      : "-";
                    
                    return (
                      <TableRow key={record.id}>
                        <TableCell>{new Date(record.date).toLocaleDateString()}</TableCell>
                        <TableCell>{record.checkIn ? new Date(record.checkIn).toLocaleTimeString() : "-"}</TableCell>
                        <TableCell>{record.checkOut ? new Date(record.checkOut).toLocaleTimeString() : "-"}</TableCell>
                        <TableCell><StatusBadge status={record.status} /></TableCell>
                        <TableCell>{workHours} hrs</TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
