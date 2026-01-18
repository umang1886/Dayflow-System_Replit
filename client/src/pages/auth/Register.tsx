import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Hexagon, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export default function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"employee" | "hr">("employee");
  
  const { register, isRegistering } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    register({ username, password, fullName, email, role });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-white to-emerald-100 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.2 }}
            className="w-16 h-16 bg-gradient-to-tr from-indigo-600 to-indigo-500 rounded-2xl flex items-center justify-center text-white mx-auto shadow-xl shadow-indigo-200 mb-4"
          >
            <Hexagon className="w-8 h-8 fill-current" />
          </motion.div>
          <h1 className="font-display font-bold text-3xl text-slate-900">Create Account</h1>
          <p className="text-slate-500 mt-2">Join Dayflow HRMS today</p>
        </div>

        <Card className="border-white/50 shadow-2xl shadow-indigo-100/50 backdrop-blur-md bg-white/90">
          <CardHeader className="space-y-1 pb-2">
            <h2 className="text-lg font-semibold text-center">Sign Up</h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-3 mb-6">
                <Label>I am an:</Label>
                <RadioGroup 
                  defaultValue="employee" 
                  onValueChange={(v) => setRole(v as "employee" | "hr")}
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2 bg-white/50 border border-slate-100 rounded-lg p-3 flex-1 hover:border-indigo-200 transition-colors">
                    <RadioGroupItem value="employee" id="role-employee" />
                    <Label htmlFor="role-employee" className="cursor-pointer font-medium">Employee</Label>
                  </div>
                  <div className="flex items-center space-x-2 bg-white/50 border border-slate-100 rounded-lg p-3 flex-1 hover:border-indigo-200 transition-colors">
                    <RadioGroupItem value="hr" id="role-hr" />
                    <Label htmlFor="role-hr" className="cursor-pointer font-medium">HR Admin</Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="bg-white/50 h-11"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-white/50 h-11"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="username">Username / Employee ID</Label>
                <Input
                  id="username"
                  placeholder="EMP123"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-white/50 h-11"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-white/50 h-11"
                  required
                />
              </div>
              <Button 
                type="submit" 
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-6 rounded-xl shadow-lg shadow-indigo-200 transition-all hover:shadow-indigo-300 hover:-translate-y-0.5 active:translate-y-0 mt-2"
                disabled={isRegistering}
              >
                {isRegistering ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  "Sign Up"
                )}
              </Button>
            </form>
            
            <div className="mt-6 text-center text-sm">
              <span className="text-slate-500">Already have an account? </span>
              <Link href="/login" className="text-indigo-600 font-bold hover:underline">
                Sign In
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
