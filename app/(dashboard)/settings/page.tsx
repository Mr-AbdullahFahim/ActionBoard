"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { authClient } from "@/lib/auth/auth-client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, Mail, ShieldAlert, KeyRound, Loader2, AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";

const nameSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(50),
});

export default function SettingsPage() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const [isUpdatingName, setIsUpdatingName] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  const form = useForm<z.infer<typeof nameSchema>>({
    resolver: zodResolver(nameSchema),
    values: {
      name: session?.user?.name || "",
    },
  });

  const onSubmitName = async (values: z.infer<typeof nameSchema>) => {
    setIsUpdatingName(true);
    const { error } = await authClient.updateUser({
      name: values.name,
    });
    
    if (error) {
      toast.error(error.message || "Failed to update name");
    } else {
      toast.success("Name updated successfully");
    }
    setIsUpdatingName(false);
  };

  const handleResetPassword = async () => {
    if (!session?.user?.email) return;
    setIsResettingPassword(true);
    
    const { error } = await authClient.requestPasswordReset({
      email: session.user.email,
      redirectTo: "/reset-password",
    });

    if (error) {
      toast.error(error.message || "Failed to send reset email");
    } else {
      toast.success("Password reset email sent! Please check your inbox.");
    }
    setIsResettingPassword(false);
  };

  const handleDeleteAccount = async () => {
    if (!confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
      return;
    }
    
    setIsDeletingAccount(true);
    const { error } = await authClient.deleteUser({
      callbackURL: "/sign-up",
    });
    
    if (error) {
      toast.error(error.message || "Failed to delete account");
      setIsDeletingAccount(false);
    } else {
      toast.success("Account deleted successfully");
      router.push("/sign-up");
    }
  };

  if (isPending) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container max-w-4xl py-10 px-4 md:px-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-2">Manage your account preferences and security.</p>
      </div>

      <div className="grid gap-6">
        {/* Profile Card */}
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <User className="w-5 h-5 text-primary" />
              Profile Information
            </CardTitle>
            <CardDescription>Update your personal information.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmitName)} className="space-y-6 max-w-md">
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                  <Input 
                    id="email" 
                    type="email" 
                    value={session?.user?.email || ""} 
                    disabled 
                    className="pl-9 bg-muted/50"
                  />
                </div>
                <p className="text-[0.8rem] text-muted-foreground">Your email address cannot be changed.</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input 
                  id="name" 
                  {...form.register("name")} 
                  className={form.formState.errors.name ? "border-red-500 focus-visible:ring-red-500" : ""}
                />
                {form.formState.errors.name && (
                  <p className="text-sm text-red-500">{form.formState.errors.name.message}</p>
                )}
              </div>

              <Button type="submit" disabled={isUpdatingName || !form.formState.isDirty}>
                {isUpdatingName ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Save Changes
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <KeyRound className="w-5 h-5 text-primary" />
              Security
            </CardTitle>
            <CardDescription>Manage your password and security preferences.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border border-border/50 rounded-lg bg-background/50">
              <div>
                <h4 className="font-medium text-foreground">Password Reset</h4>
                <p className="text-sm text-muted-foreground mt-1">
                  Receive an email containing a link to reset your password.
                </p>
              </div>
              <Button onClick={handleResetPassword} disabled={isResettingPassword} variant="secondary">
                {isResettingPassword ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Send Reset Email
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-red-500/20 bg-red-500/5 shadow-sm mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl text-red-500">
              <ShieldAlert className="w-5 h-5" />
              Danger Zone
            </CardTitle>
            <CardDescription className="text-red-500/80">
              Irreversible and destructive actions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border border-red-500/20 rounded-lg bg-red-500/10">
              <div>
                <h4 className="font-medium text-red-500 flex items-center gap-2">
                  Delete Account
                </h4>
                <p className="text-sm text-red-500/80 mt-1 max-w-md">
                  Once you delete your account, there is no going back. All your projects, tasks, and data will be permanently removed.
                </p>
              </div>
              <Button 
                variant="destructive" 
                onClick={handleDeleteAccount} 
                disabled={isDeletingAccount}
                className="whitespace-nowrap bg-red-900 hover:bg-red-950 text-white"
              >
                {isDeletingAccount ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <AlertTriangle className="w-4 h-4 mr-2" />}
                Delete Account
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
