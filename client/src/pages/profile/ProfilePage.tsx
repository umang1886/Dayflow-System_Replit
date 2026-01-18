import { useAuth } from "@/hooks/use-auth";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertEmployeeProfileSchema } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Loader2, User, Mail, Phone, MapPin, Briefcase, Camera } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ObjectUploader } from "@/components/ObjectUploader";
import { useUpload } from "@/hooks/use-upload";

export default function ProfilePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { getUploadParameters } = useUpload();

  const { data: profile, isLoading } = useQuery({
    queryKey: [api.employees.get.path, user?.id],
    queryFn: async () => {
      const res = await fetch(`/api/employees/${user?.id}`);
      if (!res.ok) throw new Error("Failed to fetch profile");
      return res.json();
    },
    enabled: !!user?.id,
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(`/api/employees/${user?.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update profile");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.employees.get.path, user?.id] });
      toast({ title: "Profile updated", description: "Your changes have been saved." });
    },
    onError: (error: Error) => {
      toast({ title: "Update failed", description: error.message, variant: "destructive" });
    },
  });

  const form = useForm({
    resolver: zodResolver(insertEmployeeProfileSchema.partial()),
    values: profile || {},
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-4xl font-black font-display text-slate-900 tracking-tight">Profile</h1>
          <p className="text-slate-500 mt-2 font-medium">Manage your personal information and settings</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-1 rounded-[2rem] border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] h-fit">
            <CardContent className="pt-10 flex flex-col items-center">
              <div className="relative group">
                <Avatar className="w-32 h-32 border-4 border-white shadow-2xl">
                  <AvatarImage src={profile?.photoUrl} />
                  <AvatarFallback className="bg-primary/5 text-primary text-3xl font-bold">
                    {user?.username.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ObjectUploader
                    onGetUploadParameters={getUploadParameters}
                    onComplete={(result) => {
                      const file = result.successful?.[0];
                      if (file && file.uploadURL) {
                        const objectPath = "/objects/" + file.uploadURL.split('/').pop()?.split('?')[0];
                        updateMutation.mutate({ photoUrl: objectPath });
                      }
                    }}
                    buttonClassName="w-32 h-32 rounded-full bg-black/40 text-white border-0 hover:bg-black/60"
                  >
                    <Camera className="w-8 h-8" />
                  </ObjectUploader>
                </div>
              </div>
              <div className="text-center mt-6">
                <h2 className="text-2xl font-bold text-slate-900">{profile?.fullName}</h2>
                <p className="text-primary font-bold uppercase tracking-widest text-[10px] mt-1">{profile?.jobTitle}</p>
              </div>
              <div className="w-full mt-8 space-y-4">
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <div className="p-2 bg-slate-50 rounded-lg text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <span>{profile?.email}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <div className="p-2 bg-slate-50 rounded-lg text-slate-400">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <span>{profile?.department}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2 rounded-[2rem] border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)]">
            <CardHeader>
              <CardTitle className="text-xl font-bold">Edit Details</CardTitle>
              <CardDescription>Update your personal and contact information</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit((data) => updateMutation.mutate(data))} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input id="fullName" {...form.register("fullName")} className="rounded-xl h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" {...form.register("email")} className="rounded-xl h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" {...form.register("phone")} className="rounded-xl h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="jobTitle">Job Title</Label>
                    <Input id="jobTitle" {...form.register("jobTitle")} disabled className="rounded-xl h-11 bg-slate-50" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input id="address" {...form.register("address")} className="rounded-xl h-11" />
                </div>
                <div className="flex justify-end pt-4">
                  <Button 
                    type="submit" 
                    className="bg-primary hover:bg-primary/90 text-white font-bold px-8 py-6 rounded-2xl transition-all shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30"
                    disabled={updateMutation.isPending}
                  >
                    {updateMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save Changes"
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
