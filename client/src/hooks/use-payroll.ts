import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

type GeneratePayrollInput = z.infer<typeof api.payroll.generate.input>;

export function usePayroll(userId?: string) {
  return useQuery({
    queryKey: [api.payroll.list.path, userId],
    queryFn: async () => {
      const url = new URL(window.location.origin + api.payroll.list.path);
      if (userId) url.searchParams.append("userId", userId);
      
      const res = await fetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch payroll");
      return api.payroll.list.responses[200].parse(await res.json());
    },
  });
}

export function useGeneratePayroll() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: GeneratePayrollInput) => {
      const res = await fetch(api.payroll.generate.path, {
        method: api.payroll.generate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to generate payroll");
      return api.payroll.generate.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.payroll.list.path] });
      toast({ title: "Success", description: "Payroll generated successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}
