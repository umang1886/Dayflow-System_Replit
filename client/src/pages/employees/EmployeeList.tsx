import { useState } from "react";
import { Layout } from "@/components/Layout";
import { useEmployees, useCreateEmployee } from "@/hooks/use-employees";
import { useUpload } from "@/hooks/use-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Plus, Search, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

export default function EmployeeList() {
  const { data: employees, isLoading } = useEmployees();
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const filteredEmployees = employees?.filter(emp => 
    emp.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.department?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Employees</h1>
          <p className="text-slate-500 mt-1">Manage your team members and roles</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4 mr-2" />
              Add Employee
            </Button>
          </DialogTrigger>
          <CreateEmployeeDialog onSuccess={() => setIsCreateOpen(false)} />
        </Dialog>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Search employees..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 bg-white border-slate-200"
            />
          </div>
        </div>
        
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-slate-50/50">
              <TableHead>Employee</TableHead>
              <TableHead>Role & Dept</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                  Loading employees...
                </TableCell>
              </TableRow>
            ) : filteredEmployees?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                  No employees found
                </TableCell>
              </TableRow>
            ) : (
              filteredEmployees?.map((employee) => (
                <TableRow key={employee.id} className="hover:bg-slate-50/50 transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={employee.photoUrl || undefined} />
                        <AvatarFallback className="bg-primary/10 text-primary font-bold">
                          {employee.fullName.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold text-slate-900">{employee.fullName}</p>
                        <p className="text-xs text-muted-foreground">{employee.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="text-sm font-medium text-slate-700">{employee.jobTitle}</p>
                      <p className="text-xs text-muted-foreground">{employee.department}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-slate-600">{employee.phone || "N/A"}</p>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                      Active
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="text-slate-500">Edit</Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </Layout>
  );
}

function CreateEmployeeDialog({ onSuccess }: { onSuccess: () => void }) {
  const { mutate, isPending } = useCreateEmployee();
  const { uploadFile, isUploading } = useUpload();
  const [photoUrl, setPhotoUrl] = useState<string>("");
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    // Basic validation
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;
    
    if (username.length < 3 || password.length < 6) {
      toast({ title: "Validation Error", description: "Username (3+) and Password (6+) required", variant: "destructive" });
      return;
    }

    mutate({
      user: {
        username,
        password,
        role: "employee",
      },
      profile: {
        fullName: formData.get("fullName") as string,
        email: formData.get("email") as string,
        jobTitle: formData.get("jobTitle") as string,
        department: formData.get("department") as string,
        salary: formData.get("salary") as string,
        phone: formData.get("phone") as string,
        photoUrl: photoUrl || null,
      }
    }, {
      onSuccess
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const res = await uploadFile(file);
      if (res) {
        setPhotoUrl(res.uploadURL.split("?")[0]); // Use public URL assuming public bucket or signed URL
        toast({ title: "Photo uploaded" });
      }
    }
  };

  return (
    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Add New Employee</DialogTitle>
      </DialogHeader>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
        <div className="col-span-2 space-y-2">
          <Label>Profile Photo</Label>
          <div className="flex items-center gap-4">
            <Avatar className="w-16 h-16">
              <AvatarImage src={photoUrl} />
              <AvatarFallback>Img</AvatarFallback>
            </Avatar>
            <Input type="file" onChange={handleFileChange} disabled={isUploading} className="max-w-xs" />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="fullName">Full Name</Label>
          <Input id="fullName" name="fullName" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="username">Username (Login ID)</Label>
          <Input id="username" name="username" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="jobTitle">Job Title</Label>
          <Input id="jobTitle" name="jobTitle" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="department">Department</Label>
          <Input id="department" name="department" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="salary">Salary</Label>
          <Input id="salary" name="salary" type="number" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" />
        </div>

        <div className="col-span-2 flex justify-end gap-2 mt-4">
          <Button type="button" variant="outline" onClick={onSuccess}>Cancel</Button>
          <Button type="submit" disabled={isPending || isUploading}>
            {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Create Employee
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}
