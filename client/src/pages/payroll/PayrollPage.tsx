import { useState } from "react";
import { Layout } from "@/components/Layout";
import { useAuth } from "@/hooks/use-auth";
import { usePayroll, useGeneratePayroll } from "@/hooks/use-payroll";
import { useEmployees } from "@/hooks/use-employees";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/StatusBadge";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DollarSign, Download, Plus } from "lucide-react";

export default function PayrollPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin" || user?.role === "hr";
  const { data: payroll, isLoading } = usePayroll(isAdmin ? undefined : String(user?.id));
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);

  return (
    <Layout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Payroll</h1>
          <p className="text-slate-500 mt-1">Salary history and slips</p>
        </div>
        
        {isAdmin && (
          <Dialog open={isGenerateOpen} onOpenChange={setIsGenerateOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90">
                <Plus className="w-4 h-4 mr-2" />
                Generate Payroll
              </Button>
            </DialogTrigger>
            <GeneratePayrollDialog onSuccess={() => setIsGenerateOpen(false)} />
          </Dialog>
        )}
      </div>

      <Card className="border-slate-100 shadow-sm">
        <CardHeader>
          <CardTitle>Salary History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                {isAdmin && <TableHead>Employee ID</TableHead>}
                <TableHead>Month</TableHead>
                <TableHead>Basic Salary</TableHead>
                <TableHead>Bonuses</TableHead>
                <TableHead>Deductions</TableHead>
                <TableHead>Net Salary</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={isAdmin ? 8 : 7} className="text-center">Loading...</TableCell></TableRow>
              ) : payroll?.length === 0 ? (
                <TableRow><TableCell colSpan={isAdmin ? 8 : 7} className="text-center">No records found</TableCell></TableRow>
              ) : (
                payroll?.map((record) => (
                  <TableRow key={record.id}>
                    {isAdmin && <TableCell>{record.userId}</TableCell>}
                    <TableCell className="font-medium">{record.month}</TableCell>
                    <TableCell>${record.basicSalary}</TableCell>
                    <TableCell className="text-emerald-600">+${record.bonuses}</TableCell>
                    <TableCell className="text-red-600">-${record.deductions}</TableCell>
                    <TableCell className="font-bold">${record.netSalary}</TableCell>
                    <TableCell><StatusBadge status={record.status} /></TableCell>
                    <TableCell className="text-right">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => {
                          const content = `
                            DAYFLOW HRMS - SALARY SLIP
                            ---------------------------
                            Employee ID: ${record.userId}
                            Month: ${record.month}
                            
                            Earnings:
                            Basic Salary: $${record.basicSalary}
                            Bonuses: $${record.bonuses}
                            
                            Deductions:
                            Tax/Other: -$${record.deductions}
                            
                            ---------------------------
                            NET SALARY: $${record.netSalary}
                            Status: ${record.status.toUpperCase()}
                            Generated At: ${new Date().toLocaleDateString()}
                          `;
                          
                          const blob = new Blob([content], { type: 'text/plain' });
                          const url = window.URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `salary_slip_${record.userId}_${record.month}.txt`;
                          a.click();
                          window.URL.revokeObjectURL(url);
                        }}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Slip
                      </Button>
                    </TableCell>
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

function GeneratePayrollDialog({ onSuccess }: { onSuccess: () => void }) {
  const { data: employees } = useEmployees();
  const { mutate, isPending } = useGeneratePayroll();
  
  const handleDownload = (record: any) => {
    const content = `
      DAYFLOW HRMS - SALARY SLIP
      ---------------------------
      Employee ID: ${record.userId}
      Month: ${record.month}
      
      Earnings:
      Basic Salary: $${record.basicSalary}
      Bonuses: $${record.bonuses}
      
      Deductions:
      Tax/Other: -$${record.deductions}
      
      ---------------------------
      NET SALARY: $${record.netSalary}
      Status: ${record.status.toUpperCase()}
      Generated At: ${new Date().toLocaleDateString()}
    `;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `salary_slip_${record.userId}_${record.month}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const userId = Number(formData.get("userId"));
    const basicSalary = Number(formData.get("basicSalary"));
    const bonuses = Number(formData.get("bonuses"));
    const deductions = Number(formData.get("deductions"));
    
    mutate({
      userId,
      month: formData.get("month") as string,
      basicSalary: String(basicSalary),
      bonuses: String(bonuses),
      deductions: String(deductions),
      netSalary: String(basicSalary + bonuses - deductions),
      status: "paid"
    }, {
      onSuccess
    });
  };

  const handleDownload = (record: any) => {
    const content = `
      DAYFLOW HRMS - SALARY SLIP
      ---------------------------
      Employee ID: ${record.userId}
      Month: ${record.month}
      
      Earnings:
      Basic Salary: $${record.basicSalary}
      Bonuses: $${record.bonuses}
      
      Deductions:
      Tax/Other: -$${record.deductions}
      
      ---------------------------
      NET SALARY: $${record.netSalary}
      Status: ${record.status.toUpperCase()}
      Generated At: ${new Date().toLocaleDateString()}
    `;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `salary_slip_${record.userId}_${record.month}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Generate Payroll</DialogTitle>
      </DialogHeader>
      <form onSubmit={handleSubmit} className="space-y-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="userId">Employee</Label>
          <Select name="userId" required>
            <SelectTrigger>
              <SelectValue placeholder="Select Employee" />
            </SelectTrigger>
            <SelectContent>
              {employees?.map(emp => (
                <SelectItem key={emp.user.id} value={String(emp.user.id)}>
                  {emp.fullName} ({emp.department})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="month">Month</Label>
          <Input type="month" name="month" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="basicSalary">Basic Salary</Label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input type="number" name="basicSalary" className="pl-9" required />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="bonuses">Bonuses</Label>
            <Input type="number" name="bonuses" defaultValue="0" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="deductions">Deductions</Label>
            <Input type="number" name="deductions" defaultValue="0" />
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <Button type="button" variant="outline" onClick={onSuccess}>Cancel</Button>
          <Button type="submit" disabled={isPending}>Process Payment</Button>
        </div>
      </form>
    </DialogContent>
  );
}
