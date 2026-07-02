"use client";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/auth-client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FolderKanban, Loader2 } from "lucide-react";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    
    setLoading(true);
    const token = new URLSearchParams(window.location.search).get("token");
    if (!token) {
      toast.error("Invalid or missing password reset token. Please check your email link.");
      setLoading(false);
      return;
    }

    // Pass the token explicitly to avoid any client proxy inference issues
    const { error } = await authClient.resetPassword({ 
      newPassword: password,
      token: token
    });
    
    if (error) {
      toast.error(error.message || "Failed to reset password");
      setLoading(false);
      return;
    }
    
    toast.success("Password reset successfully! Please sign in.");
    router.push("/sign-in");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center justify-center space-y-2 mb-8">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center shadow-lg shadow-primary/20">
          <FolderKanban className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">ActionBoard</h1>
      </div>
      <Card className="bg-card border-border/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Create New Password</CardTitle>
          <CardDescription>Enter your new password below</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleReset} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">New Password</Label>
              <Input id="password" placeholder="Enter your new password" type="password" value={password} onChange={e => setPassword(e.target.value)} required className="py-5 bg-background/50 focus-visible:ring-primary/20" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm New Password</Label>
              <Input id="confirmPassword" placeholder="Confirm your new password" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required className="py-5 bg-background/50 focus-visible:ring-primary/20" />
            </div>
            <Button type="submit" className="py-5 w-full mt-4" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Reset Password
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
