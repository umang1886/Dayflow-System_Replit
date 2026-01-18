import { useState } from "react";
import { Layout } from "@/components/Layout";
import { useAuth } from "@/hooks/use-auth";
import { useLeaves, useCreateLeave, useUpdateLeaveStatus } from "@/hooks/use-leaves";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/StatusBadge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Check, X } from "lucide-react";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export default function LeavePage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin" || user?.role === "hr";
  const { data: leaves, isLoading } = useLeaves(isAdmin ? undefined : String(user?.id));
  const { mutate: updateStatus } = useUpdateLeaveStatus();
  const [isRequestOpen, setIsRequestOpen] = useState(false);

  const handleStatusUpdate = (id: number, status: "approved" | "rejected") => {
    updateStatus({ id, data: { status } });
  };

  return (
    <Layout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Leave Management</h1>
          <p className="text-slate-500 mt-1">Manage time off requests</p>
        </div>
        
        {!isAdmin && (
          <Dialog open={isRequestOpen} onOpenChange={setIsRequestOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90">
                <Plus className="w-4 h-4 mr-2" />
                New Request
              </Button>
            </DialogTrigger>
            <RequestLeaveDialog onSuccess={() => setIsRequestOpen(false)} />
          </Dialog>
        )}
      </div>

      <Card className="border-slate-100 shadow-sm">
        <CardHeader>
          <CardTitle>Leave Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                {isAdmin && <TableHead>Employee</TableHead>}
                <TableHead>Type</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
                {isAdmin && <TableHead className="text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={isAdmin ? 6 : 5} className="text-center">Loading...</TableCell></TableRow>
              ) : leaves?.length === 0 ? (
                <TableRow><TableCell colSpan={isAdmin ? 6 : 5} className="text-center">No requests found</TableCell></TableRow>
              ) : (
                leaves?.map((leave) => (
                  <TableRow key={leave.id}>
                    {isAdmin && (
                      <TableCell className="font-medium">
                        {leave.employee?.fullName || `User ${leave.userId}`}
                      </TableCell>
                    )}
                    <TableCell className="capitalize">{leave.leaveType} Leave</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <span className="font-medium">{new Date(leave.startDate).toLocaleDateString()}</span>
                        <span className="text-muted-foreground mx-1">to</span>
                        <span className="font-medium">{new Date(leave.endDate).toLocaleDateString()}</span>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-xs truncate text-muted-foreground">{leave.reason}</TableCell>
                    <TableCell><StatusBadge status={leave.status} /></TableCell>
                    {isAdmin && leave.status === 'pending' && (
                      <TableCell className="text-right space-x-2">
                        <Button 
                          size="icon" 
                          variant="outline" 
                          className="h-8 w-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 border-emerald-200"
                          onClick={() => handleStatusUpdate(leave.id, "approved")}
                        >
                          <Check className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="outline" 
                          className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                          onClick={() => handleStatusUpdate(leave.id, "rejected")}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    )}
                    {isAdmin && leave.status !== 'pending' && (
                      <TableCell className="text-right text-sm text-muted-foreground">
                        Processed
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </Layout>
  );
}

function RequestLeaveDialog({ onSuccess }: { onSuccess: () => void }) {
  const { user } = useAuth();
  const { mutate, isPending } = useCreateLeave();
  
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    if (user?.id) {
      mutate({
        userId: user.id,
        leaveType: formData.get("leaveType") as any,
        startDate: formData.get("startDate") as string,
        endDate: formData.get("endDate") as string,
        reason: formData.get("reason") as string,
      }, {
        onSuccess
      });
    }
  };

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Request Leave</DialogTitle>
      </DialogHeader>
      <form onSubmit={handleSubmit} className="space-y-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="leaveType">Leave Type</Label>
          <Select name="leaveType" required>
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="paid">Paid Leave</SelectItem>
              <SelectItem value="sick">Sick Leave</SelectItem>
              <SelectItem value="unpaid">Unpaid Leave</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="startDate">Start Date</Label>
            <Input type="date" name="startDate" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="endDate">End Date</Label>
            <Input type="date" name="endDate" required />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="reason">Reason</Label>
          <Textarea name="reason" placeholder="Brief explanation..." required />
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <Button type="button" variant="outline" onClick={onSuccess}>Cancel</Button>
          <Button type="submit" disabled={isPending}>Submit Request</Button>
        </div>
      </form>
    </DialogContent>
  );
}
